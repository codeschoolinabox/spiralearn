import type Heap from '../../lib/evaluating/types/heap.js';
import type { DatumPath } from '../../lib/reading/types.js';
import loadProgram from '../../lib/substituting/load-program.js';
import step from '../../lib/substituting/step.js';
import type FormTerm from '../../lib/substituting/types/form-term.js';
import type LambdaProcedure from '../../lib/substituting/types/lambda-procedure.js';
import type MachineState from '../../lib/substituting/types/machine-state.js';
import type StepOutcome from '../../lib/substituting/types/step-outcome.js';
import type SubstitutionValue from '../../lib/substituting/types/substitution-value.js';
import type TermPath from '../../lib/substituting/types/term-path.js';
import type Term from '../../lib/substituting/types/term.js';
import type ValueTerm from '../../lib/substituting/types/value-term.js';
import writeTerm from '../../lib/substituting/write-term.js';
import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';
import type EventStamp from '../types/event-stamp.js';

import type ResolvedSubstitutionOptions from './types/resolved-substitution-options.js';
import type RunBounds from './types/run-bounds.js';
import type SubstitutionEvent from './types/substitution-event.js';
import type SubstitutionResult from './types/substitution-result.js';
import type SubstitutionSpec from './types/substitution-spec.js';

/**
 * The run behind a substitution handle: the machine stepped, its steps gated
 * into events, within the budget and the cap.
 *
 * @remarks
 * Building the source runs nothing: it holds the spec, the options and the
 * bounds. `start(mode)` notes when the run began; the run itself is the
 * `events` iterator — it steps only while it is pulled, and the same run
 * serves both modes, so `mode` changes nothing a consumer sees. `result`
 * fulfills once the run has ended: on its own ending, once every emitted
 * event was pulled; on a `stop()`, at once (below).
 *
 * **The loop.** From `loadProgram(spec.read.datums)`, the run repeats: if
 * `stop()` was called, it ends as `'cancel'`; otherwise it takes one
 * machine step ([`../../lib/substituting/step.ts`](../../lib/substituting/step.ts)),
 * counts it, and emits its event if the event's gate is on. Then a step whose
 * outcome is `done`, `model-break` or `error` ends the run with that outcome
 * (`done` is `'complete'`); otherwise the run ends as `'iteration-limit'` once
 * the steps taken reach `bounds.steps`, or as `'timeout'` once the run's own
 * time reaches `bounds.seconds`; otherwise it goes on. **The run's own time**
 * is the wall-clock time it spends stepping, summed over its stretches: the
 * first from `start` until it hands back its first event or ends, each later
 * one from the pull that resumes it until it hands back its next event or
 * ends, turns it gives the event loop included. The time an emitted event
 * waits to be pulled is not counted, so a run stepped by hand, one pull per
 * click, times out only once its own steps have taken `bounds.seconds`; a run
 * drained without pause, as a batch run is, counts nearly all the time since
 * `start`. Every step counts toward the cap, emitted or not, the ending step
 * included: `5` takes three — `form`, `value`, `done` — so it completes under
 * a cap of 3 and ends as `'iteration-limit'` under a cap of 2.
 *
 * **Yielding.** After every 100 steps the run gives the event loop a turn,
 * through a message channel, not a zero timer
 * ([`DOCS.md`](./DOCS.md) § Structural constraints), so a timer or a click
 * handler runs while a long run is drained and a `stop()` it makes is seen
 * at the next step. The run holds no channel, timer or listener once it has
 * ended.
 *
 * **The events**, one per step outcome whose gate is on — `form`, `define`,
 * `value`, `modelBreak`, `error`, and `rewrite` by its rule's own gate — each
 * frozen, built only when its gate is on, and stamped with `step`: its place
 * among the events emitted, from 1, without gaps. Text is written by
 * [`../../lib/substituting/write-term.ts`](../../lib/substituting/write-term.ts)
 * over the run's heap; a value's text is the value written as a whole term,
 * so it is never quoted. The fields, by the step outcome:
 *
 * - **form** → `form`: `formIndex` the state's, `expression` the outcome's,
 *   `text` the expression's.
 * - **rewrite** → `rewrite`: `rule`, `path`, `before` and `after` the
 *   rewrite's; `beforeText` and `afterText` their texts, each written as a
 *   whole term — so a quotation's after-text is bare, `(1 2)`, where the same
 *   list inside the whole expression is `'(1 2)`; `expression` the state's
 *   current expression after the step; `depth` the number of combinations
 *   on the path from the root to the redex, the redex excluded. A
 *   combination is a form standing where an expression stands whose first
 *   item is not the name of a special form (`define`, `lambda`, `if`,
 *   `cond`, `and`, `or`, `let`, `begin`, `quote`, `set!`, `delay`,
 *   `cons-stream`). A special form's own parts that are not expressions — a
 *   `cond` clause, a `let`'s binding list and each binding — are never
 *   combinations, whatever they hold. A redex at the root has depth 0; in
 *   `(* 2 (+ 1 1))` the redex `(+ 1 1)` has depth 1; in `(if (= 1 1) 2 3)`,
 *   `(cond ((= 1 1) 2))` and `(let ((x (+ 1 2))) x)` the redex has depth 0.
 * - **define** → `define`: `name`, `value`, and the value's `text`.
 * - **value** → `value`: `formIndex` the state's, `value`, and its `text`.
 * - **model-break** → `modelBreak`: `cause`.
 * - **error** → `error`: `failure`, the step's own object.
 * - **done** → no event.
 *
 * `datumPath` is the source datum the event is about: for `form`, `define`
 * and `value`, the top-level form's, `$.<formIndex>`; for `rewrite`, the
 * redex's own origin, `before.origin`; for `modelBreak`, the outcome's
 * `origin`; for `error`, the failure's `origin`. `span` is
 * `spec.read.byPath[datumPath]`, and both are `null` together where the
 * origin is `null`. The machine gives every term it makes the origin of the
 * redex it came from — a `begin` a compound rewrite made stands at the
 * call's datum, a computed value at its redex's — so over the reader's datums
 * no event's path is `null`: only the `begin` head name a rule makes has
 * none, and it is never a redex. A non-null path the reader holds no span
 * for is a defect of the machine (below), never answered with a default
 * span.
 *
 * **The result**, frozen, as the run ended:
 *
 * - `outcome` and `ok` — `ok` true exactly for `'complete'`.
 * - `events` — every event emitted, in order: the same objects the iterator
 *   gave.
 * - `stepsTaken` — the machine steps taken: the steps `step()` returned
 *   from — a step that throws is not counted; one whose event could not be
 *   built is.
 * - `value` and `text` — on `'complete'` only, the last top-level form's
 *   value and its text; `null` both when the last form was a definition,
 *   when the program has no forms, and on every other outcome.
 * - `error` — on `'error'`: the step's failure, the same object; or, for a
 *   defect, `{ kind: 'defect', message }`. Otherwise `null`.
 * - `modelBreak` — on `'model-break'`: `{ cause, datumPath }`, the outcome's
 *   cause and origin. Otherwise `null`.
 * - `heap` — the run's heap as it ended, the very array its states share
 *   (never frozen: the one mutable store).
 *
 * **A defect.** A throw from the machine — `step` given a state it was not
 * built for, a datum the reader does not produce, or a span the reader does
 * not hold — is caught once, at the run, and ends it as `'error'` with
 * `{ kind: 'defect', message }`, the thrown error's message. No `error` event
 * is emitted for a defect, whatever the gate: the event's failure is the
 * learner's, and a defect is the machine's.
 *
 * **The source's own settles.** `inertCancelResult()` — the run never
 * started — is outcome `'cancel'`, `ok` false, no events, `stepsTaken` 0,
 * every other field `null` but `heap`, a new empty array. `sourceDefectResult(cause)`
 * is outcome `'error'` with `{ kind: 'defect', message }`, the cause's
 * `message` when it is an `Error` and `String(cause)` otherwise, and the
 * events emitted and the steps taken so far.
 *
 * **Stopping.** `stop()` ends the run as `'cancel'` without waiting for a
 * pull. Made while the run is between steps — before its first, or while an
 * emitted event waits to be pulled — it fulfills `result` at once, with the
 * events emitted and the steps taken so far, and the iterator's next pull
 * answers done. Made while the run gives the event loop a turn, it is seen
 * at the next step. The handle's `cancel` and a `for await` loop's `break`
 * pull no further ([`../lib/execution-handle/create-execution.ts`](../lib/execution-handle/create-execution.ts)),
 * so a stop that waited for a pull would never settle. `stop()` before the
 * run's first step ends it having taken none; `stop()` after the run ended
 * changes nothing.
 *
 * The spec, the options and the bounds are read, never changed.
 */
