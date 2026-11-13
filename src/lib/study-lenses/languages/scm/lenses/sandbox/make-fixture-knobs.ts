import type KnobValue from '../components/drawings/shell/types/knob-value.js';
import type Knob from '../components/drawings/shell/types/knob.js';

/**
 * The fixture knobs — a range, a toggle and a choice — at the values the
 * harness holds, each describing its value; they control nothing.
 *
 * @remarks
 * Always three knobs, in this order:
 *
 * 1. `{ kind: 'range', name: 'depth', label: 'depth', min: 0, max: 5, step: 1 }`;
 *    `describe(1)` is `'1 level'`, any other value `'<n> levels'`.
 * 2. `{ kind: 'toggle', name: 'hints', label: 'hints' }`; `describe(true)` is
 *    `'hints shown'`, `describe(false)` `'hints hidden'`.
 * 3. `{ kind: 'choice', name: 'order', label: 'order' }` with the options
 *    `as written` and `by size` (each `value` and `label` that text);
 *    `describe(v)` is `'ordered <v>'`.
 *
 * Each knob's `value` is `values[name]` where it has the knob's kind — a
 * whole number from `min` to `max`, a boolean, or one of the options —
 * otherwise the initial value: `2`, `true`, `'as written'`.
 */
export default function makeFixtureKnobs(
	_values: Readonly<Record<string, KnobValue>>,
): ReadonlyArray<Knob> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
