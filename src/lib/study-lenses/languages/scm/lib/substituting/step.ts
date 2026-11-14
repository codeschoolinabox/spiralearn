import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step of the substitution machine.
 *
 * @remarks
 * `state` is one [`load-program.ts`](./load-program.ts) made or an earlier
 * step returned. A step does exactly one thing — takes up a form, rewrites one
 * redex, binds a name, or settles a form's value — or ends the run. The rules,
 * by the state:
 *
 * **Between forms** (`state.expression` is `null`). Let `i` be
 * `state.formIndex + 1`.
 *
 * - No datum at `i` — `done`.
 * - Otherwise the datum at `i` is taken up as a top-level form: converted by
 *   [`to-term.ts`](./to-term.ts) at the path `$.<i>`. A failure is an `error`
 *   carrying it. Otherwise, by the term:
 *   - **`(define (name parameter…) body…)`** — when `state.globals` already
 *     binds `name` (an own key), a `model-break`, cause `redefinition`, at the
 *     form's origin. Otherwise `define`: `name` bound at once to a new lambda
 *     value — `id` `state.nextProcedureId`, `name` the name, the parameters'
 *     names in order, `rest` `null`, the body's terms as converted, `origin`
 *     the form's — and `nextProcedureId` one more. There is no `form`
 *     outcome for it.
 *   - **`(define name e)`** — when `state.globals` already binds `name`, a
 *     `model-break`, cause `redefinition`, at the form's origin, before `e`
 *     is rewritten. Otherwise `form`: `e`'s term is the current expression and
 *     `defining` is `name`.
 *   - **any other expression** — `form`: its term is the current expression,
 *     `defining` `null`.
 *
 *   A name the shelf supplies as a primitive is not a global: a program may
 *   define its own `car` or `force`, and its own then wins
 *   ([`rewrite-redex.ts`](./rewrite-redex.ts)'s **Names**). In `form` and
 *   `define`, the next state's `formIndex` is `i`; a take-up `error` or
 *   `model-break` carries `state` (below), so its form is found by its
 *   origin, `$.<i>`.
 *
 * **Inside a form** (`state.expression` is a term).
 *
 * - When [`find-redex.ts`](./find-redex.ts) finds no redex, the expression is
 *   a value and the form is settled. With `state.defining` a name, it is
 *   `define`: that name bound to the value. Otherwise it is `value`, carrying
 *   the value. Either way the next state has `expression` and `defining`
 *   `null`.
 * - Otherwise the redex at the path found is rewritten by
 *   [`rewrite-redex.ts`](./rewrite-redex.ts):
 *   - a `rewrite` — `rewrite`: its rule, the path, the redex as `before`, its
 *     replacement as `after`; the next state's `expression` is the expression
 *     with the replacement put at the path
 *     ([`replace-at.ts`](./replace-at.ts)) and its `nextProcedureId` the
 *     rewrite's;
 *   - a `model-break` — `model-break`, its cause, at the redex's origin;
 *   - an `error` — `error`, carrying the failure.
 *
 * **The state an outcome carries.** `form`, `rewrite`, `define` and `value`
 * carry the next state, which differs from `state` only as the rule above
 * says. A binding makes a new globals record — a `null` prototype, the old
 * bindings and the new one, frozen; the old record is not changed. `done`,
 * `model-break` and `error` end the run and carry `state` itself, the same
 * object: nothing further is stepped.
 *
 * A learner's error is an `error` outcome, never a throw: a throw is a defect
 * of the machine (`DOCS.md` § Structural constraints) — such as a state no load
 * and no chain of steps makes — and what a callee throws is not caught.
 *
 * Pure but for the heap: `state` and everything it holds are never changed;
 * the heap is the same array in every state of a run and only appended to,
 * when a quotation or a primitive allocates. What a step builds — the outcome,
 * the rewrite, the next state, a globals record, a lambda and its parameter
 * and body arrays — is frozen one level deep; what it was given is shared, never frozen.
 * The walk to the redex keeps no JavaScript stack: an expression ten thousand
 * forms deep is stepped like one three deep.
 */
export default function step(_state: MachineState): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
