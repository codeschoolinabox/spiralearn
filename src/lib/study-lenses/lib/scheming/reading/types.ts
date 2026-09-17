/**
 * @file The public contract of the Scheme reader — text in, located datums out.
 *
 * This module owns the STRUCTURAL half of the contract and imports the LEXICAL
 * half from `../lib/lexing/types.js` — the seam it shares with `skimming/`.
 * Consumers still import these types and re-map them into their own vocabulary,
 * and the arrow still never points up; what changed on 2026-09-17 is that it now
 * also points DOWN, one tier, into machinery two members share.
 *
 * NOTHING HERE IS RE-EXPORTED. A consumer wanting a span or a failure imports
 * `../lib/lexing/types.js` by path, exactly as this module does: there are no
 * barrel files here, and a re-export would give the region two names for one
 * type — the cost the whole-union ruling was made to avoid.
 *
 * Reading produces STRUCTURE AND CLASSIFICATION, NOT VALUES. A datum is plain
 * nested data: a pair is a two-element array `[car, cdr]`, the empty list is
 * `null`, and an atom is a two-field record — what the scanner classified it as
 * and the text it was written with. Nothing here turns `'42'` into the number
 * 42; that is a numeric model, and a consumer brings its own.
 *
 * There is no per-node metadata, no location, and no `isData` / `isQuoted` /
 * `isSpecialForm` flag anywhere — `'(1 2 3)` reads as the two-element list
 * `(quote (1 2 3))` and the reader stops. An atom's `k` is a LEXICAL fact,
 * decided by the lexical stage and safe to publish; whether a list is code
 * or data is a SEMANTIC one, answered at evaluation time by an evaluator's own
 * special-form dispatch.
 *
 * Locations never sit ON a datum. They reach a caller through two projections
 * beside the datums ({@link SpansByPath}, {@link PathsByOffset}) and through
 * {@link SourceFailure}, so two structurally identical datums compare equal.
 *
 * Domain failure is a value; a throw is an infrastructure fault. Every
 * malformed-source condition returns a {@link ReadFailureReport}. What still
 * throws is a malformed CALL — and there is exactly one, because `read` takes
 * exactly one argument. No caller code runs inside this module at all.
 *
 * Vocabulary is pinned in README.md § Ubiquitous language; the refusal map in
 * README.md § Edge cases; identity, ownership and lifetime in data-model.md.
 */

import type { SourceFailure, SourceSpan } from '../lib/lexing/types.js';

// ─── The datum ────────────────────────────────────────────────────────────────

/**
 * Which of five the reader classified a lexeme as.
 *
 * @remarks
 * Five for Scheme's four kinds of atom: `integer` and `decimal` split number
 * LEXICALLY, on whether the lexeme carries a decimal point or an exponent. That
 * split is a classification the scanner already had to make in order to refuse
 * `1.2.3` and `1e`, and publishing it costs nothing a consumer would not
 * otherwise re-derive.
 *
 * Every member is string-identical to a {@link TokenKind} member, and building
 * copies one across — but the two are DECLARED SEPARATELY on purpose. `TokenKind`
 * has ten members and is internal to the seam; this one has five and crosses the
 * published boundary. Deriving one from the other would promote the seam's shape
 * into the contract, and a change to either would silently move the other.
 *
 * They cannot drift unnoticed. Building copies a token's kind onto the atom, so
 * a rename in either union is a compile error at the copy site — which is the
 * one place it matters. That holds only while the narrowing stays exhaustive
 * and cast-free; DOCS.md § Structural constraints makes that a requirement
 * rather than a hope, because a cast or a string-keyed table would silence it.
 */
type AtomKind = 'symbol' | 'integer' | 'decimal' | 'string' | 'boolean';

