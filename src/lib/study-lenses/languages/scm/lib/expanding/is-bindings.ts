import type Piece from './types/piece.js';

/**
 * Whether a piece is a well-formed binding list — a branch, possibly empty,
 * whose every item is a two-item branch of a leaf other than `.` and an init
 * other than the leaf `.`.
 *
 * @remarks
 * A leaf is a copied piece whose `sexp` is a string, or a minted leaf; a
 * branch is a copied piece whose `sexp` is an array, or a built piece, read by
 * kind. The rule, R7RS § 4.2.2's bindings:
 *
 * - a leaf is never a binding list — `x` fails;
 * - `()` passes;
 * - otherwise every item must be a branch of exactly two items, the first a
 *   leaf whose text is not `.` and the second any piece but the leaf `.` —
 *   `((x 1) (y (f a)))` passes; `((x))`, `((x 1 2))`, `(x)`, `(((x) 1))`,
 *   `((. 1))` and `((x .))` fail.
 *
 * Only the top of each binding is read: a `.` deeper inside an init is the
 * walk's to flag. Duplicate names are not checked, and a name is never
 * classified, so `((1 2))` passes (stated limits). It reads pieces by their
 * kind directly and imports no sibling.
 *
 * Properties: any list of `(leaf init)` pairs with non-`.` leaves passes; the
 * same list with one pair given a third item, or one name replaced by a
 * branch, fails.
 */
export default function isBindings(_bindings: Piece): boolean {
	throw new Error('not implemented');
}
