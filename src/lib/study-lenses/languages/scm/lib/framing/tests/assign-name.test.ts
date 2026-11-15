import { describe, expect, it } from 'vitest';

import assignName from '../assign-name.js';
import type FrameStore from '../types/frame-store.js';

describe('assignName', () => {
	describe.skip('zero — no frame binds the name', () => {
		it('→ null', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(
				assignName(frames, 0, 'x', { type: 'boolean', value: true }),
			).toBeNull();
		});

		it('writes nothing', () => {
			const global = { id: 0, parent: null, bindings: {} };
			const frames: FrameStore = [global];
			assignName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(frames[0]).toBe(global);
		});

		it('a primitive name no frame binds → null', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(
				assignName(frames, 0, 'car', { type: 'boolean', value: true }),
			).toBeNull();
		});

		it('an inherited toString → null', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(
				assignName(frames, 0, 'toString', { type: 'boolean', value: true }),
			).toBeNull();
		});
	});

	describe.skip('one — the binding in the frame itself', () => {
		it('→ that frame’s id', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { x: { type: 'exact-integer', value: 1n } },
				},
			];
			expect(
				assignName(frames, 0, 'x', { type: 'exact-integer', value: 2n }),
			).toBe(0);
		});

		it('the binding holds the new value', () => {
			const value = { type: 'exact-integer', value: 2n } as const;
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { x: { type: 'exact-integer', value: 1n } },
				},
			];
			assignName(frames, 0, 'x', value);
			expect(frames[0]?.bindings['x']).toBe(value);
		});
	});

	describe.skip('many — up the chain', () => {
		it('a binding two frames up → that frame’s id', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { count: { type: 'exact-integer', value: 0n } },
				},
				{ id: 1, parent: 0, bindings: {} },
				{ id: 2, parent: 1, bindings: {} },
			];
			expect(
				assignName(frames, 2, 'count', { type: 'exact-integer', value: 1n }),
			).toBe(0);
		});

		it('the first binding up the chain is the one changed', () => {
			const frames: FrameStore = [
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
			];
			assignName(frames, 2, 'n', { type: 'exact-integer', value: 9n });
			expect(frames[1]?.bindings['n']).toStrictEqual({
				type: 'exact-integer',
				value: 9n,
			});
		});

		it('a binding further up the chain is not touched', () => {
			const global = {
				id: 0,
				parent: null,
				bindings: { n: { type: 'exact-integer', value: 0n } as const },
			};
			const frames: FrameStore = [
				global,
				{
					id: 1,
					parent: 0,
					bindings: { n: { type: 'exact-integer', value: 1n } },
				},
			];
			assignName(frames, 1, 'n', { type: 'exact-integer', value: 9n });
			expect(frames[0]).toBe(global);
		});

		it('the chain follows parent, not the store order', () => {
			const frames: FrameStore = [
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
			];
			expect(
				assignName(frames, 2, 'n', { type: 'exact-integer', value: 9n }),
			).toBe(0);
		});

		it('a changed name keeps its place among the bindings', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: {
						b: { type: 'exact-integer', value: 1n },
						a: { type: 'exact-integer', value: 2n },
					},
				},
			];
			assignName(frames, 0, 'b', { type: 'exact-integer', value: 7n });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual(['b', 'a']);
		});

		it('a binding one frame up, not global → that frame’s id', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{
					id: 1,
					parent: 0,
					bindings: { n: { type: 'exact-integer', value: 1n } },
				},
				{ id: 2, parent: 1, bindings: {} },
			];
			expect(
				assignName(frames, 2, 'n', { type: 'exact-integer', value: 9n }),
			).toBe(1);
		});

		it('the frame the walk starts from is not touched', () => {
			const start = { id: 2, parent: 1, bindings: {} };
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{
					id: 1,
					parent: 0,
					bindings: { n: { type: 'exact-integer', value: 1n } },
				},
				start,
			];
			assignName(frames, 2, 'n', { type: 'exact-integer', value: 9n });
			expect(frames[2]).toBe(start);
		});

		it('an own __proto__ binding → found', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: Object.fromEntries([
						['__proto__', { type: 'boolean', value: true }],
					]),
				},
			];
			expect(
				assignName(frames, 0, '__proto__', { type: 'boolean', value: false }),
			).toBe(0);
		});

		it('a chain ten thousand frames long → the global frame', () => {
			const frames: FrameStore = Array.from({ length: 10_000 }, (_, id) => ({
				id,
				parent: id === 0 ? null : id - 1,
				bindings:
					id === 0 ? { x: { type: 'boolean', value: true } as const } : {},
			}));
			expect(
				assignName(frames, 9999, 'x', { type: 'boolean', value: false }),
			).toBe(0);
		});
	});

	describe.skip('interfaces — a new frame, frozen; the old one kept', () => {
		it('the old frame object is left as it was', () => {
			const old = {
				id: 0,
				parent: null,
				bindings: { x: { type: 'exact-integer', value: 1n } as const },
			};
			const frames: FrameStore = [old];
			assignName(frames, 0, 'x', { type: 'exact-integer', value: 2n });
			expect(old.bindings.x).toStrictEqual({
				type: 'exact-integer',
				value: 1n,
			});
		});

		it('the new frame keeps its id and parent', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{
					id: 1,
					parent: 0,
					bindings: { x: { type: 'boolean', value: true } },
				},
			];
			assignName(frames, 1, 'x', { type: 'boolean', value: false });
			expect([frames[1]?.id, frames[1]?.parent]).toStrictEqual([1, 0]);
		});

		it('the new frame is frozen', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { x: { type: 'boolean', value: true } },
				},
			];
			assignName(frames, 0, 'x', { type: 'boolean', value: false });
			expect(Object.isFrozen(frames[0])).toBe(true);
		});

		it('its bindings are frozen, with a null prototype', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { x: { type: 'boolean', value: true } },
				},
			];
			assignName(frames, 0, 'x', { type: 'boolean', value: false });
			expect([
				Object.isFrozen(frames[0]?.bindings),
				Object.getPrototypeOf(frames[0]?.bindings),
			]).toStrictEqual([true, null]);
		});
	});

	describe.skip('exceptions — a frame the store does not hold', () => {
		it('a frameId past the store → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() =>
				assignName(frames, 5, 'x', { type: 'boolean', value: true }),
			).toThrow();
		});

		it('a parent past the store → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: 3, bindings: {} }];
			expect(() =>
				assignName(frames, 0, 'x', { type: 'boolean', value: true }),
			).toThrow();
		});
	});
});
