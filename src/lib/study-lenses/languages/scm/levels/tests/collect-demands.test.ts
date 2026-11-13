import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import collectDemands from '../collect-demands.js';

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

describe('collectDemands', () => {
	describe('zero — nothing to demand', () => {
		it.each([[''], ['()'], ['42 "s" #t 4.2']])('%j → no demands', (source) => {
			expect(collectDemands(facts(source))).toStrictEqual([]);
		});

		it('several top-level datums are no body → no demands', () => {
			expect(collectDemands(facts('1 2'))).toStrictEqual([]);
		});
	});

	describe('one — a single symbol or form', () => {
		it('+ → a demand for + at its own path, admitted at l0-arithmetic', () => {
			expect(collectDemands(facts('+'))).toStrictEqual([
				{ feature: '+', path: '$.0', admittingLevel: 'l0-arithmetic' },
			]);
		});

		it('(+ 1 2) → a demand for the head +', () => {
			expect(collectDemands(facts('(+ 1 2)'))).toStrictEqual([
				{ feature: '+', path: '$.0.0', admittingLevel: 'l0-arithmetic' },
			]);
		});

		it('display, on no ladder row → a demand no level admits', () => {
			expect(collectDemands(facts('display'))).toStrictEqual([
				{ feature: 'display', path: '$.0', admittingLevel: null },
			]);
		});

		it("'(set! x) → quote alone: quoted data is not walked", () => {
			expect(collectDemands(facts("'(set! x)"))).toStrictEqual([
				{ feature: 'quote', path: '$.0.0', admittingLevel: 'l2-data' },
			]);
		});
	});

	describe('many — every occurrence, in source order', () => {
		it('(+ (+ 1 2) 3) → two demands for +', () => {
			expect(collectDemands(facts('(+ (+ 1 2) 3)'))).toStrictEqual([
				{ feature: '+', path: '$.0.0', admittingLevel: 'l0-arithmetic' },
				{ feature: '+', path: '$.0.1.0.0', admittingLevel: 'l0-arithmetic' },
			]);
		});

		it('a definition and its call → define and *, never the own name sq', () => {
			expect(
				collectDemands(facts('(define (sq x) (* x x)) (sq 2)')),
			).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: '*', path: '$.0.1.1.0.0', admittingLevel: 'l0-arithmetic' },
			]);
		});

		it('cond with a test and an else clause → cond, =, else', () => {
			expect(
				collectDemands(facts('(cond ((= 1 1) 2) (else 3))')),
			).toStrictEqual([
				{ feature: 'cond', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: '=', path: '$.0.1.0.0.0', admittingLevel: 'l0-arithmetic' },
				{
					feature: 'else',
					path: '$.0.1.1.0.0',
					admittingLevel: 'l1-procedures',
				},
			]);
		});
	});

	describe('boundaries — which parts of a form are walked', () => {
		it("an if's operands are walked → car inside its test", () => {
			expect(collectDemands(facts('(if (car 1) 2 3)'))).toStrictEqual([
				{ feature: 'if', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'car', path: '$.0.1.0.0', admittingLevel: 'l2-data' },
			]);
		});

		it("a variable definition's value is walked → car", () => {
			expect(collectDemands(facts('(define x (car 1))'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'car', path: '$.0.1.1.0.0', admittingLevel: 'l2-data' },
			]);
		});

		it("set!'s target is not walked, its value is → set! and car, never y", () => {
			expect(collectDemands(facts('(set! y (car 1))'))).toStrictEqual([
				{ feature: 'set!', path: '$.0.0', admittingLevel: 'l3-state' },
				{ feature: 'car', path: '$.0.1.1.0.0', admittingLevel: 'l2-data' },
			]);
		});

		it('a define whose second part is not a binder still walks its later parts', () => {
			expect(collectDemands(facts('(define 5 car)'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'car', path: '$.0.1.1.0', admittingLevel: 'l2-data' },
			]);
		});
	});

	describe('boundaries — how far an own name reaches', () => {
		it('a parameter does not reach past its body → x is a demand at top level', () => {
			expect(collectDemands(facts('(define (f x) x) x'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'x', path: '$.1', admittingLevel: null },
			]);
		});

		it('a top-level define reaches the forms before it → g is no demand', () => {
			expect(
				collectDemands(facts('(define (f) (g)) (define (g) 1)')),
			).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'define', path: '$.1.0', admittingLevel: 'l1-procedures' },
			]);
		});

		it('an internal define does not reach past its body → y is a demand at top level', () => {
			expect(
				collectDemands(facts('(define (f) (define y 1) y) y')),
			).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'define',
					path: '$.0.1.1.0.0',
					admittingLevel: 'l1-procedures',
				},
				{ feature: 'y', path: '$.1', admittingLevel: null },
			]);
		});

		it('a define inside an if binds nowhere → z is a demand', () => {
			expect(collectDemands(facts('(if 1 (define z 1)) z'))).toStrictEqual([
				{ feature: 'if', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'define',
					path: '$.0.1.1.0.0',
					admittingLevel: 'l1-procedures',
				},
				{ feature: 'z', path: '$.1', admittingLevel: null },
			]);
		});

		it('a let name is in scope in the body only → the value x is a demand', () => {
			expect(collectDemands(facts('(let ((x x)) x)'))).toStrictEqual([
				{ feature: 'let', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'x', path: '$.0.1.0.0.1.0', admittingLevel: null },
			]);
		});

		it('(let ((x 1)) x) → let alone', () => {
			expect(collectDemands(facts('(let ((x 1)) x)'))).toStrictEqual([
				{ feature: 'let', path: '$.0.0', admittingLevel: 'l1-procedures' },
			]);
		});

		it('an own name shadows a primitive → list is no demand', () => {
			expect(
				collectDemands(facts('(define (list . xs) xs) (list 1)')),
			).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'dotted-tail parameters',
					path: '$.0.1.0.1',
					admittingLevel: 'l2-data',
				},
			]);
		});

		it('binding a keyword does not make it an own name → if heading a form', () => {
			expect(collectDemands(facts('(define (f if) (if 1 2 3))'))).toStrictEqual(
				[
					{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
					{
						feature: 'if',
						path: '$.0.1.1.0.0',
						admittingLevel: 'l1-procedures',
					},
				],
			);
		});

		it('binding a keyword does not make it an own name → if as a bare reference', () => {
			expect(collectDemands(facts('(define (f if) if)'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'if', path: '$.0.1.1.0', admittingLevel: 'l1-procedures' },
			]);
		});
	});

	describe('boundaries — structures', () => {
		it('a lambda body of two expressions → the structure, anchored at the rest of the body', () => {
			expect(collectDemands(facts('(lambda () 1 2)'))).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it("a procedure definition's body of two expressions → the structure", () => {
			expect(collectDemands(facts('(define (f) 1 2)'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it("a let's body of two expressions → the structure", () => {
			expect(collectDemands(facts('(let () 1 2)'))).toStrictEqual([
				{ feature: 'let', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it('a leading definition then one expression → no structure', () => {
			expect(collectDemands(facts('(lambda () (define y 1) y)'))).toStrictEqual(
				[
					{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
					{
						feature: 'define',
						path: '$.0.1.1.0.0',
						admittingLevel: 'l1-procedures',
					},
				],
			);
		});

		it("a cond clause of two expressions → the structure, anchored at the clause's cdr", () => {
			expect(collectDemands(facts('(cond (#t 1 2))'))).toStrictEqual([
				{ feature: 'cond', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.0.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it('the sequence comes before the symbols inside it', () => {
			expect(collectDemands(facts('(lambda () car 1)'))).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
				{ feature: 'car', path: '$.0.1.1.0', admittingLevel: 'l2-data' },
			]);
		});

		it('(lambda args args) → dotted-tail parameters at the parameter symbol', () => {
			expect(collectDemands(facts('(lambda args args)'))).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'dotted-tail parameters',
					path: '$.0.1.0',
					admittingLevel: 'l2-data',
				},
			]);
		});

		it('(lambda (a . xs) xs) → dotted-tail parameters at the list, xs an own name', () => {
			expect(collectDemands(facts('(lambda (a . xs) xs)'))).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'dotted-tail parameters',
					path: '$.0.1.0',
					admittingLevel: 'l2-data',
				},
			]);
		});

		it('a named let → the named let structure, which no level admits', () => {
			expect(
				collectDemands(facts('(let loop ((i 0)) (loop i))')),
			).toStrictEqual([
				{ feature: 'let', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{ feature: 'named let', path: '$.0.1.0', admittingLevel: null },
			]);
		});
	});

	describe('boundaries — where a body starts its sequence', () => {
		it('leading definitions, then two expressions → the structure, anchored at the first expression', () => {
			expect(
				collectDemands(facts('(lambda () (define y 1) y y)')),
			).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'define',
					path: '$.0.1.1.0.0',
					admittingLevel: 'l1-procedures',
				},
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it('two calls are two expressions, not definitions → the structure', () => {
			expect(
				collectDemands(facts('(lambda () (car 1) (car 2))')),
			).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
				{ feature: 'car', path: '$.0.1.1.0.0', admittingLevel: 'l2-data' },
				{ feature: 'car', path: '$.0.1.1.1.0.0', admittingLevel: 'l2-data' },
			]);
		});

		it('the empty list is an expression → the structure', () => {
			expect(collectDemands(facts('(lambda () 1 ())'))).toStrictEqual([
				{ feature: 'lambda', path: '$.0.0', admittingLevel: 'l1-procedures' },
				{
					feature: 'a body of several expressions',
					path: '$.0.1.1',
					admittingLevel: 'l3-state',
				},
			]);
		});

		it('a variable definition with two later parts is no body → define alone', () => {
			expect(collectDemands(facts('(define x 1 2)'))).toStrictEqual([
				{ feature: 'define', path: '$.0.0', admittingLevel: 'l1-procedures' },
			]);
		});
	});

	describe('interfaces — frozen results, datums untouched', () => {
		it('the list is frozen', () => {
			expect(Object.isFrozen(collectDemands(facts('(+ 1 2)')))).toBe(true);
		});

		it('each demand is frozen', () => {
			expect(Object.isFrozen(collectDemands(facts('(+ 1 2)'))[0])).toBe(true);
		});

		it('the datums it is handed are not frozen', () => {
			const datums = [[{ k: 'symbol', l: '+' }, null] as const];
			collectDemands({ datums });
			expect(Object.isFrozen(datums)).toBe(false);
		});

		it('the datums inside are not frozen', () => {
			const datums = [[{ k: 'symbol', l: '+' }, null] as const];
			collectDemands({ datums });
			expect(Object.isFrozen(datums[0])).toBe(false);
		});

		it('the datums it is handed are not mutated', () => {
			const datums = [
				[{ k: 'symbol', l: 'car' }, [{ k: 'symbol', l: 'x' }, null]] as const,
			];
			const before = structuredClone(datums);
			collectDemands({ datums });
			expect(datums).toStrictEqual(before);
		});
	});

	describe('exceptions — a malformed form is walked as far as its shape allows', () => {
		it.each([
			['(define)', 'define'],
			['(define 5 1)', 'define'],
			['(lambda)', 'lambda'],
			['(lambda (1 car) 1)', 'lambda'],
			['(if . x)', 'if'],
			['(cond 1)', 'cond'],
			['(cond car)', 'cond'],
			['(let ((x)) x)', 'let'],
			['(let (car) 1)', 'let'],
			['(let 5 1)', 'let'],
		])('%s → only its head %s, without throwing', (source, head) => {
			expect(
				collectDemands(facts(source)).map((demand) => demand.feature),
			).toStrictEqual([head]);
		});

		it.each([
			['(let)', ['let']],
			['(cond ())', ['cond']],
			['(let loop)', ['let', 'named let']],
		])(
			'%s → the parts that are there, without throwing',
			(source, features) => {
				expect(
					collectDemands(facts(source)).map((demand) => demand.feature),
				).toStrictEqual(features);
			},
		);
	});
});
