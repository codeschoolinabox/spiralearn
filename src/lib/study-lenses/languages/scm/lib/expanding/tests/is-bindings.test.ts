import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import isBindings from '../is-bindings.js';

describe('isBindings', () => {
	describe('copied pieces, from skimmed (let <bindings> 1)', () => {
		it.each([
			['()'],
			['((x 1))'],
			['((x 1) (y (f a)))'],
			['((x (quote (a . b))))'],
			['((1 2))'],
			['((x y) (x z))'],
			['((a.b 1))'],
		])('%s → well formed', (bindings) => {
			expect(
				isBindings({
					kind: 'copied',
					sexp:
						(skim(`(let ${bindings} 1)`).tree[0] as readonly string[])[1] ?? '',
					from: '$.0.1',
					flag: null,
				}),
			).toBe(true);
		});

		it.each([
			['x'],
			['((x))'],
			['((x 1 2))'],
			['(x)'],
			['(((x) 1))'],
			['((. 1))'],
			['((x .))'],
			['((x 1) y)'],
			['(())'],
		])('%s → malformed', (bindings) => {
			expect(
				isBindings({
					kind: 'copied',
					sexp:
						(skim(`(let ${bindings} 1)`).tree[0] as readonly string[])[1] ?? '',
					from: '$.0.1',
					flag: null,
				}),
			).toBe(false);
		});
	});

	describe('built and minted pieces', () => {
		it('a minted leaf → malformed', () => {
			expect(
				isBindings({
					kind: 'minted',
					text: 'x',
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(false);
		});

		it('an empty built branch → well formed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(true);
		});

		it('a built list of one built binding (copied name, copied init) → well formed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{ kind: 'copied', sexp: 'x', from: '$.0.1.0.0', flag: null },
								{
									kind: 'copied',
									sexp: ['f', 'a'],
									from: '$.0.1.0.1',
									flag: null,
								},
							],
							origin: { from: '$.0', rule: 'let*' },
						},
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(true);
		});

		it('a built binding with a minted name → well formed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'temp',
									origin: { from: '$.0', rule: 'letrec' },
								},
								{ kind: 'copied', sexp: '1', from: '$.0.1.0.1', flag: null },
							],
							origin: { from: '$.0', rule: 'letrec' },
						},
					],
					origin: { from: '$.0', rule: 'letrec' },
				}),
			).toBe(true);
		});

		it('a built list holding a copied binding → well formed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: ['y', '2'], from: '$.0.1.1', flag: null },
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(true);
		});

		it('a built binding with a minted . init → malformed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'temp',
									origin: { from: '$.0', rule: 'letrec' },
								},
								{
									kind: 'minted',
									text: '.',
									origin: { from: '$.0', rule: 'letrec' },
								},
							],
							origin: { from: '$.0', rule: 'letrec' },
						},
					],
					origin: { from: '$.0', rule: 'letrec' },
				}),
			).toBe(false);
		});

		it('a built binding with three items → malformed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'a',
									origin: { from: '$.0', rule: 'do' },
								},
								{
									kind: 'minted',
									text: 'b',
									origin: { from: '$.0', rule: 'do' },
								},
								{
									kind: 'minted',
									text: 'c',
									origin: { from: '$.0', rule: 'do' },
								},
							],
							origin: { from: '$.0', rule: 'do' },
						},
					],
					origin: { from: '$.0', rule: 'do' },
				}),
			).toBe(false);
		});

		it('a built binding with a copied . init → malformed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{ kind: 'copied', sexp: 'x', from: '$.0.1.0.0', flag: null },
								{ kind: 'copied', sexp: '.', from: '$.0.1.0.1', flag: null },
							],
							origin: { from: '$.0', rule: 'let*' },
						},
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(false);
		});

		it('a built binding with a copied . name → malformed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{ kind: 'copied', sexp: '.', from: '$.0.1.0.0', flag: null },
								{ kind: 'copied', sexp: '1', from: '$.0.1.0.1', flag: null },
							],
							origin: { from: '$.0', rule: 'let*' },
						},
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(false);
		});

		it('a built binding whose name is a built branch → malformed', () => {
			expect(
				isBindings({
					kind: 'built',
					items: [
						{
							kind: 'built',
							items: [
								{
									kind: 'built',
									items: [],
									origin: { from: '$.0', rule: 'let*' },
								},
								{ kind: 'copied', sexp: '1', from: '$.0.1.0.1', flag: null },
							],
							origin: { from: '$.0', rule: 'let*' },
						},
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe(false);
		});
	});
});
