/**
 * @file The lexical contract two members of `scheming/` share — characters in,
 * tokens with their spans out, alongside the lexical failures found on the way.
 *
 * This module OWNS this contract and imports nothing. Members import DOWN into
 * it; nothing here imports a member, and nothing here knows a member exists.
 * `reading/` folds these tokens into datums and `skimming/` folds them into a
 * flat n-ary array or into cons cells. NO DECLARATION BELOW refers to any of
 * them, and no shape here is
 * bent toward one — the two are named in this header and in `@remarks` only, to
 * say what the seam is between.
 *
 * THIS MODULE IS NOT A MEMBER of the region, and the region's admission rule
 * says why: lexing owns no Scheme stage and projects none. It is a SEAM INSIDE
 * `read` — the half that knows characters — and what a module produces that no
 * consumer receives on its own is an intermediate, not a projection.
 *
 * THE FAILURE VOCABULARY IS WHOLE AT NINE, and only four of the nine are ever
 * constructed here (human ruling 2026-09-17, reversing a 4/5 split ruled earlier
 * the same day). The split reasoned from what `scan` EMITS — a producer fact —
 * while a union's job is to be what a consumer REPORTS. `skimming/` reports
 * eight of the nine through `skim` and all nine through `skim-cons`, and
 * `reading/` owes all nine, so splitting would force anyone holding both to
 * merge two failure types to report one list, and the region would carry two
 * names for `unclosed-list`. The ruling has since been vindicated: the cause it
 * kept for a consumer that did not construct it, `misplaced-dot`, is now
 * constructed by `skim-cons` (2026-09-18).
 *
 * NOTHING HERE IS FROZEN, and that is a published obligation rather than an
 * omission. Every span and every failure `scan` returns is owned and frozen by
 * the caller that made that call. Correspondingly, nothing here may pool a span
 * or a position, or adjust either after measuring it.
 *
 * Vocabulary is pinned in README.md § The material — ubiquitous language; the
 * identifier for each term in README.md § The exported names; the refusal map in
 * README.md § The refusal map. There is no data twin and no machine twin
 * (`twin-doc: none`) — DOCS.md § Decisions carries the one ownership rule a data
 * model would have recorded.
 */

// ─── Source locations ─────────────────────────────────────────────────────────

/**
 * A place in the source. `line` is 1-based and `column` is 0-based, matching
 * acorn's `locations: true` output and the convention the tier already uses
 * (`loop-guard`, `engine`). A restatement of an offset, carried so a consumer
 * can render without re-scanning — never a second identity.
 *
 * @remarks
 * Positions are measured ONCE, here, while characters are being read. Nothing
 * downstream converts an offset into a line and column, and needing to would
 * mean this seam had been crossed.
 */
type SourcePosition = {
	readonly line: number;
	readonly column: number;
};

/**
 * A half-open range of source, `[start, end)` in character offsets.
 *
 * @remarks
 * Offsets count UTF-16 CODE UNITS, which is what JavaScript's own `length`
 * counts, so a character outside the Basic Multilingual Plane occupies two.
 *
 * Both ends carry a position, so a region spanning several lines can be
 * underlined to its close — most of what this seam reports covers a stretch
 * rather than a character. `startPosition` restates `start` and `endPosition`
 * restates `end`; a span whose positions restate different offsets, or whose
 * `end` precedes its `start`, is a representable illegal state this seam
 * forecloses.
 *
 * The name keeps its `Source` prefix under the rename rule README.md § The
 * exported names states: a type is named for what it is ABOUT, and this one is
 * about the text it points into rather than about a stage.
 */
type SourceSpan = {
	readonly start: number;
	readonly end: number;
	readonly startPosition: SourcePosition;
	readonly endPosition: SourcePosition;
};

// ─── Failure ──────────────────────────────────────────────────────────────────

