import type { SexpPath, SexpSequence } from '../../lib/skimming/types.js';

import type BoardItem from './types/board-item.js';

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
	_blanked: SexpSequence,
	_open: readonly SexpPath[],
	_filled: readonly SexpPath[],
): readonly BoardItem[] {
	throw new Error('layOutBoard: not implemented');
}
