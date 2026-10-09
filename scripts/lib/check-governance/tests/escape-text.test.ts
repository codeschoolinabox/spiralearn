import { describe, expect, it } from 'vitest';
import escapeText from '../escape-text.mjs';

describe('escapeText', () => {
	describe('zero', () => {
		it.skip('an empty text stays empty', () => {
			expect(escapeText('')).toBe('');
		});
	});

	describe('one', () => {
		it.skip('ordinary text prints as it is', () => {
			expect(escapeText('dead link')).toBe('dead link');
		});

		it.skip('an escape character prints as its code point', () => {
			expect(escapeText('\u001b')).toBe('\\u{1b}');
		});
	});

	describe('many', () => {
		it.skip('each listed character in a text prints escaped, the rest as it is', () => {
			expect(escapeText('a\u001b[31mb\u202ec\u2028d')).toBe(
				'a\\u{1b}[31mb\\u{202e}c\\u{2028}d',
			);
		});

		it.skip('printable characters beyond ASCII print as they are', () => {
			expect(escapeText('§ Governance rationale › phase-0 — “x” é 日本')).toBe(
				'§ Governance rationale › phase-0 — “x” é 日本',
			);
		});

		it.skip('a character outside the basic plane prints as it is', () => {
			expect(escapeText('a\u{1f600}b')).toBe('a\u{1f600}b');
		});

		it.skip('a tag character outside the basic plane prints as its five-digit code point', () => {
			expect(escapeText('a\u{e0041}b')).toBe('a\\u{e0041}b');
		});

		it.skip('a variation selector after an emoji prints escaped, the emoji as it is', () => {
			expect(escapeText('❤\ufe0f')).toBe('❤\\u{fe0f}');
		});
	});

	describe('boundaries', () => {
		it.skip.each([
			['NUL', '\u0000', '\\u{0}'],
			['tab', '\t', '\\u{9}'],
			['newline', '\n', '\\u{a}'],
			['carriage return', '\r', '\\u{d}'],
			['the last C0 control', '\u001f', '\\u{1f}'],
			['DEL', '\u007f', '\\u{7f}'],
			['the first C1 control', '\u0080', '\\u{80}'],
			['the next-line character', '\u0085', '\\u{85}'],
			['the last C1 control', '\u009f', '\\u{9f}'],
			['the soft hyphen', '\u00ad', '\\u{ad}'],
			['the combining grapheme joiner', '\u034f', '\\u{34f}'],
			['the Arabic letter mark', '\u061c', '\\u{61c}'],
			['the zero-width space', '\u200b', '\\u{200b}'],
			['the zero-width joiner', '\u200d', '\\u{200d}'],
			['the left-to-right mark', '\u200e', '\\u{200e}'],
			['the right-to-left mark', '\u200f', '\\u{200f}'],
			['the line separator', '\u2028', '\\u{2028}'],
			['the paragraph separator', '\u2029', '\\u{2029}'],
			['the left-to-right embedding', '\u202a', '\\u{202a}'],
			['the pop directional formatting', '\u202c', '\\u{202c}'],
			['the right-to-left override', '\u202e', '\\u{202e}'],
			['the word joiner', '\u2060', '\\u{2060}'],
			['the unassigned U+2065', '\u2065', '\\u{2065}'],
			['the left-to-right isolate', '\u2066', '\\u{2066}'],
			['the first strong isolate', '\u2068', '\\u{2068}'],
			['the pop directional isolate', '\u2069', '\\u{2069}'],
			['the inhibit symmetric swapping mark', '\u206a', '\\u{206a}'],
			['the Hangul filler', '\u3164', '\\u{3164}'],
			['the variation selector 16', '\ufe0f', '\\u{fe0f}'],
			['the byte-order mark', '\ufeff', '\\u{feff}'],
			['the language tag', '\u{e0001}', '\\u{e0001}'],
		])('%s prints escaped', (_name, character, escaped) => {
			expect(escapeText(character)).toBe(escaped);
		});

		it.skip.each([
			['a space', ' '],
			['a tilde', '~'],
			['a no-break space', '\u00a0'],
			['U+061B, before the Arabic letter mark', '؛'],
			['U+061D, after the Arabic letter mark', '؝'],
			['U+2010, after the right-to-left mark', '‐'],
			['U+2027, before the line separator', '‧'],
			['U+202F, after the right-to-left override', '\u202f'],
			['U+2070, after the default-ignorable run', '⁰'],
			['the object replacement character', '￼'],
			['a lone surrogate', '\ud800'],
		])('%s prints as it is', (_name, character) => {
			expect(escapeText(character)).toBe(character);
		});
	});

	describe('interfaces', () => {
		it.skip('a backslash prints as it is', () => {
			expect(escapeText('a\\u{1b}')).toBe('a\\u{1b}');
		});
	});
});