export default function createSource(
	spec: SubstitutionSpec,
	options: ResolvedSubstitutionOptions,
	bounds: RunBounds,
): StreamingSource<SubstitutionEvent, SubstitutionResult> {
	const initial = loadProgram(spec.read.datums);
	const run: Run = {
		events: [],
		heap: initial.heap,
		stepsTaken: 0,
		value: null,
		spent: 0,
		stretchStartedAt: 0,
		stopRequested: false,
		turnPending: false,
		ended: false,
		// WHY the cast: the promise below runs its executor at once and puts the
		// real resolver here, before anything can call it.
		settle: undefined as never,
	};
	const result = new Promise<SubstitutionResult>(function holdTheDoor(resolve) {
		// eslint-disable-next-line functional/immutable-data -- the run's settle door, filled once, before anything reads it
		run.settle = resolve;
	});
	const scope: Scope = Object.freeze({ run, spec, options });
	return Object.freeze<StreamingSource<SubstitutionEvent, SubstitutionResult>>({
		start() {
			// eslint-disable-next-line functional/immutable-data -- the run's own clock, set once at ignition
			run.stretchStartedAt = performance.now();
		},
		stop() {
			// eslint-disable-next-line functional/immutable-data -- the run's own stop flag
			run.stopRequested = true;
			// WHY not while a turn is pending: the run resumes from it by itself and
			// sees the flag at its next step; settling now is for a run that waits
			// on a pull, which may never come.
			if (!run.turnPending) finish(run, CANCEL);
		},
		result,
		events: iterate(scope, bounds, initial),
		inertCancelResult() {
			return resultOf({ events: [], stepsTaken: 0, heap: [] }, CANCEL);
		},
		sourceDefectResult(cause) {
			return resultOf(run, defectEnding(cause));
		},
	});
}

