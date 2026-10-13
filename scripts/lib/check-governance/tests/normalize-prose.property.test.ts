import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import normalizeProse from '../normalize-prose.mjs';

function proseArbitrary() {
	return fc
		.array(
			fc.constantFrom(
				'Word',
				'word',
				' ',
				'  ',
				'\n',
				'\t',
				' ',
				'**',
				'*',
				'_',
				'`',
				'[link](#x)',
				'(',
				')',
				',',
				'"',
			),
			{ maxLength: 20 },
		)
		.map((pieces) => pieces.join(''));
}

describe('normalizeProse', () => {
	it.skip('leaves no backtick and no asterisk', () => {
		fc.assert(
			fc.property(proseArbitrary(), (text) => {
				expect(/[`*]/.test(normalizeProse(text))).toBe(false);
			}),
		);
	});

	it.skip('leaves no whitespace but single spaces between words', () => {
		fc.assert(
			fc.property(proseArbitrary(), (text) => {
				expect(/^\s|\s$|\s\s|[^\S ]/.test(normalizeProse(text))).toBe(false);
			}),
		);
	});

	it.skip('reads in lower case', () => {
		fc.assert(
			fc.property(proseArbitrary(), (text) => {
				const normalized = normalizeProse(text);
				expect(normalized.toLowerCase()).toBe(normalized);
			}),
		);
	});
});
