import type { ReactElement } from 'react';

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
 * The see-the-tree lens: a Scheme program as its tree beside its text, each
 * lighting the other, with a way in and a way back out.
 */
const seeTheTreeLens: GenericLens = Object.freeze({
	name: 'see-the-tree',
	label: 'see the tree',
	phase: 'source',
	applicability: isSeeTheTreeApplicable,
	config: readSettings,
	main: SeeTheTree,
});

/** Whether the pair is a Scheme program's: an embodiment the Scheme module built. */
function isSeeTheTreeApplicable(
	_snippet: Snippet,
	_embodiment?: Embodiment,
): boolean {
	throw new Error('not implemented — its slice writes the rules and the tests');
}

/** Seat the program in the drawings' shell and follow the learner's pointing. */
function SeeTheTree(_properties: GenericLensProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}

export default seeTheTreeLens;
