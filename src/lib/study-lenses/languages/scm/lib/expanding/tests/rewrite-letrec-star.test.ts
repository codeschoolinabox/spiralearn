import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteLetrecStar from '../rewrite-letrec-star.js';
import type Piece from '../types/piece.js';

describe('rewriteLetrecStar', () => {
	describe('the template (R7RS § 7.3, letrec*)', () => {
		it.each([
			['(letrec* () x)', [['let', [], ['let', [], 'x']]]],
			[
				'(letrec* ((a 1)) a)',
				[['let', [['a', '<undefined>']], ['set!', 'a', '1'], ['let', [], 'a']]],
			],
			[
				'(letrec* ((a 1) (b (+ a 1))) b)',
				[
					[
						'let',
						[
							['a', '<undefined>'],
							['b', '<undefined>'],
						],
						['set!', 'a', '1'],
						['set!', 'b', ['+', 'a', '1']],
						['let', [], 'b'],
					],
				],
			],
			[
				'(letrec* ((a 1)) (define c a) c)',
				[
					[
						'let',
						[['a', '<undefined>']],
						['set!', 'a', '1'],
						['let', [], ['define', 'c', 'a'], 'c'],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteLetrecStar(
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

	describe('provenance of (letrec* ((a 1)) a)', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'letrec*' }],
			['$.0.0', { from: '$.0', rule: 'letrec*' }],
			['$.0.1', { from: '$.0', rule: 'letrec*' }],
			['$.0.1.0', { from: '$.0', rule: 'letrec*' }],
			['$.0.1.0.0', { from: '$.0.1.0.0', rule: null }],
			['$.0.1.0.1', { from: '$.0', rule: 'letrec*' }],
			['$.0.2.0', { from: '$.0', rule: 'letrec*' }],
			['$.0.2.1', { from: '$.0.1.0.0', rule: null }],
			['$.0.2.2', { from: '$.0.1.0.1', rule: null }],
			['$.0.3.0', { from: '$.0', rule: 'letrec*' }],
			['$.0.3.2', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteLetrecStar(
						{
							kind: 'copied',
							sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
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
			['(letrec*)'],
			['(letrec* ())'],
			['(letrec* x 1)'],
			['(letrec* ((a 1 2)) a)'],
			['(letrec* ((a 1)) (define b 2))'],
			['(letrec ((a 1)) a)'],
		])('%s → null', (source) => {
			expect(
				rewriteLetrecStar(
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

		it('a leaf, not a branch of at least three items → null', () => {
			expect(
				rewriteLetrecStar(
					{ kind: 'copied', sexp: 'letrec*', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteLetrecStar — origins from other paths', () => {
	it('a form copied from $.4 → introduced nodes from $.4', () => {
		expect(
			projectPieces([
				rewriteLetrecStar(
					{
						kind: 'copied',
						sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
						from: '$.4',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'letrec*' });
	});

	it("a built form from $.3 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteLetrecStar(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.3', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.3', rule: 'letrec*' });
	});
});

describe('rewriteLetrecStar — the result is frozen; nothing handed in is frozen or mutated', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteLetrecStar(
					{
						kind: 'copied',
						sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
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
			sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteLetrecStar(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteLetrecStar(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('a hand-built form is never frozen, at any depth', () => {
		const sexp = ['letrec*', [['a', ['f', '1']]], ['g', 'a']];
		const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

		rewriteLetrecStar(form, collectLeaves([]));

		expect([
			Object.isFrozen(sexp),
			Object.isFrozen(sexp[1]),
			Object.isFrozen((sexp[1] as unknown[])[0]),
			Object.isFrozen(((sexp[1] as unknown[])[0] as unknown[])[1]),
			Object.isFrozen(sexp[2]),
		]).toStrictEqual([false, false, false, false, false]);
	});

	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { q: true };

		rewriteLetrecStar(
			{
				kind: 'copied',
				sexp: skim('(letrec* ((a 1)) a)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});
});
