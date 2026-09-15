/**
 * The Rail component — the lifecycle drawn as the machine's own conveyor: a
 * line carrying one station per phase in the machine's fixed order, the
 * barring edge drawn BETWEEN two stations rather than on either of them, each
 * station's tray opening beneath the line, and the caption beneath that.
 *
 * @remarks
 * Selector contract (data attributes; drawn copy is never an anchor):
 * `data-rail` on the line; `data-station="<phase>"` per station;
 * `data-station-standing="<standing>"` on each; `data-station-tray-control`
 * on an openable station's disclosure control; `data-station-tray` on an open
 * tray; `data-tray-entry="<lens>"` per tray entry; `data-station-reason` on a
 * bare station's visually-hidden reason; `data-station-occupant` on the
 * station whose lens the pane holds; `data-barring-edge` between the last
 * reachable station and the first waiting one; `data-caption` on the caption,
 * with `data-caption-cause` or `data-caption-count` on whichever arm it
 * holds. No heading elements — every
 * station name and tray label is inline text, and the structure a screen
 * reader traverses comes from named regions and groups.
 *
 * The caption is a SIBLING of the line rather than a descendant of it, and
 * that is a choice rather than something the suite forces: a descendant
 * satisfies `compareDocumentPosition`'s FOLLOWING bit too. It sits outside
 * `data-rail` so that the line's own drawn vocabulary is what the
 * no-machine-words rule reads, rather than the caption's copy coming along by
 * accident.
 *
 * Neither is wrapped in a root of this surface's own: the posture that
 * withdraws this surface dims it from the host's side, at the `data-maskable`
 * container it mounts into, so a root here would name nothing and carry
 * nothing.
 */

import React from 'react';

import type { RailProperties } from './types.js';

export default function Rail(_properties: RailProperties): React.JSX.Element {
	return <div data-rail />;
}
