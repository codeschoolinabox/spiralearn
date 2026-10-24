import type { SexpPath } from '../skimming/types.js';

import type Piece from './types/piece.js';

/**
 * Rewrite a checked body's leading internal definitions into one `letrec*`
 * form by R7RS § 5.3.2's equivalence, desugaring each procedure definition
 * itself — or return the body unchanged when any of its definitions is
 * malformed or headed by an unknown keyword; every node it introduces carries
 * `from` — the written form that owns the body — and the rule `scan-out`.
 */
export default function scanOutDefines(
	_body: readonly Piece[],
	_from: SexpPath,
): readonly Piece[] {
	throw new Error('not implemented');
}
