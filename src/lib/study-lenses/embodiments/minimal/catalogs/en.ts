import type { Catalog } from '../../../contracts/message/types.js';

/**
 * The English catalog of `minimal`: the language's names on the notation
 * axis, and the labels of the `text` phase, which every one of its embodiment
 * modules declares. What one module alone words is in that module's own
 * catalog.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'minimal.label': 'Numbers',
		'minimal.description': 'A list of whole numbers, and their sum',
		'minimal.phase.text': 'Text · as written',
		'minimal.phase.text.short': 'Text',
	},
};

export default en;
