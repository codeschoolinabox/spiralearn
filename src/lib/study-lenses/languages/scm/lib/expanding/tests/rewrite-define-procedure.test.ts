import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteDefineProcedure from '../rewrite-define-procedure.js';
import type Piece from '../types/piece.js';

describe('rewriteDefineProcedure', () => {
	describe('the equivalence (R7RS § 5.3.1)', () => {
		it.each([
			['(define (f) 1)', [['define', 'f', ['lambda', [], '1']]]],
			[
				'(define (f x) (* x 2))',
				[['define', 'f', ['lambda', ['x'], ['*', 'x', '2']]]],
			],
			[
				'(define (f a b) (g a) b)',
				[['define', 'f', ['lambda', ['a', 'b'], ['g', 'a'], 'b']]],
			],
			[
				'(define (f a . rest) rest)',
				[['define', 'f', ['lambda', ['a', '.', 'rest'], 'rest']]],
			],
			[
				'(define (f . args) args)',
				[['define', 'f', ['lambda', 'args', 'args']]],
			],
			[
				'(define (f x) (define y x) y)',
				[['define', 'f', ['lambda', ['x'], ['define', 'y', 'x'], 'y']]],
			],
		])('%s → its equivalent', (source, tree) => {
			expect(
				projectPieces([
					rewriteDefineProcedure(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('provenance of (define (f x) x) → (define f (lambda (x) x))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'define-procedure' }],
			['$.0.0', { from: '$.0.0', rule: null }],
			['$.0.1', { from: '$.0.1.0', rule: null }],
			['$.0.2', { from: '$.0', rule: 'define-procedure' }],
			['$.0.2.0', { from: '$.0', rule: 'define-procedure' }],
			['$.0.2.1', { from: '$.0', rule: 'define-procedure' }],
			['$.0.2.1.0', { from: '$.0.1.1', rule: null }],
			['$.0.2.2', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteDefineProcedure(
						{
							kind: 'copied',
							sexp: skim('(define (f x) x)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});

		it('(define (f . args) args) → the formals leaf is copied from the target', () => {
			expect(
				projectPieces([
					rewriteDefineProcedure(
						{
							kind: 'copied',
							sexp: skim('(define (f . args) args)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0.2.1'],
			).toStrictEqual({ from: '$.0.1.2', rule: null });
		});

		it('(define (f a . r) r) → the dot is copied', () => {
			expect(
				projectPieces([
					rewriteDefineProcedure(
						{
							kind: 'copied',
							sexp: skim('(define (f a . r) r)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0.2.1.1'],
			).toStrictEqual({ from: '$.0.1.2', rule: null });
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(define x 1)'],
			['(define)'],
			['(define (f))'],
			['(define () 1)'],
			['(define ((f a) b) 1)'],
			['(define (. x) 1)'],
			['(define (f a . b c) 1)'],
			['(define (f) (define y 1))'],
			['(define (f) .)'],
			['(lambda (f) 1)'],
		])('%s → null', (source) => {
			expect(
				rewriteDefineProcedure(
					{
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			).toBeNull();
		});

		it.each([
			[
				'a copied leaf',
				{ kind: 'copied', sexp: 'define', from: '$.0', flag: null },
			],
			[
				'a minted leaf',
				{ kind: 'minted', text: 'define', origin: { from: '$.0', rule: null } },
			],
		] satisfies [string, Piece][])(
			'%s spelling define → null',
			(_name, leaf) => {
				expect(rewriteDefineProcedure(leaf, collectLeaves([]))).toBeNull();
			},
		);
	});
});

describe('rewriteDefineProcedure — origins from other paths', () => {
	it('a form copied from $.4 → introduced nodes from $.4', () => {
		expect(
			projectPieces([
				rewriteDefineProcedure(
					{
						kind: 'copied',
						sexp: skim('(define (f x) x)').tree[0] ?? [],
						from: '$.4',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'define-procedure' });
	});

	it("a built form from $.3 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteDefineProcedure(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(define (f x) x)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.3', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.3', rule: 'define-procedure' });
	});
});

describe('rewriteDefineProcedure — the result is frozen; nothing handed in is frozen or mutated', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteDefineProcedure(
					{
						kind: 'copied',
						sexp: skim('(define (f x) x)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			),
		).toBe(true);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(define (f x) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteDefineProcedure(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('an unfrozen form keeps its sexp and a nested array unfrozen', () => {
		const target = ['f', 'x'];
		const sexp = ['define', target, 'x'];

		rewriteDefineProcedure(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(target)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(define (f x) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteDefineProcedure(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { q: true };

		rewriteDefineProcedure(
			{
				kind: 'copied',
				sexp: skim('(define (f x) x)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});
});
