import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import deepFreezeExcept from '../deep-freeze-except.js';

describe.skip('deepFreezeExcept — properties', () => {
	it('returns the same reference for any value', () => {
		fc.assert(
			fc.property(fc.anything(), (value) => {
				expect(deepFreezeExcept(value)).toBe(value);
			}),
		);
	});

	it('freezes the leaf on a later call after a call with the same record threw partway down', () => {
		fc.assert(
			fc.property(
				fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
				fc.nat(),
				(keys, pick) => {
					const record = new WeakSet<object>();
					const gate = { open: false };
					const { root, leaf } = chainAlong(keys, pick % keys.length, gate);
					expect(() => deepFreezeExcept(root, undefined, record)).toThrow();
					gate.open = true;
					deepFreezeExcept(root, undefined, record);
					expect(Object.isFrozen(leaf)).toBe(true);
				},
			),
		);
	});
});

// A chain of fresh objects, one per key, ending in an empty leaf object; the
// node at `gated` reads its child through a getter that throws until the gate opens.
function chainAlong(
	keys: readonly string[],
	gated: number,
	gate: { readonly open: boolean },
): { root: object; leaf: object } {
	const leaf = {};
	const root = keys.reduceRight<object>(
		(next, key, index) =>
			index === gated
				? Object.defineProperty({}, key, {
						enumerable: true,
						get: () => (gate.open ? next : failRead()),
					})
				: { [key]: next },
		leaf,
	);
	return { root, leaf };
}

function failRead(): never {
	throw new Error('the gate is closed');
}
