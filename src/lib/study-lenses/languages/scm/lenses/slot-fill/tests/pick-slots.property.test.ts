import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import pickSlots from '../pick-slots.js';

// Fractions are drawn as whole percents, the decimal fractions a control
// offers, so the count can be checked in exact integer arithmetic:
// round half-up of percent × n / 100 is ⌊(percent × n + 50) / 100⌋.
describe.skip('pickSlots — properties', () => {
	it('a fraction of p% lifts ⌊(p × n + 50) / 100⌋ of n candidates, at least one when p > 0 and n > 0', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 0, max: 120 }),
				fc.integer({ min: 0, max: 100 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(n, percent, series) => {
					const candidates = Array.from({ length: n }, (_, index) => ({
						path: `$.${index}`,
						text: 'x',
					}));
					expect(pickSlots(candidates, percent / 100, series)).toHaveLength(
						percent === 0 || n === 0
							? 0
							: Math.max(1, Math.floor((percent * n + 50) / 100)),
					);
				},
			),
		);
	});

	it('the slots are some of the candidates, in the order given', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('x', 'x', "'", '.', 'car', 'cdr', '▁'), {
					maxLength: 30,
				}),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(texts, fraction, series) => {
					const candidates = texts.map((text, index) => ({
						path: `$.0.${index}`,
						text,
					}));
					const slots = pickSlots(candidates, fraction, series);
					expect(
						candidates.filter((candidate) => slots.includes(candidate)),
					).toEqual(slots);
				},
			),
		);
	});

	it('raising the fraction only adds slots', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 0, max: 40 }),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(n, first, second, series) => {
					const candidates = Array.from({ length: n }, (_, index) => ({
						path: `$.${index}`,
						text: 'x',
					}));
					const fewer = pickSlots(candidates, Math.min(first, second), series);
					const more = pickSlots(candidates, Math.max(first, second), series);
					expect(fewer.every((slot) => more.includes(slot))).toBe(true);
				},
			),
		);
	});

	it('the same candidates, fraction and series → the same slots', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 0, max: 40 }),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(n, fraction, series) => {
					const candidates = Array.from({ length: n }, (_, index) => ({
						path: `$.${index}`,
						text: 'x',
					}));
					expect(pickSlots(candidates, fraction, series)).toEqual(
						pickSlots(candidates, fraction, series),
					);
				},
			),
		);
	});
});
