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

	it('a usable value is kept as given, an unusable one defaults', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				const { skeleton, shape } = readSettings(given);
				const record = given as Record<string, unknown>;
				expect(skeleton).toBe(
					typeof record.skeleton === 'boolean' ? record.skeleton : false,
				);
				expect(shape).toBe(
					record.shape === 'cons' || record.shape === 'elements'
						? record.shape
						: 'elements',
				);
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
