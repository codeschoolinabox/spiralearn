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

import type { ScanOutcome, SourceSpan, Token, TokenKind } from './types.js';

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
 *   ONE TEMPORARY EXCEPTION, and it is a source condition: a bare `|` fed
 *   straight to this function trips the drain loop's progress guard and
 *   throws, because the unreadable-token contract that would turn it into a
 *   failure has not landed yet. It disappears the moment that cluster does.
 *   Recorded here rather than in the twins, which describe the finished
 *   machine — see `scanWordToken`'s `@remarks` for the measured reason the
 *   guard throws rather than spinning.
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
/* eslint-disable functional/immutable-data -- local accumulator, never escapes until returned */
export default function scan(source: string): ScanOutcome {
	const tokens: Token[] = [];
	let offset = 0;

	while (offset < source.length) {
		const start = skipAtmosphere(source, offset);

		if (start >= source.length) {
			break;
		}

		const token = scanOneToken(source, start);

		if (token.span.end <= start) {
			throw new Error(
				`scan: zero-width token at offset ${start} — the cursor cannot advance`,
			);
		}

		tokens.push(token);
		offset = token.span.end;
	}

	return { tokens, failures: [] };
}
/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

const WHITESPACE_CHARACTERS = new Set([' ', '\t', '\n', '\r', '\f', '\v']);

const OPEN_BRACKETS = new Set(['(', '[']);

const CLOSE_BRACKETS = new Set([')', ']']);

const TOKEN_TERMINATORS = new Set(['(', ')', '[', ']', '"', ';', '|']);

const INTEGER_PATTERN = /^[+-]?\d+$/;

const DECIMAL_PATTERN = /^[+-]?\d+\.\d+$/;

/**
 * Advance past everything between tokens: whitespace, line comments and block
 * comments, in any order and any number.
 *
 * @remarks
 * Comments are consumed here and leave nothing behind, which is what keeps a
 * source of pure commentary yielding no tokens at all.
 */
function skipAtmosphere(source: string, from: number): number {
	let offset = from;

	while (offset < source.length) {
		const character = source[offset];

		if (WHITESPACE_CHARACTERS.has(character)) {
			offset += 1;
		} else if (character === ';') {
			offset = skipLineComment(source, offset);
		} else if (character === '#' && source[offset + 1] === '|') {
			offset = skipBlockComment(source, offset);
		} else {
			return offset;
		}
	}

	return offset;
}

/** Advance past a `;` comment and its newline, or to the end of the source. */
function skipLineComment(source: string, from: number): number {
	const newline = source.indexOf('\n', from);

	return newline === -1 ? source.length : newline + 1;
}

/**
 * Advance past a `#| ... |#` comment, counting nesting.
 *
 * @remarks
 * Nesting is honoured now rather than deferred to the cluster that tests it,
 * because the alternative is not inert: a scanner that stopped at the FIRST
 * `|#` would lex the remainder of an outer comment as code and emit tokens and
 * failures from prose, silently, until that cluster woke. A depth counter is
 * one integer, and a wrong-but-plausible implementation is the thing this
 * campaign has paid for twice already.
 */
function skipBlockComment(source: string, from: number): number {
	let offset = from + 2;
	let depth = 1;

	while (offset < source.length && depth > 0) {
		if (source.startsWith('#|', offset)) {
			depth += 1;
			offset += 2;
		} else if (source.startsWith('|#', offset)) {
			depth -= 1;
			offset += 2;
		} else {
			offset += 1;
		}
	}

	return offset;
}

/** Read exactly one token, beginning at a character that starts one. */
function scanOneToken(source: string, start: number): Token {
	const character = source[start];

	if (OPEN_BRACKETS.has(character)) {
		return tokenAt('open', source, start, start + 1);
	}

	if (CLOSE_BRACKETS.has(character)) {
		return tokenAt('close', source, start, start + 1);
	}

	if (character === '"') {
		return scanStringToken(source, start);
	}

	if (character === '#') {
		return scanHashToken(source, start);
	}

	if (character === "'") {
		return tokenAt('abbreviation', source, start, start + 1);
	}

	return scanWordToken(source, start);
}

/**
 * Read a `"`-delimited token.
 *
 * @remarks
 * The lexeme is the content WITHOUT its quotes, following the enlivener
 * contract. Escape decoding is not done yet and belongs to the cluster that
 * asserts it.
 *
 * DELIBERATELY WRONG WITH NO CLOSING QUOTE, and disclosed: the `closing === -1`
 * branch runs the span to the end of the source and then drops one character
 * off the lexeme, so `"foo` yields a `string` token of `fo`. The contract is
 * one `unterminated-string` failure and NO token. Same missing step record as
 * `scanHashToken`; the `exceptions — strings` cluster owns it.
 */
function scanStringToken(source: string, start: number): Token {
	const closing = source.indexOf('"', start + 1);
	const end = closing === -1 ? source.length : closing + 1;

	return {
		kind: 'string',
		span: spanBetween(start, end),
		lexeme: source.slice(start + 1, end - 1),
	};
}

