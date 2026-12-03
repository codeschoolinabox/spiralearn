import type { Catalog } from '../../../../contracts/message/types.js';

/**
 * The English catalog of the `bare` module: its names. Its one phase's labels
 * are in the language's catalog.
 */
const en: Catalog = {
	hl: 'en',
	messages: {
		'bare.label': 'As text only',
		'bare.description': 'The program as text, with nothing read from it',
	},
};

export default en;
