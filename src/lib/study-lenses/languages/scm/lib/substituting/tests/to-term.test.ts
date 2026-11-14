import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import toTerm from '../to-term.js';
import type SubstitutionFailure from '../types/substitution-failure.js';
import type Term from '../types/term.js';

// WHY read the source: datums written out by hand as nested pairs hide the
// program a row is about; every source here reads, so the cast holds.
const datumOf = (source: string): Datum =>
	(read(source) as ReadSuccess).datums[0];

const convert = (source: string): Term | SubstitutionFailure =>
	toTerm(datumOf(source), '$.0');

/** The path of the item at index `k` of the list at `path`. */
const item = (path: string, k: number): string => `${path}${'.1'.repeat(k)}.0`;

const name = (text: string, origin: string): Term => ({
	kind: 'name',
	name: text,
	origin,
});
const integer = (n: number, origin: string): Term => ({
	kind: 'value',
	value: { type: 'exact-integer', value: BigInt(n) },
	origin,
});
const form = (items: Term[], origin: string): Term => ({
	kind: 'form',
	items,
	origin,
});

/** The failure; fails the test for a term. */
const failureOf = (source: string): SubstitutionFailure => {
	const result = convert(source);
	if (result.kind !== 'syntax')
		throw new Error(`converted to a ${result.kind}`);
	return result;
};

const failureAt = (source: string): { kind: string; origin: string | null } => {
	const { kind, origin } = failureOf(source);
	return { kind, origin };
};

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

