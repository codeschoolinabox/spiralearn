import expandBody from './expand-body.js';
import expandQuasiquote from './expand-quasiquote.js';
import itemsOf from './items-of.js';
import KERNEL_HEADS from './kernel-heads.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import pickRule from './pick-rule.js';
import QUASIQUOTE_HEADS from './quasiquote-heads.js';
import REWRITE_TABLE from './rewrite-table.js';
import type CopiedPiece from './types/copied-piece.js';
import type FlagReason from './types/flag-reason.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';
import type WalkContext from './types/walk-context.js';
import UNKNOWN_KEYWORDS from './unknown-keywords.js';
import walkKernel from './walk-kernel.js';
import walkPositions from './walk-positions.js';

/**
 * Expand one sexp to completion: rewrite an admitted derived form to a fixed
 * point, then walk what it became by its head.
 *
 * @remarks
 * The dispatch, in one order (README § Rules that hold everywhere); the head
 * is the text of a branch's first item when that item is a leaf (`itemsOf`,
 * `leafTextOf`), and every lookup by head is by own key:
 *
 * 1. **A leaf.** The leaf `.` is malformed (README § Ubiquitous language,
 *    _malformed form_: a `.` outside quoted data anywhere but next-to-last in a
 *    formals list); any other leaf comes back as the same piece.
 * 2. **A rule.** When `pickRule(piece)` names a rule:
 *    - admitted (an own key of `context.forms`) — the rewrite
 *      `REWRITE_TABLE[rule](piece, context.avoid)` is tried; `null` means the
 *      shape did not match and the piece is malformed; otherwise its result is
 *      expanded again from step 1 — so a derived form is rewritten to a fixed
 *      point before the walk descends, each rule's stated measure ending the
 *      chain;
 *    - not admitted — `walkPositions(piece, rule, context, expandSexp,
 *      expandBody)`.
 * 3. **A quasiquote head** (`QUASIQUOTE_HEADS`) — a `quasiquote`-role head
 *    gives `expandQuasiquote(piece, context, expandSexp)`; an `unquote`-role
 *    head here is outside any quasiquote, so the piece is malformed.
 * 4. **A kernel head** (`KERNEL_HEADS`) — `walkKernel(piece, context,
 *    expandSexp, expandBody)`.
 * 5. **An unknown keyword** (`UNKNOWN_KEYWORDS`) — the piece passes through
 *    verbatim, flagged `unknown-keyword`; nothing in it is walked.
 * 6. **An application** — any other branch: `()`, a branch with no head, or a
 *    head on no list. When one of its items is the leaf `.` it is malformed and
 *    nothing in it is walked (the same README entry). Otherwise each item, the head included, is
 *    expanded; when none changed — each the very piece it was, by identity —
 *    it comes back as the same piece, and otherwise as a branch made with
 *    `mintBranch` of the expanded items, its origin `{ from, rule: null }` for
 *    a copied branch (its own `from`) and its own `origin` for a built one.
 *    `()` is an application of nothing: never flagged, the same piece back.
 *
 * **Flagging.** A malformed or unknown copied piece comes back as a new copied
 * piece, the same `sexp` and `from`, with its `flag` set; any other piece
 * comes back as the same piece, unflagged — a built or minted piece is a
 * rule's output, which the rule's own shape check has already passed.
 *
 * `expandSexp` is the walk itself, handed to the walks that recurse into code
 * as their `expandCode`, and `expandBody` as their `ExpandBodyCode`, so no
 * file imports the walk back.
 *
 * The piece and `context` are never frozen or mutated, at any depth.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `pickRule`, `REWRITE_TABLE`,
 * `QUASIQUOTE_HEADS`, `KERNEL_HEADS`, `UNKNOWN_KEYWORDS`, `walkKernel`,
 * `walkPositions`, `expandBody`, `expandQuasiquote`.
 *
 * Properties: for any form built from applications, kernel forms and leaves
 * with no `.`, the result is the given piece; with every rule admitted, the
 * result of any well-formed derived form holds no rule keyword in head
 * position outside quoted data.
 */
export default function expandSexp(piece: Piece, context: WalkContext): Piece {
	const items = itemsOf(piece);
	if (items === null) {
		return leafTextOf(piece) === DOT ? flagged(piece, 'malformed') : piece;
	}
	const rule = pickRule(piece);
	if (rule !== null) {
		return expandByRule(piece, rule, context);
	}
	const head = headKeyOf(items);
	const quasiquoteRole = QUASIQUOTE_HEADS[head];
	if (quasiquoteRole === 'quasiquote') {
		return expandQuasiquote(piece, context, expandSexp);
	}
	if (quasiquoteRole === 'unquote') {
		return flagged(piece, 'malformed');
	}
	if (KERNEL_HEADS[head] === true) {
		return walkKernel(piece, context, expandSexp, expandBody);
	}
	if (UNKNOWN_KEYWORDS[head] === true) {
		return flagged(piece, 'unknown-keyword');
	}
	return expandApplication(piece, items, context);
}

const DOT = '.';

/** A rule's form: rewritten to a fixed point when admitted, else by position. */
function expandByRule(
	piece: Piece,
	rule: RuleName,
	context: WalkContext,
): Piece {
	if (!Object.hasOwn(context.forms, rule)) {
		return walkPositions(piece, rule, context, expandSexp, expandBody);
	}
	// pickRule never names scan-out, which no head selects
	const rewritten = REWRITE_TABLE[rule as Exclude<RuleName, 'scan-out'>](
		piece,
		context.avoid,
	);
	return rewritten === null
		? flagged(piece, 'malformed')
		: expandSexp(rewritten, context);
}

/** Every item expanded, the head included; the same piece when none changed. */
function expandApplication(
	piece: Piece,
	items: readonly Piece[],
	context: WalkContext,
): Piece {
	if (items.some((item) => leafTextOf(item) === DOT)) {
		return flagged(piece, 'malformed');
	}
	const expanded = items.map((item) => expandSexp(item, context));
	return expanded.every((item, index) => item === items[index])
		? piece
		: mintBranch(expanded, writtenOrigin(piece));
}

/**
 * The key a branch's head looks up by: the text of its first item when that is
 * a leaf. A headless branch stringifies to "null", a key no table spells.
 */
function headKeyOf(items: readonly Piece[]): string {
	const [first] = items;
	return String(first === undefined ? null : leafTextOf(first));
}

/** The origin of the written form the piece stands for. */
function writtenOrigin(piece: Piece): Origin {
	return piece.kind === 'copied'
		? { from: piece.from, rule: null }
		: piece.origin;
}

/** A copied piece comes back flagged; any other piece comes back as it is. */
function flagged(piece: Piece, reason: FlagReason): Piece {
	return piece.kind === 'copied'
		? Object.freeze({
				kind: 'copied',
				sexp: piece.sexp,
				from: piece.from,
				flag: reason,
			} satisfies CopiedPiece)
		: piece;
}
