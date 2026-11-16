import type Execution from '../../types/execution.js';

import type EnvironmentEvent from './environment-event.js';
import type EnvironmentResult from './environment-result.js';
import type ResolvedEnvironmentOptions from './resolved-environment-options.js';

/**
 * The environment evaluator's handle: the streaming handle, with the source
 * and the resolved options and bounds echoed.
 */
type EnvironmentExecution = Execution<EnvironmentEvent, EnvironmentResult> & {
	readonly source: string;
	readonly options: ResolvedEnvironmentOptions;
	readonly seconds: number;
	readonly steps: number;
};

export default EnvironmentExecution;
