import { describe, expect, it } from 'vitest';

import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import readSettings from '../read-settings.js';

const DEFAULTS = { fraction: 0.5, decoys: 0, showSource: false, seed: 1 };

const read = (overrides: Record<string, unknown>) =>
	readSettings(overrides as Partial<LensConfig>);

describe('readSettings', () => {
	describe('Zero — nothing given', () => {
		it('gives every default with no overrides', () => {
			expect(readSettings()).toEqual(DEFAULTS);
		});

		it('gives every default for an empty record', () => {
			expect(readSettings({})).toEqual(DEFAULTS);
		});
	});

	describe('One — each usable value is kept', () => {
		it.each([0, 0.25, 1])('keeps the fraction %s', (fraction) => {
			expect(readSettings({ fraction }).fraction).toBe(fraction);
		});

		it.each([0, 3, 8, 20, 2 ** 60])('keeps the decoy count %s', (decoys) => {
			expect(readSettings({ decoys }).decoys).toBe(decoys);
		});

		it('keeps show source on', () => {
			expect(readSettings({ showSource: true }).showSource).toBe(true);
		});

		it.each([42, -7, 0, Number.MAX_SAFE_INTEGER, -Number.MAX_SAFE_INTEGER])(
			'keeps the seed %s',
			(seed) => {
				expect(readSettings({ seed }).seed).toBe(seed);
			},
		);
	});

	describe('Boundary — an unusable value takes its default', () => {
		it.each([
			Number.NaN,
			Number.POSITIVE_INFINITY,
			-0.1,
			1.1,
			'0.5',
			'0.25',
			null,
			true,
			[0.5],
			[0.25],
		])('%# fraction %j → 0.5', (fraction) => {
			expect(read({ fraction }).fraction).toBe(0.5);
		});

		it.each([-1, 2.5, Number.NaN, '2', null, false, [2]])(
			'%# decoys %j → 0',
			(decoys) => {
				expect(read({ decoys }).decoys).toBe(0);
			},
		);

		it.each(['true', 1, null, ['true']])(
			'showSource %j → false',
			(showSource) => {
				expect(read({ showSource }).showSource).toBe(false);
			},
		);

		it.each([1.5, Number.NaN, 2 ** 53, -(2 ** 53), '3', null])(
			'seed %j → 1',
			(seed) => {
				expect(read({ seed }).seed).toBe(1);
			},
		);

		it('takes the default for a key present with undefined', () => {
			expect(read({ fraction: undefined }).fraction).toBe(0.5);
		});

		it('takes the default for an inherited key', () => {
			expect(
				readSettings(Object.create({ fraction: 0.25 }) as Partial<LensConfig>)
					.fraction,
			).toBe(0.5);
		});
	});

	describe('Interface — the shape returned', () => {
		it('has exactly the four keys, other keys ignored', () => {
			expect(
				Object.keys(read({ fraction: 0.25, colour: 'red' })).toSorted((a, b) =>
					a.localeCompare(b),
				),
			).toEqual(['decoys', 'fraction', 'seed', 'showSource']);
		});

		it('is frozen', () => {
			expect(Object.isFrozen(readSettings({ decoys: 2 }))).toBe(true);
		});

		it('is a new object each time', () => {
			const overrides = {
				fraction: 0.25,
				decoys: 2,
				showSource: true,
				seed: 9,
			};
			expect(readSettings(overrides)).not.toBe(overrides);
		});

		it('is a new object each time even with nothing given', () => {
			expect(readSettings()).not.toBe(readSettings());
		});

		it('leaves the overrides unchanged and unfrozen', () => {
			const overrides = { fraction: 0.25, decoys: 2 };
			readSettings(overrides);
			expect(Object.isFrozen(overrides)).toBe(false);
		});

		it('leaves the overrides as they were', () => {
			const overrides = { fraction: 7, decoys: 2 };
			readSettings(overrides);
			expect(overrides).toStrictEqual({ fraction: 7, decoys: 2 });
		});

		it('reads a frozen four-key record afresh', () => {
			expect(
				read(
					Object.freeze({ fraction: 2, decoys: 0, showSource: false, seed: 1 }),
				).fraction,
			).toBe(0.5);
		});

		it('reading a result again gives an equal result', () => {
			const once = read({ fraction: 2, decoys: 4, seed: 3 });
			expect(readSettings(once)).toEqual(once);
		});
	});
});
