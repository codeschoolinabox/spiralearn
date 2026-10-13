import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import lineAt from '../line-at.mjs';

function startsArbitrary() {
	return fc
		.array(fc.integer({ min: 1, max: 40 }), { minLength: 1, maxLength: 8 })
		.map((lengths) =>
			lengths.map((_length, index) => ({
				line: 10 + index,
				offset: lengths
					.slice(0, index)
					.reduce((sum, length) => sum + length + 1, 0),
			})),
		);
}

describe('lineAt', () => {
	it.skip("gives one of the starts' lines", () => {
		fc.assert(
			fc.property(
				startsArbitrary(),
				fc.integer({ min: -5, max: 400 }),
				(starts, offset) => {
					expect(starts.map((start) => start.line)).toContain(
						lineAt(starts, offset),
					);
				},
			),
		);
	});

	it.skip("gives each start's own line at that start's offset", () => {
		fc.assert(
			fc.property(startsArbitrary(), fc.nat(), (starts, pick) => {
				const start = starts[pick % starts.length];
				expect(lineAt(starts, start.offset)).toBe(start.line);
			}),
		);
	});

	it.skip('never gives an earlier line for a later offset', () => {
		fc.assert(
			fc.property(
				startsArbitrary(),
				fc.integer({ min: -5, max: 400 }),
				fc.integer({ min: 0, max: 50 }),
				(starts, offset, step) => {
					expect(lineAt(starts, offset + step)).toBeGreaterThanOrEqual(
						lineAt(starts, offset),
					);
				},
			),
		);
	});
});
