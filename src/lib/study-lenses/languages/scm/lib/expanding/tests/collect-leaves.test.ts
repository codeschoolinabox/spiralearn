import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import type Piece from '../types/piece.js';

describe('collectLeaves', () => {
	describe('which texts', () => {
		it('no pieces → no names', () => {
			expect(Object.keys(collectLeaves([]))).toStrictEqual([]);
		});

		it('a copied () → no names', () => {
			expect(
				Object.keys(
					collectLeaves([
						{
							kind: 'copied',
							sexp: skim('()').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
					]),
				),
			).toStrictEqual([]);
		});

		it('a copied leaf x → x', () => {
			expect(
				Object.keys(
					collectLeaves([
						{ kind: 'copied', sexp: 'x', from: '$.0', flag: null },
					]),
				),
			).toStrictEqual(['x']);
		});

		it('a copied (let ((x 1)) (+ x y)) → every leaf at every depth, once each', () => {
			expect(
				new Set(
					Object.keys(
						collectLeaves([
							{
								kind: 'copied',
								sexp: skim('(let ((x 1)) (+ x y))').tree[0] ?? [],
								from: '$.0',
								flag: null,
							},
						]),
					),
				),
			).toStrictEqual(new Set(['+', '1', 'let', 'x', 'y']));
		});

		it('a minted leaf → its text', () => {
			expect(
				Object.keys(
					collectLeaves([
						{
							kind: 'minted',
							text: 'loop',
							origin: { from: '$.0', rule: 'do' },
						},
					]),
				),
			).toStrictEqual(['loop']);
		});

		it('a built branch → the leaves of its items, recursively', () => {
			expect(
				new Set(
					Object.keys(
						collectLeaves([
							{
								kind: 'built',
								items: [
									{
										kind: 'minted',
										text: 'if',
										origin: { from: '$.0', rule: 'when' },
									},
									{
										kind: 'built',
										items: [
											{
												kind: 'copied',
												sexp: ['g', 'z'],
												from: '$.0.2',
												flag: null,
											},
										],
										origin: { from: '$.0', rule: 'when' },
									},
								],
								origin: { from: '$.0', rule: 'when' },
							},
						]),
					),
				),
			).toStrictEqual(new Set(['g', 'if', 'z']));
		});

		it('a leaf piece and a branch piece with no leaf in common → both', () => {
			expect(
				new Set(
					Object.keys(
						collectLeaves([
							{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
							{ kind: 'copied', sexp: ['b'], from: '$.1', flag: null },
						]),
					),
				),
			).toStrictEqual(new Set(['a', 'b']));
		});

		it('several pieces → the union of their leaves', () => {
			expect(
				new Set(
					Object.keys(
						collectLeaves([
							{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
							{ kind: 'copied', sexp: ['b', 'a'], from: '$.1', flag: null },
						]),
					),
				),
			).toStrictEqual(new Set(['a', 'b']));
		});

		it.each([['1.5'], ['.'], ['"s"'], ['λ'], ['toString'], ['__proto__']])(
			'the leaf %s is an own key, verbatim',
			(text) => {
				expect(
					Object.hasOwn(
						collectLeaves([
							{ kind: 'copied', sexp: [text], from: '$.0', flag: null },
						]),
						text,
					),
				).toBe(true);
			},
		);

		it('each name maps to true', () => {
			expect(
				collectLeaves([{ kind: 'copied', sexp: 'x', from: '$.0', flag: null }])
					.x,
			).toBe(true);
		});
	});

	describe('the record', () => {
		it('has a null prototype', () => {
			expect(Object.getPrototypeOf(collectLeaves([]))).toBeNull();
		});

		it('has a null prototype when it holds names', () => {
			expect(
				Object.getPrototypeOf(
					collectLeaves([
						{ kind: 'copied', sexp: 'x', from: '$.0', flag: null },
					]),
				),
			).toBeNull();
		});

		it('toString is not a name when no leaf wrote it', () => {
			expect(
				collectLeaves([{ kind: 'copied', sexp: 'x', from: '$.0', flag: null }])[
					'toString' as string
				],
			).toBeUndefined();
		});

		it('is frozen', () => {
			expect(
				Object.isFrozen(
					collectLeaves([
						{ kind: 'copied', sexp: 'x', from: '$.0', flag: null },
					]),
				),
			).toBe(true);
		});
	});
});

describe.skip('collectLeaves — nothing handed in is frozen or mutated', () => {
	it('the array handed in is not frozen', () => {
		const pieces = [
			{ kind: 'copied' as const, sexp: ['f', ['g']], from: '$.0', flag: null },
		];

		collectLeaves(pieces);

		expect(Object.isFrozen(pieces)).toBe(false);
	});

	it('a piece handed in is not frozen', () => {
		const piece = {
			kind: 'copied' as const,
			sexp: ['f', ['g']],
			from: '$.0',
			flag: null,
		};

		collectLeaves([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});

	it("a piece's nested sexp branch is not frozen", () => {
		const inner = ['g'];

		collectLeaves([
			{ kind: 'copied', sexp: ['f', inner], from: '$.0', flag: null },
		]);

		expect(Object.isFrozen(inner)).toBe(false);
	});
});

describe.skip('collectLeaves — nothing handed in changes, at any depth', () => {
	it('pieces of every kind handed in deep-equal what they were', () => {
		const pieces: Piece[] = [
			{ kind: 'copied', sexp: ['f', ['g']], from: '$.0', flag: 'malformed' },
			{
				kind: 'built',
				items: [{ kind: 'copied', sexp: 'x', from: '$.1.0', flag: null }],
				origin: { from: '$.1', rule: 'let' },
			},
			{ kind: 'minted', text: '#t', origin: { from: '$.2', rule: 'and' } },
		];
		const before = structuredClone(pieces);

		collectLeaves(pieces);

		expect(pieces).toStrictEqual(before);
	});

	it("a copied piece's top sexp array is not frozen", () => {
		const sexp = ['f', ['g']];

		collectLeaves([{ kind: 'copied', sexp, from: '$.0', flag: null }]);

		expect(Object.isFrozen(sexp)).toBe(false);
	});

	it("a minted leaf's origin is not frozen", () => {
		const origin = { from: '$.0', rule: 'and' as const };

		collectLeaves([{ kind: 'minted', text: '#t', origin }]);

		expect(Object.isFrozen(origin)).toBe(false);
	});

	it("a built piece's items array is not frozen", () => {
		const items = [
			{ kind: 'copied' as const, sexp: 'x', from: '$.0.1', flag: null },
		];

		collectLeaves([
			{ kind: 'built', items, origin: { from: '$.0', rule: 'let' } },
		]);

		expect(Object.isFrozen(items)).toBe(false);
	});
});

describe.skip('collectLeaves — no piece of any kind handed in is frozen', () => {
	it('a built piece handed in is not frozen', () => {
		const piece = {
			kind: 'built' as const,
			items: [],
			origin: { from: '$.0', rule: 'let' as const },
		};

		collectLeaves([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});

	it("a built piece's origin is not frozen", () => {
		const origin = { from: '$.0', rule: 'let' as const };

		collectLeaves([{ kind: 'built', items: [], origin }]);

		expect(Object.isFrozen(origin)).toBe(false);
	});

	it('a minted piece handed in is not frozen', () => {
		const piece = {
			kind: 'minted' as const,
			text: '#t',
			origin: { from: '$.0', rule: 'and' as const },
		};

		collectLeaves([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});
});
