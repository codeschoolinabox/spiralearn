import { describe, expect, it } from 'vitest';

import type PointingMove from '../types/pointing-move.js';
import type Pointing from '../types/pointing.js';
import updatePointing from '../update-pointing.js';

const NOTHING: Pointing = { hovered: null, selected: null, focus: null };

const pointing = (
	hovered: string | null,
	selected: string | null,
	focus: string | null,
): Pointing => ({ hovered, selected, focus });

const move = (
	kind: PointingMove['kind'],
	path: string | null,
): PointingMove => ({
	kind,
	path,
});

describe.skip('updatePointing', () => {
	describe('Zero — nothing pointed at, nothing moved to', () => {
		it.each(['hover', 'select', 'focus'] as const)(
			'a %s on nothing keeps nothing',
			(kind) => {
				expect(updatePointing(NOTHING, move(kind, null))).toEqual(NOTHING);
			},
		);
	});

	describe('One — a hover', () => {
		it('sets the hover and nothing else', () => {
			expect(updatePointing(NOTHING, move('hover', '$.0.2'))).toEqual(
				pointing('$.0.2', null, null),
			);
		});

		it('replaces the hover and keeps the selection and focus', () => {
			expect(
				updatePointing(
					pointing('$.0.1', '$.0', '$.0'),
					move('hover', '$.0.2.1'),
				),
			).toEqual(pointing('$.0.2.1', '$.0', '$.0'));
		});

		it('a hover onto nothing clears only the hover', () => {
			expect(
				updatePointing(pointing('$.0.1', '$.0', '$.0'), move('hover', null)),
			).toEqual(pointing(null, '$.0', '$.0'));
		});

		it('a hover onto the selected part does not come out', () => {
			expect(
				updatePointing(
					pointing(null, '$.0.2', '$.0.2'),
					move('hover', '$.0.2'),
				),
			).toEqual(pointing('$.0.2', '$.0.2', '$.0.2'));
		});
	});

	describe('One — going in', () => {
		it('a click on a part makes it the selection and the focus', () => {
			expect(updatePointing(NOTHING, move('select', '$.0.2'))).toEqual(
				pointing(null, '$.0.2', '$.0.2'),
			);
		});

		it('keeps the hover while going in', () => {
			expect(
				updatePointing(pointing('$.0.2', null, null), move('select', '$.0.2')),
			).toEqual(pointing('$.0.2', '$.0.2', '$.0.2'));
		});
	});

	describe('Many — going in again, coming out', () => {
		it('a click on another part goes in there', () => {
			expect(
				updatePointing(
					pointing(null, '$.0.2', '$.0.2'),
					move('select', '$.0.2.1'),
				),
			).toEqual(pointing(null, '$.0.2.1', '$.0.2.1'));
		});

		it('a second click on the selected part comes all the way out', () => {
			expect(
				updatePointing(
					pointing('$.0.2.1', '$.0.2.1', '$.0.2.1'),
					move('select', '$.0.2.1'),
				),
			).toEqual(pointing('$.0.2.1', null, null));
		});

		it('a click on nothing comes all the way out', () => {
			expect(
				updatePointing(pointing('$.1', '$.0.2', '$.0.2'), move('select', null)),
			).toEqual(pointing('$.1', null, null));
		});

		it('a click on the focus when the selection differs goes in, not out', () => {
			expect(
				updatePointing(
					pointing(null, '$.0.2.1', '$.0.2'),
					move('select', '$.0.2'),
				),
			).toEqual(pointing(null, '$.0.2', '$.0.2'));
		});
	});

	describe('Many — climbing out by the trail', () => {
		it('a trail step moves the focus and the selection there', () => {
			expect(
				updatePointing(
					pointing('$.0.2.1', '$.0.2.1', '$.0.2.1'),
					move('focus', '$.0'),
				),
			).toEqual(pointing('$.0.2.1', '$.0', '$.0'));
		});

		it('the root crumb sets both to nothing', () => {
			expect(
				updatePointing(pointing(null, '$.0.2', '$.0.2'), move('focus', null)),
			).toEqual(pointing(null, null, null));
		});

		it('a trail step onto the focus it already has stays there', () => {
			expect(
				updatePointing(
					pointing(null, '$.0.2', '$.0.2'),
					move('focus', '$.0.2'),
				),
			).toEqual(pointing(null, '$.0.2', '$.0.2'));
		});
	});

	describe('Interface — the record returned', () => {
		it('is a new frozen object with exactly the three keys', () => {
			const before = pointing('$.0', null, null);
			const after = updatePointing(before, move('hover', '$.0'));
			expect(after).not.toBe(before);
			expect(Object.isFrozen(after)).toBe(true);
			expect(Object.keys(after).toSorted((a, b) => a.localeCompare(b))).toEqual(
				['focus', 'hovered', 'selected'],
			);
		});

		it('leaves the pointing passed in as it was, unfrozen', () => {
			const before = { hovered: '$.0', selected: '$.1', focus: '$.1' };
			updatePointing(before, move('select', '$.1'));
			expect(before).toStrictEqual({
				hovered: '$.0',
				selected: '$.1',
				focus: '$.1',
			});
			expect(Object.isFrozen(before)).toBe(false);
		});
	});
});
