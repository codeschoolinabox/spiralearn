/** A symbol, as data — a quoted name. */
type SymbolValue = {
	readonly type: 'symbol';
	readonly name: string;
};

export default SymbolValue;
