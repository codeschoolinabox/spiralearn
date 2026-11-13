import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import findRedex from '../find-redex.js';
import type Term from '../types/term.js';

const valueTerm = () =>
	fc.bigInt().map(
		(value): Term => ({
			kind: 'value',
			value: { type: 'exact-integer', value },
			origin: null,
		}),
	);

const operandName = () =>
	fc
		.constantFrom('x', 'y', 'n', 'total')
		.map((name): Term => ({ kind: 'name', name, origin: null }));

const operator: Term = { kind: 'name', name: 'f', origin: null };

describe.skip('findRedex — properties', () => {
	it('a value at the root is never a redex', () => {
		fc.assert(
			fc.property(valueTerm(), (term) => {
				expect(findRedex(term)).toBeNull();
			}),
		);
	});

	it('a named combination of values is its own redex', () => {
		fc.assert(
			fc.property(fc.array(valueTerm(), { maxLength: 8 }), (operands) => {
				expect(
					findRedex({
						kind: 'form',
						items: [operator, ...operands],
						origin: null,
					}),
				).toStrictEqual([]);
			}),
		);
	});

	it('the redex is the leftmost operand that is not a value', () => {
		fc.assert(
			fc.property(
				fc.array(valueTerm(), { maxLength: 8 }),
				operandName(),
				fc.array(fc.oneof(valueTerm(), operandName()), { maxLength: 8 }),
				(before, first, after) => {
					expect(
						findRedex({
							kind: 'form',
							items: [operator, ...before, first, ...after],
							origin: null,
						}),
					).toStrictEqual([before.length + 1]);
				},
			),
		);
	});

	it('wrapping an expression as an operand prefixes its redex path', () => {
		fc.assert(
			fc.property(
				fc.array(valueTerm(), { maxLength: 4 }),
				operandName(),
				(values, inner) => {
					expect(
						findRedex({
							kind: 'form',
							items: [
								operator,
								...values,
								{ kind: 'form', items: [operator, inner], origin: null },
							],
							origin: null,
						}),
					).toStrictEqual([values.length + 1, 1]);
				},
			),
		);
	});
});
