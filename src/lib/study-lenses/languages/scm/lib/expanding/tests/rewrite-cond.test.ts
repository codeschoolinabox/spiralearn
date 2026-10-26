import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteCond from '../rewrite-cond.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteCond', () => {
	describe('the template (R7RS § 7.3, cond), one clause per rewrite', () => {
		it.each([
			['(cond (else 1))', [['begin', '1']]],
			['(cond (else 1 2))', [['begin', '1', '2']]],
			[
				'(cond ((assv 2 al) => cadr))',
				[
					[
						'let',
						[['temp', ['assv', '2', 'al']]],
						['if', 'temp', ['cadr', 'temp']],
					],
				],
			],
			[
				'(cond ((assv 2 al) => cadr) (else 3))',
				[
					[
						'let',
						[['temp', ['assv', '2', 'al']]],
						['if', 'temp', ['cadr', 'temp'], ['cond', ['else', '3']]],
					],
				],
			],
			['(cond (y))', ['y']],
			['(cond ((f y)))', [['f', 'y']]],
			[
				'(cond (y) (else 3))',
				[
					[
						'let',
						[['temp', 'y']],
						['if', 'temp', 'temp', ['cond', ['else', '3']]],
					],
				],
			],
			['(cond ((> x 0) 1))', [['if', ['>', 'x', '0'], ['begin', '1']]]],
			['(cond ((> x 0) 1 2))', [['if', ['>', 'x', '0'], ['begin', '1', '2']]]],
			[
				'(cond ((> x 0) 1) (y 2) (else 3))',
				[
					[
						'if',
						['>', 'x', '0'],
						['begin', '1'],
						['cond', ['y', '2'], ['else', '3']],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteCond(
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
					rewriteCond(
						{
							kind: 'copied',
							sexp: skim('(cond (temp => f))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual([
				['let', [['temp1', 'temp']], ['if', 'temp1', ['f', 'temp1']]],
			]);
		});

		it('temp and temp1 in avoid → temp2', () => {
			expect(
				projectPieces([
					rewriteCond(
						{
							kind: 'copied',
							sexp: skim('(cond (y) (else 1))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([
							{
								kind: 'copied',
								sexp: ['temp', 'temp1'],
								from: '$.1',
								flag: null,
							},
						]),
					) as Piece,
				]).tree,
			).toStrictEqual([
				[
					'let',
					[['temp2', 'y']],
					['if', 'temp2', 'temp2', ['cond', ['else', '1']]],
				],
			]);
		});
	});

	describe('provenance of (cond (y 1) (else 2)) → (if y (begin 1) (cond (else 2)))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'cond' }],
			['$.0.0', { from: '$.0', rule: 'cond' }],
			['$.0.1', { from: '$.0.1.0', rule: null }],
			['$.0.2', { from: '$.0', rule: 'cond' }],
			['$.0.2.0', { from: '$.0', rule: 'cond' }],
			['$.0.2.1', { from: '$.0.1.1', rule: null }],
			['$.0.3', { from: '$.0', rule: 'cond' }],
			['$.0.3.0', { from: '$.0', rule: 'cond' }],
			['$.0.3.1', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteCond(
						{
							kind: 'copied',
							sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});

		it('(cond (y)) → the test piece itself, copied', () => {
			expect(
				projectPieces([
					rewriteCond(
						{
							kind: 'copied',
							sexp: skim('(cond (y))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0.1.0', rule: null });
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(cond)'],
			['(cond x)'],
			['(cond ())'],
			['(cond (else))'],
			['(cond (else 1) (x 2))'],
			['(cond (x 1) (else 2) (y 3))'],
			['(cond (x =>))'],
			['(cond (x => f g))'],
			['(cond (else => f))'],
			['(cond (x . 1))'],
			['(cond (x 1) .)'],
			['(case (x 1))'],
			['cond'],
		])('%s → null', (source) => {
			expect(
				rewriteCond(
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

describe('rewriteCond — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteCond(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'cond' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteCond(
					{
						kind: 'copied',
						sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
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
					rewriteCond(
						{
							kind: 'copied',
							sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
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
			sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteCond(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(cond (y 1) (else 2))').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteCond(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it("the form's own sexp and a clause in it are not frozen", () => {
		const clause = ['y', '1'];
		const sexp = ['cond', clause, ['else', '2']];

		rewriteCond(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(clause)]).toStrictEqual([
			false,
			false,
		]);
	});
});

describe('rewriteCond — only the top of a clause is read', () => {
	it.each([
		['(cond ((f . x) 1))', [['if', ['f', '.', 'x'], ['begin', '1']]]],
		['(cond (=> x))', [['if', '=>', ['begin', 'x']]]],
		['(cond ((else) 1))', [['if', ['else'], ['begin', '1']]]],
	])('%s → %o', (source, tree) => {
		expect(
			projectPieces([
				rewriteCond(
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

describe('rewriteCond — the avoided names handed in', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { temp: true };

		rewriteCond(
			{
				kind: 'copied',
				sexp: skim('(cond (y) (else 1))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('an ordinary avoid record gains no key', () => {
		const avoid: Record<string, true> = { temp: true };

		rewriteCond(
			{
				kind: 'copied',
				sexp: skim('(cond (y) (else 1))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.keys(avoid)).toStrictEqual(['temp']);
	});
});

describe('rewriteCond — provenance of (cond (x => f))', () => {
	it.each([
		['$.0', { from: '$.0', rule: 'cond' }],
		['$.0.0', { from: '$.0', rule: 'cond' }],
		['$.0.1', { from: '$.0', rule: 'cond' }],
		['$.0.1.0', { from: '$.0', rule: 'cond' }],
		['$.0.1.0.0', { from: '$.0', rule: 'cond' }],
		['$.0.1.0.1', { from: '$.0.1.0', rule: null }],
		['$.0.2', { from: '$.0', rule: 'cond' }],
		['$.0.2.0', { from: '$.0', rule: 'cond' }],
		['$.0.2.1', { from: '$.0', rule: 'cond' }],
		['$.0.2.2', { from: '$.0', rule: 'cond' }],
		['$.0.2.2.0', { from: '$.0.1.2', rule: null }],
		['$.0.2.2.1', { from: '$.0', rule: 'cond' }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCond(
					{
						kind: 'copied',
						sexp: skim('(cond (x => f))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCond — provenance of (cond (else 1 2))', () => {
	it.each([
		['$.0', { from: '$.0', rule: 'cond' }],
		['$.0.0', { from: '$.0', rule: 'cond' }],
		['$.0.1', { from: '$.0.1.1', rule: null }],
		['$.0.2', { from: '$.0.1.2', rule: null }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCond(
					{
						kind: 'copied',
						sexp: skim('(cond (else 1 2))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteCond — provenance of (cond (y) (else 3))', () => {
	it.each([
		['$.0.1', { from: '$.0', rule: 'cond' }],
		['$.0.1.0', { from: '$.0', rule: 'cond' }],
		['$.0.1.0.1', { from: '$.0.1.0', rule: null }],
		['$.0.2.1', { from: '$.0', rule: 'cond' }],
		['$.0.2.2', { from: '$.0', rule: 'cond' }],
		['$.0.2.3', { from: '$.0', rule: 'cond' }],
		['$.0.2.3.0', { from: '$.0', rule: 'cond' }],
		['$.0.2.3.1', { from: '$.0.2', rule: null }],
	])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteCond(
					{
						kind: 'copied',
						sexp: skim('(cond (y) (else 3))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});
