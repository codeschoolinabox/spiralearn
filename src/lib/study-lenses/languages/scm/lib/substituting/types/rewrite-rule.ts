/**
 * Which rule a rewrite applied: a procedure applied, a name replaced by its
 * value, a special form taking a step, a lambda or a quotation becoming a
 * value.
 */
type RewriteRule =
	| 'primitive'
	| 'compound'
	| 'apply'
	| 'name'
	| 'lambda'
	| 'quote'
	| 'if'
	| 'cond'
	| 'and'
	| 'or'
	| 'let'
	| 'begin';

export default RewriteRule;
