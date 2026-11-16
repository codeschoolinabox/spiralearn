import loadProgram from '../../lib/framing/load-program.js';
import step from '../../lib/framing/step.js';
import type EnvironmentValue from '../../lib/framing/types/environment-value.js';
import type MachineState from '../../lib/framing/types/machine-state.js';
import type StepOutcome from '../../lib/framing/types/step-outcome.js';
import writeEnvironmentValue from '../../lib/framing/write-environment-value.js';
import type { DatumPath } from '../../lib/reading/types.js';
import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';
import type EventStamp from '../types/event-stamp.js';

import type EnvironmentEvent from './types/environment-event.js';
import type EnvironmentResult from './types/environment-result.js';
import type EnvironmentSpec from './types/environment-spec.js';
import type ResolvedEnvironmentOptions from './types/resolved-environment-options.js';
import type RunBounds from './types/run-bounds.js';
import type WrittenBinding from './types/written-binding.js';

/**
 * The run behind an environment handle: the machine stepped, its moments
 * gated into events, within the budget and the cap.
 *
 * @remarks
 * Building the source runs nothing: it loads the program
 * ([`../../lib/framing/load-program.ts`](../../lib/framing/load-program.ts))
 * and holds the spec, the options and the bounds. `start(mode)` notes when the
 * run began; the run itself is the `events` iterator — it steps only while it
 * is pulled, and the same run serves both modes, so `mode` changes nothing a
 * consumer sees. `result` fulfills once the run has ended: on its own ending,
 * once every emitted event was pulled; on a `stop()`, at once (below).
 *
 * **The loop.** From the loaded state, the run repeats: if `stop()` was
 * called, it ends as `'cancel'`; otherwise it takes one machine step
 * ([`../../lib/framing/step.ts`](../../lib/framing/step.ts)), counts it, and
 * emits its event if the event's gate is on. Then a step whose outcome is
 * `done` or `error` ends the run with that outcome (`done` is `'complete'`);
 * otherwise the run ends as `'iteration-limit'` once the steps taken reach
 * `bounds.steps`, or as `'timeout'` once the run's own time reaches
 * `bounds.seconds`; otherwise it goes on with the outcome's state. **The run's
 * own time** is the wall-clock time it spends stepping, summed over its
 * stretches: the first from `start` until it hands back its first event or
 * ends, each later one from the pull that resumes it until it hands back its
 * next event or ends, turns it gives the event loop included. The time an
 * emitted event waits to be pulled is not counted, so a run stepped by hand,
 * one pull per click, times out only once its own steps have taken
 * `bounds.seconds`; a run drained without pause, as a batch run is, counts
 * nearly all the time since `start`. Every step counts toward the cap,
 * emitted or not, a `move` and the ending step included: `5` takes four —
 * its `form`, the `move` that hands the literal on, its `value`, then `done`
 * — so it completes under a cap of 4 and ends as `'iteration-limit'` under a
 * cap of 3. The run reads no state but the one it steps and the loaded
 * state's stores; it never reads an `error` outcome's `control` or `stack`
 * as where the run stopped — the failure's `origin` says where.
 *
 * **Yielding.** After every 100 steps the run gives the event loop a turn,
 * through a message channel, not a zero timer
 * ([`DOCS.md`](./DOCS.md) § Structural constraints), so a timer or a click
 * handler runs while a long run is drained and a `stop()` it makes is seen
 * at the next step. The run holds no channel, timer or listener once it has
 * ended.
 *
 * **The events**, one per step outcome whose gate is on — the outcome's
 * `kind` is the event's name and its gate, a `move` and `done` making none —
 * each frozen, built only when its gate is on (a gated-off moment writes no
 * text), and stamped with `step`: its place among the events emitted, from 1,
 * without gaps. A text is a value written by
 * [`../../lib/framing/write-environment-value.ts`](../../lib/framing/write-environment-value.ts)
 * over the run's heap and promises as they stand once the step is taken. A
 * binding list is frozen, each binding `{ name, value, text }` frozen, in the
 * order of its names. The fields, by the step outcome:
 *
 * - **form** → `form`: `formIndex` and `expression`, the outcome's own.
 * - **lookup** → `lookup`: `name`, `frameId`, `foundIn`, `hops` and `value`,
 *   the outcome's; `text` the value's.
 * - **procedure** → `procedure`: from the outcome's `closure` — its `id` as
 *   `procedureId`, its `name`, its `parameters` (the closure's own array) and
 *   its `frameId`; `text` the closure's.
 * - **call** → `call`: `procedureId` the closure's `id`; `frameId`,
 *   `callerFrameId` and `tail` the outcome's; `parentFrameId` the closure's
 *   `frameId`; `bindings` the closure's `parameters` with the outcome's
 *   `arguments`, one for one.
 * - **primitive** → `primitive`: `name`, `arguments` (the outcome's own
 *   array) and `value` the outcome's; `argumentTexts` a frozen array, each
 *   argument's text in order; `text` the value's.
 * - **mutate** → `mutate`: `pairId` the outcome's `pair`'s `id`; `slot` and
 *   `value` the outcome's; `text` the value's.
 * - **let** → `let`: `frameId` the outcome's; `parentFrameId` its `parent`;
 *   `bindings` its `names` with its `values`, one for one.
 * - **define**, **assign** → the same name: `frameId`, `name` and `value`
 *   the outcome's; `text` the value's.
 * - **return** → `return`: `procedureId`, `frameId`, `callerFrameId` and
 *   `value` the outcome's; `text` the value's.
 * - **delay** → `delay`: `promiseId` the outcome's `promise`'s `id`;
 *   `frameId` the outcome's; `pairId` its `pair`'s `id`, or `null` with it.
 * - **force** → `force`: `promiseId` the `promise`'s `id`; `memoized` the
 *   outcome's; `value` the outcome's and `text` its text, `null` both when
 *   `value` is `null`.
 * - **remember** → `remember`: `promiseId` the `promise`'s `id`; `value` the
 *   outcome's; `text` its text.
 * - **value** → `value`: `formIndex` and `value` the outcome's; `text` the
 *   value's.
 * - **error** → `error`: `failure`, the step's own object.
 * - **move**, **done** → no event.
 *
 * `datumPath` is the outcome's `origin` — for `error`, the failure's — and
 * `span` is `spec.read.byPath[datumPath]`; both are `null` together where
 * the origin is `null`. A non-null path the reader holds no span for is a
 * defect of the machine (below), never answered with a default span.
 *
 * **The result**, frozen, as the run ended:
 *
 * - `outcome` and `ok` — `ok` true exactly for `'complete'`.
 * - `events` — every event emitted, in order: the same objects the iterator
 *   gave.
 * - `stepsTaken` — the machine steps taken: the steps `step()` returned
 *   from — a step that throws is not counted; one whose event could not be
 *   built is.
 * - `value` and `text` — on `'complete'` only: the value of the last
 *   `value` outcome when its `formIndex` is the program's last form's, and
 *   its text, written at the settle; `null` both when the last form is a
 *   definition, when the program has no forms, and on every other outcome.
 * - `error` — on `'error'`: the step's failure, the same object; or, for a
 *   defect, `{ kind: 'defect', message }`. Otherwise `null`.
 * - `frames`, `promises` and `heap` — the run's three stores as it ended,
 *   the loaded state's arrays, which every state of the run shares (never
 *   frozen: the run's mutable stores).
 *
 * **A defect.** A throw from the machine or the writer — `step` given a state
 * it was not built for, a datum the reader does not produce, an id no store
 * holds, or a span the reader does not hold — is caught once, at the run, and
 * ends it as `'error'` with `{ kind: 'defect', message }`, the thrown error's
 * message. No `error` event is emitted for a defect, whatever the gate: the
 * event's failure is the learner's, and a defect is the machine's.
 *
 * **The source's own settles.** `inertCancelResult()` — the run never
 * started — is outcome `'cancel'`, `ok` false, no events, `stepsTaken` 0,
 * `value`, `text` and `error` `null`, and the loaded state's stores: the
 * frames holding the empty global frame, no promise, no pair.
 * `sourceDefectResult(cause)` is outcome `'error'` with
 * `{ kind: 'defect', message }`, the cause's `message` when it is an `Error`
 * and `String(cause)` otherwise, the events emitted and the steps taken so
 * far, and the run's stores.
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
	spec: EnvironmentSpec,
	options: ResolvedEnvironmentOptions,
	bounds: RunBounds,
): StreamingSource<EnvironmentEvent, EnvironmentResult> {
	const initial = loadProgram(spec.read.datums);
	const run: Run = {
		events: [],
		frames: initial.frames,
		promises: initial.promises,
		heap: initial.heap,
		lastFormIndex: initial.program.length - 1,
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
	const result = new Promise<EnvironmentResult>(function holdTheDoor(resolve) {
		// eslint-disable-next-line functional/immutable-data -- the run's settle door, filled once, before anything reads it
		run.settle = resolve;
	});
	const scope: Scope = Object.freeze({ run, spec, options });
	return Object.freeze<StreamingSource<EnvironmentEvent, EnvironmentResult>>({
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
			return resultOf({ ...run, events: [], stepsTaken: 0 }, CANCEL);
		},
		sourceDefectResult(cause) {
			return resultOf(run, defectEnding(cause));
		},
	});
}

/** How a run ended, as the result states it. */
type Ending = Pick<EnvironmentResult, 'outcome' | 'value' | 'text' | 'error'>;

