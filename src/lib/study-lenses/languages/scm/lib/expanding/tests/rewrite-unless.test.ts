import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteUnless from '../rewrite-unless.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteUnless', () => {
	describe('the template (R7RS § 7.3, unless)', () => {
		it.each([
			['(unless t a)', [['if', ['not', 't'], ['begin', 'a']]]],
			['(unless t a b)', [['if', ['not', 't'], ['begin', 'a', 'b']]]],
			['(unless (f x) 1)', [['if', ['not', ['f', 'x']], ['begin', '1']]]],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteUnless(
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

	describe('provenance of (unless t a) → (if (not t) (begin a))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'unless' }],
			['$.0.0', { from: '$.0', rule: 'unless' }],
			['$.0.1', { from: '$.0', rule: 'unless' }],
			['$.0.1.0', { from: '$.0', rule: 'unless' }],
			['$.0.1.1', { from: '$.0.1', rule: null }],
			['$.0.2', { from: '$.0', rule: 'unless' }],
			['$.0.2.0', { from: '$.0', rule: 'unless' }],
			['$.0.2.1', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteUnless(
						{
							kind: 'copied',
							sexp: skim('(unless t a)').tree[0] ?? [],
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
			['(unless)'],
			['(unless t)'],
			['(unless t .)'],
			['(when t a)'],
			['(if t a)'],
		])('%s → null', (source) => {
			expect(
				rewriteUnless(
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

describe('rewriteUnless — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteUnless(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(unless t a)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'unless' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteUnless(
					{
						kind: 'copied',
						sexp: skim('(unless t a)').tree[0] ?? [],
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
					rewriteUnless(
						{
							kind: 'copied',
							sexp: skim('(unless t a)').tree[0] ?? [],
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
			sexp: skim('(unless t a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteUnless(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('an unfrozen form handed in keeps its arrays unfrozen', () => {
		const nested = ['f', 'x'];
		const sexp = ['unless', nested, 'a'];
		const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

		rewriteUnless(form, collectLeaves([]));

		expect([Object.isFrozen(sexp), Object.isFrozen(nested)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(unless t a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteUnless(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});
});

describe('rewriteUnless — a leaf is no branch', () => {
	it('a copied leaf spelling unless → null', () => {
		expect(
			rewriteUnless(
				{ kind: 'copied', sexp: 'unless', from: '$.0', flag: null },
				collectLeaves([]),
			),
		).toBeNull();
	});

	it('a minted leaf spelling unless → null', () => {
		expect(
			rewriteUnless(
				{
					kind: 'minted',
					text: 'unless',
					origin: { from: '$.0', rule: 'let' },
				},
				collectLeaves([]),
			),
		).toBeNull();
	});
});

describe('rewriteUnless — a dot as the test', () => {
	it.each([['(unless . a)']])('%s → null', (source) => {
		expect(
			rewriteUnless(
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
