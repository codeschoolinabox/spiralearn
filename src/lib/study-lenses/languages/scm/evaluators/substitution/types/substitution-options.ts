import type RewriteRule from '../../../lib/substituting/types/rewrite-rule.js';

/**
 * Which events a run emits, as a consumer asks for them: every gate is on
 * unless turned off, and `rewrite` takes `false` for all its rules or a gate
 * per rule.
 */
type SubstitutionOptions = {
	readonly form?: boolean;
	readonly rewrite?: boolean | { readonly [K in RewriteRule]?: boolean };
	readonly define?: boolean;
	readonly value?: boolean;
	readonly modelBreak?: boolean;
	readonly error?: boolean;
};

export default SubstitutionOptions;
