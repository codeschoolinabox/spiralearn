/**
 * The thread-side finishing pass: undescribe every resolve event's
 * snapshot legs (structural marks ride through untouched); the event
 * stream itself needs no finishing. The output is the FINAL emitted data —
 * the north-star's surface.
 *
 * Today's events carry no snapshot legs (the `data.scopes` codec lands
 * with the describe-depth increment), so the pass is the identity over
 * every member — the map below grows its undescribe arm with that
 * increment.
 *
 * @param events - The collector's recorded events.
 * @returns The finalized events.
 */
import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';

import type { FinalTraceEvent, TraceEvent } from './types.js';

export default function undescribeSteps(
	events: readonly TraceEvent[],
): readonly FinalTraceEvent[] {
	// WHY the cast: an event without a described snapshot leg IS its own
	// final form; the FinalTraceEvent distinction only bites once resolve
	// events carry `scopes`, and the undescribe arm lands with that codec.
	return freezeInPlace(events.map((event) => event as FinalTraceEvent));
}
