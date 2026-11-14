import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import applyPrimitive from '../../evaluating/apply-primitive.js';
import type PrimitiveName from '../../evaluating/types/primitive-name.js';
import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import rewriteRedex from '../rewrite-redex.js';
import toTerm from '../to-term.js';
import type MachineState from '../types/machine-state.js';
import type SubstitutionValue from '../types/substitution-value.js';
import type Term from '../types/term.js';

/** The term a source converts to; fails the test on a refusal. */
const termOf = (source: string): Term => {
	// WHY the cast: every source here reads.
	const result = toTerm((read(source) as ReadSuccess).datums[0], '$.0');
	if ('message' in result) throw new Error(result.message);
	return result;
};

const valueTerm = (value: SubstitutionValue): Term => ({
	kind: 'value',
	value,
	origin: null,
});

const form = (items: readonly Term[]): Term => ({
	kind: 'form',
	items,
	origin: '$.0',
});

const stateOf = (
	expression: Term,
	overrides: Partial<MachineState> = {},
): MachineState => ({
	program: [],
	formIndex: 0,
	expression,
	defining: null,
	globals: Object.create(null) as Record<string, SubstitutionValue>,
	heap: [],
	nextProcedureId: 0,
	...overrides,
});

// WHY no pair: a pair's reference needs a heap cell, and these rows hold none.
const atom: fc.Arbitrary<SubstitutionValue> = fc.oneof(
	fc
		.bigInt({ min: -1000n, max: 1000n })
		.map((value) => ({ type: 'exact-integer' as const, value })),
	fc.double().map((value) => ({ type: 'inexact-real' as const, value })),
	fc.boolean().map((value) => ({ type: 'boolean' as const, value })),
	fc
		.stringMatching(/^[a-z ]{0,4}$/)
		.map((value) => ({ type: 'string' as const, value })),
	fc
		.stringMatching(/^[a-z]{1,4}$/)
		.map((name) => ({ type: 'symbol' as const, name })),
	fc.constant({ type: 'empty-list' as const }),
	fc.constant({ type: 'unspecified' as const }),
);

const plus: SubstitutionValue = { type: 'primitive', name: '+' };

// WHY not set-car! or set-cdr!: either is a model break, not an answer.
const answering: fc.Arbitrary<PrimitiveName> = fc.constantFrom(
	'+',
	'-',
	'*',
	'/',
	'remainder',
	'=',
	'<',
	'>',
	'<=',
	'>=',
	'not',
	'cons',
	'car',
	'cdr',
	'list',
	'null?',
	'pair?',
	'number?',
	'symbol?',
	'eq?',
);

/** Redexes of several rules, each one rewrite away from its replacement. */
const redexSource = fc.constantFrom(
	'(lambda (x) x)',
	'(lambda () 1 2)',
	'(if #t 1 2)',
	'(if #f 1)',
	'(cond (#f 1) (else 2))',
	'(and 1 2)',
	'(or #f 3)',
	'(let ((x 1)) x)',
	'(begin 1 2)',
	'(+ 1 2)',
	"'(1 2)",
);

/** What a call may not change: the terms and state it was given, as text. */
const snapshot = (value: unknown): string =>
	JSON.stringify(value, (_key, field: unknown) =>
		typeof field === 'bigint' ? `${field}n` : field,
	);

describe.skip('rewriteRedex — properties', () => {
	it('a lambda takes the next procedure id, and only a lambda moves it on', () => {
		fc.assert(
			fc.property(redexSource, fc.nat(1000), (source, id) => {
				const redex = termOf(source);
				const outcome = rewriteRedex(
					redex,
					stateOf(redex, { nextProcedureId: id }),
				);
				if (outcome.kind !== 'rewrite') throw new Error(outcome.kind);
				const made = outcome.rule === 'lambda' ? 1 : 0;
				expect(outcome.nextProcedureId).toBe(id + made);
				if (outcome.rule === 'lambda') {
					expect(outcome.after).toMatchObject({ value: { id } });
				}
			}),
		);
	});

	it('an if takes its consequent exactly when its test is not the boolean #f', () => {
		fc.assert(
			fc.property(
				fc.oneof(atom, fc.constant(plus)),
				fc.boolean(),
				(test, armed) => {
					const consequent = valueTerm({ type: 'string', value: 'c' });
					const alternative = valueTerm({ type: 'string', value: 'a' });
					const redex = form([
						{ kind: 'name', name: 'if', origin: null },
						valueTerm(test),
						consequent,
						...(armed ? [alternative] : []),
					]);
					const outcome = rewriteRedex(redex, stateOf(redex));
					if (outcome.kind !== 'rewrite') throw new Error(outcome.kind);
					const isFalse = test.type === 'boolean' && !test.value;
					if (!isFalse) expect(outcome.after).toBe(consequent);
					else if (armed) expect(outcome.after).toBe(alternative);
					else {
						expect(outcome.after).toMatchObject({
							kind: 'value',
							value: { type: 'unspecified' },
						});
					}
				},
			),
		);
	});

	it('a primitive given values answers what the shelf answers for it', () => {
		fc.assert(
			fc.property(
				answering,
				fc.array(atom, { maxLength: 3 }),
				(name, operands) => {
					const redex = form([
						valueTerm({ type: 'primitive', name }),
						...operands.map((operand) => valueTerm(operand)),
					]);
					const outcome = rewriteRedex(redex, stateOf(redex));
					const expected = applyPrimitive(name, operands, []);
					if (expected.ok) {
						expect(outcome).toMatchObject({
							kind: 'rewrite',
							rule: 'primitive',
							after: { kind: 'value', value: expected.value },
						});
					} else {
						expect(outcome).toMatchObject({
							kind: 'error',
							failure: {
								kind: expected.failure.kind,
								message: expected.failure.message,
							},
						});
					}
				},
			),
		);
	});

	it('the state it was given is left as it was but for the heap, and the outcome is frozen', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					redexSource.map((source) => termOf(source)),
					fc.constant(termOf('vx')),
					fc
						.tuple(answering, fc.array(atom, { maxLength: 3 }))
						.map(([name, operands]) =>
							form([
								valueTerm({ type: 'primitive', name }),
								...operands.map((operand) => valueTerm(operand)),
							]),
						),
				),
				atom,
				(redex, bound) => {
					const globals = Object.assign(
						Object.create(null) as Record<string, SubstitutionValue>,
						{ vx: bound },
					);
					const state = stateOf(redex, { globals });
					// WHY leave the heap out: allocation is the one write it may make.
					const unwritten = (): string =>
						snapshot([redex, { ...state, heap: null }]);
					const before = unwritten();
					const outcome = rewriteRedex(redex, state);
					expect(unwritten()).toBe(before);
					expect(Object.isFrozen(outcome)).toBe(true);
				},
			),
		);
	});
});
