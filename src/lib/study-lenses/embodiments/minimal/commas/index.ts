import type { EmbodimentModule } from '../../../contracts/embodiments/types.js';
import ledger from '../../../evaluators/minimal/ledger/index.js';
import tally from '../../../evaluators/minimal/tally/index.js';
import total from '../../../evaluators/minimal/total/index.js';
import languageNames from '../names.js';

import build from './build.js';
import en from './catalogs/en.js';
import isCommasFacts from './is-commas-facts.js';
import type CommasFacts from './types/commas-facts.js';

/** The `commas` embodiment module: a second notation of `minimal`, lowered to the first before it is read. */
const commas: EmbodimentModule<CommasFacts> = {
	id: 'minimal:commas',
	names: [
		languageNames,
		{
			label: { id: 'commas.label', slots: {} },
			description: { id: 'commas.description', slots: {} },
			catalogs: [en],
		},
	],
	language: 'minimal',
	extensions: ['commas'],
	evaluators: [
		{ id: tally.id, nm: tally.nm, names: tally.names },
		{ id: ledger.id, nm: ledger.nm, names: ledger.names },
		{ id: total.id, nm: total.nm, names: total.names },
	],
	phases: [
		{
			name: 'text',
			label: { id: 'minimal.phase.text', slots: {} },
			shortLabel: { id: 'minimal.phase.text.short', slots: {} },
		},
		{
			name: 'numbers',
			label: { id: 'commas.phase.numbers', slots: {} },
			shortLabel: { id: 'commas.phase.numbers.short', slots: {} },
		},
		{
			name: 'total',
			label: { id: 'commas.phase.total', slots: {} },
			shortLabel: { id: 'commas.phase.total.short', slots: {} },
		},
	],
	build,
	guard: isCommasFacts,
};

export default commas;
