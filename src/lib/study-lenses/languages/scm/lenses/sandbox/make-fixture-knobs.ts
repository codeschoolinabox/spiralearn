import freezeInPlace from '../../../../../utils/freeze-in-place.js';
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
	values: Readonly<Record<string, KnobValue>>,
): ReadonlyArray<Knob> {
	const { depth, hints, order } = values;
	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'range',
			name: 'depth',
			label: 'depth',
			min: 0,
			max: 5,
			step: 1,
			value: isDepth(depth) ? depth : 2,
			describe: describeDepth,
		},
		{
			kind: 'toggle',
			name: 'hints',
			label: 'hints',
			value: typeof hints === 'boolean' ? hints : true,
			describe: describeHints,
		},
		{
			kind: 'choice',
			name: 'order',
			label: 'order',
			value:
				order === 'as written' || order === 'by size' ? order : 'as written',
			options: [
				{ value: AS_WRITTEN, label: AS_WRITTEN },
				{ value: BY_SIZE, label: BY_SIZE },
			],
			describe: describeOrder,
		},
	];
	return freezeInPlace(knobs);
}

const AS_WRITTEN = 'as written';
const BY_SIZE = 'by size';

function isDepth(value: unknown): value is number {
	return (
		typeof value === 'number' &&
		Number.isInteger(value) &&
		value >= 0 &&
		value <= 5
	);
}

function describeDepth(value: number): string {
	return value === 1 ? '1 level' : `${value} levels`;
}

function describeHints(value: boolean): string {
	return value ? 'hints shown' : 'hints hidden';
}

function describeOrder(value: string): string {
	return `ordered ${value}`;
}