/** How a run ended, as the result states it. */
type Ending = Pick<
	SubstitutionResult,
	'outcome' | 'value' | 'text' | 'error' | 'modelBreak'
>;

/** What the result reads off the run as it ended. */
type Settled = Pick<SubstitutionResult, 'events' | 'stepsTaken' | 'heap'>;

/** The run's one mutable store: what a pull, a stop and the settle share. */
type Run = {
	readonly events: SubstitutionEvent[];
	readonly heap: Heap<LambdaProcedure>;
	stepsTaken: number;

	/** The last top-level form's value, `null` after a definition. */
	value: SubstitutionValue | null;

	/** Milliseconds the run spent stepping in its closed stretches. */
	spent: number;

	/** When the open stretch began: at `start`, then at each resume. */
	stretchStartedAt: number;
	stopRequested: boolean;

	/** True while the run waits for its turn on the event loop. */
	turnPending: boolean;
	ended: boolean;
	settle: (result: SubstitutionResult) => void;
};

type Scope = {
	readonly run: Run;
	readonly spec: SubstitutionSpec;
	readonly options: ResolvedSubstitutionOptions;
};

type FormEvent = Extract<SubstitutionEvent, { event: 'form' }>;
type RewriteEvent = Extract<SubstitutionEvent, { event: 'rewrite' }>;
type DefineEvent = Extract<SubstitutionEvent, { event: 'define' }>;
type ValueEvent = Extract<SubstitutionEvent, { event: 'value' }>;
type ModelBreakEvent = Extract<SubstitutionEvent, { event: 'modelBreak' }>;
type ErrorEvent = Extract<SubstitutionEvent, { event: 'error' }>;

