import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import QUASIQUOTE_HEADS from './quasiquote-heads.js';
import type CopiedPiece from './types/copied-piece.js';
import type ExpandCode from './types/expand-code.js';
import type Origin from './types/origin.js';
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
	form: Piece,
	context: WalkContext,
	expandCode: ExpandCode,
): Piece {
	const items = itemsOf(form);
	if (items?.length !== 2) {
		return flagMalformed(form);
	}

	const [head, template] = items;
	if (isSplicing(template)) {
		return flagMalformed(form);
	}

	const walked = walkTemplate(template, 1);

	return walked === template
		? form
		: mintBranch([head, walked], originOf(form));

	function walkTemplate(piece: Piece, level: number): Piece {
		const parts = itemsOf(piece);
		if (parts === null) {
			return piece;
		}

		const role = roleOf(parts);
		const walkedParts =
			role === null
				? parts.map((part) => walkTemplate(part, level))
				: [parts[0], walkOperand(parts[1], role, level)];

		return walkedParts.every((part, index) => part === parts[index])
			? piece
			: mintBranch(walkedParts, originOf(piece));
	}

	function walkOperand(
		operand: Piece,
		role: 'quasiquote' | 'unquote',
		level: number,
	): Piece {
		const next = role === 'quasiquote' ? level + 1 : level - 1;

		return next === 0
			? expandCode(operand, context)
			: walkTemplate(operand, next);
	}
}

/** A two-item branch whose head leaf has a quasiquote role gives that role. */
function roleOf(parts: readonly Piece[]): 'quasiquote' | 'unquote' | null {
	if (parts.length !== 2) {
		return null;
	}
	const text = leafTextOf(parts[0]);

	return text === null ? null : (QUASIQUOTE_HEADS[text] ?? null);
}

/** Splicing needs a list around it, so a template that is `,@x` is malformed. */
function isSplicing(template: Piece): boolean {
	const parts = itemsOf(template);
	if (parts?.length !== 2) {
		return false;
	}

	const text = leafTextOf(parts[0]);

	return text === ',@' || text === 'unquote-splicing';
}

function flagMalformed(form: Piece): Piece {
	return form.kind === 'copied'
		? Object.freeze({
				kind: 'copied',
				sexp: form.sexp,
				from: form.from,
				flag: 'malformed',
			} satisfies CopiedPiece)
		: form;
}

function originOf(piece: Piece): Origin {
	return piece.kind === 'copied'
		? { from: piece.from, rule: null }
		: piece.origin;
}