describe('toTerm', () => {
	describe('zero — the atoms', () => {
		it('an integer → a value term at the path', () => {
			expect(convert('42')).toStrictEqual(integer(42, R));
		});

		it('a decimal → an inexact value term', () => {
			expect(convert('1.5')).toStrictEqual({
				kind: 'value',
				value: { type: 'inexact-real', value: 1.5 },
				origin: R,
			});
		});

		it('a string → a string value term', () => {
			expect(convert('"hi"')).toStrictEqual({
				kind: 'value',
				value: { type: 'string', value: 'hi' },
				origin: R,
			});
		});

		it.each([
			['#t', true],
			['#f', false],
		])('%s → a boolean value term', (source, truth) => {
			expect(convert(source)).toStrictEqual({
				kind: 'value',
				value: { type: 'boolean', value: truth },
				origin: R,
			});
		});

		it('a symbol → a name term', () => {
			expect(convert('square')).toStrictEqual(name('square', R));
		});

		it('the given path is the origin', () => {
			expect(toTerm(datumOf('x'), '$.3')).toStrictEqual(name('x', '$.3'));
		});

		it.each(['toString', '__proto__', 'constructor', 'hasOwnProperty'])(
			'%s is an ordinary name',
			(text) => {
				expect(convert(text)).toStrictEqual(name(text, R));
			},
		);
	});

	describe('one — combinations and quotations', () => {
		it('(+ 1 2) → a form of its items, each at its item path', () => {
			expect(convert('(+ 1 2)')).toStrictEqual(
				form(
					[
						name('+', item(R, 0)),
						integer(1, item(R, 1)),
						integer(2, item(R, 2)),
					],
					R,
				),
			);
		});

		it('((f) x) → a combination whose operator is a combination', () => {
			expect(convert('((f) x)')).toStrictEqual(
				form(
					[
						form([name('f', item(item(R, 0), 0))], item(R, 0)),
						name('x', item(R, 1)),
					],
					R,
				),
			);
		});

		it("'(1 . 2) → a quotation holding the datum, unchecked", () => {
			const datum = datumOf("'(1 . 2)");
			expect(toTerm(datum, R)).toStrictEqual({
				kind: 'quotation',
				datum: (datum as readonly [Datum, readonly [Datum, Datum]])[1][0],
				origin: R,
			});
		});

		it.each(["'(if)", "'(when 1)", "'(define)"])('%s is data', (source) => {
			expect(convert(source).kind).toBe('quotation');
		});

		it.each(UNSUPPORTED)(
			'the unsupported keyword %s is a name where it is not a head',
			(keyword) => {
				expect(convert(`(f ${keyword})`)).toStrictEqual(
					form([name('f', item(R, 0)), name(keyword, item(R, 1))], R),
				);
			},
		);
	});

	describe('many — the special forms accepted', () => {
		it('(if p c a) → a form of if and its three operands', () => {
			expect(convert('(if #t 1 2)')).toStrictEqual(
				form(
					[
						name('if', item(R, 0)),
						{
							kind: 'value',
							value: { type: 'boolean', value: true },
							origin: item(R, 1),
						},
						integer(1, item(R, 2)),
						integer(2, item(R, 3)),
					],
					R,
				),
			);
		});

		it('a one-armed if → a form of if and two operands', () => {
			expect(convert('(if x 1)')).toStrictEqual(
				form(
					[
						name('if', item(R, 0)),
						name('x', item(R, 1)),
						integer(1, item(R, 2)),
					],
					R,
				),
			);
		});

		it('(lambda (x y) (* x y)) → its parameters as a form of names', () => {
			const parameters = item(R, 1);
			const body = item(R, 2);
			expect(convert('(lambda (x y) (* x y))')).toStrictEqual(
				form(
					[
						name('lambda', item(R, 0)),
						form(
							[name('x', item(parameters, 0)), name('y', item(parameters, 1))],
							parameters,
						),
						form(
							[
								name('*', item(body, 0)),
								name('x', item(body, 1)),
								name('y', item(body, 2)),
							],
							body,
						),
					],
					R,
				),
			);
		});

		it('(lambda () 1) → an empty parameter list is a form of no items', () => {
			expect(convert('(lambda () 1)')).toStrictEqual(
				form(
					[
						name('lambda', item(R, 0)),
						form([], item(R, 1)),
						integer(1, item(R, 2)),
					],
					R,
				),
			);
		});

		it('(let ((x 1) (y 2)) x) → each binding a form of name and value', () => {
			const bindings = item(R, 1);
			const first = item(bindings, 0);
			const second = item(bindings, 1);
			expect(convert('(let ((x 1) (y 2)) x)')).toStrictEqual(
				form(
					[
						name('let', item(R, 0)),
						form(
							[
								form(
									[name('x', item(first, 0)), integer(1, item(first, 1))],
									first,
								),
								form(
									[name('y', item(second, 0)), integer(2, item(second, 1))],
									second,
								),
							],
							bindings,
						),
						name('x', item(R, 2)),
					],
					R,
				),
			);
		});

		it('(let () 3) → an empty binding list is a form of no items', () => {
			expect(convert('(let () 3)')).toStrictEqual(
				form(
					[
						name('let', item(R, 0)),
						form([], item(R, 1)),
						integer(3, item(R, 2)),
					],
					R,
				),
			);
		});

		it('(cond (#f 1) (else 2)) → its clauses as forms, else as a name', () => {
			const first = item(R, 1);
			const second = item(R, 2);
			expect(convert('(cond (#f 1) (else 2))')).toStrictEqual(
				form(
					[
						name('cond', item(R, 0)),
						form(
							[
								{
									kind: 'value',
									value: { type: 'boolean', value: false },
									origin: item(first, 0),
								},
								integer(1, item(first, 1)),
							],
							first,
						),
						form(
							[name('else', item(second, 0)), integer(2, item(second, 1))],
							second,
						),
					],
					R,
				),
			);
		});

		it('(define x 5) → define, the name and the expression', () => {
			expect(convert('(define x 5)')).toStrictEqual(
				form(
					[
						name('define', item(R, 0)),
						name('x', item(R, 1)),
						integer(5, item(R, 2)),
					],
					R,
				),
			);
		});

		it('(define (f x) x) → define, the header as a form of names, the body', () => {
			const header = item(R, 1);
			expect(convert('(define (f x) x)')).toStrictEqual(
				form(
					[
						name('define', item(R, 0)),
						form(
							[name('f', item(header, 0)), name('x', item(header, 1))],
							header,
						),
						name('x', item(R, 2)),
					],
					R,
				),
			);
		});

		it.each([
			'(cond)',
			'(cond (5))',
			'(cond (#f 1 2 3))',
			'(and)',
			'(or)',
			'(and 1 2 3)',
			'(begin 1)',
			'(begin 1 2)',
			'(define (f) 1)',
			'(define (f f) f)',
			'(define (f x y) (define z x) (+ z y))',
			'(lambda (x) (define y x) y)',
			'(let ((x 1)) (define y x) y)',
			'(set! x 1)',
			'(delay (+ 1 2))',
			'(cons-stream 1 (f))',
			'(f (quote a))',
			'(lambda (when) when)',
			'(define (f case) case)',
			'(let ((do 1)) do)',
			'(lambda (constructor) 1)',
			'(let ((hasOwnProperty 1)) 2)',
		])('%s is accepted', (source) => {
			expect(convert(source).kind).toBe('form');
		});
	});

	describe('boundaries — size and depth', () => {
		it('a combination nested ten thousand deep is converted', () => {
			let term = convert(`${'(f '.repeat(10_000)}1${')'.repeat(10_000)}`);
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (term.kind !== 'form')
					throw new Error(`depth ${depth}: ${term.kind}`);
				term = term.items[1];
			}
			expect(term.kind).toBe('value');
		});

		it('an if nested ten thousand deep is converted', () => {
			let term = convert(`${'(if #t '.repeat(10_000)}0${' 0)'.repeat(10_000)}`);
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (term.kind !== 'form')
					throw new Error(`depth ${depth}: ${term.kind}`);
				term = term.items[2];
			}
			expect(term.kind).toBe('value');
		});

		it('a lambda nested ten thousand deep is converted', () => {
			let term = convert(
				`${'(lambda (x) '.repeat(10_000)}x${')'.repeat(10_000)}`,
			);
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (term.kind !== 'form')
					throw new Error(`depth ${depth}: ${term.kind}`);
				term = term.items[2];
			}
			expect(term.kind).toBe('name');
		});

		it('a combination of ten thousand operands is converted', () => {
			const term = convert(
				`(f ${Array.from({ length: 10_000 }, () => '1').join(' ')})`,
			);
			expect(term.kind === 'form' ? term.items.length : 0).toBe(10_001);
		});

		it('a failure deep inside is found', () => {
			expect(convert(`${'(f '.repeat(5000)}(if)${')'.repeat(5000)}`).kind).toBe(
				'syntax',
			);
		});
	});

	describe('interface — the failure, the order, purity', () => {
		it('a failure carries the syntax kind, a message and the origin', () => {
			const failure = failureOf('(if)');
			expect(failure).toMatchObject({ kind: 'syntax', origin: R });
			expect(failure.message.length).toBeGreaterThan(0);
		});

		it.each([
			['(cond (1 => f))', /no rule/],
			['(when #t 1)', /no rule.*when/],
			['(let loop ((i 0)) i)', /no rule.*named let/],
			['(begin (define x 1) x)', /no rule.*begin/],
			['(lambda (x . rest) x)', /rest parameters/],
			['(lambda args args)', /rest parameters/],
		])("%s's message matches %s", (source, pattern) => {
			expect(failureOf(source).message).toMatch(pattern);
		});

		it("a form's own shape is checked before its expressions", () => {
			expect(failureAt('(if (quote) 1 2 3)')).toStrictEqual({
				kind: 'syntax',
				origin: R,
			});
		});

		it.each(['(define 1)', '(lambda (x x))', '(let ((x 1 2)))'])(
			"%s: the form's own count is checked first → syntax at the form",
			(source) => {
				expect(failureAt(source)).toStrictEqual({ kind: 'syntax', origin: R });
			},
		);

		it('a repeated binding name is found before a broken initial value', () => {
			expect(failureAt('(let ((x (if)) (x 2)) 1)')).toStrictEqual({
				kind: 'syntax',
				origin: item(item(item(R, 1), 1), 0),
			});
		});

		it("a clause's shape is found before a broken test", () => {
			expect(failureAt('(cond ((if) 1) (else))')).toStrictEqual({
				kind: 'syntax',
				origin: item(R, 2),
			});
		});

		it('expressions are checked left to right: the first failure is the answer', () => {
			expect(failureAt('(f (if) (quote))')).toStrictEqual({
				kind: 'syntax',
				origin: item(R, 1),
			});
		});

		it('the datum is not changed', () => {
			const datum: Datum = [
				{ k: 'symbol', l: 'f' },
				[{ k: 'integer', l: '1' }, null],
			];
			const before = structuredClone(datum);
			toTerm(datum, R);
			expect(datum).toStrictEqual(before);
		});
	});

	describe('exceptions — shapes refused as syntax', () => {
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
			['(+ 1 (define x 2))', item(R, 2)],
			['(if (define x 1) 1 2)', item(R, 1)],
			['(begin (define x 1) x)', item(R, 1)],
			['(and (define x 1))', item(R, 1)],
			['(or else)', item(R, 1)],
			['(set! x (if))', item(R, 2)],
			['(delay (if))', item(R, 1)],
			['(cons-stream 1 (if))', item(R, 2)],
			['(cond ((if) 1))', item(item(R, 1), 0)],
			['(f (when 1))', item(R, 1)],
		])('%s → syntax at %s', (source, origin) => {
			expect(failureAt(source)).toStrictEqual({ kind: 'syntax', origin });
		});

		it.each(['(lambda 5 1)', '(lambda "s" 1)', '(lambda #t 1)'])(
			'%s: a parameter list that is not a list or a symbol is no rest parameter',
			(source) => {
				expect(failureAt(source)).toStrictEqual({
					kind: 'syntax',
					origin: item(R, 1),
				});
				expect(failureOf(source).message).not.toMatch(/rest parameters/);
			},
		);

		it.each(RESERVED)(
			'the reserved keyword %s as an expression → syntax at it',
			(keyword) => {
				expect(failureAt(keyword)).toStrictEqual({ kind: 'syntax', origin: R });
				expect(failureAt(`(f ${keyword})`)).toStrictEqual({
					kind: 'syntax',
					origin: item(R, 1),
				});
			},
		);

		it.each(RESERVED)(
			'the reserved keyword %s as a parameter → syntax at the slot',
			(keyword) => {
				expect(failureAt(`(lambda (${keyword}) 1)`)).toStrictEqual({
					kind: 'syntax',
					origin: item(item(R, 1), 0),
				});
			},
		);

		it.each([
			['(let ((define 1)) 2)', item(item(item(R, 1), 0), 0)],
			['(define lambda 1)', item(R, 1)],
			['(define (cond x) x)', item(item(R, 1), 0)],
			['(define (f let) 1)', item(item(R, 1), 1)],
			['(set! quote 1)', item(R, 1)],
		])(
			'a reserved keyword in a name slot: %s → syntax at %s',
			(source, origin) => {
				expect(failureAt(source)).toStrictEqual({ kind: 'syntax', origin });
			},
		);

		it.each(UNSUPPORTED)(
			'a form headed by %s → syntax at the form',
			(keyword) => {
				expect(failureAt(`(${keyword} 1)`)).toStrictEqual({
					kind: 'syntax',
					origin: R,
				});
			},
		);

		it.each([
			'()',
			'if',
			'(+ 1 . 2)',
			'(else x 1)',
			'(quote)',
			'(begin)',
			'(if)',
			'(set! x)',
			'(set! 1 2)',
			'(let ((x 1) (x 2)) x)',
			'(cond 1)',
			'(cond (else 1) (#t 2))',
			'(cond (else))',
			'(let)',
			'(let 5 1)',
			'(let (x) x)',
			'(lambda)',
			'(lambda 5 1)',
			'(+ 1 (define x 2))',
			'(define)',
			'(define x 1 2)',
		])('%s: the failure carries a message saying what is wrong', (source) => {
			expect(failureOf(source).message.length).toBeGreaterThan(0);
		});

		it.each([
			'((define x 1) 2)',
			'(set! x (define y 1))',
			'(cond ((define x 1) 2))',
			'(cond (#t (define x 1)))',
			'(cond (else (define x 1)))',
			'(let ((x (define y 1))) x)',
			'(define x (define y 1))',
			'(and (define x 1))',
			'(or 1 (define x 1))',
		])('a definition in %s is not an expression → syntax', (source) => {
			expect(failureOf(source).message).toMatch(/not an expression/);
		});

		it('an else form with operands is syntax at the form, not a set!', () => {
			expect(failureAt('(else x 1)')).toStrictEqual({
				kind: 'syntax',
				origin: R,
			});
		});

		it.each(['(f (set! x 1))', '(begin (set! x 1))', '(if #t (set! x 1) 2)'])(
			'%s: a set! is an expression wherever one stands',
			(source) => {
				expect(convert(source).kind).toBe('form');
			},
		);

		it.each([
			'(quote)',
			'(begin)',
			'(if)',
			'(set! x)',
			'(let)',
			'(lambda)',
			'(define)',
			'(define x 1 2)',
		])('%s: a wrong count says what the form takes', (source) => {
			// WHY: a wording guard for learner-facing count messages, no rule states it.
			expect(failureOf(source).message).toMatch(/takes \S/);
		});

		it('every term built is frozen, its items and value too', () => {
			const frozen = (term: Term): boolean => {
				if (term.kind === 'value') {
					return Object.isFrozen(term) && Object.isFrozen(term.value);
				}
				if (term.kind !== 'form') return Object.isFrozen(term);
				return (
					Object.isFrozen(term) &&
					Object.isFrozen(term.items) &&
					term.items.every((child) => frozen(child))
				);
			};
			for (const source of [
				'42',
				'x',
				"'(1 2)",
				'(f 1 "s")',
				'(if #t 1 2)',
				'(let ((x 1)) x)',
				'(define (f x) x)',
			]) {
				expect(frozen(convert(source) as Term), source).toBe(true);
			}
		});

		it.each([
			['(delay)', /exactly 1 operand$/],
			['(delay 1 2)', /exactly 1 operand$/],
			['(cons-stream 1)', /exactly 2 operands$/],
			['(if)', /2 to 3 operands$/],
		])('%s: the count message says %s', (source, pattern) => {
			expect(failureOf(source).message).toMatch(pattern);
		});

		it('the failure returned is frozen', () => {
			expect(Object.isFrozen(failureOf('(if)'))).toBe(true);
		});

		it('a cond clause with => says the machine has no rule for =>', () => {
			expect(failureOf('(cond (1 => f))').message).toMatch(/no rule.*=>/);
		});

		it.each(UNSUPPORTED)(
			'a form headed by %s says the machine has no rule for it',
			(keyword) => {
				expect(failureOf(`(${keyword} 1)`).message).toContain(
					`no rule for ${keyword}`,
				);
			},
		);
	});
});
