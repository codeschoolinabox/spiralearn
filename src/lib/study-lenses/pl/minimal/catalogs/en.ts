import type { Catalog } from '../../../contracts/message/types.js';

/**
 * The English catalog of `minimal`: the labels of the `text` phase, which both
 * of its embodiment modules declare. What one module alone words is in that
 * module's own catalog.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'minimal.phase.text': 'Text · as written',
		'minimal.phase.text.short': 'Text',
	},
};

export default en;
