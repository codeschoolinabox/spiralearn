import { describe, expect, it } from 'vitest';

import mintLeaf from '../mint-leaf.js';

describe('mintLeaf', () => {
	describe('the piece', () => {
		it('lambda from $.0 by let → a minted leaf with that text and origin', () => {
			expect(mintLeaf('lambda', { from: '$.0', rule: 'let' })).toStrictEqual({
				kind: 'minted',
				text: 'lambda',
				origin: { from: '$.0', rule: 'let' },
			});
		});

		it('x1 from $.2.1 by or → a minted leaf with that text and origin', () => {
			expect(mintLeaf('x1', { from: '$.2.1', rule: 'or' })).toStrictEqual({
				kind: 'minted',
				text: 'x1',
				origin: { from: '$.2.1', rule: 'or' },
			});
		});

		it("the text ' is kept verbatim", () => {
			expect(mintLeaf("'", { from: '$.0', rule: 'case' }).text).toBe("'");
		});

		it('the text Loop keeps its case', () => {
			expect(mintLeaf('Loop', { from: '$.0', rule: 'do' }).text).toBe('Loop');
		});

		it("its origin holds only from and rule, whatever the caller's object holds", () => {
			const origin = { from: '$.0', rule: 'when' as const, extra: 1 };

			expect(mintLeaf('if', origin).origin).toStrictEqual({
				from: '$.0',
				rule: 'when',
			});
		});
	});

	describe('freezing and ownership', () => {
		it('the piece is frozen', () => {
			expect(
				Object.isFrozen(mintLeaf('if', { from: '$.0', rule: 'when' })),
			).toBe(true);
		});

		it('its origin is frozen', () => {
			expect(
				Object.isFrozen(mintLeaf('if', { from: '$.0', rule: 'when' }).origin),
			).toBe(true);
		});

		it("its origin is a new object, not the caller's", () => {
			const origin = { from: '$.0', rule: 'when' as const };

			expect(mintLeaf('if', origin).origin).not.toBe(origin);
		});
	});
});

describe.skip('mintLeaf — nothing handed in is frozen or mutated', () => {
	it('the origin handed in is not frozen', () => {
		const origin = { from: '$.0', rule: 'when' as const };

		mintLeaf('if', origin);

		expect(Object.isFrozen(origin)).toBe(false);
	});

	it('the origin handed in is not mutated', () => {
		const origin = { from: '$.0', rule: 'when' as const };

		mintLeaf('if', origin);

		expect(origin).toStrictEqual({ from: '$.0', rule: 'when' });
	});
});
