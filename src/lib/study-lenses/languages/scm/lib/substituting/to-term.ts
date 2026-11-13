import type { Datum, DatumPath } from '../reading/types.js';

import type SubstitutionFailure from './types/substitution-failure.js';
import type Term from './types/term.js';

/**
 * A datum read as an expression, or why it is not one.
 *
 * @remarks
 * `path` is the datum's own path in the read program; every term made carries
 * its datum's path as its `origin` — the item at index `k`, counting from 0,
 * of a list at `p` is at `p` followed by `.1` `k` times and then `.0`. The
 * datum is a top-level form; everything inside it is converted too, so every
 * rule below is checked when the form is taken up, before any step runs. The
 * answer is a term, or a `syntax` failure with a message saying what is wrong
 * and the `origin` § Where a failure is gives.
 *
 * **Keywords.** The reserved keywords are the special forms' — `define`,
 * `lambda`, `if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`,
 * `set!`, `delay`, `cons-stream`. A reserved keyword is never a name: one
 * standing where an expression is expected, or in a slot that must hold a
 * name, is a failure. The keywords
 * [`find-unsupported-form.ts`](./find-unsupported-form.ts) lists are not
 * reserved: each is an ordinary name, except at the head of a list where an
 * expression is expected.
 *
 * **An expression**, by its datum:
 *
 * - an `integer` or `decimal` atom — a value term holding the number
 *   [`../evaluating/parse-number.ts`](../evaluating/parse-number.ts) reads;
 *   a `string` atom — a string value; a `boolean` atom — `#t` true, `#f`
 *   false.
 * - a `symbol` atom — a name term; a reserved keyword is a failure.
 * - the empty list `()` — a failure: it is not an expression.
 * - a list that does not end in `()` — a failure.
 * - a list headed by a special form's keyword — that form's rule below; one
 *   headed by `else` is a failure.
 * - a list headed by a keyword `find-unsupported-form.ts` lists, or a named
 *   `let` (`let` followed by a symbol) — a failure whose message says the
 *   machine has no rule for that form (`when`, `named let`).
 * - any other list — a combination: a form whose every item, the operator
 *   included, is an expression.
 *
 * **A body** — of a `lambda`, a `let`, a procedure `define` — is one form or
 * more, each an expression or a `define`. A `define` is allowed only there and
 * as the top-level datum itself; anywhere else it is a failure: inside a
 * `begin` its message says the machine has no rule for a definition inside
 * `begin`, elsewhere that a definition is not an expression.
 *
 * **The special forms.** Each becomes a form whose first item is the keyword's
 * name term and whose other items are converted as the rule says:
 *
 * - `(quote d)` — exactly one operand: a quotation term holding `d`, which is
 *   data and never checked (`'(1 . 2)`, `'(if)` and `'(when)` are quotations).
 * - `(if p c)`, `(if p c a)` — two or three operands, each an expression.
 * - `(cond clause…)` — no clause or more (`(cond)` is allowed). Each clause is
 *   a list ending in `()`, not empty: a test expression followed by no
 *   expression or more (a test-only clause is allowed), and becomes a form of
 *   them. An `else` clause — headed by `else`, whose name term it keeps — must
 *   be the last and have one expression or more. A clause whose second item is
 *   the symbol `=>` is a failure whose message says the machine has no rule for
 *   `=>`.
 * - `(and e…)`, `(or e…)` — no operand or more, each an expression.
 * - `(begin e…)` — one expression or more; `(begin)` is a failure.
 * - `(let (binding…) body…)` — a binding list ending in `()` (`()` itself
 *   becomes a form of no items), each binding a list of exactly a name and an
 *   expression, the names distinct, then a body. Each binding becomes a form of
 *   the name's term and the expression's.
 * - `(lambda (parameter…) body…)` — a parameter list ending in `()` of
 *   distinct names (`()` itself becomes a form of no items), then a body; it
 *   becomes a form of the parameters' name terms. A dotted list or a lone
 *   symbol — rest parameters — is a failure whose message says the machine
 *   does not model rest parameters.
 * - `(define name e)` — a name and one expression. `(define (name parameter…)
 *   body…)` — a header ending in `()` holding a name and then parameters, the
 *   parameters distinct from each other (the name may equal one), then a body;
 *   the header becomes a form of their name terms. Any other shape is a
 *   failure, `(define x)` included.
 * - `(set! name e)` — a name and one expression.
 * - `(delay e)` — one expression; `(cons-stream a b)` — two.
 *
 * **Where a failure is** — its `origin`:
 *
 * - a slot that must hold a name and holds anything else — not a symbol, or a
 *   reserved keyword — at that slot;
 * - a repeated name — at its second occurrence;
 * - a part that must be a list ending in `()` and is not — a parameter list, a
 *   header, a binding list, a binding, a clause — at that part, as is a part
 *   with the wrong number of items (a binding that is not two items, an empty
 *   clause or header, an `else` clause with no expression);
 * - an `else` clause that is not the last, or a `=>` clause — at that clause;
 * - a form with the wrong number of items, an improper form, a form headed by
 *   `else`, a form the machine has no rule for, and a misplaced `define` — at
 *   that form;
 * - a reserved keyword or `()` where an expression is expected — at it.
 *
 * **Order.** A form's own number of items is checked first; then the rest of
 * its own shape — every part that is not an expression: its lists, its name
 * slots, its repeated names, its clauses' shapes — left to right; then its
 * expressions, left to right, each by these rules. The first failure found is
 * the answer.
 *
 * Pure. The walk keeps its own stack: a datum nested ten thousand deep, or a
 * list of ten thousand items, is converted without growing the JavaScript
 * stack.
 */
export default function toTerm(
	_datum: Datum,
	_path: DatumPath,
): Term | SubstitutionFailure {
	throw new Error('not implemented — its slice writes the rules and tests');
}
