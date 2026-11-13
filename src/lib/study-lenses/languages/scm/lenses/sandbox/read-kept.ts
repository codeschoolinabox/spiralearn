import cloneAndFreeze from '../../../../../utils/clone-and-freeze.js';

import BENCH_DRAWINGS from './bench-drawings.js';
import INITIAL_HARNESS from './initial-harness.js';
import type HarnessState from './types/harness-state.js';

/**
 * The harness state kept across a reload, read back from its stored text —
 * the initial state where there is none or it does not read.
 *
 * @remarks
 * Never throws. `null`, text that is not JSON, or JSON that is not a whole
 * harness state gives `INITIAL_HARNESS`. A whole harness state has every field
 * of {@link HarnessState} and no field of the wrong type: `source` a string;
 * `pick` a string or null; `synthetic`, `expandAbbreviations`,
 * `needs.sourceShown` and `needs.shapeOnlySkeleton` booleans; `shape` and each
 * of `needs.shapes` `'elements'` or `'cons'`; `mode` `'full'` or `'skeleton'`;
 * `weightMetric` `'sexps'`, `'leaves'` or `'chars'`; each of `needs.channels`
 * `'blank'`, `'mark'` or `'ghost'`; `drawingId` a string; `knobs` a plain object (not an array)
 * whose every value is a number, a boolean or a string; `feedback` null or an
 * object with `tone` one of `'right'`, `'wrong'`, `'neutral'`, `'progress'`, a
 * string `message` and a `detail` that is a string or null; and `handed` with
 * `hovered`, `selected` and `focus` each null or a path, and `annotations` an
 * array of annotations. A path is a string matching `^\$(\.\d+)*$`. An
 * annotation is `{ as, target }`: `as` is `'blank'` with an `at` target, or
 * one of `'target'`, `'right'`, `'wrong'`, `'dim'` with an `at` or `before`
 * target; an `at` target is `{ kind: 'at', path }`, a `before` target
 * `{ kind: 'before', parent, index }` with `parent` a path and `index` an
 * integer of 0 or more. Fields beyond these are dropped, at every level.
 *
 * One field is repaired rather than refused: a `drawingId` that names none of
 * `BENCH_DRAWINGS` becomes `'tree'`, the rest kept. Whether `pick` still names a
 * corpus program is not this function's to know — it sees no corpus; the
 * bench checks it (`sandbox.tsx`).
 */
export default function readKept(text: string | null): HarnessState {
	if (text === null) return cloneAndFreeze(INITIAL_HARNESS);
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		return cloneAndFreeze(INITIAL_HARNESS);
	}
	const state = toState(parsed);
	return cloneAndFreeze(state ?? INITIAL_HARNESS);
}

type Bag = Readonly<Record<string, unknown>>;

