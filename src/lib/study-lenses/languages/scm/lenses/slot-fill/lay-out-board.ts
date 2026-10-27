import type { SexpPath, SexpSequence } from '../../lib/skimming/types.js';

import type BoardItem from './types/board-item.js';

/**
 * The blanked tree as the items of the drawn program, in document order.
 */
export default function layOutBoard(
	_blanked: SexpSequence,
	_open: readonly SexpPath[],
	_filled: readonly SexpPath[],
): readonly BoardItem[] {
	throw new Error('layOutBoard: not implemented');
}
