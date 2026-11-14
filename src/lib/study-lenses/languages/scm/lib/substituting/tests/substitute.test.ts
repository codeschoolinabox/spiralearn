import { describe, expect, it } from 'vitest';

import substitute from '../substitute.js';
import type SubstitutionValue from '../types/substitution-value.js';
import type Term from '../types/term.js';

const nm = (name: string, origin: string | null = null): Term => ({
	kind: 'name',
	name,
	origin,
});
const f = (...items: Term[]): Term => ({ kind: 'form', items, origin: null });
const ex = (n: number): SubstitutionValue => ({
	type: 'exact-integer',
	value: BigInt(n),
});
const valueTerm = (
	value: SubstitutionValue,
	origin: string | null = null,
): Term => ({
	kind: 'value',
	value,
	origin,
});

/** A null-prototype record, as the machine builds one. */
const bind = (
	entries: Record<string, SubstitutionValue>,
): Readonly<Record<string, SubstitutionValue>> =>
	Object.assign(
		Object.create(null) as Record<string, SubstitutionValue>,
		entries,
	);

/** `x` under `binders` nested lambdas, each binding its own distinct name. */
const nestedLambdas = (binders: number): Term => {
	let term: Term = nm('x');
	for (let depth = 0; depth < binders; depth += 1) {
		term = f(nm('lambda'), f(nm(`p${depth}`)), term);
	}
	return term;
};

