import type { MachineEvent } from '../../../../../../contracts/nm/types.js';

import type RunningTotalDiff from './running-total-diff.js';

/**
 * One moment of a running-total run: an `add`, which always carries its
 * diff, or the closing `done`, which never does.
 */
type RunningTotalEvent =
	| (MachineEvent<'add', RunningTotalDiff> & {
			readonly diff: RunningTotalDiff;
	  })
	| MachineEvent<'done', never>;

export default RunningTotalEvent;
