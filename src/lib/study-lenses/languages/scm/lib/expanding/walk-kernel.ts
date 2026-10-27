import type { SexpPath } from '../skimming/types.js';

import isBody from './is-body.js';
import isDefinition from './is-definition.js';
import isFormals from './is-formals.js';
import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import type CopiedPiece from './types/copied-piece.js';
import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk one kernel form by its own shape — expanding its expressions and
 * bodies, never its formals, binders or quoted datum — or flag it malformed.
 *
 * @remarks
 * `form` is a branch headed by a leaf of `KERNEL_HEADS` — the walk dispatches
 * here only then, and a procedure `define` reaches the kernel only through a
 * rule. Items are read with `itemsOf` and `leafTextOf`. By head, each shape
 * from R7RS's grammar (§ 7.1.3, § 4.1, § 4.2.3, § 5.3), and in each, no item
 * named below as an expression may be the leaf `.`:
 *
 * - **`quote`, `'`** — `(quote datum)`: exactly two items. The datum is never
 *   walked; a well-formed quote comes back as the same piece.
 * - **`lambda`** — `(lambda formals body …)`: at least three items, the
 *   formals passing `isFormals` and the items after them passing `isBody`. The
 *   formals are kept; the body is handed to `expandBody(body, F, context,
 *   expandCode)`, `F` the form's written path — its own `from` when copied,
 *   its `origin.from` when built.
 * - **`if`** — `(if test consequent)` or `(if test consequent alternate)`:
 *   three or four items. Each item after the head is an expression, handed to
 *   `expandCode(item, context)`.
 * - **`define`** — a variable definition, `(define name expression)`: the form
 *   passes `isDefinition` and its second item is a leaf. The name is kept; the
 *   expression is handed to `expandCode`.
 * - **`set!`** — `(set! name expression)`: exactly three items, the name a
 *   leaf other than `.`. The name is kept; the expression is handed to
 *   `expandCode`.
 * - **`begin`** — `(begin form …)`: at least two items (§ 7.1.3's grammar:
 *   `(begin)` is malformed). Each item after the head is an expression, handed
 *   to `expandCode` — a definition among them included, walked where it
 *   stands.
 *
 * **What it returns.** Any other piece — a leaf, `()`, or a branch whose first
 * item is not a leaf of `KERNEL_HEADS` (never reached from `expandSexp`, which
 * dispatches here only on a kernel head) — does not match: a copied one comes
 * back flagged `malformed`, any other the same piece. A form whose shape does
 * not match is malformed: a copied form comes back as a new copied piece, the
 * same `sexp` and `from`, with `flag: 'malformed'`, and nothing in it is
 * walked; any other piece comes back as the same piece, unflagged — a built
 * form reaches here only as a rule's output, which the rule's own shape check
 * has already passed. A well-formed form none of whose parts changed — each
 * part the very piece it was, by identity, the body array included — comes
 * back as the same piece; one with a changed part becomes a branch made with
 * `mintBranch` of its items, the head and every kept item placed as `itemsOf`
 * gave them, its origin `{ from, rule: null }` for a copied form (its own
 * `from`) and its own `origin` for a built one.
 *
 * `expandCode` and `expandBody` are the walk and the body walk, passed in so
 * no file imports them back (the design's parameter seam); tests hand in
 * stand-ins that mark what they were given.
 *
 * The form and `context` are never frozen or mutated, at any depth.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintBranch`, `isFormals`, `isBody`,
 * `isDefinition`.
 *
 * Properties: for any well-formed kernel form whose parts the stand-ins hand
 * back unchanged, the result is the given piece; for any well-formed `if` or
 * `begin` form, every item after the head is handed to `expandCode`, in place.
 */
export default function walkKernel(
	form: Piece,
	context: WalkContext,
	expandCode: ExpandCode,
	expandBody: ExpandBodyCode,
): Piece {
	const walked = walkByHead(form, context, expandCode, expandBody);
	if (walked === null) {
		return flagMalformed(form);
	}
	return walked.isChanged
		? mintBranch(walked.items, writtenOrigin(form))
		: form;
}

const DOT = '.';

/** The items a form's walk produced, and whether any part changed. */
type Walked = {
	readonly items: readonly Piece[];
	readonly isChanged: boolean;
};

/** `null` when the form's shape does not match its head's. */
function walkByHead(
	form: Piece,
	context: WalkContext,
	expandCode: ExpandCode,
	expandBody: ExpandBodyCode,
): Walked | null {
	const items = itemsOf(form);
	if (items === null) {
		return null;
	}
	const head = textAt(items, 0);
	if (head === 'quote' || head === "'") {
		// no expression: nothing after the datum is walked, so nothing changes
		return items.length === 2
			? walkExpressions(items, items.length, context, expandCode)
			: null;
	}
	if (head === 'lambda') {
		return walkLambda(
			items,
			writtenOrigin(form).from,
			context,
			expandCode,
			expandBody,
		);
	}
	const start = expressionStart(form, items, head);
	return start === null
		? null
		: walkExpressions(items, start, context, expandCode);
}

/**
 * Where a well-formed `if`, `define`, `set!` or `begin` form's expressions
 * begin, or `null` when the head is none of them or the shape does not match.
 */
function expressionStart(
	form: Piece,
	items: readonly Piece[],
	head: string | null,
): number | null {
	if (head === 'if') {
		return (items.length === 3 || items.length === 4) && hasNoDot(items)
			? 1
			: null;
	}
	if (head === 'begin') {
		return items.length >= 2 && hasNoDot(items) ? 1 : null;
	}
	return nameStart(form, items, head);
}

/** The same for `define` and `set!`, whose second item is a leaf name. */
function nameStart(
	form: Piece,
	items: readonly Piece[],
	head: string | null,
): number | null {
	if (head === 'define') {
		return isDefinition(form) && textAt(items, 1) !== null ? 2 : null;
	}
	if (head === 'set!') {
		return items.length === 3 && textAt(items, 1) !== null && hasNoDot(items)
			? 2
			: null;
	}
	return null;
}

function walkLambda(
	items: readonly Piece[],
	from: SexpPath,
	context: WalkContext,
	expandCode: ExpandCode,
	expandBody: ExpandBodyCode,
): Walked | null {
	const formals = items[1];
	const body = items.slice(2);
	if (formals === undefined || !isFormals(formals) || !isBody(body)) {
		return null;
	}
	const expanded = expandBody(body, from, context, expandCode);
	return {
		items: [...items.slice(0, 2), ...expanded],
		isChanged: expanded !== body,
	};
}

/** Every item from `start` on is an expression; the ones before are kept. */
function walkExpressions(
	items: readonly Piece[],
	start: number,
	context: WalkContext,
	expandCode: ExpandCode,
): Walked {
	const expanded = items.slice(start).map((item) => expandCode(item, context));
	return {
		items: [...items.slice(0, start), ...expanded],
		isChanged: expanded.some((piece, index) => piece !== items[start + index]),
	};
}

/** No item is the leaf `.` — the head, a keyword already matched, is not. */
function hasNoDot(items: readonly Piece[]): boolean {
	return items.every((item) => leafTextOf(item) !== DOT);
}

/** The text of the item at `index` when it is a leaf, else `null`. */
function textAt(items: readonly Piece[], index: number): string | null {
	const item = items[index];
	return item === undefined ? null : leafTextOf(item);
}

/** The origin of the written form the piece stands for. */
function writtenOrigin(form: Piece): Origin {
	return form.kind === 'copied' ? { from: form.from, rule: null } : form.origin;
}

/** A copied form comes back flagged; any other piece comes back as it is. */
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
