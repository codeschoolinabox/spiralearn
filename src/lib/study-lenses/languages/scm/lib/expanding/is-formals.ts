import type Piece from './types/piece.js';

/**
 * Whether a piece is a well-formed formals list — one leaf other than `.`, or
 * a branch of leaves holding no `.` but, at most, one next-to-last, after at
 * least one leaf.
 *
 * @remarks
 * A leaf is a copied piece whose `sexp` is a string, or a minted leaf; a
 * branch is a copied piece whose `sexp` is an array (its elements read as
 * leaves when they are strings), or a built piece (its items read by their
 * kind). The rule, R7RS § 4.1.4's `<formals>`:
 *
 * - a leaf is well formed unless its text is `.` — `args` passes, `.` fails;
 * - a branch is well formed when every item is a leaf and the leaf `.` occurs
 *   at most once, and only at index `length − 2` with `length ≥ 3` — `()`,
 *   `(a b)` and `(a b . rest)` pass; `(. a)`, `(a .)`, `(a . b c)`,
 *   `(a . b . c)` and `(a (b))` fail.
 *
 * A procedure `define` passes its whole target, name included, so
 * `(f . args)` passes. Duplicate names are not checked (a stated limit), and a
 * leaf is never classified, so `(1 "s")` passes. It reads pieces by their kind
 * directly and imports no sibling.
 *
 * Properties: any branch of non-`.` leaves passes, with or without one `.`
 * inserted next-to-last after at least one leaf; inserting a `.` at any other
 * index, or a branch item anywhere, fails.
 */
export default function isFormals(formals: Piece): boolean {
	if (formals.kind === 'minted') {
		return formals.text !== DOT;
	}
	if (formals.kind === 'built') {
		return isWellFormedBranch(formals.items.map((item) => leafText(item)));
	}
	if (typeof formals.sexp === 'string') {
		return formals.sexp !== DOT;
	}
	return isWellFormedBranch(
		formals.sexp.map((element) =>
			typeof element === 'string' ? element : null,
		),
	);
}

const DOT = '.';

/** A leaf piece's text, or `null` for a branch. */
function leafText(piece: Piece): string | null {
	if (piece.kind === 'minted') {
		return piece.text;
	}
	if (piece.kind === 'copied' && typeof piece.sexp === 'string') {
		return piece.sexp;
	}
	return null;
}

/** `texts` holds `null` where a branch's item is itself a branch. */
function isWellFormedBranch(texts: readonly (string | null)[]): boolean {
	if (texts.includes(null)) {
		return false;
	}
	const dotCount = texts.filter((text) => text === DOT).length;
	return (
		dotCount === 0 ||
		(dotCount === 1 && texts.length >= 3 && texts.at(-2) === DOT)
	);
}
