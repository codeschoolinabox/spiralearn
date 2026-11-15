import { describe, expect, it } from 'vitest';

import lookUp from '../look-up.js';
import type FrameStore from '../types/frame-store.js';

describe('lookUp', () => {
	describe.skip('zero — nothing binds the name', () => {
		it('an empty global frame, an unknown name → not found', () => {
			expect(
				lookUp('x', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('apply is not a primitive → not found', () => {
			expect(
				lookUp('apply', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('force is not a primitive → not found', () => {
			expect(
				lookUp('force', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('delay is not a primitive → not found', () => {
			expect(
				lookUp('delay', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});
	});

	describe.skip('one — a binding in the frame itself', () => {
		it('x bound in the global frame → found there, 0 hops', () => {
			expect(
				lookUp('x', 0, [
					{
						id: 0,
						parent: null,
						bindings: { x: { type: 'exact-integer', value: 1n } },
					},
				]),
			).toStrictEqual({
				found: true,
				value: { type: 'exact-integer', value: 1n },
				frameId: 0,
				hops: 0,
			});
		});

		it('the value is the binding itself, not a copy', () => {
			const value = { type: 'exact-integer', value: 1n } as const;
			const result = lookUp('x', 0, [
				{ id: 0, parent: null, bindings: { x: value } },
			]);
			expect(result.found && result.value).toBe(value);
		});
	});

	describe.skip('many — up the chain', () => {
		it('a binding one frame up → 1 hop, found in the parent', () => {
			expect(
				lookUp('n', 1, [
					{
						id: 0,
						parent: null,
						bindings: { n: { type: 'exact-integer', value: 5n } },
					},
					{ id: 1, parent: 0, bindings: {} },
				]),
			).toStrictEqual({
				found: true,
				value: { type: 'exact-integer', value: 5n },
				frameId: 0,
				hops: 1,
			});
		});

		it('a binding two frames up → 2 hops', () => {
			const result = lookUp('n', 2, [
				{
					id: 0,
					parent: null,
					bindings: { n: { type: 'exact-integer', value: 5n } },
				},
				{ id: 1, parent: 0, bindings: {} },
				{ id: 2, parent: 1, bindings: {} },
			]);
			expect(result).toHaveProperty('hops', 2);
		});

		it('the chain follows parent, not the store order', () => {
			const result = lookUp('n', 2, [
				{
					id: 0,
					parent: null,
					bindings: { n: { type: 'exact-integer', value: 0n } },
				},
				{
					id: 1,
					parent: 0,
					bindings: { n: { type: 'exact-integer', value: 1n } },
				},
				{ id: 2, parent: 0, bindings: {} },
			]);
			expect(result).toStrictEqual({
				found: true,
				value: { type: 'exact-integer', value: 0n },
				frameId: 0,
				hops: 1,
			});
		});

		it('the first binding up the chain shadows a later one', () => {
			const result = lookUp('n', 2, [
				{
					id: 0,
					parent: null,
					bindings: { n: { type: 'exact-integer', value: 0n } },
				},
				{
					id: 1,
					parent: 0,
					bindings: { n: { type: 'exact-integer', value: 1n } },
				},
				{ id: 2, parent: 1, bindings: {} },
			]);
			expect(result).toStrictEqual({
				found: true,
				value: { type: 'exact-integer', value: 1n },
				frameId: 1,
				hops: 1,
			});
		});

		it('a binding below the frame looked in is never seen', () => {
			expect(
				lookUp('n', 0, [
					{ id: 0, parent: null, bindings: {} },
					{
						id: 1,
						parent: 0,
						bindings: { n: { type: 'exact-integer', value: 1n } },
					},
				]),
			).toStrictEqual({ found: false });
		});
	});

	describe.skip('boundaries — primitives beyond the global frame, and a long chain', () => {
		it('car, unbound, from the global frame → the primitive, 1 hop', () => {
			expect(
				lookUp('car', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({
				found: true,
				value: { type: 'primitive', name: 'car' },
				frameId: null,
				hops: 1,
			});
		});

		it('+, unbound, from two frames below the global → 3 hops', () => {
			const result = lookUp('+', 2, [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
				{ id: 2, parent: 1, bindings: {} },
			]);
			expect(result).toHaveProperty('hops', 3);
		});

		it('the primitive value is frozen', () => {
			const result = lookUp('car', 0, [{ id: 0, parent: null, bindings: {} }]);
			expect(result.found && Object.isFrozen(result.value)).toBe(true);
		});

		it('a global binding of a primitive name shadows the primitive', () => {
			expect(
				lookUp('car', 0, [
					{
						id: 0,
						parent: null,
						bindings: { car: { type: 'boolean', value: false } },
					},
				]),
			).toStrictEqual({
				found: true,
				value: { type: 'boolean', value: false },
				frameId: 0,
				hops: 0,
			});
		});

		it('CAR is not car → not found', () => {
			expect(
				lookUp('CAR', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('a chain ten thousand frames long → found at the global frame', () => {
			const frames: FrameStore = Array.from({ length: 10_000 }, (_, id) => ({
				id,
				parent: id === 0 ? null : id - 1,
				bindings:
					id === 0 ? { x: { type: 'boolean', value: true } as const } : {},
			}));
			expect(lookUp('x', 9999, frames)).toHaveProperty('hops', 9999);
		});
	});

	describe.skip('interfaces — own keys and purity', () => {
		it('toString inherited by a bindings record → not found', () => {
			expect(
				lookUp('toString', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('__proto__ inherited by a bindings record → not found', () => {
			expect(
				lookUp('__proto__', 0, [{ id: 0, parent: null, bindings: {} }]),
			).toStrictEqual({ found: false });
		});

		it('an own __proto__ binding → found', () => {
			expect(
				lookUp('__proto__', 0, [
					{
						id: 0,
						parent: null,
						bindings: Object.fromEntries([
							['__proto__', { type: 'boolean', value: true }],
						]),
					},
				]),
			).toHaveProperty('frameId', 0);
		});

		it('an own toString binding → found', () => {
			expect(
				lookUp('toString', 0, [
					{
						id: 0,
						parent: null,
						bindings: Object.fromEntries([
							['toString', { type: 'boolean', value: true }],
						]),
					},
				]),
			).toHaveProperty('frameId', 0);
		});

		it('a found answer is frozen', () => {
			expect(
				Object.isFrozen(
					lookUp('x', 0, [
						{
							id: 0,
							parent: null,
							bindings: { x: { type: 'boolean', value: true } },
						},
					]),
				),
			).toBe(true);
		});

		it('a not-found answer is frozen', () => {
			expect(
				Object.isFrozen(
					lookUp('x', 0, [{ id: 0, parent: null, bindings: {} }]),
				),
			).toBe(true);
		});

		it('the frame store is not written', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			lookUp('x', 0, frames);
			expect(frames).toStrictEqual([{ id: 0, parent: null, bindings: {} }]);
		});
	});

	describe.skip('exceptions — a frame the store does not hold', () => {
		it('a frameId past the store → throws', () => {
			expect(() =>
				lookUp('x', 3, [{ id: 0, parent: null, bindings: {} }]),
			).toThrow();
		});

		it('a parent past the store → throws', () => {
			expect(() =>
				lookUp('x', 0, [{ id: 0, parent: 7, bindings: {} }]),
			).toThrow();
		});
	});
});
