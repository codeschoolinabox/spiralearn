import cloneAndFreeze from '../../../../../utils/clone-and-freeze.js';
import type Annotation from '../components/drawings/types/annotation.js';

import INITIAL_HARNESS from './initial-harness.js';
import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

/**
 * The harness's next state after one event — the stand-in lens's reducer.
 *
 * @remarks
 * Pure: it never changes the state it is given and returns a new one. Per
 * event kind:
 *
 * - `program` — `source` and `pick` from the event; `handed` becomes empty
 *   (`hovered`, `selected` and `focus` null, no annotations), since a path
 *   names a node of one program; everything else kept.
 * - `synthetic`, `shape`, `mode`, `drawing`, `needs` — that one field set from
 *   the event (`drawing` sets `drawingId`); `handed` untouched, so switching
 *   the shape and back restores every mark.
 * - `hover`, `select`, `focus` — `handed.hovered`, `handed.selected` or
 *   `handed.focus` set to the event's path, which may be null.
 * - `annotate` — any annotation already there with the same target (same
 *   `kind` and `path`, or same `kind`, `parent` and `index`) removed, then the
 *   annotation appended to `handed.annotations`, so one target holds one
 *   annotation, the newest last.
 * - `clear` — `handed` becomes empty; nothing else changes.
 * - `knob` — `knobs[name]` set to the value, the other knobs kept.
 * - `feedback` — `feedback` set to the event's, which may be null.
 * - `display` — `expandAbbreviations` and `weightMetric` from the event.
 * - `reset` — the initial state, `INITIAL_HARNESS`.
 */
export default function stepHarness(
	state: HarnessState,
	event: HarnessEvent,
): HarnessState {
	return cloneAndFreeze(nextState(state, event));
}

const EMPTY_HANDED = {
	hovered: null,
	selected: null,
	focus: null,
	annotations: [],
} as const;

function nextState(state: HarnessState, event: HarnessEvent): HarnessState {
	if (event.kind === 'program') {
		return {
			...state,
			source: event.source,
			pick: event.pick,
			handed: EMPTY_HANDED,
		};
	}
	if (event.kind === 'synthetic') {
		return { ...state, synthetic: event.synthetic };
	}
	if (event.kind === 'shape') return { ...state, shape: event.shape };
	if (event.kind === 'mode') return { ...state, mode: event.mode };
	if (event.kind === 'drawing') return { ...state, drawingId: event.drawingId };
	if (event.kind === 'needs') return { ...state, needs: event.needs };
	if (event.kind === 'hover') {
		return { ...state, handed: { ...state.handed, hovered: event.path } };
	}
	if (event.kind === 'select') {
		return { ...state, handed: { ...state.handed, selected: event.path } };
	}
	if (event.kind === 'focus') {
		return { ...state, handed: { ...state.handed, focus: event.path } };
	}
	if (event.kind === 'annotate') {
		return {
			...state,
			handed: {
				...state.handed,
				annotations: [
					...state.handed.annotations.filter(
						(kept) => !isSameTarget(kept, event.annotation),
					),
					event.annotation,
				],
			},
		};
	}
	if (event.kind === 'clear') return { ...state, handed: EMPTY_HANDED };
	if (event.kind === 'knob') {
		return { ...state, knobs: { ...state.knobs, [event.name]: event.value } };
	}
	if (event.kind === 'feedback') return { ...state, feedback: event.feedback };
	if (event.kind === 'display') {
		return {
			...state,
			expandAbbreviations: event.expandAbbreviations,
			weightMetric: event.weightMetric,
		};
	}
	// Every other kind has returned, so the compiler proves `reset` is all that
	// is left: a new kind fails here. The kind, not the event — one arm's `kind`
	// is itself a union, which narrows only as the property.
	const last: 'reset' = event.kind;
	return last === 'reset' ? INITIAL_HARNESS : state;
}

function isSameTarget(a: Annotation, b: Annotation): boolean {
	if (a.target.kind === 'at' && b.target.kind === 'at') {
		return a.target.path === b.target.path;
	}
	if (a.target.kind === 'before' && b.target.kind === 'before') {
		return (
			a.target.parent === b.target.parent && a.target.index === b.target.index
		);
	}
	return false;
}
