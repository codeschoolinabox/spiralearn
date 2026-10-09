/**
 * The one escape step every checker's printed text passes through
 * (scripts/README.md § Governance checker): file text, paths and git output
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
 * @param {string} _text
 * @returns {string}
 */
export default function escapeText(_text) {
	throw new Error('escapeText: not implemented');
}