/** Steps between two turns given to the event loop. */
const STEPS_PER_TURN = 100;

const SPECIAL_FORMS: ReadonlySet<string> = new Set([
	'define',
	'lambda',
	'if',
	'cond',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
]);

/** The run: steps the machine while pulled, until it ends. */
async function* iterate(
	scope: Scope,
	bounds: RunBounds,
	initial: MachineState,
): AsyncGenerator<SubstitutionEvent, void, undefined> {
	const { run } = scope;
	let state = initial;
	try {
		for (;;) {
			if (run.stopRequested) {
				finish(run, CANCEL);
				return;
			}
			const outcome = step(state);
			/* eslint-disable functional/immutable-data -- the run's own counters and record */
			run.stepsTaken += 1;
			noteValue(run, outcome);
			const event = eventOf(outcome, state, scope);
			if (event !== null) {
				run.events.push(event);
				run.spent += performance.now() - run.stretchStartedAt;
				yield event;
				run.stretchStartedAt = performance.now();
				// WHY: a stop made while the event waited has settled the run.
				if (run.ended) return;
			}
			const ending = endingOf(outcome, run, bounds);
			if (ending !== null) {
				finish(run, ending);
				return;
			}
			state = outcome.state;
			if (run.stepsTaken % STEPS_PER_TURN === 0) {
				run.turnPending = true;
				await giveTurn();
				run.turnPending = false;
			}
			/* eslint-enable functional/immutable-data -- the loop's writes are done */
		}
	} catch (cause) {
		finish(run, defectEnding(cause));
	}
}

/** The event loop's turn, through a message channel: no clamped timer. */
function giveTurn(): Promise<void> {
	return new Promise(function waitForTheMessage(resolve) {
		const { port1, port2 } = new MessageChannel();
		// eslint-disable-next-line functional/immutable-data -- the port's own handler; it closes the port, so the run holds none after the turn
		port1.onmessage = function endTheTurn() {
			port1.close();
			resolve();
		};
		port2.postMessage(null);
	});
}

/** Settles the run as `ending` says; the result is its promise's, so a later call changes nothing. */
function finish(run: Run, ending: Ending): void {
	/* eslint-disable functional/immutable-data -- the run's own end flag */
	run.ended = true;
	/* eslint-enable functional/immutable-data -- the flag is set */
	run.settle(resultOf(run, ending));
}

function resultOf(record: Settled, ending: Ending): SubstitutionResult {
	return Object.freeze<SubstitutionResult>({
		outcome: ending.outcome,
		ok: ending.outcome === 'complete',
		events: Object.freeze(record.events.slice()),
		stepsTaken: record.stepsTaken,
		value: ending.value,
		text: ending.text,
		error: ending.error,
		modelBreak: ending.modelBreak,
		heap: record.heap,
	});
}

function endedAs(
	outcome: Ending['outcome'],
	fields: Partial<Omit<Ending, 'outcome'>> = {},
): Ending {
	return {
		outcome,
		value: null,
		text: null,
		error: null,
		modelBreak: null,
		...fields,
	};
}

const CANCEL = endedAs('cancel');

function defectEnding(cause: unknown): Ending {
	const message = cause instanceof Error ? cause.message : String(cause);
	return endedAs('error', {
		error: Object.freeze({ kind: 'defect', message }),
	});
}