/**
 * Read a `#`-dispatched token: `#;` is a marker, `#t` and `#f` are booleans.
 *
 * @remarks
 * DELIBERATELY WRONG PAST THOSE THREE, and disclosed rather than left to be
 * found: every other `#` form currently returns a two-character `boolean`, so
 * `#x1F` reads as `#x` and `#(1)` reads as `#(` and swallows the open
 * delimiter. The contract is one `unreadable-token` failure and NO token — `#(`
 * refusing the hash alone, because `(` terminates it. Emitting a failure
 * instead of a token needs a step record this stage does not have yet; the
 * `hash dispatch` cluster is where that shape arrives.
 */
function scanHashToken(source: string, start: number): Token {
	if (source[start + 1] === ';') {
		return tokenAt('datum-comment', source, start, start + 2);
	}

	return tokenAt('boolean', source, start, start + 2);
}

/**
 * Read a token that runs until whitespace or a token terminator.
 *
 * @remarks
 * HAZARD, disclosed because the next cluster is where it bites: a terminator
 * that cannot itself begin a token — `|` is the only one — makes this loop exit
 * immediately and return a ZERO-WIDTH `symbol` with an empty lexeme. The
 * contract is one `unreadable-token` failure and no token (human ruling
 * 2026-09-16: a `|` refuses alone, one character). Until that lands, a driving
 * loop that advances by `span.end` will not advance at all on a bare `|`. No
 * live test reaches it, and none of the `many` cluster's sources contains a
 * bar, so the trap is silent rather than loud.
 *
 * The drain loop therefore carries a progress guard that throws rather than
 * spinning. Measured, not assumed: an unguarded loop over a bare `|` does not
 * hang and does not time out — it pushes a token per non-advancing iteration
 * until the worker exhausts its heap, and Vitest reports "Worker exited
 * unexpectedly" from a V8 GC stack after roughly fifteen seconds and several
 * gigabytes, naming neither the test nor this file. A synchronous loop never
 * yields, so a per-test timeout cannot fire. The guard is a boundary check on
 * the loop's own termination property, which this increment introduced; it
 * decides nothing about what a bare `|` should BECOME, which is still one
 * `unreadable-token` failure and no token, owed by the cluster that tests it.
 *
 * Advance notice for that cluster: the guard's CONCEPT generalizes but this
 * code does not. `scanOneToken` will have to return a token OR a failure, so
 * the loop body — which reads `token.span.end` unconditionally — is a rewrite
 * there, not a one-line extension.
 */
function scanWordToken(source: string, start: number): Token {
	let end = start;

	while (
		end < source.length &&
		!WHITESPACE_CHARACTERS.has(source[end]) &&
		!TOKEN_TERMINATORS.has(source[end])
	) {
		end += 1;
	}

	const lexeme = source.slice(start, end);

	return { kind: classifyWord(lexeme), span: spanBetween(start, end), lexeme };
}

/**
 * Decide what a word-shaped lexeme is.
 *
 * @remarks
 * A bare `.` is the dotted-pair marker, never a symbol. The number patterns are
 * the minimum the live tests constrain; the cluster that pits `.5`, `5.`,
 * `1e5`, `...`, `+` and `->list` against each other is what forces the full
 * R7RS shapes and the number-shaped-non-number refusals.
 */
function classifyWord(lexeme: string): TokenKind {
	if (lexeme === '.') {
		return 'dot';
	}

	if (INTEGER_PATTERN.test(lexeme)) {
		return 'integer';
	}

	if (DECIMAL_PATTERN.test(lexeme)) {
		return 'decimal';
	}

	return 'symbol';
}

/** One token whose lexeme is exactly the source it covers. */
function tokenAt(
	kind: TokenKind,
	source: string,
	start: number,
	end: number,
): Token {
	return {
		kind,
		span: spanBetween(start, end),
		lexeme: source.slice(start, end),
	};
}

/**
 * A half-open span over the source: offsets real, positions not yet measured.
 *
 * @remarks
 * The asymmetry is a declared increment boundary, not an oversight. No live
 * test constrains a line or a column, and a half-finished newline counter would
 * sit here looking plausible for two increments before anything caught it,
 * whereas an obviously-inert `{ line: 1, column: 0 }` cannot hide. It is not
 * even accidentally right: `startPosition` happens to be correct for a token at
 * offset 0, but `endPosition` is wrong for EVERY token of non-zero length, so
 * data-model.md § Invariants' "the end position restates the end" does not hold
 * yet. The `spans` cluster owns measuring both — together with README.md
 * § Locating a datum's `\r\n`-ends-one-line and lone-`\r`-ends-none rule,
 * which has no test anywhere in this suite and must acquire one there.
 *
 * Each span gets its OWN position objects rather than sharing one module-level
 * constant: `readonly` is compile-time only, so a shared instance would be one
 * mutable value aliased into every token this stage ever returns.
 */
function spanBetween(start: number, end: number): SourceSpan {
	return {
		start,
		end,
		startPosition: { line: 1, column: 0 },
		endPosition: { line: 1, column: 0 },
	};
}
