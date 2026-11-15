import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import lookUp from '../look-up.js';
import type FrameStore from '../types/frame-store.js';

describe.skip('lookUp — properties', () => {
	it('a name bound only at depth d of a straight chain is found d hops up', () => {
		fc.assert(
			fc.property(
				fc
					.integer({ min: 1, max: 30 })
					.chain((length) =>
						fc.tuple(fc.constant(length), fc.nat({ max: length - 1 })),
					),
				([length, depth]) => {
					const bound = length - 1 - depth;
					const frames: FrameStore = Array.from({ length }, (_, id) => ({
						id,
						parent: id === 0 ? null : id - 1,
						bindings:
							id === bound
								? { v: { type: 'exact-integer', value: BigInt(id) } as const }
								: {},
					}));
					expect(lookUp('v', length - 1, frames)).toStrictEqual({
						found: true,
						value: { type: 'exact-integer', value: BigInt(bound) },
						frameId: bound,
						hops: depth,
					});
				},
			),
		);
	});

	it('an unbound primitive name is found one hop past the chain', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 30 }),
				fc.constantFrom('car', 'cdr', '+', 'list', 'eq?', 'set-car!'),
				(length, name) => {
					const frames: FrameStore = Array.from({ length }, (_, id) => ({
						id,
						parent: id === 0 ? null : id - 1,
						bindings: {},
					}));
					expect(lookUp(name, length - 1, frames)).toHaveProperty(
						'hops',
						length,
					);
				},
			),
		);
	});

	it('a name no frame binds and no primitive has is not found', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-z]{1,6}-x$/),
				fc.integer({ min: 1, max: 10 }),
				(name, length) => {
					const frames: FrameStore = Array.from({ length }, (_, id) => ({
						id,
						parent: id === 0 ? null : id - 1,
						bindings: {},
					}));
					expect(lookUp(name, length - 1, frames)).toStrictEqual({
						found: false,
					});
				},
			),
		);
	});

	it('looking up writes nothing to the frame store', () => {
		fc.assert(
			fc.property(fc.string(), (name) => {
				const frames: FrameStore = [
					{
						id: 0,
						parent: null,
						bindings: { a: { type: 'boolean', value: true } },
					},
					{ id: 1, parent: 0, bindings: {} },
				];
				const before = structuredClone(frames);
				lookUp(name, 1, frames);
				expect(frames).toStrictEqual(before);
			}),
		);
	});
});