/** The run's end after a step, or `null` while it goes on. */
function endingOf(
	outcome: StepOutcome,
	run: Run,
	bounds: RunBounds,
): Ending | null {
	if (outcome.kind === 'done') return completeEnding(run);
	// eslint-disable-next-line sonarjs/no-duplicate-string -- the step outcome's kind and the run's outcome share one name; each is a type's literal
	if (outcome.kind === 'model-break') {
		return endedAs('model-break', {
			modelBreak: Object.freeze({
				cause: outcome.cause,
				datumPath: outcome.origin,
			}),
		});
	}
	if (outcome.kind === 'error') {
		return endedAs('error', { error: outcome.failure });
	}
	if (run.stepsTaken >= bounds.steps) return endedAs('iteration-limit');
	if (
		run.spent + (performance.now() - run.stretchStartedAt) >=
		bounds.seconds * 1000
	) {
		return endedAs('timeout');
	}
	return null;
}

function completeEnding(run: Run): Ending {
	const { value } = run;
	return endedAs('complete', {
		value,
		text: value === null ? null : textOfValue(value, run.heap),
	});
}

/** A form's value stands until a definition or another value replaces it. */
function noteValue(run: Run, outcome: StepOutcome): void {
	/* eslint-disable functional/immutable-data -- the run's own last-value cell */
	if (outcome.kind === 'value') run.value = outcome.value;
	if (outcome.kind === 'define') run.value = null;
	/* eslint-enable functional/immutable-data -- the cell is written */
}

/** A value written as a whole term: never quoted. */
function textOfValue(
	value: SubstitutionValue,
	heap: Heap<LambdaProcedure>,
): string {
	return writeTerm(
		{ kind: 'value', value, origin: null } satisfies ValueTerm,
		heap,
	);
}

/** The event a step outcome makes, or `null` when its gate is off or it makes none. */
function eventOf(
	outcome: StepOutcome,
	before: MachineState,
	scope: Scope,
): SubstitutionEvent | null {
	const { options } = scope;
	if (outcome.kind === 'form') {
		return options.form ? formEvent(outcome, scope) : null;
	}
	if (outcome.kind === 'rewrite') {
		return options.rewrite[outcome.rewrite.rule]
			? rewriteEvent(outcome, before, scope)
			: null;
	}
	if (outcome.kind === 'define') {
		return options.define ? defineEvent(outcome, scope) : null;
	}
	if (outcome.kind === 'value') {
		return options.value ? valueEvent(outcome, scope) : null;
	}
	if (outcome.kind === 'model-break') {
		return options.modelBreak ? modelBreakEvent(outcome, scope) : null;
	}
	if (outcome.kind === 'error') {
		return options.error ? errorEvent(outcome, scope) : null;
	}
	return null;
}

/** The stamp: the next place among the emitted events, and the datum's span. */
function stampOf<TName extends string>(
	scope: Scope,
	event: TName,
	datumPath: DatumPath | null,
): EventStamp<TName> {
	return {
		step: scope.run.events.length + 1,
		event,
		datumPath,
		span: spanOf(scope.spec, datumPath),
	};
}

function spanOf(
	spec: SubstitutionSpec,
	datumPath: DatumPath | null,
): EventStamp<string>['span'] {
	if (datumPath === null) return null;
	const span = spec.read.byPath[datumPath];
	if (span === undefined) {
		throw new Error(`the reader holds no span for the datum at ${datumPath}`);
	}
	return span;
}

function topLevelPath(state: MachineState): DatumPath {
	return `$.${String(state.formIndex)}`;
}

function formEvent(
	outcome: Extract<StepOutcome, { kind: 'form' }>,
	scope: Scope,
): FormEvent {
	const { state, expression } = outcome;
	return Object.freeze<FormEvent>({
		...stampOf(scope, 'form', topLevelPath(state)),
		formIndex: state.formIndex,
		expression,
		text: writeTerm(expression, scope.run.heap),
	});
}

