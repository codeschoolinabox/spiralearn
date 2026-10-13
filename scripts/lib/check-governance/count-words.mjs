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
 * @param {string} _text
 * @returns {number}
 */
export default function countWords(_text) {
	throw new Error('countWords: not implemented');
}
