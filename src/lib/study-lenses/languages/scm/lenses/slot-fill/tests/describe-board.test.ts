import { describe, expect, it } from 'vitest';

import hasMachineVocabulary from '../../../../../orchestrate/has-machine-vocabulary.js';
import describeBoard from '../describe-board.js';
import EMPTY_PROGRESS from '../empty-progress.js';
import type Placement from '../types/placement.js';

const filledWith = (entries: Record<string, string>) =>
	Object.assign(Object.create(null) as Record<string, string>, entries);

describe('describeBoard', () => {
	describe('the task', () => {
		it('asks for the pieces back in one sentence', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'cdr' },
							{ id: 'chip-1', text: 'car' },
						],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 1 },
				).task,
			).toBe('Put each piece back where it belongs.');
		});

		it('says the same once solved', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'cdr' },
							{ id: 'chip-1', text: 'car' },
						],
						candidateCount: 2,
					},
					{ filled: filledWith({ '$.0.0': 'chip-1' }), refused: 0 },
					undefined,
					{ complete: true, decoysAsked: 1 },
				).task,
			).toBe('Put each piece back where it belongs.');
		});
	});

	describe('the status', () => {
		it('counts nothing at the start', () => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b']],
						slots: [
							{ path: '$.0.0', text: 'a' },
							{ path: '$.0.1', text: 'b' },
						],
						bank: [
							{ id: 'chip-0', text: 'b' },
							{ id: 'chip-1', text: 'a' },
						],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).status,
			).toBe('0 of 2 placed · 0 refused');
		});

		it('counts the filled slots and the refusals', () => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b', 'c']],
						slots: [
							{ path: '$.0.0', text: 'a' },
							{ path: '$.0.1', text: 'b' },
							{ path: '$.0.2', text: 'c' },
						],
						bank: [
							{ id: 'chip-0', text: 'c' },
							{ id: 'chip-1', text: 'a' },
							{ id: 'chip-2', text: 'b' },
						],
						candidateCount: 3,
					},
					{
						filled: filledWith({ '$.0.0': 'chip-1', '$.0.2': 'chip-0' }),
						refused: 4,
					},
					undefined,
					{ complete: true, decoysAsked: 0 },
				).status,
			).toBe('2 of 3 placed · 4 refused');
		});

		it('counts only the slots filled, not other entries', () => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b']],
						slots: [
							{ path: '$.0.0', text: 'a' },
							{ path: '$.0.1', text: 'b' },
						],
						bank: [
							{ id: 'chip-0', text: 'b' },
							{ id: 'chip-1', text: 'a' },
						],
						candidateCount: 2,
					},
					{
						filled: filledWith({ '$.0.0': 'chip-1', '$.9': 'chip-0' }),
						refused: 0,
					},
					undefined,
					{ complete: true, decoysAsked: 0 },
				).status,
			).toBe('1 of 2 placed · 0 refused');
		});
	});

	describe('the notes', () => {
		it('has none for a complete program with the decoys asked', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'cdr' },
							{ id: 'chip-1', text: 'car' },
						],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 1 },
				).notes,
			).toEqual([]);
		});

		it('says when part of the program could not be read', () => {
			expect(
				describeBoard(
					{
						tree: [['a']],
						slots: [{ path: '$.0.0', text: 'a' }],
						bank: [{ id: 'chip-0', text: 'a' }],
						candidateCount: 1,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: false, decoysAsked: 0 },
				).notes,
			).toEqual([
				'Part of this program could not be read — the board shows what could.',
			]);
		});

		it('says a program of empty brackets has nothing to put back', () => {
			expect(
				describeBoard(
					{ tree: [[[[]]]], slots: [], bank: [], candidateCount: 0 },
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).notes,
			).toEqual(['This program has nothing to put back.']);
		});

		it('says when nothing is hidden', () => {
			expect(
				describeBoard(
					{ tree: [['a', 'b']], slots: [], bank: [], candidateCount: 2 },
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).notes,
			).toEqual(['Nothing is hidden — move the slider to hide some pieces.']);
		});

		it('says when the program offers fewer wrong pieces than asked', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'cdr' },
							{ id: 'chip-1', text: 'car' },
						],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 8 },
				).notes,
			).toEqual([
				'This program offers only 1 of the 8 wrong pieces asked for.',
			]);
		});

		it('agrees with one wrong piece asked for', () => {
			expect(
				describeBoard(
					{
						tree: ['1'],
						slots: [{ path: '$.0', text: '1' }],
						bank: [{ id: 'chip-0', text: '1' }],
						candidateCount: 1,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 1 },
				).notes,
			).toEqual(['This program offers only 0 of the 1 wrong piece asked for.']);
		});

		it('says nothing of wrong pieces when nothing is hidden', () => {
			expect(
				describeBoard(
					{ tree: [['a', 'b']], slots: [], bank: [], candidateCount: 2 },
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 4 },
				).notes,
			).toEqual(['Nothing is hidden — move the slider to hide some pieces.']);
		});

		it('puts the unreadable program before the fewer wrong pieces', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [{ id: 'chip-0', text: 'car' }],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: false, decoysAsked: 2 },
				).notes,
			).toEqual([
				'Part of this program could not be read — the board shows what could.',
				'This program offers only 0 of the 2 wrong pieces asked for.',
			]);
		});

		it('puts the unreadable program before nothing to put back', () => {
			expect(
				describeBoard(
					{ tree: [], slots: [], bank: [], candidateCount: 0 },
					EMPTY_PROGRESS,
					undefined,
					{ complete: false, decoysAsked: 2 },
				).notes,
			).toEqual([
				'Part of this program could not be read — the board shows what could.',
				'This program has nothing to put back.',
			]);
		});
	});

	describe('how much is hidden', () => {
		it.each([
			[2, 6, '2 of 6 pieces hidden'],
			[1, 1, '1 of 1 piece hidden'],
			[0, 3, '0 of 3 pieces hidden'],
			[1, 3, '1 of 3 pieces hidden'],
			[0, 0, '0 of 0 pieces hidden'],
		])('%i of %i → %s', (slotCount, candidateCount, words) => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b', 'c', 'd', 'e', 'f']],
						slots: Array.from({ length: slotCount }, (_, index) => ({
							path: `$.0.${index}`,
							text: 'a',
						})),
						bank: Array.from({ length: slotCount }, (_, index) => ({
							id: `chip-${index}`,
							text: 'a',
						})),
						candidateCount,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).lifted,
			).toBe(words);
		});
	});

	describe('the feedback', () => {
		it('says nothing before the first move', () => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b']],
						slots: [{ path: '$.0.0', text: 'a' }],
						bank: [{ id: 'chip-0', text: 'a' }],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).feedback,
			).toBe(undefined);
		});

		it.each([
			['placed', { outcome: 'placed' }, '“define” goes there.'],
			[
				'refused',
				{ outcome: 'refused' },
				'“define” does not go there — it is still in the bank.',
			],
			[
				'not-a-slot',
				{ outcome: 'ignored', reason: 'not-a-slot' },
				'That is not a blank.',
			],
			[
				'not-a-chip',
				{ outcome: 'ignored', reason: 'not-a-chip' },
				'That piece is not in the bank.',
			],
			[
				'slot-filled',
				{ outcome: 'ignored', reason: 'slot-filled' },
				'That blank is already filled.',
			],
			[
				'chip-used',
				{ outcome: 'ignored', reason: 'chip-used' },
				'“define” is already placed.',
			],
		])('a move %s', (_label, outcome, words) => {
			const progress = {
				filled: filledWith({ '$.0.0': 'chip-1' }),
				refused: 1,
			};
			expect(
				describeBoard(
					{
						tree: [['define', 'x', 'y']],
						slots: [
							{ path: '$.0.0', text: 'define' },
							{ path: '$.0.2', text: 'y' },
						],
						bank: [
							{ id: 'chip-0', text: 'y' },
							{ id: 'chip-1', text: 'define' },
						],
						candidateCount: 3,
					},
					progress,
					{
						placement: { ...outcome, progress } as Placement,
						chip: { id: 'chip-1', text: 'define' },
					},
					{ complete: true, decoysAsked: 0 },
				).feedback,
			).toBe(words);
		});

		it('says solved, whatever the last move', () => {
			const progress = {
				filled: filledWith({ '$.0.0': 'chip-1', '$.0.1': 'chip-0' }),
				refused: 1,
			};
			expect(
				describeBoard(
					{
						tree: [['a', 'b']],
						slots: [
							{ path: '$.0.0', text: 'a' },
							{ path: '$.0.1', text: 'b' },
						],
						bank: [
							{ id: 'chip-0', text: 'b' },
							{ id: 'chip-1', text: 'a' },
						],
						candidateCount: 2,
					},
					progress,
					{
						placement: { outcome: 'placed', progress },
						chip: { id: 'chip-0', text: 'b' },
					},
					{ complete: true, decoysAsked: 0 },
				).feedback,
			).toBe('Solved — 2 pieces back in place, 1 refused along the way.');
		});

		it('agrees with one piece back in place', () => {
			expect(
				describeBoard(
					{
						tree: [['a', 'b']],
						slots: [{ path: '$.0.1', text: 'b' }],
						bank: [{ id: 'chip-0', text: 'b' }],
						candidateCount: 2,
					},
					{ filled: filledWith({ '$.0.1': 'chip-0' }), refused: 0 },
					undefined,
					{ complete: true, decoysAsked: 0 },
				).feedback,
			).toBe('Solved — 1 piece back in place, 0 refused along the way.');
		});

		it('never says solved for a board with nothing hidden', () => {
			expect(
				describeBoard(
					{ tree: [['a']], slots: [], bank: [], candidateCount: 1 },
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 0 },
				).feedback,
			).toBe(undefined);
		});
	});

	describe('the leftover pieces', () => {
		it('names none before the board is solved', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'cdr' },
							{ id: 'chip-1', text: 'car' },
						],
						candidateCount: 2,
					},
					EMPTY_PROGRESS,
					undefined,
					{ complete: true, decoysAsked: 1 },
				).leftover,
			).toEqual([]);
		});

		it('names the leftover pieces in bank order, unquoted, once solved', () => {
			expect(
				describeBoard(
					{
						tree: [['car', 'x']],
						slots: [{ path: '$.0.0', text: 'car' }],
						bank: [
							{ id: 'chip-0', text: 'when' },
							{ id: 'chip-1', text: 'car' },
							{ id: 'chip-2', text: 'cdr' },
						],
						candidateCount: 2,
					},
					{ filled: filledWith({ '$.0.0': 'chip-1' }), refused: 0 },
					undefined,
					{ complete: true, decoysAsked: 2 },
				).leftover,
			).toEqual(['when', 'cdr']);
		});
	});

	describe('every sentence a learner reads', () => {
		it.each([
			'Put each piece back where it belongs.',
			'0 of 2 placed · 0 refused',
			'Part of this program could not be read — the board shows what could.',
			'This program has nothing to put back.',
			'Nothing is hidden — move the slider to hide some pieces.',
			'This program offers only 1 of the 8 wrong pieces asked for.',
			'2 of 6 pieces hidden',
			'“x” goes there.',
			'“x” does not go there — it is still in the bank.',
			'That is not a blank.',
			'That piece is not in the bank.',
			'That blank is already filled.',
			'“x” is already placed.',
			'Solved — 2 pieces back in place, 1 refused along the way.',
		])('%s carries no package vocabulary', (sentence) => {
			expect(hasMachineVocabulary(sentence)).toBe(false);
		});

		it.each([
			'Put each piece back where it belongs.',
			'Part of this program could not be read — the board shows what could.',
			'This program has nothing to put back.',
			'Nothing is hidden — move the slider to hide some pieces.',
			'This program offers only 1 of the 8 wrong pieces asked for.',
			'That is not a blank.',
			'That piece is not in the bank.',
			'That blank is already filled.',
			'Solved — 2 pieces back in place, 1 refused along the way.',
		])('%s carries none of this module’s data words', (sentence) => {
			expect(
				/\b(?:slots?|chips?|decoys?|candidates?|puzzles?|progress|placements?)\b/i.test(
					sentence,
				),
			).toBe(false);
		});
	});

	describe('Interface', () => {
		it('is frozen, with frozen arrays', () => {
			const copy = describeBoard(
				{
					tree: [['car', 'x']],
					slots: [{ path: '$.0.0', text: 'car' }],
					bank: [
						{ id: 'chip-0', text: 'cdr' },
						{ id: 'chip-1', text: 'car' },
					],
					candidateCount: 2,
				},
				{ filled: filledWith({ '$.0.0': 'chip-1' }), refused: 0 },
				undefined,
				{ complete: false, decoysAsked: 4 },
			);
			expect(
				[copy, copy.notes, copy.leftover].every((part) =>
					Object.isFrozen(part),
				),
			).toBe(true);
		});

		it('leaves the puzzle it is given unchanged and unfrozen', () => {
			const bank = [
				{ id: 'chip-0', text: 'cdr' },
				{ id: 'chip-1', text: 'car' },
			];
			describeBoard(
				{
					tree: [['car', 'x']],
					slots: [{ path: '$.0.0', text: 'car' }],
					bank,
					candidateCount: 2,
				},
				{ filled: filledWith({ '$.0.0': 'chip-1' }), refused: 0 },
				undefined,
				{ complete: true, decoysAsked: 1 },
			);
			expect([Object.isFrozen(bank), bank.map((chip) => chip.text)]).toEqual([
				false,
				['cdr', 'car'],
			]);
		});
	});
});
