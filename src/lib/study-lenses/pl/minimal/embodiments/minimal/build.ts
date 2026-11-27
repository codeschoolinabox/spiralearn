import type {
	BuildInput,
	Embodiment,
} from '../../../../contracts/embodiments/types.js';
import type MinimalFacts from '../../types/minimal-facts.js';

/** Builds the embodiment of a `minimal` program: its numbers read, its total, and where reading stopped. */
export default function build(_input: BuildInput): Embodiment<MinimalFacts> {
	throw new Error('build: not implemented');
}
