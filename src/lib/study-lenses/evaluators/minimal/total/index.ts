import type { Evaluator } from '../../../contracts/evaluators/types.js';
import languageNames from '../names.js';
import type MinimalProgram from '../types/minimal-program.js';

import en from './catalogs/en.js';
import type RunningTotalFilter from './running-total/types/running-total-filter.js';

/** The evaluator of `minimal` that only refuses: it accepts every program and refuses to run any, so it never answers with a handle. */
const total: Evaluator<MinimalProgram, RunningTotalFilter, never> = {
	id: 'minimal:total',
	names: [
		languageNames,
		{
			label: { id: 'total.label', slots: {} },
			description: { id: 'total.description', slots: {} },
			catalogs: [en],
		},
	],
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
