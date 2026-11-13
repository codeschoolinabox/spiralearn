import type { Atom } from '../reading/types.js';

import type NumberValue from './types/number-value.js';

/**
 * The number an `integer` or `decimal` atom was written as.
 */
export default function parseNumber(_atom: Atom): NumberValue {
	throw new Error('not implemented — its slice writes the rules and tests');
}
