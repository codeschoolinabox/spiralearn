import allocatePair from '../evaluating/allocate-pair.js';
import isAtom from '../reading/is-atom.js';
import isPair from '../reading/is-pair.js';
import type { Datum, DatumPath } from '../reading/types.js';

import applyProcedure from './apply-procedure.js';
import assignName from './assign-name.js';
import defineName from './define-name.js';
import extendEnvironment from './extend-environment.js';
import storeForced from './store-forced.js';
import type ContinuationStack from './types/continuation-stack.js';
import type Continuation from './types/continuation.js';
import type Control from './types/control.js';
import type EnvironmentValue from './types/environment-value.js';
import type LocatedDatum from './types/located-datum.js';
import type MachineState from './types/machine-state.js';
import type PromiseReference from './types/promise-reference.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step handing a value to the work on top of the stack: the work takes it
 * and goes on with its next sub-expression, binds, assigns or remembers it,
 * makes a `let`'s frame, builds a `cons-stream`'s pair and its promise,
 * returns it to a caller, or — a combination's last value in — applies.
 *
 * @remarks
 * `state` is the state the step is taken from, its `control` handing on
 * `value`; the work on top is `state.stack.head`. Paths: the item at index
 * `k`, counting from 0, of a list at `p` is at `p` followed by `.1` `k` times
 * and then `.0`.
 *
 * **The state after.** Every outcome's `state` is a new frozen state but for
 * `error`'s, as each rule gives. The new state keeps `state`'s `program`,
 * `formIndex`, `frames`, `promises`, `heap` and `nextProcedureId` — the same
 * objects. **Taking off** the work leaves the stack at `state.stack.tail`; every
 * rule takes it off first. **Pushing** makes a new stack node on the stack the
 * rule has reached; a rule that pushes nothing leaves it there. **Going on
 * with** an expression `e` in a frame `f` is `control` `{ kind: 'evaluate',
 * expression: e, frameId: f }`; **handing on** a value `v` is `control` `{
 * kind: 'continue', value: v }`. **Going on with a body** `e…` in `f` is
 * [`eval-expression.ts`](./eval-expression.ts)'s: one expression is gone on
 * with, nothing pushed; two or more push `{ kind: 'sequence', frameId: f,
 * remaining }`, `remaining` the expressions after the first, and go on with
 * the first. Truth: only the boolean `#f` is false.
 *
 * The rules, by the work on top:
 *
 * - **`top`** — the form's work ends: `control` `null`. Not a definition: a
 *   `value` moment, `formIndex` the work's, `value`, `origin` the form's path
 *   `$.<formIndex>`. A definition: a `move` — its `define` moment came before.
 * - **`operands`** — `value` joins its `evaluated`, after the others. With
 *   expressions `remaining`: a `move` that pushes the work again, `evaluated`
 *   with `value` and `remaining` the expressions after the first, and goes on
 *   with the first in the work's frame. With none: the step is
 *   [`apply-procedure.ts`](./apply-procedure.ts)'s, on a new frozen state with
 *   the work taken off — its `control` `state.control` — the work's `rule`, the values,
 *   its `frameId` and its `origin`; its outcome is this step's, as it gives it.
 * - **`if`** — a `move`: `value` true, going on with `consequent`; false, with
 *   `alternative`, or handing on the unspecified value when it is `null`; in
 *   the work's frame.
 * - **`cond`** — `value` true: a `move` going on with the clause's `body` in
 *   the work's frame, or, the body empty — a clause of a test alone — handing
 *   `value` on. False, with no clause `remaining`: a `move` handing on the
 *   unspecified value. False, with clauses `remaining`, the first of them
 *   next: headed by the symbol `else`, a `move` going on with its items after
 *   `else` as a body; otherwise `(test e…)`, a `move` that pushes `{ kind:
 *   'cond', frameId, body: e…, remaining: <the clauses after it>, origin }`,
 *   the work's `frameId` and `origin`, and goes on with `test`.
 * - **`and`** — `value` false, or no expression `remaining`: a `move` handing
 *   `value` on. Otherwise, one expression remaining: a `move` going on with it,
 *   nothing pushed; more: a `move` that pushes `{ kind: 'and', frameId,
 *   remaining: <the expressions after the first> }` and goes on with the first.
 * - **`or`** — the same, `value` true in place of false.
 * - **`sequence`** — `value` is dropped: a `move` going on with the
 *   expressions `remaining` as a body, in the work's frame.
 * - **`let`** — `value` joins its `evaluated`. With expressions `remaining`: a
 *   `move` that pushes the work again, `evaluated` with `value`, `remaining` the
 *   expressions after the first, and goes on with the first in the work's
 *   frame. With none: a `let` moment — a new frame
 *   ([`extend-environment.ts`](./extend-environment.ts)), its parent the work's
 *   `frameId`, binding each name to the value at its position; the moment
 *   carries its id as `frameId`, `parent` the work's `frameId`, `names`, the
 *   `values`, `origin` the work's — then going on with the work's `body` in the
 *   new frame.
 * - **`define`** — a `define` moment: the name bound to `value` in the work's
 *   frame ([`define-name.ts`](./define-name.ts)); the moment carries that
 *   `frameId`, `name`, `value` and the work's `origin`; it hands on the
 *   unspecified value. Stated limit: MIT 12.1 answers a top-level definition
 *   with its name's symbol, and a body whose last form is a `define` with an
 *   object of its own.
 * - **`assign`** — the binding changed up the chain from the work's frame
 *   ([`assign-name.ts`](./assign-name.ts)). Found: an `assign` moment carrying
 *   the frame that binds it as `frameId`, `name`, `value` and the work's
 *   `origin`, handing on the unspecified value. Stated limit: MIT 12.1 gives
 *   the value the binding held before. Not found: an `unbound-name` failure,
 *   `Unbound variable: <name>`, its `origin` the work's, the state `state`
 *   itself.
 * - **`cons-stream`** — a `delay` moment: a new promise, its cell `{ forced:
 *   false, expression: <the work's cdr>, frameId: <the work's> }` appended to
 *   `state.promises` at id the store's length before, and one new reference
 *   `{ type: 'promise', id }`; then a new pair, its car `value` and its cdr the
 *   reference ([`../evaluating/allocate-pair.ts`](../evaluating/allocate-pair.ts)).
 *   The moment carries the reference, the work's `frameId`, `pair` the pair,
 *   and `origin` the `cons-stream` form's path — the cdr's path, item 2 of the
 *   form, without its trailing `.1.1.0` — and hands the pair on.
 * - **`remember`** — the promise's value stored
 *   ([`store-forced.ts`](./store-forced.ts)): an unforced cell takes `value`;
 *   a cell already forced keeps its own — the first value to arrive is the
 *   one remembered, as MIT 12.1 keeps it. A `remember` moment: `promise` a new
 *   frozen `{ type: 'promise', id: <the work's promiseId> }` — a description of
 *   the promise, never a value the program sees — `value` the cell's value
 *   after the store, and `origin` the delayed expression's path when the cell
 *   was unforced before the step, `null` when it was already forced; it hands
 *   the cell's value on.
 * - **`return`** — a `return` moment carrying the work's `procedureId`,
 *   `frameId` and `callerFrameId`, `value` and `origin` `null`, handing `value`
 *   on.
 *
 * **What it writes.** Only the stores, through the functions named above: one
 * frame appended by a `let`; a frame put at an id by `define` or `assign`; a
 * promise appended by `cons-stream`, and a pair allocated; a cell put by
 * `remember`; and what apply-procedure writes. `error` writes nothing.
 *
 * **Frozen.** The outcome, its state, the control, every stack node and
 * continuation pushed and its arrays, the promise cell and its reference, the
 * `remember` description, and every value a rule builds; a value or located
 * datum it was handed or read is shared as it is, so the outcome is
 * deep-frozen when they are ([`README.md`](./README.md) § Stated limits).
 *
 * **Defects.** An empty stack; a `cond` clause that is not a list ending in
 * `()`, is empty, or is an `else` clause with no expression; a frame id that
 * names no frame where a rule reads the frames — a `let`'s last value, a
 * `define`, an `assign`, as extend-environment, define-name and assign-name
 * throw; and a promise id that names no cell where `remember` reads the store
 * are a defect of the machine, its caller, and throw, writing nothing
 * ([`DOCS.md`](./DOCS.md) § Structural constraints). No other rule reads a
 * frame or promise id: it is carried on as it is.
 *
 * A clause's items are read along its cdrs with a loop: a clause of ten
 * thousand expressions is stepped without growing the JavaScript stack.
 */