function isBag(value: unknown): value is Bag {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf(value: unknown, options: ReadonlyArray<string>): boolean {
	return typeof value === 'string' && options.includes(value);
}

function isPath(value: unknown): value is string {
	return typeof value === 'string' && /^\$(\.\d+)*$/.test(value);
}

function isString(value: unknown): boolean {
	return typeof value === 'string';
}

function isNullOr(value: unknown, check: (v: unknown) => boolean): boolean {
	return value === null || check(value);
}

function isTarget(value: unknown): boolean {
	if (!isBag(value)) return false;
	if (value.kind === 'at') return isPath(value.path);
	return (
		value.kind === 'before' &&
		isPath(value.parent) &&
		Number.isInteger(value.index) &&
		(value.index as number) >= 0
	);
}

function isAnnotation(value: unknown): boolean {
	if (!isBag(value) || !isTarget(value.target)) return false;
	const target = value.target as Bag;
	if (value.as === 'blank') return target.kind === 'at';
	return isOneOf(value.as, ['target', 'right', 'wrong', 'dim']);
}

function isNeeds(value: unknown): boolean {
	if (!isBag(value)) return false;
	if (typeof value.sourceShown !== 'boolean') return false;
	if (typeof value.shapeOnlySkeleton !== 'boolean') return false;
	if (!Array.isArray(value.shapes)) return false;
	if (!Array.isArray(value.channels)) return false;
	const shapesOk = value.shapes.every((shape) =>
		isOneOf(shape, ['elements', 'cons']),
	);
	return (
		shapesOk &&
		value.channels.every((channel) =>
			isOneOf(channel, ['blank', 'mark', 'ghost']),
		)
	);
}

function isHanded(value: unknown): boolean {
	if (!isBag(value)) return false;
	if (!Array.isArray(value.annotations)) return false;
	const pathsOk =
		isNullOr(value.hovered, isPath) &&
		isNullOr(value.selected, isPath) &&
		isNullOr(value.focus, isPath);
	return pathsOk && value.annotations.every((item) => isAnnotation(item));
}

function isKnobValue(value: unknown): boolean {
	return (
		typeof value === 'number' ||
		typeof value === 'boolean' ||
		typeof value === 'string'
	);
}

function isFeedback(value: unknown): boolean {
	if (!isBag(value)) return false;
	const toneOk = isOneOf(value.tone, ['right', 'wrong', 'neutral', 'progress']);
	return toneOk && isString(value.message) && isNullOr(value.detail, isString);
}

function isWholeState(value: Bag): boolean {
	const textsOk =
		typeof value.source === 'string' && typeof value.drawingId === 'string';
	const flagsOk =
		typeof value.synthetic === 'boolean' &&
		typeof value.expandAbbreviations === 'boolean';
	const scalarsOk = textsOk && flagsOk && isNullOr(value.pick, isString);
	const enumsOk =
		isOneOf(value.shape, ['elements', 'cons']) &&
		isOneOf(value.mode, ['full', 'skeleton']) &&
		isOneOf(value.weightMetric, ['sexps', 'leaves', 'chars']);
	if (!scalarsOk || !enumsOk) return false;
	if (!isBag(value.knobs)) return false;
	const knobsOk = Object.values(value.knobs).every((item) => isKnobValue(item));
	const partsOk = isNeeds(value.needs) && isHanded(value.handed);
	return knobsOk && partsOk && isNullOr(value.feedback, isFeedback);
}

function toState(value: unknown): HarnessState | null {
	if (!isBag(value)) return null;
	if (!isWholeState(value)) return null;
	const known = BENCH_DRAWINGS.some(
		(drawing) => drawing.id === value.drawingId,
	);
	const needs = value.needs as Bag;
	const handed = value.handed as Bag;
	const feedback = value.feedback as Bag | null;
	return {
		source: value.source as string,
		pick: value.pick as string | null,
		synthetic: value.synthetic as boolean,
		shape: value.shape as HarnessState['shape'],
		mode: value.mode as HarnessState['mode'],
		drawingId: known ? (value.drawingId as string) : 'tree',
		needs: {
			shapes: needs.shapes as HarnessState['needs']['shapes'],
			sourceShown: needs.sourceShown as boolean,
			shapeOnlySkeleton: needs.shapeOnlySkeleton as boolean,
			channels: needs.channels as HarnessState['needs']['channels'],
		},
		handed: {
			hovered: handed.hovered as string | null,
			selected: handed.selected as string | null,
			focus: handed.focus as string | null,
			annotations: (handed.annotations as ReadonlyArray<Bag>).map((item) =>
				pickAnnotation(item),
			) as unknown as HarnessState['handed']['annotations'],
		},
		knobs: value.knobs as HarnessState['knobs'],
		feedback:
			feedback === null
				? null
				: ({
						tone: feedback.tone,
						message: feedback.message,
						detail: feedback.detail,
					} as HarnessState['feedback']),
		expandAbbreviations: value.expandAbbreviations as boolean,
		weightMetric: value.weightMetric as HarnessState['weightMetric'],
	};
}

function pickAnnotation(annotation: Bag): unknown {
	const target = annotation.target as Bag;
	return {
		as: annotation.as,
		target:
			target.kind === 'at'
				? { kind: 'at', path: target.path }
				: { kind: 'before', parent: target.parent, index: target.index },
	};
}
