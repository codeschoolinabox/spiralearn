import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import readSettings from '../read-settings.js';

const values = () =>
	fc.oneof(
		fc.boolean(),
		fc.constantFrom('elements', 'cons', 'Cons', ''),
		fc.string({ unit: 'binary' }),
		fc.double(),
		fc.integer(),
		fc.constantFrom(undefined, null),
		fc.array(fc.boolean(), { maxLength: 2 }),
	);

const overrides = () =>
	fc
		.record(
			{ skeleton: values(), shape: values(), other: values() },
			{ requiredKeys: [] },
		)
		.map((record) => record as Partial<LensConfig>);

function skeletonFrom(given: Partial<LensConfig>): boolean {
	const value: unknown = Object.hasOwn(given, 'skeleton')
		? given.skeleton
		: undefined;
	return typeof value === 'boolean' ? value : false;
}

function shapeFrom(given: Partial<LensConfig>): string {
	const value: unknown = Object.hasOwn(given, 'shape')
		? given.shape
		: undefined;
	return value === 'cons' || value === 'elements' ? value : 'elements';
}

describe.skip('readSettings — properties', () => {
	it('every skeleton it gives is a boolean', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(typeof readSettings(given).skeleton).toBe('boolean');
			}),
		);
	});

	it('every shape it gives is elements or cons', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(['elements', 'cons']).toContain(readSettings(given).shape);
			}),
		);
	});

	it('a usable skeleton is kept as given, an unusable one is false', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(readSettings(given).skeleton).toBe(skeletonFrom(given));
			}),
		);
	});

	it('a usable shape is kept as given, an unusable one is elements', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(readSettings(given).shape).toBe(shapeFrom(given));
			}),
		);
	});

	it('reading a result again gives an equal result', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				const once = readSettings(given);
				expect(readSettings(once)).toEqual(once);
			}),
		);
	});
});