function rewriteEvent(
	outcome: Extract<StepOutcome, { kind: 'rewrite' }>,
	before: MachineState,
	scope: Scope,
): RewriteEvent {
	const { rewrite, state } = outcome;
	const { heap } = scope.run;
	return Object.freeze<RewriteEvent>({
		...stampOf(scope, 'rewrite', rewrite.before.origin),
		rule: rewrite.rule,
		path: rewrite.path,
		// WHY the casts: a rewrite is a step inside a form, so both expressions are terms.
		depth: depthOf(before.expression as Term, rewrite.path),
		before: rewrite.before,
		after: rewrite.after,
		beforeText: writeTerm(rewrite.before, heap),
		afterText: writeTerm(rewrite.after, heap),
		expression: state.expression as Term,
	});
}

function defineEvent(
	outcome: Extract<StepOutcome, { kind: 'define' }>,
	scope: Scope,
): DefineEvent {
	return Object.freeze<DefineEvent>({
		...stampOf(scope, 'define', topLevelPath(outcome.state)),
		name: outcome.name,
		value: outcome.value,
		text: textOfValue(outcome.value, scope.run.heap),
	});
}

function valueEvent(
	outcome: Extract<StepOutcome, { kind: 'value' }>,
	scope: Scope,
): ValueEvent {
	return Object.freeze<ValueEvent>({
		...stampOf(scope, 'value', topLevelPath(outcome.state)),
		formIndex: outcome.state.formIndex,
		value: outcome.value,
		text: textOfValue(outcome.value, scope.run.heap),
	});
}

function modelBreakEvent(
	outcome: Extract<StepOutcome, { kind: 'model-break' }>,
	scope: Scope,
): ModelBreakEvent {
	return Object.freeze<ModelBreakEvent>({
		...stampOf(scope, 'modelBreak', outcome.origin),
		cause: outcome.cause,
	});
}

function errorEvent(
	outcome: Extract<StepOutcome, { kind: 'error' }>,
	scope: Scope,
): ErrorEvent {
	return Object.freeze<ErrorEvent>({
		...stampOf(scope, 'error', outcome.failure.origin),
		failure: outcome.failure,
	});
}

/**
 * How many levels of a special form's own parts sit between a form and the
 * expressions inside it: a `cond`'s clause, a `let`'s binding list and then
 * each binding. Forms with none are absent.
 */
const PART_LEVELS: ReadonlyMap<string, number> = new Map([
	['cond', 1],
	['let', 2],
]);

/**
 * The combinations on the path from the root to the redex, the redex
 * excluded: a form standing where an expression stands whose first item is
 * not a special form's keyword. A `cond` clause, a `let`'s binding list and
 * each binding are parts, never combinations.
 */
function depthOf(root: Term, path: TermPath): number {
	let depth = 0;
	let term = root;
	// How many levels of parts the term at hand is still inside; 0 is an expression.
	let partLevels = 0;
	for (const index of path) {
		// WHY the cast: the path came from `findRedex` on this expression, so
		// every term it passes through is a form.
		const form = term as FormTerm;
		if (partLevels === 0 && !SPECIAL_FORMS.has(keywordOf(form))) depth += 1;
		partLevels = partLevelsBelow(form, partLevels);
		term = form.items[index];
	}
	return depth;
}

/** A form's first item as a keyword, or `''` when that item is not a name. */
function keywordOf(form: FormTerm): string {
	const head = form.items[0];
	return head.kind === 'name' ? head.name : '';
}

/** The part levels an item of `form` is inside, `form` itself inside `partLevels`. */
function partLevelsBelow(form: FormTerm, partLevels: number): number {
	if (partLevels > 0) return partLevels - 1;
	return PART_LEVELS.get(keywordOf(form)) ?? 0;
}
