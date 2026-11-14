/** An inexact real: a double-precision float. */
type InexactReal = {
	readonly type: 'inexact-real';
	readonly value: number;
};

export default InexactReal;
