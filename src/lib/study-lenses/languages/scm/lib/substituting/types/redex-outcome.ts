import type ModelBreakCause from './model-break-cause.js';
import type RewriteRule from './rewrite-rule.js';
import type SubstitutionFailure from './substitution-failure.js';
import type Term from './term.js';

/** What rewriting one redex gives: its replacement, a model break, or a failure. */
type RedexOutcome =
	| {
			readonly kind: 'rewrite';
			readonly rule: RewriteRule;
			readonly after: Term;
			readonly nextProcedureId: number;
	  }
	| { readonly kind: 'model-break'; readonly cause: ModelBreakCause }
	| { readonly kind: 'error'; readonly failure: SubstitutionFailure };

export default RedexOutcome;
