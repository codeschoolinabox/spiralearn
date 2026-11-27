import type { Catalog } from '../../../../../../contracts/message/types.js';

/** The English catalog of the running-total machine: its two event labels. */
const en: Catalog = {
	hl: 'en',
	messages: {
		'running-total.add': 'add {number}',
		'running-total.done': 'done',
	},
};

export default en;
