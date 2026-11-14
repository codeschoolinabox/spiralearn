import { describe, expect, it } from 'vitest';

import quoteDatum from '../../evaluating/quote-datum.js';
import type Heap from '../../evaluating/types/heap.js';
import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import rewriteRedex from '../rewrite-redex.js';
import toTerm from '../to-term.js';
import type LambdaProcedure from '../types/lambda-procedure.js';
import type MachineState from '../types/machine-state.js';
import type RedexOutcome from '../types/redex-outcome.js';
import type SubstitutionValue from '../types/substitution-value.js';
import type Term from '../types/term.js';

// WHY read the source: a term written out by hand hides the expression a row
// is about; every source here reads, so the cast holds.
const datumOf = (source: string): Datum =>
	(read(source) as ReadSuccess).datums[0];

/** The term a source converts to at `path`; fails the test on a refusal. */
const termOf = (source: string, path = '$.0'): Term => {
	const result = toTerm(datumOf(source), path);
	if ('message' in result) throw new Error(result.message);
	return result;
};

const ex = (n: number): SubstitutionValue => ({
	type: 'exact-integer',
	value: BigInt(n),
});
const bool = (value: boolean): SubstitutionValue => ({
	type: 'boolean',
	value,
});
const unspecified: SubstitutionValue = { type: 'unspecified' };
const valueTerm = (value: SubstitutionValue, origin: string | null): Term => ({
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

const stateOf = (
	expression: Term,
	overrides: Partial<MachineState> = {},
): MachineState => ({
	program: [],
	formIndex: 0,
	expression,
	defining: null,
	globals: bind({}),
	heap: [],
	nextProcedureId: 0,
	...overrides,
});

/** A lambda value made from a `(lambda …)` source, as the machine makes one. */
const lambdaOf = (
	source: string,
	id: number,
	name: string | null = null,
): LambdaProcedure => {
	const term = termOf(source);
	if (term.kind !== 'form') throw new Error('not a lambda');
	const [, header, ...body] = term.items;
	if (header?.kind !== 'form' || body[0] === undefined) {
		throw new Error('not a lambda');
	}
	return {
		type: 'lambda',
		id,
		name,
		parameters: header.items.map((item) =>
			item.kind === 'name' ? item.name : '?',
		),
		rest: null,
		body: [body[0], ...body.slice(1)],
		origin: null,
	};
};

/** The outcome of rewriting a source's whole term as the redex. */
const rewrite = (
	source: string,
	overrides: Partial<MachineState> = {},
): RedexOutcome => {
	const term = termOf(source);
	return rewriteRedex(term, stateOf(term, overrides));
};

// WHY compare without origins: a row is about the shape a rule gives; the
// origins have rows of their own below.
const withoutOrigins = (value: unknown): unknown =>
	JSON.parse(
		JSON.stringify(value, (key, field: unknown) => {
			// WHY void: a replacer drops a key by answering undefined.
			if (key === 'origin') return void 0;
			return typeof field === 'bigint' ? `${field}n` : field;
		}),
	) as unknown;

/** The term a rewrite gives; fails the test for any other outcome. */
const afterOf = (outcome: RedexOutcome): Term => {
	if (outcome.kind !== 'rewrite') {
		throw new Error(
			`not a rewrite: ${JSON.stringify(withoutOrigins(outcome))}`,
		);
	}
	return outcome.after;
};

const becomes = (
	source: string,
	expected: Term | string,
	overrides: Partial<MachineState> = {},
): void => {
	const after = afterOf(rewrite(source, overrides));
	const wanted = typeof expected === 'string' ? termOf(expected) : expected;
	expect(withoutOrigins(after)).toStrictEqual(withoutOrigins(wanted));
};

const ruleOf = (
	source: string,
	overrides: Partial<MachineState> = {},
): string => {
	const outcome = rewrite(source, overrides);
	return outcome.kind === 'rewrite' ? outcome.rule : outcome.kind;
};

const failureOf = (source: string, overrides: Partial<MachineState> = {}) => {
	const outcome = rewrite(source, overrides);
	if (outcome.kind !== 'error')
		throw new Error(`not an error: ${outcome.kind}`);
	return outcome.failure;
};

const causeOf = (source: string, overrides: Partial<MachineState> = {}) => {
	const outcome = rewrite(source, overrides);
	return outcome.kind === 'model-break' ? outcome.cause : outcome.kind;
};

const square = lambdaOf('(lambda (x) (* x x))', 7, 'square');
const plus = valueTerm({ type: 'primitive', name: '+' }, null);

describe('rewriteRedex', () => {
	describe('zero — the empty special forms', () => {
		it('(and) → #t', () => {
			becomes('(and)', valueTerm(bool(true), null));
		});

		it('(or) → #f', () => {
			becomes('(or)', valueTerm(bool(false), null));
		});

		it('(cond), which a false last test steps to → the unspecified value', () => {
			becomes('(cond)', valueTerm(unspecified, null));
			expect(ruleOf('(cond)')).toBe('cond');
		});
	});

	describe('one — names and quotations', () => {
		it('a name a define bound → its value (rule name)', () => {
			const globals = bind({ n: ex(5) });
			becomes('n', valueTerm(ex(5), null), { globals });
			expect(ruleOf('n', { globals })).toBe('name');
		});

		it('a global value is the very object bound, not a copy', () => {
			const bound = ex(5);
			const outcome = rewrite('n', { globals: bind({ n: bound }) });
			const after = afterOf(outcome);
			expect(after.kind === 'value' && after.value).toBe(bound);
		});

		it('a primitive name → the primitive', () => {
			becomes('car', valueTerm({ type: 'primitive', name: 'car' }, null));
		});

		it('a global shadows the primitive of its name', () => {
			becomes('car', valueTerm(ex(1), null), { globals: bind({ car: ex(1) }) });
		});

		it('an unbound name → unbound-name, naming it, at its origin', () => {
			const term = termOf('zz', '$.4');
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'error' && outcome.failure).toMatchObject({
				kind: 'unbound-name',
				origin: '$.4',
			});
			expect(outcome.kind === 'error' && outcome.failure.message).toContain(
				'zz',
			);
		});

		it("'x → the symbol x (rule quote)", () => {
			becomes("'x", valueTerm({ type: 'symbol', name: 'x' }, null));
			expect(ruleOf("'x")).toBe('quote');
		});

		it("'(1 2) → a list allocated on the state's heap", () => {
			const heap: Heap<LambdaProcedure> = [];
			const after = afterOf(rewrite("'(1 2)", { heap }));
			expect(after.kind === 'value' && after.value.type).toBe('pair');
			expect(heap).toHaveLength(2);
		});
	});

	describe('one — lambda', () => {
		it('an anonymous lambda → a lambda value with the next id, and the id moves on', () => {
			const outcome = rewrite('(lambda (a b) (+ a b))', { nextProcedureId: 4 });
			const after = afterOf(outcome);
			expect(outcome.kind === 'rewrite' && outcome.rule).toBe('lambda');
			expect(outcome.kind === 'rewrite' && outcome.nextProcedureId).toBe(5);
			expect(after.kind === 'value' && after.value).toMatchObject({
				type: 'lambda',
				id: 4,
				name: null,
				parameters: ['a', 'b'],
				rest: null,
			});
		});

		it('its body is the terms as they stand, the same objects', () => {
			const term = termOf('(lambda (x) (f x) x)');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(
				after.kind === 'value' &&
					after.value.type === 'lambda' &&
					after.value.body,
			).toStrictEqual(term.kind === 'form' ? term.items.slice(2) : []);
			expect(
				after.kind === 'value' &&
					after.value.type === 'lambda' &&
					term.kind === 'form' &&
					after.value.body[0] === term.items[2],
			).toBe(true);
		});

		it('a lambda written as the whole value of (define sq e) takes the name sq', () => {
			const term = termOf('(lambda (x) x)', '$.3.1.1.0');
			const outcome = rewriteRedex(
				term,
				stateOf(term, { formIndex: 3, defining: 'sq' }),
			);
			const after = afterOf(outcome);
			expect(after.kind === 'value' && after.value).toMatchObject({
				name: 'sq',
			});
		});

		it('a lambda made inside the value of (define f e) is anonymous, as MIT has it', () => {
			const term = termOf('(lambda (x) x)', '$.3.1.1.0.1.1.0');
			const after = afterOf(
				rewriteRedex(term, stateOf(term, { formIndex: 3, defining: 'f' })),
			);
			expect(after.kind === 'value' && after.value).toMatchObject({
				name: null,
			});
		});

		it('(define f (let () (lambda (x) x))): the lambda the let gives is anonymous, as MIT has it', () => {
			const term = termOf('(let () (lambda (x) x))', '$.3.1.1.0');
			const state = stateOf(term, { formIndex: 3, defining: 'f' });
			const body = afterOf(rewriteRedex(term, state));
			const after = afterOf(rewriteRedex(body, { ...state, expression: body }));
			expect(after.kind === 'value' && after.value).toMatchObject({
				name: null,
			});
		});

		it('the first lambda of a run takes id 0, and the next id is 1', () => {
			const outcome = rewrite('(lambda () 1)', { nextProcedureId: 0 });
			const after = afterOf(outcome);
			expect(after.kind === 'value' && after.value).toMatchObject({ id: 0 });
			expect(outcome.kind === 'rewrite' && outcome.nextProcedureId).toBe(1);
		});

		it('another form index → anonymous', () => {
			const term = termOf('(lambda (x) x)', '$.3.1.1.0');
			const after = afterOf(
				rewriteRedex(term, stateOf(term, { formIndex: 2, defining: 'f' })),
			);
			expect(after.kind === 'value' && after.value).toMatchObject({
				name: null,
			});
		});

		it('its origin is the redex’s', () => {
			const term = termOf('(lambda () 1)', '$.2');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after.kind === 'value' && after.value).toMatchObject({
				origin: '$.2',
			});
		});
	});

	describe('many — if, cond, and, or, let, begin', () => {
		it.each([
			['(if #t 1 2)', '1'],
			['(if 0 1 2)', '1'],
			['(if "" 1 2)', '1'],
			['(if #f 1 2)', '2'],
			['(if #t 1)', '1'],
		])('%s → %s (rule if)', (source, expected) => {
			becomes(source, expected);
			expect(ruleOf(source)).toBe('if');
		});

		it('(if #f 1) → the unspecified value', () => {
			becomes('(if #f 1)', valueTerm(unspecified, null));
		});

		it.each([
			['(cond (else 1))', '1'],
			['(cond (#t 1) (else 2))', '1'],
			['(cond (#t (f 1) 2))', '(begin (f 1) 2)'],
			['(cond (else (f 1) 2))', '(begin (f 1) 2)'],
			['(cond (5))', '5'],
			['(cond (#f 1) (else 2))', '(cond (else 2))'],
			['(cond (#f 1) (#t 2))', '(cond (#t 2))'],
		])('%s → %s (rule cond)', (source, expected) => {
			becomes(source, expected);
			expect(ruleOf(source)).toBe('cond');
		});

		it('(cond (#f 1)) → (cond), headed by the redex’s own cond', () => {
			const term = termOf('(cond (#f 1))');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after.kind === 'form' && after.items).toHaveLength(1);
			expect(after.kind === 'form' && term.kind === 'form').toBe(true);
			expect(after.kind === 'form' && after.items[0]).toBe(
				term.kind === 'form' ? term.items[0] : undefined,
			);
		});

		it.each([
			['(and (f 1))', '(f 1)'],
			['(or (f 1))', '(f 1)'],
			['(begin (f 1))', '(f 1)'],
		])('one operand that is not a value: %s → %s', (source, expected) => {
			becomes(source, expected);
		});

		it.each([
			['(if #t (f 1) 2)', 2],
			['(if #f 1 (f 2))', 3],
		])(
			'the branch %s becomes is the same object, its own origin kept',
			(source, index) => {
				const term = termOf(source, '$.4');
				if (term.kind !== 'form') throw new Error('not a form');
				const after = afterOf(rewriteRedex(term, stateOf(term)));
				expect(after).toBe(term.items[index]);
				expect(after.origin).not.toBe('$.4');
			},
		);

		it('(let () (f 1)) → its one body term, the same object', () => {
			const term = termOf('(let () (f 1))');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after).toBe(term.kind === 'form' ? term.items[2] : undefined);
		});

		it('(or 5 (f 1)) → the 5 term itself', () => {
			const term = termOf('(or 5 (f 1))');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after).toBe(term.kind === 'form' ? term.items[1] : undefined);
		});

		it('(and #f (f 1)) → the #f term itself', () => {
			const term = termOf('(and #f (f 1))');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after).toBe(term.kind === 'form' ? term.items[1] : undefined);
		});

		it.each([
			['(cond (#t (f 1)))', 1],
			['(cond (5))', 0],
		])('%s → the clause’s own term itself', (source, index) => {
			const term = termOf(source);
			const clause = term.kind === 'form' ? term.items[1] : undefined;
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after).toBe(
				clause?.kind === 'form' ? clause.items[index] : undefined,
			);
		});

		it('a begin made of a body is headed by a new begin name of origin null', () => {
			const after = afterOf(rewrite('(let () (f 1) 2)'));
			expect(after.kind === 'form' && after.items[0]).toStrictEqual({
				kind: 'name',
				name: 'begin',
				origin: null,
			});
			expect(Object.isFrozen(after.kind === 'form' && after.items)).toBe(true);
		});

		it.each([
			['(and 5)', '5'],
			['(and #f (f 1))', '#f'],
			['(and 1 (f 1) 2)', '(and (f 1) 2)'],
			['(or 5)', '5'],
			['(or 5 (f 1))', '5'],
			['(or #f (f 1) 2)', '(or (f 1) 2)'],
		])('%s → %s', (source, expected) => {
			becomes(source, expected);
		});

		it('and and or have their own rules', () => {
			expect(ruleOf('(and 1 2)')).toBe('and');
			expect(ruleOf('(or 1 2)')).toBe('or');
		});

		it.each([
			['(let ((x 1) (y 2)) (+ x y))', '(+ 1 2)'],
			['(let ((x 1)) (f x) x)', '(begin (f 1) 1)'],
			['(let () 3)', '3'],
		])('%s → %s (rule let)', (source, expected) => {
			becomes(source, expected);
			expect(ruleOf(source)).toBe('let');
		});

		it.each([
			['(begin 5)', '5'],
			['(begin 1 (f 2) 3)', '(begin (f 2) 3)'],
		])('%s → %s (rule begin)', (source, expected) => {
			becomes(source, expected);
			expect(ruleOf(source)).toBe('begin');
		});

		it('a form of the rest keeps the redex’s own head term and origin', () => {
			const term = termOf('(begin 1 2 3)', '$.6');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after.kind === 'form' && term.kind === 'form').toBe(true);
			expect(
				after.kind === 'form' && term.kind === 'form' && after.items[0],
			).toBe(term.kind === 'form' ? term.items[0] : undefined);
			expect(after.origin).toBe('$.6');
		});
	});

	describe('many — combinations', () => {
		it('(+ 2 3) → 5 (rule primitive)', () => {
			becomes('(+ 2 3)', valueTerm(ex(5), null));
			expect(ruleOf('(+ 2 3)')).toBe('primitive');
		});

		it('a primitive as a value operator applies too', () => {
			const term: Term = {
				kind: 'form',
				items: [
					valueTerm({ type: 'primitive', name: '*' }, null),
					valueTerm(ex(2), null),
					valueTerm(ex(4), null),
				],
				origin: '$.0',
			};
			expect(
				withoutOrigins(afterOf(rewriteRedex(term, stateOf(term)))),
			).toStrictEqual(withoutOrigins(valueTerm(ex(8), null)));
		});

		it('(cons 1 2) allocates its pair on the state’s heap', () => {
			const heap: Heap<LambdaProcedure> = [];
			rewrite('(cons 1 2)', { heap });
			expect(heap).toHaveLength(1);
		});

		it.each([
			['(car 1)', 'wrong-type'],
			['(/ 1 0)', 'division-by-zero'],
			['(/ 1 3)', 'exact-rational'],
			['(not 1 2)', 'arity'],
		])('%s → a %s error, as the primitive answers', (source, kind) => {
			expect(failureOf(source)).toMatchObject({ kind, origin: '$.0' });
		});

		it('a primitive failure keeps the primitive’s message', () => {
			expect(failureOf('(car 1)').message).toContain('car');
		});

		it('(square 5) → (* 5 5) (rule compound)', () => {
			const globals = bind({ square });
			becomes('(square 5)', '(* 5 5)', { globals });
			expect(ruleOf('(square 5)', { globals })).toBe('compound');
		});

		it('a body of several forms becomes a begin of them', () => {
			const globals = bind({ g: lambdaOf('(lambda (x) (f x) x)', 1, 'g') });
			becomes('(g 2)', '(begin (f 2) 2)', { globals });
		});

		it('a lambda as a value operator applies too', () => {
			const term: Term = {
				kind: 'form',
				items: [valueTerm(square, null), valueTerm(ex(3), null)],
				origin: '$.0',
			};
			expect(
				withoutOrigins(afterOf(rewriteRedex(term, stateOf(term)))),
			).toStrictEqual(withoutOrigins(termOf('(* 3 3)')));
		});

		it.each([
			['(square)', /\b0\b/],
			['(square 1 2)', /\b2\b/],
		])('%s → an arity error giving both counts', (source, given) => {
			const failure = failureOf(source, { globals: bind({ square }) });
			expect(failure.kind).toBe('arity');
			expect(failure.message).toMatch(given);
			expect(failure.message).toMatch(/\b1\b/);
		});

		it('an anonymous lambda given the wrong number of operands → an arity error, calling it anonymous', () => {
			const term: Term = {
				kind: 'form',
				items: [
					valueTerm(lambdaOf('(lambda (x) x)', 1), null),
					valueTerm(ex(1), null),
					valueTerm(ex(2), null),
				],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'error' && outcome.failure.message).toMatch(
				/anonymous/,
			);
		});

		it('a named lambda given the wrong number of operands → an arity error naming it, with each count in its own words', () => {
			const failure = failureOf('(square 1 2)', { globals: bind({ square }) });
			expect(failure.message).toMatch(/square/);
			expect(failure.message).toMatch(/\b2\b.*\b1\b/);
			expect(failure.message).toMatch(/\b2 arguments\b/);
			expect(failure.message).toMatch(/\b1 argument\b(?!s)/);
		});

		it('an unbound name → the message names it and says no more', () => {
			const { message } = failureOf('zz');
			expect(message).toMatch(/\bzz\b/);
			expect(message).not.toMatch(/operator/);
		});

		it('an inexact number applied → not-a-procedure, naming a number', () => {
			const term: Term = {
				kind: 'form',
				items: [valueTerm({ type: 'inexact-real', value: 1.5 }, null)],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'error' && outcome.failure.message).toContain(
				'number',
			);
		});

		it.each([
			['(5 1)', 'number'],
			['("s" 1)', 'string'],
			['(#t 1)', 'boolean'],
		])('%s → not-a-procedure, naming the kind (%s)', (source, kind) => {
			const failure = failureOf(source);
			expect(failure.kind).toBe('not-a-procedure');
			expect(failure.message).toContain(kind);
		});

		it.each([
			[{ type: 'symbol', name: 'a' } as const, 'symbol'],
			[{ type: 'empty-list' } as const, 'empty list'],
			[{ type: 'pair', id: 0 } as const, 'list'],
			[{ type: 'unspecified' } as const, 'unspecified'],
		])(
			'a %s value applied → not-a-procedure, naming its kind',
			(value, kind) => {
				const heap: Heap<LambdaProcedure> = [
					{ car: ex(1), cdr: { type: 'empty-list' } },
				];
				const term: Term = {
					kind: 'form',
					items: [valueTerm(value, null), valueTerm(ex(1), null)],
					origin: '$.0',
				};
				const outcome = rewriteRedex(term, stateOf(term, { heap }));
				if (outcome.kind !== 'error') throw new Error(outcome.kind);
				expect(outcome.failure.kind).toBe('not-a-procedure');
				expect(outcome.failure.message).toContain(kind);
			},
		);

		it('the empty list applied is named the empty list, not a list', () => {
			const term: Term = {
				kind: 'form',
				items: [valueTerm({ type: 'empty-list' }, null)],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term));
			expect(
				outcome.kind === 'error' &&
					/\bempty list\b/.test(outcome.failure.message),
			).toBe(true);
		});

		it('an unbound operator → unbound-name at the operator’s origin, naming it', () => {
			const failure = failureOf('(zz 1)');
			expect(failure).toMatchObject({ kind: 'unbound-name', origin: '$.0.0' });
			expect(failure.message).toContain('zz');
		});

		it('(apply + (list 1 2)) → (+ 1 2), its operator the value (rule apply)', () => {
			const heap: Heap<LambdaProcedure> = [];
			const list = quoteDatum<LambdaProcedure>(datumOf('(1 2)'), heap);
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'apply', origin: null },
					plus,
					valueTerm(list, null),
				],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term, { heap }));
			expect(outcome.kind === 'rewrite' && outcome.rule).toBe('apply');
			expect(withoutOrigins(afterOf(outcome))).toStrictEqual(
				withoutOrigins({
					kind: 'form',
					items: [
						valueTerm({ type: 'primitive', name: '+' }, null),
						valueTerm(ex(1), null),
						valueTerm(ex(2), null),
					],
					origin: null,
				}),
			);
		});

		it("(apply f 1 '(2)) puts the operands before the list's elements", () => {
			const heap: Heap<LambdaProcedure> = [];
			const list = quoteDatum<LambdaProcedure>(datumOf('(2)'), heap);
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'apply', origin: null },
					valueTerm(square, null),
					valueTerm(ex(1), null),
					valueTerm(list, null),
				],
				origin: '$.0',
			};
			const after = afterOf(rewriteRedex(term, stateOf(term, { heap })));
			expect(withoutOrigins(after)).toStrictEqual(
				withoutOrigins({
					kind: 'form',
					items: [
						valueTerm(square, null),
						valueTerm(ex(1), null),
						valueTerm(ex(2), null),
					],
					origin: null,
				}),
			);
		});

		it.each([
			['(apply +) → an arity error (MIT answers 0)', [plus], 'arity'],
			[
				'(apply + 5) → a wrong-type error: 5 is not a list',
				[plus, valueTerm(ex(5), null)],
				'wrong-type',
			],
			[
				"(apply + '(1 . 2)) → a wrong-type error: an improper list",
				[plus, valueTerm({ type: 'pair', id: 0 }, null)],
				'wrong-type',
			],
		] as const)('%s', (_label, operands, kind) => {
			const term: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'apply', origin: null }, ...operands],
				origin: '$.0',
			};
			// WHY a heap: the improper list's one cell, (1 . 2), is pair 0.
			const heap: Heap<LambdaProcedure> = [{ car: ex(1), cdr: ex(2) }];
			const outcome = rewriteRedex(term, stateOf(term, { heap }));
			expect(outcome.kind === 'error' && outcome.failure.kind).toBe(kind);
		});

		it.each([
			['(apply +)', [plus]],
			['(apply + 5)', [plus, valueTerm(ex(5), null)]],
		] as const)('%s → a failure that names apply', (_label, operands) => {
			const term: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'apply', origin: null }, ...operands],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'error' && outcome.failure.message).toMatch(
				/^apply:/,
			);
		});

		it.each(['apply', 'force'])(
			'%s standing as an operand is unbound, the message saying it is known only as an operator',
			(name) => {
				const failure = failureOf(name);
				expect(failure.kind).toBe('unbound-name');
				expect(failure.message).toContain('operator');
			},
		);

		it('a program’s own apply is called as any procedure', () => {
			const globals = bind({ apply: lambdaOf('(lambda (f x) x)', 2, 'apply') });
			expect(ruleOf('(apply 1 2)', { globals })).toBe('compound');
		});
	});

	describe('exceptions — where the model breaks', () => {
		it.each([
			['(set! x 1)', 'set!'],
			['(delay (f 1))', 'delay'],
			['(cons-stream 1 (f 2))', 'cons-stream'],
		])('%s → a model break, cause %s', (source, cause) => {
			expect(causeOf(source)).toBe(cause);
		});

		it('a set! whose target was substituted to a value breaks too: (set! 0 (+ 0 1))', () => {
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'set!', origin: null },
					valueTerm(ex(0), null),
					termOf('(+ 0 1)'),
				],
				origin: '$.0',
			};
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'model-break' && outcome.cause).toBe('set!');
		});

		it('a define reaching here stands in a body → internal-define', () => {
			const lambda = termOf('(lambda () (define y 1) y)');
			const define = lambda.kind === 'form' ? lambda.items[2] : undefined;
			if (define === undefined) throw new Error('no define');
			const outcome = rewriteRedex(define, stateOf(define));
			expect(outcome.kind === 'model-break' && outcome.cause).toBe(
				'internal-define',
			);
			expect(Object.isFrozen(outcome)).toBe(true);
		});

		it('(force p), force unbound → a model break, cause force', () => {
			expect(causeOf('(force 1)')).toBe('force');
		});

		it('a program’s own force is called, and nothing breaks', () => {
			const globals = bind({ force: lambdaOf('(lambda (p) p)', 3, 'force') });
			expect(ruleOf('(force 1)', { globals })).toBe('compound');
		});

		it.each([['(set-car! 1 2)'], ['(set-cdr! 1)']])(
			'%s breaks before its operands are checked',
			(source) => {
				expect(causeOf(source)).toBe(
					source.startsWith('(set-car!') ? 'set-car!' : 'set-cdr!',
				);
			},
		);

		it('set-car! reached through another name breaks too', () => {
			const globals = bind({ poke: { type: 'primitive', name: 'set-car!' } });
			expect(causeOf('(poke 1 2)', { globals })).toBe('set-car!');
		});
	});

	describe('exceptions — a redex no program reaches', () => {
		it('a value → RangeError', () => {
			const redex = valueTerm(ex(1), null);
			expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
		});

		it.each(['else', 'when', 'let*', 'quote'])(
			'a form headed by %s → RangeError',
			(keyword) => {
				const redex: Term = {
					kind: 'form',
					items: [
						{ kind: 'name', name: keyword, origin: null },
						valueTerm(ex(1), null),
					],
					origin: null,
				};
				expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
			},
		);

		it.each([
			['()', []],
			['(begin)', ['begin']],
			['(if)', ['if']],
			['(if #t)', ['if', '#t']],
		])('%s built by hand → RangeError', (_label, heads) => {
			const redex: Term = {
				kind: 'form',
				items: heads.map(
					(name): Term =>
						name === '#t'
							? valueTerm(bool(true), null)
							: { kind: 'name', name, origin: null },
				),
				origin: null,
			};
			expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
		});

		describe('a special form too short or misshapen for its rule', () => {
			const name = (text: string): Term => ({
				kind: 'name',
				name: text,
				origin: null,
			});
			const list = (...items: Term[]): Term => ({
				kind: 'form',
				items,
				origin: null,
			});
			const one = valueTerm(ex(1), null);

			it.each([
				['(lambda): no items after the head', list(name('lambda'))],
				['(let): no items after the head', list(name('let'))],
				['(if #t 1 2 3): too many items', list(name('if'), one, one, one, one)],
				['(begin): no forms', list(name('begin'))],
			])('%s → RangeError', (_label, redex) => {
				expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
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
			])(
				'a form headed by %s, a keyword with no rule → RangeError',
				(keyword) => {
					const redex = list(name(keyword), one);
					expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
				},
			);

			it('the error says it is a redex no program reaches', () => {
				const redex = valueTerm(ex(1), null);
				expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(
					/no program reaches/,
				);
			});

			it.each([
				['(lambda 1 1): no parameter list', list(name('lambda'), one, one)],
				[
					'(lambda (1) 1): a parameter that is no name',
					list(name('lambda'), list(one), one),
				],
				['(lambda (x)): no body', list(name('lambda'), list(name('x')))],
				['(cond 1): a clause that is no form', list(name('cond'), one)],
				['(cond ()): an empty clause', list(name('cond'), list())],
				[
					'(cond (else)): an else clause with no expression',
					list(name('cond'), list(name('else'))),
				],
				[
					'(cond (x 1)): a test that is neither a value nor else',
					list(name('cond'), list(name('x'), one)),
				],
				['(let 1 1): no binding list', list(name('let'), one, one)],
				[
					'(let ((x 1))): no body',
					list(name('let'), list(list(name('x'), one))),
				],
				[
					'(let (1) 1): a binding that is no form',
					list(name('let'), list(one), one),
				],
				[
					'(let ((x)) 1): a binding of one item',
					list(name('let'), list(list(name('x'))), one),
				],
				[
					'(let ((x 1 2)) 1): a binding of three items',
					list(name('let'), list(list(name('x'), one, one)), one),
				],
				[
					'(let ((1 1)) 1): a binding that names nothing',
					list(name('let'), list(list(one, one)), one),
				],
				[
					'(let ((x y)) 1): an initial value not yet a value',
					list(name('let'), list(list(name('x'), name('y'))), one),
				],
				['((f) 1): an operator that is a form', list(list(name('f')), one)],
				[
					"('f 1): an operator that is a quotation",
					list({ kind: 'quotation', datum: null, origin: null }, one),
				],
			])('%s → RangeError', (_label, redex) => {
				expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
			});
		});

		it('a combination with an operand not yet a value → RangeError', () => {
			const redex = termOf('(+ 1 (f 2))');
			expect(() => rewriteRedex(redex, stateOf(redex))).toThrow(RangeError);
		});
	});

	describe('interface — the origin, what is frozen, what is left alone', () => {
		it('a computed term’s origin is the redex’s', () => {
			const term = termOf('(+ 2 3)', '$.5');
			const after = afterOf(rewriteRedex(term, stateOf(term)));
			expect(after.origin).toBe('$.5');
		});

		it('a failure’s origin is the redex’s', () => {
			const term = termOf('(car 1)', '$.5');
			const outcome = rewriteRedex(term, stateOf(term));
			expect(outcome.kind === 'error' && outcome.failure.origin).toBe('$.5');
		});

		it('nextProcedureId is unchanged by a rule that makes no lambda', () => {
			const outcome = rewrite('(+ 1 2)', { nextProcedureId: 9 });
			expect(outcome.kind === 'rewrite' && outcome.nextProcedureId).toBe(9);
		});

		it('the outcome, the term built and a lambda made are frozen', () => {
			const outcome = rewrite('(lambda (x) x)');
			const after = afterOf(outcome);
			expect(Object.isFrozen(outcome)).toBe(true);
			expect(Object.isFrozen(after)).toBe(true);
			const made = after.kind === 'value' ? after.value : undefined;
			expect(Object.isFrozen(made)).toBe(true);
			expect(
				made?.type === 'lambda' &&
					Object.isFrozen(made.parameters) &&
					Object.isFrozen(made.body),
			).toBe(true);
		});

		it('a failure is frozen', () => {
			const outcome = rewrite('(car 1)');
			expect(outcome.kind === 'error' && Object.isFrozen(outcome.failure)).toBe(
				true,
			);
		});

		it('the state and the redex are not changed, nor frozen', () => {
			const term = termOf('(let ((x 1)) (+ x 1))');
			const state = stateOf(term, { globals: bind({ g: ex(1) }) });
			const before = withoutOrigins(state);
			rewriteRedex(term, state);
			expect(withoutOrigins(state)).toStrictEqual(before);
			expect(Object.isFrozen(state)).toBe(false);
			expect(Object.isFrozen(state.globals)).toBe(false);
		});
	});
});
