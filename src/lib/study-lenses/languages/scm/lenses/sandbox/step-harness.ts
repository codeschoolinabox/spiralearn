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
	_state: HarnessState,
	_event: HarnessEvent,
): HarnessState {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
