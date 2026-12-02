import type { Execution } from '../../../../../contracts/evaluators/types.js';
import type RunningTotalEvent from '../../total/running-total/types/running-total-event.js';

import type TallyResult from './tally-result.js';

/**
 * The handle `tally` answers with: the streaming handle over the
 * running-total machine's events, widened with one control of its own.
 *
 * @remarks
 * `fail` stops the run with a reason: the run settles with the `fail`
 * outcome and that reason. Called on a settled run it does nothing.
 */
type TallyHandle = Execution<RunningTotalEvent, TallyResult> & {
	readonly fail: (reason: string) => void;
};

export default TallyHandle;
