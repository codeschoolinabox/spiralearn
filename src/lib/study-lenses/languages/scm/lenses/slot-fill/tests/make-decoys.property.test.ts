import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import makeDecoys from '../make-decoys.js';

// Each program is a flat list of leaves drawn from a pool of table keys,
// repeats, markers and arbitrary strings; the slots are a subset picked by a
// mask, as `pickSlots` would leave them, in document order.
describe.skip('makeDecoys — properties', () => {
	it('no decoy is a text a slot wants', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.oneof(
							fc.constantFrom(
								'car',
								'cdr',
								'if',
								'define',
								'=',
								'equal?',
								'x',
								'x',
								"'",
								'.',
								'constructor',
								'`',
								',@',
								String.raw`"a\nb"`,
								'▁',
							),
							fc.string({ unit: 'binary', maxLength: 4 }),
						),
						lifted: fc.boolean(),
					}),
					{ maxLength: 20 },
				),
				fc.nat({ max: 40 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, count, series) => {
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					const decoys = makeDecoys(candidates, slots, count, series);
					const wanted = new Set<string>(slots.map((slot) => slot.text));
					expect(decoys.every((decoy) => !wanted.has(decoy))).toBe(true);
				},
			),
		);
	});

	it('no two decoys are alike', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.oneof(
							fc.constantFrom(
								'car',
								'cdr',
								'if',
								'define',
								'=',
								'equal?',
								'x',
								'x',
								"'",
								'.',
								'constructor',
							),
							fc.string({ unit: 'binary', maxLength: 4 }),
						),
						lifted: fc.boolean(),
					}),
					{ maxLength: 20 },
				),
				fc.nat({ max: 40 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, count, series) => {
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					const decoys = makeDecoys(candidates, slots, count, series);
					expect(new Set(decoys).size).toBe(decoys.length);
				},
			),
		);
	});

	it('never more decoys than asked for', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.oneof(
							fc.constantFrom('car', 'cdr', 'if', 'x', 'y', 'z'),
							fc.string({ unit: 'binary', maxLength: 3 }),
						),
						lifted: fc.boolean(),
					}),
					{ maxLength: 20 },
				),
				fc.nat({ max: 10 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, count, series) => {
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					expect(
						makeDecoys(candidates, slots, count, series).length,
					).toBeLessThanOrEqual(count);
				},
			),
		);
	});

	it('asked for enough, every unwanted unlifted text is a decoy', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.oneof(
							fc.constantFrom('car', 'cdr', 'if', 'x', 'x', "'", 'λ'),
							fc.string({ unit: 'binary', maxLength: 3 }),
						),
						lifted: fc.boolean(),
					}),
					{ minLength: 1, maxLength: 20 },
				),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, series) => {
					fc.pre(leaves.some((leaf) => leaf.lifted));
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					const wanted = new Set<string>(slots.map((slot) => slot.text));
					const decoys = makeDecoys(candidates, slots, 100, series);
					expect(
						candidates
							.filter((_candidate, index) => !leaves[index]?.lifted)
							.every(
								(candidate) =>
									wanted.has(candidate.text) || decoys.includes(candidate.text),
							),
					).toBe(true);
				},
			),
		);
	});

	it('every decoy from the program comes before every decoy from the table', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.constantFrom(
							'car',
							'cdr',
							'if',
							'define',
							'=',
							'equal?',
							'display',
							'x',
							'y',
							'1',
						),
						lifted: fc.boolean(),
					}),
					{ maxLength: 20 },
				),
				fc.nat({ max: 40 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, count, series) => {
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					const texts = new Set<string>(
						candidates.map((candidate) => candidate.text),
					);
					const fromProgram = makeDecoys(candidates, slots, count, series).map(
						(decoy) => Number(texts.has(decoy)),
					);
					expect(fromProgram).toEqual(fromProgram.toSorted((a, b) => b - a));
				},
			),
		);
	});

	it('the same candidates, slots, count and series → the same decoys', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						text: fc.oneof(
							fc.constantFrom('car', 'cdr', 'if', 'x'),
							fc.string({ unit: 'binary', maxLength: 3 }),
						),
						lifted: fc.boolean(),
					}),
					{ maxLength: 20 },
				),
				fc.nat({ max: 20 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(leaves, count, series) => {
					const candidates = leaves.map((leaf, index) => ({
						path: `$.${index}`,
						text: leaf.text,
					}));
					const slots = candidates.filter(
						(_candidate, index) => leaves[index]?.lifted,
					);
					expect(makeDecoys(candidates, slots, count, series)).toEqual(
						makeDecoys(candidates, slots, count, series),
					);
				},
			),
		);
	});
});
