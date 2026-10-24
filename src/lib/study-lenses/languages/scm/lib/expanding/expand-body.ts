import type { SexpPath } from '../skimming/types.js';

import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Expand a body its owner's shape check has already passed, one level deep —
 * definitions, then at least one expression — scanning the definitions out
 * into `letrec*` when that rule is admitted and every definition is well formed
 * and none unknown-headed, then expanding each of its forms.
 */
export default function expandBody(
	_body: readonly Piece[],
	_from: SexpPath,
	_context: WalkContext,
	_expandCode: ExpandCode,
): readonly Piece[] {
	throw new Error('not implemented');
}