/**
 * One atom: what the reader classified it as, and the text it was written with.
 *
 * @remarks
 * Two fields and nothing else — no location (those live in {@link SpansByPath}),
 * no value, no metadata. `k` and `l` are spelled as initials because an atom is
 * the highest-multiplicity object in the graph and the only one written by hand
 * in every test literal, so both names are paid for once per element in wire
 * size and in assertion width; the full words are the README glossary's, under
 * **Atom kind** and **Lexeme** (human ruling 2026-09-17).
 *
 * `l` follows the lexeme contract: verbatim source text for a symbol, integer,
 * decimal or boolean; DECODED content for a string, because escape processing is
 * the reader's own and it must decode to find the closing quote at all. ONE
 * EXCEPTION: the symbol an abbreviation expands to has no source text, so its
 * `l` is the expansion name (`quote`, `quasiquote`, `unquote`,
 * `unquote-splicing`) while its span is the prefix's.
 *
 * A consumer that wants JS values builds them from `k` and `l` itself. Both are
 * needed: `k` says which model to apply, `l` survives it losslessly — `1` and
 * `1.0` are distinguishable here and are the same JS number the instant either
 * is converted.
 */
type Atom = {
	readonly k: AtomKind;
	readonly l: string;
};

/** The empty list, `()`. Not a pair and not an atom. */
type EmptyList = null;

/**
 * The two-slot cell every Scheme structure is built from: `[car, cdr]`.
 *
 * @remarks
 * A TWO-ELEMENT ARRAY, exactly two slots always. Slot 0 is the car and slot 1
 * the cdr; the tuple labels carry those names at the type level without
 * putting them in the runtime shape. `(1 2 . 3)` is `[1, [2, 3]]`.
 *
 * A proper list is a chain of pairs ending in {@link EmptyList}; an improper
 * list is a chain ending in anything else, which is why a PAIR — rather than
 * one flat array holding a list's elements — is the shape: `(1 2 . 3)` and
 * `("key" . 4)` are ordinary Scheme and have no flat form. The shape also
 * leaves no second way to write one datum: `(1 . (2 3))` IS `(1 2 3)` here
 * structurally, with no normalization rule to enforce it.
 *
 * WHY AN ARRAY RATHER THAN `{ car, cdr }` (human ruling 2026-09-16, re-priced
 * 2026-09-17). The model is unchanged — these are cons cells either way, and
 * every property the object spelling bought survives, including the
 * no-second-encoding one above. Two of its three purchases stand: a pair
 * crossing `postMessage` carries no repeated keys, and a {@link DatumPath} is a
 * literal access path into the structure rather than a domain address needing
 * translation. The third — cheapness on the page — is DIMINISHED, not spent:
 * held at one variable the array spine costs 192 characters against the key
 * spine's 288 under tagged atoms, where it was 72 against 168 under bare ones.
 * README.md § Testing posture carries what the absolute cost changed.
 *
 * An earlier ruling rejected "arrays for proper lists and a second shape for
 * improper ones" — a DIFFERENT proposal, which needed a normalization rule.
 * This one does not, because it does not flatten anything.
 */
type Pair = readonly [car: Datum, cdr: Datum];

/**
 * One thing read — the unit a consumer receives.
 *
 * @remarks
 * Three members and no more: an {@link Atom}, the {@link EmptyList}, or a
 * {@link Pair}. What distinguishes a variable reference from a string literal —
 * the difference between code and data, and the one thing no consumer can work
 * without — is the atom's `k`, carried on every atom uniformly rather than by a
 * box on the one member that needed telling apart (human ruling 2026-09-17).
 *
 * NARROWING THIS UNION NEEDS THE PUBLISHED GUARDS. `Array.isArray` does not
 * narrow a readonly tuple: its true branch is `Datum & any[]`, so `car` and
 * `cdr` arrive as `any` and a walk loses its types at the first step, and its
 * false branch is not narrowed at all. Use `isPair` and `isAtom` from
 * `./is-pair.js` and `./is-atom.js`, and test for the atom POSITIVELY rather than
 * as an `else` — a
 * third datum shape is contemplated (a Scheme vector has an obvious home here),
 * and an `else` would swallow it silently where a positive test fails at every
 * call site.
 */
type Datum = Atom | EmptyList | Pair;

/**
 * Every datum read from one source, in source order.
 *
 * @remarks
 * An array of datums, some of which are themselves arrays, because a
 * {@link Pair} is one. The outer array is the SEQUENCE and is not a pair; a
 * consumer walking a datum starts from an element of this, never from this.
 */
type DatumSequence = readonly Datum[];

