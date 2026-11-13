import type { SexpPath } from '../skimming/types.js';

import type CrossingSide from './types/crossing-side.js';
import type Crossing from './types/crossing.js';

/**
 * Cross a path from one shape's grammar into the other's by span and node
 * class, and say why when it declines.
 */
export default function crossPath(
	_path: SexpPath,
	_from: CrossingSide,
	_to: CrossingSide,
): Crossing {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
