import type { DatumPath } from '../../reading/types.js';

/**
 * Why the program could not go on — the learner's error, at the datum where it
 * happened.
 */
type SubstitutionFailure = {
	readonly kind:
		| 'syntax'
		| 'unbound-name'
		| 'not-a-procedure'
		| 'arity'
		| 'wrong-type'
		| 'division-by-zero'
		| 'exact-rational';
	readonly message: string;
	readonly origin: DatumPath | null;
};

export default SubstitutionFailure;
