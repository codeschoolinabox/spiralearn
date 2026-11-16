import type { DatumPath } from '../reading/types.js';

import type EnvironmentValue from './types/environment-value.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step applying a combination whose values are all in: a primitive gives
 * its value; a closure's call makes a frame and goes on with its body there;
 * `apply` applies a procedure to a list's elements; `force` gives a promise's
 * remembered value, or goes on with its expression in its frame. It never
 * evaluates an expression itself.
 *
 * @remarks
 * `rule` and `values` are an `operands` continuation's once its last value is
 * in — for `'call'` the operator's value then the operands', for `'apply'`
 * and `'force'` the operands' alone — and `frameId` and `origin` its own: the
 * frame the combination was evaluated in and the combination's path.
 * `state.stack` is the work waiting for the combination's value, its
 * `operands` continuation already taken off. `state.control` is not read.
 *
 * **The state after.** Every outcome's `state` is a new frozen state but for
 * `error`'s, which is `state` itself. The new state keeps `state`'s
 * `program`, `formIndex`, `frames`, `promises`, `heap` and `nextProcedureId`
 * — the same objects — and its `control` and `stack` are as each rule gives:
 * **handing on** a value `v` is `control` `{ kind: 'continue', value: v }`;
 * **going on with** an expression `e` in a frame `f` is `control` `{ kind:
 * 'evaluate', expression: e, frameId: f }`; **pushing** makes a new stack node
 * whose `tail` is the stack before; a rule that pushes nothing keeps
 * `state.stack`, the same object. Every moment's `origin` is `origin`.
 *
 * **`'call'`**, `values` the operator's value `p` then the arguments `a…`:
 *
 * - **`p` the primitive `set-car!` or `set-cdr!`** — what
 *   [`../evaluating/apply-primitive.ts`](../evaluating/apply-primitive.ts)
 *   answers for it on `state.heap`. Its value: a `mutate` moment — `pair` the
 *   first argument, `slot` `'car'` or `'cdr'`, `value` the second argument —
 *   handing on the value it answered. Its failure: an `error` of the same
 *   `kind` and `message`.
 * - **`p` any other primitive** — what apply-primitive answers for it on
 *   `state.heap`: a `primitive` moment — `name`, `arguments` the `a…`, `value`
 *   the value it answered — handing that value on; or its failure, as above.
 * - **`p` a closure** — given exactly as many arguments as it has parameters,
 *   a `call` moment: a new frame
 *   ([`extend-environment.ts`](./extend-environment.ts)), its parent the
 *   closure's `frameId` — never `frameId` — binding each parameter to the
 *   argument at its position. The call is in **tail position** when the work
 *   on top of `state.stack` is a `return`: then nothing is pushed for it, and
 *   its value passes to that `return`. Otherwise it pushes `{ kind: 'return',
 *   procedureId: <the closure's id>, frameId: <the new frame>, callerFrameId:
 *   frameId }`. Then it goes on with the closure's body in the new frame:
 *   its one expression, nothing more pushed; or, with two or more, it pushes
 *   `{ kind: 'sequence', frameId: <the new frame>, remaining }`, `remaining`
 *   the expressions after the first, and goes on with the first. The moment
 *   carries the closure, `arguments` the `a…`, `frameId` the new frame,
 *   `callerFrameId` `frameId`, and `tail`. Any other number of arguments: an
 *   `arity` failure, `procedure <name> was given <n> argument(s) but takes
 *   <m> argument(s)`, `an anonymous procedure` for a closure whose `name` is
 *   `null` — `1 argument`, `0 arguments`, `2 arguments` — and no frame made.
 * - **`p` any other value** — a `not-a-procedure` failure, `Cannot apply
 *   <kind>: it is not a procedure`, `<kind>` the kind of value below.
 *
 * **`'apply'`**, `values` the procedure `p`, then `a…`, then a last value `l`:
 * fewer than two values is an `arity` failure, `apply: given <n> argument(s)
 * but needs at least 2`. Otherwise `l` is read along its cdrs on
 * `state.heap`: when it ends in the empty list, and reaches no pair twice, its
 * elements are `e…`, and the step is the `'call'` rule's on `p`, then `a…`,
 * then `e…` — that rule's moment or failure, in this one step. Any other `l` —
 * not a pair or the empty list, a list ending in anything but the empty list,
 * or a list that reaches one of its pairs again — is a `wrong-type` failure,
 * `apply: its last argument is not a list`. Stated limits: MIT 12.1 answers
 * `(apply +)` with `0`, where here it is an `arity` failure, as the
 * substitution machine has it; and MIT reports a cyclic last list as a range
 * error, where here it is `wrong-type`.
 *
 * **`'force'`**, `values` one value: any other number is an `arity` failure,
 * `force: given <n> argument(s) but needs 1`. A promise — its cell in
 * `state.promises` at its id:
 *
 * - forced — a `force` moment, `promise` the reference given, `memoized`
 *   `true`, `value` the cell's value, handing that value on;
 * - not forced — a `force` moment, `memoized` `false`, `value` `null`; it
 *   pushes `{ kind: 'remember', promiseId: <its id> }` and goes on with the
 *   cell's expression in the cell's frame.
 *
 * Any other value: a `not-a-promise` failure, `Cannot force <kind>: it is not
 * a promise`.
 *
 * **Kinds of value**, in a failure: an exact integer or an inexact real `a
 * number`, a string `a string`, a boolean `a boolean`, a symbol `a symbol`, a
 * pair `a list`, the empty list `the empty list`, the unspecified value `the
 * unspecified value`, a primitive or a closure `a procedure`, a promise `a
 * promise` — the substitution machine's words
 * ([`../substituting/rewrite-redex.ts`](../substituting/rewrite-redex.ts)),
 * with its two kinds added.
 *
 * Every failure is `{ kind, message, origin }`, `origin` the combination's
 * path; a count is in digits, `argument` singular for 1 alone.
 *
 * **What it writes.** Only a call's one frame, appended to `state.frames`,
 * and what apply-primitive writes on `state.heap`. No promise is written —
 * remembering is the `remember` work's — and `error` writes nothing, a
 * primitive's failure leaving the heap as it was.
 *
 * **Frozen.** The outcome, its state, the control, every stack node and
 * continuation pushed, the `arguments` array and the failure; a value it was
 * handed or read from a store is shared as it is, so the outcome is
 * deep-frozen when they are ([`README.md`](./README.md) § Stated limits).
 *
 * **Defects.** A `rule` of `'call'` with no values, a promise reference whose
 * id names no cell, and a closure's `frameId` that names no frame are a defect
 * of the machine, its caller, and throw, writing nothing
 * ([`DOCS.md`](./DOCS.md) § Structural constraints).
 *
 * Reading `l` is a loop: a list of ten thousand elements is spread without
 * growing the JavaScript stack.
 */
export default function applyProcedure(
	_state: MachineState,
	_rule: 'call' | 'apply' | 'force',
	_values: readonly EnvironmentValue[],
	_frameId: number,
	_origin: DatumPath,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
