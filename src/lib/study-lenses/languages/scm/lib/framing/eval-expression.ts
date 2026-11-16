import type LocatedDatum from './types/located-datum.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step on an expression in a frame: a literal, a quotation, a name, a
 * `lambda` or a `delay` gives its value at once, and a procedure `define` its
 * closure, its `define` waiting; a `let` with no bindings makes its frame; a
 * combination or any other special form pushes the work it waits on and goes
 * on with its first sub-expression. It never applies.
 *
 * @remarks
 * `expression` is a part of a form [`check-form.ts`](./check-form.ts) passed,
 * in the frame `frameId` names; `state` is the state the step is taken from,
 * its `control` evaluating that expression in that frame. Paths: the item at
 * index `k`, counting from 0, of a list at `p` is at `p` followed by `.1` `k`
 * times and then `.0`; below, "item `k`" is that item, as a located datum
 * with that path.
 *
 * **The state after.** Every outcome's `state` is a new frozen state but for
 * `error`'s, which is `state` itself. The new state keeps `state`'s
 * `program`, `formIndex`, `frames`, `promises` and `heap` — the same objects —
 * and its `nextProcedureId` unless a closure was made; its `control` and
 * `stack` are as each rule gives. **Going on with** an expression `e` in a
 * frame `f` is `control` `{ kind: 'evaluate', expression: e, frameId: f }`;
 * **handing on** a value `v` is `control` `{ kind: 'continue', value: v }`.
 * **Pushing** a continuation makes a new stack node, its `head` the
 * continuation and its `tail` `state.stack`; a rule that pushes nothing keeps
 * `state.stack`, the same object. Every continuation pushed names `frameId`
 * as its `frameId` — but the `sequence` a `let` with no bindings pushes for its
 * body, which names the new frame — and the combination's, the `cond`'s, the `let`'s and the
 * `define`'s or `set!`'s `origin` is the form's own path.
 *
 * **Going on with a body** — a sequence of expressions `e…`, at least one, in
 * a frame `f`: one expression is gone on with in `f`, nothing pushed; two or
 * more push `{ kind: 'sequence', frameId: f, remaining }`, `remaining` the
 * expressions after the first, and go on with the first in `f`. A `begin`, an
 * `else` clause, a `let` with no bindings and a call (`apply-procedure.ts`)
 * each go on with their body so, its last expression in the place the form
 * stood — so a call there is in tail position.
 *
 * The rules, by the datum:
 *
 * - **An `integer`, `decimal`, `string` or `boolean` atom** — a `move`, handing
 *   on the value
 *   [`../evaluating/quote-datum.ts`](../evaluating/quote-datum.ts) gives it.
 * - **A `symbol` atom** — the name, looked up in `frameId`
 *   ([`look-up.ts`](./look-up.ts)). Found: a `lookup` moment — `name`, `value`
 *   (the found value itself), `frameId` (the frame it was looked up in),
 *   `foundIn` (look-up's `frameId`: the binding frame, `null` for a
 *   primitive), `hops`, `origin` the name's path — handing on the value.
 *   Not found: an `unbound-name` failure, `Unbound variable: <name>`, its
 *   `origin` the name's path; for `apply` or `force` the message goes on ` (the
 *   machine knows <name> only as an operator)` — as the substitution
 *   machine's ([`../substituting/rewrite-redex.ts`](../substituting/rewrite-redex.ts)).
 * - **`(quote d)`** — a `move`, handing on the value quote-datum gives `d`, its
 *   pairs allocated on `state.heap`.
 * - **`(lambda (parameter…) body…)`** — a `procedure` moment: a closure made
 *   ([`make-closure.ts`](./make-closure.ts)) with id `state.nextProcedureId`,
 *   the parameters' names in order, the body's items, `frameId`, and the
 *   lambda's path as its `origin`; its name is the `define`'s when the work on
 *   top of `state.stack` is a `define` whose `origin` followed by `.1.1.0` is
 *   the lambda's path — the lambda is that definition's value expression,
 *   item 2 of the `define` — and `null` otherwise. The moment carries the
 *   closure, its `origin` the lambda's path; the closure is handed on and
 *   `nextProcedureId` is one more.
 * - **`(define (name parameter…) body…)`** — a `procedure` moment: a closure
 *   made as a `lambda`'s, named `name`, its parameters the header's items after
 *   the name, its `origin` and the moment's the `define`'s path. Pushes `{
 *   kind: 'define', frameId, name, origin }` and hands the closure on;
 *   `nextProcedureId` is one more.
 * - **`(define name e)`** — a `move`: pushes `{ kind: 'define', frameId, name,
 *   origin }` and goes on with `e` in `frameId`.
 * - **`(set! name e)`** — a `move`: pushes `{ kind: 'assign', frameId, name,
 *   origin }` and goes on with `e`.
 * - **`(if p c)`, `(if p c a)`** — a `move`: pushes `{ kind: 'if', frameId,
 *   consequent: c, alternative: a }`, `alternative` `null` with no `a`, and goes
 *   on with `p`.
 * - **`(cond clause…)`** — with no clause, a `move` handing on the unspecified
 *   value. A first clause headed by `else`: a `move`, going on with its body,
 *   the clause's items after `else`, in `frameId`. Any other first clause
 *   `(test e…)`: a `move` that pushes `{ kind: 'cond', frameId, body, remaining,
 *   origin }`, `body` the `e…` (none for a clause of a test alone) and
 *   `remaining` the clauses after it, and goes on with `test`.
 * - **`(and e…)`, `(or e…)`** — with no operand, a `move` handing on `#t` for
 *   `and`, `#f` for `or`; with one, a `move` going on with it, nothing pushed;
 *   with more, a `move` that pushes `{ kind: 'and' | 'or', frameId, remaining }`,
 *   `remaining` the operands after the first, and goes on with the first.
 * - **`(begin e…)`** — a `move`, going on with its body, the `e…`, in
 *   `frameId`.
 * - **`(let () body…)`** — a `let` moment: a new frame
 *   ([`extend-environment.ts`](./extend-environment.ts)), its parent `frameId`,
 *   no names; the moment carries its id as `frameId`, `parent` `frameId`,
 *   `names` and `values` empty, `origin` the `let`'s path; then goes on with
 *   the body in the new frame.
 * - **`(let ((name e)…) body…)`**, one binding or more — a `move` that pushes
 *   `{ kind: 'let', frameId, names, evaluated: [], remaining, body, origin }`,
 *   `names` every binding's name in order, `remaining` the binding expressions
 *   after the first, `body` the body's items, and goes on with the first
 *   binding's expression.
 * - **`(delay e)`** — a `delay` moment: a new promise, its cell `{ forced:
 *   false, expression: e, frameId }` appended to `state.promises` at id the
 *   store's length before, and one new reference `{ type: 'promise', id }`;
 *   the moment carries the reference, `frameId`, `pair` `null` and `origin` the
 *   `delay`'s path, and hands the reference on.
 * - **`(cons-stream a b)`** — a `move` that pushes `{ kind: 'cons-stream',
 *   frameId, cdr: b }` and goes on with `a`.
 * - **A combination** `(operator operand…)`. When the operator is the symbol
 *   `apply` or `force` and no frame up the chain binds it — look-up does not
 *   find it — its rule is that name and the operator is not evaluated: with no
 *   operand it is an `arity` failure at the combination's path, `apply: given 0
 *   arguments but needs at least 2` or `force: given 0 arguments but needs 1`
 *   — the messages [`apply-procedure.ts`](./apply-procedure.ts) gives, there
 *   being no sub-expression to go on with; with operands, a `move` that pushes
 *   `{ kind: 'operands', frameId, rule, evaluated: [], remaining, origin }`,
 *   `remaining` the operands after the first, and goes on with the first
 *   operand. Any other operator — a name bound or a primitive, `apply` or
 *   `force` a program binds included, or a form: rule `'call'`, a `move` that
 *   pushes `{ kind: 'operands', frameId, rule: 'call', evaluated: [], remaining,
 *   origin }`, `remaining` the operands, and goes on with the operator.
 *
 * Every keyword is matched on the symbol's text as the reader wrote it, case
 * and all; a list is a special form when its head is one of check-form's
 * reserved keywords, and a combination otherwise.
 *
 * **What it writes.** Only `state.promises`, by `delay`'s one append;
 * `state.frames`, by a `let` with no bindings's one append; and `state.heap`,
 * by a quotation's allocation. No cell already in a store is replaced, and no
 * other rule writes a store; `error` writes nothing.
 *
 * **Frozen.** The outcome, its state, the control, every stack node and
 * continuation pushed and its arrays, the promise cell and its reference, and
 * every value a rule builds; a datum, located datum or value it was handed is
 * shared as it is, so the outcome is deep-frozen when they are
 * ([`README.md`](./README.md) § Stated limits).
 *
 * **Defects.** An expression check-form refuses is never handed to it. Of
 * those, the empty list, a list that does not end in `()`, a list headed by
 * `else`, a reserved keyword standing as a name, and a special form missing
 * an item its rule reads are a defect of the machine, its caller, and throw a
 * `RangeError`, writing nothing ([`DOCS.md`](./DOCS.md) § Structural
 * constraints); a `frameId` that names no frame throws where a rule reads the
 * frames — a name, an `apply` or `force` operator, a `let` with no bindings —
 * as look-up and extend-environment throw. No
 * other shape check-form refuses is checked again — a list headed by an
 * unsupported keyword, say, is a combination here.
 *
 * The step reads a form's items along its cdrs with a loop: a combination of
 * ten thousand operands, or a body of ten thousand expressions, is stepped
 * without growing the JavaScript stack.
 */
export default function evalExpression(
	_state: MachineState,
	_expression: LocatedDatum,
	_frameId: number,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
