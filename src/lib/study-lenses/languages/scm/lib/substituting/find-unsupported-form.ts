import type { DatumSequence } from '../reading/types.js';

/**
 * The first special form the program uses that the substitution machine has no
 * rule for and that is not a model break, or `null` when there is none.
 */
export default function findUnsupportedForm(
	_program: DatumSequence,
): string | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
