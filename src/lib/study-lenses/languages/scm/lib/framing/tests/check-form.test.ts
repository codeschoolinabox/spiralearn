import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import checkForm from '../check-form.js';
import type FramingFailure from '../types/framing-failure.js';

// WHY read the source: datums written out by hand as nested pairs hide the
// program a row is about; every source here reads, so the cast holds.
const check = (source: string): FramingFailure | null =>
	checkForm({ datum: (read(source) as ReadSuccess).datums[0], path: '$.0' });

/** The path of the item at index `k` of the list at `path`. */
const item = (path: string, k: number): string => `${path}${'.1'.repeat(k)}.0`;

const R = '$.0';

const RESERVED = [
	'define',
	'lambda',
	'if',
	'cond',
	'else',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
];

const UNSUPPORTED = [
	'let*',
	'letrec',
	'letrec*',
	'case',
	'do',
	'when',
	'unless',
	'quasiquote',
	'unquote',
	'unquote-splicing',
	'define-syntax',
	'let-syntax',
	'letrec-syntax',
	'delay-force',
	'parameterize',
	'guard',
	'case-lambda',
	'define-record-type',
	'let-values',
	'let*-values',
	'define-values',
	'cond-expand',
];

describe('checkForm', () => {
	describe.skip('zero — atoms', () => {
		it.each(['42', '1.5', '"s"', '#t', '#f', 'x', 'toString', '__proto__'])(
			'%s → null',
			(source) => {
				expect(check(source)).toBeNull();
			},
		);

		it.each(UNSUPPORTED)(
			'the unsupported keyword %s alone is a name → null',
			(keyword) => {
				expect(check(keyword)).toBeNull();
			},
		);
	});

	describe.skip('one — the forms the machine runs', () => {
		it.each([
			'(+ 1 2)',
			'((f) x)',
			"'(1 . 2)",
			"'(if)",
			"'(when 1)",
			"'(define)",
			'(quote (else))',
			'(if p c)',
			'(if p c a)',
			'(cond)',
			'(cond (#f 1) (else 2))',
			'(cond (x))',
			'(and)',
			'(or 1 2)',
			'(begin 1 2)',
			'(let () 3)',
			'(let ((x 1) (y 2)) (+ x y))',
			'(lambda () 1)',
			'(lambda (x y) (* x y))',
			'(define x 5)',
			'(define (f x) x)',
			'(define (f f) f)',
			'(set! x 1)',
			'(delay (* 6 7))',
			'(cons-stream 1 (f))',
			'(f when)',
			'(f quote (g))',
		])('%s → null', (source) => {
			expect(check(source)).toBeNull();
		});
	});

	describe.skip('many — bodies and their definitions', () => {
		it.each([
			'(define (f) (define x 1) x)',
			'(lambda () (define x 1) (define y 2) (+ x y))',
			'(let () (define x 1) x)',
			'(define (f) (g) (define x 1) x)',
			'(lambda (when) when)',
			'(let ((do 1)) do)',
			'(define (f case) case)',
			'(lambda (constructor) 1)',
			'(let ((hasOwnProperty 1)) 2)',
			'(f (set! x 1))',
			'(begin (set! x 1))',
			'(if #t (set! x 1) 2)',
		])('%s → null', (source) => {
			expect(check(source)).toBeNull();
		});
	});

	describe.skip('boundaries — size and depth', () => {
		it('a combination nested ten thousand deep → null', () => {
			expect(check(`${'(f '.repeat(10_000)}1${')'.repeat(10_000)}`)).toBeNull();
		});

		it('a lambda nested ten thousand deep → null', () => {
			expect(
				check(`${'(lambda (x) '.repeat(10_000)}x${')'.repeat(10_000)}`),
			).toBeNull();
		});

		it('a combination of ten thousand operands → null', () => {
			expect(check(`(f${' 1'.repeat(10_000)})`)).toBeNull();
		});

		it('a failure deep inside is found', () => {
			expect(
				check(`${'(f '.repeat(5000)}(if)${')'.repeat(5000)}`),
			).toHaveProperty('kind', 'syntax');
		});
	});

	describe.skip('interfaces — the failure, the order, purity', () => {
		it('the failure carries kind, message and origin, and nothing else', () => {
			expect(check('(if)')).toStrictEqual({
				kind: 'syntax',
				message: 'this form takes 2 to 3 operands',
				origin: R,
			});
		});

		it('the failure is frozen', () => {
			expect(Object.isFrozen(check('(if)'))).toBe(true);
		});

		it("a form's own count is checked before its expressions", () => {
			expect(check('(if (quote) 1 2 3)')).toHaveProperty('origin', R);
		});

		it.each(['(define 1)', '(lambda (x x))', '(let ((x 1 2)))'])(
			"%s: the form's own count first → at the form",
			(source) => {
				expect(check(source)).toHaveProperty('origin', R);
			},
		);

		it('a repeated binding name is found before a broken initial value', () => {
			expect(check('(let ((x (if)) (x 2)) 1)')).toHaveProperty(
				'origin',
				item(item(item(R, 1), 1), 0),
			);
		});

		it("a clause's shape is found before a broken test", () => {
			expect(check('(cond ((if) 1) (else))')).toHaveProperty(
				'origin',
				item(R, 2),
			);
		});

		it('expressions left to right: the first failure is the answer', () => {
			expect(check('(f (if) (quote))')).toHaveProperty('origin', item(R, 1));
		});

		it("each expression's whole subtree before the next", () => {
			expect(check('(f (g (if)) (quote))')).toHaveProperty(
				'origin',
				item(item(R, 1), 1),
			);
		});

		it('the origin is built from the path given', () => {
			expect(
				checkForm({
					datum: (read('(f ())') as ReadSuccess).datums[0],
					path: '$.3',
				}),
			).toHaveProperty('origin', '$.3.1.0');
		});

		it('the datum is not changed', () => {
			const { datums } = read('(let ((x 1)) (if))') as ReadSuccess;
			const before = structuredClone(datums[0]);
			checkForm({ datum: datums[0], path: R });
			expect(datums[0]).toStrictEqual(before);
		});
	});

	describe.skip('exceptions — shapes refused, at their origin', () => {
		it.each([
			['()', R],
			['(f ())', item(R, 1)],
			['(+ 1 . 2)', R],
			['(quote)', R],
			['(quote 1 2)', R],
			['(begin)', R],
			['(if)', R],
			['(if 1)', R],
			['(if #t 1 2 3)', R],
			['(cond 1)', item(R, 1)],
			['(cond ())', item(R, 1)],
			['(cond (else))', item(R, 1)],
			['(cond (else 1) (#t 2))', item(R, 1)],
			['(cond (1 => f))', item(R, 1)],
			['(cond (1 . 2))', item(R, 1)],
			['(let)', R],
			['(let 5 1)', item(R, 1)],
			['(let ((x 1)))', R],
			['(let (x) x)', item(item(R, 1), 0)],
			['(let ((x)) x)', item(item(R, 1), 0)],
			['(let ((x 1 2)) x)', item(item(R, 1), 0)],
			['(let ((1 2)) 3)', item(item(item(R, 1), 0), 0)],
			['(let ((x 1) (x 2)) x)', item(item(item(R, 1), 1), 0)],
			['(let ((x 1) . y) x)', item(R, 1)],
			['(let x)', R],
			['(let loop ((i 0)) i)', R],
			['(lambda)', R],
			['(lambda (x))', R],
			['(lambda (x x) x)', item(item(R, 1), 1)],
			['(lambda (__proto__ __proto__) 1)', item(item(R, 1), 1)],
			['(lambda (1) 1)', item(item(R, 1), 0)],
			['(lambda (x . rest) x)', item(R, 1)],
			['(lambda args args)', item(R, 1)],
			['(lambda 5 1)', item(R, 1)],
			['(define)', R],
			['(define x)', R],
			['(define x 1 2)', R],
			['(define 1 2)', item(R, 1)],
			['(define () 1)', item(R, 1)],
			['(define (f))', R],
			['(define (f x x) x)', item(item(R, 1), 2)],
			['(define (f . args) args)', item(R, 1)],
			['(define (f 1) 1)', item(item(R, 1), 1)],
			['(set! x)', R],
			['(set! 1 2)', item(R, 1)],
			['(set! x 1 2)', R],
			['(delay)', R],
			['(delay 1 2)', R],
			['(cons-stream 1)', R],
			['(else)', R],
			['(else 1)', R],
			['(else x 1)', R],
			['(+ 1 (define x 2))', item(R, 2)],
			['(if (define x 1) 1 2)', item(R, 1)],
			['(begin (define x 1) x)', item(R, 1)],
			['(lambda () (begin (define x 1)))', item(item(R, 2), 1)],
			['(and (define x 1))', item(R, 1)],
			['(or else)', item(R, 1)],
			['(set! x (if))', item(R, 2)],
			['(delay (if))', item(R, 1)],
			['(cons-stream 1 (if))', item(R, 2)],
			['(cond ((if) 1))', item(item(R, 1), 0)],
			['(f (when 1))', item(R, 1)],
			['(begin (define))', item(R, 1)],
			['(f (define))', item(R, 1)],
		])('%s → syntax at %s', (source, origin) => {
			expect(check(source)).toHaveProperty('origin', origin);
		});

		it.each([
			['()', 'the empty list () is not an expression'],
			[
				'(+ 1 . 2)',
				'a list in an expression must end in (): this one does not',
			],
			['(else 1)', 'else belongs only as the last clause of a cond'],
			['(let loop ((i 0)) i)', 'the machine has no rule for named let'],
			['(quote)', 'this form takes exactly one operand'],
			['(if)', 'this form takes 2 to 3 operands'],
			['(delay)', 'this form takes exactly 1 operand'],
			['(cons-stream 1)', 'this form takes exactly 2 operands'],
			['(begin)', 'this form takes one expression or more'],
			['(set! x)', 'this form takes a name and one expression'],
			['(define x 1 2)', 'this form takes a name and one expression'],
			['(let)', 'this form takes a binding list and a body'],
			['(lambda)', 'this form takes a parameter list and a body'],
			[
				'(define)',
				'this form takes a name and a value, or a header and a body',
			],
			['(set! 1 2)', 'a name is expected here: a symbol that is no keyword'],
			['(lambda (x x) x)', 'the name x is used twice'],
			['(cond 1)', 'a cond clause is a list of a test and expressions'],
			['(cond (1 => f))', 'the machine has no rule for =>'],
			['(cond (else 1) (#t 2))', 'the else clause must be the last'],
			['(cond (else))', 'the else clause needs one expression or more'],
			['(let 5 1)', 'the bindings are a list ending in ()'],
			['(let ((x)) x)', 'a binding is a list of a name and an expression'],
			['(lambda (x . rest) x)', 'the machine does not model rest parameters'],
			['(lambda args args)', 'the machine does not model rest parameters'],
			[
				'(define (f . args) args)',
				'the machine does not model rest parameters',
			],
			['(lambda 5 1)', 'the parameters are a list ending in ()'],
			[
				'(begin (define x 1) x)',
				'the machine has no rule for a definition inside begin',
			],
			['(+ 1 (define x 2))', 'a definition is not an expression'],
			[
				'(begin (define))',
				'the machine has no rule for a definition inside begin',
			],
			['(let x)', 'the machine has no rule for named let'],
			[
				'(define x 1 . 2)',
				'a list in an expression must end in (): this one does not',
			],
			['(cond (else => 1))', 'the machine has no rule for =>'],
			['(cond (else) 1)', 'the else clause must be the last'],
		])('%s → %s', (source, message) => {
			expect(check(source)).toHaveProperty('message', message);
		});

		it.each(['(lambda "s" 1)', '(lambda #t 1)'])(
			'%s: a parameter list that is no list nor symbol is no rest parameter',
			(source) => {
				expect(check(source)).toHaveProperty(
					'message',
					'the parameters are a list ending in ()',
				);
			},
		);

		it.each(RESERVED)('the keyword %s as an expression → at it', (keyword) => {
			expect(check(`(f ${keyword})`)).toStrictEqual({
				kind: 'syntax',
				message: `the keyword ${keyword} is not an expression`,
				origin: item(R, 1),
			});
		});

		it.each(RESERVED)('the keyword %s alone → at the form', (keyword) => {
			expect(check(keyword)).toHaveProperty('origin', R);
		});

		it.each(RESERVED)(
			'the keyword %s as a parameter → at the slot',
			(keyword) => {
				expect(check(`(lambda (${keyword}) 1)`)).toHaveProperty(
					'origin',
					item(item(R, 1), 0),
				);
			},
		);

		it.each([
			['(let ((define 1)) 2)', item(item(item(R, 1), 0), 0)],
			['(define lambda 1)', item(R, 1)],
			['(define (cond x) x)', item(item(R, 1), 0)],
			['(define (f let) 1)', item(item(R, 1), 1)],
			['(set! quote 1)', item(R, 1)],
		])('a reserved keyword in a name slot: %s → at %s', (source, origin) => {
			expect(check(source)).toHaveProperty('origin', origin);
		});

		it.each(UNSUPPORTED)(
			'a form headed by %s → no rule for it, at the form',
			(keyword) => {
				expect(check(`(${keyword} 1)`)).toStrictEqual({
					kind: 'syntax',
					message: `the machine has no rule for ${keyword}`,
					origin: R,
				});
			},
		);

		it.each([
			'((define x 1) 2)',
			'(set! x (define y 1))',
			'(cond ((define x 1) 2))',
			'(cond (#t (define x 1)))',
			'(cond (else (define x 1)))',
			'(let ((x (define y 1))) x)',
			'(define x (define y 1))',
			'(or 1 (define x 1))',
		])('a definition in %s is not an expression', (source) => {
			expect(check(source)).toHaveProperty(
				'message',
				'a definition is not an expression',
			);
		});
	});
});
