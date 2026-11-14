import { describe, expect, it } from 'vitest';

import type Annotation from '../../types/annotation.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import listUnseenAnnotations from '../list-unseen-annotations.js';

function draws(channels: DrawingCapabilities['channels']): DrawingCapabilities {
	return {
		shapes: ['elements', 'cons'],
		needsSource: false,
		skeletonIsShapeOnly: true,
		blankWidthIsNeutral: true,
		honoursFocus: 'root',
		channels,
	};
}

const BLANK: Annotation = {
	as: 'blank',
	target: { kind: 'at', path: '$.0.1' },
};
const MARK: Annotation = { as: 'wrong', target: { kind: 'at', path: '$.0.2' } };
const GHOST: Annotation = {
	as: 'target',
	target: { kind: 'before', parent: '$.0', index: 1 },
};

describe.skip('listUnseenAnnotations', () => {
	describe('zero', () => {
		it('no annotations, no announcements', () => {
			expect(listUnseenAnnotations([], draws([]))).toEqual([]);
		});
	});

	describe('one', () => {
		it('a blank a drawing does not draw is announced', () => {
			expect(listUnseenAnnotations([BLANK], draws(['mark']))).toEqual([
				{
					carries: 'annotation',
					annotation: BLANK,
					reason: 'channel-not-drawn',
				},
			]);
		});

		it('a blank a drawing draws is not announced', () => {
			expect(listUnseenAnnotations([BLANK], draws(['blank']))).toEqual([]);
		});

		it('the announcement holds the caller’s annotation itself', () => {
			expect(
				listUnseenAnnotations([BLANK], draws([])).map(
					(announcement) =>
						'annotation' in announcement && announcement.annotation,
				)[0],
			).toBe(BLANK);
		});
	});

	describe('many', () => {
		it('each unseen annotation is announced, in the order given', () => {
			expect(
				listUnseenAnnotations([GHOST, BLANK, MARK], draws(['mark'])),
			).toEqual([
				expect.objectContaining({ annotation: GHOST }),
				expect.objectContaining({ annotation: BLANK }),
			]);
		});

		it('two annotations of one missing channel are two announcements', () => {
			const other: Annotation = {
				as: 'blank',
				target: { kind: 'at', path: '$.1' },
			};
			expect(listUnseenAnnotations([BLANK, other], draws([]))).toHaveLength(2);
		});
	});

	describe('boundary — the channel an annotation is drawn in', () => {
		it('a mark on an at target is a mark', () => {
			expect(
				listUnseenAnnotations([MARK], draws(['blank', 'ghost'])),
			).toHaveLength(1);
		});

		it('a mark on an at target is seen by a drawing that draws marks', () => {
			expect(listUnseenAnnotations([MARK], draws(['mark']))).toEqual([]);
		});

		it('a mark on a before target is a ghost, not a mark', () => {
			expect(
				listUnseenAnnotations([GHOST], draws(['blank', 'mark'])),
			).toHaveLength(1);
		});

		it('a ghost is seen by a drawing that draws ghosts and no marks', () => {
			expect(listUnseenAnnotations([GHOST], draws(['ghost']))).toEqual([]);
		});

		it('each of the four marks on an at target is a mark', () => {
			const marks: Annotation[] = (
				['target', 'right', 'wrong', 'dim'] as const
			).map((as) => ({ as, target: { kind: 'at', path: '$.0' } }));
			expect(listUnseenAnnotations(marks, draws(['mark']))).toEqual([]);
		});
	});

	describe('exception — the result cannot be changed', () => {
		it('the array is frozen', () => {
			expect(Object.isFrozen(listUnseenAnnotations([BLANK], draws([])))).toBe(
				true,
			);
		});

		it('each announcement is frozen', () => {
			expect(
				Object.isFrozen(listUnseenAnnotations([BLANK], draws([]))[0]),
			).toBe(true);
		});

		it('an empty result is frozen', () => {
			expect(Object.isFrozen(listUnseenAnnotations([], draws([])))).toBe(true);
		});

		it('the caller’s annotation is not frozen by the announcement', () => {
			const fresh: Annotation = {
				as: 'blank',
				target: { kind: 'at', path: '$.0' },
			};
			listUnseenAnnotations([fresh], draws([]));
			expect(Object.isFrozen(fresh)).toBe(false);
		});
	});
});