/** What the result reads off the run as it ended. */
type Settled = Pick<
	EnvironmentResult,
	'events' | 'stepsTaken' | 'frames' | 'promises' | 'heap'
>;

/** The run's one mutable store: what a pull, a stop and the settle share. */
type Run = Settled & {
	readonly events: EnvironmentEvent[];

	/** The index of the program's last form; `-1` for a program with none. */
	readonly lastFormIndex: number;
	stepsTaken: number;

	/** The last top-level form's value, `null` while it has none. */
	value: EnvironmentValue | null;

	/** Milliseconds the run spent stepping in its closed stretches. */
	spent: number;

	/** When the open stretch began: at `start`, then at each resume. */
	stretchStartedAt: number;
	stopRequested: boolean;

	/** True while the run waits for its turn on the event loop. */
	turnPending: boolean;
	ended: boolean;
	settle: (result: EnvironmentResult) => void;
};

type Scope = {
	readonly run: Run;
	readonly spec: EnvironmentSpec;
	readonly options: ResolvedEnvironmentOptions;
};

/** Steps between two turns given to the event loop. */
const STEPS_PER_TURN = 100;

/** The run: steps the machine while pulled, until it ends. */
async function* iterate(
	scope: Scope,
	bounds: RunBounds,
	initial: MachineState,
): AsyncGenerator<EnvironmentEvent, void, undefined> {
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
			const event = eventOf(outcome, scope);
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

function resultOf(record: Settled, ending: Ending): EnvironmentResult {
	return Object.freeze<EnvironmentResult>({
		outcome: ending.outcome,
		ok: ending.outcome === 'complete',
		events: Object.freeze(record.events.slice()),
		stepsTaken: record.stepsTaken,
		value: ending.value,
		text: ending.text,
		error: ending.error,
		frames: record.frames,
		promises: record.promises,
		heap: record.heap,
	});
}

function endedAs(
	outcome: Ending['outcome'],
	fields: Partial<Omit<Ending, 'outcome'>> = {},
): Ending {
	return { outcome, value: null, text: null, error: null, ...fields };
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
		text: value === null ? null : textOf(run, value),
	});
}

