import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import isFormals from '../is-formals.js';

describe.skip('isFormals', () => {
	describe('copied pieces, from skimmed (lambda <formals> 1)', () => {
		it.each([
			['()'],
			['(a)'],
			['(a b c)'],
			['args'],
			['(a . rest)'],
			['(a b . rest)'],
			['(f . args)'],
			['(1 "s" λ)'],
			['(a ...)'],
			['(a.b c)'],
			['(.a b)'],
		])('%s → well formed', (formals) => {
			expect(
				isFormals({
					kind: 'copied',
					sexp:
						(skim(`(lambda ${formals} 1)`).tree[0] as readonly string[])[1] ??
						'',
					from: '$.0.1',
					flag: null,
				}),
			).toBe(true);
		});

		it.each([
			['(. a)'],
			['(a .)'],
			['(a . b c)'],
			['(a . b . c)'],
			['(a (b))'],
			['((a) b)'],
			['(a b . (c))'],
		])('%s → malformed', (formals) => {
			expect(
				isFormals({
					kind: 'copied',
					sexp:
						(skim(`(lambda ${formals} 1)`).tree[0] as readonly string[])[1] ??
						'',
					from: '$.0.1',
					flag: null,
				}),
			).toBe(false);
		});

		it('the leaf . → malformed', () => {
			expect(
				isFormals({ kind: 'copied', sexp: '.', from: '$.0.1', flag: null }),
			).toBe(false);
		});
	});

	describe('built and minted pieces', () => {
		it('a minted leaf args → well formed', () => {
			expect(
				isFormals({
					kind: 'minted',
					text: 'args',
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBe(true);
		});

		it('a minted leaf . → malformed', () => {
			expect(
				isFormals({
					kind: 'minted',
					text: '.',
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBe(false);
		});

		it('a built branch of a copied and a minted leaf → well formed', () => {
			expect(
				isFormals({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'x', from: '$.0.1.0.0', flag: null },
						{ kind: 'minted', text: 'y1', origin: { from: '$.0', rule: 'do' } },
					],
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBe(true);
		});

		it('a built branch with a dotted tail → well formed', () => {
			expect(
				isFormals({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'a', from: '$.0.1.1', flag: null },
						{ kind: 'copied', sexp: '.', from: '$.0.1.2', flag: null },
						{ kind: 'copied', sexp: 'rest', from: '$.0.1.3', flag: null },
					],
					origin: { from: '$.0', rule: 'define-procedure' },
				}),
			).toBe(true);
		});

		it('a built branch holding a branch item → malformed', () => {
			expect(
				isFormals({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: ['x', '1'], from: '$.0.1.0', flag: null },
					],
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBe(false);
		});

		it('a built branch with . first → malformed', () => {
			expect(
				isFormals({
					kind: 'built',
					items: [
						{ kind: 'minted', text: '.', origin: { from: '$.0', rule: 'let' } },
						{ kind: 'copied', sexp: 'a', from: '$.0.1', flag: null },
					],
					origin: { from: '$.0', rule: 'let' },
				}),
			).toBe(false);
		});
	});
});