/**
 * Why a source could not be read — this tier's closed refusal vocabulary,
 * shared by every member.
 *
 * @remarks
 * FOUR ARE CONSTRUCTED HERE: `'unterminated-string'`, `'invalid-escape'`,
 * `'unterminated-block-comment'` and `'unreadable-token'`. The other five are
 * STRUCTURAL and a consumer's own fold constructs them — this tier owns the
 * vocabulary, not every act of using it.
 *
 * - `'unclosed-list'` — an open delimiter was still on a consumer's frame stack
 *   when the tokens ran out. Reported ONCE PER OPEN FRAME, so a six-deep form
 *   missing its last close yields six, every one pointing at a syntactically
 *   correct open. The count is what the machine knows, not a guess at which one
 *   you meant. Spans that open delimiter ALONE (human ruling 2026-09-16),
 *   because no consumer converts an offset into a position — that happens once,
 *   here — so no fold has a position for the end of the source unless a token
 *   gave it one.
 * - `'unexpected-close'` — a close delimiter with no open frame. Recorded and
 *   discarded; `)))` yields three.
 * - `'delimiter-mismatch'` — a close of the wrong kind, `(a]` or `[a)`. The
 *   mismatched close CONSUMES the frame, so one typo yields one failure rather
 *   than a mismatch plus an unclosed list. `delimiter` here is the BRACKET
 *   sense, never the token sense.
 * - `'unterminated-string'` — an opening `"` with no closing `"` before the end
 *   of the source. Spans the whole unclosed run.
 * - `'invalid-escape'` — a backslash sequence outside `\a \b \t \n \r \" \\`.
 *   The escape is taken literally and the scan continues to the closing quote,
 *   so the rest of the string never leaks out to be lexed as code. SPANS THE
 *   TWO CHARACTERS OF THE ESCAPE, not the token around it, and one string
 *   holding several bad escapes yields one failure each (human ruling
 *   2026-09-16) — the only cause recorded inside a token that still completes,
 *   and the only one whose span is narrower than the thing that produced it.
 * - `'unterminated-block-comment'` — a `#|` with no matching `|#`, counting
 *   nesting, before the end of the source.
 * - `'dangling-prefix'` — one of the FIVE prefix forms with no datum after it
 *   — or only a dot where its datum should be (`(a ' . b)`): the four
 *   abbreviations `'`, `` ` ``, `,`, `,@`, or the datum comment `#;`. Five
 *   prefixes and four abbreviations are different counts of different things.
 *   Named for the condition rather than for quote, so a dangling `,@` is not
 *   reported as a dangling quote and a dangling `#;` is reported at all.
 * - `'misplaced-dot'` — a `.` where a dotted tail cannot go: `(a . )`, `(. a)`,
 *   more than one sexp after the dot (`(a . b c)`), a second dot in one list
 *   (reported at the second), a dot at top level, or a dot reached while a
 *   prefix at its own level still waits for its datum (`(a ' . b)` — not
 *   `'(a . b)`, whose quote waits outside the list). THE DEFINITION GOVERNS,
 *   NOT THE LIST — `skimming/skim-cons.ts` refuses the third although an
 *   earlier spelling here omitted it.
 *   Constructible by any consumer whose structure HAS a tail slot: not by a flat
 *   n-ary array, which has no position a `.` cannot occupy, but by `reading/`'s
 *   datums and by `skimming/`'s cons surface, both of which construct it. It
 *   stayed in the union while no consumer built it at all, on the ground that a
 *   cause is a fact about source text rather than about who reports it — and
 *   that ruling is now vindicated rather than merely held (2026-09-18).
 * - `'unreadable-token'` — a character sequence this seam cannot classify.
 *   Covers the out-of-scope `#` forms (`#(`, `#\a`, `#x1F`, `#true`) and
 *   number-shaped non-numbers (`1.2.3`, `1e`, `1+`), and each bar of a
 *   bar-notation symbol (`|foo bar|` → two failures, since `|` terminates a
 *   token and neither bar can begin a readable one). `#(` is a bare `#` here,
 *   because `(` terminates it — the list that follows lexes normally.
 *
 * NINE MEMBERS, and the membership test is that a cause is A FACT ABOUT SCHEME
 * SOURCE TEXT — not the count, which is what looks wrong until it is explained.
 * No member describes something a caller did, because no caller code runs here
 * (human ruling 2026-09-17, deleting `'enlivening-failed'` with the seam that
 * produced it). The identifier says the test out loud, which is why it keeps a
 * `Source` prefix where `Read` would have named a stage this seam is not.
 */
