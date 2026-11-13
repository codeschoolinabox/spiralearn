import type Crossing from '../../../../lib/shapes/types/crossing.js';
import type Shape from '../../../../lib/shapes/types/shape.js';
import type { SexpPath } from '../../../../lib/skimming/types.js';

import type CrossingRoute from './types/crossing-route.js';

/**
 * Cross one path toward `toward` by `route`: present-or-absent on the same
 * shape, by span where both sides have spans, by structure where not.
 */
export default function crossByRoute(
	_path: SexpPath,
	_route: CrossingRoute,
	_toward: Shape,
): Crossing {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
