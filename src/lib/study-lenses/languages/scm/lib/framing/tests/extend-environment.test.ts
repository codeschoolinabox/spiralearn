import { describe, expect, it } from 'vitest';

import extendEnvironment from '../extend-environment.js';
import type FrameStore from '../types/frame-store.js';

describe('extendEnvironment', () => {
	describe.skip('zero — no names', () => {
		it('returns the new frame id, the store length before', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(extendEnvironment(frames, 0, [], [])).toBe(1);
		});

		it('appends a frame with no bindings', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, [], []);
			expect(frames[1]).toStrictEqual({
				id: 1,
				parent: 0,
				bindings: Object.create(null),
			});
		});
	});

	describe.skip('one — one name', () => {
		it('binds the name to the value', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(
				frames,
				0,
				['x'],
				[{ type: 'exact-integer', value: 3n }],
			);
			expect(frames[1]?.bindings).toStrictEqual(
				Object.assign(Object.create(null), {
					x: { type: 'exact-integer', value: 3n },
				}),
			);
		});

		it('the bound value is the one given, not a copy', () => {
			const value = { type: 'exact-integer', value: 3n } as const;
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, ['x'], [value]);
			expect(frames[1]?.bindings['x']).toBe(value);
		});
	});

	describe.skip('many — several names, several frames', () => {
		it('binds each name to the value at its position, in order', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(
				frames,
				0,
				['c', 'a', 'b'],
				[
					{ type: 'exact-integer', value: 1n },
					{ type: 'exact-integer', value: 2n },
					{ type: 'exact-integer', value: 3n },
				],
			);
			expect(Object.entries(frames[1]?.bindings ?? {})).toStrictEqual([
				['c', { type: 'exact-integer', value: 1n }],
				['a', { type: 'exact-integer', value: 2n }],
				['b', { type: 'exact-integer', value: 3n }],
			]);
		});

		it('a parent other than the global frame', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
			];
			extendEnvironment(frames, 1, [], []);
			expect(frames[2]?.parent).toBe(1);
		});

		it('a third frame takes id 2', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
			];
			expect(extendEnvironment(frames, 1, [], [])).toBe(2);
		});

		it('the parent is the one given, not the last frame', () => {
			const frames: FrameStore = [
				{ id: 0, parent: null, bindings: {} },
				{ id: 1, parent: 0, bindings: {} },
			];
			extendEnvironment(frames, 0, [], []);
			expect(frames[2]?.parent).toBe(0);
		});

		it('the frames before are left as they were', () => {
			const global = { id: 0, parent: null, bindings: {} };
			const frames: FrameStore = [global];
			extendEnvironment(frames, 0, ['x'], [{ type: 'boolean', value: true }]);
			expect(frames[0]).toBe(global);
		});
	});

	describe.skip('interfaces — the record and the freezing', () => {
		it('the bindings have a null prototype', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, [], []);
			expect(Object.getPrototypeOf(frames[1]?.bindings)).toBeNull();
		});

		it('a parameter named __proto__ is an own binding', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(
				frames,
				0,
				['__proto__'],
				[{ type: 'boolean', value: true }],
			);
			expect(Object.keys(frames[1]?.bindings ?? {})).toStrictEqual([
				'__proto__',
			]);
		});

		it('a parameter named toString is an own binding', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(
				frames,
				0,
				['toString'],
				[{ type: 'boolean', value: true }],
			);
			expect(Object.hasOwn(frames[1]?.bindings ?? {}, 'toString')).toBe(true);
		});

		it('the new frame is frozen', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, [], []);
			expect(Object.isFrozen(frames[1])).toBe(true);
		});

		it('its bindings are frozen', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, [], []);
			expect(Object.isFrozen(frames[1]?.bindings)).toBe(true);
		});

		it('the store is left unfrozen', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			extendEnvironment(frames, 0, [], []);
			expect(Object.isFrozen(frames)).toBe(false);
		});
	});

	describe.skip("exceptions — the caller's defects", () => {
		it('more names than values → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() => extendEnvironment(frames, 0, ['x', 'y'], [])).toThrow();
		});

		it('more values than names → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() =>
				extendEnvironment(frames, 0, [], [{ type: 'boolean', value: true }]),
			).toThrow();
		});

		it('a name given twice → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() =>
				extendEnvironment(
					frames,
					0,
					['x', 'x'],
					[
						{ type: 'boolean', value: true },
						{ type: 'boolean', value: false },
					],
				),
			).toThrow();
		});

		it('a parent the store lacks → throws', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() => extendEnvironment(frames, 4, [], [])).toThrow();
		});

		it('a defect appends nothing', () => {
			const frames: FrameStore = [{ id: 0, parent: null, bindings: {} }];
			expect(() => extendEnvironment(frames, 0, ['x'], [])).toThrow();
			expect(frames).toHaveLength(1);
		});
	});
});
