import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type AnnotationChannel from '../../types/annotation-channel.js';
import type Annotation from '../../types/annotation.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import listUnseenAnnotations from '../list-unseen-annotations.js';

const CHANNELS: ReadonlyArray<AnnotationChannel> = ['blank', 'mark', 'ghost'];

function annotations(): fc.Arbitrary<Annotation[]> {
	const at = fc.record({
		kind: fc.constant('at' as const),
		path: fc.constantFrom('$.0', '$.0.1', '$.1'),
	});
	return fc.array(
		fc.oneof(
			fc.record({ as: fc.constant('blank' as const), target: at }),
			fc.record({
				as: fc.constantFrom(
					'target' as const,
					'right' as const,
					'wrong' as const,
					'dim' as const,
				),
				target: fc.oneof(
					at,
					fc.record({
						kind: fc.constant('before' as const),
						parent: fc.constantFrom('$.0', '$.0.1'),
						index: fc.nat({ max: 3 }),
					}),
				),
			}),
		),
		{ maxLength: 10 },
	);
}

function draws(): fc.Arbitrary<DrawingCapabilities> {
	return fc.subarray([...CHANNELS]).map((channels) => ({
		shapes: ['elements', 'cons'],
		needsSource: false,
		skeletonIsShapeOnly: true,
		blankWidthIsNeutral: true,
		honoursFocus: 'root',
		channels,
	}));
}

describe.skip('listUnseenAnnotations', () => {
	it('every announcement is channel-not-drawn', () => {
		fc.assert(
			fc.property(annotations(), draws(), (all, capabilities) => {
				const other = listUnseenAnnotations(all, capabilities).filter(
					(announcement) => announcement.reason !== 'channel-not-drawn',
				);
				expect(other).toEqual([]);
			}),
		);
	});

	it('a drawing that draws every channel announces nothing', () => {
		fc.assert(
			fc.property(annotations(), draws(), (all, capabilities) => {
				const everything = { ...capabilities, channels: CHANNELS };
				expect(listUnseenAnnotations(all, everything)).toEqual([]);
			}),
		);
	});

	it('a drawing that draws no channel announces every annotation, in order', () => {
		fc.assert(
			fc.property(annotations(), draws(), (all, capabilities) => {
				const none = { ...capabilities, channels: [] };
				expect(listUnseenAnnotations(all, none)).toEqual(
					all.map((annotation) => ({
						carries: 'annotation',
						annotation,
						reason: 'channel-not-drawn',
					})),
				);
			}),
		);
	});

	it('the announced are never more than the annotations handed', () => {
		fc.assert(
			fc.property(annotations(), draws(), (all, capabilities) => {
				expect(
					listUnseenAnnotations(all, capabilities).length,
				).toBeLessThanOrEqual(all.length);
			}),
		);
	});
});
