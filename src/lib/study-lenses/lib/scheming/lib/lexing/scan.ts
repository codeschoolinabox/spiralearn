/**
 * @file The lexical seam two members of `scheming/` share: every character of a
 * source, turned into tokens with their spans.
 *
 * NOT A STAGE, and not this region's `read`. Lexing is the half of `read` that
 * knows characters; `reading/` owns the stage and always did. What lives here is
 * machinery that stage shares with `skimming/`, a projection of the same stage
 * that folds these tokens into a flat n-ary array, or into cons cells carrying
 * verbatim lexemes, instead of into a datum graph. Nothing here knows any
 * consumer exists.
 *
 * HOLDS NO STRUCTURAL KNOWLEDGE. It does not match delimiters, does not know
 * what a datum is, and cannot tell a balanced source from an unbalanced one.
 * That is load-bearing rather than incidental: it is what lets two consumers
 * with different structures share a stage that has none. It is also why an
 * unterminated string swallowing an open delimiter yields ONE failure here — the
 * consumer that would have opened a frame never sees the delimiter, because the
 * string consumed it. The one-versus-two asymmetry a reader may remember belongs
 * to `read`, one tier up, and is observable only where a structural cause can be
 * constructed.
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
 * FREEZES NOTHING, deliberately, and that is a PUBLISHED OBLIGATION rather than
 * an omission. Every span and every failure returned from a call travels by
 * reference into whatever that caller builds, and is owned and frozen by THAT
 * caller. Correspondingly NOTHING HERE MAY POOL A SPAN OR A POSITION, or adjust
 * either after measuring it — a consumer may build new span objects around these
 * position objects, so a pooled position survives a correct span rule. Each
 * caller calls `scan` itself, so two calls produce two disjoint object graphs
 * and no span is ever held by both; what the seam changed is blast radius, not
 * sharing. DEV.md § 13's house rule is scoped rather than overridden:
 * `@utils/freeze-in-place.js` is correct at a depth the type fixes and forbidden
 * over a consumer's graph, whose depth is the source's.
 *
 * Structure: DOCS.md § Execution phases. Vocabulary: README.md § The material.
 */

import type {
	ScanOutcome,
	SourceFailure,
	SourceFailureCause,
	SourcePosition,
	SourceSpan,
	Token,
	TokenKind,
} from './types.js';

/**
 * Where the scan has reached, and what it has learned getting there.
 *
 * @remarks
 * `lineStart` is the offset of the current line's first character, so a column
 * is one subtraction away and nothing is ever recounted. File-local and
 * unexported: it crosses no file boundary, and the tier already has that
 * precedent in `scanning/derive-input-elements.ts`'s own unexported `TokenSpan`.
 */
type Cursor = {
	readonly offset: number;
	readonly line: number;
	readonly lineStart: number;
};

/**
 * One token's shape before it has a span: what the sub-scanners produce.
 *
 * @remarks
 * Sub-scanners deal in OFFSETS alone and never see a line or a column, which
 * puts every line-and-column computation at exactly one site, `advance`.
 * Stated precisely, because the loose version is tempting and false: what
 * happens once is the COMPUTATION, not the reading. A token's characters are
 * walked twice — by whichever sub-scanner finds its boundary, and again by
 * `advance` to count newlines — so this is two linear passes, not one. What
 * DOCS.md § Structural constraints forbids is converting an offset into a
 * position anywhere else, and that is what holds here.
 */
type TokenDraft = {
	readonly kind: TokenKind;
	readonly end: number;
	readonly lexeme: string;
};

/**
 * One fault, located by OFFSETS rather than by a span.
 *
 * @remarks
 * Offsets, because a span needs a cursor and a cursor is the drain loop's — a
 * sub-scanner that could build a span would be one that knows about lines,
 * which is the single thing this stage keeps at one site. The loop converts
 * each of these by walking to it from the step's own start.
 *
 * FROM THE START EACH TIME, not onward from the previous fault — which costs a
 * re-walk and buys the only thing that makes overlap expressible. An
 * unterminated string's fault covers the whole literal and its bad escapes sit
 * INSIDE that span, so a single cursor marching forward cannot reach both. The
 * re-walk is bounded by the step, and a step carries more than one fault only
 * when a string holds several bad escapes.
 */
