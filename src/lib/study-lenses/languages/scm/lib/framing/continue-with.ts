import type EnvironmentValue from './types/environment-value.js';
import type MachineState from './types/machine-state.js';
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
	_state: MachineState,
	_value: EnvironmentValue,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
