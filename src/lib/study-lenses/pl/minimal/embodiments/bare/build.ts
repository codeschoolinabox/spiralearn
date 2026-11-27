import type {
	BuildInput,
	Embodiment,
} from '../../../../contracts/embodiments/types.js';
import type BareFacts from '../../types/bare-facts.js';

/** Builds the embodiment of a program as text alone: one phase, no evaluation. */
export default function build(
	_input: BuildInput,
): PromiseLike<Embodiment<BareFacts>> {
	throw new Error('build: not implemented');
}
