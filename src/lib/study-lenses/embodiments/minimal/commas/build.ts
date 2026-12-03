import type {
	BuildInput,
	Embodiment,
} from '../../../contracts/embodiments/types.js';

import type CommasFacts from './types/commas-facts.js';

/** Builds the embodiment of a program written with commas: its text lowered to whitespace-separated numbers, the numbers read, their total, and where reading stopped. */
export default function build(_input: BuildInput): Embodiment<CommasFacts> {
	throw new Error('build: not implemented');
}
