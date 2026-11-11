/**
 * Prose reduced to what a comparison reads: link markup to its text, emphasis
 * and code-span markers dropped, whitespace squeezed, lower case — so a quote
 * matches its source across emphasis, line wraps and re-flowed spacing. Pure.
 *
 * In order:
 *
 * 1. **Links** — scanning left to right, each `[`, its text up to the first
 *    `]` after it, then `(`, a target holding no `)`, and `)`, becomes that
 *    text. Links are read before step 2 removes any marker, so `` [a]`(b) ``
 *    is no link, though it would read as one once its backtick is gone.
 * 2. **Markers** — every backtick and every `*` is removed.
 * 3. **Underscore emphasis** — a whole run of `_` opening a word (at the
 *    start, or after whitespace — any `\s`, as in step 4 — `(`, `[`, `"` or
 *    `'`, and before a character that is neither whitespace nor `_`) is
 *    removed, and so is a whole run closing a word (after a character that is
 *    neither whitespace nor `_`, and before whitespace, `)`, `]`, `.`, `,`,
 *    `;`, `:`, `!`, `?`, `"`, `'` or the end); an underscore inside a word
 *    (`snake_case`) stays, and so does a run that opens or closes no word
 *    (`a __ b`).
 * 4. **Whitespace** — each run of whitespace (`\s`, a no-break space and a
 *    line break included) becomes one space, and the ends are trimmed.
 * 5. **Case** — the result in lower case (`String.prototype.toLowerCase`).
 *
 * @param {string} text
 * @returns {string}
 */
export default function normalizeProse(text) {
	const linksAsText = text.replace(LINK, '$1');
	const unmarked = linksAsText.replace(MARKERS, '');
	// WHY the two passes' order is free: only `_` is removed here, so the kept
	// character between two runs stays, and no removal changes the characters
	// another run is judged by.
	const unemphasized = unmarked
		.replace(OPENING_UNDERSCORES, '')
		.replace(CLOSING_UNDERSCORES, '');
	const squeezed = unemphasized.replace(WHITESPACE_RUN, ' ').trim();
	return squeezed.toLowerCase();
}

const LINK = /\[([^\]]*)\]\([^)]*\)/g;

const MARKERS = /[`*]/g;

// WHY a run goes whole or not at all: the lookbehind fails inside a run, where
// an `_` precedes, and the lookahead fails on a shorter match, where an `_`
// follows.
const OPENING_UNDERSCORES = /(?<=^|[\s(["'])_+(?=[^\s_])/g;

const CLOSING_UNDERSCORES = /(?<=[^\s_])_+(?=[\s)\].,;:!?"']|$)/g;

const WHITESPACE_RUN = /\s+/g;
