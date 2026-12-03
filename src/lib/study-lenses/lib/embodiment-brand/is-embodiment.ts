import type { Embodiment } from '../../contracts/embodiments/types.js';

/** Says whether a value is an embodiment `freezeAndBrand` returned. */
export default function isEmbodiment(_value: unknown): _value is Embodiment {
	throw new Error('isEmbodiment: not implemented');
}
