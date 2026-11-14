/** An exact integer, of any magnitude. */
type ExactInteger = {
	readonly type: 'exact-integer';
	readonly value: bigint;
};

export default ExactInteger;
