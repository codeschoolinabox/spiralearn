import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import escapeText from '../escape-text.mjs';

const ESCAPED = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u;

function escapedCodePoints() {
	return fc
		.oneof(
			fc.integer({ min: 0x00, max: 0x1f }),
			fc.integer({ min: 0x7f, max: 0x9f }),
			fc.constantFrom(0xad, 0x34f, 0x61c, 0x115f, 0x180e, 0x3164, 0xfeff),
			fc.integer({ min: 0x200b, max: 0x200f }),
			fc.integer({ min: 0x2028, max: 0x202e }),
			fc.integer({ min: 0x2060, max: 0x206f }),
			fc.integer({ min: 0xfe00, max: 0xfe0f }),
			fc.integer({ min: 0xfff0, max: 0xfff8 }),
			fc.integer({ min: 0xe0000, max: 0xe0fff }),
		)
		.filter((codePoint) => ESCAPED.test(String.fromCodePoint(codePoint)));
}

function mixedText() {
	return fc
		.array(
			fc.oneof(
				fc.string({ unit: 'grapheme' }),
				escapedCodePoints().map((codePoint) => String.fromCodePoint(codePoint)),
			),
		)
		.map((pieces) => pieces.join(''));
}

describe('escapeText — properties', () => {
	it.skip('the escaped text holds none of the listed characters', () => {
		fc.assert(
			fc.property(mixedText(), (text) => !ESCAPED.test(escapeText(text))),
		);
	});

	it.skip('a text holding none of the listed characters is returned unchanged', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'grapheme' }).filter((text) => !ESCAPED.test(text)),
				(text) => escapeText(text) === text,
			),
		);
	});

	it.skip('escaping an escaped text changes nothing', () => {
		fc.assert(
			fc.property(
				mixedText(),
				(text) => escapeText(escapeText(text)) === escapeText(text),
			),
		);
	});

	it.skip('each listed character becomes a backslash, u, and its lower-case unpadded hex code point in braces', () => {
		fc.assert(
			fc.property(escapedCodePoints(), (codePoint) => {
				expect(escapeText(String.fromCodePoint(codePoint))).toBe(
					`\\u{${codePoint.toString(16)}}`,
				);
			}),
		);
	});
});
