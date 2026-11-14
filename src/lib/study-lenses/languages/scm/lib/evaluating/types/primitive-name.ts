/** The names of the procedures the shelf supplies. */
type PrimitiveName =
	| '+'
	| '-'
	| '*'
	| '/'
	| 'remainder'
	| '='
	| '<'
	| '>'
	| '<='
	| '>='
	| 'not'
	| 'cons'
	| 'car'
	| 'cdr'
	| 'cadr'
	| 'caddr'
	| 'cadddr'
	| 'list'
	| 'null?'
	| 'pair?'
	| 'number?'
	| 'symbol?'
	| 'eq?'
	| 'set-car!'
	| 'set-cdr!';

export default PrimitiveName;
