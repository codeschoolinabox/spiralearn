import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import blankCodeSpans from '../blank-code-spans.mjs';

function lineArbitrary() {
	return fc
		.array(fc.constantFrom('`', '``', 'a', ' ', '"', '[x](#y)', '\\'), {
			maxLength: 16,
		})
		.map((pieces) => pieces.join(''));
}

describe('blankCodeSpans', () => {
	it.skip('keeps the length of the line', () => {
		fc.assert(
			fc.property(lineArbitrary(), (line) => {
				expect(blankCodeSpans(line)).toHaveLength(line.length);
			}),
		);
	});

	it.skip('changes a character only into a space', () => {
		fc.assert(
			fc.property(lineArbitrary(), (line) => {
				const blanked = blankCodeSpans(line);
				expect(
					[...blanked].every(
						(character, index) =>
							character === line[index] || character === ' ',
					),
				).toBe(true);
			}),
		);
	});

	it.skip('leaves at most one backtick', () => {
		fc.assert(
			fc.property(lineArbitrary(), (line) => {
				expect(blankCodeSpans(line).split('`').length - 1).toBeLessThanOrEqual(
					1,
				);
			}),
		);
	});

	it.skip('changes nothing on a second pass', () => {
		fc.assert(
			fc.property(lineArbitrary(), (line) => {
				const once = blankCodeSpans(line);
				expect(blankCodeSpans(once)).toBe(once);
			}),
		);
	});
});
