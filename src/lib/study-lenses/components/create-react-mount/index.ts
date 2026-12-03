import type { ComponentType } from 'react';

import type { LensParameters, Mount } from '../../contracts/lenses/types.js';

/** Turns a React component that takes a lens's mount parameters as props into a mount function. */
export default function createReactMount(
	_component: ComponentType<LensParameters>,
): Mount {
	throw new Error('createReactMount: not implemented');
}
