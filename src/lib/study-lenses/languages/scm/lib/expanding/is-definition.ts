import isBody from './is-body.js';
import isFormals from './is-formals.js';
import type Piece from './types/piece.js';

/**
 * Whether a `define`-headed piece is well formed, as R7RS § 5.3 writes it — a
 * leaf target other than `.` and exactly one expression other than the leaf
 * `.`, or a non-empty procedure target its formals check passes and a body.
 *
 * @remarks
 * A leaf is a copied piece whose `sexp` is a string, or a minted leaf; a
 * branch is a copied piece whose `sexp` is an array, or a built piece, read by
 * kind. The rule:
 *
 * - the piece is a branch whose first item is the leaf `define` — anything
 *   else, `(define-syntax …)` and a leaf included, fails;
 * - **a variable definition** (§ 5.3.1's first form): its second item is a
 *   leaf other than `.`, and it has exactly three items, the third not the leaf
 *   `.` — `(define x 1)` passes; `(define x)`, `(define x 1 2)`,
 *   `(define . 1)` and `(define x .)` fail;
 * - **a procedure definition** (§ 5.3.1's second and third forms): its second
 *   item is a non-empty branch whose first item is a leaf, which `isFormals`
 *   passes as a whole, name included, and the items after it — at least one —
 *   pass `isBody` — `(define (f) 1)`, `(define (f . args) args)` and
 *   `(define (f a) (define b a) b)` pass; `(define () 1)`, `(define (f))`,
 *   `(define ((f a) b) 1)`, `(define (. x) 1)` and
 *   `(define (f) (define y 1))` fail.
 *
 * Only one level is read: a definition inside the body is checked where the
 * walk meets it. Imports `isFormals` and `isBody`.
 *
 * No property tests: other: its own rule reads only item counts, leaf-ness and
 * the text `.`; the rest is `isFormals`' and `isBody`'s, whose properties draw
 * the input space, and each of its own arms is pinned by examples.
 */
export default function isDefinition(form: Piece): boolean {
	const items = branchItems(form);
	if (items === null || leafText(items[0]) !== 'define') {
		return false;
	}
	const target = items[1];
	if (target === undefined) {
		return false;
	}
	const targetItems = branchItems(target);
	if (targetItems === null) {
		return isVariableDefinition(target, items);
	}
	return (
		leafText(targetItems[0]) !== null &&
		isFormals(target) &&
		isBody(items.slice(2))
	);
}

const DOT = '.';

function isVariableDefinition(target: Piece, items: readonly Piece[]): boolean {
	return (
		items.length === 3 && leafText(target) !== DOT && leafText(items[2]) !== DOT
	);
}

/** A leaf piece's text, or `null` for a branch or a missing piece. */
function leafText(piece: Piece | undefined): string | null {
	if (piece === undefined) {
		return null;
	}
	if (piece.kind === 'minted') {
		return piece.text;
	}
	if (piece.kind === 'copied' && typeof piece.sexp === 'string') {
		return piece.sexp;
	}
	return null;
}

/** A branch piece's items as pieces, or `null` for a leaf. */
function branchItems(piece: Piece): readonly Piece[] | null {
	if (piece.kind === 'built') {
		return piece.items;
	}
	if (piece.kind === 'copied' && typeof piece.sexp !== 'string') {
		const { from, sexp: children } = piece;
		return children.map(
			(sexp, index): Piece => ({
				kind: 'copied',
				sexp,
				from: `${from}.${index}`,
				flag: null,
			}),
		);
	}
	return null;
}