type Fault = {
	readonly cause: SourceFailureCause;
	readonly start: number;
	readonly end: number;
};

/**
 * What skipping the material between tokens reached, and what went wrong.
 *
 * @remarks
 * Atmosphere had no way to report a failure until an unterminated block
 * comment needed one. It is not a {@link ScanStep}: no token is in prospect,
 * and the fault it carries is always terminal, because a `#|` that never
 * closes consumes the rest of the source by definition.
 */
type Skip = {
	readonly offset: number;
	readonly fault: Fault | null;
};

/**
 * One step of the scan: how far it reached, and what it found there.
 *
 * @remarks
 * Two arms, and the split forecloses the silent swallow — a step that advances
 * the cursor and reports nothing at all. A step yielding NO token must carry
 * at least one fault, spelled as a non-empty tuple, so the compiler refuses
 * the empty case rather than leaving it to a test.
 *
 * A step that DOES yield a token may still carry faults: `invalid-escape` is
 * recorded while a string token that still completes is being read, and one
 * string may hold several. That is why faults are a LIST and each carries its
 * own offsets — one escape, one failure, pointing at the escape rather than at
 * the token around it (human ruling 2026-09-16).
 */
type ScanStep = { readonly end: number } & (
	| { readonly draft: TokenDraft; readonly faults: readonly Fault[] }
	| { readonly draft: null; readonly faults: readonly [Fault, ...Fault[]] }
);

/**
 * Scan a whole source into tokens and lexical failures.
 *
 * @param source - The raw Scheme text. Complete; not a port, not a stream.
 * @returns Every token in the source with its span, and every lexical failure
 *   found along the way. Both lists are complete — a failure never truncates
 *   the token sequence.
 * @throws {TypeError} If `source` is not a primitive string — a boxed
 *   `String` object included. This is the only throw a malformed CALL
 *   produces; every malformed-SOURCE condition is a returned failure instead.
 * @throws {Error} If a sub-scanner ever returns a step that does not advance
 *   the cursor. Not part of the contract and not reachable today — a
 *   defensive assertion on an invariant no type enforces, kept because the
 *   failure it forecloses is a heap exhaustion rather than a test failure.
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
	guardSource(source);

	const tokens: Token[] = [];
	const failures: SourceFailure[] = [];
	let cursor: Cursor = { offset: 0, line: 1, lineStart: 0 };

	while (cursor.offset < source.length) {
		const skipped = skipAtmosphere(source, cursor.offset);

		if (skipped.fault !== null) {
			const faultStart = advance(source, cursor, skipped.fault.start);
			const faultEnd = advance(source, faultStart, skipped.fault.end);

			failures.push({
				cause: skipped.fault.cause,
				span: spanBetween(faultStart, faultEnd),
			});
		}

		if (skipped.offset >= source.length) {
			break;
		}

		const start = advance(source, cursor, skipped.offset);
		const step = scanOneToken(source, start.offset);

		if (step.end <= start.offset) {
			throw new Error(
				`scan: zero-width step at offset ${start.offset} — the cursor cannot advance`,
			);
		}

		const end = advance(source, start, step.end);

		for (const fault of step.faults) {
			const faultStart = advance(source, start, fault.start);
			const faultEnd = advance(source, faultStart, fault.end);

			failures.push({
				cause: fault.cause,
				span: spanBetween(faultStart, faultEnd),
			});
		}

		if (step.draft !== null) {
			tokens.push({
				kind: step.draft.kind,
				span: spanBetween(start, end),
				lexeme: step.draft.lexeme,
			});
		}

		cursor = end;
	}

	return { tokens, failures };
}
/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

const WHITESPACE_CHARACTERS = new Set([' ', '\t', '\n', '\r', '\f', '\v']);

const OPEN_BRACKETS = new Set(['(', '[']);

const CLOSE_BRACKETS = new Set([')', ']']);

const TOKEN_TERMINATORS = new Set(['(', ')', '[', ']', '"', ';', '|']);

/**
 * The four abbreviation prefixes, keyed by their first character.
 *
 * @remarks
 * Three entries for four abbreviations: `,` and `,@` share a first character
 * and are told apart by a one-character peek, not by a fourth entry. Keying
 * the set on the first character is what keeps the peek in one place.
 *
 * DELIBERATELY NOT IN `TOKEN_TERMINATORS`. A prefix is recognised only where
 * a token may START, so `a,b` is one symbol and not three tokens — the rule
 * `a'b` has always followed here, and the one R7RS states, whose delimiters
 * are whitespace and `( ) " ;` and include no prefix. A list still splits
 * them apart, because `(` terminates: `` `(a ,b ,@c) `` is eight tokens.
 */
