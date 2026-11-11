/**
 * The one escape step every checker's printed text passes through
 * (scripts/README.md § Shared leaves): file text, paths and git output
 * can carry characters that move a terminal's cursor, reorder what it shows,
 * hide text or end a line, so each such character is printed as `\u{<hex>}`
 * instead — its code point in lowercase hexadecimal, no padding, no `U+`
 * (`\u{1b}`, `\u{202e}`, `\u{e0041}`). The set is every character matching
 * `[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]`: the C0 and C1
 * controls and DEL (newline and tab included), the format characters (the
 * bidirectional marks, embeddings, overrides and isolates, U+061C, the
 * zero-width joiners, U+FEFF, the tag characters), the line and paragraph
 * separators, and the default-ignorable code points (the variation selectors
 * among them). Every other character — a backslash, a lone surrogate, a
 * character outside the basic plane included — prints as it is, judged code
 * point by code point.
 *
 * @param {string} text
 * @returns {string}
 */
export default function escapeText(text) {
	return text.replace(ESCAPED_CHARACTER, escapeCharacter);
}

// The `u` flag makes the class match whole code points, so a character outside
// the basic plane is judged as one character and a lone surrogate as itself.
const ESCAPED_CHARACTER =
	/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/gu;

/**
 * @param {string} character One code point the class matched.
 * @returns {string}
 */
function escapeCharacter(character) {
	const codePoint = /** @type {number} */ (character.codePointAt(0));
	return `\\u{${codePoint.toString(16)}}`;
}
