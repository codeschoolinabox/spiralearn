import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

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
export default function expandSexp(
	_piece: Piece,
	_context: WalkContext,
): Piece {
	throw new Error('not implemented');
}