// ─── Locating a datum ─────────────────────────────────────────────────────────

/**
 * A stable, dot-delimited address for one datum inside a result, rooted at
 * `$`: the sequence index, then one slot per step — `0` for a car, `1` for a
 * cdr. `$.0.1.0` is the second element of the first form.
 *
 * @remarks
 * The grammar is POSITIONAL, which is what keeps the numbers unambiguous: the
 * segment right after `$` is always a sequence index, and every segment after
 * that is always a pair slot. Nothing has to be decoded — since a
 * {@link Pair} is a two-element array, a path IS the access path. Split on
 * `.`, drop the `$`, index the sequence with the first segment and the datum
 * with the rest.
 * A bare `string` alias rather than a branded or template-literal type. The
 * reason is NOT `postMessage` — a brand is erased at runtime and would survive
 * a structured clone identically. It is that a brand buys compile-time
 * rejection of a literal typo and nothing at all against the case that actually
 * bites: a path persisted from an EARLIER read, which is a well-formed path
 * naming a different datum. A brand cannot check a digit against a structure, so
 * the conclusion is unchanged; the guard is `isPair` at each step, not a type,
 * and the lookup's `SourceSpan | undefined` result is where a miss is handled
 * (data-model.md § Lifetime).
 *
 * A STALE PATH MISSES LOUDLY, which it did not under the retired spelling
 * (human ruling 2026-09-17). An atom is a record, so a path descending into one
 * reads `undefined`; under a bare-string symbol it answered numeric indexing
 * with a character — a well-formed one-character symbol, and the wrong answer
 * dressed as a right one.
 *
 * A path names exactly one datum, AND ONE DATUM HAS EXACTLY ONE PATH. Every
 * atom is allocated fresh, so two occurrences of `foo` are two records that
 * compare equal and are not the same object. Nothing here makes `eq?` hold: a
 * consumer whose Scheme needs interned symbols or shared numerals interns `l`
 * itself, on ingest, using `k` to know what it is looking at.
 */
type DatumPath = string;

/**
 * Every datum's span, keyed by its path. Total over the result: written datums
 * and structural ones alike.
 *
 * @remarks
 * A WRITTEN datum has text of its own — an atom, a literal `()`, a list's head
 * pair, and both halves of an abbreviation. A STRUCTURAL datum does not:
 * `(1 2 3)` is three pairs and only the first is written, since `$.0.1`
 * stands for `(2 3)`, which appears nowhere. A structural pair spans what it
 * contains; a SYNTHESIZED terminating empty list is zero-width AT THE END OF
 * ITS SIBLING `car`, immediately after the last element (human ruling
 * 2026-09-16). Not at the closing delimiter, which would place it outside its
 * own parent whenever anything separates the last element from the close, and
 * which an abbreviation has none of. Not at the end of its PARENT'S span
 * either: the two coincide for every list of two or more elements, but a
 * one-element list's terminator has the written head pair for a parent, so
 * `(1)` would place it at 3 — past the close — instead of at 2. All three
 * clauses concern the terminator a CLOSE DELIMITER SYNTHESIZES; a literally
 * written `()` in tail position, as in `(1 . ())`, is a written datum, keeps
 * its own two characters, and enters the offset index like any other.
 *
 * A lookup yields `SourceSpan | undefined` because the key is a caller-suppliable
 * string and `noUncheckedIndexedAccess` is off in this repo's `tsconfig.json` —
 * the union is written by hand so the type cannot assert a hit it has not got.
 */
type SpansByPath = Readonly<Record<DatumPath, SourceSpan | undefined>>;

/**
 * Indexed by source character offset: the path of the deepest WRITTEN datum
 * whose span covers that offset, or `undefined` where none does.
 *
 * @remarks
 * Exactly one slot per source offset — the module's only shape whose size
 * tracks input length rather than content. **Dense**: every slot is present and
 * a hole is written as an explicit `undefined`, never left sparse, because
 * `map` and `forEach` skip the holes of a sparse array and a consumer's
 * render-every-offset loop would otherwise silently differ. HOLES ARE LEGAL AND EXPECTED here:
 * whitespace between forms and comment text belong to no datum, and a datum
 * sequence has no root datum to cover them the way an AST's Program node does.
 * The array's length comes from the source's, never from the last datum — a
 * source ending in whitespace or a comment ends in a hole.
 *
 * Structural datums are deliberately absent: index them too and deepest-wins
 * starts answering questions nobody asked — the closing paren of `(1 2 3)`
 * would resolve to `(3)` and the space between `2` and `3` to the suffix
 * `(2 3)`, where a human means the list both times.
 */
