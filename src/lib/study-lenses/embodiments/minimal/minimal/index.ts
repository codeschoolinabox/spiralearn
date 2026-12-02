import type { EmbodimentModule } from '../../../contracts/embodiments/types.js';

import build from './build.js';
import isMinimalFacts from './is-minimal-facts.js';
import type MinimalFacts from './types/minimal-facts.js';

/** The `minimal` embodiment module: three phases, a reading stage that can fail. */
const minimal: EmbodimentModule<MinimalFacts> = {
	id: 'minimal:minimal',
	language: 'minimal',
	extensions: ['minimal'],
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
