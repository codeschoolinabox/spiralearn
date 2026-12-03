import type { FolderNames } from '../../contracts/message/types.js';

import en from './catalogs/en.js';

/** What a learner reads for the language `minimal`, on the notation axis. */
const names: FolderNames = {
	label: { id: 'minimal.label', slots: {} },
	description: { id: 'minimal.description', slots: {} },
	catalogs: [en],
};

export default names;
