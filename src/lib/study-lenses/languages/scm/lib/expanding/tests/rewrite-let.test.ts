import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteLet from '../rewrite-let.js';
import type Piece from '../types/piece.js';

describe('rewriteLet', () => {
	describe('the template (R7RS § 7.3, let)', () => {
		it.each([
			['(let () x)', [[['lambda', [], 'x']]]],
			['(let ((x 1)) (+ x 1))', [[['lambda', ['x'], ['+', 'x', '1']], '1']]],
			[
				'(let ((x 1) (y 2)) (+ x y))',
				[[['lambda', ['x', 'y'], ['+', 'x', 'y']], '1', '2']],
			],
			[
				'(let ((x 1)) (display x) x)',
				[[['lambda', ['x'], ['display', 'x'], 'x'], '1']],
			],
			[
				'(let ((x 1)) (define y x) y)',
				[[['lambda', ['x'], ['define', 'y', 'x'], 'y'], '1']],
			],
			['(let ((λ "s")) λ)', [[['lambda', ['λ'], 'λ'], '"s"']]],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteLet(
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

	describe('provenance of (let ((x 1)) (+ x 1)) → ((lambda (x) (+ x 1)) 1)', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'let' }],
			['$.0.0', { from: '$.0', rule: 'let' }],
			['$.0.0.0', { from: '$.0', rule: 'let' }],
			['$.0.0.1', { from: '$.0', rule: 'let' }],
			['$.0.0.1.0', { from: '$.0.1.0.0', rule: null }],
			['$.0.0.2', { from: '$.0.2', rule: null }],
			['$.0.0.2.1', { from: '$.0.2.1', rule: null }],
			['$.0.1', { from: '$.0.1.0.1', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteLet(
						{
							kind: 'copied',
							sexp: skim('(let ((x 1)) (+ x 1))').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});

		it('a form copied from $.4 → introduced nodes from $.4', () => {
			expect(
				projectPieces([
					rewriteLet(
						{
							kind: 'copied',
							sexp: skim('(let () x)').tree[0] ?? [],
							from: '$.4',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0.0.0'],
			).toStrictEqual({ from: '$.4', rule: 'let' });
		});

		it("a built let (an earlier rewrite's) → introduced nodes keep the written form's path", () => {
			expect(
				projectPieces([
					rewriteLet(
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'let',
									origin: { from: '$.3', rule: 'let*' },
								},
								{
									kind: 'built',
									items: [
										{
											kind: 'copied',
											sexp: ['x', '1'],
											from: '$.3.1.0',
											flag: null,
										},
									],
									origin: { from: '$.3', rule: 'let*' },
								},
								{ kind: 'copied', sexp: 'x', from: '$.3.2', flag: null },
							],
							origin: { from: '$.3', rule: 'let*' },
						},
						collectLeaves([]),
					) as Piece,
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.3', rule: 'let' });
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(let)'],
			['(let ())'],
			['(let x)'],
			['(let loop ((x 1)) x)'],
			['(let ((x 1)))'],
			['(let ((x)) x)'],
			['(let (x) x)'],
			['(let ((x 1)) x (define y 2))'],
			['(let ((x 1)) .)'],
			['(let ((x .)) x)'],
			['(let* ((x 1)) x)'],
			['(f ((x 1)) x)'],
			['((let) ((x 1)) x)'],
		])('%s → null', (source) => {
			expect(
				rewriteLet(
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
				rewriteLet(
					{ kind: 'copied', sexp: 'let', from: '$.0', flag: null },
					collectLeaves([]),
				),
			).toBeNull();
		});
	});

	describe('the result', () => {
		it('is frozen', () => {
			expect(
				Object.isFrozen(
					rewriteLet(
						{
							kind: 'copied',
							sexp: skim('(let () x)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					),
				),
			).toBe(true);
		});
	});
});

describe('rewriteLet — the result is frozen; nothing handed in is frozen or mutated', () => {
	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteLet(
					{
						kind: 'copied',
						sexp: skim('(let ((x 1)) x)').tree[0] ?? [],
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
			sexp: skim('(let ((x 1)) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteLet(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(let ((x 1)) x)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteLet(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('a hand-built unfrozen sexp stays unfrozen at every depth', () => {
		const init = ['f', '1'];
		const binding = ['x', init];
		const bindings = [binding];
		const sexp = ['let', bindings, 'x'];

		rewriteLet({ kind: 'copied', sexp, from: '$.0', flag: null }, {});

		expect(
			[sexp, bindings, binding, init].map((node) => Object.isFrozen(node)),
		).toStrictEqual([false, false, false, false]);
	});

	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { q: true };

		rewriteLet(
			{
				kind: 'copied',
				sexp: skim('(let ((x 1)) x)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});
});
