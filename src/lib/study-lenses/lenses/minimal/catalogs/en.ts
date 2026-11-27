import type { Catalog } from '../../../contracts/message/types.js';

/** The English catalog of the test-only lens: its label and its one action. */
const en: Catalog = {
	hl: 'en',
	messages: {
		'minimal-lens.label': 'list the numbers',
		'minimal-lens.negate': 'negate every number',
	},
};

export default en;
