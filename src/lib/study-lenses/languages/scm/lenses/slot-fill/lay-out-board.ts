import type { Sexp, SexpPath, SexpSequence } from '../../lib/skimming/types.js';

import type BoardItem from './types/board-item.js';

// The paths the leaves are looked up in, built once from the two lists.
type Slots = {
	readonly open: ReadonlySet<SexpPath>;
	readonly filled: ReadonlySet<SexpPath>;
};

// What is still to be drawn: a member with the path it sits at, or an item
// already made that waits its turn (a closing bracket, a break).
type Work =
	| { readonly sexp: Sexp; readonly path: SexpPath }
	| { readonly item: BoardItem };

/**
 * The blanked tree as the items of the drawn program, in document order.
 *
 * @remarks
 * Every top-level form in turn — a `break` item between one and the next,
 * none after the last, none for an empty tree. A branch is its `open` item,
 * its members' items in order, and its `close` item, each bracket carrying the
 * branch's path. A leaf is a `slot` item when its path is one of `open` —
 * `filled: false`, with no text, whatever the blanked tree holds there — or
 * one of `filled` — `filled: true`, with the leaf's text; otherwise a `leaf`
 * item with its text; a path in both lists is open. A path in either list that
 * names a branch changes nothing. Paths are skimming's: `$.<i>` for the `i`th top-level
 * form, then `.<j>` per member.
 *
 * **Abbreviations.** A branch of exactly two members whose first is a leaf
 * spelled `'`, `` ` ``, `,` or `,@` is an abbreviation: it draws as its
 * marker's item then its datum's items, with no bracket items. Where its
 * marker's path is open, the marker is not drawn as sugar: the branch draws
 * with its brackets, the marker a `slot` item like any other.
 *
 * Iterative over the tree, so any depth draws. Returns a new array, frozen,
 * each item frozen; the tree and the two path lists are not changed.
 */
export default function layOutBoard(
	blanked: SexpSequence,
	open: readonly SexpPath[],
	filled: readonly SexpPath[],
): readonly BoardItem[] {
	const slots: Slots = { open: new Set(open), filled: new Set(filled) };
	const items: BoardItem[] = [];
	const pending: Work[] = [];
	pushForms(pending, blanked);
	for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
		if ('item' in next) {
			items.push(next.item);
		} else if (typeof next.sexp === 'string') {
			items.push(leafItem(next.path, next.sexp, slots));
		} else {
			drawBranch(items, pending, next.sexp, next.path, slots);
		}
	}
	return Object.freeze(items);
}

const ABBREVIATION_MARKERS: ReadonlySet<string> = new Set([
	"'",
	'`',
	',',
	',@',
]);

// Pushed last to first, so the stack pops them first to last; a break sits
// between one form and the next, none after the last.
function pushForms(pending: Work[], forms: SexpSequence): void {
	for (let index = forms.length - 1; index >= 0; index -= 1) {
		pending.push({ sexp: forms[index], path: `$.${index}` });
		if (index > 0) pending.push({ item: Object.freeze({ kind: 'break' }) });
	}
}

// Pushed last to first, as the forms are, so a nested branch is drawn whole
// before its next sibling.
function pushMembers(
	pending: Work[],
	members: readonly Sexp[],
	path: SexpPath,
): void {
	for (let index = members.length - 1; index >= 0; index -= 1) {
		pending.push({ sexp: members[index], path: `${path}.${index}` });
	}
}

// An abbreviation draws as its members alone; any other branch draws as its
// brackets around them — the closing one waits under the members on the stack.
function drawBranch(
	items: BoardItem[],
	pending: Work[],
	members: readonly Sexp[],
	path: SexpPath,
	slots: Slots,
): void {
	if (!isDrawnAsSugar(members, path, slots)) {
		items.push(Object.freeze({ kind: 'open', path }));
		pending.push({ item: Object.freeze({ kind: 'close', path }) });
	}
	pushMembers(pending, members, path);
}

// Two members, the first a marker leaf that no slot hides.
function isDrawnAsSugar(
	members: readonly Sexp[],
	path: SexpPath,
	slots: Slots,
): boolean {
	const [marker] = members;
	return (
		members.length === 2 &&
		typeof marker === 'string' &&
		ABBREVIATION_MARKERS.has(marker) &&
		!slots.open.has(`${path}.0`)
	);
}

// An open slot wins over a filled one, and neither carries the hidden text
// when open.
function leafItem(path: SexpPath, text: string, slots: Slots): BoardItem {
	if (slots.open.has(path)) {
		return Object.freeze({ kind: 'slot', path, filled: false });
	}
	if (slots.filled.has(path)) {
		return Object.freeze({ kind: 'slot', path, filled: true, text });
	}
	return Object.freeze({ kind: 'leaf', path, text });
}
