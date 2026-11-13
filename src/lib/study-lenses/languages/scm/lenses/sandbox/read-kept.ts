import cloneAndFreeze from '../../../../../utils/clone-and-freeze.js';
import type Annotation from '../components/drawings/types/annotation.js';
import type Target from '../components/drawings/types/target.js';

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
 * `'blank'`, `'mark'` or `'ghost'`; `drawingId` a string; `knobs` a plain
 * object (not an array) whose every value is a number, a boolean or a string; `feedback` null or an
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

function isTarget(value: unknown): value is Target {
	if (!isBag(value)) return false;
	if (value.kind === 'at') return isPath(value.path);
	return (
		value.kind === 'before' &&
		isPath(value.parent) &&
		Number.isInteger(value.index) &&
		Number(value.index) >= 0
	);
}

function isAnnotation(value: unknown): value is Annotation {
	if (!isBag(value) || !isTarget(value.target)) return false;
	if (value.as === 'blank') return value.target.kind === 'at';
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

function isWholeState(value: Bag): value is Bag & HarnessState {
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
	const {
		source,
		pick,
		synthetic,
		shape,
		mode,
		drawingId,
		needs,
		handed,
		knobs,
		feedback,
		expandAbbreviations,
		weightMetric,
	} = value;
	const known = BENCH_DRAWINGS.some((drawing) => drawing.id === drawingId);
	return {
		source,
		pick,
		synthetic,
		shape,
		mode,
		drawingId: known ? drawingId : 'tree',
		needs: {
			shapes: needs.shapes,
			sourceShown: needs.sourceShown,
			shapeOnlySkeleton: needs.shapeOnlySkeleton,
			channels: needs.channels,
		},
		handed: {
			hovered: handed.hovered,
			selected: handed.selected,
			focus: handed.focus,
			annotations: handed.annotations.map((item) => pickAnnotation(item)),
		},
		knobs,
		feedback:
			feedback === null
				? null
				: {
						tone: feedback.tone,
						message: feedback.message,
						detail: feedback.detail,
					},
		expandAbbreviations,
		weightMetric,
	};
}

function pickAnnotation(annotation: Annotation): Annotation {
	const { as, target } = annotation;
	if (as === 'blank') {
		return { as, target: { kind: 'at', path: target.path } };
	}
	return { as, target: pickTarget(target) };
}

function pickTarget(target: Target): Target {
	return target.kind === 'at'
		? { kind: 'at', path: target.path }
		: { kind: 'before', parent: target.parent, index: target.index };
}
