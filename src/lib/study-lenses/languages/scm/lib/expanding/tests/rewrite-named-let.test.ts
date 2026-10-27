import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteNamedLet from '../rewrite-named-let.js';
import type Piece from '../types/piece.js';

describe('rewriteNamedLet', () => {
	describe('the template (R7RS § 7.3, named let)', () => {
		it.each([
			[
				'(let loop () 1)',
				[[['letrec', [['loop', ['lambda', [], '1']]], 'loop']]],
			],
			[
				'(let loop ((i 0)) (if (< i 3) (loop (+ i 1)) i))',
				[
					[
						[
							'letrec',
							[
								[
									'loop',
									[
										'lambda',
										['i'],
										['if', ['<', 'i', '3'], ['loop', ['+', 'i', '1']], 'i'],
									],
								],
							],
							'loop',
						],
						'0',
					],
				],
			],
			[
				'(let f ((a 1) (b 2)) (display a) b)',
				[
					[
						[
							'letrec',
							[['f', ['lambda', ['a', 'b'], ['display', 'a'], 'b']]],
							'f',
						],
						'1',
						'2',
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteNamedLet(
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

	describe('provenance of (let f ((a 1)) a) → ((letrec ((f (lambda (a) a))) f) 1)', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'named-let' }],
			['$.0.0', { from: '$.0', rule: 'named-let' }],
			['$.0.0.0', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1.0', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1.0.0', { from: '$.0.1', rule: null }],
			['$.0.0.1.0.1', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1.0.1.0', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1.0.1.1', { from: '$.0', rule: 'named-let' }],
			['$.0.0.1.0.1.1.0', { from: '$.0.2.0.0', rule: null }],
			['$.0.0.1.0.1.2', { from: '$.0.3', rule: null }],
			['$.0.0.2', { from: '$.0.1', rule: null }],
			['$.0.1', { from: '$.0.2.0.1', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteNamedLet(
						{
							kind: 'copied',
							sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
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
			['(let)'],
			['(let loop)'],
			['(let loop ())'],
			['(let loop x 1)'],
			['(let loop ((i)) 1)'],
			['(let . ((i 0)) 1)'],
			['(let loop ((i 0)) (define x 1))'],
			['(let ((i 0)) i)'],
			['(letrec loop ((i 0)) i)'],
		])('%s → null', (source) => {
			expect(
				rewriteNamedLet(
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
	});
});

describe('rewriteNamedLet — origins from other paths', () => {
	it('a form copied from $.4 → introduced nodes from $.4', () => {
		expect(
			projectPieces([
				rewriteNamedLet(
					{
						kind: 'copied',
						sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
						from: '$.4',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'named-let' });
	});

	it("a built form from $.3 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteNamedLet(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.3', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.3', rule: 'named-let' });
	});
});

describe('rewriteNamedLet — a leaf is not a branch of four items', () => {
	it('a copied leaf → null', () => {
		expect(
			rewriteNamedLet(
				{ kind: 'copied', sexp: 'let', from: '$.0', flag: null },
				collectLeaves([]),
			),
		).toBeNull();
	});

	it('a minted leaf → null', () => {
		expect(
			rewriteNamedLet(
				{
					kind: 'minted',
					text: 'let',
					origin: { from: '$.0', rule: null },
				},
				collectLeaves([]),
			),
		).toBeNull();
	});
});

describe('rewriteNamedLet — the tag', () => {
	it('a branch where the tag stands → null', () => {
		expect(
			rewriteNamedLet(
				{
					kind: 'copied',
					sexp: skim('(let ((i 0)) () x)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				},
				collectLeaves([]),
			),
		).toBeNull();
	});
});

describe('rewriteNamedLet — the result is frozen; nothing handed in is frozen or mutated', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteNamedLet(
					{
						kind: 'copied',
						sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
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
			sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteNamedLet(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteNamedLet(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('an unfrozen hand-built form and its nested array are left unfrozen', () => {
		const sexp = ['let', 'f', [['a', ['g', '1']]], 'a'];
		const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

		rewriteNamedLet(form, collectLeaves([]));

		expect([Object.isFrozen(sexp), Object.isFrozen(sexp[2])]).toStrictEqual([
			false,
			false,
		]);
	});

	it('a built form whose head is a minted let → its template', () => {
		const items = itemsOf({
			kind: 'copied',
			sexp: skim('(x f ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		}) as readonly Piece[];

		expect(
			projectPieces([
				rewriteNamedLet(
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: 'let',
								origin: { from: '$.0', rule: 'do' },
							},
							...items.slice(1),
						],
						origin: { from: '$.0', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).tree,
		).toStrictEqual([[['letrec', [['f', ['lambda', ['a'], 'a']]], 'f'], '1']]);
	});

	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { q: true };

		rewriteNamedLet(
			{
				kind: 'copied',
				sexp: skim('(let f ((a 1)) a)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});
});
