import { describe, expect, it } from 'vitest';

import type Heap from '../../evaluating/types/heap.js';
import type Closure from '../types/closure.js';
import type EnvironmentValue from '../types/environment-value.js';
import type PromiseReference from '../types/promise-reference.js';
import type PromiseStore from '../types/promise-store.js';
import writeEnvironmentValue from '../write-environment-value.js';

// WHY builders: each row's heap is its own, written inline, but a pair cell
// spelled out as nested records hides the structure the row is about.
const int = (n: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(n),
});
const pair = (id: number): EnvironmentValue => ({ type: 'pair', id });
const promise = (id: number): EnvironmentValue => ({ type: 'promise', id });
const nil: EnvironmentValue = { type: 'empty-list' };
const cell = (car: EnvironmentValue, cdr: EnvironmentValue) => ({ car, cdr });
const unforced = {
	forced: false,
	expression: { datum: { k: 'integer', l: '1' }, path: '$.0.1.0' },
	frameId: 0,
} as const;
const forced = (value: EnvironmentValue) => ({ forced: true, value }) as const;

const write = (
	value: EnvironmentValue,
	heap: Heap<Closure | PromiseReference> = [],
	promises: PromiseStore = [],
): string => writeEnvironmentValue(value, heap, promises);

describe('writeEnvironmentValue', () => {
	describe.skip('zero — the shelf atoms, as the shelf writes them', () => {
		it.each([
			['an exact integer', int(42), '42'],
			['a negative integer', int(-7), '-7'],
			['an inexact real', { type: 'inexact-real', value: 1.5 }, '1.5'],
			['true', { type: 'boolean', value: true }, '#t'],
			['false', { type: 'boolean', value: false }, '#f'],
			['a string', { type: 'string', value: 'a"b' }, String.raw`"a\"b"`],
			['a symbol', { type: 'symbol', name: 'inner' }, 'inner'],
			['the empty list', nil, '()'],
			['the unspecified value', { type: 'unspecified' }, '#!unspecific'],
			[
				'a primitive',
				{ type: 'primitive', name: 'car' },
				'#[compiled-procedure car]',
			],
		] as [string, EnvironmentValue, string][])(
			'%s → %s',
			(_label, value, text) => {
				expect(write(value)).toBe(text);
			},
		);
	});

	describe.skip("one — this machine's procedures and promises", () => {
		it('a named closure → #[compound-procedure 12 f]', () => {
			expect(
				write({
					type: 'closure',
					id: 12,
					name: 'f',
					parameters: [],
					body: [{ datum: { k: 'integer', l: '1' }, path: '$.0.1.1.0' }],
					frameId: 0,
					origin: '$.0',
				}),
			).toBe('#[compound-procedure 12 f]');
		});

		it('an anonymous closure → #[compound-procedure 13]', () => {
			expect(
				write({
					type: 'closure',
					id: 13,
					name: null,
					parameters: ['y'],
					body: [{ datum: { k: 'symbol', l: 'y' }, path: '$.0.1.1.0' }],
					frameId: 0,
					origin: '$.0',
				}),
			).toBe('#[compound-procedure 13]');
		});

		it('an unforced promise → #[promise <id> (unevaluated)]', () => {
			expect(write(promise(0), [], [unforced])).toBe(
				'#[promise 0 (unevaluated)]',
			);
		});

		it('the id is the promise’s own, in base ten', () => {
			expect(write(promise(1), [], [unforced, unforced])).toBe(
				'#[promise 1 (unevaluated)]',
			);
		});

		it('a forced promise → its value after (evaluated)', () => {
			expect(write(promise(0), [], [forced(int(5))])).toBe(
				'#[promise 0 (evaluated) 5]',
			);
		});

		it('a promise forced to a forced promise → both written', () => {
			expect(
				write(
					promise(0),
					[cell(int(1), int(2))],
					[forced(promise(1)), forced(pair(0))],
				),
			).toBe('#[promise 0 (evaluated) #[promise 1 (evaluated) (1 . 2)]]');
		});
	});

	describe.skip('many — lists without a cycle', () => {
		it('(1 2 3)', () => {
			expect(
				write(pair(0), [
					cell(int(1), pair(1)),
					cell(int(2), pair(2)),
					cell(int(3), nil),
				]),
			).toBe('(1 2 3)');
		});

		it('(1 . 2)', () => {
			expect(write(pair(0), [cell(int(1), int(2))])).toBe('(1 . 2)');
		});

		it('(a b . c)', () => {
			expect(
				write(pair(0), [
					cell({ type: 'symbol', name: 'a' }, pair(1)),
					cell({ type: 'symbol', name: 'b' }, { type: 'symbol', name: 'c' }),
				]),
			).toBe('(a b . c)');
		});

		it('a list headed by quote is not abbreviated', () => {
			expect(
				write(pair(0), [
					cell({ type: 'symbol', name: 'quote' }, pair(1)),
					cell({ type: 'symbol', name: 'a' }, nil),
				]),
			).toBe('(quote a)');
		});

		it('a pair reached twice, not in a cycle, is written twice: ((1) (1))', () => {
			expect(
				write(pair(1), [
					cell(int(1), nil),
					cell(pair(0), pair(2)),
					cell(pair(0), nil),
				]),
			).toBe('((1) (1))');
		});

		it('a forced promise reached twice is written twice', () => {
			expect(
				write(
					pair(0),
					[cell(promise(0), pair(1)), cell(promise(0), nil)],
					[forced(int(5))],
				),
			).toBe('(#[promise 0 (evaluated) 5] #[promise 0 (evaluated) 5])');
		});

		it('a pair whose cdr is a forced promise is written as a pair, labels included', () => {
			expect(
				write(pair(0), [cell(int(1), promise(0))], [forced(pair(0))]),
			).toBe('#0=(1 . #[promise 0 (evaluated) #0#])');
		});

		it('a pair whose cdr is a promise is written as a pair', () => {
			expect(write(pair(0), [cell(int(1), promise(0))], [unforced])).toBe(
				'(1 . #[promise 0 (unevaluated)])',
			);
		});

		it('a list holding a closure writes its description', () => {
			expect(
				write(pair(0), [
					cell(
						{
							type: 'closure',
							id: 12,
							name: 'f',
							parameters: [],
							body: [{ datum: { k: 'integer', l: '1' }, path: '$.0' }],
							frameId: 0,
							origin: '$.0',
						},
						nil,
					),
				]),
			).toBe('(#[compound-procedure 12 f])');
		});
	});

	describe.skip('boundaries — cycles, as MIT 12.1 labels them', () => {
		it('x = (1 2 . x) → #0=(1 2 . #0#)', () => {
			expect(
				write(pair(0), [cell(int(1), pair(1)), cell(int(2), pair(0))]),
			).toBe('#0=(1 2 . #0#)');
		});

		it('(set-car! x x) → #0=(#0#)', () => {
			expect(write(pair(0), [cell(pair(0), nil)])).toBe('#0=(#0#)');
		});

		it('a cycle through a later car → #0=(1 2 #0#)', () => {
			expect(
				write(pair(0), [
					cell(int(1), pair(1)),
					cell(int(2), pair(2)),
					cell(pair(0), nil),
				]),
			).toBe('#0=(1 2 #0#)');
		});

		it('two cycles → labels numbered in write order', () => {
			expect(
				write(pair(3), [
					cell(int(1), pair(1)),
					cell(int(2), pair(0)),
					cell(int(3), pair(2)),
					cell(pair(0), pair(4)),
					cell(pair(2), nil),
				]),
			).toBe('(#0=(1 2 . #0#) #1=(3 . #1#))');
		});

		it('a labelled object reached again later → #0#', () => {
			expect(
				write(pair(1), [
					cell(int(1), pair(0)),
					cell(pair(0), pair(2)),
					cell(pair(0), nil),
				]),
			).toBe('(#0=(1 . #0#) #0#)');
		});

		it('(9 x x), x cyclic → (9 #0=(1 2 . #0#) #0#)', () => {
			expect(
				write(pair(2), [
					cell(int(1), pair(1)),
					cell(int(2), pair(0)),
					cell(int(9), pair(3)),
					cell(pair(0), pair(4)),
					cell(pair(0), nil),
				]),
			).toBe('(9 #0=(1 2 . #0#) #0#)');
		});

		it('the label goes on the first object of the cycle the walk reaches', () => {
			expect(
				write(pair(2), [
					cell(int(1), pair(1)),
					cell(int(2), pair(0)),
					cell(pair(1), pair(3)),
					cell(pair(0), nil),
				]),
			).toBe('(#0=(2 1 . #0#) (1 . #0#))');
		});

		it('a labelled object in car and cdr → #0=(1 #0# . #0#)', () => {
			expect(
				write(pair(0), [cell(int(1), pair(1)), cell(pair(0), pair(0))]),
			).toBe('#0=(1 #0# . #0#)');
		});

		it('a label inside a label is numbered after it → #0=(#1=(1 . #1#) . #0#)', () => {
			expect(
				write(pair(0), [cell(pair(1), pair(0)), cell(int(1), pair(1))]),
			).toBe('#0=(#1=(1 . #1#) . #0#)');
		});

		it('a label defined in a nested car, used later → ((#0=(1 2 . #0#)) #0#)', () => {
			expect(
				write(pair(3), [
					cell(int(1), pair(1)),
					cell(int(2), pair(0)),
					cell(pair(0), nil),
					cell(pair(2), pair(4)),
					cell(pair(0), nil),
				]),
			).toBe('((#0=(1 2 . #0#)) #0#)');
		});

		it('a labelled pair in a tail goes after the dot → (0 . #0=(1 . #0#))', () => {
			expect(
				write(pair(1), [cell(int(1), pair(0)), cell(int(0), pair(0))]),
			).toBe('(0 . #0=(1 . #0#))');
		});

		it('a cycle through a forced promise → the promise labelled', () => {
			expect(
				write(
					promise(0),
					[cell(int(1), pair(1)), cell(promise(0), nil)],
					[forced(pair(0))],
				),
			).toBe('#0=#[promise 0 (evaluated) (1 #0#)]');
		});

		it('a promise holding a cyclic list, the list reached again', () => {
			expect(
				write(
					pair(1),
					[
						cell(int(1), pair(0)),
						cell(promise(0), pair(2)),
						cell(pair(0), nil),
					],
					[forced(pair(0))],
				),
			).toBe('(#[promise 0 (evaluated) #0=(1 . #0#)] #0#)');
		});
	});

	describe.skip('boundaries — size and depth', () => {
		it('a list of ten thousand elements', () => {
			const heap = Array.from({ length: 10_000 }, (_, id) =>
				cell(int(1), id === 9999 ? nil : pair(id + 1)),
			);
			expect(write(pair(0), heap)).toBe(
				`(${Array.from({ length: 10_000 }, () => '1').join(' ')})`,
			);
		});

		it('a list nested ten thousand deep', () => {
			const heap = Array.from({ length: 10_000 }, (_, id) =>
				cell(id === 9999 ? int(1) : pair(id + 1), nil),
			);
			expect(write(pair(0), heap)).toBe(
				`${'('.repeat(10_000)}1${')'.repeat(10_000)}`,
			);
		});

		it('a chain of ten thousand forced promises', () => {
			const promises = Array.from({ length: 10_000 }, (_, id) =>
				forced(id === 9999 ? int(1) : promise(id + 1)),
			);
			expect(write(promise(0), [], promises)).toBe(
				`${Array.from({ length: 10_000 }, (_, id) => `#[promise ${id} (evaluated) `).join('')}1${']'.repeat(10_000)}`,
			);
		});
	});

	describe.skip('interfaces — purity', () => {
		it('the heap is not written', () => {
			const heap = [cell(int(1), pair(0))];
			write(pair(0), heap);
			expect(heap).toStrictEqual([cell(int(1), pair(0))]);
		});

		it('the promise store is not written', () => {
			const promises: PromiseStore = [forced(int(5))];
			write(promise(0), [], promises);
			expect(promises).toStrictEqual([forced(int(5))]);
		});
	});

	describe.skip('exceptions — an id the stores do not hold', () => {
		it('a pair the heap lacks → throws', () => {
			expect(() => write(pair(3))).toThrow();
		});

		it('a promise the store lacks → throws', () => {
			expect(() => write(promise(0))).toThrow();
		});
	});
});
