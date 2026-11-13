import type { ReactElement } from 'react';

import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

type PathTrailProperties = {
	readonly tree: SexpSequence;
	readonly path: SexpPath | null;
	readonly onFocus: (path: SexpPath | null) => void;
};

/**
 * Show the focus as named, clickable steps back out to the whole program.
 */
export default function PathTrail(
	_properties: PathTrailProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
