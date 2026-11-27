import type { Catalog } from '../../../contracts/message/types.js';

/**
 * The English catalog of `minimal`: its phase labels, its reading stage's
 * framing and its level's label and report.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'minimal.phase.text': 'Text · as written',
		'minimal.phase.text.short': 'Text',
		'minimal.phase.numbers': 'Numbers · read one by one',
		'minimal.phase.numbers.short': 'Numbers',
		'minimal.phase.total': 'Total · added up',
		'minimal.phase.total.short': 'Total',
		'minimal.cause.not-a-number': '{word} is not a whole number',
		'minimal.level.naturals': 'No numbers below zero',
		'minimal.level.naturals.below-zero': '{number} is below zero',
	},
};

export default en;