/** The program's value is its last form's: a value of any earlier form is not it. */
function noteValue(run: Run, outcome: StepOutcome): void {
	/* eslint-disable functional/immutable-data -- the run's own last-value cell */
	if (outcome.kind === 'value') {
		run.value = outcome.formIndex === run.lastFormIndex ? outcome.value : null;
	}
	/* eslint-enable functional/immutable-data -- the cell is written */
}

/** A value as Scheme prints it, over the run's heap and promises as they stand. */
function textOf(run: Run, value: EnvironmentValue): string {
	return writeEnvironmentValue(value, run.heap, run.promises);
}

/** The event a step outcome makes, or `null` when its gate is off or it makes none. */
function eventOf(outcome: StepOutcome, scope: Scope): EnvironmentEvent | null {
	if (outcome.kind === 'move' || outcome.kind === 'done') return null;
	return scope.options[outcome.kind] ? buildEvent(outcome, scope) : null;
}

type Moment = Exclude<StepOutcome, { kind: 'move' | 'done' }>;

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
	spec: EnvironmentSpec,
	datumPath: DatumPath | null,
): EventStamp<string>['span'] {
	if (datumPath === null) return null;
	const span = spec.read.byPath[datumPath];
	if (span === undefined) {
		throw new Error(`the reader holds no span for the datum at ${datumPath}`);
	}
	return span;
}

/** A binding list: each name with its value and the value's text, frozen. */
function bindingsOf(
	run: Run,
	names: readonly string[],
	values: readonly EnvironmentValue[],
): readonly WrittenBinding[] {
	return Object.freeze(
		names.map(function bindingOf(name, index) {
			const value = values[index];
			return Object.freeze<WrittenBinding>({
				name,
				value,
				text: textOf(run, value),
			});
		}),
	);
}

