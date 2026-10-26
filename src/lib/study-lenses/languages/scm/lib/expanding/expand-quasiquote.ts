import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk a quasiquoted template by unquote level, expanding the code at level
 * zero and keeping every abbreviation as typed.
 *
 * @remarks
 * `form` is a branch headed by a `quasiquote`-role head of `QUASIQUOTE_HEADS`
 * (`` ` `` or `quasiquote`). The rule, R7RS § 4.2.8:
 *
 * - **Shape.** The form must have exactly two items, and its template must not
 *   be a two-item branch headed `,@` or `unquote-splicing` (§ 4.2.8: splicing
 *   needs a list around it, so `` `,@x `` is malformed). Otherwise it is
 *   malformed: a copied form comes back as a new copied piece, the same
 *   `sexp` and `from`, with `flag: 'malformed'`; any other piece comes back as
 *   the same piece, unflagged (nothing it holds is walked).
 * - **Level.** Its second item, the template, is walked at level 1. In the
 *   template, a branch of exactly two items whose first item is a leaf with a
 *   `quasiquote` role raises the level by one for its second item; one whose
 *   first item has an `unquote` role (`,`, `unquote`, `,@`, `unquote-splicing`)
 *   lowers it by one. When an unquote brings the level to 0, its second item is
 *   code: it is replaced by `expandCode(item, context)`. Every other branch —
 *   a quasiquote- or unquote-headed branch of another length included — is
 *   walked item by item at the same level; a leaf is kept. Lookups are by own
 *   key on `QUASIQUOTE_HEADS`, so `toString` is a leaf like any other.
 * - **What it returns.** A branch none of whose parts changed — each part the
 *   very piece it was, by identity — is returned as the same piece; a branch
 *   with a changed part becomes a branch made with `mintBranch` of its items, its origin `{ from, rule: null }` for a copied
 *   branch (its own `from`) and its own `origin` for a built one. Heads keep
 *   the character typed — `` ` `` stays `` ` ``, never `quasiquote`. Nothing
 *   is flagged inside the template, and nothing but the code at level 0 is
 *   handed to `expandCode`.
 *
 * An `unquote` or `,` leaf in the middle of a list — the dotted unquote
 * `(a unquote x)`, which skimming never builds from `(a . ,x)` since it keeps
 * the `.` — is a leaf like any other: its neighbour is template, not code (a
 * stated departure from R7RS § 4.2.8, which reads it as `(a . ,x)`).
 *
 * So `` `(a ,(let ((x 1)) x)) `` hands `(let ((x 1)) x)` to `expandCode`;
 * `` `(a `(b ,(c ,x))) `` hands only `x` (level 0) — `(c ,x)` sits at level 1;
 * and `` `(a b) `` comes back as the same piece. `expandCode` is the walk,
 * passed in so no file imports it back (the design's parameter seam); tests
 * hand it a stand-in that marks what it was given.
 *
 * The form and `context` are never frozen or mutated.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `QUASIQUOTE_HEADS`.
 *
 * Properties: for any template holding no unquote-headed branch, the result
 * is the given piece and `expandCode` is never called; and for any template,
 * the number of `expandCode` calls equals the number of level-0 unquotes.
 */
export default function expandQuasiquote(
	_form: Piece,
	_context: WalkContext,
	_expandCode: ExpandCode,
): Piece {
	throw new Error('not implemented');
}
