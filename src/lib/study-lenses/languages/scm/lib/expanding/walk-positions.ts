import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk a derived form that is not admitted by its positions — expanding its
 * expressions and bodies, never its binders, clause data or formals — or
 * flag it malformed.
 *
 * @remarks
 * `form` is a branch `pickRule` names `rule` for, and `rule` is not admitted.
 * **Shape.** The form is well formed exactly when the rule's own rewrite
 * accepts it: `REWRITE_TABLE[rule](form, context.avoid) !== null` — the shape
 * has one home, the rule, and the rewrite's result is otherwise discarded.
 * `rule` is never `scan-out`, which no head selects.
 *
 * **Positions**, by rule (R7RS § 7.3's forms; items read with `itemsOf`):
 *
 * - **`let`, `let*`, `letrec`, `letrec*`** — `(head bindings body …)`: in each
 *   binding `(name init)` the name is kept and the init is an expression; the
 *   items after the bindings are a body.
 * - **`named-let`** — `(let name bindings body …)`: the name is kept; the
 *   bindings and body as for `let`.
 * - **`define-procedure`** — `(define target body …)`: the target, name and
 *   formals, is kept; the items after it are a body.
 * - **`cond`** — `(cond clause …)`: in a clause `(test expression …)` and
 *   `(test => receiver)` the test, each expression and the receiver are
 *   expressions and `=>` is kept; in `(else expression …)` `else` is kept and
 *   each expression is one.
 * - **`case`** — `(case key clause …)`: the key is an expression; in a clause
 *   `((datum …) expression …)` the data branch is kept whole, never walked, and
 *   each expression is one; `=>` and `else` are kept and the receiver is an
 *   expression.
 *
 * In both, as `rewriteCond` and `rewriteCase` read a clause, `else` is kept
 * only as a clause's first item and `=>` only as the second item of a clause
 * of exactly three; anywhere else in a clause either leaf is an expression
 * like any other — `(cond (a else))` hands `else` to `expandCode`, and so
 * does `(cond (a b =>))` with `=>`.
 * - **`and`, `or`, `when`, `unless`** — every item after the head is an
 *   expression.
 * - **`do`** — `(do ((var init step) …) (test expression …) command …)`: in
 *   each spec the variable is kept and the init and step, when present, are
 *   expressions; the test, each expression after it and each command are
 *   expressions.
 *
 * An expression is handed to `expandCode(item, context)`. A body is handed to
 * `expandBody(body, F, context, expandCode)`, `F` the form's written path —
 * its own `from` when copied, its `origin.from` when built.
 *
 * **What it returns.** A form the rewrite rejects is malformed: a copied form
 * comes back as a new copied piece, the same `sexp` and `from`, with
 * `flag: 'malformed'`, and nothing in it is walked; any other piece comes back
 * as the same piece, unflagged. A well-formed form none of whose parts changed
 * — each the very piece it was, by identity, a body array included — comes
 * back as the same piece. Otherwise every branch on the way to a changed part
 * — the form, a binding list, a binding, a clause, a spec, the `do` test
 * clause — becomes a branch made with `mintBranch` of its items, every kept
 * item placed as `itemsOf` gave it, its origin `{ from, rule: null }` for a
 * copied branch (its own `from`) and its own `origin` for a built one; a
 * branch with no changed part stays the piece it was.
 *
 * `expandCode` and `expandBody` are the walk and the body walk, passed in so
 * no file imports them back (the design's parameter seam); tests hand in
 * stand-ins that mark what they were given.
 *
 * The form and `context` are never frozen or mutated, at any depth.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `REWRITE_TABLE`.
 *
 * Properties: for any well-formed form of any rule whose parts the stand-ins
 * hand back unchanged, the result is the given piece; no binder of a `let`,
 * `let*`, `letrec` or `letrec*` form is ever handed to `expandCode`.
 */
export default function walkPositions(
	_form: Piece,
	_rule: RuleName,
	_context: WalkContext,
	_expandCode: ExpandCode,
	_expandBody: ExpandBodyCode,
): Piece {
	throw new Error('not implemented');
}
