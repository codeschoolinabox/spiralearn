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
export default function isBody(body: readonly Piece[]): boolean {
	if (body.some((piece) => isDotLeaf(piece))) {
		return false;
	}
	const firstExpression = body.findIndex((piece) => !isDefinition(piece));
	if (firstExpression === -1) {
		return false;
	}
	return !body.slice(firstExpression).some((piece) => isDefinition(piece));
}

const DEFINITION_HEADS: ReadonlySet<string> = new Set([
	'define',
	'define-syntax',
	'define-record-type',
	'define-values',
]);

function isDotLeaf(piece: Piece): boolean {
	return leafText(piece) === '.';
}

function isDefinition(piece: Piece): boolean {
	const head = headText(piece);
	return head !== null && DEFINITION_HEADS.has(head);
}

/** The text of a piece that is a leaf, or `null` for a branch. */
function leafText(piece: Piece): string | null {
	if (piece.kind === 'minted') {
		return piece.text;
	}
	if (piece.kind === 'copied' && typeof piece.sexp === 'string') {
		return piece.sexp;
	}
	return null;
}

/** The text of a branch's first item when that item is a leaf, else `null`. */
function headText(piece: Piece): string | null {
	if (piece.kind === 'built') {
		const first = piece.items[0];
		return first === undefined ? null : leafText(first);
	}
	if (piece.kind === 'copied' && typeof piece.sexp !== 'string') {
		const first = piece.sexp[0];
		return typeof first === 'string' ? first : null;
	}
	return null;
}
