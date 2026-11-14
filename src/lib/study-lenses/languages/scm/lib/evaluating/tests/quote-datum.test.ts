import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import quoteDatum from '../quote-datum.js';
import type Heap from '../types/heap.js';
import type Value from '../types/value.js';

// WHY read the source: a datum written out by hand as nested pairs hides the
// datum a row is about; every source here reads, so the cast holds.
const datumOf = (source: string): Datum =>
	(read(source) as ReadSuccess).datums[0];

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

/** The cell a pair value refers to; fails the test for any other value. */
const cellOf = (value: Value, heap: Heap) => {
	if (value.type !== 'pair') throw new Error(`not a pair: ${value.type}`);
	const cell = heap[value.id];
	if (cell === undefined) throw new Error(`no cell ${value.id}`);
	return cell;
};

/** A proper list's elements, walked along its cdrs. */
const elementsOf = (value: Value, heap: Heap): Value[] => {
	const elements: Value[] = [];
	let rest = value;
	while (rest.type === 'pair') {
		const cell = cellOf(rest, heap);
		elements.push(cell.car);
		rest = cell.cdr;
	}
	expect(rest).toStrictEqual({ type: 'empty-list' });
	return elements;
};

describe('quoteDatum', () => {
	describe('zero — the empty list', () => {
		it('() → the empty-list value', () => {
			expect(quoteDatum(datumOf('()'), [])).toStrictEqual({
				type: 'empty-list',
			});
		});

		it('() allocates nothing', () => {
			const heap: Heap = [];
			quoteDatum(null, heap);
			expect(heap).toHaveLength(0);
		});
	});

	describe('one — each kind of atom', () => {
		it.each([
			['42', { type: 'exact-integer', value: 42n }],
			['-7', { type: 'exact-integer', value: -7n }],
			['3.5', { type: 'inexact-real', value: 3.5 }],
			['"hi there"', { type: 'string', value: 'hi there' }],
			[String.raw`"a\"b"`, { type: 'string', value: 'a"b' }],
			['#t', { type: 'boolean', value: true }],
			['#f', { type: 'boolean', value: false }],
			['abc', { type: 'symbol', name: 'abc' }],
			['Foo', { type: 'symbol', name: 'Foo' }],
		])('%s → %o', (source, expected) => {
			expect(quoteDatum(datumOf(source), [])).toStrictEqual(expected);
		});

		it('an atom allocates nothing', () => {
			const heap: Heap = [];
			quoteDatum(datumOf('abc'), heap);
			expect(heap).toHaveLength(0);
		});

		it('a one-element list → one cell holding the element and ()', () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('(1)'), heap);
			expect(cellOf(value, heap)).toStrictEqual({
				car: { type: 'exact-integer', value: 1n },
				cdr: { type: 'empty-list' },
			});
			expect(heap).toHaveLength(1);
		});
	});

	describe('many — lists, nesting and tails', () => {
		it('(1 2 3) → a proper list of 1, 2, 3 in three cells', () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('(1 2 3)'), heap);
			expect(elementsOf(value, heap)).toStrictEqual([
				{ type: 'exact-integer', value: 1n },
				{ type: 'exact-integer', value: 2n },
				{ type: 'exact-integer', value: 3n },
			]);
			expect(heap).toHaveLength(3);
		});

		it('(1 . 2) → one cell whose cdr is 2', () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('(1 . 2)'), heap);
			expect(cellOf(value, heap)).toStrictEqual({
				car: { type: 'exact-integer', value: 1n },
				cdr: { type: 'exact-integer', value: 2n },
			});
			expect(heap).toHaveLength(1);
		});

		it("((a) b) → the car's cells first, the cdr's next, the pair's own last", () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('((a) b)'), heap);
			expect(heap).toStrictEqual([
				{ car: { type: 'symbol', name: 'a' }, cdr: { type: 'empty-list' } },
				{ car: { type: 'symbol', name: 'b' }, cdr: { type: 'empty-list' } },
				{ car: { type: 'pair', id: 0 }, cdr: { type: 'pair', id: 1 } },
			]);
			expect(value).toStrictEqual({ type: 'pair', id: 2 });
		});

		it('(a b . c) → two cells, the last cdr the symbol c', () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('(a b . c)'), heap);
			const second = cellOf(cellOf(value, heap).cdr, heap);
			expect(second).toStrictEqual({
				car: { type: 'symbol', name: 'b' },
				cdr: { type: 'symbol', name: 'c' },
			});
			expect(heap).toHaveLength(2);
		});

		it('(1 (2 x) "s") → a nested list in five cells', () => {
			const heap: Heap = [];
			const value = quoteDatum(datumOf('(1 (2 x) "s")'), heap);
			const [first, inner, third] = elementsOf(value, heap);
			expect(first).toStrictEqual({ type: 'exact-integer', value: 1n });
			expect(elementsOf(inner, heap)).toStrictEqual([
				{ type: 'exact-integer', value: 2n },
				{ type: 'symbol', name: 'x' },
			]);
			expect(third).toStrictEqual({ type: 'string', value: 's' });
			expect(heap).toHaveLength(5);
		});

		it("''a (the reader's (quote (quote a))) → the list (quote a), as data", () => {
			const heap: Heap = [];
			const quotation = datumOf("''a");
			// the reader gives (quote (quote a)); its second element is what a quote denotes
			const quoted = (
				(quotation as readonly [Datum, Datum])[1] as readonly [Datum, Datum]
			)[0];
			expect(elementsOf(quoteDatum(quoted, heap), heap)).toStrictEqual([
				{ type: 'symbol', name: 'quote' },
				{ type: 'symbol', name: 'a' },
			]);
		});

		it('every cell is new: the ids are distinct and follow the existing cells', () => {
			const heap: Heap = [
				{ car: { type: 'empty-list' }, cdr: { type: 'empty-list' } },
			];
			const value = quoteDatum(datumOf('((1 2) (3 4))'), heap);
			expect(heap).toHaveLength(7);
			const [first, second] = elementsOf(value, heap);
			expect(elementsOf(first, heap)).toStrictEqual([
				{ type: 'exact-integer', value: 1n },
				{ type: 'exact-integer', value: 2n },
			]);
			expect(elementsOf(second, heap)).toStrictEqual([
				{ type: 'exact-integer', value: 3n },
				{ type: 'exact-integer', value: 4n },
			]);
			const reached: number[] = [];
			const stack: Value[] = [value];
			while (stack.length > 0) {
				const next = stack.pop() as Value;
				if (next.type === 'pair') {
					reached.push(next.id);
					const cell = cellOf(next, heap);
					stack.push(cell.car, cell.cdr);
				}
			}
			expect(reached.toSorted((a, b) => a - b)).toStrictEqual([
				1, 2, 3, 4, 5, 6,
			]);
		});
	});

	describe('boundaries — size and depth', () => {
		it('a list of ten thousand elements is quoted', () => {
			const heap: Heap = [];
			const source = `(${Array.from({ length: 10_000 }, () => '1').join(' ')})`;
			quoteDatum(datumOf(source), heap);
			expect(heap).toHaveLength(10_000);
		});

		it('a datum nested ten thousand deep is quoted', () => {
			const heap: Heap = [];
			const source = `${'('.repeat(10_000)}x${')'.repeat(10_000)}`;
			const value = quoteDatum(datumOf(source), heap);
			expect(heap).toHaveLength(10_000);
			let innermost = value;
			for (let depth = 0; depth < 10_000; depth += 1) {
				innermost = cellOf(innermost, heap).car;
			}
			expect(innermost).toStrictEqual({ type: 'symbol', name: 'x' });
		});
	});

	describe('interface — what the call leaves alone', () => {
		it('existing cells are not written', () => {
			const existing = {
				car: { type: 'empty-list' },
				cdr: { type: 'empty-list' },
			} as const;
			const heap: Heap = [{ ...existing }];
			quoteDatum(datumOf('(1 2)'), heap);
			expect(heap[0]).toStrictEqual(existing);
		});

		it('two calls on one datum share no cell', () => {
			const heap: Heap = [];
			const datum = datumOf('(1 2)');
			const first = quoteDatum(datum, heap);
			const second = quoteDatum(datum, heap);
			expect(first).not.toStrictEqual(second);
			expect(heap).toHaveLength(4);
		});

		it('the datum is not changed', () => {
			// WHY by hand: the reader freezes its datums, so a write would throw
			// rather than show here; this one is not frozen.
			const datum: Datum = [
				{ k: 'integer', l: '1' },
				[
					[
						{ k: 'integer', l: '2' },
						{ k: 'integer', l: '3' },
					],
					null,
				],
			];
			const before = structuredClone(datum);
			quoteDatum(datum, []);
			expect(datum).toStrictEqual(before);
		});

		it.each(['()', '42', '4.5', '"s"', '#t', 'x'])(
			'%s → a frozen value',
			(source) => {
				expect(Object.isFrozen(quoteDatum(datumOf(source), []))).toBe(true);
			},
		);

		it('a list → its ref and every element frozen', () => {
			const heap: Heap = [];
			const list = quoteDatum(datumOf('(1 "s" (x) #f)'), heap);
			expect(Object.isFrozen(list)).toBe(true);
			const elements = elementsOf(list, heap);
			expect(elements.every((element) => Object.isFrozen(element))).toBe(true);
		});

		it('the datum given is not frozen by the call', () => {
			// WHY by hand: the reader freezes its datums.
			const atom = { k: 'symbol', l: 'x' } as const;
			const datum: Datum = [atom, null];
			quoteDatum(datum, []);
			expect(Object.isFrozen(datum)).toBe(false);
			expect(Object.isFrozen(atom)).toBe(false);
		});
	});

	describe.skip('interfaces — a read list is quoted deep-frozen', () => {
		it('a read list → the value and every cell deep-frozen', () => {
			const heap: Heap = [];
			const list = quoteDatum(datumOf('(1 "s" (x . y) #f 2.5)'), heap);
			expect(isDeepFrozen(list)).toBe(true);
			expect(heap.length).toBeGreaterThan(0);
			expect(heap.every((cell) => isDeepFrozen(cell))).toBe(true);
		});
	});

	describe('a datum shape the reader does not produce', () => {
		it.each([
			['an atom of an unknown kind', { k: 'rational', l: '1/2' }],
			['a record that is no atom', { type: 'symbol' }],
			['a number', 7],
			['a pair whose cdr is undefined', [{ k: 'symbol', l: 'a' }, undefined]],
			['an empty array', []],
			['a one-element array', [{ k: 'symbol', l: 'a' }]],
			[
				'a well-sized pair holding a one-element array',
				[[{ k: 'symbol', l: 'a' }], undefined],
			],
			[
				'a three-element array',
				[
					{ k: 'symbol', l: 'a' },
					{ k: 'symbol', l: 'b' },
					{ k: 'symbol', l: 'c' },
				],
			],
		])('%s throws', (_name, shape) => {
			expect(() => quoteDatum(shape as unknown as Datum, [])).toThrow(Error);
		});
	});
});