const ABBREVIATION_PREFIXES = new Set(["'", '`', ',']);

/**
 * What each legal escape decodes to, per R7RS-small.
 *
 * @remarks
 * Spelled out rather than delegated to a native unescape, and that is the
 * point: SIX of the seven coincide with JavaScript's own escapes and `\a` does
 * not — JavaScript has no `\a`, so anything built on native unescaping gets
 * those six right by accident and silently decodes alarm to a literal `a`.
 * (This read "five" and then "six right by accident" in the same sentence until
 * 2026-09-17; it is six. Only `\a` differs.) A `Map`
 * is legal here because it is transient internal computation, never frozen and
 * never serialized (DEV.md § 13. Deep Freeze Return Values).
 */
const DECODED_BY_ESCAPE = new Map([
	['a', '\u0007'],
	['b', '\u0008'],
	['t', '\t'],
	['n', '\n'],
	['r', '\r'],
	['"', '"'],
	['\\', '\\'],
]);

const INTEGER_PATTERN = /^[+-]?\d+$/;

/**
 * A real number with a point, an exponent, or both.
 *
 * @remarks
 * ANCHORED AT BOTH ENDS, which is the whole of its job. Three shapes: `1.5`
 * and `5.` (digits, point, optional digits), `.5` (point, digits), and a bare
 * digit run — each with an optional signed exponent.
 *
 * The bare `\d+` arm is unreachable ALONE, because a point-less digit run with
 * no exponent is already claimed by `INTEGER_PATTERN` upstream. It is not dead
 * code: it is exactly what lets an exponent attach to a digit run that has no
 * point, and removing it breaks `1e5` and `1e-5` [measured: the same pattern
 * with that arm deleted matches neither].
 *
 * What the anchors buy is the refusals. `1.2.3` carries a second point, `1e`
 * an exponent with no digits, `1+` a trailing sign — none matches, and each
 * falls through to `symbol`, which is where the cluster that turns them into
 * `unreadable-token` will pick them up. Any pattern that reaches its verdict
 * by asking which CHARACTERS a lexeme contains rather than what shape they
 * form admits all three, and misclassifies `...` as a number on the way.
 */
