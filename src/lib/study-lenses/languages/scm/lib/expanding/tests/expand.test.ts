import { describe, expect, it } from 'vitest';

import skimCons from '../../skimming/skim-cons.js';
import skim from '../../skimming/skim.js';
import type { SkimResult } from '../../skimming/types.js';
import expand from '../expand.js';
import type ExpandOptions from '../types/expand-options.js';
import type RuleName from '../types/rule-name.js';

/** An array of length 2 whose first slot is a hole and whose second is `and`. */
function withHole(): string[] {
	const forms: string[] = [];
	forms[1] = 'and';

	return forms;
}

describe('expand', () => {
	describe('zero: an empty program', () => {
		it('an empty program → an empty tree, no flags', () => {
			expect(expand(skim(''))).toMatchObject({ ok: true, tree: [], flags: [] });
		});

		it('an empty program → an empty provenance', () => {
			expect(
				Object.keys((expand(skim('')) as { provenance: object }).provenance),
			).toStrictEqual([]);
		});
	});

	describe('1. the guard: a call that is not a skim result throws', () => {
		it.each<[string, unknown]>([
			['null', null],
			['a string', '(a)'],
			['an empty object', {}],
			['ok not a boolean', { ok: 'yes', failures: [], tree: [] }],
			['failures not an array', { ok: true, failures: {}, tree: [] }],
			['tree not an array', { ok: true, failures: [], tree: 'a' }],
			['a number in the tree', { ok: true, failures: [], tree: [1] }],
			[
				'null deep in the tree',
				{ ok: true, failures: [], tree: [['a', null]] },
			],
			[
				'an object deep in the tree',
				{ ok: true, failures: [], tree: [['a', {}]] },
			],
			[
				'a function carrying ok, failures and tree',
				Object.assign(() => 0, { ok: true, failures: [], tree: [] }),
			],
			['a skimCons tree holding a proper list', skimCons('(a b)')],
			[
				'tree not an array, with a failure (the guard runs first)',
				{ ok: false, failures: [skim('(a').failures[0]], tree: 'a' },
			],
			[
				'a typed array for a tree, with a failure',
				{
					ok: false,
					failures: [skim('(a').failures[0]],
					tree: new Uint8Array(0),
				},
			],
			[
				'a number at the top of the tree, with a failure',
				{ ok: false, failures: [skim('(a').failures[0]], tree: [1] },
			],
			[
				'a number deep in the tree, with a failure',
				{ ok: false, failures: [skim('(a').failures[0]], tree: [['a', 1]] },
			],
			[
				'null deep in the tree, with a failure',
				{ ok: false, failures: [skim('(a').failures[0]], tree: [['a', null]] },
			],
			[
				'a hole at the top of the tree (a hole is no string or array)',
				{ ok: true, failures: [], tree: withHole() },
			],
			[
				'a hole deep in the tree',
				{ ok: true, failures: [], tree: [withHole()] },
			],
		])('%s → TypeError', (_label, skimmed) => {
			expect(() => expand(skimmed as SkimResult)).toThrow(TypeError);
		});

		it.each<[string, unknown]>([
			['a name outside the macro set', ['lett']],
			['a name spelling an Object.prototype member', ['toString']],
			['one bad name among good ones', ['let', 'begin']],
			['a bad name first, a good one last', ['begin', 'let']],
			['forms not an array', 'let'],
			['forms a Set', new Set(['and'])],
			['forms null (present, not undefined)', null],
			['forms with a hole before a good name', withHole()],
		])('forms: %s → TypeError', (_label, forms) => {
			expect(() =>
				expand(skim('(let ((x 1)) x)'), {
					forms: forms as readonly RuleName[],
				}),
			).toThrow(TypeError);
		});

		it('a skim with failures and a bad forms entry → TypeError (the guard runs first)', () => {
			expect(() =>
				expand(skim('(a'), {
					forms: ['lett'] as unknown as readonly RuleName[],
				}),
			).toThrow(TypeError);
		});

		it('a skim with failures and a hole in forms → TypeError (a hole is not a name)', () => {
			expect(() =>
				expand(skim('(a'), { forms: withHole() as readonly RuleName[] }),
			).toThrow(TypeError);
		});

		it('forms undefined → absent: every rule admitted', () => {
			expect(
				expand(skim('(and a b)'), {
					forms: undefined,
				} as unknown as ExpandOptions),
			).toMatchObject({
				tree: [['if', 'a', 'b', '#f']],
			});
		});

		it('a skim with no spans passes the guard (spans are not read)', () => {
			expect(
				expand({
					ok: true,
					failures: [],
					tree: [['and', 'a', 'b']],
				} as unknown as SkimResult).ok,
			).toBe(true);
		});

		it('a skimCons result of leaves and dotted pairs passes the guard (a stated limit)', () => {
			expect(expand(skimCons('(a . b)') as unknown as SkimResult).ok).toBe(
				true,
			);
		});
	});

	describe('2. a skim with failures is refused', () => {
		it.each([['(a'], ['(a))'], ['"x'], ['[a)']])(
			'%s → ok false, its failures deep-equal',
			(source) => {
				expect(expand(skim(source))).toStrictEqual({
					ok: false,
					failures: skim(source).failures,
				});
			},
		);

		it('failures decide, not ok: ok true with a failure → refused', () => {
			const { failures } = skim('(a');

			expect(expand({ ok: true, tree: [], spans: {}, failures }).ok).toBe(
				false,
			);
		});

		it('ok false with no failure → expanded', () => {
			expect(
				expand({
					ok: false,
					tree: [['and', 'a', 'b']],
					spans: {},
					failures: [],
				}),
			).toMatchObject({ ok: true, tree: [['if', 'a', 'b', '#f']] });
		});
	});

	describe('2. the refusal is a deep frozen copy (README § What it takes and produces)', () => {
		/** A hand-built, unfrozen skim with one failure, and its refusal. */
		function refuseHandBuilt() {
			const span = {
				start: 0,
				end: 1,
				startPosition: { line: 1, column: 0 },
				endPosition: { line: 1, column: 1 },
			};
			const failure = { cause: 'unclosed-list' as const, span };
			const failures = [failure];
			const result = expand({ ok: false, tree: [['a']], spans: {}, failures });

			return { span, failure, failures, result };
		}

		it('a new array', () => {
			const { failures, result } = refuseHandBuilt();

			expect(result.ok === false && result.failures).not.toBe(failures);
		});

		it('a new failure record', () => {
			const { failure, result } = refuseHandBuilt();

			expect(result.ok === false && result.failures[0]).not.toBe(failure);
		});

		it('a new span', () => {
			const { span, result } = refuseHandBuilt();

			expect(result.ok === false && result.failures[0]?.span).not.toBe(span);
		});

		it('deep-equal to the failures handed in', () => {
			const { failures, result } = refuseHandBuilt();

			expect(result).toStrictEqual({ ok: false, failures });
		});

		it('frozen at every depth', () => {
			const { result } = refuseHandBuilt();

			expect(
				result.ok === false && [
					Object.isFrozen(result.failures),
					Object.isFrozen(result.failures[0]),
					Object.isFrozen(result.failures[0]?.span),
					Object.isFrozen(result.failures[0]?.span.startPosition),
				],
			).toStrictEqual([true, true, true, true]);
		});

		it("the skim's own array, failure and span are not frozen", () => {
			const { failures, failure, span } = refuseHandBuilt();

			expect([
				Object.isFrozen(failures),
				Object.isFrozen(failure),
				Object.isFrozen(span),
				Object.isFrozen(span.startPosition),
			]).toStrictEqual([false, false, false, false]);
		});

		it('no tree', () => {
			const { result } = refuseHandBuilt();

			expect('tree' in result).toBe(false);
		});
	});

	describe('3–5. every rule, through the whole expansion (R7RS § 7.3, § 5.3)', () => {
		it.each([
			[
				'let',
				'(let ((x 1)) (+ x 1))',
				[[['lambda', ['x'], ['+', 'x', '1']], '1']],
			],
			[
				'named-let',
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
				'let*',
				'(let* ((x 1)) x)',
				[[['lambda', ['x'], [['lambda', [], 'x']]], '1']],
			],
			[
				'letrec',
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
				'letrec*',
				'(letrec* ((a 1)) a)',
				[
					[
						['lambda', ['a'], ['set!', 'a', '1'], [['lambda', [], 'a']]],
						'<undefined>',
					],
				],
			],
			[
				'scan-out',
				'(lambda () (define y 2) y)',
				[
					[
						'lambda',
						[],
						[
							['lambda', ['y'], ['set!', 'y', '2'], [['lambda', [], 'y']]],
							'<undefined>',
						],
					],
				],
			],
			[
				'define-procedure',
				'(define (f x) x)',
				[['define', 'f', ['lambda', ['x'], 'x']]],
			],
			[
				'cond',
				'(cond (a 1) (else 2))',
				[['if', 'a', ['begin', '1'], ['begin', '2']]],
			],
			[
				'case',
				'(case k ((1) a) (else b))',
				[['if', ['memv', 'k', ["'", ['1']]], ['begin', 'a'], ['begin', 'b']]],
			],
			['and', '(and a b)', [['if', 'a', 'b', '#f']]],
			['or', '(or a b)', [[['lambda', ['x'], ['if', 'x', 'x', 'b']], 'a']]],
			['when', '(when t a)', [['if', 't', ['begin', 'a']]]],
			['unless', '(unless t a)', [['if', ['not', 't'], ['begin', 'a']]]],
			[
				'do',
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
		])('%s: %s → %o', (_rule, source, tree) => {
			expect(expand(skim(source))).toMatchObject({ ok: true, tree, flags: [] });
		});
	});

	describe('3. the forms option', () => {
		it('forms [and] → only and fires; the let is walked by its positions', () => {
			expect(
				expand(skim('(let ((x (and a b))) x)'), { forms: ['and'] }),
			).toMatchObject({
				tree: [['let', [['x', ['if', 'a', 'b', '#f']]], 'x']],
			});
		});

		it('forms [] → nothing fires: the tree as written', () => {
			expect(
				expand(skim('(let ((x (and a b))) (cond (x 1)))'), { forms: [] }),
			).toMatchObject({
				tree: skim('(let ((x (and a b))) (cond (x 1)))').tree,
			});
		});

		it('no options → every rule admitted, scan-out included', () => {
			expect(expand(skim('(lambda () (define y 2) y)'))).toMatchObject({
				tree: [
					[
						'lambda',
						[],
						[
							['lambda', ['y'], ['set!', 'y', '2'], [['lambda', [], 'y']]],
							'<undefined>',
						],
					],
				],
			});
		});

		it('forms [scan-out] alone → the body scanned, the letrec* it makes left as written', () => {
			expect(
				expand(skim('(lambda () (define y 2) y)'), { forms: ['scan-out'] }),
			).toMatchObject({
				tree: [['lambda', [], ['letrec*', [['y', '2']], 'y']]],
			});
		});

		it('options {} → every rule admitted', () => {
			expect(expand(skim('(and a b)'), {})).toMatchObject({
				tree: [['if', 'a', 'b', '#f']],
			});
		});
	});

	describe('4–5. a program of several forms', () => {
		it('each form expanded at its own index', () => {
			expect(expand(skim('(and a b) (or)'))).toMatchObject({
				tree: [['if', 'a', 'b', '#f'], '#f'],
			});
		});

		it("the second form's provenance carries its own path", () => {
			expect({
				...(expand(skim('(and a b) (or)')) as { provenance: object })
					.provenance,
			}).toMatchObject({ '$.1': { from: '$.1', rule: 'or' } });
		});

		it('flags from several forms, in output-path order', () => {
			expect(expand(skim('(let x) (f . y)'))).toMatchObject({
				flags: [
					{ path: '$.0', from: '$.0', head: 'let', reason: 'malformed' },
					{ path: '$.1', from: '$.1', head: 'f', reason: 'malformed' },
				],
			});
		});
	});

	describe('5. what is published', () => {
		it('the result is frozen', () => {
			expect(Object.isFrozen(expand(skim('(and a b)')))).toBe(true);
		});

		it('the refusal is frozen', () => {
			expect(Object.isFrozen(expand(skim('(a')))).toBe(true);
		});

		it('the result holds exactly ok, tree, provenance and flags, in that order', () => {
			expect(Object.keys(expand(skim('a')))).toStrictEqual([
				'ok',
				'tree',
				'provenance',
				'flags',
			]);
		});

		it('the provenance has a null prototype', () => {
			expect(
				Object.getPrototypeOf(
					(expand(skim('(and a b)')) as { provenance: object }).provenance,
				),
			).toBe(null);
		});

		it('the published tree shares no array with the input', () => {
			const skimmed = skim('(f (g a))');

			expect(
				(expand(skimmed) as { tree: readonly unknown[] }).tree[0],
			).not.toBe(skimmed.tree[0]);
		});
	});

	describe('nothing handed in is frozen or mutated', () => {
		it('a hand-built unfrozen skim: its tree and a nested array stay unfrozen', () => {
			const inner = ['and', 'a', 'b'];
			const tree = [['f', inner]];
			expand({ ok: true, tree, spans: {}, failures: [] });

			expect([Object.isFrozen(tree), Object.isFrozen(inner)]).toStrictEqual([
				false,
				false,
			]);
		});

		it('a hand-built unfrozen skim is not mutated', () => {
			const tree = [
				['f', ['and', 'a', 'b']],
				['let', 'x'],
			];
			expand({ ok: true, tree, spans: {}, failures: [] });

			expect(tree).toStrictEqual([
				['f', ['and', 'a', 'b']],
				['let', 'x'],
			]);
		});

		it('the forms array handed in stays unfrozen and in its order', () => {
			const forms: RuleName[] = ['or', 'and'];
			expand(skim('(and a b)'), { forms });

			expect([Object.isFrozen(forms), forms]).toStrictEqual([
				false,
				['or', 'and'],
			]);
		});

		it('the skim object, its spans and failures, and the options object stay unfrozen', () => {
			const spans = {};
			const failures: never[] = [];
			const skimmed = { ok: true, tree: [['and', 'a', 'b']], spans, failures };
			const options = { forms: ['and'] as RuleName[] };
			expand(skimmed, options);

			expect([
				Object.isFrozen(skimmed),
				Object.isFrozen(spans),
				Object.isFrozen(failures),
				Object.isFrozen(options),
			]).toStrictEqual([false, false, false, false]);
		});
	});

	describe('3. fresh names avoid every leaf of the input', () => {
		it("(or a b) x (or c d) → each or's temporary avoids x, a leaf of another form", () => {
			expect(expand(skim('(or a b) x (or c d)'))).toMatchObject({
				tree: [
					[['lambda', ['x1'], ['if', 'x1', 'x1', 'b']], 'a'],
					'x',
					[['lambda', ['x1'], ['if', 'x1', 'x1', 'd']], 'c'],
				],
			});
		});
	});
});
