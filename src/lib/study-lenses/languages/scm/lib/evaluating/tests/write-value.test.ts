import { describe, expect, it } from 'vitest';

import allocatePair from '../allocate-pair.js';
import type Heap from '../types/heap.js';
import type Value from '../types/value.js';
import writeValue from '../write-value.js';

const ex = (n: number | bigint): Value => ({
	type: 'exact-integer',
	value: BigInt(n),
});
const inx = (x: number): Value => ({ type: 'inexact-real', value: x });
const nil: Value = { type: 'empty-list' };

const noProcedure = (): string => {
	throw new Error('no machine procedure in this test');
};

const write = (value: Value, heap: Heap = []): string =>
	writeValue(value, heap, noProcedure);

/** A proper list of the values, built on the heap. */
const listOf = (heap: Heap, ...values: Value[]): Value => {
	let list: Value = nil;
	for (const car of values.toReversed()) list = allocatePair(heap, car, list);
	return list;
};

describe('writeValue', () => {
	describe('zero — the empty and unspecified values', () => {
		it('() → "()"', () => {
			expect(write(nil)).toBe('()');
		});

		it('the unspecified value → "#!unspecific"', () => {
			expect(write({ type: 'unspecified' })).toBe('#!unspecific');
		});

		it('exact 0 → "0"', () => {
			expect(write(ex(0))).toBe('0');
		});

		it('inexact 0 → "0." and negative zero → "-0."', () => {
			expect(write(inx(0))).toBe('0.');
			expect(write(inx(-0))).toBe('-0.');
		});
	});

	describe('one — each kind of atom', () => {
		it.each([
			[ex(55), '55'],
			[ex(-7), '-7'],
			[ex(10n ** 30n), '1000000000000000000000000000000'],
			[{ type: 'boolean', value: true } as const, '#t'],
			[{ type: 'boolean', value: false } as const, '#f'],
			[{ type: 'symbol', name: 'abc' } as const, 'abc'],
			[{ type: 'symbol', name: 'hello-World' } as const, 'hello-World'],
			[
				{ type: 'string', value: 'Insufficient funds' } as const,
				'"Insufficient funds"',
			],
			[
				{ type: 'primitive', name: 'car' } as const,
				'#[compiled-procedure car]',
			],
			[{ type: 'primitive', name: '+' } as const, '#[compiled-procedure +]'],
		])('%o → %s', (value, expected) => {
			expect(write(value)).toBe(expected);
		});

		it.each([
			['a"b', String.raw`"a\"b"`],
			[String.raw`a\b`, String.raw`"a\\b"`],
			['tab\there', String.raw`"tab\there"`],
			['a\nb', String.raw`"a\nb"`],
			['a\rb', String.raw`"a\rb"`],
			['\u0007', String.raw`"\a"`],
			['\b', String.raw`"\b"`],
			['\0', String.raw`"\x0;"`],
			['\u001B', String.raw`"\x1b;"`],
			['\u007F', String.raw`"\x7f;"`],
			['\u0080', String.raw`"\x80;"`],
			['\u009F', String.raw`"\x9f;"`],
			['\u00A0', '"\u00A0"'],
			['', '""'],
			['ünï', '"ünï"'],
		])('the string %j → %s', (content, expected) => {
			expect(write({ type: 'string', value: content })).toBe(expected);
		});
	});

	describe('one — inexact reals as MIT writes them', () => {
		it.each([
			[3, '3.'],
			[100, '100.'],
			[0.1, '.1'],
			[-0.5, '-.5'],
			[1.5, '1.5'],
			[100.5, '100.5'],
			[3.5, '3.5'],
			[12_345.678, '12345.678'],
			[Math.SQRT2, '1.4142135623730951'],
			[1e15, '1000000000000000.'],
			[1.2345e15, '1234500000000000.'],
			[1e17, '100000000000000000.'],
			[1.5e17, '150000000000000000.'],
			[-1.5e17, '-150000000000000000.'],
			[123_456_789_012_345_680, '123456789012345680.'],
			[1e18, '1e18'],
			[1.5e18, '1.5e18'],
			[-1.5e18, '-1.5e18'],
			[1e19, '1e19'],
			[1e21, '1e21'],
			[Number('1.2345678901234568e20'), '1.2345678901234568e20'],
			[Number('1.2345678901234567e19'), '1.2345678901234567e19'],
			[Number('1.7976931348623157e308'), '1.7976931348623157e308'],
			[1e-6, '.000001'],
			[1e-7, '.0000001'],
			[0.000_123, '.000123'],
			[1.5e-7, '.00000015'],
			[1.2345e-10, '.00000000012345'],
			[1e-17, '.00000000000000001'],
			[1.5e-16, '.00000000000000015'],
			[1.234e-14, '.00000000000001234'],
			[-1.234e-14, '-.00000000000001234'],
			[1.23e-15, '.00000000000000123'],
			[1e-18, '1e-18'],
			[1.5e-17, '1.5e-17'],
			[1.2345e-14, '1.2345e-14'],
			[1.23e-16, '1.23e-16'],
			[1e-20, '1e-20'],
			[1.234e-30, '1.234e-30'],
			[1e-300, '1e-300'],
			[Number('2.2250738585072014e-308'), '2.2250738585072014e-308'],
		])('%d → %s', (x, expected) => {
			expect(write(inx(x))).toBe(expected);
		});

		it.each([
			[Infinity, '+inf.0'],
			[-Infinity, '-inf.0'],
			[Number.NaN, '+nan.0'],
			[-Number.NaN, '+nan.0'],
		])('%d → %s', (x, expected) => {
			expect(write(inx(x))).toBe(expected);
		});

		it('JavaScript\'s digits where MIT\'s differ: 6.31e21 → "6.31e21" (stated limit)', () => {
			expect(write(inx(6.31e21))).toBe('6.31e21');
		});

		it('a subnormal is written by the same rule: 5e-324 → "5e-324" (stated limit)', () => {
			expect(write(inx(5e-324))).toBe('5e-324');
		});
	});

	describe('one — inexact reals just above the exponent switch of String', () => {
		it('1.2345678901234567e-6 has 17 digits and a point at -5, so is scientific', () => {
			expect(write(inx(Number('1.2345678901234567e-6')))).toBe(
				'1.2345678901234567e-6',
			);
		});
	});

	describe('many — lists', () => {
		it('(1 (2 x) "s") is written as it reads', () => {
			const heap: Heap = [];
			const inner = listOf(heap, ex(2), { type: 'symbol', name: 'x' });
			const list = listOf(heap, ex(1), inner, { type: 'string', value: 's' });
			expect(write(list, heap)).toBe('(1 (2 x) "s")');
		});

		it('(1 . 2) → its tail after a dot', () => {
			const heap: Heap = [];
			expect(write(allocatePair(heap, ex(1), ex(2)), heap)).toBe('(1 . 2)');
		});

		it('(a b . c) → its tail after a dot', () => {
			const heap: Heap = [];
			const tail = allocatePair(
				heap,
				{ type: 'symbol', name: 'b' },
				{
					type: 'symbol',
					name: 'c',
				},
			);
			const list = allocatePair(heap, { type: 'symbol', name: 'a' }, tail);
			expect(write(list, heap)).toBe('(a b . c)');
		});

		it('(quote a) is not abbreviated', () => {
			const heap: Heap = [];
			const list = listOf(
				heap,
				{ type: 'symbol', name: 'quote' },
				{
					type: 'symbol',
					name: 'a',
				},
			);
			expect(write(list, heap)).toBe('(quote a)');
		});

		it('a list of the empty list and inexact reals', () => {
			const heap: Heap = [];
			expect(write(listOf(heap, nil, inx(0.5), inx(3)), heap)).toBe(
				'(() .5 3.)',
			);
		});

		it('a pair reached twice is written twice: ((1) (1))', () => {
			const heap: Heap = [];
			const shared = listOf(heap, ex(1));
			expect(write(listOf(heap, shared, shared), heap)).toBe('((1) (1))');
		});

		it('((1 . 2) 3) — a dotted pair as car', () => {
			const heap: Heap = [];
			const dotted = allocatePair(heap, ex(1), ex(2));
			expect(write(listOf(heap, dotted, ex(3)), heap)).toBe('((1 . 2) 3)');
		});

		it('((1 2) 3) — a pair as car is written as a list', () => {
			const heap: Heap = [];
			expect(write(listOf(heap, listOf(heap, ex(1), ex(2)), ex(3)), heap)).toBe(
				'((1 2) 3)',
			);
		});
	});

	describe('boundaries — size and depth', () => {
		it('a list of ten thousand elements is written', () => {
			const heap: Heap = [];
			const list = listOf(heap, ...Array.from({ length: 10_000 }, () => ex(1)));
			expect(write(list, heap)).toBe(
				`(${Array.from({ length: 10_000 }, () => '1').join(' ')})`,
			);
		});

		it('a list nested ten thousand deep is written', () => {
			const heap: Heap = [];
			let value: Value = { type: 'symbol', name: 'x' };
			for (let depth = 0; depth < 10_000; depth += 1) {
				value = allocatePair(heap, value, nil);
			}
			expect(write(value, heap)).toBe(
				`${'('.repeat(10_000)}x${')'.repeat(10_000)}`,
			);
		});

		it('the heap is not written', () => {
			const heap: Heap = [];
			const list = listOf(heap, ex(1), listOf(heap, ex(2)));
			const before = structuredClone(heap);
			write(list, heap);
			expect(heap).toStrictEqual(before);
		});
	});

	describe("interface — a machine's procedure", () => {
		type Compound = { readonly type: 'compound'; readonly id: number };

		it('is written exactly as the describer gives it', () => {
			const procedure: Compound = { type: 'compound', id: 12 };
			const heap: Heap<Compound> = [];
			expect(
				writeValue(procedure, heap, (p) => `#[compound-procedure ${p.id} sq]`),
			).toBe('#[compound-procedure 12 sq]');
		});

		it('inside a list too, the describer given that very procedure', () => {
			const procedure: Compound = { type: 'compound', id: 7 };
			const heap: Heap<Compound> = [];
			const list = allocatePair(heap, procedure, { type: 'empty-list' });
			const seen: Compound[] = [];
			const text = writeValue(list, heap, (p) => {
				seen.push(p);
				return '<p>';
			});
			expect(text).toBe('(<p>)');
			expect(seen).toStrictEqual([procedure]);
			expect(seen[0]).toBe(procedure);
		});

		it('in a dotted tail too', () => {
			const procedure: Compound = { type: 'compound', id: 3 };
			const heap: Heap<Compound> = [];
			const pair = allocatePair(
				heap,
				{ type: 'exact-integer', value: 1n },
				procedure,
			);
			expect(writeValue(pair, heap, () => '<p>')).toBe('(1 . <p>)');
		});

		it('only the machine procedure reaches the describer, not a primitive beside it', () => {
			const procedure: Compound = { type: 'compound', id: 4 };
			const heap: Heap<Compound> = [];
			const list = allocatePair(
				heap,
				{ type: 'primitive', name: 'car' },
				allocatePair(heap, procedure, { type: 'empty-list' }),
			);
			const seen: Compound[] = [];
			const text = writeValue(list, heap, (p) => {
				seen.push(p);
				return '<p>';
			});
			expect(text).toBe('(#[compiled-procedure car] <p>)');
			expect(seen).toHaveLength(1);
		});
	});
});
