import type ModelBreakCause from '../../../lib/substituting/types/model-break-cause.js';
import type RewriteRule from '../../../lib/substituting/types/rewrite-rule.js';
import type SubstitutionFailure from '../../../lib/substituting/types/substitution-failure.js';
import type SubstitutionValue from '../../../lib/substituting/types/substitution-value.js';
import type TermPath from '../../../lib/substituting/types/term-path.js';
import type Term from '../../../lib/substituting/types/term.js';
import type EventStamp from '../../types/event-stamp.js';

/**
 * One moment of a run, in the substitution model's vocabulary —
 * notional-machine.md names each. Text fields are written as Scheme prints.
 */
type SubstitutionEvent =
	| (EventStamp<'form'> & {
			readonly formIndex: number;
			readonly expression: Term;
			readonly text: string;
	  })
	| (EventStamp<'rewrite'> & {
			readonly rule: RewriteRule;
			readonly path: TermPath;

			/** How many combinations enclose the redex; special-form positions are not counted. */
			readonly depth: number;
			readonly before: Term;
			readonly after: Term;
			readonly beforeText: string;
			readonly afterText: string;

			/** The whole current expression after the step; terms off the path are shared. */
			readonly expression: Term;
	  })
	| (EventStamp<'define'> & {
			readonly name: string;
			readonly value: SubstitutionValue;
			readonly text: string;
	  })
	| (EventStamp<'value'> & {
			readonly formIndex: number;
			readonly value: SubstitutionValue;
			readonly text: string;
	  })
	| (EventStamp<'modelBreak'> & { readonly cause: ModelBreakCause })
	| (EventStamp<'error'> & { readonly failure: SubstitutionFailure });

export default SubstitutionEvent;
