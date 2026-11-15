import { describe, expect, it } from 'vitest';

import defineName from '../define-name.js';
import type FrameStore from '../types/frame-store.js';

describe('defineName', () => {
	describe.skip('zero — a frame with no bindings', () => {
		it('adds the binding', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'x', { type: 'exact-integer', value: 1n });
			expect(frames[0]).toStrictEqual({
				id: 0,
				parent: null,
				bindings: Object.assign(Object.create(null), {
					x: { type: 'exact-integer', value: 1n },
				}),
			});
		});

		it('returns nothing', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(
				defineName(frames, 0, 'x', { type: 'boolean', value: true }),
			).toBeUndefined();
		});
	});

	describe.skip('one — a new name beside others', () => {
		it('comes after the frame’s other bindings', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { b: { type: 'exact-integer', value: 1n } },
				},
			];
			defineName(frames, 0, 'a', { type: 'exact-integer', value: 2n });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual(['b', 'a']);
		});

		it('the bound value is the one given, not a copy', () => {
			const value = { type: 'exact-integer', value: 2n } as const;
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'b', value);
			expect(frames[0]?.bindings['b']).toBe(value);
		});
	});

	describe.skip('many — a redefinition, and frames apart', () => {
		it('a name already bound → its value replaced', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: { x: { type: 'exact-integer', value: 1n } },
				},
			];
			defineName(frames, 0, 'x', { type: 'exact-integer', value: 2n });
			expect(frames[0]?.bindings['x']).toStrictEqual({
				type: 'exact-integer',
				value: 2n,
			});
		});

		it('a replaced name keeps its place', () => {
			const frames: FrameStore = [
				{
					id: 0,
					parent: null,
					bindings: {
						x: { type: 'exact-integer', value: 1n },
						y: { type: 'exact-integer', value: 2n },
					},
				},
			];
			defineName(frames, 0, 'x', { type: 'exact-integer', value: 9n });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual(['x', 'y']);
		});

		it('binds in the frame named, not its parent', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
			];
			defineName(frames, 1, 'x', { type: 'boolean', value: true });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual([]);
		});

		it('a parent binding the same name is not touched', () => {
			const parent = {
				id: 0,
				parent: null,
				bindings: { x: { type: 'exact-integer', value: 1n } as const },
			};
			const frames: FrameStore = [parent, { id: 1, parent: 0, bindings: {} }];
			defineName(frames, 1, 'x', { type: 'exact-integer', value: 2n });
			expect(frames[0]).toBe(parent);
		});

		it('the frame keeps its id and parent', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
			];
			defineName(frames, 1, 'x', { type: 'boolean', value: true });
			expect([frames[1]?.id, frames[1]?.parent]).toStrictEqual([1, 0]);
		});
	});

	describe.skip('interfaces — a new frame, frozen; the old one kept', () => {
		it('the frame at the id is a new object', () => {
			const old = { id: 0, parent: null, bindings: {} };
			const frames: FrameStore = [old];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(frames[0]).not.toBe(old);
		});

		it('the old frame object is left as it was', () => {
			const old = { id: 0, parent: null, bindings: {} };
			const frames: FrameStore = [old];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(old).toStrictEqual({ id: 0, parent: null, bindings: {} });
		});

		it('the new frame is frozen', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(Object.isFrozen(frames[0])).toBe(true);
		});

		it('its bindings are frozen', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(Object.isFrozen(frames[0]?.bindings)).toBe(true);
		});

		it('its bindings have a null prototype', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(Object.getPrototypeOf(frames[0]?.bindings)).toBeNull();
		});

		it('defining __proto__ adds an own binding', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, '__proto__', { type: 'boolean', value: true });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual([
				'__proto__',
			]);
		});

		it('defining toString adds an own binding', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'toString', { type: 'boolean', value: true });
			expect(Object.keys(frames[0]?.bindings ?? {})).toStrictEqual([
				'toString',
			]);
		});

		it('the store keeps its length', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			defineName(frames, 0, 'x', { type: 'boolean', value: true });
			expect(frames).toHaveLength(1);
		});
	});

	describe.skip('exceptions — a frame the store does not hold', () => {
		it('throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() =>
				defineName(frames, 2, 'x', { type: 'boolean', value: true }),
			).toThrow();
		});

		it('writes nothing', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() =>
				defineName(frames, 2, 'x', { type: 'boolean', value: true }),
			).toThrow();
			expect(frames).toStrictEqual([{ id: 0, parent: null, bindings: {} }]);
		});
	});
});
