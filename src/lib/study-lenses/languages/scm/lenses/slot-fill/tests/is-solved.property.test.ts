import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import isSolved from '../is-solved.js';
import type Puzzle from '../types/puzzle.js';

describe.skip('isSolved — properties', () => {
	it('solved exactly when there is a slot and every slot’s path is filled', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.oneof(
							fc.constantFrom('x', 'x', "'", '.', 'car', 'λ'),
							fc.string({ unit: 'binary', maxLength: 4 }),
						),
						{ maxLength: 8 },
					)
					.chain((texts) =>
						fc.tuple(
							fc.constant(texts),
							fc.subarray(texts.map((_text, index) => `$.${index}`)),
						),
					),
				([texts, filledPaths]) => {
					const puzzle: Puzzle = {
						tree: [...texts],
						slots: texts.map((text, index) => ({ path: `$.${index}`, text })),
						bank: texts.map((text, index) => ({ id: `chip-${index}`, text })),
						candidateCount: texts.length,
					};
					const progress = {
						filled: Object.fromEntries(
							filledPaths.map((path, index) => [path, `chip-${index}`]),
						),
						refused: 0,
					};
					expect(isSolved(puzzle, progress)).toBe(
						texts.length > 0 && filledPaths.length === texts.length,
					);
				},
			),
		);
	});

	it('a puzzle with no slot is never solved, whatever the tree and refused count', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('x', "'", '.'), { maxLength: 6 }),
				fc.nat(),
				(leaves, refused) => {
					const puzzle: Puzzle = {
						tree: [...leaves],
						slots: [],
						bank: [],
						candidateCount: leaves.length,
					};
					expect(isSolved(puzzle, { filled: {}, refused })).toBe(false);
				},
			),
		);
	});
});
