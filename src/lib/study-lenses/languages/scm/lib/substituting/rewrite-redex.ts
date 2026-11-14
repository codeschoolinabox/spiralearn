import type MachineState from './types/machine-state.js';
import type RedexOutcome from './types/redex-outcome.js';
import type Term from './types/term.js';

/**
 * Rewrite one redex by the rule its shape calls for.
 *
 * @remarks
 * `redex` is the term [`find-redex.ts`](./find-redex.ts) names in
 * `state.expression`, its operands already values where applicative order
 * needs them; the terms are those [`to-term.ts`](./to-term.ts) makes, with
 * values standing where rewrites put them. The answer is a `rewrite` — its
 * rule, the term that replaces the redex, and the `nextProcedureId` after it
 * (`state.nextProcedureId`, unless a lambda was made) — or a `model-break`
 * naming its cause, or an `error` carrying a failure.
 *
 * **Origins.** A term the redex already holds is returned as that object, its
 * own `origin` kept — the branch an `if` becomes, the operand an `and` or `or`
 * returns (`#f` included), a `cond` clause's one expression or its test's
 * value, a `begin`'s next forms — and so is a body's one term as
 * [`substitute.ts`](./substitute.ts) returns it. A term no item of the redex
 * holds — a value a rule computes, `(and)`'s `#t`, an `if`'s unspecified
 * value, a form it builds — is made, and takes the redex's `origin`, but for
 * the `begin` head below.
 *
 * **Truth.** Only the boolean `#f` is false; every other value is true.
 *
 * **Names**, resolved in this order: a name `state.globals` binds (an own
 * key) means its value; else a name the shelf supplies
 * ([`../evaluating/is-primitive-name.ts`](../evaluating/is-primitive-name.ts))
 * means that primitive; else it is unbound.
 *
 * The rules, by the redex:
 *
 * - **a name** (`name`) — its value, as a value term. Unbound, it is an
 *   `unbound-name` error naming it, at the name's origin.
 * - **a quotation** (`quote`) — the value its datum denotes, its pairs
 *   allocated on `state.heap`
 *   ([`../evaluating/quote-datum.ts`](../evaluating/quote-datum.ts)).
 * - **`(lambda (parameter…) body…)`** (`lambda`) — a new lambda value: `id`
 *   `state.nextProcedureId` (and `nextProcedureId` one more), the parameters'
 *   names in order, `rest` `null`, the body's terms as they stand, its
 *   `origin` the redex's. Its `name` is `state.defining` when the redex is
 *   the whole expression of the top-level `(define name e)` being run, as
 *   written — its origin is that form's third item, `$.<state.formIndex>`
 *   followed by `.1.1.0` — and `null` otherwise. MIT Scheme 12.1 names a
 *   lambda written as a definition's value, and is anonymous for one a `let`,
 *   an `if` or a `cond` test makes. Stated limit: MIT also names one that a
 *   one-form `begin`, `and` or `or`, or a `cond` with only an `else` clause,
 *   wraps (`(define f (begin (lambda (x) x)))`); here that lambda is
 *   anonymous.
 * - **`(if p c)` or `(if p c a)`**, `p` a value (`if`) — `c` when `p` is
 *   true; `a` when it is false, or the unspecified value when there is no
 *   `a`.
 * - **`(cond clause…)`** (`cond`), its first clause's test a value or the
 *   name `else`:
 *   - an `else` clause, or a true test — the clause's body: its one
 *     expression, or a `begin` of its expressions; a clause of a test alone
 *     becomes the test's value;
 *   - a false test — `(cond clause…)` of the remaining clauses;
 *   - `(cond)`, which a false last test steps to — the unspecified value.
 * - **`(and e…)`** (`and`) — `(and)` is `#t`; `(and e)` is `e`; with two
 *   operands or more, the first a value, `#f` when it is false and the `and`
 *   of the rest otherwise.
 * - **`(or e…)`** (`or`) — `(or)` is `#f`; `(or e)` is `e`; with two operands
 *   or more, the first a value, that value when it is true and the `or` of
 *   the rest otherwise.
 * - **`(let ((name e)…) body…)`**, every `e` a value (`let`) — the body with
 *   each value substituted for its name
 *   ([`substitute.ts`](./substitute.ts)): its one term, or a `begin` of its
 *   terms.
 * - **`(begin e…)`** (`begin`) — with one form, that form; with two or more,
 *   the first a value, the `begin` of the rest.
 * - **`(set! …)`, `(delay …)`, `(cons-stream …)`** — a model break, cause
 *   `set!`, `delay` or `cons-stream`, before any operand is rewritten.
 * - **`(define …)`** — every top-level `define` is the step's, so one
 *   reaching here stands in a body: a model break, cause `internal-define`.
 * - **a combination** `(operator operand…)` — every operand a value; the
 *   operator a value, or a name resolved as above with no step of its own
 *   (an unbound operator other than `apply` and `force` is an `unbound-name`
 *   error at the operator's origin). Then, by the operator:
 *   - the name `force`, unbound — a model break, cause `force`;
 *   - the name `apply`, unbound (`apply`) — `(apply f a… list)`: the
 *     combination of `f`, then `a…`, then the elements of `list`, each as a
 *     value term, `list` read along its cdrs on the heap. Fewer than two
 *     operands is an `arity` error; a last operand that is not a proper list
 *     is a `wrong-type` error. `f` is not checked here: the next step applies
 *     it;
 *   - the primitive `set-car!` or `set-cdr!`, however it was reached — a
 *     model break, cause `set-car!` or `set-cdr!`, before its operands are
 *     checked;
 *   - any other primitive (`primitive`) — what
 *     [`../evaluating/apply-primitive.ts`](../evaluating/apply-primitive.ts)
 *     answers for it on `state.heap`: its value, as a value term, or its
 *     failure as an error of the same kind and message;
 *   - a lambda (`compound`) — given exactly as many operands as it has
 *     parameters, its body with each operand's value substituted for its
 *     parameter ([`substitute.ts`](./substitute.ts)): its one term, or a
 *     `begin` of its terms. Any other number is an `arity` error saying how
 *     many it was given and how many it takes;
 *   - any other value — a `not-a-procedure` error saying which kind of value
 *     was applied.
 *
 * `apply` and `force` are rules of application, not values: standing
 * anywhere but as an operator, either is a name like any other, unbound
 * unless the program defines it, its message saying the machine knows it
 * only as an operator. Stated limits: MIT runs `(map force ps)` and
 * `(define my-apply apply)`, and accepts `(apply +)` as `0`, where here it is
 * an `arity` error.
 *
 * An `and`, `or`, `begin` or `cond` of the rest is a new form whose head is
 * the redex's own head term. A `begin` a rule makes of a body — a clause's, a
 * `let`'s, a compound procedure's — is a new form headed by a new name term
 * `begin` whose `origin` is `null`.
 *
 * A failure's `origin` is the redex's, but for an unbound name, which is the
 * name's own. Every failure's message is in the learner's terms: an unbound
 * name's names it; an `arity` failure gives the count given and the count
 * taken, in digits; a `not-a-procedure` failure names the kind of value applied (a
 * number, a string, a boolean, a symbol, a list, the empty list, the
 * unspecified value); a primitive's failure keeps the primitive's message.
 *
 * **A redex no program reaches** — a value; a form of no items; a form headed
 * by `quote`, `else` or a keyword
 * [`find-unsupported-form.ts`](./find-unsupported-form.ts) lists; a special
 * form too short or misshapen for its rule above; `(begin)`; a combination an
 * operand of which is not yet a value — is a defect of the caller: a
 * `RangeError` is thrown. `to-term.ts` refuses each shape a program could
 * write, find-redex never names the last, and no rule above makes one.
 *
 * What it builds is frozen one level deep — the outcome, each term and
 * items array, the lambda and its parameter and body arrays, a failure; the
 * terms, values and state it was given are shared, never frozen, and only the
 * heap is written, by allocation.
 */
export default function rewriteRedex(
	_redex: Term,
	_state: MachineState,
): RedexOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
