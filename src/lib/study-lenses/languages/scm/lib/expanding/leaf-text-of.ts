import type Piece from './types/piece.js';

/**
 * A leaf piece's text, copied or minted, or `null` for a branch.
 *
 * @remarks
 * By the piece's kind, tested positively: a **copied** piece whose `sexp` is a
 * string gives that string, verbatim; a **minted** leaf gives its `text`; a
 * copied piece whose `sexp` is an array, and a **built** piece, give `null`.
 * The text is returned as it is — `"\"a\""`, `.`, `'`, `λ` alike — never
 * trimmed, decoded or classified. It imports no sibling.
 *
 * No property tests: other: a projection with four cases, each pinned by an
 * example, and no input space beyond them.
 */
export default function leafTextOf(piece: Piece): string | null {
	if (piece.kind === 'minted') {
		return piece.text;
	}
	if (piece.kind === 'copied' && typeof piece.sexp === 'string') {
		return piece.sexp;
	}
	return null;
}
