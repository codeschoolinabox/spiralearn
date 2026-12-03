import type RunningTotalEvent from '../../total/running-total/types/running-total-event.js';

/**
 * What a `ledger` run settles with: how it ended, the whole record of its
 * events, and the sum it reached.
 *
 * @remarks
 * `outcome` is `complete` for a run that happened and `cancel` for one its
 * consumer cancelled before any touch; `ok` is true for `complete` alone.
 * `events` are the run's events, in step order, under its filtering
 * configuration — the only place they are, since the handle does not stream —
 * and none for a cancelled run. `total` is the sum of the program's numbers,
 * whatever the configuration left out, and zero for a cancelled run.
 */
type LedgerResult = {
	readonly outcome: 'complete' | 'cancel';
	readonly ok: boolean;
	readonly events: ReadonlyArray<RunningTotalEvent>;
	readonly total: number;
};

export default LedgerResult;
