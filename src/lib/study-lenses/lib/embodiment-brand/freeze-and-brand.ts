import type { Embodiment } from '../../contracts/embodiments/types.js';

/** Deep-freezes an embodiment and marks it as built, stopping at the freeze exceptions named. */
export default function freezeAndBrand<TEmbodiment extends Embodiment>(
	_embodiment: TEmbodiment,
	_exceptions: ReadonlyArray<object> = [],
): TEmbodiment {
	throw new Error('freezeAndBrand: not implemented');
}
