import type { Evaluator } from '../../../contracts/evaluators/types.js';
import languageNames from '../names.js';
import type RunningTotalFilter from '../total/running-total/types/running-total-filter.js';
import type MinimalProgram from '../types/minimal-program.js';

import en from './catalogs/en.js';
import type LedgerHandle from './types/ledger-handle.js';

/** The evaluator of `minimal` that only settles: it adds a program's numbers at once and lists each step on its result. */
const ledger: Evaluator<MinimalProgram, RunningTotalFilter, LedgerHandle> = {
	id: 'minimal:ledger',
	names: [
		languageNames,
		{
			label: { id: 'ledger.label', slots: {} },
			description: { id: 'ledger.description', slots: {} },
			catalogs: [en],
		},
	],
	nm: 'running-total',
	/** Accepts a program whose every word is a number, and rejects any other. */
	applicability(_program) {
		throw new Error('ledger.applicability: not implemented');
	},
	/** Answers with a settle-only handle whose run adds the numbers, or with a refusal for a program or a configuration it cannot serve. */
	main(_program, _filter) {
		throw new Error('ledger.main: not implemented');
	},
};

export default ledger;