export default function continueWith(
	state: MachineState,
	value: EnvironmentValue,
): StepOutcome {
	if (state.stack === null) {
		throw new Error('continueWith: no work is waiting for a value');
	}
	const { head: work, tail: rest } = state.stack;
	if (work.kind === 'top') return endForm(state, work, value, rest);
	if (work.kind === 'operands') return takeOperand(state, work, value, rest);
	if (work.kind === 'if') return chooseBranch(state, work, value, rest);
	if (work.kind === 'cond') return chooseClause(state, work, value, rest);
	if (work.kind === 'and' || work.kind === 'or') {
		return shortCircuit(state, work, value, rest);
	}
	if (work.kind === 'sequence') {
		return moved(goOnWithBody(state, work.remaining, work.frameId, rest));
	}
	if (work.kind === 'let') return bindLet(state, work, value, rest);
	if (work.kind === 'define' || work.kind === 'assign') {
		return work.kind === 'define'
			? bindDefinition(state, work, value, rest)
			: changeBinding(state, work, value, rest);
	}
	if (work.kind === 'cons-stream') return makeStream(state, work, value, rest);
	if (work.kind === 'remember') return remember(state, work, value, rest);
	// every other kind is taken above; tsc keeps the `and`/`or` and
	// `define`/`assign` unions, whose kinds it cannot rule out one at a time
	return returnValue(state, work as Work<'return'>, value, rest);
}

