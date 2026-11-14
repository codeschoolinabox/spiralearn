import { describe, expect, it } from 'vitest';

import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import type Drawing from '../../types/drawing.js';
import offerDrawings from '../offer-drawings.js';
import type LensNeeds from '../types/lens-needs.js';

const NOTHING = (): null => null;

// A drawing that can do everything, each test changing only what it needs.
function drawing(id: string, draws: Partial<DrawingCapabilities>): Drawing {
	return {
		id,
		label: id,
		blurb: `${id}, a test drawing.`,
		draws: {
			shapes: ['elements', 'cons'],
			needsSource: false,
			skeletonIsShapeOnly: true,
			blankWidthIsNeutral: true,
			honoursFocus: 'root',
			channels: ['blank', 'mark', 'ghost'],
			...draws,
		},
		render: NOTHING,
		legend: NOTHING,
	};
}

// A lens that needs nothing a drawing could lack.
const MODEST: LensNeeds = {
	shapes: ['elements', 'cons'],
	sourceShown: true,
	shapeOnlySkeleton: false,
	channels: [],
};

const TREE = drawing('tree', {});
const ARCS = drawing('arcs', {
	shapes: ['elements'],
	needsSource: true,
	channels: ['blank', 'mark'],
});
const ICICLE = drawing('icicle', { skeletonIsShapeOnly: false });
const PAIRS = drawing('pairs', { shapes: ['cons'] });

function ids(offers: ReturnType<typeof offerDrawings>): string[] {
	return offers.map((offer) => offer.drawing.id);
}

describe.skip('offerDrawings', () => {
	describe('zero', () => {
		it('no drawings, no offers', () => {
			expect(offerDrawings([], 'elements', MODEST, true)).toEqual([]);
		});
	});

	describe('one', () => {
		it('a drawing that can draw the shape is offered enabled', () => {
			expect(offerDrawings([TREE], 'elements', MODEST, true)).toEqual([
				{ drawing: TREE, enabled: true },
			]);
		});

		it('the offer holds the caller’s drawing itself, not a copy', () => {
			expect(offerDrawings([TREE], 'elements', MODEST, true)[0]?.drawing).toBe(
				TREE,
			);
		});
	});

	describe('many', () => {
		it('the offers keep the order of the drawings', () => {
			expect(
				ids(offerDrawings([PAIRS, ICICLE, TREE], 'elements', MODEST, true)),
			).toEqual(['pairs', 'icicle', 'tree']);
		});

		it('under cons, an elements-only drawing is offered disabled, in place', () => {
			expect(offerDrawings([TREE, ARCS], 'cons', MODEST, true)).toEqual([
				{ drawing: TREE, enabled: true },
				{ drawing: ARCS, enabled: false },
			]);
		});

		it('under elements, a cons-only drawing is offered disabled', () => {
			expect(offerDrawings([PAIRS], 'elements', MODEST, true)).toEqual([
				{ drawing: PAIRS, enabled: false },
			]);
		});
	});

	describe('boundary — what leaves a drawing out', () => {
		it('a drawing on the source is left out where the lens hides the source', () => {
			const needs: LensNeeds = { ...MODEST, sourceShown: false };
			expect(ids(offerDrawings([TREE, ARCS], 'elements', needs, true))).toEqual(
				['tree'],
			);
		});

		it('a drawing on the source is left out where the tree has none', () => {
			expect(
				ids(offerDrawings([TREE, ARCS], 'elements', MODEST, false)),
			).toEqual(['tree']);
		});

		it('a drawing on the source is offered where the lens shows a source the tree has', () => {
			expect(
				ids(offerDrawings([TREE, ARCS], 'elements', MODEST, true)),
			).toEqual(['tree', 'arcs']);
		});

		it('a skeleton that is not shape-only is left out for a lens that needs one', () => {
			const needs: LensNeeds = { ...MODEST, shapeOnlySkeleton: true };
			expect(
				ids(offerDrawings([TREE, ICICLE], 'elements', needs, true)),
			).toEqual(['tree']);
		});

		it('a skeleton that is not shape-only is offered to a lens that does not need one', () => {
			expect(
				ids(offerDrawings([TREE, ICICLE], 'elements', MODEST, true)),
			).toEqual(['tree', 'icicle']);
		});

		it('a drawing missing a channel the lens uses is left out', () => {
			const needs: LensNeeds = { ...MODEST, channels: ['ghost'] };
			expect(ids(offerDrawings([TREE, ARCS], 'elements', needs, true))).toEqual(
				['tree'],
			);
		});

		it('a drawing with every channel the lens uses is offered', () => {
			const needs: LensNeeds = { ...MODEST, channels: ['blank', 'mark'] };
			expect(ids(offerDrawings([TREE, ARCS], 'elements', needs, true))).toEqual(
				['tree', 'arcs'],
			);
		});

		it('a drawing of none of the lens’s shapes is left out, not disabled', () => {
			const needs: LensNeeds = { ...MODEST, shapes: ['elements'] };
			expect(ids(offerDrawings([TREE, PAIRS], 'cons', needs, true))).toEqual([
				'tree',
			]);
		});

		it('a lens that offers no shape is offered no drawing', () => {
			const needs: LensNeeds = { ...MODEST, shapes: [] };
			expect(offerDrawings([TREE, PAIRS], 'elements', needs, true)).toEqual([]);
		});

		it('the shape on screen need not be one the lens offers', () => {
			const needs: LensNeeds = { ...MODEST, shapes: ['elements'] };
			expect(offerDrawings([TREE, ARCS], 'cons', needs, true)).toEqual([
				{ drawing: TREE, enabled: true },
				{ drawing: ARCS, enabled: false },
			]);
		});
	});

	describe('exception — the result cannot be changed', () => {
		it('the array is frozen', () => {
			expect(
				Object.isFrozen(offerDrawings([TREE], 'elements', MODEST, true)),
			).toBe(true);
		});

		it('each offer is frozen', () => {
			expect(
				Object.isFrozen(offerDrawings([TREE], 'elements', MODEST, true)[0]),
			).toBe(true);
		});

		it('an empty result is frozen', () => {
			expect(Object.isFrozen(offerDrawings([], 'elements', MODEST, true))).toBe(
				true,
			);
		});

		it('the caller’s drawing is not frozen by the offer', () => {
			const fresh = drawing('fresh', {});
			offerDrawings([fresh], 'elements', MODEST, true);
			expect(Object.isFrozen(fresh)).toBe(false);
		});
	});
});
