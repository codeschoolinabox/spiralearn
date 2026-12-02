import type RunningTotalEvent from '../../total/running-total/types/running-total-event.js';

/**
 * What a `tally` run settles with: how it ended, the events it emitted, and
 * the sum it reached.
 *
 * @remarks
 * `outcome` is `complete` for a run that added every number, `cancel` for one
 * its consumer cancelled and `fail` for one stopped through the handle's
 * `fail`; `ok` is true for `complete` alone. `events` are the events the run
 * emitted before it ended, in step order, under its filtering configuration.
 * `total` is the sum of the numbers added before the run ended. `reason` is
 * the one `fail` was called with, and absent otherwise.
 */
type TallyResult = {
	readonly outcome: 'complete' | 'cancel' | 'fail';
	readonly ok: boolean;
	readonly events: ReadonlyArray<RunningTotalEvent>;
	readonly total: number;
	readonly reason?: string;
};

export default TallyResult;
