import type { SexpPath } from '../skimming/types.js';

import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite a checked body's leading internal definitions into one `letrec*`
 * form by R7RS § 5.3.2's equivalence, desugaring each procedure definition
 * itself; every node it introduces carries `from` — the written form that
 * owns the body — and the rule `scan-out`.
 */
export default function scanOutDefines(
	_body: readonly Piece[],
	_from: SexpPath,
	_avoid: AvoidNames,
): readonly Piece[] {
	throw new Error('not implemented');
}
