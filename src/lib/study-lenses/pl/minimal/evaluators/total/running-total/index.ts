import type { NotionalMachine } from '../../../../../contracts/nm/types.js';

import en from './catalogs/en.js';
import type RunningTotalEvent from './types/running-total-event.js';
import type RunningTotalFilter from './types/running-total-filter.js';
import type RunningTotalState from './types/running-total-state.js';

/** The running-total machine: one `add` per number, each moving the sum, then `done`. */
const runningTotal: NotionalMachine<
	RunningTotalEvent,
	RunningTotalState,
	RunningTotalFilter
> = {
	id: 'running-total',
	/** Moves a state forward by one event. */
	apply(_state, _event) {
		throw new Error('runningTotal.apply: not implemented');
	},
	/** Moves a state back by one event. */
	revert(_state, _event) {
		throw new Error('runningTotal.revert: not implemented');
	},
	/** Expands a configuration to both gates stated, or refuses it. */
	configure(_filter) {
		throw new Error('runningTotal.configure: not implemented');
	},
	/** Says whether a configuration still emits every diff. */
	tracksState(_filter) {
		throw new Error('runningTotal.tracksState: not implemented');
	},
	catalogs: [en],
};

export default runningTotal;
