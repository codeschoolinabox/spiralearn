import { describe, expect, it } from 'vitest';

import allocatePair from '../allocate-pair.js';
import applyPrimitive from '../apply-primitive.js';
import type Heap from '../types/heap.js';
import type PrimitiveFailure from '../types/primitive-failure.js';
import type PrimitiveName from '../types/primitive-name.js';
import type Value from '../types/value.js';

const ex = (n: number | bigint): Value => ({
	type: 'exact-integer',
	value: BigInt(n),
});
const inx = (x: number): Value => ({ type: 'inexact-real', value: x });
const sym = (name: string): Value => ({ type: 'symbol', name });
const text = (value: string): Value => ({ type: 'string', value });
const bool = (value: boolean): Value => ({ type: 'boolean', value });
const nil: Value = { type: 'empty-list' };
const unspecified: Value = { type: 'unspecified' };
const prim = (name: PrimitiveName): Value => ({ type: 'primitive', name });

/** A proper list of the values, built on the heap. */
const listOf = (heap: Heap, ...values: Value[]): Value => {
	let list: Value = nil;
	for (const car of values.toReversed()) list = allocatePair(heap, car, list);
	return list;
};

const frozenEx = (n: number): Value => Object.freeze(ex(n));

/** Whether every object reachable through `Object.values` is frozen, walked on its own stack. */
const isDeepFrozen = (root: unknown): boolean => {
	const seen = new Set<unknown>();
	const stack: unknown[] = [root];
	while (stack.length > 0) {
		const next = stack.pop();
		if (typeof next !== 'object' || next === null || seen.has(next)) continue;
		if (!Object.isFrozen(next)) return false;
		seen.add(next);
		for (const child of Object.values(next)) stack.push(child);
	}
	return true;
};

const apply = (name: PrimitiveName, ...operands: Value[]) =>
	applyPrimitive(name, operands, []);

const answerOf = (name: PrimitiveName, ...operands: Value[]): Value => {
	const outcome = apply(name, ...operands);
	if (!outcome.ok) throw new Error(`failed: ${outcome.failure.message}`);
	return outcome.value;
};

const failureOf = (
	name: PrimitiveName,
	...operands: Value[]
): PrimitiveFailure => {
	const outcome = apply(name, ...operands);
	if (outcome.ok) throw new Error(`answered: ${JSON.stringify(outcome)}`);
	return outcome.failure;
};

