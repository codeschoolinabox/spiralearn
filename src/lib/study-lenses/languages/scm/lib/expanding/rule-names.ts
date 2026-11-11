/**
 * The macro set: every derived form this module can expand, by the name its
 * rule carries.
 *
 * @remarks
 * The order is the README's reading order, nothing more. Each name is a rule,
 * not always a keyword: `named-let` is a `let` whose second element is a leaf,
 * `define-procedure` is a `define` whose second element is a branch, and
 * `scan-out` is the rewrite of a body's leading internal definitions into
 * `letrec*`, which no head names at all.
 *
 * Every expansion follows R7RS literally — the § 7.3 template for its form,
 * § 5.3.1 for `define-procedure` and § 5.3.2 for `scan-out` — and each rule's
 * own JSDoc states its template and the one deviation, `letrec`'s.
 *
 * A caller's `forms` option is a subset of this list; a name outside it is a
 * malformed call and throws.
 */
const RULE_NAMES = Object.freeze([
	'let',
	'named-let',
	'let*',
	'letrec',
	'letrec*',
	'scan-out',
	'define-procedure',
	'cond',
	'case',
	'and',
	'or',
	'when',
	'unless',
	'do',
] as const);

export default RULE_NAMES;
