import type RewriteRule from './rewrite-rule.js';
import type TermPath from './term-path.js';
import type Term from './term.js';

/**
 * One rewrite step: the redex at `path` in the current expression, replaced by
 * what the rule gives.
 */
type Rewrite = {
	readonly rule: RewriteRule;
	readonly path: TermPath;
	readonly before: Term;
	readonly after: Term;
};

export default Rewrite;