describe('applyPrimitive', () => {
	describe('zero — the identities and empty calls', () => {
		it.each([
			['+', ex(0)],
			['*', ex(1)],
			['=', bool(true)],
			['<', bool(true)],
			['>=', bool(true)],
			['list', nil],
		] as const)('(%s) → %o', (name, expected) => {
			expect(answerOf(name)).toStrictEqual(expected);
		});

		it.each(['-', '/'] as const)('(%s) → arity', (name) => {
			expect(failureOf(name).kind).toBe('arity');
		});
	});

	describe('one — arithmetic on exact and inexact numbers', () => {
		it.each([
			['+', [ex(2), ex(3)], ex(5)],
			['+', [ex(1), inx(2)], inx(3)],
			['+', [ex(0), inx(1.5)], inx(1.5)],
			['+', [ex(10n ** 30n), ex(1)], ex(10n ** 30n + 1n)],
			['*', [ex(5), ex(5)], ex(25)],
			['*', [inx(1.5), ex(2)], inx(3)],
			['*', [ex(0), inx(1.5)], ex(0)],
			['*', [inx(1.5), ex(0)], ex(0)],
			['*', [inx(0), ex(5)], inx(0)],
			['*', [inx(1e308), ex(10)], inx(Infinity)],
			['-', [ex(5)], ex(-5)],
			['-', [ex(10), ex(3), ex(2)], ex(5)],
			['-', [ex(1), inx(2)], inx(-1)],
			['/', [ex(10), ex(5)], ex(2)],
			['/', [ex(12), ex(2), ex(3)], ex(2)],
			['/', [ex(7), inx(2)], inx(3.5)],
			['/', [inx(1), ex(0)], inx(Infinity)],
			['/', [ex(1), inx(0)], inx(Infinity)],
			['/', [inx(-1), inx(0)], inx(-Infinity)],
			['/', [inx(0)], inx(Infinity)],
			['/', [ex(0), inx(2)], ex(0)],
			['/', [ex(0), inx(0)], ex(0)],
			['remainder', [ex(7), ex(2)], ex(1)],
			['remainder', [ex(-7), ex(2)], ex(-1)],
			['remainder', [ex(7), ex(-2)], ex(1)],
			['remainder', [inx(7), ex(2)], inx(1)],
			['remainder', [ex(7), inx(2)], inx(1)],
			['remainder', [ex(2n ** 60n + 1n), inx(4)], inx(1)],
			['*', [ex(0), inx(Infinity)], inx(Number.NaN)],
			['*', [inx(1e308), inx(10), ex(0)], inx(Number.NaN)],
			['*', [ex(0), inx(1e308), inx(10)], ex(0)],
			['/', [inx(1), ex(2), ex(0)], inx(Infinity)],
			['/', [ex(6), ex(4), inx(2)], inx(0.75)],
			['/', [ex(0), inx(Number.NaN)], inx(Number.NaN)],
			['/', [ex(0), inx(Infinity)], ex(0)],
			['/', [ex(0), ex(2), inx(0)], ex(0)],
			[
				'+',
				[ex(1), ex(9_007_199_254_740_992n), ex(1), inx(0)],
				inx(9_007_199_254_740_994),
			],
			[
				'-',
				[ex(1), ex(9_007_199_254_740_992n), ex(1), inx(0)],
				inx(-9_007_199_254_740_991),
			],
			['-', [ex(10n ** 400n), ex(10n ** 400n), inx(1)], inx(Number.NaN)],
			['+', [ex(10n ** 400n), inx(1)], inx(Infinity)],
		] as const)('(%s %o) → %o', (name, operands, expected) => {
			expect(answerOf(name, ...operands)).toStrictEqual(expected);
		});

		it.each([
			['+', [inx(-0)]],
			['*', [inx(-0)]],
			['-', [inx(0)]],
		] as const)('(%s %o) → negative zero', (name, operands) => {
			const value = answerOf(name, ...operands);
			expect(value.type === 'inexact-real' && Object.is(value.value, -0)).toBe(
				true,
			);
		});

		it('(remainder -6. 3) → positive zero', () => {
			const value = answerOf('remainder', inx(-6), ex(3));
			expect(value.type === 'inexact-real' && Object.is(value.value, 0)).toBe(
				true,
			);
		});

		it('(/ 0. 0.) → NaN', () => {
			const value = answerOf('/', inx(0), inx(0));
			expect(value.type === 'inexact-real' && Number.isNaN(value.value)).toBe(
				true,
			);
		});
	});

	describe('one — comparisons', () => {
		it.each([
			['=', [ex(1)], true],
			['=', [ex(1), ex(1)], true],
			['=', [ex(1), inx(1)], true],
			['=', [ex(1), ex(2)], false],
			['<', [ex(1), ex(2), ex(3)], true],
			['<', [ex(1), ex(3), ex(2)], false],
			['>', [ex(3), ex(2), ex(1)], true],
			['>', [ex(3), ex(3)], false],
			['<=', [ex(1), ex(1), inx(2)], true],
			['<=', [ex(2), ex(1)], false],
			['>=', [inx(2), ex(2)], true],
			['>=', [ex(1), ex(2)], false],
			['=', [ex(9_007_199_254_740_993n), inx(9_007_199_254_740_992)], false],
			['<', [ex(9_007_199_254_740_992n), ex(9_007_199_254_740_993n)], true],
			['<', [inx(9_007_199_254_740_992), ex(9_007_199_254_740_993n)], true],
			['<', [ex(10n ** 400n), inx(Infinity)], true],
			['>', [ex(-(10n ** 400n)), inx(-Infinity)], true],
			['<', [ex(1), inx(1.5)], true],
			['>', [ex(2), inx(1.5)], true],
			['=', [inx(Number.NaN), inx(Number.NaN)], false],
			['<', [inx(Number.NaN), ex(1)], false],
			['>=', [ex(1), inx(Number.NaN)], false],
		] as const)('(%s %o) → %s', (name, operands, expected) => {
			expect(answerOf(name, ...operands)).toStrictEqual(bool(expected));
		});

		it('stops at the first pair that does not hold: (< 2 1 a) → #f', () => {
			expect(answerOf('<', ex(2), ex(1), sym('a'))).toStrictEqual(bool(false));
		});
	});

	describe('one — logic, predicates and eq?', () => {
		it.each([
			['not', [bool(false)], true],
			['not', [bool(true)], false],
			['not', [ex(0)], false],
			['not', [nil], false],
			['null?', [nil], true],
			['null?', [ex(0)], false],
			['number?', [ex(1)], true],
			['number?', [inx(1)], true],
			['number?', [text('1')], false],
			['symbol?', [sym('a')], true],
			['symbol?', [text('a')], false],
			['pair?', [nil], false],
			['eq?', [sym('a'), sym('a')], true],
			['eq?', [sym('a'), sym('b')], false],
			['eq?', [bool(true), bool(true)], true],
			['eq?', [bool(true), bool(false)], false],
			['eq?', [nil, nil], true],
			['eq?', [unspecified, unspecified], true],
			['eq?', [ex(2), ex(2)], true],
			['eq?', [ex(2), ex(3)], false],
			['eq?', [ex(2), inx(2)], false],
			['eq?', [inx(1.5), inx(1.5)], false],
			['eq?', [text('a'), text('a')], false],
			['eq?', [prim('car'), prim('car')], true],
			['eq?', [prim('car'), prim('cdr')], false],
			['eq?', [sym('a'), text('a')], false],
		] as const)('(%s %o) → %s', (name, operands, expected) => {
			expect(answerOf(name, ...operands)).toStrictEqual(bool(expected));
		});

		it('eq? on one inexact value object → #t', () => {
			const x = inx(1.5);
			expect(answerOf('eq?', x, x)).toStrictEqual(bool(true));
		});

		it('eq? on one string value object → #t', () => {
			const s = text('a');
			expect(answerOf('eq?', s, s)).toStrictEqual(bool(true));
		});

		it("eq? on a machine's procedure: the same object → #t, another → #f", () => {
			type Compound = { readonly type: 'compound' };
			const first: Compound = { type: 'compound' };
			const second: Compound = { type: 'compound' };
			const heap: Heap<Compound> = [];
			expect(applyPrimitive('eq?', [first, first], heap)).toStrictEqual({
				ok: true,
				value: bool(true),
			});
			expect(applyPrimitive('eq?', [first, second], heap)).toStrictEqual({
				ok: true,
				value: bool(false),
			});
		});

		it("a machine's procedure is no number, pair or symbol", () => {
			const procedure = { type: 'compound' } as const;
			const heap: Heap<typeof procedure> = [];
			for (const name of ['number?', 'pair?', 'symbol?', 'null?'] as const) {
				expect(applyPrimitive(name, [procedure], heap)).toStrictEqual({
					ok: true,
					value: bool(false),
				});
			}
			const sum = applyPrimitive('+', [procedure], heap);
			expect(sum.ok ? null : sum.failure.kind).toBe('wrong-type');
		});

		it("a machine's procedure carrying a numeric value is no integer for remainder", () => {
			const procedure = { type: 'compound', value: 7 } as const;
			const heap: Heap<typeof procedure> = [];
			const outcome = applyPrimitive('remainder', [procedure, ex(2)], heap);
			expect(outcome.ok ? null : outcome.failure.kind).toBe('wrong-type');
		});
	});

	describe('many — pairs and lists on the heap', () => {
		it('cons → a new cell holding the two', () => {
			const heap: Heap = [];
			const outcome = applyPrimitive('cons', [ex(1), nil], heap);
			expect(outcome).toStrictEqual({
				ok: true,
				value: { type: 'pair', id: 0 },
			});
			expect(heap).toStrictEqual([{ car: ex(1), cdr: nil }]);
		});

		it('car and cdr read the cell', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), ex(2));
			expect(applyPrimitive('car', [pair], heap)).toStrictEqual({
				ok: true,
				value: ex(1),
			});
			expect(applyPrimitive('cdr', [pair], heap)).toStrictEqual({
				ok: true,
				value: ex(2),
			});
		});

		it.each([
			['cadr', 2],
			['caddr', 3],
			['cadddr', 4],
		] as const)('%s → element %i', (name, position) => {
			const heap: Heap = [];
			const list = listOf(heap, ex(1), ex(2), ex(3), ex(4));
			expect(applyPrimitive(name, [list], heap)).toStrictEqual({
				ok: true,
				value: ex(position),
			});
		});

		it('pair? on a pair → #t', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, nil, nil);
			expect(applyPrimitive('pair?', [pair], heap)).toStrictEqual({
				ok: true,
				value: bool(true),
			});
		});

		it('eq? on pairs: one id → #t, two cells alike → #f', () => {
			const heap: Heap = [];
			const first = allocatePair(heap, ex(1), nil);
			const second = allocatePair(heap, ex(1), nil);
			expect(
				applyPrimitive('eq?', [first, { type: 'pair', id: 0 }], heap),
			).toStrictEqual({
				ok: true,
				value: bool(true),
			});
			expect(applyPrimitive('eq?', [first, second], heap)).toStrictEqual({
				ok: true,
				value: bool(false),
			});
		});

		it('list → a proper list in order, the last cell made first', () => {
			const heap: Heap = [];
			const outcome = applyPrimitive('list', [ex(1), ex(2), ex(3)], heap);
			expect(heap).toStrictEqual([
				{ car: ex(3), cdr: nil },
				{ car: ex(2), cdr: { type: 'pair', id: 0 } },
				{ car: ex(1), cdr: { type: 'pair', id: 1 } },
			]);
			expect(outcome).toStrictEqual({
				ok: true,
				value: { type: 'pair', id: 2 },
			});
		});

		it('set-car! writes the car; the value is unspecified', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), ex(2));
			expect(applyPrimitive('set-car!', [pair, ex(9)], heap)).toStrictEqual({
				ok: true,
				value: unspecified,
			});
			expect(heap[0]).toStrictEqual({ car: ex(9), cdr: ex(2) });
			expect(heap).toHaveLength(1);
		});

		it('set-cdr! writes the cdr; the value is unspecified', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), ex(2));
			expect(applyPrimitive('set-cdr!', [pair, nil], heap)).toStrictEqual({
				ok: true,
				value: unspecified,
			});
			expect(heap[0]).toStrictEqual({ car: ex(1), cdr: nil });
			expect(heap).toHaveLength(1);
		});

		it('set-cdr! can make a structure circular', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), nil);
			applyPrimitive('set-cdr!', [pair, pair], heap);
			expect(heap[0]?.cdr).toStrictEqual(pair);
		});
	});

	describe('boundaries — arity', () => {
		it.each([
			['remainder', [ex(1)]],
			['remainder', [ex(1), ex(2), ex(3)]],
			['not', []],
			['not', [bool(true), bool(true)]],
			['cons', [ex(1)]],
			['car', []],
			['cdr', [nil, nil]],
			['cadr', []],
			['null?', [nil, nil]],
			['pair?', []],
			['number?', []],
			['symbol?', [sym('a'), sym('a')]],
			['eq?', [sym('a')]],
			['set-car!', [nil]],
			['set-cdr!', [nil, nil, nil]],
		] as const)('(%s %o) → arity', (name, operands) => {
			expect(failureOf(name, ...operands).kind).toBe('arity');
		});
	});

	describe('interface — what a call leaves alone', () => {
		it('a primitive that neither allocates nor writes leaves the heap as it was', () => {
			const heap: Heap = [];
			const list = listOf(heap, ex(1), ex(2));
			const before = structuredClone(heap);
			for (const name of ['car', 'cdr', 'cadr', 'null?', 'pair?'] as const) {
				applyPrimitive(name, [list], heap);
			}
			applyPrimitive('+', [ex(1), ex(2)], heap);
			applyPrimitive('eq?', [list, list], heap);
			expect(heap).toStrictEqual(before);
		});

		it('a failed set-car! or set-cdr! writes nothing', () => {
			const heap: Heap = [];
			listOf(heap, ex(1));
			const before = structuredClone(heap);
			applyPrimitive('set-car!', [ex(1), ex(2)], heap);
			applyPrimitive('set-car!', [], heap);
			applyPrimitive('set-cdr!', [nil, ex(2)], heap);
			applyPrimitive('set-cdr!', [{ type: 'pair', id: 0 }], heap);
			expect(heap).toStrictEqual(before);
		});

		it.each(['cons', 'list', 'set-car!'] as const)(
			'%s freezes no value it was handed: a hand-built operand stays unfrozen',
			(name) => {
				const heap: Heap = [];
				const pair = allocatePair(heap, nil, nil);
				const handed = ex(7);
				applyPrimitive(
					name,
					name === 'set-car!' ? [pair, handed] : [handed, nil],
					heap,
				);
				expect(Object.isFrozen(handed)).toBe(false);
			},
		);

		it('car returns a hand-built car as itself, unfrozen', () => {
			const heap: Heap = [];
			const handed = ex(7);
			const pair = allocatePair(heap, handed, nil);
			const outcome = applyPrimitive('car', [pair], heap);
			expect(outcome.ok && outcome.value).toBe(handed);
			expect(Object.isFrozen(handed)).toBe(false);
		});

		it('the arguments are not changed', () => {
			const operands: Value[] = [ex(1), inx(2), sym('a')];
			const before = structuredClone(operands);
			applyPrimitive('list', operands, []);
			expect(operands).toStrictEqual(before);
		});

		it('an answer → its outcome and value frozen', () => {
			const outcome = apply('+', ex(1), ex(2));
			expect(Object.isFrozen(outcome)).toBe(true);
			expect(outcome.ok && Object.isFrozen(outcome.value)).toBe(true);
		});

		it('cons → a frozen ref', () => {
			expect(Object.isFrozen(answerOf('cons', ex(1), nil))).toBe(true);
		});

		it('a failure → its outcome and failure frozen', () => {
			const outcome = apply('car', ex(1));
			expect(Object.isFrozen(outcome)).toBe(true);
			expect(!outcome.ok && Object.isFrozen(outcome.failure)).toBe(true);
		});
	});

	describe.skip('interface — a write replaces the cell; outcomes deep-frozen', () => {
		it.each([
			['set-car!', { car: ex(9), cdr: ex(2) }],
			['set-cdr!', { car: ex(1), cdr: ex(9) }],
		] as const)(
			'%s puts a new frozen cell at the id and leaves the old cell as it was',
			(name, expected) => {
				const heap: Heap = [];
				const pair = allocatePair(heap, ex(1), ex(2));
				const old = heap[0];
				applyPrimitive(name, [pair, ex(9)], heap);
				expect(heap[0]).not.toBe(old);
				expect(Object.isFrozen(heap[0])).toBe(true);
				expect(heap[0]).toStrictEqual(expected);
				expect(old).toStrictEqual({ car: ex(1), cdr: ex(2) });
			},
		);

		it.each([
			['set-car!', 'cdr'],
			['set-cdr!', 'car'],
		] as const)('%s keeps the other slot as the same object', (name, slot) => {
			const heap: Heap = [];
			const kept = ex(2);
			const pair = allocatePair(heap, kept, kept);
			applyPrimitive(name, [pair, ex(9)], heap);
			expect(heap[0]?.[slot]).toBe(kept);
		});

		it('car through the ref reads what set-car! put', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), nil);
			const written = ex(9);
			applyPrimitive('set-car!', [pair, written], heap);
			const outcome = applyPrimitive('car', [pair], heap);
			expect(outcome.ok && outcome.value).toBe(written);
		});

		it.each(['cons', 'list'] as const)(
			'%s of frozen operands → the outcome and every cell deep-frozen',
			(name) => {
				const heap: Heap = [];
				const operands = [frozenEx(1), Object.freeze(text('s'))];
				const outcome = applyPrimitive(name, operands, heap);
				expect(isDeepFrozen(outcome)).toBe(true);
				expect(heap.every((cell) => isDeepFrozen(cell))).toBe(true);
			},
		);
	});

	describe('exceptions — failures as data', () => {
		it.each([
			['+', [ex(1), sym('a')], 'wrong-type'],
			['*', [text('2'), ex(1)], 'wrong-type'],
			['-', [bool(true)], 'wrong-type'],
			['/', [ex(1), nil], 'wrong-type'],
			['/', [ex(0)], 'division-by-zero'],
			['/', [ex(1), ex(0)], 'division-by-zero'],
			['/', [ex(6), ex(3), ex(0)], 'division-by-zero'],
			['/', [ex(5), ex(0), inx(2)], 'division-by-zero'],
			['/', [ex(0), inx(2), ex(0)], 'division-by-zero'],
			['/', [ex(1), inx(2), ex(0)], 'division-by-zero'],
			['/', [ex(1), ex(0), sym('a')], 'wrong-type'],
			['/', [sym('a'), ex(0)], 'wrong-type'],
			['/', [ex(2)], 'exact-rational'],
			['/', [ex(7), ex(2)], 'exact-rational'],
			['remainder', [inx(7.5), ex(2)], 'wrong-type'],
			['remainder', [ex(7), inx(Infinity)], 'wrong-type'],
			['remainder', [ex(7), sym('a')], 'wrong-type'],
			['remainder', [ex(7), ex(0)], 'division-by-zero'],
			['remainder', [inx(7), inx(0)], 'division-by-zero'],
			['=', [sym('a')], 'wrong-type'],
			['<', [ex(1), sym('a')], 'wrong-type'],
			['<', [sym('a'), ex(1)], 'wrong-type'],
			['car', [nil], 'wrong-type'],
			['cdr', [ex(1)], 'wrong-type'],
			['set-car!', [ex(1), ex(2)], 'wrong-type'],
			['set-cdr!', [nil, ex(2)], 'wrong-type'],
		] as const)('(%s %o) → %s', (name, operands, kind) => {
			expect(failureOf(name, ...operands).kind).toBe(kind);
		});

		it('cadr of a one-element list → wrong-type', () => {
			const heap: Heap = [];
			const outcome = applyPrimitive('cadr', [listOf(heap, ex(1))], heap);
			expect(outcome.ok ? null : outcome.failure.kind).toBe('wrong-type');
		});

		it.each([
			['caddr', 2],
			['cadddr', 3],
		] as const)('%s of a list of %i → wrong-type', (name, length) => {
			const heap: Heap = [];
			const list = listOf(
				heap,
				...Array.from({ length }, (_, index) => ex(index)),
			);
			const outcome = applyPrimitive(name, [list], heap);
			expect(outcome.ok ? null : outcome.failure.kind).toBe('wrong-type');
		});

		it('cadr of (1 . 2) → wrong-type', () => {
			const heap: Heap = [];
			const pair = allocatePair(heap, ex(1), ex(2));
			const outcome = applyPrimitive('cadr', [pair], heap);
			expect(outcome.ok ? null : outcome.failure.kind).toBe('wrong-type');
		});

		it('arity is checked before type: (remainder a) → arity', () => {
			expect(failureOf('remainder', sym('a')).kind).toBe('arity');
		});

		it.each([
			['car', [nil]],
			['remainder', [ex(1)]],
			['/', [ex(2)]],
			['/', [ex(0)]],
			['<', [ex(1), sym('a')]],
		] as const)("(%s %o)'s message begins with its name", (name, operands) => {
			expect(failureOf(name, ...operands).message.startsWith(`${name}: `)).toBe(
				true,
			);
		});
	});

	describe('arithmetic with the inexact operand first', () => {
		it.each([
			['+', [inx(1.5), ex(2)], inx(3.5)],
			['-', [inx(5.5), ex(2)], inx(3.5)],
		] as const)('(%s %o) → %o', (name, operands, expected) => {
			expect(answerOf(name, ...operands)).toStrictEqual(expected);
		});
	});

	describe('comparisons across inexact operands', () => {
		it.each([
			['<', [inx(1), inx(2)], true],
			['<', [inx(2), inx(1)], false],
			['>', [inx(2), inx(1)], true],
			['=', [inx(1.5), inx(1.5)], true],
			['>', [inx(2.5), ex(2)], true],
			['<', [inx(2.5), ex(2)], false],
			['<=', [inx(2), ex(2)], true],
			['>=', [ex(3), ex(2)], true],
			['=', [inx(Number.NaN), ex(1)], false],
			['<=', [inx(Number.NaN), ex(1)], false],
		] as const)('(%s %o) → %s', (name, operands, expected) => {
			expect(answerOf(name, ...operands)).toStrictEqual(bool(expected));
		});
	});

	describe('eq? on separately built values of one kind', () => {
		it.each([
			['two empty lists', { type: 'empty-list' }, { type: 'empty-list' }, true],
			[
				'two unspecified',
				{ type: 'unspecified' },
				{ type: 'unspecified' },
				true,
			],
			[
				'an empty list and an unspecified',
				{ type: 'empty-list' },
				{ type: 'unspecified' },
				false,
			],
			[
				'an unspecified and an empty list',
				{ type: 'unspecified' },
				{ type: 'empty-list' },
				false,
			],
		] as const)('%s → %s', (_label, first, second, expected) => {
			expect(answerOf('eq?', first, second)).toStrictEqual(bool(expected));
		});
	});
});
