import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import buildPuzzle from '../build-puzzle.js';
import readSettings from '../read-settings.js';

const values = () =>
	fc.oneof(
		fc.double(),
		fc.integer(),
		fc.double({ min: 0, max: 1, noNaN: true }),
		fc.nat({ max: 20 }),
		fc.boolean(),
		fc.string(),
		fc.constantFrom(undefined, null),
	);

const overrides = () =>
	fc
		.record(
			{
				fraction: values(),
				decoys: values(),
				showSource: values(),
				seed: values(),
				other: values(),
			},
			{ requiredKeys: [] },
		)
		.map((record) => record as Partial<LensConfig>);

describe.skip('readSettings — properties', () => {
	it('every fraction it gives is a finite number from 0 to 1', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				const { fraction } = readSettings(given);
				expect(
					Number.isFinite(fraction) && fraction >= 0 && fraction <= 1,
				).toBe(true);
			}),
		);
	});

	it('every decoy count it gives is a whole number, zero or more', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				const { decoys } = readSettings(given);
				expect(Number.isInteger(decoys) && decoys >= 0).toBe(true);
			}),
		);
	});

	it('every seed it gives is a safe integer', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(Number.isSafeInteger(readSettings(given).seed)).toBe(true);
			}),
		);
	});

	it('every result passes the core’s control check', () => {
		fc.assert(
			fc.property(overrides(), (given) => {
				expect(() =>
					buildPuzzle([['a', 'b']], readSettings(given), () => 0),
				).not.toThrow();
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

	it('a usable fraction is kept as given', () => {
		fc.assert(
			fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (fraction) => {
				expect(readSettings({ fraction }).fraction).toBe(fraction);
			}),
		);
	});
});
