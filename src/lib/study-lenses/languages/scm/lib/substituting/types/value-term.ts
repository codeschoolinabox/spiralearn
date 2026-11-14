import type { DatumPath } from '../../reading/types.js';

import type SubstitutionValue from './substitution-value.js';

/**
 * A value standing in an expression: a literal as written, or what a rewrite
 * computed. `origin` is the datum it was written as, or the redex it was
 * computed from.
 */
type ValueTerm = {
	readonly kind: 'value';
	readonly value: SubstitutionValue;
	readonly origin: DatumPath | null;
};

export default ValueTerm;
