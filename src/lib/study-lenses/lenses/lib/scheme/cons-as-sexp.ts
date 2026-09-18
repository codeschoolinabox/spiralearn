import freezeInPlace from '@utils/freeze-in-place.js';

import type {
	ConsSequence,
	ConsSexp,
	Sexp,
	SexpSequence,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Re-shape cons cells into the form every generic drawing already reads.
 *
 * @remarks
 * A pair becomes the two-member branch `[car, cdr]`, so element-index paths
 * over the result ARE cons paths: step 0 is the car, step 1 the cdr. The
 * empty list becomes the leaf `'()'`, because a drawing needs something to draw
 * and nothing is not a sexp.
 *
 * This is what makes the shape toggle worth having: the same source as a
 * flat three-child node beside the same source as a right-leaning chain of
 * pairs, IN THE SAME DRAWING STYLE. That comparison is the substance of SICP
 * chapter 2 and no single drawing can show it.
 *
 * ⚠ **THE BRAND IS NOT BEING DEFEATED HERE.** The cons path brand exists to
 * stop the two grammars being MIXED. Everything in one render — tree, spans,
 * hover, marks, blanks — is in one shape's terms, chosen together. It is
 * crossing them that is forbidden, not choosing one.
 */
export default function consAsSexp(cons: ConsSequence): SexpSequence {
	return freezeInPlace(cons.map((cell) => shape(cell)));
}

/**
 * One cell in the form a generic drawing reads.
 *
 * @remarks
 * Upstream's narrowing: three positive tests and no guard function. A string is
 * the atom, `null` is the empty list, and what remains is the pair.
 */
function shape(cell: ConsSexp): Sexp {
	if (cell === null) return '()';
	if (typeof cell === 'string') return cell;
	return [shape(cell[0]), shape(cell[1])];
}
