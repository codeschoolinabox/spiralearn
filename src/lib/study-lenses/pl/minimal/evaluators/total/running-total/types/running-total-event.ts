import type { MachineEvent } from '../../../../../../contracts/nm/types.js';

import type RunningTotalDiff from './running-total-diff.js';

/**
 * One moment of a running-total run: an `add`, which always carries its
 * diff, or the closing `done`, which never does.
 *
 * @remarks
 * An `add` names the number it adds: its `at` holds that number's entity id,
 * `number:<index>`, the index its place among the program's words, from zero.
 * A `done` belongs to no entity and carries no `at`.
 */
type RunningTotalEvent =
	| (MachineEvent<'add', RunningTotalDiff> & {
			readonly diff: RunningTotalDiff;
	  })
	| MachineEvent<'done', never>;

export default RunningTotalEvent;