type Work<K extends Continuation['kind']> = Extract<Continuation, { kind: K }>;

const UNSPECIFIED = Object.freeze({ type: 'unspecified' } as const);

/** What follows a `cons-stream` form's path to reach its cdr: item 2. */
const CDR_SUFFIX = '.1.1.0';

/** Only the boolean `#f` is false. */
function isFalse(value: EnvironmentValue): boolean {
	return value.type === 'boolean' && !value.value;
}

/** The state after a step: `control` and `stack` as given, the rest as it was. */
function stateAfter(
	state: MachineState,
	control: Control | null,
	stack: ContinuationStack,
): MachineState {
	return Object.freeze({ ...state, control: Object.freeze(control), stack });
}

function evaluating(expression: LocatedDatum, frameId: number): Control {
	return { kind: 'evaluate', expression, frameId };
}

function handing(value: EnvironmentValue): Control {
	return { kind: 'continue', value };
}

/** A new stack node on `stack`. */
function pushed(
	stack: ContinuationStack,
	head: Continuation,
): ContinuationStack {
	return Object.freeze({ head: Object.freeze(head), tail: stack });
}

/** A `move` to `state`. */
function moved(state: MachineState): StepOutcome {
	return Object.freeze<StepOutcome>({ kind: 'move', state });
}

function move(
	state: MachineState,
	control: Control,
	stack: ContinuationStack,
): StepOutcome {
	return moved(stateAfter(state, control, stack));
}

/** The state going on with a body `expressions` in `frameId`, at least one. */
function goOnWithBody(
	state: MachineState,
	expressions: readonly LocatedDatum[],
	frameId: number,
	stack: ContinuationStack,
): MachineState {
	const [first, ...others] = expressions;
	if (others.length === 0) {
		return stateAfter(state, evaluating(first, frameId), stack);
	}
	const [second, ...after] = others;
	return stateAfter(
		state,
		evaluating(first, frameId),
		pushed(stack, {
			kind: 'sequence',
			frameId,
			remaining: Object.freeze([second, ...after]),
		}),
	);
}

function endForm(
	state: MachineState,
	work: Work<'top'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const after = stateAfter(state, null, rest);
	if (work.definition) return moved(after);
	return Object.freeze<StepOutcome>({
		kind: 'value',
		formIndex: work.formIndex,
		value,
		origin: `$.${work.formIndex}`,
		state: after,
	});
}

function takeOperand(
	state: MachineState,
	work: Work<'operands'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const evaluated = Object.freeze([...work.evaluated, value]);
	if (work.remaining.length === 0) {
		return applyProcedure(
			Object.freeze({ ...state, stack: rest }),
			work.rule,
			evaluated,
			work.frameId,
			work.origin,
		);
	}
	const [next, ...later] = work.remaining;
	return move(
		state,
		evaluating(next, work.frameId),
		pushed(rest, {
			...work,
			evaluated,
			remaining: Object.freeze(later),
		}),
	);
}

function chooseBranch(
	state: MachineState,
	work: Work<'if'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const chosen = isFalse(value) ? work.alternative : work.consequent;
	return move(
		state,
		chosen === null ? handing(UNSPECIFIED) : evaluating(chosen, work.frameId),
		rest,
	);
}

function chooseClause(
	state: MachineState,
	work: Work<'cond'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	if (!isFalse(value)) {
		if (work.body.length === 0) return move(state, handing(value), rest);
		return moved(goOnWithBody(state, work.body, work.frameId, rest));
	}
	if (work.remaining.length === 0) {
		return move(state, handing(UNSPECIFIED), rest);
	}
	const [clause, ...later] = work.remaining;
	const [test, ...body] = clauseItems(clause);
	if (isElse(test.datum)) {
		if (body.length === 0) {
			throw new Error('continueWith: an else clause with no expression');
		}
		return moved(goOnWithBody(state, body, work.frameId, rest));
	}
	return move(
		state,
		evaluating(test, work.frameId),
		pushed(rest, {
			kind: 'cond',
			frameId: work.frameId,
			body: Object.freeze(body),
			remaining: Object.freeze(later),
			origin: work.origin,
		}),
	);
}

