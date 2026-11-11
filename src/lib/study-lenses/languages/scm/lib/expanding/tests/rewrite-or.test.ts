import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteOr from '../rewrite-or.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteOr', () => {
	describe('the template (R7RS § 7.3, or)', () => {
		it.each([
			['(or)', ['#f']],
			['(or a)', ['a']],
			['(or a b)', [['let', [['x', 'a']], ['if', 'x', 'x', ['or', 'b']]]]],
			[
				'(or a b c)',
				[['let', [['x', 'a']], ['if', 'x', 'x', ['or', 'b', 'c']]]],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteOr(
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
		it.each([
			[
				'(or x b)',
				[],
				[['let', [['x1', 'x']], ['if', 'x1', 'x1', ['or', 'b']]]],
			],
			[
				'(or a b)',
				['x'],
				[['let', [['x1', 'a']], ['if', 'x1', 'x1', ['or', 'b']]]],
			],
			[
				'(or a x1)',
				['x'],
				[['let', [['x2', 'a']], ['if', 'x2', 'x2', ['or', 'x1']]]],
			],
		])('%s avoiding %o → %o', (source, avoided, tree) => {
			expect(
				projectPieces([
					rewriteOr(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([
							{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
						]),
					) as Piece,
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('provenance of (or a b) → (let ((x a)) (if x x (or b)))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'or' }],
			['$.0.1', { from: '$.0', rule: 'or' }],
			['$.0.1.0', { from: '$.0', rule: 'or' }],
			['$.0.1.0.0', { from: '$.0', rule: 'or' }],
			['$.0.1.0.1', { from: '$.0.1', rule: null }],
			['$.0.2.1', { from: '$.0', rule: 'or' }],
			['$.0.2.2', { from: '$.0', rule: 'or' }],
			['$.0.2.3.0', { from: '$.0', rule: 'or' }],
			['$.0.2.3.1', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteOr(
						{
							kind: 'copied',
							sexp: skim('(or a b)').tree[0] ?? [],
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
			['(or .)'],
			['(or a . b)'],
			['(and a b)'],
			['or'],
			['()'],
			['((or) a)'],
		])('%s → null', (source) => {
			expect(
				rewriteOr(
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

describe('rewriteOr — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteOr(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(or a b)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'or' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteOr(
					{
						kind: 'copied',
						sexp: skim('(or a b)').tree[0] ?? [],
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
					rewriteOr(
						{
							kind: 'copied',
							sexp: skim('(or a b)').tree[0] ?? [],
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
			sexp: skim('(or a b)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteOr(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('an unfrozen hand-built form and its nested array are not frozen', () => {
		const operand = ['f', 'y'];
		const sexp = ['or', operand, 'b'];

		rewriteOr(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(operand)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(or a b)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteOr(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});
});

describe('rewriteOr — the avoided names handed in', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { x: true };

		rewriteOr(
			{
				kind: 'copied',
				sexp: skim('(or a b)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('an ordinary avoid record gains no key', () => {
		const avoid: Record<string, true> = { x: true };

		rewriteOr(
			{
				kind: 'copied',
				sexp: skim('(or a b)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.keys(avoid)).toStrictEqual(['x']);
	});
});

describe('rewriteOr — provenance of (or)', () => {
	it.each([['$.0', { from: '$.0', rule: 'or' }]])('%s → %o', (path, origin) => {
		expect(
			projectPieces([
				rewriteOr(
					{
						kind: 'copied',
						sexp: skim('(or)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance[path],
		).toStrictEqual(origin);
	});
});

describe('rewriteOr — provenance of (or a)', () => {
	it.each([['$.0', { from: '$.0.1', rule: null }]])(
		'%s → %o',
		(path, origin) => {
			expect(
				projectPieces([
					rewriteOr(
						{
							kind: 'copied',
							sexp: skim('(or a)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		},
	);
});
