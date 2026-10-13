import normalizeProse from './normalize-prose.mjs';

/**
 * The words of a text that carry a letter or a digit, read as
 * `normalize-prose.mjs` gives the text. Pure.
 *
 * - **Words** — the normalized text split at each of its single spaces.
 * - **Counted** — a word holding at least one letter (`\p{L}`) or digit
 *   (`\p{N}`); a word of punctuation alone ("—", "…", "|") is not, and an
 *   empty text has none. A link counts its text's words; `snake_case` and
 *   `0.2` are one word each.
 *
 * @param {string} text
 * @returns {number}
 */
export default function countWords(text) {
	// An empty normalized text splits into one empty word, which holds no
	// letter or digit, so it needs no case of its own.
	const words = normalizeProse(text).split(' ');
	return words.filter((word) => LETTER_OR_DIGIT.test(word)).length;
}

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
