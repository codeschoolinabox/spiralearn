import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import expandQuasiquote from '../expand-quasiquote.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';

/*
 * WHY the stand-in walk: `expandCode` is the design's parameter seam (the walk
 * is passed in so no file imports it back). This stand-in wraps whatever it is
 * given in a `(CODE …)` branch, so a test sees exactly what reached the walk.
 */
function markCode(piece: Piece): Piece {
	return {
		kind: 'built',
		items: [
			{ kind: 'minted', text: 'CODE', origin: { from: '$.9', rule: 'let' } },
			piece,
		],
		origin: { from: '$.9', rule: 'let' },
	};
}

const CONTEXT: WalkContext = { avoid: collectLeaves([]), forms: {} };

describe('expandQuasiquote', () => {
	describe('level 0 code is handed to expandCode, nothing else', () => {
		it.each([
			['`(a b)', [['`', ['a', 'b']]]],
			['`x', [['`', 'x']]],
			['`(a ,b)', [['`', ['a', [',', ['CODE', 'b']]]]]],
			['`(a ,@c)', [['`', ['a', [',@', ['CODE', 'c']]]]]],
			[
				'`(a ,(let ((x 1)) x))',
				[['`', ['a', [',', ['CODE', ['let', [['x', '1']], 'x']]]]]],
			],
			[
				'`(a `(b ,(c ,x)))',
				[['`', ['a', ['`', ['b', [',', ['c', [',', ['CODE', 'x']]]]]]]]],
			],
			['`(a `(b ,c))', [['`', ['a', ['`', ['b', [',', 'c']]]]]]],
			[
				'(quasiquote (a (unquote b)))',
				[['quasiquote', ['a', ['unquote', ['CODE', 'b']]]]],
			],
			[
				'(quasiquote (a (unquote-splicing b)))',
				[['quasiquote', ['a', ['unquote-splicing', ['CODE', 'b']]]]],
			],
			['`(a (quote ,b))', [['`', ['a', ['quote', [',', ['CODE', 'b']]]]]]],
			["`(a ',b)", [['`', ['a', ["'", [',', ['CODE', 'b']]]]]]],
			['`(a (unquote b c))', [['`', ['a', ['unquote', 'b', 'c']]]]],
			['`(a . ,b)', [['`', ['a', '.', [',', ['CODE', 'b']]]]]],
			['`(toString ,b)', [['`', ['toString', [',', ['CODE', 'b']]]]]],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces([
					expandQuasiquote(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						CONTEXT,
						markCode,
					),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('what comes back', () => {
		it('a template with no level-0 unquote → the same piece', () => {
			const form: Piece = {
				kind: 'copied',
				sexp: skim('`(a `(b ,c))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			};

			expect(expandQuasiquote(form, CONTEXT, markCode)).toBe(form);
		});

		it('a changed written branch keeps its own path, rule null', () => {
			expect(
				projectPieces([
					expandQuasiquote(
						{
							kind: 'copied',
							sexp: skim('`(a ,b)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						CONTEXT,
						markCode,
					),
				]).provenance['$.0.1'],
			).toStrictEqual({ from: '$.0.1', rule: null });
		});

		it('an unchanged part stays copied from its path', () => {
			expect(
				projectPieces([
					expandQuasiquote(
						{
							kind: 'copied',
							sexp: skim('`(a ,b)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						CONTEXT,
						markCode,
					),
				]).provenance['$.0.1.0'],
			).toStrictEqual({ from: '$.0.1.0', rule: null });
		});

		it('the ` head stays a copied leaf from its own path', () => {
			expect(
				projectPieces([
					expandQuasiquote(
						{
							kind: 'copied',
							sexp: skim('`(a ,b)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						CONTEXT,
						markCode,
					),
				]).provenance['$.0.0'],
			).toStrictEqual({ from: '$.0.0', rule: null });
		});
	});

	describe('malformed quasiquote forms', () => {
		it.each([
			['(quasiquote)', 'quasiquote'],
			['(quasiquote a b)', 'quasiquote'],
			['`,@x', '`'],
		])('copied %s → flagged malformed, head %s', (source, head) => {
			expect(
				projectPieces([
					expandQuasiquote(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						CONTEXT,
						markCode,
					),
				]).flags,
			).toStrictEqual([
				{
					path: '$.0',
					from: '$.0',
					head,
					reason: 'malformed',
				},
			]);
		});

		it('a built malformed form → the same piece, unflagged', () => {
			const form: Piece = {
				kind: 'built',
				items: [
					{
						kind: 'minted',
						text: 'quasiquote',
						origin: { from: '$.0', rule: 'let' },
					},
				],
				origin: { from: '$.0', rule: 'let' },
			};

			expect(expandQuasiquote(form, CONTEXT, markCode)).toBe(form);
		});
	});
});

describe('expandQuasiquote — slice-check gaps', () => {
	it.each([
		['`,x', [['`', [',', ['CODE', 'x']]]]],
		[
			'`(a (quasiquote b ,c))',
			[['`', ['a', ['quasiquote', 'b', [',', ['CODE', 'c']]]]]],
		],
		[
			'`(a ,(f `(g ,x)))',
			[['`', ['a', [',', ['CODE', ['f', ['`', ['g', [',', 'x']]]]]]]]],
		],
	])('%s → %o', (source, tree) => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).tree,
		).toStrictEqual(tree);
	});

	it('(quasiquote (unquote-splicing x)) → flagged malformed', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('(quasiquote (unquote-splicing x))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).flags,
		).toStrictEqual([
			{ path: '$.0', from: '$.0', head: 'quasiquote', reason: 'malformed' },
		]);
	});

	it('`,x → no flag', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('`,x').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).flags,
		).toStrictEqual([]);
	});

	it('`(a (unquote b c)) → no flag inside the template', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('`(a (unquote b c))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).flags,
		).toStrictEqual([]);
	});

	it('the outer form, rebuilt, keeps its own path with rule null', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('`(a ,b)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.0', rule: null });
	});

	it('a built branch that changes keeps its own origin', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: '`',
								origin: { from: '$.0', rule: 'let*' },
							},
							{
								kind: 'built',
								items: [
									{ kind: 'copied', sexp: 'a', from: '$.0.1', flag: null },
									{
										kind: 'built',
										items: [
											{
												kind: 'minted',
												text: ',',
												origin: { from: '$.0', rule: 'let*' },
											},
											{ kind: 'copied', sexp: 'b', from: '$.0.2', flag: null },
										],
										origin: { from: '$.0', rule: 'let*' },
									},
								],
								origin: { from: '$.0', rule: 'let*' },
							},
						],
						origin: { from: '$.0', rule: 'let*' },
					},
					CONTEXT,
					markCode,
				),
			]).provenance['$.0.1'],
		).toStrictEqual({ from: '$.0', rule: 'let*' });
	});

	it('a built form whose template splices → the same piece', () => {
		const form: Piece = {
			kind: 'built',
			items: [
				{ kind: 'minted', text: '`', origin: { from: '$.0', rule: 'let' } },
				{
					kind: 'built',
					items: [
						{
							kind: 'minted',
							text: ',@',
							origin: { from: '$.0', rule: 'let' },
						},
						{ kind: 'copied', sexp: 'x', from: '$.0.1', flag: null },
					],
					origin: { from: '$.0', rule: 'let' },
				},
			],
			origin: { from: '$.0', rule: 'let' },
		};

		expect(expandQuasiquote(form, CONTEXT, markCode)).toBe(form);
	});

	it('expandCode receives the context it was given', () => {
		const seen: WalkContext[] = [];

		expandQuasiquote(
			{
				kind: 'copied',
				sexp: skim('`(a ,b)').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			CONTEXT,
			(piece, context) => {
				seen.push(context);
				return piece;
			},
		);

		expect(seen[0]).toBe(CONTEXT);
	});

	it('the code handed over is not walked as a template first: one call for `(a ,(f `(g ,x)))', () => {
		const seen: Piece[] = [];

		expandQuasiquote(
			{
				kind: 'copied',
				sexp: skim('`(a ,(f `(g ,x)))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			CONTEXT,
			(piece) => {
				seen.push(piece);
				return piece;
			},
		);

		expect(seen).toHaveLength(1);
	});

	it("expandCode's result is kept as it is, not walked again", () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('`(a ,b)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					() => ({ kind: 'copied', sexp: [',', 'y'], from: '$.9', flag: null }),
				),
			]).tree,
		).toStrictEqual([['`', ['a', [',', [',', 'y']]]]]);
	});
});

