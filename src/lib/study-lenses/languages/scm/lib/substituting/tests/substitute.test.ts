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

describe('substitute', () => {
	describe.skip('zero — nothing to replace', () => {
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

	describe.skip('one — a bound name', () => {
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

	describe.skip('many — binders and scope', () => {
		it("a lambda's parameters are left, its body substituted without them", () => {
			// (lambda (x) (+ x y)) with x=1, y=2 → (lambda (x) (+ x 2))
			const body = [f(nm('lambda'), f(nm('x')), f(nm('+'), nm('x'), nm('y')))];
			const [result] = substitute(body, bind({ x: ex(1), y: ex(2) }));
			expect(result).toStrictEqual(
				f(nm('lambda'), f(nm('x')), f(nm('+'), nm('x'), valueTerm(ex(2)))),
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

		it('a keyword is never replaced, even if bound', () => {
			const body = [f(nm('if'), nm('x'), valueTerm(ex(1)), valueTerm(ex(2)))];
			const [result] = substitute(body, bind({ if: ex(9), x: ex(1) }));
			expect(result).toStrictEqual(
				f(nm('if'), valueTerm(ex(1)), valueTerm(ex(1)), valueTerm(ex(2))),
			);
		});
	});

	describe.skip('boundaries — depth and size', () => {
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

	describe.skip('interface — sharing and purity', () => {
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
