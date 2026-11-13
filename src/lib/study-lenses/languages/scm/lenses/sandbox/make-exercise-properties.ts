import type { SkimResult } from '../../lib/skimming/types.js';
import type ExerciseProperties from '../components/drawings/shell/types/exercise-properties.js';

import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

/**
 * What the harness hands the shell for one render: its program's origin, its
 * elements-grammar paths, the bench's drawings and the fixture knobs, every
 * callback dispatching a harness event.
 */
export default function makeExerciseProperties(
	_state: HarnessState,
	_skimmed: SkimResult,
	_dispatch: (event: HarnessEvent) => void,
): ExerciseProperties {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
