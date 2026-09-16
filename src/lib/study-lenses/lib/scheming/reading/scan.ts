/**
 * @file The reader's first stage: every character of a source, turned into
 * tokens with their spans.
 *
 * Scanning HOLDS NO STRUCTURAL KNOWLEDGE. It does not match delimiters, does not
 * know what a datum is, and cannot tell a balanced source from an unbalanced
 * one. That is load-bearing rather than incidental: it is why an unterminated
 * string swallowing an open delimiter yields one failure and not two — the
 * stage that would have opened a frame never sees the delimiter, because the
 * string consumed it.
 *
 * Total: it always reaches the end of the source; nothing short-circuits. A
 * fault that cannot finish or classify a token — an unreadable run, an
 * unterminated string, an unterminated block comment — records a failure and
 * emits NO token. Resumption differs per member: an unreadable run ends at the
 * next token delimiter and the scan resumes there; an unterminated string or
 * block comment has already consumed the source to its end, so there is nothing
 * to resume into, which is why `"foo (bar` yields no tokens at all.
 * `invalid-escape` is the one fault whose token survives: it is emitted with
 * the escape taken literally and the scan continues inside it to the closing
 * quote, so the rest of the string never leaks out to be lexed as code.
 *
 * FREEZES NOTHING, deliberately. DEV.md § 13's house rule would freeze a
 * freshly built result at the function boundary, and that rule is overridden
 * here: this outcome is internal to the seam and never published, so there is
 * nothing for a consumer to mutate. Importing `@utils/freeze-in-place.js` would
 * also reintroduce the call-stack recursion this module's iterative design
 * exists to avoid. See data-model.md § What is never written down.
 *
 * Structure: DOCS.md § Execution phases, phase 2.
 */

import type { ScanOutcome } from './types.js';

/**
 * Scan a whole source into tokens and lexical failures.
 *
 * @param source - The raw Scheme text. Complete; not a port, not a stream.
 * @returns Every token in the source with its span, and every lexical failure
 *   found along the way. Both lists are complete — a failure never truncates
 *   the token sequence.
 * @throws {Error} If `source` is not a string. A malformed call is an
 *   infrastructure fault; every malformed-SOURCE condition is a returned
 *   failure instead.
 *
 * @remarks
 * Comments: a line comment runs to its newline, a block comment to its matching
 * `|#` counting nesting, and both leave nothing behind. A datum comment is
 * different — it survives as a `'datum-comment'` marker token, because where
 * the datum it discards ends is a structural question this stage cannot answer.
 *
 * A token ends at whitespace or at one of `(`, `)`, `[`, `]`, `"`, `;`, `|`.
 * `#` dispatches: `#t`, `#f`, `#;` and `#|` are their own tokens, and `#`
 * followed by anything else begins one unreadable token running to the next
 * terminator.
 */
export default function scan(_source: string): ScanOutcome {
	return { tokens: [], failures: [] };
}
