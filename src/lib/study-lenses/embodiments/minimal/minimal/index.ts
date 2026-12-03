import type { EmbodimentModule } from '../../../contracts/embodiments/types.js';
import tally from '../../../evaluators/minimal/tally/index.js';
import total from '../../../evaluators/minimal/total/index.js';
import languageNames from '../names.js';

import build from './build.js';
import en from './catalogs/en.js';
import isMinimalFacts from './is-minimal-facts.js';
import type MinimalFacts from './types/minimal-facts.js';

/** The `minimal` embodiment module: three phases, a reading stage that can fail. */
const minimal: EmbodimentModule<MinimalFacts> = {
	id: 'minimal:minimal',
	names: [
		languageNames,
		{
			label: { id: 'minimal.module.label', slots: {} },
			description: { id: 'minimal.module.description', slots: {} },
			catalogs: [en],
		},
	],
	language: 'minimal',
	extensions: ['minimal'],
	evaluators: [
		{ id: tally.id, nm: tally.nm, names: tally.names },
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
			label: { id: 'minimal.phase.numbers', slots: {} },
			shortLabel: { id: 'minimal.phase.numbers.short', slots: {} },
		},
		{
			name: 'total',
			label: { id: 'minimal.phase.total', slots: {} },
			shortLabel: { id: 'minimal.phase.total.short', slots: {} },
		},
	],
	build,
	guard: isMinimalFacts,
};

export default minimal;
