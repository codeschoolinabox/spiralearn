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
export default function isDefinition(_form: Piece): boolean {
	throw new Error('not implemented');
}
