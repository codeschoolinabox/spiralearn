import React, { useId } from 'react';
import type { ReactElement } from 'react';

import type Shape from '../../../../lib/shapes/types/shape.js';
import type Drawing from '../types/drawing.js';

import offerDrawings from './offer-drawings.js';
import type LensNeeds from './types/lens-needs.js';

type DrawingPickerProperties = {
	readonly drawings: ReadonlyArray<Drawing>;
	readonly needs: LensNeeds;
	readonly hasSource: boolean;
	readonly shape: Shape;
	readonly drawingId: string;
	readonly onShape: (shape: Shape) => void;
	readonly onDrawing: (id: string) => void;
};

/**
 * Pick the shape first, then one of the drawings offered for it.
 *
 * @remarks
 * The offers are `offerDrawings(drawings, shape, needs, hasSource)`; which
 * drawing is left out and which disabled is decided there, never here, and a
 * lens never filters this list itself (`./README.md` § The picker is two
 * levels, and the top one is the shape).
 *
 * Renders one `<div class="drawing-picker">` holding two rows, each a
 * `<div class="picker-row">`, in this order (`./ux/wireframes.md` § The
 * drawing picker — two levels, three states per entry):
 *
 * 1. **shape** — a `<span>` with the text `shape` naming (`aria-labelledby`) a
 *    `role="group"` of one `<button type="button">` per member of
 *    `needs.shapes`, in that order, its text the shape (`elements`, `cons`),
 *    `aria-pressed="true"` on the one equal to `shape` and `"false"` on the
 *    rest — none pressed where `shape` is not among them. A click calls
 *    `onShape(that shape)`, pressed or not.
 * 2. **drawing** — a `<span>` with the text `drawing` naming a `role="group"`
 *    of one `<button type="button">` per offer, in the offers' order, its text
 *    the drawing's `label`, `aria-pressed="true"` on the one whose
 *    `drawing.id` is `drawingId` and `"false"` on the rest, and `disabled`
 *    exactly when the offer is not `enabled`. A click on an enabled button
 *    calls `onDrawing(drawing.id)`, pressed or not; a disabled one reports
 *    nothing. The five states of the twin's table follow: selected = pressed;
 *    available = not pressed; disabled = `disabled`, greyed, in place; absent
 *    = no button; selected and disabled = pressed and `disabled` — the
 *    chosen drawing stays chosen and shown, never re-picked here. Saying so on
 *    the stage, in place of the picture, is the exercise's, not this view's.
 *
 * **Why the row is shorter.** Where at least one of `drawings` is drawn on the
 * source (`draws.needsSource`) and the source is not there to draw on, the
 * drawing row ends with a `<p class="picker-says">` the drawing group is
 * `aria-describedby`, saying why those drawings are not offered
 * (`../ux/wireframes.md` § Source hidden — the roster is shorter, and says so):
 *
 * - `needs.sourceShown` false: `this exercise hides the source, so the drawings
 *   made over the text are not offered`;
 * - else `hasSource` false: `this tree was not typed, so the drawings made
 *   over the text are not offered`.
 *
 * Otherwise there is no such paragraph and the group no `aria-describedby`.
 * The test is `offerDrawings`' first leave-out rule, read again here only to
 * say why; the two change together.
 * The other leave-out rules (a skeleton read from spans, a missing channel, no
 * shape in common) remove their drawings without a sentence. Every id is made
 * from React's `useId()`, so two pickers on one page never share one. The
 * shape and the chosen drawing are the lens's: a press is reported, never kept
 * here. Labels reach the page as text.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function DrawingPicker({
	drawings,
	needs,
	hasSource,
	shape,
	drawingId,
	onShape,
	onDrawing,
}: DrawingPickerProperties): ReactElement {
	const baseId = useId();
	const shapeLabelId = `${baseId}-shape`;
	const drawingLabelId = `${baseId}-drawing`;
	const saysId = `${baseId}-says`;
	const offers = offerDrawings(drawings, shape, needs, hasSource);
	const reason = whyShorter(drawings, needs, hasSource);

	return (
		<div className="drawing-picker">
			<div className="picker-row">
				<span id={shapeLabelId}>shape</span>
				<div role="group" aria-labelledby={shapeLabelId}>
					{needs.shapes.map((option) => (
						<button
							key={option}
							type="button"
							aria-pressed={option === shape}
							onClick={() => onShape(option)}
						>
							{option}
						</button>
					))}
				</div>
			</div>
			<div className="picker-row">
				<span id={drawingLabelId}>drawing</span>
				<div
					role="group"
					aria-labelledby={drawingLabelId}
					aria-describedby={reason === null ? undefined : saysId}
				>
					{offers.map((offer) => (
						<button
							key={offer.drawing.id}
							type="button"
							aria-pressed={offer.drawing.id === drawingId}
							disabled={!offer.enabled}
							onClick={() => onDrawing(offer.drawing.id)}
						>
							{offer.drawing.label}
						</button>
					))}
				</div>
				{reason === null ? null : (
					<p className="picker-says" id={saysId}>
						{reason}
					</p>
				)}
			</div>
		</div>
	);
}

function whyShorter(
	drawings: ReadonlyArray<Drawing>,
	needs: LensNeeds,
	hasSource: boolean,
): string | null {
	const losesSomeDrawing =
		drawings.some((drawing) => drawing.draws.needsSource) &&
		!(needs.sourceShown && hasSource);
	if (!losesSomeDrawing) {
		return null;
	}
	return needs.sourceShown
		? 'this tree was not typed, so the drawings made over the text are not offered'
		: 'this exercise hides the source, so the drawings made over the text are not offered';
}
