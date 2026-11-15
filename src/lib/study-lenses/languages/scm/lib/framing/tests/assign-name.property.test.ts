import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import assignName from '../assign-name.js';
import type FrameStore from '../types/frame-store.js';

const chain = () =>
	fc
		.integer({ min: 1, max: 20 })
		.chain((length) =>
			fc.tuple(
				fc.constant(length),
				fc.option(fc.nat({ max: length - 1 }), { nil: null }),
				fc.constantFrom('n', 'car', 'toString', '__proto__'),
			),
		);

const frames = (
	length: number,
	bound: number | null,
	name: string,
): FrameStore =>
	Array.from({ length }, (_, id) => ({
		id,
		parent: id === 0 ? null : id - 1,
		bindings:
			id === bound
				? Object.fromEntries([[name, { type: 'boolean', value: true }]])
				: {},
	}));

describe.skip('assignName — properties', () => {
	it('the answer is the frame that binds the name, else null', () => {
		fc.assert(
			fc.property(chain(), ([length, bound, name]) => {
				expect(
					assignName(frames(length, bound, name), length - 1, name, {
						type: 'boolean',
						value: false,
					}),
				).toBe(bound);
			}),
		);
	});

	it('only the frame it names changes; every other frame is the same object', () => {
		fc.assert(
			fc.property(chain(), ([length, bound, name]) => {
				const store = frames(length, bound, name);
				const before = [...store];
				const changed = assignName(store, length - 1, name, {
					type: 'boolean',
					value: false,
				});
				expect(
					store.filter((frame, id) => frame !== before[id]).map(({ id }) => id),
				).toStrictEqual(changed === null ? [] : [changed]);
			}),
		);
	});
});
