import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import type MintedLeaf from './types/minted-leaf.js';
import type Origin from './types/origin.js';

/**
 * Make a frozen leaf a rule introduces.
 *
 * @remarks
 * Returns `{ kind: 'minted', text, origin }`, the piece frozen and its
 * `origin` a new frozen `{ from, rule }` — an ordinary object — holding the
 * given origin's two fields, never the caller's object, so a caller's later
 * change cannot reach it; the given origin is never frozen or mutated. The
 * text is kept verbatim. It imports no sibling.
 *
 * No property tests: other: a constructor whose three fields each example pins;
 * a property would restate the assignment.
 */
export default function mintLeaf(text: string, origin: Origin): MintedLeaf {
	return freezeInPlace({
		kind: 'minted',
		text,
		origin: { from: origin.from, rule: origin.rule },
	});
}
