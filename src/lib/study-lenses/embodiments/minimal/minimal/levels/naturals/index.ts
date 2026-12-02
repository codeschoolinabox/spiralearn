import type { Level } from '../../../../../contracts/levels/types.js';
import en from '../../catalogs/en.js';

/** The one level of `minimal`: it admits a program with no number below zero. */
const naturals: Level = {
	id: 'naturals',
	notation: 'minimal:minimal',
	label: { id: 'minimal.level.naturals', slots: {} },
	/** Judges an embodiment: yes, no with an entry per number below zero, or cannot judge. */
	judge(_embodiment) {
		throw new Error('naturals.judge: not implemented');
	},
	catalogs: [en],
};

export default naturals;
