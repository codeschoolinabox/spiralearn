import type RewriteRule from '../../../lib/substituting/types/rewrite-rule.js';

/** The options with every gate stated: the only shape a run reads. */
type ResolvedSubstitutionOptions = {
	readonly form: boolean;
	readonly rewrite: { readonly [K in RewriteRule]: boolean };
	readonly define: boolean;
	readonly value: boolean;
	readonly modelBreak: boolean;
	readonly error: boolean;
};

export default ResolvedSubstitutionOptions;
