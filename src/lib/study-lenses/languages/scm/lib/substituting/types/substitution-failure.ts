import type { DatumPath } from '../../reading/types.js';

/**
 * Why the program could not go on, at the datum where it happened — the
 * learner's error, or a `syntax` failure for valid Scheme the machine has no
 * rule for (README § How it runs a program and § Stated limits).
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
