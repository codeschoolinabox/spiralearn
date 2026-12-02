import type { EmbodimentModule } from '../../../contracts/embodiments/types.js';

import build from './build.js';
import isCommasFacts from './is-commas-facts.js';
import type CommasFacts from './types/commas-facts.js';

/** The `commas` embodiment module: a second notation of `minimal`, lowered to the first before it is read. */
const commas: EmbodimentModule<CommasFacts> = {
	id: 'minimal:commas',
	language: 'minimal',
	extensions: ['commas'],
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
