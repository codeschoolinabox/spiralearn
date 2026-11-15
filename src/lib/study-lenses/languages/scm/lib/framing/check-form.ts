import type FramingFailure from './types/framing-failure.js';
import type LocatedDatum from './types/located-datum.js';

/**
 * A top-level form's shape, checked when it is taken up: the first misshapen
 * form or expression in it as a `syntax` failure, or `null` when every form in it
 * has a shape the machine runs.
 *
 * @remarks
 * The rules are the substitution machine's
 * ([`../substituting/to-term.ts`](../substituting/to-term.ts)), restated so the
 * two evaluators refuse the same forms with the same failure — the same
 * `message` at the same `origin` ([`README.md`](./README.md) § Stated
 * limits: a change to one is a change to both). Nothing is built: the answer
 * is the failure or `null`. Every form inside `form` is checked too, so no
 * misshapen form is reached later by a step.
 *
 * **Paths.** `form.path` is the form's own path; the item at index `k`,
 * counting from 0, of a list at `p` is at `p` followed by `.1` `k` times and
 * then `.0` — the reader's {@link DatumPath} grammar.
 *
 * **Keywords.** The reserved keywords are the special forms' — `define`,
 * `lambda`, `if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`,
 * `set!`, `delay`, `cons-stream`. A reserved keyword is never a name: one
 * standing where an expression is expected, or in a slot that must hold a
 * name, is a failure. The **unsupported keywords** — `let*`, `letrec`,
 * `letrec*`, `case`, `do`, `when`, `unless`, `quasiquote`, `unquote`,
 * `unquote-splicing`, `define-syntax`, `let-syntax`, `letrec-syntax`,
 * `delay-force`, `parameterize`, `guard`, `case-lambda`,
 * `define-record-type`, `let-values`, `let*-values`, `define-values`,
 * `cond-expand`, the list
 * [`../substituting/find-unsupported-form.ts`](../substituting/find-unsupported-form.ts)
 * names, restated here — are not reserved: each is an ordinary name, except
 * at the head of a list where an expression is expected. Every keyword is
 * matched on the symbol's text exactly as the reader wrote it.
 *
 * **An expression**, by its datum:
 *
 * - an `integer`, `decimal`, `string` or `boolean` atom — well shaped.
 * - a `symbol` atom — well shaped, a reserved keyword aside: `the keyword <k>
 *   is not an expression`.
 * - the empty list `()` — `the empty list () is not an expression`.
 * - a list that does not end in `()` — `a list in an expression must end in
 *   (): this one does not`.
 * - a list headed by `else` — `else belongs only as the last clause of a
 *   cond`.
 * - a list headed by an unsupported keyword — `the machine has no rule for
 *   <keyword>`; a **named `let`**, `let` followed by a symbol — `the machine
 *   has no rule for named let`.
 * - a list headed by a special form's keyword — that form's rule below.
 * - any other list — a combination: every item, the operator included, an
 *   expression.
 *
 * **A body** — of a `lambda`, a `let`, a procedure `define` — is one form or
 * more, each an expression or a `define`. A `define` is allowed only there and
 * as `form` itself; anywhere else it is a failure, found before its own
 * number of operands or the rest of its shape: inside a `begin`, `the
 * machine has no rule for a definition inside begin`, elsewhere `a definition
 * is not an expression`.
 *
 * **The special forms.** A wrong number of operands is `this form takes
 * <what>`, `<what>` as each rule gives it:
 *
 * - `(quote d)` — exactly one operand (`exactly one operand`); `d` is data and
 *   never checked: `'(1 . 2)`, `'(if)` and `'(when)` are well shaped.
 * - `(if p c)`, `(if p c a)` — `2 to 3 operands`, each an expression.
 * - `(cond clause…)` — no clause or more. Each clause is a list ending in
 *   `()`, not empty — else `a cond clause is a list of a test and
 *   expressions` — a test expression followed by no expression or more. A
 *   clause whose second item is the symbol `=>` — `the machine has no rule for
 *   =>` — checked before the `else` rules, and `else` not last before `else`
 *   with no expression. An `else` clause, headed by `else`: not the last — `the else clause
 *   must be the last`; with no expression — `the else clause needs one
 *   expression or more`; its expressions follow.
 * - `(and e…)`, `(or e…)` — no operand or more, each an expression.
 * - `(begin e…)` — `one expression or more`, each an expression.
 * - `(let (binding…) body…)` — at least two operands (`a binding list and a
 *   body`); the binding list a list ending in `()` — else `the bindings are a
 *   list ending in ()` — each binding a list of exactly two items — else `a
 *   binding is a list of a name and an expression` — a name and an
 *   expression, the names distinct; then a body.
 * - `(lambda (parameter…) body…)` — at least two operands (`a parameter list
 *   and a body`); the parameter list a list ending in `()` of distinct names,
 *   then a body. A parameter list that is a symbol or a list not ending in
 *   `()` — rest parameters — is `the machine does not model rest
 *   parameters`; any other that is no list (a number, a string, a boolean) is
 *   `the parameters are a list ending in ()`.
 * - `(define …)` — at least two operands (`a name and a value, or a header
 *   and a body`). When the second item is not a pair: exactly a name and one
 *   expression (`a name and one expression`). When it is a pair, it is a
 *   header — a list ending in `()`, else `the machine does not model rest
 *   parameters` — of a name and then parameters, the parameters distinct from
 *   each other (the name may equal one), then a body.
 * - `(set! name e)` — `a name and one expression`; the name, then the
 *   expression.
 * - `(delay e)` — `exactly 1 operand`; `(cons-stream a b)` — `exactly 2
 *   operands`; each an expression.
 *
 * A slot that must hold a name and holds anything else — not a symbol, or a
 * reserved keyword — is `a name is expected here: a symbol that is no
 * keyword`; a repeated name is `the name <n> is used twice`.
 *
 * **Where a failure is** — its `origin`:
 *
 * - a name slot holding no name — at that slot; a repeated name — at its
 *   second occurrence;
 * - a part that must be a list ending in `()` and is not — a parameter list, a
 *   header, a binding list, a binding, a clause — at that part, as is a part
 *   with the wrong number of items (a binding that is not two items, an empty
 *   clause, an `else` clause with no expression);
 * - an `else` clause that is not the last, or a `=>` clause — at that clause;
 * - a form with the wrong number of operands, an improper list, a list headed
 *   by `else`, a form the machine has no rule for, and a misplaced `define` —
 *   at that form;
 * - a reserved keyword or `()` where an expression is expected — at it.
 *
 * **Order.** A list where an expression is expected is checked first for
 * ending in (), then for an `else` head, an unsupported keyword's head and a
 * named `let`, in that order; a misplaced `define` is refused next, as **A
 * body** gives. Then a form's own number of operands is checked; then the rest
 * of its own shape — every part that is not an expression: its lists, its
 * name slots, its repeated names, its clauses' shapes — left to right; then
 * its expressions, left to right, each by these rules, each one's whole
 * subtree before the next. The first failure found is the answer.
 *
 * **The answer** — `null` when nothing fails; otherwise a new frozen
 * `{ kind: 'syntax', message, origin }`. Pure: the datum is read, never
 * written. The walk keeps its own stack: a form nested ten thousand deep, or a
 * list of ten thousand items, is checked without growing the JavaScript
 * stack.
 */
export default function checkForm(_form: LocatedDatum): FramingFailure | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
