import type { DatumPath } from '../../reading/types.js';

/**
 * Why the program could not go on, at the datum where it happened — the
 * learner's error, or a `syntax` failure for a form whose shape the machine
 * refuses when it is taken up.
 */
type FramingFailure = {
	readonly kind:
		| 'syntax'
		| 'unbound-name'
		| 'not-a-procedure'
		| 'not-a-promise'
		| 'arity'
		| 'wrong-type'
		| 'division-by-zero'
		| 'exact-rational';
	readonly message: string;
	readonly origin: DatumPath | null;
};

export default FramingFailure;
