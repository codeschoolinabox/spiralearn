import { describe, expect, it } from 'vitest';

import seededRandom from '../seeded-random.js';

const series = (seed: number, count: number) =>
	Array.from({ length: count }, (_, index) => seededRandom(seed, index));

describe('seededRandom', () => {
	describe('one', () => {
		it('produces a number in the unit interval', () => {
			const value = seededRandom(1, 0);
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		});
	});

	describe('many — reproducibility is the whole point', () => {
		it('the same seed yields the same series', () => {
			expect(series(42, 10)).toEqual(series(42, 10));
		});

		it('different seeds yield different series', () => {
			expect(series(1, 10)).not.toEqual(series(2, 10));
		});

		it('successive indices advance rather than repeating', () => {
			expect(new Set(series(3, 20)).size).toBeGreaterThan(1);
		});
	});

	describe('the bench generator, pinned', () => {
		// Transcribed from the frozen bench's `makeRandom` at seed 42
		// [measured: bench/harness/contract.ts:121 re-run against this, 2026-09-18].
		// The re-authoring to (seed, index) is only defensible while these hold.
		it('reproduces the transported series exactly', () => {
			expect(series(42, 8)).toEqual([
				0.601_103_751_920_163_6, 0.448_290_558_997_541_67,
				0.852_465_793_490_409_9, 0.669_734_041_439_369_3,
				0.174_813_898_745_924_23, 0.526_592_542_184_516_8,
				0.273_227_994_330_227_4, 0.624_744_653_934_612_9,
			]);
		});
	});

	describe('boundary — an index is addressable, which a stream is not', () => {
		it('the fifth value needs none of the first four', () => {
			expect(seededRandom(7, 4)).toBe(series(7, 5)[4]);
		});

		it('a zero seed is a legitimate seed, not an error', () => {
			expect(() => seededRandom(0, 0)).not.toThrow();
		});

		it('a large seed stays in range', () => {
			const value = seededRandom(2 ** 31, 0);
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		});

		it('every value across a long run stays in range', () => {
			for (const value of series(11, 500)) {
				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThan(1);
			}
		});
	});
});
