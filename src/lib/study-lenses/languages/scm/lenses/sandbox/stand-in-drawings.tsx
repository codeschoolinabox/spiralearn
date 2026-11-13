import React, { type ReactElement } from 'react';

import type DrawingProperties from '../components/drawings/types/drawing-properties.js';
import type Drawing from '../components/drawings/types/drawing.js';

/**
 * Four labelled fake drawings, each differing from `tree`'s capabilities in
 * exactly one field, so the picker's rules can be watched before a second real
 * drawing exists.
 */
const STAND_IN_DRAWINGS: ReadonlyArray<Drawing> = [
	{
		id: 'stand-in-on-source',
		label: 'stand-in: on source',
		blurb:
			'Not a drawing — made on the source: the picker leaves it out where the source is hidden or absent.',
		draws: {
			shapes: ['elements', 'cons'],
			needsSource: true,
			skeletonIsShapeOnly: true,
			blankWidthIsNeutral: true,
			honoursFocus: 'root',
			channels: ['blank', 'mark', 'ghost'],
		},
		render: StandIn,
		legend: StandInLegend,
	},
	{
		id: 'stand-in-elements-only',
		label: 'stand-in: elements only',
		blurb:
			'Not a drawing — draws only the elements shape: the picker disables it under cons.',
		draws: {
			shapes: ['elements'],
			needsSource: false,
			skeletonIsShapeOnly: true,
			blankWidthIsNeutral: true,
			honoursFocus: 'root',
			channels: ['blank', 'mark', 'ghost'],
		},
		render: StandIn,
		legend: StandInLegend,
	},
	{
		id: 'stand-in-skeleton',
		label: 'stand-in: skeleton reads spans',
		blurb:
			'Not a drawing — its skeleton is not shape-only: the picker leaves it out where a lens needs one.',
		draws: {
			shapes: ['elements', 'cons'],
			needsSource: false,
			skeletonIsShapeOnly: false,
			blankWidthIsNeutral: true,
			honoursFocus: 'root',
			channels: ['blank', 'mark', 'ghost'],
		},
		render: StandIn,
		legend: StandInLegend,
	},
	{
		id: 'stand-in-no-ghost',
		label: 'stand-in: no ghost',
		blurb:
			'Not a drawing — draws no ghost: the picker leaves it out where a lens uses ghosts.',
		draws: {
			shapes: ['elements', 'cons'],
			needsSource: false,
			skeletonIsShapeOnly: true,
			blankWidthIsNeutral: true,
			honoursFocus: 'root',
			channels: ['blank', 'mark'],
		},
		render: StandIn,
		legend: StandInLegend,
	},
];

export default STAND_IN_DRAWINGS;

/**
 * A stand-in's picture: what it was handed, printed, not drawn.
 *
 * @remarks
 * A `<pre>` holding, as indented JSON, the handed `shape`, `mode`, `source`
 * (null where none), the number of top-level forms in `tree`, `focus`,
 * `hovered`, `selected` and `annotations`. It reports no hover or selection.
 */
function StandIn(properties: DrawingProperties): ReactElement {
	const printed = {
		shape: properties.shape,
		mode: properties.mode,
		source: properties.source,
		forms: properties.tree.length,
		focus: properties.focus,
		hovered: properties.hovered,
		selected: properties.selected,
		annotations: properties.annotations,
	};
	return <pre>{JSON.stringify(printed, null, 2)}</pre>;
}

/**
 * A stand-in's legend: that it is a stand-in, and which rule it shows.
 *
 * @remarks
 * One paragraph, the same for all four (a legend is handed nothing):
 * `stand-in — not a real drawing; its label names the picker rule it shows.`
 */
function StandInLegend(): ReactElement {
	return (
		<p>
			stand-in — not a real drawing; its label names the picker rule it shows.
		</p>
	);
}
