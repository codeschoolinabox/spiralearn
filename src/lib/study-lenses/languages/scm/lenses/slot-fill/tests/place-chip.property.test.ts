import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import placeChip from '../place-chip.js';
import type Puzzle from '../types/puzzle.js';

// A board built by hand from arbitrary slot texts, with one chip per slot and
// a few decoys; moves name any chip or slot of it, or a string from the page
// that names neither.
describe('placeChip — properties', () => {
	it('the refused count grows by one exactly when a move is refused', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom(
							'x',
							'x',
							"'",
							'.',
							'car',
							'cdr',
							'constructor',
							'é',
							'e\u0301',
							'a\nb',
						),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						minLength: 1,
						maxLength: 8,
					},
				),
				fc.array(
					fc.oneof(
						fc.constantFrom('x', 'car', '▁', 'toString', 'É'),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						maxLength: 3,
					},
				),
				fc.subarray(['$.0', '$.1', '$.2']),
				fc.nat({ max: 5 }),
				fc.oneof(
					fc.nat({ max: 12 }).map((index) => `chip-${index}`),
					fc.constantFrom('constructor', ''),
				),
				fc.oneof(
					fc.nat({ max: 9 }).map((index) => `$.${index}`),
					fc.constantFrom('__proto__', ''),
				),
				(slotTexts, decoys, filledPaths, refused, chipId, slotPath) => {
					const puzzle: Puzzle = {
						tree: [...slotTexts],
						slots: slotTexts.map((text, index) => ({
							path: `$.${index}`,
							text,
						})),
						bank: [...slotTexts, ...decoys].map((text, index) => ({
							id: `chip-${index}`,
							text,
						})),
						candidateCount: slotTexts.length,
					};
					const progress = {
						filled: Object.fromEntries(
							filledPaths.map((path, index) => [path, `chip-${index + 20}`]),
						),
						refused,
					};
					const placement = placeChip(puzzle, progress, chipId, slotPath);
					expect(placement.progress.refused - refused).toBe(
						Number(placement.outcome === 'refused'),
					);
				},
			),
		);
	});

	it('filled gains one entry exactly when a move is placed, and loses none', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom(
							'x',
							'x',
							"'",
							'.',
							'car',
							'cdr',
							'constructor',
							'é',
							'e\u0301',
							'a\nb',
						),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						minLength: 1,
						maxLength: 8,
					},
				),
				fc.array(
					fc.oneof(
						fc.constantFrom('x', 'car', '▁', 'toString', 'É'),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						maxLength: 3,
					},
				),
				fc.subarray(['$.0', '$.1', '$.2']),
				fc.oneof(
					fc.nat({ max: 12 }).map((index) => `chip-${index}`),
					fc.constantFrom('constructor', ''),
				),
				fc.oneof(
					fc.nat({ max: 9 }).map((index) => `$.${index}`),
					fc.constantFrom('__proto__', ''),
				),
				(slotTexts, decoys, filledPaths, chipId, slotPath) => {
					const puzzle: Puzzle = {
						tree: [...slotTexts],
						slots: slotTexts.map((text, index) => ({
							path: `$.${index}`,
							text,
						})),
						bank: [...slotTexts, ...decoys].map((text, index) => ({
							id: `chip-${index}`,
							text,
						})),
						candidateCount: slotTexts.length,
					};
					const filled = Object.fromEntries(
						filledPaths.map((path, index) => [path, `chip-${index + 20}`]),
					);
					const placement = placeChip(
						puzzle,
						{ filled, refused: 0 },
						chipId,
						slotPath,
					);
					expect(
						Object.keys(filled).every((path) =>
							Object.hasOwn(placement.progress.filled, path),
						) &&
							Object.keys(placement.progress.filled).length -
								Object.keys(filled).length ===
								Number(placement.outcome === 'placed'),
					).toBe(true);
				},
			),
		);
	});

	it('a move with a real chip into an open slot is placed exactly when the texts are equal', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom(
							'x',
							'x',
							"'",
							'.',
							'car',
							'cdr',
							'constructor',
							'é',
							'e\u0301',
							'a\nb',
						),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						minLength: 1,
						maxLength: 8,
					},
				),
				fc.array(
					fc.oneof(
						fc.constantFrom('x', 'car', '▁', 'toString', 'É'),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						maxLength: 3,
					},
				),
				fc.nat(),
				fc.nat(),
				(slotTexts, decoys, slotPick, chipPick) => {
					const puzzle: Puzzle = {
						tree: [...slotTexts],
						slots: slotTexts.map((text, index) => ({
							path: `$.${index}`,
							text,
						})),
						bank: [...slotTexts, ...decoys].map((text, index) => ({
							id: `chip-${index}`,
							text,
						})),
						candidateCount: slotTexts.length,
					};
					const slot = puzzle.slots[slotPick % puzzle.slots.length];
					const chip = puzzle.bank[chipPick % puzzle.bank.length];
					expect(
						placeChip(puzzle, { filled: {}, refused: 0 }, chip.id, slot.path)
							.outcome === 'placed',
					).toBe(chip.text === slot.text);
				},
			),
		);
	});

	it('a move with a chip that already fills another slot, into an open slot, is ignored with reason chip-used', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom('x', 'x', "'", '.', 'car', 'constructor', 'é'),
						fc.string({ unit: 'binary', maxLength: 4 }),
					),
					{
						minLength: 2,
						maxLength: 8,
					},
				),
				fc.array(fc.constantFrom('x', 'car', '▁', 'toString'), {
					maxLength: 3,
				}),
				fc.nat(),
				fc.nat(),
				fc.nat(),
				(slotTexts, decoys, filledPick, openPick, chipPick) => {
					const puzzle: Puzzle = {
						tree: [...slotTexts],
						slots: slotTexts.map((text, index) => ({
							path: `$.${index}`,
							text,
						})),
						bank: [...slotTexts, ...decoys].map((text, index) => ({
							id: `chip-${index}`,
							text,
						})),
						candidateCount: slotTexts.length,
					};
					const filledIndex = filledPick % slotTexts.length;
					const openIndex =
						(filledIndex + 1 + (openPick % (slotTexts.length - 1))) %
						slotTexts.length;
					const chipId = `chip-${chipPick % puzzle.bank.length}`;
					const placement = placeChip(
						puzzle,
						{ filled: { [`$.${filledIndex}`]: chipId }, refused: 0 },
						chipId,
						`$.${openIndex}`,
					);
					expect(placement).toMatchObject({
						outcome: 'ignored',
						reason: 'chip-used',
					});
				},
			),
		);
	});

	it('the progress given is never the progress returned, and is never changed', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('x', "'", 'car'), {
					minLength: 1,
					maxLength: 5,
				}),
				fc.subarray(['$.0', '$.1', '$.2']),
				fc.oneof(
					fc.nat({ max: 7 }).map((index) => `chip-${index}`),
					fc.constantFrom('constructor'),
				),
				fc.oneof(
					fc.nat({ max: 6 }).map((index) => `$.${index}`),
					fc.constantFrom('__proto__'),
				),
				(slotTexts, filledPaths, chipId, slotPath) => {
					const puzzle: Puzzle = {
						tree: [...slotTexts],
						slots: slotTexts.map((text, index) => ({
							path: `$.${index}`,
							text,
						})),
						bank: slotTexts.map((text, index) => ({
							id: `chip-${index}`,
							text,
						})),
						candidateCount: slotTexts.length,
					};
					const entries = filledPaths.map((path, index): [string, string] => [
						path,
						`chip-${index + 20}`,
					]);
					const progress = { filled: Object.fromEntries(entries), refused: 1 };
					const returned = placeChip(
						puzzle,
						progress,
						chipId,
						slotPath,
					).progress;
					expect(
						returned !== progress &&
							progress.refused === 1 &&
							Object.keys(progress.filled).length === entries.length,
					).toBe(true);
				},
			),
		);
	});
});
