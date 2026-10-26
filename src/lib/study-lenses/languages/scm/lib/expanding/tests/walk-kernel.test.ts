import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import type { SexpPath } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';
import walkKernel from '../walk-kernel.js';

/*
 * WHY the stand-in walks: `expandCode` and `expandBody` are the design's
 * parameter seam (the walk is passed in so no file imports it back). The code
 * stand-in wraps what it is given in `(CODE …)`; the body stand-in wraps each
 * body form in `(BODY <from> …)`, so a test sees exactly what reached each
 * walk, and with which written path.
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

function markBody(body: readonly Piece[], from: SexpPath): readonly Piece[] {
	return body.map((piece) => ({
		kind: 'built',
		items: [
			{ kind: 'minted', text: 'BODY', origin: { from: '$.9', rule: 'let' } },
			{ kind: 'minted', text: from, origin: { from: '$.9', rule: 'let' } },
			piece,
		],
		origin: { from: '$.9', rule: 'let' },
	}));
}

function sameCode(piece: Piece): Piece {
	return piece;
}

function sameBody(body: readonly Piece[]): readonly Piece[] {
	return body;
}

const CONTEXT: WalkContext = { avoid: collectLeaves([]), forms: {} };

function copiedForm(source: string): Piece {
	return {
		kind: 'copied',
		sexp: skim(source).tree[0] ?? [],
		from: '$.0',
		flag: null,
	};
}

describe('walkKernel', () => {
	describe('quote: the datum is never walked (R7RS § 4.1.2)', () => {
		it.each([['(quote (a (let ((x 1)) x)))'], ["'(let ((a 1)) a)"], ["'."]])(
			'%s → the same piece',
			(source) => {
				const form = copiedForm(source);

				expect(walkKernel(form, CONTEXT, markCode, markBody)).toBe(form);
			},
		);
	});

	describe('lambda: formals kept, body to expandBody (R7RS § 4.1.4)', () => {
		it.each([
			['(lambda (x) (f x))', [['lambda', ['x'], ['BODY', '$.0', ['f', 'x']]]]],
			[
				'(lambda args a b)',
				[['lambda', 'args', ['BODY', '$.0', 'a'], ['BODY', '$.0', 'b']]],
			],
			[
				'(lambda (a . r) r)',
				[['lambda', ['a', '.', 'r'], ['BODY', '$.0', 'r']]],
			],
			[
				'(lambda () (define y 1) y)',
				[
					[
						'lambda',
						[],
						['BODY', '$.0', ['define', 'y', '1']],
						['BODY', '$.0', 'y'],
					],
				],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces([
					walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('if: each item after the head is an expression (R7RS § 4.1.5)', () => {
		it.each([
			['(if a b)', [['if', ['CODE', 'a'], ['CODE', 'b']]]],
			[
				'(if (f a) b (g c))',
				[['if', ['CODE', ['f', 'a']], ['CODE', 'b'], ['CODE', ['g', 'c']]]],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces([
					walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('define: a variable definition, the name kept (R7RS § 5.3.1)', () => {
		it.each([
			['(define x (f 1))', [['define', 'x', ['CODE', ['f', '1']]]]],
			['(define x 1)', [['define', 'x', ['CODE', '1']]]],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces([
					walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('set!: the name kept (R7RS § 4.1.6)', () => {
		it('(set! x (f 1)) → the expression handed on', () => {
			expect(
				projectPieces([
					walkKernel(copiedForm('(set! x (f 1))'), CONTEXT, markCode, markBody),
				]).tree,
			).toStrictEqual([['set!', 'x', ['CODE', ['f', '1']]]]);
		});
	});

	describe('begin: each item after the head (R7RS § 4.2.3)', () => {
		it.each([
			['(begin a)', [['begin', ['CODE', 'a']]]],
			[
				'(begin a (define x 1))',
				[['begin', ['CODE', 'a'], ['CODE', ['define', 'x', '1']]]],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces([
					walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('a copied form whose shape does not match → flagged malformed', () => {
		it.each([
			['(quote)', 'quote'],
			['(quote a b)', 'quote'],
			['(lambda)', 'lambda'],
			['(lambda (x))', 'lambda'],
			['(lambda (x .) x)', 'lambda'],
			['(lambda (. x) x)', 'lambda'],
			['(lambda ((x)) x)', 'lambda'],
			['(lambda (x) (define y 1))', 'lambda'],
			['(lambda (x) x (define y 1))', 'lambda'],
			['(lambda (x) .)', 'lambda'],
			['(if)', 'if'],
			['(if a)', 'if'],
			['(if a b c d)', 'if'],
			['(if a .)', 'if'],
			['(if . a)', 'if'],
			['(define)', 'define'],
			['(define x)', 'define'],
			['(define x 1 2)', 'define'],
			['(define . 1)', 'define'],
			['(define x .)', 'define'],
			['(define (f) 1)', 'define'],
			['(set! x)', 'set!'],
			['(set! x 1 2)', 'set!'],
			['(set! (x) 1)', 'set!'],
			['(set! . 1)', 'set!'],
			['(set! x .)', 'set!'],
			['(begin)', 'begin'],
			['(begin a .)', 'begin'],
		])('%s → one malformed flag, head %s', (source, head) => {
			expect(
				projectPieces([
					walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
				]).flags,
			).toStrictEqual([
				{ path: '$.0', from: '$.0', head, reason: 'malformed' },
			]);
		});

		it.each([['(lambda (x))'], ['(if a .)'], ['(begin)']])(
			'%s → the tree as written, nothing walked',
			(source) => {
				expect(
					projectPieces([
						walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
					]).tree,
				).toStrictEqual(skim(source).tree);
			},
		);

		it.each([['x'], ['()'], ['((lambda (x) x) 1)'], ['((f) x 1)']])(
			'%s, a leaf, (), or a branch whose first item is not a kernel leaf → a copied one comes back flagged malformed, head null',
			(source) => {
				expect(
					projectPieces([
						walkKernel(copiedForm(source), CONTEXT, markCode, markBody),
					]).flags,
				).toStrictEqual([
					{ path: '$.0', from: '$.0', head: null, reason: 'malformed' },
				]);
			},
		);

		it('(if a .) → nothing in it is handed to expandCode', () => {
			expect(() =>
				walkKernel(
					copiedForm('(if a .)'),
					CONTEXT,
					() => {
						throw new Error('expandCode was called');
					},
					markBody,
				),
			).not.toThrow();
		});
	});

	describe('the context passed in is the one handed on', () => {
		function markCodeWithContext(piece: Piece, context: WalkContext): Piece {
			return context === CONTEXT ? markCode(piece) : piece;
		}

		function markBodyWithContext(
			body: readonly Piece[],
			from: SexpPath,
			context: WalkContext,
		): readonly Piece[] {
			return context === CONTEXT ? markBody(body, from) : body;
		}

		it.each([
			['(if a b)', [['if', ['CODE', 'a'], ['CODE', 'b']]]],
			['(lambda (x) x)', [['lambda', ['x'], ['BODY', '$.0', 'x']]]],
		])(
			'%s → handed to expandCode(item, context) and expandBody(body, F, context, expandCode) as given → %o',
			(source, tree) => {
				expect(
					projectPieces([
						walkKernel(
							copiedForm(source),
							CONTEXT,
							markCodeWithContext,
							markBodyWithContext,
						),
					]).tree,
				).toStrictEqual(tree);
			},
		);
	});

	describe('a built form', () => {
		const builtLambda: Piece = {
			kind: 'built',
			items: [
				{
					kind: 'minted',
					text: 'lambda',
					origin: { from: '$.3', rule: 'let' },
				},
				{ kind: 'copied', sexp: ['x'], from: '$.3.1', flag: null },
				{ kind: 'copied', sexp: ['f', 'x'], from: '$.3.2', flag: null },
			],
			origin: { from: '$.3', rule: 'let' },
		};

		it('its body is handed on with its origin.from', () => {
			expect(
				projectPieces([walkKernel(builtLambda, CONTEXT, markCode, markBody)])
					.tree,
			).toStrictEqual([['lambda', ['x'], ['BODY', '$.3', ['f', 'x']]]]);
		});

		it('a changed built form keeps its own origin', () => {
			expect(
				projectPieces([walkKernel(builtLambda, CONTEXT, markCode, markBody)])
					.provenance['$.0'],
			).toStrictEqual({ from: '$.3', rule: 'let' });
		});

		it('a malformed built form → the same piece, unflagged', () => {
			const builtIf: Piece = {
				kind: 'built',
				items: [
					{ kind: 'minted', text: 'if', origin: { from: '$.3', rule: 'when' } },
				],
				origin: { from: '$.3', rule: 'when' },
			};

			expect(walkKernel(builtIf, CONTEXT, markCode, markBody)).toBe(builtIf);
		});
	});

	describe('what comes back', () => {
		it.each([
			['(lambda (x) (f x))'],
			['(if a b c)'],
			['(define x 1)'],
			['(set! x 1)'],
			['(begin a b)'],
		])('%s, parts handed back unchanged → the same piece', (source) => {
			const form = copiedForm(source);

			expect(walkKernel(form, CONTEXT, sameCode, sameBody)).toBe(form);
		});

		it('a new body array of the same pieces is a changed part ("the body array included")', () => {
			const form = copiedForm('(lambda (x) x)');

			expect(walkKernel(form, CONTEXT, sameCode, (body) => [...body])).not.toBe(
				form,
			);
		});

		it('one changed part among unchanged ones → a new form', () => {
			const form = copiedForm('(begin a b)');

			expect(
				walkKernel(
					form,
					CONTEXT,
					(piece) =>
						piece.kind === 'copied' && piece.sexp === 'b'
							? markCode(piece)
							: piece,
					sameBody,
				),
			).not.toBe(form);
		});

		it('a changed written form keeps its own path, rule null', () => {
			expect(
				projectPieces([
					walkKernel(copiedForm('(if a b)'), CONTEXT, markCode, markBody),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: null });
		});

		it('a kept formals list stays copied from its path', () => {
			expect(
				projectPieces([
					walkKernel(copiedForm('(lambda (x) x)'), CONTEXT, markCode, markBody),
				]).provenance['$.0.1.0'],
			).toStrictEqual({ from: '$.0.1.0', rule: null });
		});

		it('the head leaf stays copied from its path', () => {
			expect(
				projectPieces([
					walkKernel(copiedForm('(set! x 1)'), CONTEXT, markCode, markBody),
				]).provenance['$.0.0'],
			).toStrictEqual({ from: '$.0.0', rule: null });
		});

		it('a well-formed form → no flags', () => {
			expect(
				projectPieces([
					walkKernel(copiedForm('(if a b)'), CONTEXT, markCode, markBody),
				]).flags,
			).toStrictEqual([]);
		});
	});

	describe('nothing handed in is frozen or mutated', () => {
		it('a hand-built unfrozen form: its sexp and a nested array stay unfrozen', () => {
			const sexp = ['if', ['f', 'a'], 'b'];
			walkKernel(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				CONTEXT,
				markCode,
				markBody,
			);

			expect([Object.isFrozen(sexp), Object.isFrozen(sexp[1])]).toStrictEqual([
				false,
				false,
			]);
		});

		it('a hand-built unfrozen form is not mutated', () => {
			const sexp = ['lambda', ['x'], ['f', 'x']];
			walkKernel(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				CONTEXT,
				markCode,
				markBody,
			);

			expect(sexp).toStrictEqual(['lambda', ['x'], ['f', 'x']]);
		});

		it('a malformed hand-built form: its sexp stays unfrozen', () => {
			const sexp = ['if', 'a'];
			walkKernel(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				CONTEXT,
				markCode,
				markBody,
			);

			expect(Object.isFrozen(sexp)).toBe(false);
		});

		it('a malformed piece handed in keeps its flag null', () => {
			const piece = {
				kind: 'copied' as const,
				sexp: ['if', 'a'],
				from: '$.0',
				flag: null,
			};
			walkKernel(piece, CONTEXT, markCode, markBody);

			expect(piece.flag).toBe(null);
		});
	});
});
