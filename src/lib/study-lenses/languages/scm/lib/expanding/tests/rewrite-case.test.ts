import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteCase from '../rewrite-case.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteCase', () => {
	describe('the template (R7RS § 7.3, case), one step per rewrite', () => {
		it.each([
			[
				"(case (* 2 3) ((2 3 5 7) 'prime) (else 'other))",
				[
					[
						'let',
						[['atom-key', ['*', '2', '3']]],
						[
							'case',
							'atom-key',
							[
								['2', '3', '5', '7'],
								["'", 'prime'],
							],
							['else', ["'", 'other']],
						],
					],
				],
			],
			[
				"(case 'x (else 1))",
				[
					[
						'let',
						[['atom-key', ["'", 'x']]],
						['case', 'atom-key', ['else', '1']],
					],
				],
			],
			['(case k (else => f))', [['f', 'k']]],
			['(case k (else 1 2))', [['begin', '1', '2']]],
			[
				'(case k ((1 2) a))',
				[['if', ['memv', 'k', ["'", ['1', '2']]], ['begin', 'a']]],
			],
			[
				'(case k ((1) => f))',
				[['if', ['memv', 'k', ["'", ['1']]], ['f', 'k']]],
			],
			['(case k (() a))', [['if', ['memv', 'k', ["'", []]], ['begin', 'a']]]],
			[
				'(case k ((1) a) (else b))',
				[
					[
						'if',
						['memv', 'k', ["'", ['1']]],
						['begin', 'a'],
						['case', 'k', ['else', 'b']],
					],
				],
			],
			[
				'(case k ((1) => f) ((2) b))',
				[
					[
						'if',
						['memv', 'k', ["'", ['1']]],
						['f', 'k'],
						['case', 'k', [['2'], 'b']],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteCase(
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

	describe('fresh names', () => {
		it('atom-key written in the form → atom-key1', () => {
			expect(
				projectPieces([
					rewriteCase(
						{
							kind: 'copied',
							sexp: skim('(case (f atom-key) (else 1))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual([
				[
					'let',
					[['atom-key1', ['f', 'atom-key']]],
					['case', 'atom-key1', ['else', '1']],
				],
			]);
		});
	});

	describe('provenance of (case k ((1) a) (else b))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'case' }],
			['$.0.0', { from: '$.0', rule: 'case' }],
			['$.0.1', { from: '$.0', rule: 'case' }],
			['$.0.1.0', { from: '$.0', rule: 'case' }],
			['$.0.1.1', { from: '$.0.1', rule: null }],
			['$.0.1.2', { from: '$.0', rule: 'case' }],
			['$.0.1.2.0', { from: '$.0', rule: 'case' }],
			['$.0.1.2.1', { from: '$.0.2.0', rule: null }],
			['$.0.1.2.1.0', { from: '$.0.2.0.0', rule: null }],
			['$.0.2.1', { from: '$.0.2.1', rule: null }],
			['$.0.3.0', { from: '$.0', rule: 'case' }],
			['$.0.3.1', { from: '$.0.1', rule: null }],
			['$.0.3.2', { from: '$.0.3', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteCase(
						{
							kind: 'copied',
							sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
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
			['(case)'],
			['(case k)'],
			['(case k x)'],
			['(case k (1))'],
			['(case k ((1)))'],
			['(case k (else))'],
			['(case k (else 1) ((2) 3))'],
			['(case k ((1) => f g))'],
			['(case k ((1) =>))'],
			['(case k ((1) . a))'],
			['(case . ((1) a))'],
			['(cond k ((1) a))'],
		])('%s → null', (source) => {
			expect(
				rewriteCase(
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

describe('rewriteCase — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'case' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			),
		).toBe(true);
	});

	it("the result's items array is frozen", () => {
		expect(
			Object.isFrozen(
				(
					rewriteCase(
						{
							kind: 'copied',
							sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as BuiltPiece
				).items,
			),
		).toBe(true);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteCase(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it.each([
		['the sexp', (sexp: Exclude<Sexp, string>) => sexp],
		['a clause', (sexp: Exclude<Sexp, string>) => sexp[3]],
		['a data list', (sexp: Exclude<Sexp, string>) => (sexp[2] as Sexp[])[0]],
	])('%s of a form handed in, built by hand, is not frozen', (_name, pick) => {
		const sexp: Sexp[] = ['case', 'k', [['1'], 'a'], ['else', 'b']];

		rewriteCase({ kind: 'copied', sexp, from: '$.0', flag: null }, {});

		expect(Object.isFrozen(pick(sexp))).toBe(false);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteCase(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});
});

describe('rewriteCase — avoid and data', () => {
	it('atom-key in avoid → atom-key1', () => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case (f x) (else 1))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([
						{ kind: 'copied', sexp: 'atom-key', from: '$.9', flag: null },
					]),
				) as Piece,
			]).tree,
		).toStrictEqual([
			[
				'let',
				[['atom-key1', ['f', 'x']]],
				['case', 'atom-key1', ['else', '1']],
			],
		]);
	});
});

describe('rewriteCase — a leaf where data stand', () => {
	it.each([['(case k (1 a))']])('%s → null', (source) => {
		expect(
			rewriteCase(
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

describe('rewriteCase — the avoided names handed in', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { 'atom-key': true };

		rewriteCase(
			{
				kind: 'copied',
				sexp: skim('(case (f k) (else 1))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('an ordinary avoid record gains no key', () => {
		const avoid: Record<string, true> = { 'atom-key': true };

		rewriteCase(
			{
				kind: 'copied',
				sexp: skim('(case (f k) (else 1))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.keys(avoid)).toStrictEqual(['atom-key']);
	});
});

describe('rewriteCase — provenance of (case k ((1) a) (else b))', () => {
	it.each([
		['$.0.2', { from: '$.0', rule: 'case' }],
		['$.0.2.0', { from: '$.0', rule: 'case' }],
		['$.0.3', { from: '$.0', rule: 'case' }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case k ((1) a) (else b))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCase — provenance of (case k (else => f))', () => {
	it.each([
		['$.0', { from: '$.0', rule: 'case' }],
		['$.0.0', { from: '$.0.2.2', rule: null }],
		['$.0.1', { from: '$.0.1', rule: null }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case k (else => f))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCase — provenance of (case k ((1) => f))', () => {
	it.each([
		['$.0.2', { from: '$.0', rule: 'case' }],
		['$.0.2.0', { from: '$.0.2.2', rule: null }],
		['$.0.2.1', { from: '$.0.1', rule: null }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case k ((1) => f))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCase — provenance of (case (g) (else 1))', () => {
	it.each([
		['$.0', { from: '$.0', rule: 'case' }],
		['$.0.1', { from: '$.0', rule: 'case' }],
		['$.0.1.0', { from: '$.0', rule: 'case' }],
		['$.0.1.0.0', { from: '$.0', rule: 'case' }],
		['$.0.1.0.1', { from: '$.0.1', rule: null }],
		['$.0.2', { from: '$.0', rule: 'case' }],
		['$.0.2.0', { from: '$.0', rule: 'case' }],
		['$.0.2.1', { from: '$.0', rule: 'case' }],
		['$.0.2.2', { from: '$.0.2', rule: null }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim('(case (g) (else 1))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCase — a dotted data list is malformed, as in a Scheme', () => {
	it.each([['(case k ((1 . 2) a))'], ['(case k ((1 2 . 3) a) (else b))']])(
		'%s → null',
		(source) => {
			expect(
				rewriteCase(
					{
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			).toBeNull();
		},
	);

	it.each([
		['(case else (else 1))', [['begin', '1']]],
		[
			'(case => ((1) a))',
			[['if', ['memv', '=>', ["'", ['1']]], ['begin', 'a']]],
		],
	])('a leaf key %s is a key like any other → %o', (source, tree) => {
		expect(
			projectPieces([
				rewriteCase(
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

describe('rewriteCase — a later clause is held to the same shape', () => {
	it.each([
		['(case k ((1) a) (2 b))'],
		['(case k ((1) a) ((2 . 3) b))'],
		['(case k ((1) a) ((2) => f g))'],
		['(case k ((1) a) (else b) ((3) c))'],
		['(case k ((1) a) (else b) (else c))'],
	])('%s → null', (source) => {
		expect(
			rewriteCase(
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

describe('rewriteCase — a leaf is no case form', () => {
	it.each([
		[
			'a copied leaf',
			{ kind: 'copied', sexp: 'case', from: '$.0', flag: null },
		],
		[
			'a minted leaf',
			{ kind: 'minted', text: 'case', origin: { from: '$.0', rule: 'let' } },
		],
	] satisfies [string, Piece][])('%s → null', (_name, leaf) => {
		expect(rewriteCase(leaf, collectLeaves([]))).toBeNull();
	});
});
