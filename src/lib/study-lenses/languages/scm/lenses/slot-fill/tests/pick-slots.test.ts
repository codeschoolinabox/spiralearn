import { describe, expect, it } from 'vitest';

import pickSlots from '../pick-slots.js';

describe.skip('pickSlots', () => {
	describe('how many', () => {
		it('fraction 0 → no slot', () => {
			expect(
				pickSlots(
					[
						{ path: '$.0', text: 'a' },
						{ path: '$.1', text: 'b' },
					],
					0,
					() => 0.5,
				),
			).toEqual([]);
		});

		it('no candidate → no slot', () => {
			expect(pickSlots([], 0.5, () => 0.5)).toEqual([]);
		});

		it('a tiny fraction above 0 → one slot', () => {
			expect(
				pickSlots(
					[
						{ path: '$.0', text: '1' },
						{ path: '$.1', text: '2' },
						{ path: '$.2', text: '3' },
					],
					1e-9,
					() => 0.5,
				),
			).toHaveLength(1);
		});

		it('fraction 1 → every candidate', () => {
			expect(
				pickSlots(
					[
						{ path: '$.0', text: '1' },
						{ path: '$.1', text: '2' },
						{ path: '$.2', text: '3' },
					],
					1,
					() => 0.5,
				),
			).toHaveLength(3);
		});

		it('half of six → three', () => {
			expect(
				pickSlots(
					Array.from({ length: 6 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.5,
					() => 0.5,
				),
			).toHaveLength(3);
		});

		it('half of five → three: a half rounds up, never to even', () => {
			expect(
				pickSlots(
					Array.from({ length: 5 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.5,
					() => 0.5,
				),
			).toHaveLength(3);
		});

		it('a quarter of six → two (1.5 rounds up)', () => {
			expect(
				pickSlots(
					Array.from({ length: 6 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.25,
					() => 0.5,
				),
			).toHaveLength(2);
		});

		it('a tenth of fourteen → one (1.4 rounds down)', () => {
			expect(
				pickSlots(
					Array.from({ length: 14 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.1,
					() => 0.5,
				),
			).toHaveLength(1);
		});

		it('0.29 of fifty → fifteen, though floating point makes it 14.499999999999998', () => {
			expect(
				pickSlots(
					Array.from({ length: 50 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.29,
					() => 0.5,
				),
			).toHaveLength(15);
		});

		it('0.58 of twenty-five → fifteen, though floating point makes it 14.499999999999998', () => {
			expect(
				pickSlots(
					Array.from({ length: 25 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.58,
					() => 0.5,
				),
			).toHaveLength(15);
		});

		it('0.125 of two hundred → twenty-five: the fraction is not read as a whole percent', () => {
			expect(
				pickSlots(
					Array.from({ length: 200 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.125,
					() => 0.5,
				),
			).toHaveLength(25);
		});

		it('0.6999999999 of five → three: 3.4999999995 is read to twelve digits, not nudged up', () => {
			expect(
				pickSlots(
					Array.from({ length: 5 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.699_999_999_9,
					() => 0.5,
				),
			).toHaveLength(3);
		});

		it('0.699999999999 of five → three: 3.499999999995 at twelve digits, not eleven', () => {
			expect(
				pickSlots(
					Array.from({ length: 5 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.699_999_999_999,
					() => 0.5,
				),
			).toHaveLength(3);
		});

		it('0.2899999999992 of fifty → fifteen: 14.49999999996 at twelve digits, not thirteen', () => {
			expect(
				pickSlots(
					Array.from({ length: 50 }, (_, index) => ({
						path: `$.${index}`,
						text: `t${index}`,
					})),
					0.289_999_999_999_2,
					() => 0.5,
				),
			).toHaveLength(15);
		});
	});

	describe('which', () => {
		it('draws 0.9, 0.1, 0.6, half of a b c d → b and c', () => {
			const draws = [0.9, 0.1, 0.6];
			expect(
				pickSlots(
					[
						{ path: '$.0', text: 'a' },
						{ path: '$.1', text: 'b' },
						{ path: '$.2', text: 'c' },
						{ path: '$.3', text: 'd' },
					],
					0.5,
					(index) => draws[index] ?? Number.NaN,
				),
			).toEqual([
				{ path: '$.1', text: 'b' },
				{ path: '$.2', text: 'c' },
			]);
		});

		it('draws 0.1, 0.5, 0.9, half of a b c d → c and d', () => {
			const draws = [0.1, 0.5, 0.9];
			expect(
				pickSlots(
					[
						{ path: '$.0', text: 'a' },
						{ path: '$.1', text: 'b' },
						{ path: '$.2', text: 'c' },
						{ path: '$.3', text: 'd' },
					],
					0.5,
					(index) => draws[index] ?? Number.NaN,
				),
			).toEqual([
				{ path: '$.2', text: 'c' },
				{ path: '$.3', text: 'd' },
			]);
		});

		it('draws 0.9, 0.1, 0.6, a quarter of a b c d → c, the first of the series’ order', () => {
			const draws = [0.9, 0.1, 0.6];
			expect(
				pickSlots(
					[
						{ path: '$.0', text: 'a' },
						{ path: '$.1', text: 'b' },
						{ path: '$.2', text: 'c' },
						{ path: '$.3', text: 'd' },
					],
					0.25,
					(index) => draws[index] ?? Number.NaN,
				),
			).toEqual([{ path: '$.2', text: 'c' }]);
		});

		it('fraction 0 → the series is not read', () => {
			const asked: number[] = [];
			pickSlots(
				[
					{ path: '$.0', text: 'a' },
					{ path: '$.1', text: 'b' },
				],
				0,
				(index) => {
					asked.push(index);
					return 0.5;
				},
			);
			expect(asked).toEqual([]);
		});

		it('one record given twice, a third of three → one slot: chosen by position, not by record', () => {
			const record = { path: '$.0', text: 'x' };
			expect(
				pickSlots([record, record, { path: '$.2', text: 's' }], 1 / 3, () => 0),
			).toHaveLength(1);
		});

		it('four candidates → the series is asked for draws 0, 1 and 2', () => {
			const asked: number[] = [];
			pickSlots(
				[
					{ path: '$.0', text: 'a' },
					{ path: '$.1', text: 'b' },
					{ path: '$.2', text: 'c' },
					{ path: '$.3', text: 'd' },
				],
				0.25,
				(index) => {
					asked.push(index);
					return 0.5;
				},
			);
			expect(asked).toEqual([0, 1, 2]);
		});
	});

	describe('what it returns', () => {
		it('eleven candidates, all lifted → the order given, $.0.10 last', () => {
			const candidates = Array.from({ length: 11 }, (_, index) => ({
				path: `$.0.${index}`,
				text: `t${index}`,
			}));
			expect(pickSlots(candidates, 1, () => 0)).toEqual(candidates);
		});

		it('a slot is the candidate record itself, not a copy', () => {
			const candidate = { path: '$.0', text: 'a' };
			expect(pickSlots([candidate], 1, () => 0.5)[0]).toBe(candidate);
		});

		it.each([
			['fraction 0', [{ path: '$.0', text: 'a' }], 0],
			['no candidate', [], 0.5],
		])('%s → the empty array is frozen too', (_label, candidates, fraction) => {
			expect(Object.isFrozen(pickSlots(candidates, fraction, () => 0.5))).toBe(
				true,
			);
		});

		it('the array is frozen', () => {
			expect(
				Object.isFrozen(pickSlots([{ path: '$.0', text: 'a' }], 1, () => 0.5)),
			).toBe(true);
		});

		it('the candidates given are unchanged', () => {
			const candidates = [
				{ path: '$.0', text: 'a' },
				{ path: '$.1', text: 'b' },
				{ path: '$.2', text: 'c' },
			];
			pickSlots(candidates, 0.5, () => 0);
			expect(candidates).toEqual([
				{ path: '$.0', text: 'a' },
				{ path: '$.1', text: 'b' },
				{ path: '$.2', text: 'c' },
			]);
		});
	});
});
