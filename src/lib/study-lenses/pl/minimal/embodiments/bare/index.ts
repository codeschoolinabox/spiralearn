import type { EmbodimentModule } from '../../../../contracts/embodiments/types.js';
import type BareFacts from '../../types/bare-facts.js';

import build from './build.js';
import isBareFacts from './is-bare-facts.js';

/** The smallest embodiment module: one phase, no stage that can fail, no evaluation. */
const bare: EmbodimentModule<BareFacts> = {
	id: 'bare',
	pl: 'minimal',
	phases: [
		{
			name: 'text',
			label: { id: 'minimal.phase.text', slots: {} },
			shortLabel: { id: 'minimal.phase.text.short', slots: {} },
		},
	],
	build,
	guard: isBareFacts,
};

export default bare;
