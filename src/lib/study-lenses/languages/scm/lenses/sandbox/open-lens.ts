import type { EmbodimentModule } from '../../../../contracts/embodiments/types.js';
import type { GenericLens } from '../../../../contracts/lenses/types.js';

import type LensOpening from './types/lens-opening.js';

/**
 * Run the courier's moves for one program — ask the module, build the
 * embodiment, check the lens's gate — and give the lens's properties, which
 * move refused, or that the build did not answer at once.
 */
export default function openLens(
	_lens: GenericLens,
	_embodimentModule: EmbodimentModule,
	_source: string,
): LensOpening {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
