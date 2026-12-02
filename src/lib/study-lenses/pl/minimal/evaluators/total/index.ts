import type { Evaluator } from '../../../../contracts/evaluators/types.js';
import type MinimalProgram from '../../types/minimal-program.js';

import type RunningTotalFilter from './running-total/types/running-total-filter.js';

/** The evaluator of `minimal` that only refuses: it accepts every program and refuses to run any, so it never answers with a handle. */
const total: Evaluator<MinimalProgram, RunningTotalFilter, never> = {
	name: 'total',
	nm: 'running-total',
	/** Accepts every `minimal` program value. */
	applicability(_program) {
		throw new Error('total.applicability: not implemented');
	},
	/** Answers every program with a refusal, as data. */
	main(_program, _filter) {
		throw new Error('total.main: not implemented');
	},
};

export default total;
