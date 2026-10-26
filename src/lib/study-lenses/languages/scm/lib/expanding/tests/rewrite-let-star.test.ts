import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteLetStar from '../rewrite-let-star.js';
import type Piece from '../types/piece.js';

describe('rewriteLetStar', () => {
	describe('the template (R7RS § 7.3, let*)', () => {
		it.each([
			['(let* () x)', [['let', [], 'x']]],
			['(let* () (define y 1) y)', [['let', [], ['define', 'y', '1'], 'y']]],
			['(let* ((x 1)) x)', [['let', [['x', '1']], ['let*', [], 'x']]]],
			[
				'(let* ((x 1) (y x)) y)',
				[['let', [['x', '1']], ['let*', [['y', 'x']], 'y']]],
			],
			[
				'(let* ((a 1) (b a) (c b)) (display a) c)',
				[
					[
						'let',
						[['a', '1']],
						[
							'let*',
							[
								['b', 'a'],
								['c', 'b'],
							],
							['display', 'a'],
							'c',
						],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteLetStar(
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

	describe('provenance of (let* ((x 1) (y x)) y) → (let ((x 1)) (let* ((y x)) y))', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'let*' }],
			['$.0.0', { from: '$.0', rule: 'let*' }],
			['$.0.1', { from: '$.0', rule: 'let*' }],
			['$.0.1.0', { from: '$.0.1.0', rule: null }],
			['$.0.1.0.1', { from: '$.0.1.0.1', rule: null }],
			['$.0.2', { from: '$.0', rule: 'let*' }],
			['$.0.2.0', { from: '$.0', rule: 'let*' }],
			['$.0.2.1', { from: '$.0', rule: 'let*' }],
			['$.0.2.1.0', { from: '$.0.1.1', rule: null }],
			['$.0.2.2', { from: '$.0.2', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteLetStar(
						{
							kind: 'copied',
							sexp: skim('(let* ((x 1) (y x)) y)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});

		it('(let* () x) → the empty binding list is introduced by let*', () => {
			expect(
				projectPieces([
					rewriteLetStar(
						{
							kind: 'copied',
							sexp: skim('(let* () x)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0.1'],
			).toStrictEqual({ from: '$.0', rule: 'let*' });
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(let*)'],
			['(let* ())'],
			['(let* x 1)'],
			['(let* loop ((i 0)) i)'],
			['(let* ((x)) x)'],
			['(let* ((x 1) . (y 2)) x)'],
			['(let* ((x 1)) x (define y 1))'],
			['(let ((x 1)) x)'],
		])('%s → null', (source) => {
			expect(
				rewriteLetStar(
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

		it('the leaf let* is not "a branch of at least three items" → null', () => {
			expect(
				rewriteLetStar(
					{ kind: 'copied', sexp: 'let*', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteLetStar — origins from other paths', () => {
	it('a form copied from $.4 → introduced nodes from $.4', () => {
		expect(
			projectPieces([
				rewriteLetStar(
					{
						kind: 'copied',
						sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
						from: '$.4',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'let*' });
	});

	it("a built form from $.3 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteLetStar(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.3', rule: 'do' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.3', rule: 'let*' });
	});
});

describe('rewriteLetStar — the result is frozen; nothing handed in is frozen or mutated', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteLetStar(
					{
						kind: 'copied',
						sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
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
			sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteLetStar(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteLetStar(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('a hand-built form is never frozen, its sexp and nested arrays included', () => {
		const bindings = [['x', '1']];
		const form: Piece = {
			kind: 'copied',
			sexp: ['let*', bindings, 'x'],
			from: '$.0',
			flag: null,
		};

		rewriteLetStar(form, collectLeaves([]));

		expect([
			Object.isFrozen(form.sexp),
			Object.isFrozen(bindings),
			Object.isFrozen(bindings[0]),
		]).toStrictEqual([false, false, false]);
	});

	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { q: true };

		rewriteLetStar(
			{
				kind: 'copied',
				sexp: skim('(let* ((x 1)) x)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});
});