describe('expandQuasiquote — identity, dotted unquote, and what it is handed (R7RS § 4.2.8)', () => {
	it('expandCode returning its piece unchanged → the same form', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('`(a ,b)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		expect(expandQuasiquote(form, CONTEXT, (piece) => piece)).toBe(form);
	});

	it('`(a unquote (let ((x 1)) x)) → the let stays template, unexpanded', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{
						kind: 'copied',
						sexp: skim('`(a unquote (let ((x 1)) x))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					CONTEXT,
					markCode,
				),
			]).tree,
		).toStrictEqual([['`', ['a', 'unquote', ['let', [['x', '1']], 'x']]]]);
	});

	it('the form handed in is not frozen', () => {
		const form = {
			kind: 'copied' as const,
			sexp: ['`', ['a', [',', 'b']]],
			from: '$.0',
			flag: null,
		};

		expandQuasiquote(form, CONTEXT, markCode);

		expect(Object.isFrozen(form)).toBe(false);
	});

	it('the form’s sexp array and its nested arrays are not frozen', () => {
		const template = ['a', [',', 'b']];
		const sexp = ['`', template];

		expandQuasiquote(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			CONTEXT,
			markCode,
		);

		expect([
			Object.isFrozen(sexp),
			Object.isFrozen(template),
			Object.isFrozen(template[1]),
		]).toStrictEqual([false, false, false]);
	});

	it('an unchanged form’s sexp array and its nested array are not frozen', () => {
		const template = ['a', 'b'];
		const sexp = ['`', template];

		expandQuasiquote(
			{ kind: 'copied', sexp, from: '$.0', flag: null },
			CONTEXT,
			markCode,
		);

		expect([Object.isFrozen(sexp), Object.isFrozen(template)]).toStrictEqual([
			false,
			false,
		]);
	});

	it('a copied leaf is not a two-item form → flagged malformed, head null', () => {
		expect(
			projectPieces([
				expandQuasiquote(
					{ kind: 'copied', sexp: '`', from: '$.0', flag: null },
					CONTEXT,
					markCode,
				),
			]).flags,
		).toStrictEqual([
			{ path: '$.0', from: '$.0', head: null, reason: 'malformed' },
		]);
	});

	it('a minted leaf is not a two-item form → the same piece', () => {
		const form: Piece = {
			kind: 'minted',
			text: '`',
			origin: { from: '$.0', rule: 'let' },
		};

		expect(expandQuasiquote(form, CONTEXT, markCode)).toBe(form);
	});

	it('the context handed in is not frozen', () => {
		const context: WalkContext = { avoid: {}, forms: {} };

		expandQuasiquote(
			{
				kind: 'copied',
				sexp: ['`', ['a', [',', 'b']]],
				from: '$.0',
				flag: null,
			},
			context,
			markCode,
		);

		expect(Object.isFrozen(context)).toBe(false);
	});
});
