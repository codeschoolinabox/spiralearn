import { describe, expect, it } from 'vitest';

import seededRandom from './seeded-random.js';

const take = (next: () => number, count: number) =>
	Array.from({ length: count }, () => next());

describe('seededRandom', () => {
	describe('one', () => {
		it.skip('produces a number in the unit interval', () => {
			const value = seededRandom(1)();
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		});
	});

	describe('many — reproducibility is the whole point', () => {
		it.skip('the same seed yields the same series', () => {
			expect(take(seededRandom(42), 10)).toEqual(take(seededRandom(42), 10));
		});

		it.skip('different seeds yield different series', () => {
			expect(take(seededRandom(1), 10)).not.toEqual(take(seededRandom(2), 10));
		});

		it.skip('two consumers on one seed do not interleave — each takes its own', () => {
			const first = seededRandom(7);
			const second = seededRandom(7);
			first();
			first();
			expect(second()).toBe(take(seededRandom(7), 1)[0]);
		});

		it.skip('successive calls advance rather than repeating', () => {
			const next = seededRandom(3);
			const series = take(next, 20);
			expect(new Set(series).size).toBeGreaterThan(1);
		});
	});

	describe('boundary', () => {
		it.skip('a zero seed is a legitimate seed, not an error', () => {
			expect(() => seededRandom(0)()).not.toThrow();
		});

		it.skip('a large seed does not throw', () => {
			expect(() => seededRandom(2 ** 31)()).not.toThrow();
		});

		it.skip('every value across a long run stays in range', () => {
			for (const value of take(seededRandom(11), 500)) {
				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThan(1);
			}
		});
	});
});