type PathsByOffset = readonly (DatumPath | undefined)[];

/*
 * THE FAILURE VOCABULARY IS NOT DECLARED HERE ANY MORE. `SourceFailureCause`
 * and `SourceFailure` live in `../lib/lexing/types.js`, because `skimming/`
 * reports eight of the nine causes and `reading/` reports all nine — a
 * vocabulary split two ways would be two vocabularies (human ruling 2026-09-17).
 * What is this module's is which FIVE of the nine it constructs:
 * `'unclosed-list'`, `'unexpected-close'`, `'delimiter-mismatch'`,
 * `'dangling-prefix'` and `'misplaced-dot'` — see README.md § Owns.
 */

// ─── The internal seam (lexing → building) ───────────────────────────────────

/*
 * `TokenKind`, `Token` and `ScanOutcome` live in `../lib/lexing/types.js`. The
 * seam they cross is a MODULE boundary rather than a file boundary, so reshaping
 * the token means rewriting three test suites rather than two, and one of them
 * belongs to a module this one does not own.
 */

/**
 * Everything building produces from one token sequence — including both
 * projections, which are built here because this is the only stage holding
 * paths and spans at the same time.
 *
 * @remarks
 * NOT a {@link ReadResult}: the datums here are provisional. Building continues
 * past a failure so more failures can be found, and settling discards every
 * datum and span it built whenever `failures` is non-empty.
 *
 * `failures` is in SOURCE ORDER — span start, then span end — not in the order
 * the fold happened to find them. Unwinding a frame stack reaches the innermost
 * unclosed open first, so `(((` would report 2, 1, 0 without this.
 */
type BuildOutcome = {
	readonly datums: DatumSequence;
	readonly byPath: SpansByPath;
	readonly byOffset: PathsByOffset;
	readonly failures: readonly SourceFailure[];
};

// ─── The result ───────────────────────────────────────────────────────────────

/**
 * A source read in full: its datums, and both directions of the span
 * projection. Reading is never partial, so this arm means every datum in the
 * source is present.
 */
type ReadSuccess = {
	readonly ok: true;
	readonly datums: DatumSequence;
	readonly byPath: SpansByPath;
	readonly byOffset: PathsByOffset;
};

/**
 * A source that could not be read: every independent problem the reader found,
 * in source order — by span start, then span end, then scanning's before
 * building's.
 *
 * @remarks
 * A NON-EMPTY tuple, so a refusal with no stated cause is a compile error.
 * NO DATUMS ACCOMPANY IT: the reader builds datums past a failure in order to
 * keep finding more, and discards every one at settling. An evaluator must
 * never be handed a partially-read program.
 */
type ReadFailureReport = {
	readonly ok: false;
	readonly failures: readonly [SourceFailure, ...SourceFailure[]];
};

/**
 * What `read` returns. Follows the package's `ok`-boolean convention — the
 * boolean is the discriminant, true exactly on the datums.
 */
type ReadResult = ReadSuccess | ReadFailureReport;

/**
 * Drain a whole source string into the datums it contains.
 *
 * @remarks
 * DIVERGES FROM SCHEME DELIBERATELY: Scheme's `read` takes ONE datum from a
 * port; this one takes EVERY datum from a string. It is not a port, holds no
 * position between calls, and has no end-of-file object.
 */
type Read = (source: string) => ReadResult;

// ─── Exports ──────────────────────────────────────────────────────────────────

export type {
	AtomKind,
	Atom,
	EmptyList,
	Pair,
	Datum,
	DatumSequence,
	DatumPath,
	SpansByPath,
	PathsByOffset,
	BuildOutcome,
	ReadSuccess,
	ReadFailureReport,
	ReadResult,
	Read,
};
