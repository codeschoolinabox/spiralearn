import type { Lens } from '../../contracts/lenses/types.js';

import en from './catalogs/en.js';
import mount from './mount.js';

/** The test-only lens: it lists a `minimal` program's numbers and raises a negated one. */
const minimal: Lens = {
	id: 'minimal',
	label: { id: 'minimal-lens.label', slots: {} },
	catalogs: [en],
	reads: ['minimal:minimal'],
	draws: [],
	translates: [],
	raises: true,
	/** Applies to an embodiment the `minimal` module built. */
	applicability(_ui, _embodiment) {
		throw new Error('minimal.applicability: not implemented');
	},
	mount,
};

export default minimal;
