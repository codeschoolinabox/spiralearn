import type { Embodiment } from '../../../../contracts/embodiments/types.js';
import type { SkimResult } from '../../lib/skimming/types.js';

/**
 * The program's skim, read from the Scheme embodiment through its module's
 * guard.
 */
export default function readSkim(
	_embodiment: Embodiment | undefined,
): SkimResult {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
