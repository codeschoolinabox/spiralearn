import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import isDefinition from '../is-definition.js';

describe.skip('isDefinition', () => {
	describe('copied forms, from skimmed sources', () => {
		it.each([
			['(define x 1)'],
			['(define x (f a))'],
			['(define (f) 1)'],
			['(define (f a b) (g a) b)'],
			['(define (f . args) args)'],
			['(define (f a . rest) rest)'],
			['(define (f a) (define b a) b)'],
			['(define (f) (define (g) (define)) 1)'],
		])('%s → well formed', (source) => {
			expect(
				isDefinition({
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBe(true);
		});

		it.each([
			['(define)'],
			['(define x)'],
			['(define x 1 2)'],
			['(define . 1)'],
			['(define x .)'],
			['(define () 1)'],
			['(define (f))'],
			['(define ((f a) b) 1)'],
			['(define (. x) 1)'],
			['(define (f a .) 1)'],
			['(define (f) (define y 1))'],
			['(define (f) x (define y 1))'],
			['(define (f) .)'],
			['(define (.) 1)'],
			['(define-syntax s (syntax-rules ()))'],
			['(define-values (a) 1)'],
			['(f x 1)'],
			['((define) x 1)'],
			['()'],
		])('%s → malformed', (source) => {
			expect(
				isDefinition({
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBe(false);
		});

		it('a leaf define → malformed', () => {
			expect(
				isDefinition({
					kind: 'copied',
					sexp: 'define',
					from: '$.0',
					flag: null,
				}),
			).toBe(false);
		});
	});

	describe('built and minted pieces', () => {
		it('a minted leaf → malformed', () => {
			expect(
				isDefinition({
					kind: 'minted',
					text: 'define',
					origin: { from: '$.0', rule: 'scan-out' },
				}),
			).toBe(false);
		});

		it('a built (define name (lambda …)) with a minted head → well formed', () => {
			expect(
				isDefinition({
					kind: 'built',
					items: [
						{
							kind: 'minted',
							text: 'define',
							origin: { from: '$.0', rule: 'define-procedure' },
						},
						{ kind: 'copied', sexp: 'f', from: '$.0.1.0', flag: null },
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'lambda',
									origin: { from: '$.0', rule: 'define-procedure' },
								},
							],
							origin: { from: '$.0', rule: 'define-procedure' },
						},
					],
					origin: { from: '$.0', rule: 'define-procedure' },
				}),
			).toBe(true);
		});

		it('a built procedure define with a built target → well formed', () => {
			expect(
				isDefinition({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'define', from: '$.0.0', flag: null },
						{
							kind: 'built',
							items: [
								{ kind: 'copied', sexp: 'f', from: '$.0.1.0', flag: null },
								{ kind: 'copied', sexp: 'a', from: '$.0.1.1', flag: null },
							],
							origin: { from: '$.0', rule: null },
						},
						{ kind: 'copied', sexp: 'a', from: '$.0.2', flag: null },
					],
					origin: { from: '$.0', rule: null },
				}),
			).toBe(true);
		});

		it('a built variable define with two expressions → malformed', () => {
			expect(
				isDefinition({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'define', from: '$.0.0', flag: null },
						{ kind: 'copied', sexp: 'x', from: '$.0.1', flag: null },
						{ kind: 'copied', sexp: '1', from: '$.0.2', flag: null },
						{ kind: 'copied', sexp: '2', from: '$.0.3', flag: null },
					],
					origin: { from: '$.0', rule: null },
				}),
			).toBe(false);
		});
	});
});