type SourceFailureCause =
	| 'unclosed-list'
	| 'unexpected-close'
	| 'delimiter-mismatch'
	| 'unterminated-string'
	| 'invalid-escape'
	| 'unterminated-block-comment'
	| 'dangling-prefix'
	| 'misplaced-dot'
	| 'unreadable-token';

/**
 * One typed refusal: what is wrong, and where. A value, never a thrown
 * exception. Carries no id and no ordinal — two failures with the same cause at
 * the same span would be the same failure, and this seam never produces one
 * twice.
 */
type SourceFailure = {
	readonly cause: SourceFailureCause;
	readonly span: SourceSpan;
};

// ─── The token ────────────────────────────────────────────────────────────────

/**
 * What kind of lexical unit a {@link Token} is.
 *
 * @remarks
 * CLOSED, and deliberately holds no shape for a fault: a token-abandoning
 * lexical fault records a {@link SourceFailure} and emits no token at all, so
 * there is nothing for an eleventh member to represent.
 *
 * `'open'` and `'close'` carry which bracket in their lexeme, which is what lets
 * a consumer tell a mismatch from an ordinary close. `'abbreviation'` carries
 * which prefix — `'`, `` ` ``, `,` or `,@`. `'datum-comment'` is the `#;`
 * marker: where the datum it discards ends is a structural question this seam
 * cannot answer, so it passes the marker on. That is a consequence of this
 * seam's own ignorance, not an accommodation of one consumer — both receive the
 * marker and each answers the question its own way.
 *
 * A consumer's own vocabulary may be a SUBSET of these ten; nothing here knows
 * or cares which subset.
 */
type TokenKind =
	| 'open'
	| 'close'
	| 'symbol'
	| 'integer'
	| 'decimal'
	| 'string'
	| 'boolean'
	| 'dot'
	| 'abbreviation'
	| 'datum-comment';

/**
 * One lexical unit: a kind, the span measured for it, and its lexeme.
 *
 * @remarks
 * PUBLISHED, and the price is named: the shape crosses a module boundary into
 * two consumers, so reshaping it means rewriting THREE test suites — this
 * module's, `reading/`'s and `skimming/`'s — and one of those belongs to a
 * module this one does not own. No token RECORD appears in any consumer's
 * result, but the type is a governed contract rather than a free implementation
 * detail.
 *
 * `lexeme` is the token's source text with only the delimiters and escapes this
 * seam itself owns already resolved: VERBATIM for a symbol, integer, decimal or
 * boolean; DECODED content for a string, because escape processing is this
 * seam's own work — it must decode to find the closing quote at all; the
 * delimiter or prefix character for the structural kinds. That asymmetry is the
 * definition, not an exception to it.
 *
 * A consumer wanting verbatim source text slices the source by span instead, and
 * one of the two does exactly that for every leaf. A field one consumer ignores
 * is not an accommodation of the other.
 */
type Token = {
	readonly kind: TokenKind;
	readonly span: SourceSpan;
	readonly lexeme: string;
};

/**
 * Everything `scan` produces from one source. Both lists are complete: the scan
 * always reaches the end of the source, so a failure never truncates the token
 * sequence.
 *
 * @remarks
 * `failures` is typed to the WHOLE NINE rather than narrowed to the four `scan`
 * constructs. Narrowing would need an eighth exported name in a module whose
 * entire argument is that one vocabulary beats two, and both consumers would
 * widen it straight back the moment they merge their own structural failures in.
 * The producer's range is stated in prose instead — README.md § Nine causes:
 * `scan` constructs exactly four.
 */
type ScanOutcome = {
	readonly tokens: readonly Token[];
	readonly failures: readonly SourceFailure[];
};

// ─── Exports ──────────────────────────────────────────────────────────────────

export type {
	SourcePosition,
	SourceSpan,
	SourceFailureCause,
	SourceFailure,
	TokenKind,
	Token,
	ScanOutcome,
};
