import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import type PointingMove from './types/pointing-move.js';
import type Pointing from './types/pointing.js';

/**
 * The pointing after one move: a hover replaces the hover, a click goes in or
 * comes back out, a trail step climbs out.
 *
 * @remarks
 * The rules, by the move's `kind` (`path` is the move's path, `null` for
 * nothing):
 *
 * 1. `'hover'` — `hovered` becomes `path`; `selected` and `focus` are kept.
 * 2. `'select'` (a click in the picture or the text) — when `path` is not
 *    `null` and equals the pointing's `selected`, both `selected` and `focus`
 *    become `null` (a second click on the selected part comes all the way out
 *    — the user twin's Journey 2, step 3); otherwise both become `path`, so a
 *    click on nothing (`null`) also comes all the way out. `hovered` is kept.
 * 3. `'focus'` (a trail step) — both `focus` and `selected` become `path`;
 *    the trail's root crumb (`null`) sets both to `null`. `hovered` is kept.
 *
 * So a `'select'` or `'focus'` move always leaves `selected` equal to `focus`,
 * and a `'hover'` changes neither: from the pointing a mount starts with (all
 * three `null`), every pointing the moves reach has `selected` equal to
 * `focus`. Paths are compared as strings and never checked against a tree —
 * the shell hands only paths it crossed back from a part.
 *
 * Pure. Returns a new object with exactly the three keys, frozen; the pointing
 * passed in is neither changed nor frozen.
 */
export default function updatePointing(
	pointing: Pointing,
	move: PointingMove,
): Pointing {
	const { hovered, selected, focus } = pointing;
	const { kind, path } = move;
	// Rule 2's "not null" needs no test: a null path gives null on either branch.
	const into = kind === 'select' && path === selected ? null : path;

	return freezeInPlace(
		kind === 'hover'
			? { hovered: path, selected, focus }
			: { hovered, selected: into, focus: into },
	);
}
