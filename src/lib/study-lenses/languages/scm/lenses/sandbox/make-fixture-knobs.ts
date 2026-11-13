import type KnobValue from '../components/drawings/shell/types/knob-value.js';
import type Knob from '../components/drawings/shell/types/knob.js';

/**
 * The fixture knobs — a range, a toggle and a choice — at the values the
 * harness holds, each describing its value; they control nothing.
 */
export default function makeFixtureKnobs(
	_values: Readonly<Record<string, KnobValue>>,
): ReadonlyArray<Knob> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
