import type { Catalog } from '../../../../contracts/message/types.js';

/** The English catalog of the `tally` evaluator: its names. */
const en: Catalog = {
	hl: 'en',
	messages: {
		'tally.label': 'Add one at a time',
		'tally.description': 'Adds the numbers in turn, one step at a time',
	},
};

export default en;
