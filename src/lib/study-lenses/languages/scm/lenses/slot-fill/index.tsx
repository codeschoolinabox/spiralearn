import type {
	Embodiment,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import type {
	GenericLens,
	GenericLensProperties,
} from '../../../../contracts/lenses/types.js';

import readSettings from './read-settings.js';

/**
 * The slot-fill lens: a Scheme program with a fraction of its leaves lifted
 * into a bank, for the learner to put back.
 */
const slotFillLens: GenericLens = Object.freeze({
	name: 'slot-fill',
	label: 'put the pieces back',
	phase: 'source',
	applicability: isSlotFillApplicable,
	config: readSettings,
	main: SlotFill,
});

/** Whether the pair is a Scheme program's: an embodiment the Scheme module built. */
function isSlotFillApplicable(
	_snippet: Snippet,
	_embodiment?: Embodiment,
): boolean {
	throw new Error('isSlotFillApplicable: not implemented');
}

/** The board: the program with its slots, the bank, the feedback and the controls. */
function SlotFill(_properties: GenericLensProperties): never {
	throw new Error('SlotFill: not implemented');
}

export default slotFillLens;
