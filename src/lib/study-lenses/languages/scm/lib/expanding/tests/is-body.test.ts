import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import isBody from '../is-body.js';
import type Piece from '../types/piece.js';

describe('isBody', () => {
	describe('copied forms, from skimmed sources', () => {
		it.each([
			['x'],
			['x y z'],
			['(define x 1) x'],
			['(define x 1) (define (f) 2) (f)'],
			['(define-syntax s (syntax-rules ())) x'],
			['(define-record-type p (mk) p?) (define q 1) q'],
			['(define-values (a b) (values 1 2)) a'],
			['(begin (define x 1)) x'],
			['(define x 1) (begin (define y 2))'],
			['(define)  x'],
			['(f . x)'],
			['x (define-macro m 1)'],
		])('%s → a body', (source) => {
			expect(
				isBody(
					skim(source).tree.map(
						(sexp, index): Piece => ({
							kind: 'copied',
							sexp,
							from: `$.0.${index}`,
							flag: null,
						}),
					),
				),
			).toBe(true);
		});

		it.each([
			[''],
			['(define x 1)'],
			['(define x 1) (define y 2)'],
			['x (define y 1)'],
			['(define x 1) x (define y 2) y'],
			['x (define-syntax s 1)'],
			['x (define-values (a) 1)'],
			['x (define-record-type p (mk) p?)'],
			['x . y'],
			['(define x 1) .'],
			['.'],
		])('%s → not a body', (source) => {
			expect(
				isBody(
					skim(source).tree.map(
						(sexp, index): Piece => ({
							kind: 'copied',
							sexp,
							from: `$.0.${index}`,
							flag: null,
						}),
					),
				),
			).toBe(false);
		});
	});

	describe('built and minted pieces', () => {
		it('a built definition then a minted expression → a body', () => {
			expect(
				isBody([
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: 'define',
								origin: { from: '$.0', rule: 'scan-out' },
							},
							{ kind: 'copied', sexp: 'f', from: '$.0.1.0', flag: null },
						],
						origin: { from: '$.0', rule: 'scan-out' },
					},
					{ kind: 'minted', text: 'x', origin: { from: '$.0', rule: 'do' } },
				]),
			).toBe(true);
		});

		it('a minted expression then a built definition → not a body', () => {
			expect(
				isBody([
					{ kind: 'minted', text: 'x', origin: { from: '$.0', rule: 'do' } },
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: 'define',
								origin: { from: '$.0', rule: 'do' },
							},
						],
						origin: { from: '$.0', rule: 'do' },
					},
				]),
			).toBe(false);
		});

		it('a minted . → not a body', () => {
			expect(
				isBody([
					{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
					{ kind: 'minted', text: '.', origin: { from: '$.0', rule: 'do' } },
				]),
			).toBe(false);
		});

		it('a built branch whose first item is a branch is an expression', () => {
			expect(
				isBody([
					{
						kind: 'built',
						items: [
							{ kind: 'copied', sexp: ['define'], from: '$.0.2.0', flag: null },
						],
						origin: { from: '$.0', rule: 'let' },
					},
				]),
			).toBe(true);
		});

		it('a copied branch whose first item is a branch is an expression', () => {
			expect(
				isBody([
					{
						kind: 'copied',
						sexp: [['define'], 'x'],
						from: '$.0.2',
						flag: null,
					},
				]),
			).toBe(true);
		});

		it('a built definition whose first item is a copied leaf define, alone → not a body', () => {
			expect(
				isBody([
					{
						kind: 'built',
						items: [
							{ kind: 'copied', sexp: 'define', from: '$.0.1.0', flag: null },
							{ kind: 'copied', sexp: 'x', from: '$.0.1.1', flag: null },
							{ kind: 'copied', sexp: '1', from: '$.0.1.2', flag: null },
						],
						origin: { from: '$.0.1', rule: null },
					},
				]),
			).toBe(false);
		});

		it('an empty built branch is an expression', () => {
			expect(
				isBody([
					{ kind: 'built', items: [], origin: { from: '$.0', rule: 'let' } },
				]),
			).toBe(true);
		});

		it('a leaf spelled define is an expression', () => {
			expect(
				isBody([{ kind: 'copied', sexp: 'define', from: '$.0.2', flag: null }]),
			).toBe(true);
		});
	});
});
