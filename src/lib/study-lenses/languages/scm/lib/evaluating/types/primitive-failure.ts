/**
 * Why a primitive could not answer — the learner's error, in words that name
 * the primitive.
 */
type PrimitiveFailure = {
	readonly kind: 'arity' | 'wrong-type' | 'division-by-zero' | 'exact-rational';
	readonly message: string;
};

export default PrimitiveFailure;
