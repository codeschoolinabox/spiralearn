import type { ConsSexp } from '../../../lib/scheming/skimming/types.js';

/**
 * Is this cell a pair — the only structured thing in the cons grammar.
 *
 * @remarks
 * Narrows to the two-member tuple, so a consumer can reach a car and a cdr
 * without a cast. Everything else in that grammar is an atom or the empty list,
 * and neither has parts.
 */
export default function isConsPair(
	_sexp: ConsSexp,
): _sexp is readonly [ConsSexp, ConsSexp] {
	throw new Error('isConsPair: not implemented');
}
