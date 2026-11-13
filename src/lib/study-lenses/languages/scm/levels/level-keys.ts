import freezeInPlace from '../../../lib/utils/freeze-in-place.js';

/**
 * The six Scheme levels, lowest first: a level's rank is its index here.
 *
 * @remarks
 * Each key is also the name of that level's directory in the corpus under
 * `spiralearn/scheming/`, so a corpus program's level is read off its
 * directory with no second table. The levels nest: each admits every feature
 * the ones before it admit.
 */
const LEVEL_KEYS = freezeInPlace([
	'l0-arithmetic',
	'l1-procedures',
	'l2-data',
	'l3-state',
	'l4-streams',
	'l5-metacircular',
] as const);

export default LEVEL_KEYS;
