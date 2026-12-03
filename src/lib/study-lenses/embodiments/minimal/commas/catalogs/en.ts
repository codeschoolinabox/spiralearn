import type { Catalog } from '../../../../contracts/message/types.js';

/**
 * The English catalog of the `commas` module: its names, the labels of its
 * `numbers` and `total` phases, worded by this module, and its reading stage's
 * framing. The `text` phase's labels are in the language's catalog.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'commas.label': 'Separated by commas',
		'commas.description': 'Numbers separated by commas, read one by one',
		'commas.phase.numbers': 'Numbers · read one by one',
		'commas.phase.numbers.short': 'Numbers',
		'commas.phase.total': 'Total · added up',
		'commas.phase.total.short': 'Total',
		'commas.cause.not-a-number': '{word} is not an integer',
	},
};

export default en;
