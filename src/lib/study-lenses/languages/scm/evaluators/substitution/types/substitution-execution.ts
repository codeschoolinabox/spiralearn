import type Execution from '../../types/execution.js';

import type ResolvedSubstitutionOptions from './resolved-substitution-options.js';
import type SubstitutionEvent from './substitution-event.js';
import type SubstitutionResult from './substitution-result.js';

/**
 * The substitution evaluator's handle: the streaming handle, with the source
 * and the resolved options and bounds echoed.
 */
type SubstitutionExecution = Execution<
	SubstitutionEvent,
	SubstitutionResult
> & {
	readonly source: string;
	readonly options: ResolvedSubstitutionOptions;
	readonly seconds: number;
	readonly steps: number;
};

export default SubstitutionExecution;
