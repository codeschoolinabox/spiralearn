import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import itemsOf from '../items-of.js';
import type CopiedPiece from '../types/copied-piece.js';

describe.skip('itemsOf', () => {
	describe('leaves', () => {
		it('a copied leaf → null', () => {
			expect(
				itemsOf({ kind: 'copied', sexp: 'x', from: '$.0', flag: null }),
			).toBeNull();
		});

		it('a minted leaf → null', () => {
			expect(
				itemsOf({
					kind: 'minted',
					text: 'lambda',
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBeNull();
		});
	});

	describe('copied branches', () => {
		it('() → no items', () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: skim('()').tree[0],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([]);
		});

		it('(f) → one copied leaf at $.0.0', () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: skim('(f)').tree[0],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([
				{ kind: 'copied', sexp: 'f', from: '$.0.0', flag: null },
			]);
		});

		it('(f a (g b)) → three items at $.0.0, $.0.1, $.0.2', () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: skim('(f a (g b))').tree[0],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([
				{ kind: 'copied', sexp: 'f', from: '$.0.0', flag: null },
				{ kind: 'copied', sexp: 'a', from: '$.0.1', flag: null },
				{ kind: 'copied', sexp: ['g', 'b'], from: '$.0.2', flag: null },
			]);
		});

		it('a parent at $.3.1 → children at $.3.1.0 and $.3.1.1', () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: skim('(a b)').tree[0],
					from: '$.3.1',
					flag: null,
				}),
			).toStrictEqual([
				{ kind: 'copied', sexp: 'a', from: '$.3.1.0', flag: null },
				{ kind: 'copied', sexp: 'b', from: '$.3.1.1', flag: null },
			]);
		});

		it('a branch element is held by reference, not cloned', () => {
			const sexp = skim('(f (g b))').tree[0] ?? [];

			expect(
				(
					itemsOf({
						kind: 'copied',
						sexp,
						from: '$.0',
						flag: null,
					}) as readonly CopiedPiece[]
				)[1]?.sexp,
			).toBe((sexp as readonly unknown[])[1]);
		});

		it("a flagged parent's children carry flag: null", () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: skim('(let x)').tree[0],
					from: '$.0',
					flag: 'malformed',
				}),
			).toStrictEqual([
				{ kind: 'copied', sexp: 'let', from: '$.0.0', flag: null },
				{ kind: 'copied', sexp: 'x', from: '$.0.1', flag: null },
			]);
		});

		it('leaves stay verbatim: quote, dot, escaped string, non-ASCII', () => {
			expect(
				itemsOf({
					kind: 'copied',
					sexp: ['#t', '.', String.raw`"a\"b"`, 'λ'],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([
				{ kind: 'copied', sexp: '#t', from: '$.0.0', flag: null },
				{ kind: 'copied', sexp: '.', from: '$.0.1', flag: null },
				{ kind: 'copied', sexp: String.raw`"a\"b"`, from: '$.0.2', flag: null },
				{ kind: 'copied', sexp: 'λ', from: '$.0.3', flag: null },
			]);
		});
	});

	describe('built branches', () => {
		it('a built piece → its own items array, the same reference', () => {
			const items = [
				{
					kind: 'minted' as const,
					text: 'if',
					origin: { from: '$.0', rule: 'when' as const },
				},
			];

			expect(
				itemsOf({
					kind: 'built',
					items,
					origin: { from: '$.0', rule: 'when' },
				}),
			).toBe(items);
		});
	});

	describe('freezing', () => {
		it('the array a copied branch gives is frozen', () => {
			expect(
				Object.isFrozen(
					itemsOf({
						kind: 'copied',
						sexp: skim('(f a)').tree[0],
						from: '$.0',
						flag: null,
					}),
				),
			).toBe(true);
		});

		it('each piece a copied branch gives is frozen', () => {
			expect(
				Object.isFrozen(
					itemsOf({
						kind: 'copied',
						sexp: skim('(f a)').tree[0],
						from: '$.0',
						flag: null,
					})?.[1],
				),
			).toBe(true);
		});
	});
});
