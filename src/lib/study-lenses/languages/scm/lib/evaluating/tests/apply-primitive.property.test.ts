import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import applyPrimitive from '../apply-primitive.js';
import type Heap from '../types/heap.js';
import type PrimitiveName from '../types/primitive-name.js';
import type Value from '../types/value.js';

const NAMES: readonly PrimitiveName[] = [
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
	'cadr',
	'caddr',
	'cadddr',
	'list',
	'null?',
	'pair?',
	'number?',
	'symbol?',
	'eq?',
	'set-car!',
	'set-cdr!',
];

const exact = fc
	.bigInt({ min: -(10n ** 30n), max: 10n ** 30n })
	.map((value): Value => ({ type: 'exact-integer', value }));

const anyValue: fc.Arbitrary<Value> = fc.oneof(
	exact,
	fc.double().map((value): Value => ({ type: 'inexact-real', value })),
	fc.boolean().map((value): Value => ({ type: 'boolean', value })),
	fc.string().map((value): Value => ({ type: 'string', value })),
	fc.constantFrom('a', 'b').map((name): Value => ({ type: 'symbol', name })),
	fc.constant<Value>({ type: 'empty-list' }),
	fc.constant<Value>({ type: 'unspecified' }),
	fc.nat({ max: 2 }).map((id): Value => ({ type: 'pair', id })),
	fc.constantFrom(...NAMES).map((name): Value => ({ type: 'primitive', name })),
);

const threeCells = (): Heap => [
	{ car: { type: 'empty-list' }, cdr: { type: 'empty-list' } },
	{ car: { type: 'empty-list' }, cdr: { type: 'pair', id: 0 } },
	{ car: { type: 'empty-list' }, cdr: { type: 'pair', id: 1 } },
];

const exactOf = (value: Value): bigint => {
	if (value.type !== 'exact-integer')
		throw new Error(`not exact: ${value.type}`);
	return value.value;
};

const answer = (name: PrimitiveName, operands: readonly Value[]): Value => {
	const outcome = applyPrimitive(name, operands, []);
	if (!outcome.ok) throw new Error(outcome.failure.message);
	return outcome.value;
};

describe.skip('applyPrimitive — properties', () => {
	it('no primitive throws, whatever its arguments', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...NAMES),
				fc.array(anyValue, { maxLength: 4 }),
				(name, operands) => {
					expect(() =>
						applyPrimitive(name, operands, threeCells()),
					).not.toThrow();
				},
			),
		);
	});

	it('exact +, - and * agree with integer arithmetic', () => {
		fc.assert(
			fc.property(exact, exact, (a, b) => {
				const [x, y] = [exactOf(a), exactOf(b)];
				expect(exactOf(answer('+', [a, b]))).toBe(x + y);
				expect(exactOf(answer('-', [a, b]))).toBe(x - y);
				expect(exactOf(answer('*', [a, b]))).toBe(x * y);
			}),
		);
	});

	it('exact remainder: a = q·b + r, r has the sign of a, |r| < |b|', () => {
		fc.assert(
			fc.property(
				exact,
				exact.filter((b) => exactOf(b) !== 0n),
				(a, b) => {
					const [x, y] = [exactOf(a), exactOf(b)];
					const r = exactOf(answer('remainder', [a, b]));
					expect((x - r) % y).toBe(0n);
					expect(r === 0n || r < 0n === x < 0n).toBe(true);
					expect(r < 0n ? -r : r).toBeLessThan(y < 0n ? -y : y);
				},
			),
		);
	});

	it('exact comparisons agree with integer order', () => {
		fc.assert(
			fc.property(exact, exact, (a, b) => {
				const [x, y] = [exactOf(a), exactOf(b)];
				expect(answer('<', [a, b])).toStrictEqual({
					type: 'boolean',
					value: x < y,
				});
				expect(answer('=', [a, b])).toStrictEqual({
					type: 'boolean',
					value: x === y,
				});
				expect(answer('>=', [a, b])).toStrictEqual({
					type: 'boolean',
					value: x >= y,
				});
			}),
		);
	});

	it('an exact integer and the inexact real of one integral value are =', () => {
		fc.assert(
			fc.property(fc.integer(), (n) => {
				expect(
					answer('=', [
						{ type: 'exact-integer', value: BigInt(n) },
						{ type: 'inexact-real', value: n },
					]),
				).toStrictEqual({ type: 'boolean', value: true });
			}),
		);
	});

	it('list then car along the cdrs gives back the arguments', () => {
		fc.assert(
			fc.property(fc.array(anyValue, { maxLength: 6 }), (operands) => {
				const heap: Heap = [];
				const outcome = applyPrimitive('list', operands, heap);
				let rest = outcome.ok ? outcome.value : null;
				const seen: Value[] = [];
				while (rest?.type === 'pair') {
					const car = applyPrimitive('car', [rest], heap);
					const cdr = applyPrimitive('cdr', [rest], heap);
					if (!car.ok || !cdr.ok) throw new Error('car or cdr failed');
					seen.push(car.value);
					rest = cdr.value;
				}
				expect(rest).toStrictEqual({ type: 'empty-list' });
				expect(seen).toStrictEqual(operands);
				expect(heap).toHaveLength(operands.length);
			}),
		);
	});
});
