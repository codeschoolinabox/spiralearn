import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import type { SexpPath } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import type ExpandBodyCode from '../types/expand-body-code.js';
import type ExpandCode from '../types/expand-code.js';
import type Piece from '../types/piece.js';
import type RuleName from '../types/rule-name.js';
import type WalkContext from '../types/walk-context.js';
import walkPositions from '../walk-positions.js';

/*
 * WHY the stand-in walks: `expandCode` and `expandBody` are the design's
 * parameter seam (the walk is passed in so no file imports it back). The code
 * stand-in wraps what it is given in `(CODE …)`; the body stand-in wraps each
 * body form in `(BODY <from> …)`, so a test sees exactly what reached each
 * walk, and with which written path. A binder, a `case` datum or a formals
 * list never appears inside `CODE`.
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

/* WHY: marks only when handed the very context the test passed in. */
function markCodeIfContext(expected: WalkContext): ExpandCode {
	return function markWith(piece: Piece, context: WalkContext): Piece {
		return context === expected ? markCode(piece) : piece;
	};
}

function markBodyIfContext(expected: WalkContext): ExpandBodyCode {
	return function markWith(
		body: readonly Piece[],
		from: SexpPath,
		context: WalkContext,
	): readonly Piece[] {
		return context === expected ? markBody(body, from) : body;
	};
}

function sameCode(piece: Piece): Piece {
	return piece;
}

function sameBody(body: readonly Piece[]): readonly Piece[] {
	return body;
}

function copiedForm(source: string): Piece {
	return {
		kind: 'copied',
		sexp: skim(source).tree[0] ?? [],
		from: '$.0',
		flag: null,
	};
}

function contextOf(source: string): WalkContext {
	return { avoid: collectLeaves([copiedForm(source)]), forms: {} };
}

