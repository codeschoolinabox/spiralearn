import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

/**
 * The harness's next state after one event — the stand-in lens's reducer.
 */
export default function stepHarness(
	_state: HarnessState,
	_event: HarnessEvent,
): HarnessState {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
