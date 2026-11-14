/**
 * Where a sub-term sits in an expression: the index of each item taken, from
 * the root. The root is `[]`.
 */
type TermPath = readonly number[];

export default TermPath;
