import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteLetrec from '../rewrite-letrec.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteLetrec', () => {
	describe('the template (R7RS § 7.3, letrec, with the one stated deviation)', () => {
		it.each([
			['(letrec () x)', [['let', [], 'x']]],
			[
				'(letrec ((f (lambda () 1))) (f))',
				[
					[
						'let',
						[['f', '<undefined>']],
						['let', [['temp', ['lambda', [], '1']]], ['set!', 'f', 'temp']],
						['let', [], ['f']],
					],
				],
			],
			[
				'(letrec ((a 1) (b 2)) (define c 3) (+ a b c))',
				[
					[
						'let',
						[
							['a', '<undefined>'],
							['b', '<undefined>'],
						],
						[
							'let',
							[
								['temp', '1'],
								['temp1', '2'],
							],
							['set!', 'a', 'temp'],
							['set!', 'b', 'temp1'],
						],
						['let', [], ['define', 'c', '3'], ['+', 'a', 'b', 'c']],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteLetrec(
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

	describe('fresh temporaries', () => {
		it('temp written in the form → temp1', () => {
			expect(
				projectPieces([
					rewriteLetrec(
						{
							kind: 'copied',
							sexp: skim('(letrec ((a temp)) a)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual([
				[
					'let',
					[['a', '<undefined>']],
					['let', [['temp1', 'temp']], ['set!', 'a', 'temp1']],
					['let', [], 'a'],
				],
			]);
		});

		it('temp in avoid → the temporary leaf is introduced by letrec', () => {
			expect(
				projectPieces([
					rewriteLetrec(
						{
							kind: 'copied',
							sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([
							{ kind: 'copied', sexp: 'temp', from: '$.1', flag: null },
						]),
					) as Piece,
				]).provenance['$.0.2.1.0.0'],
			).toStrictEqual({ from: '$.0', rule: 'letrec' });
		});

		it('temp in avoid → the temporary leaf is temp1', () => {
			expect(
				projectPieces([
					rewriteLetrec(
						{
							kind: 'copied',
							sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([
							{ kind: 'copied', sexp: 'temp', from: '$.1', flag: null },
						]),
					) as Piece,
				]).tree,
			).toStrictEqual([
				[
					'let',
					[['a', '<undefined>']],
					['let', [['temp1', '1']], ['set!', 'a', 'temp1']],
					['let', [], 'a'],
				],
			]);
		});
	});

	describe('provenance of (letrec ((a 1)) a)', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'letrec' }],
			['$.0.0', { from: '$.0', rule: 'letrec' }],
			['$.0.1.0.0', { from: '$.0.1.0.0', rule: null }],
			['$.0.1.0.1', { from: '$.0', rule: 'letrec' }],
			['$.0.2.1.0.1', { from: '$.0.1.0.1', rule: null }],
			['$.0.2.2.0', { from: '$.0', rule: 'letrec' }],
			['$.0.2.2.1', { from: '$.0.1.0.0', rule: null }],
			['$.0.2.2.2', { from: '$.0', rule: 'letrec' }],
			['$.0.3', { from: '$.0', rule: 'letrec' }],
			['$.0.3.2', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteLetrec(
						{
							kind: 'copied',
							sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(letrec)'],
			['(letrec ())'],
			['(letrec x 1)'],
			['(letrec ((a)) a)'],
			['(letrec ((a 1)) (define b 2))'],
			['(letrec* ((a 1)) a)'],
		])('%s → null', (source) => {
			expect(
				rewriteLetrec(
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

		it('a leaf, not a branch → null', () => {
			expect(
				rewriteLetrec(
					{ kind: 'copied', sexp: 'letrec', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteLetrec — origins from other paths', () => {
	it('a form copied from $.4 → introduced nodes from $.4', () => {
		expect(
			projectPieces([
				rewriteLetrec(
					{
						kind: 'copied',
						sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
						from: '$.4',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'letrec' });
	});

	it("a built form from $.3 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteLetrec(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.3', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.3', rule: 'letrec' });
	});
});

describe('rewriteLetrec — each temporary minted once per place', () => {
	it("the binding's temporary leaf is not the set!'s temporary leaf", () => {
		const result = rewriteLetrec(
			{
				kind: 'copied',
				sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			collectLeaves([]),
		) as BuiltPiece;
		const inner = result.items[2] as BuiltPiece;
		const binding = (inner.items[1] as BuiltPiece).items[0] as BuiltPiece;

		expect(binding.items[0]).not.toBe((inner.items[2] as BuiltPiece).items[2]);
	});
});

describe('rewriteLetrec — the avoided names handed in', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { temp: true };

		rewriteLetrec(
			{
				kind: 'copied',
				sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('an ordinary avoid record gains no key', () => {
		const avoid: Record<string, true> = { temp: true };

		rewriteLetrec(
			{
				kind: 'copied',
				sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.keys(avoid)).toStrictEqual(['temp']);
	});
});

describe('rewriteLetrec — the result is frozen; the form handed in is left alone', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteLetrec(
					{
						kind: 'copied',
						sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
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
			sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteLetrec(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('a hand-built unfrozen form: its sexp and a nested array stay unfrozen', () => {
		const nested = ['a', '1'];
		const sexp = ['letrec', [nested], 'a'];

		rewriteLetrec(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(nested)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('n bindings → a let of exactly four items', () => {
		expect(
			projectPieces([
				rewriteLetrec(
					{
						kind: 'copied',
						sexp: skim('(letrec ((a 1) (b 2)) a)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).tree[0],
		).toHaveLength(4);
	});
});
