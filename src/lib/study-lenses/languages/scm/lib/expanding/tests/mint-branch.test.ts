import { describe, expect, it } from 'vitest';

import mintBranch from '../mint-branch.js';

describe.skip('mintBranch', () => {
	describe('the piece', () => {
		it('no items → an empty built branch', () => {
			expect(mintBranch([], { from: '$.0', rule: 'let*' })).toStrictEqual({
				kind: 'built',
				items: [],
				origin: { from: '$.0', rule: 'let*' },
			});
		});

		it('one copied item → a built branch holding it', () => {
			expect(
				mintBranch([{ kind: 'copied', sexp: 'x', from: '$.0.1', flag: null }], {
					from: '$.0',
					rule: null,
				}),
			).toStrictEqual({
				kind: 'built',
				items: [{ kind: 'copied', sexp: 'x', from: '$.0.1', flag: null }],
				origin: { from: '$.0', rule: null },
			});
		});

		it('three items of every kind → a built branch holding them in order', () => {
			expect(
				mintBranch(
					[
						{
							kind: 'minted',
							text: 'lambda',
							origin: { from: '$.0', rule: 'let' },
						},
						{
							kind: 'built',
							items: [],
							origin: { from: '$.0', rule: 'let' },
						},
						{
							kind: 'copied',
							sexp: ['+', 'x', '1'],
							from: '$.0.2',
							flag: null,
						},
					],
					{ from: '$.0', rule: 'let' },
				).items,
			).toStrictEqual([
				{
					kind: 'minted',
					text: 'lambda',
					origin: { from: '$.0', rule: 'let' },
				},
				{ kind: 'built', items: [], origin: { from: '$.0', rule: 'let' } },
				{ kind: 'copied', sexp: ['+', 'x', '1'], from: '$.0.2', flag: null },
			]);
		});
	});

	describe('freezing and ownership', () => {
		it('the piece is frozen', () => {
			expect(Object.isFrozen(mintBranch([], { from: '$.0', rule: 'do' }))).toBe(
				true,
			);
		});

		it('its items array is frozen', () => {
			expect(
				Object.isFrozen(mintBranch([], { from: '$.0', rule: 'do' }).items),
			).toBe(true);
		});

		it('its origin is frozen', () => {
			expect(
				Object.isFrozen(mintBranch([], { from: '$.0', rule: 'do' }).origin),
			).toBe(true);
		});

		it("its items array is a new array, not the caller's", () => {
			const items = [
				{ kind: 'copied' as const, sexp: 'x', from: '$.0.1', flag: null },
			];

			expect(mintBranch(items, { from: '$.0', rule: null }).items).not.toBe(
				items,
			);
		});

		it("its origin is a new object, not the caller's", () => {
			const origin = { from: '$.0', rule: null };

			expect(mintBranch([], origin).origin).not.toBe(origin);
		});

		it("its origin holds only from and rule, whatever the caller's object holds", () => {
			const origin = { from: '$.0', rule: 'do' as const, extra: 1 };

			expect(mintBranch([], origin).origin).toStrictEqual({
				from: '$.0',
				rule: 'do',
			});
		});

		it('an item is held by reference', () => {
			const item = {
				kind: 'copied' as const,
				sexp: 'x',
				from: '$.0.1',
				flag: null,
			};

			expect(mintBranch([item], { from: '$.0', rule: null }).items[0]).toBe(
				item,
			);
		});
	});
});
