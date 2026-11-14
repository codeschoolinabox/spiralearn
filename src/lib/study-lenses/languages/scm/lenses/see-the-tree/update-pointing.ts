import type PointingMove from './types/pointing-move.js';
import type Pointing from './types/pointing.js';

/**
 * The pointing after one move: a hover replaces the hover, a click goes in or
 * comes back out, a trail step climbs out.
 */
export default function updatePointing(
	_pointing: Pointing,
	_move: PointingMove,
): Pointing {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
