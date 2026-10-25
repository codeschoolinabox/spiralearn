import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';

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
