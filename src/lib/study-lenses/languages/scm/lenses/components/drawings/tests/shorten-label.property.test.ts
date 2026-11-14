import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import shortenLabel from '../shorten-label.js';

// Texts weighted toward the characters the rules name, beside any string.
function texts(): fc.Arbitrary<string> {
	return fc.oneof(
		fc.string({ unit: 'binary' }),
		fc
			.array(fc.constantFrom('a', 'b', '\n', '\t', '\r', '\v', ' ', '😀'), {
				maxLength: 30,
			})
			.map((characters) => characters.join('')),
	);
}

function caps(): fc.Arbitrary<number> {
	return fc.integer({ min: 1, max: 40 });
}

describe.skip('shortenLabel', () => {
	it('the label is never longer than the cap', () => {
		fc.assert(
			fc.property(texts(), caps(), (text, cap) => {
				expect(shortenLabel(text, cap).length).toBeLessThanOrEqual(cap);
			}),
		);
	});

	it('the label holds no newline, tab or carriage return', () => {
		fc.assert(
			fc.property(texts(), caps(), (text, cap) => {
				expect(shortenLabel(text, cap)).not.toMatch(/[\n\t\r]/u);
			}),
		);
	});

	it('shortening a label again changes nothing', () => {
		fc.assert(
			fc.property(texts(), caps(), (text, cap) => {
				const once = shortenLabel(text, cap);
				expect(shortenLabel(once, cap)).toBe(once);
			}),
		);
	});

	it('a text with no control whitespace that fits comes back unchanged', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'binary' }).filter((text) => !/[\n\t\r]/u.test(text)),
				(text) => {
					expect(shortenLabel(text, Math.max(1, text.length))).toBe(text);
				},
			),
		);
	});

	it('a cap that is not an integer of at least 1 always throws a RangeError', () => {
		fc.assert(
			fc.property(
				texts(),
				fc.oneof(
					fc.integer({ max: 0 }),
					fc.double().filter((cap) => !Number.isInteger(cap)),
				),
				(text, cap) => {
					expect(() => shortenLabel(text, cap)).toThrow(RangeError);
				},
			),
		);
	});
});
