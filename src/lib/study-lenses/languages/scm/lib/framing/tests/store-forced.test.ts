import { describe, expect, it } from 'vitest';

import storeForced from '../store-forced.js';
import type PromiseStore from '../types/promise-store.js';

describe('storeForced', () => {
	describe.skip('one — an unforced promise', () => {
		it('its cell becomes forced, holding the value', () => {
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '42' }, path: '$.0.1.0' },
					frameId: 0,
				},
			];
			storeForced(promises, 0, { type: 'exact-integer', value: 42n });
			expect(promises[0]).toStrictEqual({
				forced: true,
				value: { type: 'exact-integer', value: 42n },
			});
		});

		it('the value is the one given, not a copy', () => {
			const value = { type: 'exact-integer', value: 42n } as const;
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '42' }, path: '$.0' },
					frameId: 0,
				},
			];
			storeForced(promises, 0, value);
			expect(promises[0]?.forced === true && promises[0].value).toBe(value);
		});

		it('returns nothing', () => {
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
					frameId: 0,
				},
			];
			expect(
				storeForced(promises, 0, { type: 'boolean', value: true }),
			).toBeUndefined();
		});
	});

	describe.skip('many — the other cells', () => {
		it('only the cell at the id changes', () => {
			const other = {
				forced: false,
				expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
				frameId: 0,
			} as const;
			const promises: PromiseStore = [
				other,
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '2' }, path: '$.1' },
					frameId: 0,
				},
			];
			storeForced(promises, 1, { type: 'exact-integer', value: 2n });
			expect(promises[0]).toBe(other);
		});

		it('the second cell is the one forced', () => {
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
					frameId: 0,
				},
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '2' }, path: '$.1' },
					frameId: 0,
				},
			];
			storeForced(promises, 1, { type: 'exact-integer', value: 2n });
			expect(promises[1]).toStrictEqual({
				forced: true,
				value: { type: 'exact-integer', value: 2n },
			});
		});
	});

	describe.skip('boundaries — a promise already forced', () => {
		it('keeps the value it remembers', () => {
			const promises: PromiseStore = [
				{ forced: true, value: { type: 'symbol', name: 'inner' } },
			];
			storeForced(promises, 0, { type: 'symbol', name: 'outer' });
			expect(promises[0]).toStrictEqual({
				forced: true,
				value: { type: 'symbol', name: 'inner' },
			});
		});

		it('writes nothing: the cell is the same object', () => {
			const cell = {
				forced: true,
				value: { type: 'symbol', name: 'inner' },
			} as const;
			const promises: PromiseStore = [cell];
			storeForced(promises, 0, { type: 'symbol', name: 'outer' });
			expect(promises[0]).toBe(cell);
		});
	});

	describe.skip('interfaces — a new cell, frozen; the old one kept', () => {
		it('the new cell is frozen', () => {
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
					frameId: 0,
				},
			];
			storeForced(promises, 0, { type: 'boolean', value: true });
			expect(Object.isFrozen(promises[0])).toBe(true);
		});

		it('the old cell is left as it was', () => {
			const old = {
				forced: false,
				expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
				frameId: 0,
			} as const;
			const promises: PromiseStore = [old];
			storeForced(promises, 0, { type: 'boolean', value: true });
			expect(old.forced).toBe(false);
		});

		it('the store keeps its length and stays unfrozen', () => {
			const promises: PromiseStore = [
				{
					forced: false,
					expression: { datum: { k: 'integer', l: '1' }, path: '$.0' },
					frameId: 0,
				},
			];
			storeForced(promises, 0, { type: 'boolean', value: true });
			expect([promises.length, Object.isFrozen(promises)]).toStrictEqual([
				1,
				false,
			]);
		});
	});

	describe.skip('exceptions — a promise the store does not hold', () => {
		it('throws', () => {
			const promises: PromiseStore = [];
			expect(() =>
				storeForced(promises, 0, { type: 'boolean', value: true }),
			).toThrow();
		});

		it('writes nothing', () => {
			const promises: PromiseStore = [];
			expect(() =>
				storeForced(promises, 3, { type: 'boolean', value: true }),
			).toThrow();
			expect(promises).toHaveLength(0);
		});
	});
});
