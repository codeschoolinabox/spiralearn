import type { SkimResult } from '../../lib/skimming/types.js';
import type Origin from '../components/drawings/types/origin.js';

import type HarnessState from './types/harness-state.js';

/**
 * The origin of the harness's tree: the program's source and its skim, or the
 * skimmed tree alone where the harness hands a synthetic tree.
 */
export default function makeOrigin(
	_state: HarnessState,
	_skimmed: SkimResult,
): Origin {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
