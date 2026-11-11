import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import leafTextOf from '../leaf-text-of.js';

describe('leafTextOf', () => {
	describe('branches', () => {
		it('a copied () → null', () => {
			expect(
				leafTextOf({
					kind: 'copied',
					sexp: skim('()').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBeNull();
		});

		it('a copied (f a) → null', () => {
			expect(
				leafTextOf({
					kind: 'copied',
					sexp: skim('(f a)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBeNull();
		});

		it('a built branch → null', () => {
			expect(
				leafTextOf({
					kind: 'built',
					items: [],
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBeNull();
		});
	});

	describe('leaves', () => {
		it('a copied leaf → its text', () => {
			expect(
				leafTextOf({ kind: 'copied', sexp: 'x', from: '$.0', flag: null }),
			).toBe('x');
		});

		it.each([['lambda'], ['<undefined>'], ['#f']])(
			'a minted leaf %s → its text',
			(text) => {
				expect(
					leafTextOf({
						kind: 'minted',
						text,
						origin: { from: '$.0', rule: 'let' },
					}),
				).toBe(text);
			},
		);

		it.each([
			['1.5'],
			['.'],
			[String.raw`"a\nb\"c"`],
			['λ'],
			['toString'],
			['#t'],
			["'"],
		])('a copied leaf %s → the same text, verbatim', (text) => {
			expect(
				leafTextOf({ kind: 'copied', sexp: text, from: '$.0', flag: null }),
			).toBe(text);
		});
	});
});
