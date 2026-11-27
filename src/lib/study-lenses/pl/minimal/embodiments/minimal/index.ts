import type { EmbodimentModule } from '../../../../contracts/embodiments/types.js';
import type MinimalFacts from '../../types/minimal-facts.js';

import build from './build.js';
import isMinimalFacts from './is-minimal-facts.js';

/** The default embodiment module of `minimal`: three phases, a reading stage that can fail. */
const minimal: EmbodimentModule<MinimalFacts> = {
	id: 'minimal',
	pl: 'minimal',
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
