import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteAnd from '../rewrite-and.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteAnd', () => {
	describe('the template (R7RS § 7.3, and)', () => {
		it.each([
			['(and)', ['#t']],
			['(and a)', ['a']],
			['(and (f a))', [['f', 'a']]],
			['(and a b)', [['if', 'a', ['and', 'b'], '#f']]],
			['(and a b c)', [['if', 'a', ['and', 'b', 'c'], '#f']]],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteAnd(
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

	describe('provenance', () => {
		it.each([
			['(and)', '$.0', { from: '$.0', rule: 'and' }],
			['(and a)', '$.0', { from: '$.0.1', rule: null }],
			['(and a b)', '$.0', { from: '$.0', rule: 'and' }],
			['(and a b)', '$.0.0', { from: '$.0', rule: 'and' }],
			['(and a b)', '$.0.1', { from: '$.0.1', rule: null }],
			['(and a b)', '$.0.2', { from: '$.0', rule: 'and' }],
			['(and a b)', '$.0.2.0', { from: '$.0', rule: 'and' }],
			['(and a b)', '$.0.2.1', { from: '$.0.2', rule: null }],
			['(and a b)', '$.0.3', { from: '$.0', rule: 'and' }],
		])('%s at %s → %o', (source, path, origin) => {
			expect(
				projectPieces([
					rewriteAnd(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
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
			['(and .)'],
			['(and a . b)'],
			['(or a b)'],
			['((and) a)'],
			['()'],
		])('%s → null', (source) => {
			expect(
				rewriteAnd(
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

		it('a leaf → null', () => {
			expect(
				rewriteAnd(
					{ kind: 'copied', sexp: 'and', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteAnd — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteAnd(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(and a b)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'and' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteAnd(
					{
						kind: 'copied',
						sexp: skim('(and a b)').tree[0] ?? [],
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
					rewriteAnd(
						{
							kind: 'copied',
							sexp: skim('(and a b)').tree[0] ?? [],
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
			sexp: skim('(and a b)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteAnd(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(and a b)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteAnd(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the arrays of the form handed in are not frozen', () => {
		const operand = ['f', 'a'];
		const sexp = ['and', operand, 'b'];

		rewriteAnd(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(operand)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('a built single operand is returned as it is', () => {
		const operand: Piece = {
			kind: 'copied',
			sexp: 'a',
			from: '$.9.1',
			flag: null,
		};

		expect(
			rewriteAnd(
				{
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'and', from: '$.9.0', flag: null },
						operand,
					],
					origin: { from: '$.4', rule: 'let' },
				},
				collectLeaves([]),
			),
		).toBe(operand);
	});
});

describe('rewriteAnd — operands are not read inside', () => {
	it.each([['(and (f . x))', [['f', '.', 'x']]]])('%s → %o', (source, tree) => {
		expect(
			projectPieces([
				rewriteAnd(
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
