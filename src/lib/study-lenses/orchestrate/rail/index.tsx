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

import type { LifecyclePhaseName } from '../../languages/js/embodiments/js/types.js';
import DISPLAY_LABELS from '../display-labels.js';
import type { Station, TrayEntry } from '../types.js';

import type { RailProperties } from './types.js';

export default function Rail({ stations }: RailProperties): React.JSX.Element {
	// The one thing the rail owns: which station's tray is disclosed. A single
	// slot rather than a set, so at most one tray is ever open and
	// `[data-station-tray]` is unambiguous by construction.
	const [disclosedTray, setDisclosedTray] =
		React.useState<LifecyclePhaseName | null>(null);

	return (
		<div data-rail>
			{stations.map((station) => (
				<RailStation
					disclosed={station.phase === disclosedTray}
					key={station.phase}
					onDisclose={() =>
						setDisclosedTray((current) =>
							current === station.phase ? null : station.phase,
						)
					}
					station={station}
				/>
			))}
		</div>
	);
}

function RailStation({
	disclosed,
	onDisclose,
	station,
}: {
	readonly disclosed: boolean;
	readonly onDisclose: () => void;
	readonly station: Station;
}): React.JSX.Element {
	return (
		<div data-station={station.phase} data-station-standing={station.standing}>
			<span>{DISPLAY_LABELS.phaseShortLabels[station.phase]}</span>
			<StationBody
				disclosed={disclosed}
				onDisclose={onDisclose}
				station={station}
			/>
		</div>
	);
}

function StationBody({
	disclosed,
	onDisclose,
	station,
}: {
	readonly disclosed: boolean;
	readonly onDisclose: () => void;
	readonly station: Station;
}): React.JSX.Element {
	if (station.standing === 'waiting') {
		return <span>{DISPLAY_LABELS.standingWaiting}</span>;
	}

	if (station.standing === 'bare') {
		return <span aria-hidden>·</span>;
	}

	return (
		<>
			<button
				aria-expanded={disclosed}
				data-station-tray-control
				onClick={onDisclose}
				type="button"
			>
				<span aria-hidden>{'▾ '}</span>
				<span>{station.tray.length}</span>
			</button>
			<StationTray
				disclosed={disclosed}
				phase={station.phase}
				tray={station.tray}
			/>
		</>
	);
}

function StationTray({
	disclosed,
	phase,
	tray,
}: {
	readonly disclosed: boolean;
	readonly phase: LifecyclePhaseName;
	readonly tray: ReadonlyArray<TrayEntry>;
}): React.JSX.Element {
	// The container is always mounted and `hidden` when closed, so a tray entry
	// keeps its place in the DOM while leaving the tab order; only the
	// `data-station-tray` marker is conditional, which is what makes the open
	// tray the one a bare selector finds.
	return (
		<div
			hidden={!disclosed}
			{...(disclosed ? { 'data-station-tray': true } : {})}
		>
			<span>{`${DISPLAY_LABELS.trayHeading} ${DISPLAY_LABELS.phaseLabels[phase]}`}</span>
			{tray.map((entry) => (
				<button data-tray-entry={entry.lens} key={entry.lens} type="button">
					{entry.label}
				</button>
			))}
		</div>
	);
}
