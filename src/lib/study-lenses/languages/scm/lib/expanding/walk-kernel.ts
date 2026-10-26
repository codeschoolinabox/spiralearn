import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk one kernel form by its own shape — expanding its expressions and
 * bodies, never its formals, binders or quoted datum — or flag it malformed.
 *
 * @remarks
 * `form` is a branch headed by a leaf of `KERNEL_HEADS` — the walk dispatches
 * here only then, and a procedure `define` reaches the kernel only through a
 * rule. Items are read with `itemsOf` and `leafTextOf`. By head, each shape
 * from R7RS's grammar (§ 7.1.3, § 4.1, § 4.2.3, § 5.3), and in each, no item
 * named below as an expression may be the leaf `.`:
 *
 * - **`quote`, `'`** — `(quote datum)`: exactly two items. The datum is never
 *   walked; a well-formed quote comes back as the same piece.
 * - **`lambda`** — `(lambda formals body …)`: at least three items, the
 *   formals passing `isFormals` and the items after them passing `isBody`. The
 *   formals are kept; the body is handed to `expandBody(body, F, context,
 *   expandCode)`, `F` the form's written path — its own `from` when copied,
 *   its `origin.from` when built.
 * - **`if`** — `(if test consequent)` or `(if test consequent alternate)`:
 *   three or four items. Each item after the head is an expression, handed to
 *   `expandCode(item, context)`.
 * - **`define`** — a variable definition, `(define name expression)`: the form
 *   passes `isDefinition` and its second item is a leaf. The name is kept; the
 *   expression is handed to `expandCode`.
 * - **`set!`** — `(set! name expression)`: exactly three items, the name a
 *   leaf other than `.`. The name is kept; the expression is handed to
 *   `expandCode`.
 * - **`begin`** — `(begin form …)`: at least two items (§ 7.1.3's grammar:
 *   `(begin)` is malformed). Each item after the head is an expression, handed
 *   to `expandCode` — a definition among them included, walked where it
 *   stands.
 *
 * **What it returns.** A form whose shape does not match is malformed: a
 * copied form comes back as a new copied piece, the same `sexp` and `from`,
 * with `flag: 'malformed'`, and nothing in it is walked; any other piece comes
 * back as the same piece, unflagged — a built form reaches here only as a
 * rule's output, which the rule's own shape check has already passed. A
 * well-formed form none of whose parts changed — each part the very piece it
 * was, by identity, the body array included — comes back as the same piece;
 * one with a changed part becomes a branch made with `mintBranch` of its
 * items, the head and every kept item placed as `itemsOf` gave them, its
 * origin `{ from, rule: null }` for a copied form (its own `from`) and its own
 * `origin` for a built one.
 *
 * `expandCode` and `expandBody` are the walk and the body walk, passed in so
 * no file imports them back (the design's parameter seam); tests hand in
 * stand-ins that mark what they were given.
 *
 * The form and `context` are never frozen or mutated, at any depth.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `isFormals`, `isBody`,
 * `isDefinition`.
 *
 * Properties: for any well-formed kernel form whose parts the stand-ins hand
 * back unchanged, the result is the given piece; for any well-formed `if` or
 * `begin` form, every item after the head is handed to `expandCode`, in place.
 */
export default function walkKernel(
	_form: Piece,
	_context: WalkContext,
	_expandCode: ExpandCode,
	_expandBody: ExpandBodyCode,
): Piece {
	throw new Error('not implemented');
}