describe('substitute', () => {
	describe('zero — nothing to replace', () => {
		it('an empty body → an empty body', () => {
			expect(substitute([], bind({ x: ex(1) }))).toStrictEqual([]);
		});

		it('no bindings → every term the same object', () => {
			const body = [f(nm('+'), nm('x'), valueTerm(ex(1)))];
			const result = substitute(body, bind({}));
			expect(result[0]).toBe(body[0]);
		});

		it('a body with no bound name → the same objects', () => {
			const body = [f(nm('*'), nm('y'), nm('y')), nm('z')];
			const result = substitute(body, bind({ x: ex(1) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
		});
	});

	describe('one — a bound name', () => {
		it("x → a value term holding the bound value, at the name's origin", () => {
			const five = ex(5);
			const [result] = substitute([nm('x', '$.0.1.1.0')], bind({ x: five }));
			expect(result).toStrictEqual(valueTerm(five, '$.0.1.1.0'));
		});

		it('the value is the bound object itself, not a copy', () => {
			const text: SubstitutionValue = { type: 'string', value: 'a' };
			const [result] = substitute([nm('s')], bind({ s: text }));
			expect(result?.kind === 'value' && result.value).toBe(text);
		});

		it('(* x x) → (* 5 5), the operator untouched', () => {
			const body = [f(nm('*'), nm('x'), nm('x'))];
			const [result] = substitute(body, bind({ x: ex(5) }));
			expect(result).toStrictEqual(
				f(nm('*'), valueTerm(ex(5)), valueTerm(ex(5))),
			);
		});

		it('a bound operator is replaced too: (g 1) with g bound', () => {
			const procedure: SubstitutionValue = { type: 'primitive', name: 'car' };
			const [result] = substitute(
				[f(nm('g'), valueTerm(ex(1)))],
				bind({ g: procedure }),
			);
			expect(result).toStrictEqual(f(valueTerm(procedure), valueTerm(ex(1))));
		});

		it('a name bound to toString or __proto__ is bound like any other', () => {
			const [first, second] = substitute(
				[nm('toString'), nm('__proto__')],
				bind({ toString: ex(1), ['__proto__']: ex(2) }),
			);
			expect(first).toStrictEqual(valueTerm(ex(1)));
			expect(second).toStrictEqual(valueTerm(ex(2)));
		});

		it('an unbound toString is left as it is', () => {
			const body = [nm('toString'), nm('constructor')];
			const result = substitute(body, bind({ x: ex(1) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
		});
	});

	describe('many — binders and scope', () => {
		it("a lambda's parameters are left, its body substituted without them", () => {
			// (lambda (x) (+ x y)) with x=1, y=2 → (lambda (x) (+ x 2))
			const body = [f(nm('lambda'), f(nm('x')), f(nm('+'), nm('x'), nm('y')))];
			const [result] = substitute(body, bind({ x: ex(1), y: ex(2) }));
			expect(result).toStrictEqual(
				f(nm('lambda'), f(nm('x')), f(nm('+'), nm('x'), valueTerm(ex(2)))),
			);
		});

		it('leaving an inner binder of a name keeps the outer one in force', () => {
			// (lambda (x) ((lambda (x) x) x)) with x bound: nothing replaced
			const body = [
				f(
					nm('lambda'),
					f(nm('x')),
					f(f(nm('lambda'), f(nm('x')), nm('x')), nm('x')),
				),
			];
			expect(substitute(body, bind({ x: ex(1) }))[0]).toBe(body[0]);
		});

		it("a procedure define's own name is not one of its parameters", () => {
			// (if c (define (g) (g)) 1), not a body define: the inner (g) is replaced
			const body = [
				f(
					nm('if'),
					nm('c'),
					f(nm('define'), f(nm('g')), f(nm('g'))),
					valueTerm(ex(1)),
				),
			];
			const [result] = substitute(body, bind({ g: ex(7) }));
			expect(result).toStrictEqual(
				f(
					nm('if'),
					nm('c'),
					f(nm('define'), f(nm('g')), f(valueTerm(ex(7)))),
					valueTerm(ex(1)),
				),
			);
		});

		it('a lambda shadowing every bound name is the same object', () => {
			const body = [f(nm('lambda'), f(nm('x')), nm('x'))];
			expect(substitute(body, bind({ x: ex(1) }))[0]).toBe(body[0]);
		});

		it("a let's initial values see the outer bindings, its body does not see its names", () => {
			// (let ((x x) (z 3)) (+ x y z)) with x=1, y=2
			const body = [
				f(
					nm('let'),
					f(f(nm('x'), nm('x')), f(nm('z'), valueTerm(ex(3)))),
					f(nm('+'), nm('x'), nm('y'), nm('z')),
				),
			];
			const [result] = substitute(body, bind({ x: ex(1), y: ex(2), z: ex(9) }));
			expect(result).toStrictEqual(
				f(
					nm('let'),
					f(f(nm('x'), valueTerm(ex(1))), f(nm('z'), valueTerm(ex(3)))),
					f(nm('+'), nm('x'), valueTerm(ex(2)), nm('z')),
				),
			);
		});

		it("a body define's header parameters shadow inside its body; its header is left", () => {
			// (define (g x) (+ x y)) with x=1, y=2 → (define (g x) (+ x 2))
			const body = [
				f(nm('define'), f(nm('g'), nm('x')), f(nm('+'), nm('x'), nm('y'))),
				f(nm('g'), valueTerm(ex(0))),
			];
			const [definition] = substitute(body, bind({ x: ex(1), y: ex(2) }));
			expect(definition).toStrictEqual(
				f(
					nm('define'),
					f(nm('g'), nm('x')),
					f(nm('+'), nm('x'), valueTerm(ex(2))),
				),
			);
		});

		it("a body define's name shadows across the whole body, before and after it", () => {
			// body: x, (define x 5), x — with x=1 → nothing replaced
			const body = [
				nm('x'),
				f(nm('define'), nm('x'), valueTerm(ex(5))),
				nm('x'),
			];
			const result = substitute(body, bind({ x: ex(1) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
			expect(result[2]).toBe(body[2]);
		});

		it('(define y x) in a body: its expression is substituted, its name left', () => {
			const body = [f(nm('define'), nm('y'), nm('x')), nm('y')];
			const result = substitute(body, bind({ x: ex(1), y: ex(2) }));
			expect(result).toStrictEqual([
				f(nm('define'), nm('y'), valueTerm(ex(1))),
				nm('y'),
			]);
		});

		it('a procedure define in a body shadows its name: (define (g) 1) (g) with g bound', () => {
			const body = [f(nm('define'), f(nm('g')), valueTerm(ex(1))), f(nm('g'))];
			const result = substitute(body, bind({ g: ex(7) }));
			expect(result[1]).toBe(body[1]);
		});

		it("a lambda's own body defines shadow inside that body only", () => {
			// ((lambda () (define x 2) x) x) with x=1 → the operand x replaced, the inner x not
			const inner = f(
				nm('lambda'),
				f(),
				f(nm('define'), nm('x'), valueTerm(ex(2))),
				nm('x'),
			);
			const body = [f(inner, nm('x'))];
			const [result] = substitute(body, bind({ x: ex(1) }));
			expect(result).toStrictEqual(f(inner, valueTerm(ex(1))));
			expect(result?.kind === 'form' && result.items[0]).toBe(inner);
		});

		it('(define x (+ x 1)) in a body with x bound → the same object', () => {
			const body = [
				f(nm('define'), nm('x'), f(nm('+'), nm('x'), valueTerm(ex(1)))),
			];
			expect(substitute(body, bind({ x: ex(9) }))[0]).toBe(body[0]);
		});

		it('(define (g) (g)) then (g) with g bound → both the same objects', () => {
			const body = [f(nm('define'), f(nm('g')), f(nm('g'))), f(nm('g'))];
			const result = substitute(body, bind({ g: ex(9) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
		});

		it('a lambda before a define of x in one body does not see x as bound', () => {
			const body = [
				f(nm('lambda'), f(), nm('x')),
				f(nm('define'), nm('x'), valueTerm(ex(5))),
			];
			const result = substitute(body, bind({ x: ex(1) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
		});

		it('a named let is substituted as any other form, without throwing', () => {
			// (let loop ((i x)) i) with x=1 → (let loop ((i 1)) i)
			const body = [f(nm('let'), nm('loop'), f(f(nm('i'), nm('x'))), nm('i'))];
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('let'), nm('loop'), f(f(nm('i'), valueTerm(ex(1)))), nm('i')),
			]);
		});

		it('a lambda with a lone-symbol parameter list is substituted as any other form', () => {
			const body = [f(nm('lambda'), nm('x'), nm('x'))];
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('lambda'), valueTerm(ex(1)), valueTerm(ex(1))),
			]);
		});

		it('a bare (define) is substituted as any other form, without throwing', () => {
			const body = [f(nm('when'), f(nm('define')), nm('x'))];
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('when'), f(nm('define')), valueTerm(ex(1))),
			]);
		});

		it('a define whose target is neither a name nor a header is substituted as any other form', () => {
			const body = [f(nm('define'), valueTerm(ex(5)), nm('x'))];
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('define'), valueTerm(ex(5)), valueTerm(ex(1))),
			]);
		});

		it('a lambda or let with no body is substituted as any other form', () => {
			const body = [
				f(nm('lambda'), f(nm('x'))),
				f(nm('let'), f(f(nm('x'), nm('x')))),
			];
			const one = valueTerm(ex(1));
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('lambda'), f(one)),
				f(nm('let'), f(f(one, one))),
			]);
		});

		it('a bare (lambda), (let) or (define) does not throw and is unchanged', () => {
			const body = [f(nm('lambda')), f(nm('let')), f(nm('define'))];
			const result = substitute(body, bind({ x: ex(1) }));
			expect(result[0]).toBe(body[0]);
			expect(result[1]).toBe(body[1]);
			expect(result[2]).toBe(body[2]);
		});

		it.each([
			['a binding of one item', f(f(nm('x')))],
			['a binding of three items', f(f(nm('x'), nm('x'), nm('x')))],
			['a binding led by a form', f(f(f(nm('x')), nm('x')))],
			['a binding that is not a form', f(nm('x'))],
			['one good binding and one bad', f(f(nm('x'), nm('x')), nm('x'))],
		])('a let with %s is substituted as any other form', (_label, bindings) => {
			const body = [f(nm('let'), bindings, nm('x'))];
			const [result] = substitute(body, bind({ x: ex(1) }));
			expect(result?.kind === 'form' && result.items[2]).toStrictEqual(
				valueTerm(ex(1)),
			);
		});

		it('a let binding led by a form is substituted whole, its first item included', () => {
			const body = [f(nm('let'), f(f(f(nm('x')), nm('x'))), nm('x'))];
			const one = valueTerm(ex(1));
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('let'), f(f(f(one), one)), one),
			]);
		});

		it('a combination shaped like a let is substituted whole', () => {
			const body = [f(nm('g'), f(f(nm('x'), nm('x'))), nm('x'))];
			const one = valueTerm(ex(1));
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('g'), f(f(one, one)), one),
			]);
		});

		it('a form of no items is unchanged', () => {
			const empty = f();
			expect(substitute([empty], bind({ x: ex(1) }))[0]).toBe(empty);
		});

		it('R-a: a set! target is replaced like any free occurrence', () => {
			const body = [
				f(nm('set!'), nm('count'), f(nm('+'), nm('count'), valueTerm(ex(1)))),
			];
			const [result] = substitute(body, bind({ count: ex(0) }));
			expect(result).toStrictEqual(
				f(
					nm('set!'),
					valueTerm(ex(0)),
					f(nm('+'), valueTerm(ex(0)), valueTerm(ex(1))),
				),
			);
		});

		it('if, cond, and, or, begin, delay, cons-stream: every item substituted', () => {
			const body = [
				f(nm('if'), nm('x'), nm('x'), nm('x')),
				f(nm('cond'), f(nm('x'), nm('x')), f(nm('else'), nm('x'))),
				f(nm('and'), nm('x')),
				f(nm('or'), nm('x')),
				f(nm('begin'), nm('x')),
				f(nm('delay'), nm('x')),
				f(nm('cons-stream'), nm('x'), nm('x')),
			];
			const one = valueTerm(ex(1));
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('if'), one, one, one),
				f(nm('cond'), f(one, one), f(nm('else'), one)),
				f(nm('and'), one),
				f(nm('or'), one),
				f(nm('begin'), one),
				f(nm('delay'), one),
				f(nm('cons-stream'), one, one),
			]);
		});

		it('a form the machine has no rule for: every item substituted', () => {
			const body = [f(nm('when'), nm('x'), nm('x'))];
			expect(substitute(body, bind({ x: ex(1) }))).toStrictEqual([
				f(nm('when'), valueTerm(ex(1)), valueTerm(ex(1))),
			]);
		});

		it('a quotation is data: unchanged', () => {
			const quotation: Term = {
				kind: 'quotation',
				datum: { k: 'symbol', l: 'x' },
				origin: null,
			};
			expect(substitute([quotation], bind({ x: ex(1) }))[0]).toBe(quotation);
		});

		it('a value term is never entered, a lambda value included', () => {
			const lambda: SubstitutionValue = {
				type: 'lambda',
				id: 0,
				name: null,
				parameters: [],
				rest: null,
				body: [nm('x')],
				origin: null,
			};
			const term = valueTerm(lambda);
			expect(substitute([term], bind({ x: ex(1) }))[0]).toBe(term);
		});

		it('every reserved keyword is never replaced, even if bound', () => {
			const keywords = [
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
			const body = keywords.map((name) => nm(name));
			const bound = bind(
				Object.fromEntries(keywords.map((name) => [name, ex(9)])),
			);
			const result = substitute(body, bound);
			for (const [index, term] of body.entries())
				expect(result[index]).toBe(term);
		});

		it('only name terms are replaced, a value or quotation untouched whatever the bindings hold', () => {
			const quotation: Term = {
				kind: 'quotation',
				datum: { k: 'symbol', l: 'undefined' },
				origin: null,
			};
			const value = valueTerm(ex(0));
			const body = [
				quotation,
				value,
				f(nm('lambda'), f(valueTerm(ex(0))), nm('undefined')),
			];
			const [first, second, third] = substitute(
				body,
				bind({ undefined: ex(1) }),
			);
			expect(first).toBe(quotation);
			expect(second).toBe(value);
			expect(third).toStrictEqual(
				f(nm('lambda'), f(valueTerm(ex(0))), valueTerm(ex(1))),
			);
		});

		it('a keyword is never replaced, even if bound', () => {
			const body = [f(nm('if'), nm('x'), valueTerm(ex(1)), valueTerm(ex(2)))];
			const [result] = substitute(body, bind({ if: ex(9), x: ex(1) }));
			expect(result).toStrictEqual(
				f(nm('if'), valueTerm(ex(1)), valueTerm(ex(1)), valueTerm(ex(2))),
			);
		});
	});

	describe('boundaries — depth and size', () => {
		it('a body nested ten thousand forms deep is substituted', () => {
			let term: Term = nm('x');
			for (let depth = 0; depth < 10_000; depth += 1) term = f(nm('f'), term);
			let [result] = substitute([term], bind({ x: ex(1) }));
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (result?.kind !== 'form') throw new Error(`depth ${depth}`);
				result = result.items[1];
			}
			expect(result).toStrictEqual(valueTerm(ex(1)));
		});

		it('ten thousand nested lambdas binding x are left as they are', () => {
			let term: Term = nm('x');
			for (let depth = 0; depth < 10_000; depth += 1) {
				term = f(nm('lambda'), f(nm('x')), term);
			}
			expect(substitute([term], bind({ x: ex(1) }))[0]).toBe(term);
		});

		it('ten thousand nested lambdas binding nothing reach the x inside', () => {
			let term: Term = nm('x');
			for (let depth = 0; depth < 10_000; depth += 1) {
				term = f(nm('lambda'), f(), term);
			}
			let [result] = substitute([term], bind({ x: ex(1) }));
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (result?.kind !== 'form') throw new Error(`depth ${depth}`);
				result = result.items[2];
			}
			expect(result).toStrictEqual(valueTerm(ex(1)));
		});

		it('ten thousand nested lambdas binding distinct names are substituted', () => {
			let [result] = substitute([nestedLambdas(10_000)], bind({ x: ex(1) }));
			for (let depth = 0; depth < 10_000; depth += 1) {
				if (result?.kind !== 'form') throw new Error(`depth ${depth}`);
				result = result.items[2];
			}
			expect(result).toStrictEqual(valueTerm(ex(1)));
		});

		// WHY: copying the shadow counts per binder costs binders², which no
		// correctness test can see — the result is identical. A timeout would
		// guard nothing, since a synchronous body blocks the event loop, so the
		// call is timed: the fastest of three, which damps load. A wall-clock
		// bound, not a ratio of two sizes as `../../reading/tests/build.test.ts`
		// uses: this walk allocates per binder, and under load the linear
		// version's 4× ratio reached 17.8, over the quadratic's 16. Measured
		// 2026-11-13 on one machine: 6.5–8.6 ms alone, up to 38.7 ms with eight
		// copies at once, and about 1700 ms with the counts copied per binder;
		// the whole file ran in 176 ms under Stryker's instrumentation.
		it('ten thousand distinct binders cost well under half a second', () => {
			const term = nestedLambdas(10_000);
			const fastest = Math.min(
				...Array.from({ length: 3 }, () => {
					const started = performance.now();
					substitute([term], bind({ x: ex(1) }));
					return performance.now() - started;
				}),
			);

			expect(fastest).toBeLessThan(500);
		});

		it('a form of ten thousand items is substituted', () => {
			const body = [
				f(nm('f'), ...Array.from({ length: 10_000 }, () => nm('x'))),
			];
			const [result] = substitute(body, bind({ x: ex(1) }));
			expect(result?.kind === 'form' && result.items.at(-1)).toStrictEqual(
				valueTerm(ex(1)),
			);
		});
	});

	describe('interface — sharing and purity', () => {
		it('the terms and arrays it builds are frozen, the terms given are not', () => {
			const unchanged = f(nm('g'));
			const name = nm('x');
			const form = f(nm('h'), unchanged, name);
			const result = substitute([form], bind({ x: ex(1) }));
			const [changed] = result;
			expect(Object.isFrozen(result)).toBe(true);
			expect(Object.isFrozen(changed)).toBe(true);
			expect(changed?.kind === 'form' && Object.isFrozen(changed.items)).toBe(
				true,
			);
			expect(
				changed?.kind === 'form' && Object.isFrozen(changed.items[2]),
			).toBe(true);
			expect(Object.isFrozen(form)).toBe(false);
			expect(Object.isFrozen(unchanged)).toBe(false);
			expect(Object.isFrozen(name)).toBe(false);
		});

		it('a changed form keeps its origin and shares its unchanged items', () => {
			const unchanged = f(nm('g'), nm('y'));
			const form: Term = {
				kind: 'form',
				items: [nm('h'), unchanged, nm('x')],
				origin: '$.0',
			};
			const [result] = substitute([form], bind({ x: ex(1) }));
			expect(result).not.toBe(form);
			expect(result?.origin).toBe('$.0');
			expect(result?.kind === 'form' && result.items[1]).toBe(unchanged);
			expect(result?.kind === 'form' && result.items[0]).toBe(form.items[0]);
		});

		it('the terms given are not changed', () => {
			const body = [f(nm('+'), nm('x'), f(nm('lambda'), f(nm('y')), nm('x')))];
			const before = structuredClone(body);
			substitute(body, bind({ x: ex(1) }));
			expect(body).toStrictEqual(before);
		});
	});
});