/** The frozen event of a moment; its gate is on. */
function buildEvent(outcome: Moment, scope: Scope): EnvironmentEvent {
	if (outcome.kind === 'error') {
		return Object.freeze<EnvironmentEvent>({
			...stampOf(scope, 'error', outcome.failure.origin),
			failure: outcome.failure,
		});
	}
	return Object.freeze<EnvironmentEvent>(aboutEvent(outcome, scope));
}

/** The event of a moment about a written datum, by the outcome's kind. */
function aboutEvent(
	outcome: Exclude<Moment, { kind: 'error' }>,
	scope: Scope,
): EnvironmentEvent {
	const { run } = scope;
	const stamp = stampOf(scope, outcome.kind, outcome.origin);
	if (outcome.kind === 'form') {
		return {
			...stamp,
			event: 'form',
			formIndex: outcome.formIndex,
			expression: outcome.expression,
		};
	}
	if (outcome.kind === 'lookup') {
		return {
			...stamp,
			event: 'lookup',
			name: outcome.name,
			frameId: outcome.frameId,
			foundIn: outcome.foundIn,
			hops: outcome.hops,
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	if (outcome.kind === 'procedure') {
		const { closure } = outcome;
		return {
			...stamp,
			event: 'procedure',
			procedureId: closure.id,
			name: closure.name,
			parameters: closure.parameters,
			frameId: closure.frameId,
			text: textOf(run, closure),
		};
	}
	if (outcome.kind === 'call') {
		const { closure } = outcome;
		return {
			...stamp,
			event: 'call',
			procedureId: closure.id,
			frameId: outcome.frameId,
			parentFrameId: closure.frameId,
			callerFrameId: outcome.callerFrameId,
			bindings: bindingsOf(run, closure.parameters, outcome.arguments),
			tail: outcome.tail,
		};
	}
	if (outcome.kind === 'primitive') {
		return {
			...stamp,
			event: 'primitive',
			name: outcome.name,
			arguments: outcome.arguments,
			argumentTexts: Object.freeze(
				outcome.arguments.map(function textOfArgument(argument) {
					return textOf(run, argument);
				}),
			),
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	if (outcome.kind === 'mutate') {
		return {
			...stamp,
			event: 'mutate',
			pairId: outcome.pair.id,
			slot: outcome.slot,
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	return aboutRestEvent(outcome, stamp, scope);
}

type RestMoment = Exclude<
	Moment,
	{
		kind:
			| 'error'
			| 'form'
			| 'lookup'
			| 'procedure'
			| 'call'
			| 'primitive'
			| 'mutate';
	}
>;

/** The rest of the moments about a written datum. */
function aboutRestEvent(
	outcome: RestMoment,
	stamp: Omit<EventStamp<string>, 'event'>,
	scope: Scope,
): EnvironmentEvent {
	const { run } = scope;
	if (outcome.kind === 'let') {
		return {
			...stamp,
			event: 'let',
			frameId: outcome.frameId,
			parentFrameId: outcome.parent,
			bindings: bindingsOf(run, outcome.names, outcome.values),
		};
	}
	if (outcome.kind === 'return') {
		return {
			...stamp,
			event: 'return',
			procedureId: outcome.procedureId,
			frameId: outcome.frameId,
			callerFrameId: outcome.callerFrameId,
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	if (outcome.kind === 'delay') {
		return {
			...stamp,
			event: 'delay',
			promiseId: outcome.promise.id,
			frameId: outcome.frameId,
			pairId: outcome.pair === null ? null : outcome.pair.id,
		};
	}
	if (outcome.kind === 'force') {
		const { value } = outcome;
		return {
			...stamp,
			event: 'force',
			promiseId: outcome.promise.id,
			memoized: outcome.memoized,
			value,
			text: value === null ? null : textOf(run, value),
		};
	}
	if (outcome.kind === 'remember') {
		return {
			...stamp,
			event: 'remember',
			promiseId: outcome.promise.id,
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	if (outcome.kind === 'value') {
		return {
			...stamp,
			event: 'value',
			formIndex: outcome.formIndex,
			value: outcome.value,
			text: textOf(run, outcome.value),
		};
	}
	return {
		...stamp,
		event: outcome.kind,
		frameId: outcome.frameId,
		name: outcome.name,
		value: outcome.value,
		text: textOf(run, outcome.value),
	};
}
