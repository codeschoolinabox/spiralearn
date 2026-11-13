import type { Datum, DatumPath } from '../reading/types.js';

import type SubstitutionFailure from './types/substitution-failure.js';
import type Term from './types/term.js';

/**
 * A datum read as an expression, or why it is not one.
 */
export default function toTerm(
	_datum: Datum,
	_path: DatumPath,
): Term | SubstitutionFailure {
	throw new Error('not implemented — its slice writes the rules and tests');
}
