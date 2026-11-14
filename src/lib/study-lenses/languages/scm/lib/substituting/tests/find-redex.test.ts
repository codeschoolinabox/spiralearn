import { describe, expect, it } from 'vitest';

import findRedex from '../find-redex.js';
import type Term from '../types/term.js';

// WHY three constructors: a term written out in full is five lines, and a
// redex test needs nested forms to say anything; each builds one literal and
// holds no logic.
const number = (value: bigint): Term => ({
	kind: 'value',
	value: { type: 'exact-integer', value },
	origin: null,
});
const name = (text: string): Term => ({
	kind: 'name',
	name: text,
	origin: null,
});
const form = (...items: Term[]): Term => ({
	kind: 'form',
	items,
	origin: null,
});

describe('findRedex', () => {
	describe('zero — a value', () => {
		it('a value at the root → null', () => {
			expect(findRedex(number(5n))).toBeNull();
		});
	});

	describe('one — a term that is its own redex', () => {
		it('a name at the root → []', () => {
			expect(findRedex(name('x'))).toStrictEqual([]);
		});

		it('a quotation at the root → []', () => {
			expect(
				findRedex({ kind: 'quotation', datum: null, origin: null }),
			).toStrictEqual([]);
		});

		it('a combination of values under a name → []', () => {
			expect(findRedex(form(name('+'), number(2n), number(3n)))).toStrictEqual(
				[],
			);
		});
	});

	describe('many — applicative order, left to right', () => {
		it('the operator name is never the redex: the first operand is', () => {
			expect(
				findRedex(form(name('+'), form(name('*'), number(2n), number(3n)))),
			).toStrictEqual([1]);
		});

		it('a value operand is skipped for the next one', () => {
			expect(findRedex(form(name('+'), number(1n), name('x')))).toStrictEqual([
				2,
			]);
		});

		it('innermost first: a nested combination of values', () => {
			expect(
				findRedex(
					form(
						name('square'),
						form(
							name('+'),
							form(name('*'), number(2n), number(3n)),
							number(1n),
						),
					),
				),
			).toStrictEqual([1, 1]);
		});

		it('a name operand is its own redex', () => {
			expect(findRedex(form(name('f'), name('x')))).toStrictEqual([1]);
		});

		it('a form operator is searched before the operands', () => {
			expect(
				findRedex(form(form(name('make-adder'), number(1n)), name('x'))),
			).toStrictEqual([0]);
		});

		it('a lambda operator is the redex before the operands', () => {
			expect(
				findRedex(
					form(form(name('lambda'), form(name('y')), name('y')), name('x')),
				),
			).toStrictEqual([0]);
		});

		it('a value operator with value operands → []', () => {
			expect(
				findRedex(
					form(
						{
							kind: 'value',
							value: { type: 'primitive', name: '+' },
							origin: null,
						},
						number(1n),
					),
				),
			).toStrictEqual([]);
		});
	});

	describe('many — the special forms', () => {
		it('if: a predicate to rewrite → inside it', () => {
			expect(
				findRedex(form(name('if'), name('p'), name('a'), name('b'))),
			).toStrictEqual([1]);
		});

		it('if: a value predicate → itself, its branches untouched', () => {
			expect(
				findRedex(form(name('if'), number(1n), name('a'), name('b'))),
			).toStrictEqual([]);
		});

		it('cond: a name test → the test itself', () => {
			expect(
				findRedex(form(name('cond'), form(name('p'), number(1n)))),
			).toStrictEqual([1, 0]);
		});

		it('cond: a combination test → inside the test', () => {
			expect(
				findRedex(
					form(
						name('cond'),
						form(form(name('='), name('n'), number(0n)), number(1n)),
						form(name('else'), number(2n)),
					),
				),
			).toStrictEqual([1, 0, 1]);
		});

		it('cond with no clause left → itself', () => {
			expect(findRedex(form(name('cond')))).toStrictEqual([]);
		});

		it('cond: a value test → itself', () => {
			expect(
				findRedex(form(name('cond'), form(number(0n), name('a')))),
			).toStrictEqual([]);
		});

		it('cond: an else clause first → itself', () => {
			expect(
				findRedex(form(name('cond'), form(name('else'), name('a')))),
			).toStrictEqual([]);
		});

		it.each(['and', 'or'])(
			'%s: a first operand to rewrite → inside it',
			(keyword) => {
				expect(
					findRedex(form(name(keyword), name('p'), name('q'))),
				).toStrictEqual([1]);
			},
		);

		it.each(['and', 'or'])('%s: a value first operand → itself', (keyword) => {
			expect(
				findRedex(form(name(keyword), number(1n), name('q'))),
			).toStrictEqual([]);
		});

		it.each(['and', 'or'])('%s of one operand → itself', (keyword) => {
			expect(findRedex(form(name(keyword), name('p')))).toStrictEqual([]);
		});

		it('begin: a first form to rewrite → inside it', () => {
			expect(
				findRedex(form(name('begin'), name('a'), name('b'))),
			).toStrictEqual([1]);
		});

		it('begin: a value first form → itself', () => {
			expect(
				findRedex(form(name('begin'), number(1n), name('b'))),
			).toStrictEqual([]);
		});

		it('begin of one form → itself', () => {
			expect(findRedex(form(name('begin'), name('a')))).toStrictEqual([]);
		});

		it('let: the first initial value to rewrite → inside it', () => {
			expect(
				findRedex(
					form(
						name('let'),
						form(form(name('a'), number(1n)), form(name('b'), name('x'))),
						name('a'),
					),
				),
			).toStrictEqual([1, 1, 1]);
		});

		it('let: every initial value a value → itself', () => {
			expect(
				findRedex(
					form(name('let'), form(form(name('a'), number(1n))), name('a')),
				),
			).toStrictEqual([]);
		});

		it.each([
			'lambda',
			'quote',
			'define',
			'set!',
			'delay',
			'cons-stream',
			'else',
		])('%s → itself, its operands not searched', (keyword) => {
			expect(
				findRedex(
					form(
						name(keyword),
						name('x'),
						form(name('+'), name('x'), number(1n)),
					),
				),
			).toStrictEqual([]);
		});

		it.each([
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
		])('%s, a form the machine has no rule for → itself', (keyword) => {
			expect(findRedex(form(name(keyword), name('x')))).toStrictEqual([]);
		});

		it('an internal define is reached as a redex inside a begin', () => {
			expect(
				findRedex(
					form(
						name('begin'),
						form(
							name('define'),
							name('y'),
							form(name('*'), number(2n), number(2n)),
						),
						name('y'),
					),
				),
			).toStrictEqual([1]);
		});
	});

	describe('boundaries — empty and misshapen forms', () => {
		it('the empty form → []', () => {
			expect(findRedex(form())).toStrictEqual([]);
		});

		it('an if with no predicate → []', () => {
			expect(findRedex(form(name('if')))).toStrictEqual([]);
		});

		it('a cond clause that is an empty form → []', () => {
			expect(findRedex(form(name('cond'), form()))).toStrictEqual([]);
		});

		it('a let with a misshapen later binding → itself at once', () => {
			expect(
				findRedex(
					form(
						name('let'),
						form(form(name('a'), form(name('f'), name('x'))), form(name('b'))),
						name('a'),
					),
				),
			).toStrictEqual([]);
		});

		it('a cond clause that is not a form → []', () => {
			expect(findRedex(form(name('cond'), name('x')))).toStrictEqual([]);
		});

		it('a let whose binding is not a form of two items → []', () => {
			expect(
				findRedex(form(name('let'), form(name('a')), name('a'))),
			).toStrictEqual([]);
		});

		it('a let with no binding list → []', () => {
			expect(findRedex(form(name('let')))).toStrictEqual([]);
		});

		it('a let whose binding has three items → itself, nothing searched', () => {
			expect(
				findRedex(
					form(
						name('let'),
						form(form(name('a'), form(name('f'), name('x')), number(1n))),
						name('a'),
					),
				),
			).toStrictEqual([]);
		});

		it('a lambda whose parameter list looks like bindings → itself, its items not searched', () => {
			expect(
				findRedex(
					form(
						name('lambda'),
						form(form(name('a'), form(name('f'), name('x')))),
						name('a'),
					),
				),
			).toStrictEqual([]);
		});

		it('a form ten thousand deep is searched to its bottom', () => {
			expect(
				findRedex(
					JSON.parse(
						`${'{"kind":"form","origin":null,"items":[{"kind":"name","name":"f","origin":null},'.repeat(10_000)}{"kind":"name","name":"x","origin":null}${']}'.repeat(10_000)}`,
					) as Term,
				),
			).toHaveLength(10_000);
		});
	});

	describe('interfaces — a keyword only counts as the first item', () => {
		it('a keyword name as an operand is its own redex', () => {
			expect(findRedex(form(name('f'), name('if')))).toStrictEqual([1]);
		});
	});

	describe('interfaces — what it returns', () => {
		it.each([
			['the root', name('x'), []],
			['a nested redex', form(name('f'), form(name('g'), name('x'))), [1, 1]],
		])('%s → a frozen path', (_label, expression, expected) => {
			const path = findRedex(expression);
			expect(path).toStrictEqual(expected);
			expect(Object.isFrozen(path)).toBe(true);
		});
	});
});
