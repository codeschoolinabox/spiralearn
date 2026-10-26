import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import mintLeaf from '../mint-leaf.js';
import projectPieces from '../project-pieces.js';
import rewriteWhen from '../rewrite-when.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteWhen', () => {
	describe('the template (R7RS § 7.3, when)', () => {
		it.each([
			['(when t a)', [['if', 't', ['begin', 'a']]]],
			['(when t a b)', [['if', 't', ['begin', 'a', 'b']]]],
			[
				'(when (f x) (g x) 1 2)',
				[['if', ['f', 'x'], ['begin', ['g', 'x'], '1', '2']]],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteWhen(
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

	describe('provenance of (when t a b) → (if t (begin a b))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'when' }],
			['$.0.0', { from: '$.0', rule: 'when' }],
			['$.0.1', { from: '$.0.1', rule: null }],
			['$.0.2', { from: '$.0', rule: 'when' }],
			['$.0.2.0', { from: '$.0', rule: 'when' }],
			['$.0.2.1', { from: '$.0.2', rule: null }],
			['$.0.2.2', { from: '$.0.3', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteWhen(
						{
							kind: 'copied',
							sexp: skim('(when t a b)').tree[0] ?? [],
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
			['(when)'],
			['(when t)'],
			['(when t .)'],
			['(when . a)'],
			['(unless t a)'],
		])('%s → null', (source) => {
			expect(
				rewriteWhen(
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
				rewriteWhen(
					{ kind: 'copied', sexp: 'when', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteWhen — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteWhen(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(when t a)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'when' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteWhen(
					{
						kind: 'copied',
						sexp: skim('(when t a)').tree[0] ?? [],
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
					rewriteWhen(
						{
							kind: 'copied',
							sexp: skim('(when t a)').tree[0] ?? [],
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
			sexp: skim('(when t a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteWhen(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(when t a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteWhen(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('a hand-built unfrozen form: its sexp and a nested array stay unfrozen', () => {
		const nested = ['f', 'x'];
		const sexp = ['when', nested, 'a'];

		rewriteWhen(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			collectLeaves([]),
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(nested)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('a built form headed by a minted when → rewritten', () => {
		const origin = { from: '$.4', rule: 'let' } as const;

		expect(
			projectPieces([
				rewriteWhen(
					{
						kind: 'built',
						items: [
							mintLeaf('when', origin),
							{ kind: 'copied', sexp: 't', from: '$.9.1', flag: null },
							{ kind: 'copied', sexp: 'a', from: '$.9.2', flag: null },
						],
						origin,
					},
					collectLeaves([]),
				) as Piece,
			]).tree,
		).toStrictEqual([['if', 't', ['begin', 'a']]]);
	});

	it('a built form with a minted . result → null', () => {
		const origin = { from: '$.4', rule: 'let' } as const;

		expect(
			rewriteWhen(
				{
					kind: 'built',
					items: [
						mintLeaf('when', origin),
						mintLeaf('t', origin),
						mintLeaf('.', origin),
					],
					origin,
				},
				collectLeaves([]),
			),
		).toBeNull();
	});
});
