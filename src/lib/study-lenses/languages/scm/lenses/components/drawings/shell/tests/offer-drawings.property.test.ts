import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type Shape from '../../../../../lib/shapes/types/shape.js';
import type AnnotationChannel from '../../types/annotation-channel.js';
import type Drawing from '../../types/drawing.js';
import offerDrawings from '../offer-drawings.js';
import type LensNeeds from '../types/lens-needs.js';

const NOTHING = (): null => null;
const SHAPES: ReadonlyArray<Shape> = ['elements', 'cons'];
const CHANNELS: ReadonlyArray<AnnotationChannel> = ['blank', 'mark', 'ghost'];

function shape(): fc.Arbitrary<Shape> {
	return fc.constantFrom(...SHAPES);
}

function drawings(): fc.Arbitrary<Drawing[]> {
	return fc
		.array(
			fc.record({
				shapes: fc.subarray([...SHAPES]),
				needsSource: fc.boolean(),
				skeletonIsShapeOnly: fc.boolean(),
				blankWidthIsNeutral: fc.boolean(),
				honoursFocus: fc.constantFrom('root' as const, 'emphasis' as const),
				channels: fc.subarray([...CHANNELS]),
			}),
			{ maxLength: 8 },
		)
		.map((all) =>
			all.map((draws, index) => ({
				id: `d${index}`,
				label: `d${index}`,
				blurb: 'A test drawing.',
				draws,
				render: NOTHING,
				legend: NOTHING,
			})),
		);
}

function needs(): fc.Arbitrary<LensNeeds> {
	return fc.record({
		shapes: fc.subarray([...SHAPES], { minLength: 1 }),
		sourceShown: fc.boolean(),
		shapeOnlySkeleton: fc.boolean(),
		channels: fc.subarray([...CHANNELS]),
	});
}

describe.skip('offerDrawings', () => {
	it('which drawings are offered never depends on the shape on screen', () => {
		fc.assert(
			fc.property(drawings(), needs(), fc.boolean(), (all, lens, hasSource) => {
				const ids = (on: Shape): string[] =>
					offerDrawings(all, on, lens, hasSource).map(
						(offer) => offer.drawing.id,
					);
				expect(ids('elements')).toEqual(ids('cons'));
			}),
		);
	});

	it('an offer is enabled exactly when its drawing draws the shape', () => {
		fc.assert(
			fc.property(
				drawings(),
				shape(),
				needs(),
				fc.boolean(),
				(all, on, lens, hasSource) => {
					const wrong = offerDrawings(all, on, lens, hasSource).filter(
						(offer) =>
							offer.enabled !== offer.drawing.draws.shapes.includes(on),
					);
					expect(wrong).toEqual([]);
				},
			),
		);
	});

	it('the offers are a subsequence of the drawings, in their order', () => {
		fc.assert(
			fc.property(
				drawings(),
				shape(),
				needs(),
				fc.boolean(),
				(all, on, lens, hasSource) => {
					const offered = offerDrawings(all, on, lens, hasSource).map(
						(offer) => offer.drawing,
					);
					expect(all.filter((entry) => offered.includes(entry))).toEqual(
						offered,
					);
				},
			),
		);
	});

	it('every offered drawing carries each channel the lens uses', () => {
		fc.assert(
			fc.property(
				drawings(),
				shape(),
				needs(),
				fc.boolean(),
				(all, on, lens, hasSource) => {
					const lacking = offerDrawings(all, on, lens, hasSource).filter(
						(offer) =>
							!lens.channels.every((channel) =>
								offer.drawing.draws.channels.includes(channel),
							),
					);
					expect(lacking).toEqual([]);
				},
			),
		);
	});

	it('no drawing on the source is offered where the source is hidden or absent', () => {
		fc.assert(
			fc.property(
				drawings(),
				shape(),
				needs(),
				fc.boolean(),
				(all, on, lens, hasSource) => {
					fc.pre(!lens.sourceShown || !hasSource);
					const onSource = offerDrawings(all, on, lens, hasSource).filter(
						(offer) => offer.drawing.draws.needsSource,
					);
					expect(onSource).toEqual([]);
				},
			),
		);
	});
});