/** A `cond` clause's items, along its cdrs; a defect unless a non-empty list. */
function clauseItems(clause: LocatedDatum): LocatedDatum[] {
	const items: LocatedDatum[] = [];
	let datum: Datum = clause.datum;
	let path: DatumPath = clause.path;
	while (isPair(datum)) {
		// eslint-disable-next-line functional/immutable-data -- local accumulator, returned to its one caller
		items.push(Object.freeze({ datum: datum[0], path: `${path}.0` }));
		path = `${path}.1`;
		datum = datum[1];
	}
	if (datum !== null || items.length === 0) {
		throw new Error('continueWith: a cond clause is not a non-empty list');
	}
	return items;
}

function isElse(datum: Datum): boolean {
	return isAtom(datum) && datum.k === 'symbol' && datum.l === 'else';
}

function shortCircuit(
	state: MachineState,
	work: Work<'and' | 'or'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const decided = work.kind === 'and' ? isFalse(value) : !isFalse(value);
	if (decided || work.remaining.length === 0) {
		return move(state, handing(value), rest);
	}
	const [next, ...later] = work.remaining;
	if (later.length === 0) {
		return move(state, evaluating(next, work.frameId), rest);
	}
	return move(
		state,
		evaluating(next, work.frameId),
		pushed(rest, {
			kind: work.kind,
			frameId: work.frameId,
			remaining: Object.freeze(later),
		}),
	);
}

function bindLet(
	state: MachineState,
	work: Work<'let'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const evaluated = Object.freeze([...work.evaluated, value]);
	if (work.remaining.length > 0) {
		const [next, ...later] = work.remaining;
		return move(
			state,
			evaluating(next, work.frameId),
			pushed(rest, { ...work, evaluated, remaining: Object.freeze(later) }),
		);
	}
	const frameId = extendEnvironment(
		state.frames,
		work.frameId,
		work.names,
		evaluated,
	);
	return Object.freeze<StepOutcome>({
		kind: 'let',
		frameId,
		parent: work.frameId,
		names: work.names,
		values: evaluated,
		origin: work.origin,
		state: goOnWithBody(state, work.body, frameId, rest),
	});
}

function bindDefinition(
	state: MachineState,
	work: Work<'define' | 'assign'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	defineName(state.frames, work.frameId, work.name, value);
	return Object.freeze<StepOutcome>({
		kind: 'define',
		frameId: work.frameId,
		name: work.name,
		value,
		origin: work.origin,
		state: stateAfter(state, handing(UNSPECIFIED), rest),
	});
}

function changeBinding(
	state: MachineState,
	work: Work<'define' | 'assign'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const boundIn = assignName(state.frames, work.frameId, work.name, value);
	if (boundIn === null) {
		return Object.freeze<StepOutcome>({
			kind: 'error',
			failure: Object.freeze({
				kind: 'unbound-name',
				message: `Unbound variable: ${work.name}`,
				origin: work.origin,
			}),
			state,
		});
	}
	return Object.freeze<StepOutcome>({
		kind: 'assign',
		frameId: boundIn,
		name: work.name,
		value,
		origin: work.origin,
		state: stateAfter(state, handing(UNSPECIFIED), rest),
	});
}

function makeStream(
	state: MachineState,
	work: Work<'cons-stream'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const promise: PromiseReference = Object.freeze({
		type: 'promise',
		id: state.promises.length,
	});
	// eslint-disable-next-line functional/immutable-data -- the run's own promise store: a new promise is appended
	state.promises.push(
		Object.freeze({
			forced: false,
			expression: work.cdr,
			frameId: work.frameId,
		} as const),
	);
	const pair = allocatePair(state.heap, value, promise);
	return Object.freeze<StepOutcome>({
		kind: 'delay',
		promise,
		frameId: work.frameId,
		pair,
		origin: work.cdr.path.slice(0, -CDR_SUFFIX.length),
		state: stateAfter(state, handing(pair), rest),
	});
}

function remember(
	state: MachineState,
	work: Work<'remember'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	const cell = state.promises[work.promiseId];
	if (cell === undefined) {
		throw new Error(`continueWith: no promise ${String(work.promiseId)}`);
	}
	// the first value to arrive is the one remembered
	const kept = cell.forced
		? { value: cell.value, origin: null }
		: { value, origin: cell.expression.path };
	storeForced(state.promises, work.promiseId, value);
	return Object.freeze<StepOutcome>({
		kind: 'remember',
		promise: Object.freeze({ type: 'promise', id: work.promiseId }),
		value: kept.value,
		origin: kept.origin,
		state: stateAfter(state, handing(kept.value), rest),
	});
}

function returnValue(
	state: MachineState,
	work: Work<'return'>,
	value: EnvironmentValue,
	rest: ContinuationStack,
): StepOutcome {
	return Object.freeze<StepOutcome>({
		kind: 'return',
		procedureId: work.procedureId,
		frameId: work.frameId,
		callerFrameId: work.callerFrameId,
		value,
		origin: null,
		state: stateAfter(state, handing(value), rest),
	});
}
