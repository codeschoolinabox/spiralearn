import type { Evaluator } from '../../../contracts/evaluators/types.js';
import languageNames from '../names.js';
import type RunningTotalFilter from '../total/running-total/types/running-total-filter.js';
import type MinimalProgram from '../types/minimal-program.js';

import en from './catalogs/en.js';
import type TallyHandle from './types/tally-handle.js';

/** The evaluator of `minimal` that runs: it adds a program's numbers one at a time and streams each step. */
const tally: Evaluator<MinimalProgram, RunningTotalFilter, TallyHandle> = {
	id: 'minimal:tally',
	names: [
		languageNames,
		{
			label: { id: 'tally.label', slots: {} },
			description: { id: 'tally.description', slots: {} },
			catalogs: [en],
		},
	],
	nm: 'running-total',
	/** Accepts a program whose every word is a number, rejects one with a word that is not, and throws on the word `!throw`. */
	applicability(_program) {
		throw new Error('tally.applicability: not implemented');
	},
	/** Answers with a handle whose run adds the numbers in turn, or with a refusal for a program or a configuration it cannot serve. */
	main(_program, _filter) {
		throw new Error('tally.main: not implemented');
	},
};

export default tally;