describe('walkPositions', () => {
	describe('each rule, by its positions (R7RS § 7.3)', () => {
		it.each<[RuleName, string, unknown]>([
			[
				'let',
				'(let ((x (f 1)) (y 2)) (g x))',
				[
					[
						'let',
						[
							['x', ['CODE', ['f', '1']]],
							['y', ['CODE', '2']],
						],
						['BODY', '$.0', ['g', 'x']],
					],
				],
			],
			['let', '(let () a)', [['let', [], ['BODY', '$.0', 'a']]]],
			[
				'let*',
				'(let* ((x 1)) x)',
				[['let*', [['x', ['CODE', '1']]], ['BODY', '$.0', 'x']]],
			],
			[
				'letrec',
				'(letrec ((f (lambda () 1))) (f))',
				[
					[
						'letrec',
						[['f', ['CODE', ['lambda', [], '1']]]],
						['BODY', '$.0', ['f']],
					],
				],
			],
			[
				'letrec*',
				'(letrec* ((a 1) (b a)) b)',
				[
					[
						'letrec*',
						[
							['a', ['CODE', '1']],
							['b', ['CODE', 'a']],
						],
						['BODY', '$.0', 'b'],
					],
				],
			],
			[
				'named-let',
				'(let loop ((i 0)) (loop i))',
				[
					[
						'let',
						'loop',
						[['i', ['CODE', '0']]],
						['BODY', '$.0', ['loop', 'i']],
					],
				],
			],
			[
				'define-procedure',
				'(define (f x) (g x))',
				[['define', ['f', 'x'], ['BODY', '$.0', ['g', 'x']]]],
			],
			[
				'define-procedure',
				'(define (f . args) args)',
				[['define', ['f', '.', 'args'], ['BODY', '$.0', 'args']]],
			],
			[
				'cond',
				'(cond (a b c) (d => e) (else f))',
				[
					[
						'cond',
						[
							['CODE', 'a'],
							['CODE', 'b'],
							['CODE', 'c'],
						],
						[['CODE', 'd'], '=>', ['CODE', 'e']],
						['else', ['CODE', 'f']],
					],
				],
			],
			['cond', '(cond (a))', [['cond', [['CODE', 'a']]]]],
			[
				'cond',
				'(cond (=> x))',
				[
					[
						'cond',
						[
							['CODE', '=>'],
							['CODE', 'x'],
						],
					],
				],
			],
			[
				'cond',
				'(cond (a b =>))',
				[
					[
						'cond',
						[
							['CODE', 'a'],
							['CODE', 'b'],
							['CODE', '=>'],
						],
					],
				],
			],
			[
				'cond',
				'(cond (a else))',
				[
					[
						'cond',
						[
							['CODE', 'a'],
							['CODE', 'else'],
						],
					],
				],
			],
			[
				'case',
				'(case k ((1) a =>))',
				[['case', ['CODE', 'k'], [['1'], ['CODE', 'a'], ['CODE', '=>']]]],
			],
			[
				'case',
				'(case (k) ((1 2) a) ((x) => f) (else b))',
				[
					[
						'case',
						['CODE', ['k']],
						[
							['1', '2'],
							['CODE', 'a'],
						],
						[['x'], '=>', ['CODE', 'f']],
						['else', ['CODE', 'b']],
					],
				],
			],
			[
				'case',
				'(case k (else => f))',
				[['case', ['CODE', 'k'], ['else', '=>', ['CODE', 'f']]]],
			],
			['and', '(and a b)', [['and', ['CODE', 'a'], ['CODE', 'b']]]],
			['or', '(or a)', [['or', ['CODE', 'a']]]],
			[
				'when',
				'(when t a b)',
				[['when', ['CODE', 't'], ['CODE', 'a'], ['CODE', 'b']]],
			],
			['unless', '(unless t a)', [['unless', ['CODE', 't'], ['CODE', 'a']]]],
			[
				'do',
				'(do ((i 0 (+ i 1)) (acc 1)) ((= i 3) acc) (display i))',
				[
					[
						'do',
						[
							['i', ['CODE', '0'], ['CODE', ['+', 'i', '1']]],
							['acc', ['CODE', '1']],
						],
						[
							['CODE', ['=', 'i', '3']],
							['CODE', 'acc'],
						],
						['CODE', ['display', 'i']],
					],
				],
			],
			[
				'do',
				'(do ((i 0)) ((f i)))',
				[['do', [['i', ['CODE', '0']]], [['CODE', ['f', 'i']]]]],
			],
		])('%s: %s → %o', (rule, source, tree) => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm(source),
						rule,
						contextOf(source),
						markCode,
						markBody,
					),
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('a copied form its rule rejects → flagged malformed, nothing walked', () => {
		it.each<[RuleName, string, string]>([
			['let', '(let x)', 'let'],
			['let', '(let ((x)) x)', 'let'],
			['let', '(let ((x 1)))', 'let'],
			['let', '(let ((x 1)) (define y 2))', 'let'],
			['named-let', '(let loop)', 'let'],
			['let*', '(let* x)', 'let*'],
			['letrec', '(letrec ((x 1)))', 'letrec'],
			['letrec*', '(letrec* ((x . 1)) x)', 'letrec*'],
			['define-procedure', '(define (f))', 'define'],
			['define-procedure', '(define (. x) 1)', 'define'],
			['cond', '(cond (else 1) (a 2))', 'cond'],
			['cond', '(cond a)', 'cond'],
			['case', '(case)', 'case'],
			['case', '(case k ((1 . 2) a))', 'case'],
			['and', '(and a . b)', 'and'],
			['or', '(or . a)', 'or'],
			['when', '(when t)', 'when'],
			['unless', '(unless)', 'unless'],
			['do', '(do ((i 0)))', 'do'],
		])('%s: %s → one malformed flag, head %s', (rule, source, head) => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm(source),
						rule,
						contextOf(source),
						markCode,
						markBody,
					),
				]).flags,
			).toStrictEqual([
				{ path: '$.0', from: '$.0', head, reason: 'malformed' },
			]);
		});

		it.each<[RuleName, string]>([
			['let', '(let ((x)) (f x))'],
			['cond', '(cond (else (f 1)) (a 2))'],
		])('%s: %s → the tree as written', (rule, source) => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm(source),
						rule,
						contextOf(source),
						markCode,
						markBody,
					),
				]).tree,
			).toStrictEqual(skim(source).tree);
		});
	});

	describe('a built form', () => {
		const builtLet: Piece = {
			kind: 'built',
			items: [
				{ kind: 'minted', text: 'let', origin: { from: '$.3', rule: 'case' } },
				{ kind: 'copied', sexp: [['k', ['f']]], from: '$.3.1', flag: null },
				{ kind: 'copied', sexp: 'k', from: '$.3.2', flag: null },
			],
			origin: { from: '$.3', rule: 'case' },
		};

		it('its body is handed on with its origin.from', () => {
			expect(
				projectPieces([
					walkPositions(
						builtLet,
						'let',
						contextOf('(f k)'),
						markCode,
						markBody,
					),
				]).tree,
			).toStrictEqual([
				['let', [['k', ['CODE', ['f']]]], ['BODY', '$.3', 'k']],
			]);
		});

		it('a changed built form keeps its own origin', () => {
			expect(
				projectPieces([
					walkPositions(
						builtLet,
						'let',
						contextOf('(f k)'),
						markCode,
						markBody,
					),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.3', rule: 'case' });
		});

		it('a malformed built form → the same piece, unflagged', () => {
			const builtAnd: Piece = {
				kind: 'built',
				items: [
					{ kind: 'minted', text: 'when', origin: { from: '$.3', rule: 'do' } },
				],
				origin: { from: '$.3', rule: 'do' },
			};

			expect(
				walkPositions(builtAnd, 'when', contextOf('x'), markCode, markBody),
			).toBe(builtAnd);
		});
	});

	describe('what comes back', () => {
		it.each<[RuleName, string]>([
			['let', '(let ((x 1)) x)'],
			['named-let', '(let loop ((i 0)) i)'],
			['define-procedure', '(define (f x) x)'],
			['cond', '(cond (a => b) (else c))'],
			['case', '(case k ((1) a) (else b))'],
			['and', '(and)'],
			['do', '(do ((i 0 i)) (t) c)'],
		])(
			'%s: %s, parts handed back unchanged → the same piece',
			(rule, source) => {
				const form = copiedForm(source);

				expect(
					walkPositions(form, rule, contextOf(source), sameCode, sameBody),
				).toBe(form);
			},
		);

		it('a new body array of the same pieces is a changed part', () => {
			const form = copiedForm('(let ((x 1)) x)');

			expect(
				walkPositions(
					form,
					'let',
					contextOf('(let ((x 1)) x)'),
					sameCode,
					(body) => [...body],
				),
			).not.toBe(form);
		});

		it.each<[RuleName, string, unknown]>([
			['let', '(let ((x 1)) x)', [['let', [['x', ['CODE', '1']]], 'x']]],
			[
				'named-let',
				'(let loop ((i 0)) i)',
				[['let', 'loop', [['i', ['CODE', '0']]], 'i']],
			],
		])(
			'%s: %s, a changed binding and the body handed back unchanged → a changed form',
			(rule, source, tree) => {
				expect(
					projectPieces([
						walkPositions(
							copiedForm(source),
							rule,
							contextOf(source),
							markCode,
							sameBody,
						),
					]).tree,
				).toStrictEqual(tree);
			},
		);

		it('expandCode and expandBody are handed the context passed in', () => {
			const context = contextOf('(let ((x 1)) x)');

			expect(
				projectPieces([
					walkPositions(
						copiedForm('(let ((x 1)) x)'),
						'let',
						context,
						markCodeIfContext(context),
						markBodyIfContext(context),
					),
				]).tree,
			).toStrictEqual([['let', [['x', ['CODE', '1']]], ['BODY', '$.0', 'x']]]);
		});

		it('a changed written form keeps its own path, rule null', () => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm('(and a b)'),
						'and',
						contextOf('(and a b)'),
						markCode,
						markBody,
					),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: null });
		});

		it('a changed binding keeps its own path, rule null', () => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm('(let ((x 1)) x)'),
						'let',
						contextOf('(let ((x 1)) x)'),
						markCode,
						markBody,
					),
				]).provenance['$.0.1.0'],
			).toStrictEqual({ from: '$.0.1.0', rule: null });
		});

		it('a kept binder stays copied from its path', () => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm('(let ((x 1)) x)'),
						'let',
						contextOf('(let ((x 1)) x)'),
						markCode,
						markBody,
					),
				]).provenance['$.0.1.0.0'],
			).toStrictEqual({ from: '$.0.1.0.0', rule: null });
		});

		it('a kept case datum stays copied from its path', () => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm('(case k ((1) a))'),
						'case',
						contextOf('(case k ((1) a))'),
						markCode,
						markBody,
					),
				]).provenance['$.0.2.0.0'],
			).toStrictEqual({ from: '$.0.2.0.0', rule: null });
		});

		it('a well-formed form → no flags', () => {
			expect(
				projectPieces([
					walkPositions(
						copiedForm('(when t a)'),
						'when',
						contextOf('(when t a)'),
						markCode,
						markBody,
					),
				]).flags,
			).toStrictEqual([]);
		});
	});

	describe('nothing handed in is frozen or mutated', () => {
		it('a hand-built unfrozen form: its sexp, binding list and a binding stay unfrozen', () => {
			const bindings = [['x', ['f', '1']]];
			const sexp = ['let', bindings, 'x'];
			walkPositions(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				'let',
				contextOf('(let ((x (f 1))) x)'),
				markCode,
				markBody,
			);

			expect([
				Object.isFrozen(sexp),
				Object.isFrozen(bindings),
				Object.isFrozen(bindings[0]),
			]).toStrictEqual([false, false, false]);
		});

		it('a hand-built unfrozen form is not mutated', () => {
			const sexp = ['cond', ['a', 'b'], ['else', 'c']];
			walkPositions(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				'cond',
				contextOf('(cond (a b) (else c))'),
				markCode,
				markBody,
			);

			expect(sexp).toStrictEqual(['cond', ['a', 'b'], ['else', 'c']]);
		});

		it('a malformed piece handed in keeps its flag null', () => {
			const piece = {
				kind: 'copied' as const,
				sexp: ['let', 'x'],
				from: '$.0',
				flag: null,
			};
			walkPositions(
				piece,
				'named-let',
				contextOf('(let x)'),
				markCode,
				markBody,
			);

			expect(piece.flag).toBe(null);
		});
	});
});
