import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import expandSexp from '../expand-sexp.js';
import projectPieces from '../project-pieces.js';
import RULE_NAMES from '../rule-names.js';
import type Piece from '../types/piece.js';
import type RuleName from '../types/rule-name.js';
import type WalkContext from '../types/walk-context.js';

function copiedForm(source: string): Piece {
	return {
		kind: 'copied',
		sexp: skim(source).tree[0] ?? [],
		from: '$.0',
		flag: null,
	};
}

/** The walk context for `source`, admitting `forms` (every rule by default). */
function contextOf(
	source: string,
	forms: readonly RuleName[] = RULE_NAMES,
): WalkContext {
	return {
		avoid: collectLeaves([copiedForm(source)]),
		forms: Object.assign(
			Object.create(null),
			Object.fromEntries(forms.map((rule) => [rule, true])),
		),
	};
}

function expandTree(source: string, forms?: readonly RuleName[]): unknown {
	return projectPieces([
		expandSexp(copiedForm(source), contextOf(source, forms)),
	]).tree;
}

function expandFlags(source: string, forms?: readonly RuleName[]): unknown {
	return projectPieces([
		expandSexp(copiedForm(source), contextOf(source, forms)),
	]).flags;
}

describe('expandSexp', () => {
	describe('1. a leaf', () => {
		it.each([['x'], ['#t'], ['"a b"'], ['toString']])(
			'%s → the same piece',
			(source) => {
				const form = copiedForm(source);

				expect(expandSexp(form, contextOf(source))).toBe(form);
			},
		);

		it('the leaf . → flagged malformed, head null (README: malformed form)', () => {
			expect(expandFlags('.')).toStrictEqual([
				{ path: '$.0', from: '$.0', head: null, reason: 'malformed' },
			]);
		});
	});

	describe('2. an admitted rule: rewritten to a fixed point (R7RS § 7.3)', () => {
		it.each([
			['(let ((x 1)) (+ x 1))', [[['lambda', ['x'], ['+', 'x', '1']], '1']]],
			['(and a b)', [['if', 'a', 'b', '#f']]],
			['(when t a)', [['if', 't', ['begin', 'a']]]],
			['(let* ((x 1)) x)', [[['lambda', ['x'], [['lambda', [], 'x']]], '1']]],
			[
				'(define (f x) (let ((y x)) y))',
				[['define', 'f', ['lambda', ['x'], [['lambda', ['y'], 'y'], 'x']]]],
			],
			[
				'(let loop ((i 0)) (loop i))',
				[
					[
						[
							[
								'lambda',
								['loop'],
								[
									['lambda', ['temp'], ['set!', 'loop', 'temp']],
									['lambda', ['i'], ['loop', 'i']],
								],
								[['lambda', [], 'loop']],
							],
							'<undefined>',
						],
						'0',
					],
				],
			],
			[
				'(letrec ((f (lambda () 1))) (f))',
				[
					[
						[
							'lambda',
							['f'],
							[
								['lambda', ['temp'], ['set!', 'f', 'temp']],
								['lambda', [], '1'],
							],
							[['lambda', [], ['f']]],
						],
						'<undefined>',
					],
				],
			],
			[
				'(letrec* ((a 1)) a)',
				[
					[
						['lambda', ['a'], ['set!', 'a', '1'], [['lambda', [], 'a']]],
						'<undefined>',
					],
				],
			],
			[
				'(case k ((1) a) (else b))',
				[['if', ['memv', 'k', ["'", ['1']]], ['begin', 'a'], ['begin', 'b']]],
			],
			[
				'(case (g) ((1) a))',
				[
					[
						[
							'lambda',
							['atom-key'],
							['if', ['memv', 'atom-key', ["'", ['1']]], ['begin', 'a']],
						],
						['g'],
					],
				],
			],
			[
				'(do ((i 0 (+ i 1))) ((= i 3) i))',
				[
					[
						[
							'lambda',
							['loop'],
							[
								['lambda', ['temp'], ['set!', 'loop', 'temp']],
								[
									'lambda',
									['i'],
									[
										'if',
										['=', 'i', '3'],
										['begin', ['if', '#f', '#f'], 'i'],
										['begin', ['loop', ['+', 'i', '1']]],
									],
								],
							],
							[['lambda', [], ['loop', '0']]],
						],
						'<undefined>',
					],
				],
			],
			['(unless t a)', [['if', ['not', 't'], ['begin', 'a']]]],
			['(cond (a 1) (else 2))', [['if', 'a', ['begin', '1'], ['begin', '2']]]],
		])('%s → %o', (source, tree) => {
			expect(expandTree(source)).toStrictEqual(tree);
		});

		it('the rewritten form carries the written path and the rule', () => {
			expect(
				projectPieces([
					expandSexp(
						copiedForm('(let ((x 1)) (+ x 1))'),
						contextOf('(let ((x 1)) (+ x 1))'),
					),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: 'let' });
		});

		it('a written init keeps its input path', () => {
			expect(
				projectPieces([
					expandSexp(
						copiedForm('(let ((x 1)) (+ x 1))'),
						contextOf('(let ((x 1)) (+ x 1))'),
					),
				]).provenance['$.0.1'],
			).toStrictEqual({ from: '$.0.1.0.1', rule: null });
		});

		it.each([
			['(let x)', 'let'],
			['(cond)', 'cond'],
			['(define (f))', 'define'],
		])(
			'%s, its shape rejected → one malformed flag, head %s',
			(source, head) => {
				expect(expandFlags(source)).toStrictEqual([
					{ path: '$.0', from: '$.0', head, reason: 'malformed' },
				]);
			},
		);
	});

	describe('2. a rule not admitted: walked by its positions', () => {
		it('(let ((x (and a b))) x) under forms [and] → the let kept, its init expanded', () => {
			expect(expandTree('(let ((x (and a b))) x)', ['and'])).toStrictEqual([
				['let', [['x', ['if', 'a', 'b', '#f']]], 'x'],
			]);
		});

		it('(let x) under forms [] → one malformed flag', () => {
			expect(expandFlags('(let x)', [])).toStrictEqual([
				{ path: '$.0', from: '$.0', head: 'let', reason: 'malformed' },
			]);
		});

		it('(let loop ((i 0)) i) under forms [let] → named let is its own name: the same piece', () => {
			const form = copiedForm('(let loop ((i 0)) i)');

			expect(expandSexp(form, contextOf('(let loop ((i 0)) i)', ['let']))).toBe(
				form,
			);
		});

		it('(case (f) ((1) a)) under forms [case] → the let case introduces stays as written', () => {
			expect(expandTree('(case (f) ((1) a))', ['case'])).toStrictEqual([
				[
					'let',
					[['atom-key', ['f']]],
					['if', ['memv', 'atom-key', ["'", ['1']]], ['begin', 'a']],
				],
			]);
		});

		it('(let* ((x 1)) x) under forms [let*] → the lets let* introduces stay as written', () => {
			expect(expandTree('(let* ((x 1)) x)', ['let*'])).toStrictEqual([
				['let', [['x', '1']], ['let', [], 'x']],
			]);
		});

		it('nothing admitted, nothing changed → the same piece', () => {
			const source = '(let ((x (and a b))) (cond (x 1) (else 2)))';
			const form = copiedForm(source);

			expect(expandSexp(form, contextOf(source, []))).toBe(form);
		});
	});

	describe('2. scan-out: a body’s definitions (R7RS § 5.3.2)', () => {
		it('(lambda () (define y 2) y) → the letrec* expanded in place', () => {
			expect(expandTree('(lambda () (define y 2) y)')).toStrictEqual([
				[
					'lambda',
					[],
					[
						['lambda', ['y'], ['set!', 'y', '2'], [['lambda', [], 'y']]],
						'<undefined>',
					],
				],
			]);
		});

		it('an unknown-headed definition → no scan, that definition flagged alone', () => {
			expect(expandFlags('(lambda () (define-syntax s 1) s)')).toStrictEqual([
				{
					path: '$.0.2',
					from: '$.0.2',
					head: 'define-syntax',
					reason: 'unknown-keyword',
				},
			]);
		});
	});

	describe('3. the quasiquote heads (R7RS § 4.2.8)', () => {
		it('level-0 code is expanded', () => {
			expect(expandTree('`(a ,(let ((x 1)) x))')).toStrictEqual([
				['`', ['a', [',', [['lambda', ['x'], 'x'], '1']]]],
			]);
		});

		it('the long head quasiquote → level-0 code expanded alike', () => {
			expect(
				expandTree('(quasiquote (a (unquote (let ((x 1)) x))))'),
			).toStrictEqual([
				['quasiquote', ['a', ['unquote', [['lambda', ['x'], 'x'], '1']]]],
			]);
		});

		it.each([
			[',x', ','],
			['(unquote x)', 'unquote'],
			[',@x', ',@'],
			['(unquote-splicing x)', 'unquote-splicing'],
		])(
			'%s, an unquote outside any quasiquote → malformed, head %s',
			(source, head) => {
				expect(expandFlags(source)).toStrictEqual([
					{ path: '$.0', from: '$.0', head, reason: 'malformed' },
				]);
			},
		);
	});

	describe('4. the kernel', () => {
		it('(if (and a b) c) → its test expanded', () => {
			expect(expandTree('(if (and a b) c)')).toStrictEqual([
				['if', ['if', 'a', 'b', '#f'], 'c'],
			]);
		});

		it("'(let ((a 1)) a) → quoted data never walked: the same piece", () => {
			const form = copiedForm("'(let ((a 1)) a)");

			expect(expandSexp(form, contextOf("'(let ((a 1)) a)"))).toBe(form);
		});

		it('(if a .) → one malformed flag', () => {
			expect(expandFlags('(if a .)')).toStrictEqual([
				{ path: '$.0', from: '$.0', head: 'if', reason: 'malformed' },
			]);
		});
	});

	describe('5. every unknown keyword (unknown-keywords.ts)', () => {
		it.each([
			['define-syntax'],
			['let-syntax'],
			['letrec-syntax'],
			['syntax-rules'],
			['syntax-error'],
			['define-record-type'],
			['define-values'],
			['let-values'],
			['let*-values'],
			['case-lambda'],
			['parameterize'],
			['guard'],
			['delay'],
			['delay-force'],
			['cons-stream'],
			['named-lambda'],
			['fluid-let'],
			['cond-expand'],
			['include'],
			['include-ci'],
			['import'],
			['define-library'],
		])('(%s (let ((x 1)) x)) → one unknown-keyword flag', (keyword) => {
			expect(expandFlags(`(${keyword} (let ((x 1)) x))`)).toStrictEqual([
				{ path: '$.0', from: '$.0', head: keyword, reason: 'unknown-keyword' },
			]);
		});
	});

	describe('5. an unknown keyword: verbatim, flagged, nothing walked', () => {
		const source =
			'(define-syntax swap! (syntax-rules () ((_ a b) (let ((tmp a)) tmp))))';

		it('→ the tree as written', () => {
			expect(expandTree(source)).toStrictEqual(skim(source).tree);
		});

		it('→ one unknown-keyword flag', () => {
			expect(expandFlags(source)).toStrictEqual([
				{
					path: '$.0',
					from: '$.0',
					head: 'define-syntax',
					reason: 'unknown-keyword',
				},
			]);
		});
	});

	describe('6. an application', () => {
		it.each([
			['(f (let ((x 1)) x))', [['f', [['lambda', ['x'], 'x'], '1']]]],
			['((let () f) a)', [[[['lambda', [], 'f']], 'a']]],
		])('%s → each item expanded: %o', (source, tree) => {
			expect(expandTree(source)).toStrictEqual(tree);
		});

		it.each([['()'], ['(f a b)'], ['(toString a)'], ['((g) a)'], ['(null a)']])(
			'%s, nothing to expand → the same piece',
			(source) => {
				const form = copiedForm(source);

				expect(expandSexp(form, contextOf(source))).toBe(form);
			},
		);

		it('() → no flags', () => {
			expect(expandFlags('()')).toStrictEqual([]);
		});

		it('(f a . b) → malformed, nothing walked (README: malformed form)', () => {
			expect(expandFlags('(f (let ((x 1)) x) . b)')).toStrictEqual([
				{ path: '$.0', from: '$.0', head: 'f', reason: 'malformed' },
			]);
		});

		it('(f (let x) (g . y)) → two flags, in output-path order', () => {
			expect(expandFlags('(f (let x) (g . y))')).toStrictEqual([
				{ path: '$.0.1', from: '$.0.1', head: 'let', reason: 'malformed' },
				{ path: '$.0.2', from: '$.0.2', head: 'g', reason: 'malformed' },
			]);
		});

		it('a changed application keeps its own path, rule null', () => {
			expect(
				projectPieces([
					expandSexp(copiedForm('(f (and a b))'), contextOf('(f (and a b))')),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: null });
		});

		it('a built application holding . → the same piece, unflagged', () => {
			const built: Piece = {
				kind: 'built',
				items: [
					{ kind: 'copied', sexp: 'f', from: '$.3.0', flag: null },
					{ kind: 'copied', sexp: '.', from: '$.3.1', flag: null },
					{ kind: 'copied', sexp: 'b', from: '$.3.2', flag: null },
				],
				origin: { from: '$.3', rule: 'let' },
			};

			expect(expandSexp(built, contextOf('x'))).toBe(built);
		});

		it('(delay . x) → an unknown keyword first: unknown-keyword, not malformed (step 5 before 6)', () => {
			expect(expandFlags('(delay . x)')).toStrictEqual([
				{ path: '$.0', from: '$.0', head: 'delay', reason: 'unknown-keyword' },
			]);
		});

		it('(f x (or a b)) → the fresh name avoids x, a leaf outside the rewritten form', () => {
			expect(expandTree('(f x (or a b))')).toStrictEqual([
				['f', 'x', [['lambda', ['x1'], ['if', 'x1', 'x1', 'b']], 'a']],
			]);
		});
	});

	describe('admission and the fixed point', () => {
		it('an inherited rule key does not admit the rule (own key only)', () => {
			const form = copiedForm('(let ((x 1)) x)');

			expect(
				expandSexp(form, {
					avoid: collectLeaves([form]),
					forms: Object.create({ let: true }),
				}),
			).toBe(form);
		});

		it('(let ((x (and a b))) x) → the rewritten form keeps the rule origin after its parts expand', () => {
			expect(
				projectPieces([
					expandSexp(
						copiedForm('(let ((x (and a b))) x)'),
						contextOf('(let ((x (and a b))) x)'),
					),
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: 'let' });
		});
	});

	describe('the context reaches every hand-off (JSDoc: expandSexp is the walk itself, handed to the walks as their expandCode)', () => {
		const orOfAB = [['lambda', ['x1'], ['if', 'x1', 'x1', 'b']], 'a'];

		it.each([
			[
				'walkKernel',
				'(lambda (x) (or a b))',
				undefined,
				[['lambda', ['x'], orOfAB]],
			],
			[
				'expandQuasiquote',
				'`(x ,(or a b))',
				undefined,
				[['`', ['x', [',', orOfAB]]]],
			],
			[
				'walkPositions',
				'(let ((x (or a b))) x)',
				['or'] as const,
				[
					[
						'let',
						[['x', ['let', [['x1', 'a']], ['if', 'x1', 'x1', 'b']]]],
						'x',
					],
				],
			],
			[
				'the recursion on a rewritten form',
				'(let ((x 1)) (or a b))',
				undefined,
				[[['lambda', ['x'], orOfAB], '1']],
			],
		])(
			'%s → the fresh name avoids x, a leaf outside the rewritten or',
			(_handOff, source, forms, tree) => {
				expect(expandTree(source, forms)).toStrictEqual(tree);
			},
		);
	});

	describe('nothing handed in is frozen or mutated', () => {
		it('a hand-built unfrozen form: its sexp and a nested array stay unfrozen', () => {
			const bindings = [['x', '1']];
			const inner = ['let', bindings, 'x'];
			const sexp = ['f', inner];
			expandSexp(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				contextOf('(f (let ((x 1)) x))'),
			);

			expect([
				Object.isFrozen(sexp),
				Object.isFrozen(inner),
				Object.isFrozen(bindings),
			]).toStrictEqual([false, false, false]);
		});

		it('a hand-built unfrozen form is not mutated', () => {
			const sexp = ['f', ['let', [['x', '1']], 'x'], ['let', 'x']];
			expandSexp(
				{ kind: 'copied', sexp, from: '$.0', flag: null },
				contextOf('(f (let ((x 1)) x) (let x))'),
			);

			expect(sexp).toStrictEqual([
				'f',
				['let', [['x', '1']], 'x'],
				['let', 'x'],
			]);
		});
	});
});
