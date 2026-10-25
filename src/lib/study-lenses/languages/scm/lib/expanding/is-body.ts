import type Piece from './types/piece.js';

/**
 * Whether some pieces form a well-formed body, checked one level deep —
 * definitions, then at least one expression, and no `.` leaf among them.
 *
 * @remarks
 * A **definition** is a branch — a copied piece whose `sexp` is an array, or a
 * built piece — whose first item is a leaf with the text `define`,
 * `define-syntax`, `define-record-type` or `define-values`. Every other piece
 * is an expression, `(begin (define …))` included (R7RS § 5.3.2, reading R19:
 * a `begin` in a body is not spliced). The rule:
 *
 * - no piece is the leaf `.`;
 * - the pieces are zero or more definitions followed by one or more
 *   expressions — no definition after an expression, and at least one
 *   expression.
 *
 * So `[]`, `[(define x 1)]` and `[x (define y 1)]` fail, and `[x]`,
 * `[(define x 1) x]` and `[(define-record-type …) (define p 1) p]` pass. A
 * definition's own shape is not read here: it is checked where the walk meets
 * it. It reads pieces by their kind directly and imports no sibling.
 *
 * Properties: any run of definitions followed by a non-empty run of
 * expressions passes; inserting a definition after any expression, or the leaf
 * `.` anywhere, fails.
 */
export default function isBody(_body: readonly Piece[]): boolean {
	throw new Error('not implemented');
}
