import type { Catalog } from '../../../../contracts/message/types.js';

/**
 * The English catalog of the `minimal` module: its names, the labels of its
 * `numbers` and `total` phases, worded by this module, its reading stage's
 * framing and its level's label and report. The `text` phase's labels, which the `bare`
 * and `commas` modules use too, are in the language's catalog.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'minimal.module.label': 'Separated by spaces',
		'minimal.module.description':
			'Numbers separated by spaces, read one by one',
		'minimal.phase.numbers': 'Numbers · read one by one',
		'minimal.phase.numbers.short': 'Numbers',
		'minimal.phase.total': 'Total · added up',
		'minimal.phase.total.short': 'Total',
		'minimal.cause.not-a-number': '{word} is not an integer',
		'minimal.level.naturals': 'No numbers below zero',
		'minimal.level.naturals.below-zero': '{number} is below zero',
	},
};

export default en;