const DECIMAL_PATTERN = /^[+-]?(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?$/;

/**
 * A lexeme that BEGINS like a number: a digit, or a sign or point before one.
 *
 * @remarks
 * The decision procedure the documents describe, made mechanical. A lexeme
 * starting number-shaped must parse as a full real or it refuses; anything
 * else is a symbol. That is what separates `1.2.3`, `1e`, `1+` and `5e+` —
 * each starts with a digit and parses as neither — from `+`, `-`, `...` and
 * `->list`, which never start a number and are therefore ordinary symbols.
 */
const NUMBER_START_PATTERN = /^[+-]?\.?\d/;

/** The cause three separate refusal sites share: a bar, a hash form, a word. */
const UNREADABLE: SourceFailureCause = 'unreadable-token';

/**
 * Advance past everything between tokens: whitespace, line comments and block
 * comments, in any order and any number.
 *
 * @remarks
 * Comments are consumed here and leave nothing behind, which is what keeps a
 * source of pure commentary yielding no tokens at all.
 */
function skipAtmosphere(source: string, from: number): Skip {
	let offset = from;

	while (offset < source.length) {
		const character = source[offset];

		if (WHITESPACE_CHARACTERS.has(character)) {
			offset += 1;
		} else if (character === ';') {
			offset = skipLineComment(source, offset);
		} else if (character === '#' && source[offset + 1] === '|') {
			const { offset: after, closed } = skipBlockComment(source, offset);

			if (!closed) {
				return {
					offset: after,
					fault: {
						cause: 'unterminated-block-comment',
						start: offset,
						end: after,
					},
				};
			}

			offset = after;
		} else {
			return { offset, fault: null };
		}
	}

	return { offset, fault: null };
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
function skipBlockComment(
	source: string,
	from: number,
): { readonly offset: number; readonly closed: boolean } {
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

	return { offset, closed: depth === 0 };
}

/**
 * Take one step: a token, or a refusal, and how far the source was consumed.
 *
 * @remarks
 * A `|` is the one terminator that can appear where a token is expected and
 * cannot begin one, so it refuses ALONE, one character (human ruling
 * 2026-09-16) — unlike `#`, which runs to the next terminator. Refusing here
 * rather than inside the word-scanner is what keeps the scan resuming
 * afterwards: `a|b` is two symbol tokens with one failure between them.
 *
 * ONE FLAT DISPATCH, not a two-level one. It became flat when the word path
 * gained the ability to refuse: three of the six branches now return a step
 * that may carry a fault, so a nested "always exactly one clean token" helper
 * had nothing left to hold but the three single-character kinds.
 *
 * All four abbreviations leave by one branch, because the only thing that
 * varies between them is width, and `abbreviationEnd` owns that.
 */
function scanOneToken(source: string, start: number): ScanStep {
	const character = source[start];

	if (character === '|') {
		return refusal(start, start + 1, UNREADABLE);
	}

	if (character === '#') {
		return scanHashToken(source, start);
	}

	if (character === '"') {
		return scanStringToken(source, start);
	}

	if (OPEN_BRACKETS.has(character)) {
		return stepOf(draftAt('open', source, start, start + 1));
	}

	if (CLOSE_BRACKETS.has(character)) {
		return stepOf(draftAt('close', source, start, start + 1));
	}

	if (ABBREVIATION_PREFIXES.has(character)) {
		const end = abbreviationEnd(source, start);

		return stepOf(draftAt('abbreviation', source, start, end));
	}

	return scanWordToken(source, start);
}

/**
 * Refuse a call that did not hand over a string.
 *
 * @remarks
 * DELIBERATELY REDUNDANT with the entry point's identical check, and the
 * sketch says why: this stage is separately importable, so it must not be the
 * one file in the module that answers a malformed call with a `TypeError`
 * thrown from somewhere inside itself [read: DOCS.md § Structural constraints
 * — "a separately-importable seam guards its own input"]. The quoted wording
 * changed with the move: the old sentence said "each STAGE", which was right in
 * a two-stage module and is wrong in a seam that has one.
 *
 * A PRIMITIVE string, not a string-like object. `typeof new String('x')` is
 * `'object'`, so a boxed string is refused even though it would index and
 * measure correctly — matching every other `typeof` guard in this repository
 * rather than inventing a looser rule for one module.
 *
 * `typeof` rather than a nullish check, and the reason is an array: it has a
 * `length` and it indexes to single-character strings, so an array source
 * would run this whole stage to completion and return a plausible-looking
 * garbage result. Only a type check forecloses that.
 *
 * A `TypeError`, and that was settled by the repository rather than chosen
 * here: `unicorn/prefer-type-error` rejects a plain `Error` for a type check.
 * Which also resolves what the sketch's wording could be read two ways about
 * — it warns against answering a malformed call with a `TypeError` thrown
 * from somewhere INSIDE the stage, not against throwing a deliberate one at
 * the boundary. This is the deliberate one.
 *
 * The condition is unreachable under TypeScript, and that is the point — the
 * caller it defends against is untyped JavaScript, which this package is
 * consumed by.
 */
function guardSource(source: string): void {
	if (typeof source !== 'string') {
		throw new TypeError('scan: source must be a string');
	}
}

/** A step that produced a token and nothing else. */
function stepOf(draft: TokenDraft): ScanStep {
	return { end: draft.end, draft, faults: [] };
}

/** A step that produced no token, only a refusal covering what it consumed. */
function refusal(
	start: number,
	end: number,
	cause: SourceFailureCause,
): ScanStep {
	return { end, draft: null, faults: [{ cause, start, end }] };
}

/**
 * Read a `"`-delimited token.
 *
 * @remarks
 * The lexeme is the content WITHOUT its quotes and WITH its escapes resolved,
 * following the lexeme contract an atom's `l` carries — the one lexeme in the
 * module that is not verbatim source text, because escape processing is the
 * reader's own and it must decode to find the closing quote at all.
 *
 * That is why this walks character by character rather than searching for the
 * next `"`: a search cannot tell a terminator from an escaped quote, so
 * `"a\"b"` would end at the wrong place. An unrecognised escape is taken
 * literally and the walk continues to the real closing quote, which is what
 * keeps the rest of the string from leaking out to be lexed as code.
 *
 * WITH NO CLOSING QUOTE it yields one `unterminated-string` failure spanning
 * the opening quote to the end of the source, and NO token — the last of this
 * file's disclosed wrong branches, now retired.
 *
 * AN INVALID ESCAPE DOES NOT END THE TOKEN. It is recorded as a fault at its
 * own two characters and the walk continues to the real closing quote, so one
 * string can carry several, each its own failure pointing at itself rather
 * than at the token around it (human ruling 2026-09-16). Pointing at the whole
 * token would make one bad `\q` highlight an entire string.
 *
 * Escape faults found on the way to a string that never closes are KEPT
 * alongside the unterminated one (human ruling 2026-09-16), so `"a\qb` yields
 * two failures. The scanner found both in the same forward pass and both are
 * true, which is the same ground on which `(foo "bar)` yields an
 * `unterminated-string` AND an `unclosed-list` rather than swallowing one
 * inside the other. The unterminated fault is listed first because it starts
 * first, which keeps this step's failures in source order.
 */
/* eslint-disable functional/immutable-data -- local accumulator, never escapes until returned */
function scanStringToken(source: string, start: number): ScanStep {
	const decoded: string[] = [];
	const faults: Fault[] = [];
	let offset = start + 1;

	while (offset < source.length && source[offset] !== '"') {
		if (source[offset] === '\\' && offset + 1 < source.length) {
			const escaped = source[offset + 1];
			const known = DECODED_BY_ESCAPE.get(escaped);

			if (known === undefined) {
				faults.push({
					cause: 'invalid-escape',
					start: offset,
					end: offset + 2,
				});
			}

			decoded.push(known ?? escaped);
			offset += 2;
		} else {
			decoded.push(source[offset]);
			offset += 1;
		}
	}

	if (offset >= source.length) {
		return {
			end: source.length,
			draft: null,
			faults: [
				{ cause: 'unterminated-string', start, end: source.length },
				...faults,
			],
		};
	}

	return {
		end: offset + 1,
		draft: { kind: 'string', end: offset + 1, lexeme: decoded.join('') },
		faults,
	};
}
/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/**
 * Read a `#`-dispatched form: `#;` is a marker, `#t` and `#f` are booleans,
 * and everything else refuses.
 *
 * @remarks
 * `#` is the one character that dispatches on what follows it, and the three
 * forms it admits are a closed set. Anything else begins an
 * `unreadable-token` that RUNS TO THE NEXT TERMINATOR — unlike `|`, which
 * refuses alone — so `#x1F`, `#\a` and `#true` are each ONE refusal rather
 * than a bare `#` trailed by a stray symbol.
 *
 * Two boundaries the run rule decides, and both are pinned:
 *
 * - `#(` refuses the hash ALONE, because `(` is a terminator and the run stops
 *   before it. The list then scans normally and is discarded later by the
 *   all-or-nothing gate, so a caller sees one failure — but a test against
 *   this stage alone must expect the failure AND the `open` token.
 * - `#t` is a boolean only when the source ENDS or a terminator follows. That
 *   is what separates `#t` from `#true`: without the check, `#true` would read
 *   as a boolean trailed by the symbol `rue`, which is two wrong answers
 *   rather than one right refusal.
 */
function scanHashToken(source: string, start: number): ScanStep {
	const dispatch = source[start + 1];

	if (dispatch === ';') {
		return stepOf(draftAt('datum-comment', source, start, start + 2));
	}

	if ((dispatch === 't' || dispatch === 'f') && endsToken(source, start + 2)) {
		return stepOf(draftAt('boolean', source, start, start + 2));
	}

	return refusal(start, runEnd(source, start + 1), UNREADABLE);
}

/** Whether a token may end at `offset`: the source ran out, or a terminator sits there. */
function endsToken(source: string, offset: number): boolean {
	return (
		offset >= source.length ||
		WHITESPACE_CHARACTERS.has(source[offset]) ||
		TOKEN_TERMINATORS.has(source[offset])
	);
}

/** One past the last character of the run beginning at `from`. */
function runEnd(source: string, from: number): number {
	let end = from;

	while (end < source.length && !endsToken(source, end)) {
		end += 1;
	}

	return end;
}

/**
 * Read a token that runs until whitespace or a token terminator.
 *
 * @remarks
 * This can no longer be entered on a character that terminates a token: the
 * brackets, the quote and the semicolon are all intercepted upstream, and `|`
 * — the one terminator that can appear where a token is expected and cannot
 * begin one — is refused by `scanOneToken` before the dispatch reaches here.
 * So the zero-width return this function could once produce is unreachable.
 *
 * The drain loop's progress guard is kept anyway, as a live check on a
 * property no type enforces. What it defends against is measured rather than
 * imagined: an unguarded loop over a zero-width step does not hang and does
 * not time out — it pushes one entry per non-advancing iteration until the
 * worker exhausts its heap, and Vitest reports "Worker exited unexpectedly"
 * from a V8 GC stack after roughly fifteen seconds and several gigabytes,
 * naming neither the test nor this file, because a synchronous loop never
 * yields and a per-test timeout cannot fire. That is the failure mode any
 * future sub-scanner returning `end === start` would reproduce.
 */
function scanWordToken(source: string, start: number): ScanStep {
	const end = runEnd(source, start);
	const lexeme = source.slice(start, end);
	const kind = classifyWord(lexeme);

	if (kind === null) {
		return refusal(start, end, UNREADABLE);
	}

	return stepOf({ kind, end, lexeme });
}

/**
 * Decide what a word-shaped lexeme is.
 *
 * @remarks
 * A bare `.` is the dotted-pair marker, never a symbol. Everything else is
 * decided by trying the two anchored number patterns and falling through:
 * `+`, `-`, `...` and `->list` are symbols because they never start a number,
 * and `list2` is a symbol because a digit inside a lexeme is not a digit at
 * the front of one.
 *
 * The `null` return is the whole of the near-miss rule: a lexeme that STARTS
 * number-shaped must parse as a full real or it refuses. `1.2.3`, `1e` and
 * `1+` all match `NUMBER_START_PATTERN` and neither number pattern, so each
 * leaves here as `null` and `scanWordToken` turns it into one whole-run
 * `unreadable-token` refusal with no token — which is what
 * [read: README.md § Scope of the syntax] asks for.
 *
 * Returning `null` rather than the cause itself keeps this function's answer
 * to one question: what KIND is this word? A word that is no kind at all is
 * the caller's to refuse, because only the caller holds the span.
 */
function classifyWord(lexeme: string): TokenKind | null {
	if (lexeme === '.') {
		return 'dot';
	}

	if (INTEGER_PATTERN.test(lexeme)) {
		return 'integer';
	}

	if (DECIMAL_PATTERN.test(lexeme)) {
		return 'decimal';
	}

	if (NUMBER_START_PATTERN.test(lexeme)) {
		return null;
	}

	return 'symbol';
}

/**
 * How wide the abbreviation beginning at `start` is.
 *
 * @remarks
 * One character, except that a `,` takes a following `@` with it. The peek
 * asks for the character IMMEDIATELY after the comma, so `, @a` splices
 * nothing — the comma is its own unquote and `@a` an ordinary symbol.
 * Reading past atmosphere to find the `@` would make a token out of
 * characters that are not adjacent, which no other token here does.
 */
function abbreviationEnd(source: string, start: number): number {
	const spliced = source[start] === ',' && source[start + 1] === '@';

	return spliced ? start + 2 : start + 1;
}

/** One draft whose lexeme is exactly the source it covers. */
function draftAt(
	kind: TokenKind,
	source: string,
	start: number,
	end: number,
): TokenDraft {
	return { kind, end, lexeme: source.slice(start, end) };
}

/**
 * Walk the cursor forward to `toOffset`, counting the lines it crosses.
 *
 * @remarks
 * THE ONLY PLACE IN THIS MODULE THAT TURNS A CHARACTER INTO A LINE OR A
 * COLUMN. Every other site copies what this one measured, which is what
 * DOCS.md § Decisions' "Positions are measured once, here, while characters
 * are being read" makes load-bearing: no offset is ever converted to a position
 * elsewhere, and the structural stage never re-derives one.
 *
 * It is NOT a claim that each character is read once. A token's characters are
 * read twice — by the sub-scanner that finds its boundary, and again here — so
 * the scan is two linear passes rather than one. What makes it linear at all is
 * that the cursor only moves forward and this never restarts from offset 0,
 * which is precisely what the rejected count-newlines-from-zero design would
 * have done, at quadratic cost.
 *
 * Only `\n` ends a line. That single rule delivers both halves of README.md
 * § The material's line-ending contract with no special case: a `\r\n`
 * pair contains exactly one `\n`, so it ends one line rather than two, and a
 * lone `\r` contains none, so it ends no line at all. The two tempting wrong
 * moves — treating `\r` as its own terminator, or counting a pair twice — are
 * what that rule exists to forbid, and both are now pinned by tests.
 */
function advance(source: string, cursor: Cursor, toOffset: number): Cursor {
	const { offset: from } = cursor;
	let { line, lineStart } = cursor;

	for (let offset = from; offset < toOffset; offset += 1) {
		if (source[offset] === '\n') {
			line += 1;
			lineStart = offset + 1;
		}
	}

	return { offset: toOffset, line, lineStart };
}

/** A cursor's line, and its column counted from the line's first character. */
function positionAt(cursor: Cursor): SourcePosition {
	return { line: cursor.line, column: cursor.offset - cursor.lineStart };
}

/**
 * A half-open span over the source, both ends carrying their own position.
 *
 * @remarks
 * PURE COPYING. Every field here is read off a cursor that `advance` already
 * measured while walking the characters; nothing is computed from an offset,
 * which is what README.md § The material means by calling line and column a
 * restatement rather than a second identity.
 *
 * Each span gets its OWN position objects rather than sharing one instance:
 * `readonly` is compile-time only, so a shared value would be a single mutable
 * object aliased into every token this stage ever returns.
 */
function spanBetween(start: Cursor, end: Cursor): SourceSpan {
	return {
		start: start.offset,
		end: end.offset,
		startPosition: positionAt(start),
		endPosition: positionAt(end),
	};
}
