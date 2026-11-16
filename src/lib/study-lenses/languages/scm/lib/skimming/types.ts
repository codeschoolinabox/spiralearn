// cspell:ignore skimming scheming sexp sexps datums

/**
 * @file The public contract of the Scheme skimmer — text in, two shapes out.
 *
 * This module OWNS this contract. It imports only the LEXICAL tier
 * (`../lib/lexing/`), which it shares with `../reading/`; it imports nothing
 * from `reading/` itself and nothing from the package built on this region.
 *
 * Skimming produces SHAPE, NOT CLASSIFICATION AND NOT VALUES. A lexeme is the
 * text it was written with, sliced from the source verbatim. Nothing here turns
 * `'42'` into the number 42, and nothing here knows that `define` is special.
 *
 * TWO SHAPES, ONE POSTURE. `./skim.ts` publishes ELEMENT ARRAYS — `(1 2 3)` is
 * `['1','2','3']`, one array, which is what draws a TREE. `./skim-cons.ts`
 * publishes CONS CELLS — `(1 2 3)` is `['1',['2',['3',null]]]`, three pairs,
 * which is what Scheme's own data model says a list IS and what draws a
 * BOX-AND-POINTER diagram. Neither is the better answer; they are two pictures
 * of one source and a consumer picks the one its drawing needs.
 *
 * WHY BOTH LIVE HERE AND NOT IN `reading/`. The posture is what this module is,
 * and the posture was never the element array: READING QUICKLY — verbatim
 * slices, nothing classified, LENIENT where the reader is all-or-nothing, and no
 * reverse offset index. `reading/` answers a different question and sells its
 * cons cells with a `{ k, l }` atom, a decoded string literal and a settle that
 * discards every datum on any failure. A consumer drawing a program as a learner
 * types it wants the posture, whichever shape it draws.
 *
 * Every published value is JSON, and the WIRE FORM is what that means:
 * `JSON.stringify(JSON.parse(JSON.stringify(result)))` is identical to
 * `JSON.stringify(result)` — no classes, no cycles, no `undefined` in the tree,
 * no `NaN`. That is the whole point of the module: a visualization serializes
 * the shape into a page, a worker, or a file without a codec. Object identity
 * across that round trip is NOT claimed — {@link SpansByPath} has a null
 * prototype and `JSON.parse` restores `Object.prototype` on it.
 *
 * Locations never sit ON a sexp. They reach a caller through {@link SpansByPath}
 * beside the tree, so two structurally identical sexps compare equal and a
 * consumer that wants only the picture can ignore the index entirely.
 *
 * Domain failure is a value; a throw is an infrastructure fault. Skimming is
 * LENIENT where reading is all-or-nothing: a malformed source yields the tree
 * built so far AND every failure found. A consumer drawing a program as it is
 * typed must not lose the picture on the keystroke that opens a parenthesis.
 */

import type { SourceFailure, SourceSpan } from '../lib/lexing/types.js';

// ─── The sexp (element shape) ─────────────────────────────────────────────────

/**
 * One lexeme, as the source spells it — `source.slice(span.start, span.end)`.
 *
 * @remarks
 * VERBATIM, delimiters and escape characters included: the symbol `hello` is
 * `'hello'` and the string literal `"hello"` is `'"hello"'`, so the two cannot
 * collide. `"a\nb"` is the six characters `"a\nb"` — a backslash and an `n`,
 * NOT a newline.
 *
 * This is why skimming slices the source and never reads `Token.lexeme`, which
 * for a string token is the DECODED text with its quotes already stripped. A
 * consumer that wants the decoded value applies a codec of its own choosing;
 * one that wants to draw the program wants the characters that were typed.
 */
type Leaf = string;

/**
 * One bracketed form's elements, in written order — an array where the source
 * had a parenthesis.
 *
 * @remarks
 * `[1 2]` and `(1 2)` produce the same branch. Which delimiter was written is
 * not recorded, matching `reading/`, where the two are one datum.
 */
type Branch = readonly Sexp[];

/**
 * A skimmed s-expression: a lexeme, or a bracketed sequence of them.
 *
 * @remarks
 * NOT a {@link https://en.wikipedia.org/wiki/Abstract_syntax_tree | syntax
 * tree}. There is no node type, no per-sexp metadata, no location, and no flag
 * about how a sexp will be used. A branch is an array and a leaf is a string;
 * there is nothing else.
 *
 * Narrowing is `typeof sexp === 'string'` — the leaf case tested positively,
 * because `Array.isArray` does not narrow a `readonly` array type and because a
 * third shape would break a `!Array.isArray` guard silently.
 */
type Sexp = Leaf | Branch;

/**
 * Everything one source contains, in written order — always an ARRAY OF FORMS.
 *
 * @remarks
 * `(1 2 3)` skims to `[['1', '2', '3']]` and `1 2 3` to `['1', '2', '3']`. The
 * outer array is the source, never a form in it, so one form and three forms
 * are never the same value.
 */
type SexpSequence = readonly Sexp[];

// ─── Locating a sexp (element shape) ──────────────────────────────────────────

/**
 * A stable, dot-delimited address for one sexp inside a result, rooted at `$`:
 * the sequence index, then one index per step into a branch. `$.0.1.2` is the
 * third element of the second element of the first form.
 *
 * @remarks
 * A BARE STRING, AND {@link ConsPath}'S BRAND IS THEREFORE ONE-DIRECTIONAL.
 * That asymmetry is real, is measured, and is stated here rather than implied
 * away. A brand makes a plain string unusable where the branded type is wanted,
 * not the reverse — so `consSpans[sexpPath]` is a compile error and
 * `sexpSpans[consPath]` compiles CLEAN [measured: a two-line probe against this
 * file under this repo's `tsc`, 2026-09-18 — one `TS7053`, one silent pass].
 * The consumer this matters for draws BOTH pictures of one source, so the
 * unprotected direction is not the unlikely one.
 *
 * BRANDING THIS TYPE TOO would close the direction, at one line and the same
 * runtime cost of none — but it is a BREAKING change to the element surface: a
 * consumer indexing `spans['$.0']` with a literal stops compiling, and
 * `tests/skim.test.ts` takes 17 `TS7053` errors [measured 2026-09-18: the brand
 * applied and `tsc` run], in the one file whose being untouched is what proves
 * the working surface did not move. It is a change of its own, with the element
 * surface's consumers in scope.
 *
 * NOT INTERCHANGEABLE with `reading/`'s `DatumPath`, which shares this syntax
 * and means something else — there a step is `0` for a car and `1` for a cdr,
 * so `$.0.1.0` walks a cons chain rather than an element list. A path from one
 * module is meaningless in the other, and neither can detect being handed the
 * other's. Do not pass them between the two.
 */
type SexpPath = string;

/**
 * Where each sexp's text is, keyed by its path.
 *
 * @remarks
 * EVERY sexp in the tree has an entry, leaves included: a branch spans its open
 * delimiter through its close, and a leaf spans its own characters. A branch
 * left unclosed at the end of the source spans its open delimiter through the
 * end of the last sexp it holds, or its open delimiter alone when it holds
 * nothing.
 *
 * The `| undefined` is hand-written because `noUncheckedIndexedAccess` is off
 * in this repo, and it is honest only because the index is built on a NULL
 * PROTOTYPE. A plain object literal inherits `toString`, `constructor` and
 * `__proto__`, so a consumer walking a path string it did not mint would
 * receive a function typed as {@link SourceSpan} and crash one frame later on
 * `.start`. `Object.create(null)` is what makes an unknown path a miss rather
 * than an inherited member; DOCS.md carries it as a structural constraint.
 *
 * Shares a NAME with `reading/`'s `SpansByPath` and not a key type. A module
 * importing both must alias one.
 */
type SpansByPath = Readonly<Record<SexpPath, SourceSpan | undefined>>;

// ─── The result (element shape) ───────────────────────────────────────────────

/**
 * Everything skimming produces from one source.
 *
 * @remarks
 * LENIENT, unlike `reading/`: `tree` is ALWAYS present and `failures` may be
 * non-empty at the same time. A source that stops mid-form yields the forms it
 * did contain plus one `unclosed-list` per frame left open, beside whatever its
 * completion refuses, so a consumer drawing a half-typed program draws what is
 * there.
 *
 * Frozen to the bottom. The tree is frozen branch-by-branch as each one closes,
 * never by recursing over the finished shape, because its depth is the source's
 * nesting depth and a recursive freeze would put a call-stack ceiling on how
 * deeply a program may nest.
 */
type SkimResult = {
	/** Exactly `failures.length === 0`. Stated so a caller need not count. */
	readonly ok: boolean;
	readonly tree: SexpSequence;
	readonly spans: SpansByPath;
	/**
	 * Every independent problem found, in source order by span start — no two
	 * share one, and the README's § Edge cases (the refusal map) says why and
	 * which test measures it; lexing's are merged ahead of skimming's own.
	 * Skimming attempts no repair: it never inserts a missing delimiter, never
	 * guesses an intended one, and never re-skims under a different assumption.
	 *
	 * EIGHT of the lexical tier's nine causes can appear. `'misplaced-dot'`
	 * cannot: a branch is an element list, so there is no position a `.` cannot
	 * occupy, and it skims to an ordinary leaf like any other lexeme.
	 */
	readonly failures: readonly SourceFailure[];
};

/**
 * Skim a whole source string into the shape it draws as.
 *
 * @remarks
 * It takes ONE argument. There is nothing to configure and no code to inject,
 * so the only throw is a source that is not a string.
 */
type Skim = (source: string) => SkimResult;

// ─── The cons projection ──────────────────────────────────────────────────────

/*
 * A SECOND SHAPE UNDER THE SAME POSTURE, published by `./skim-cons.ts`.
 *
 * Skimming is READING QUICKLY — verbatim slices, nothing classified, lenient,
 * no reverse index — and THAT POSTURE, not the element array, is what separates
 * this module from `../reading/`. A consumer drawing a box-and-pointer diagram
 * as a learner types wants cons cells AND wants the posture, and had nowhere to
 * go: `reading/` sells the cells with a `{ k, l }` atom, a decoded string
 * literal and an all-or-nothing settle attached.
 *
 * SHARED WITH THE ELEMENT SHAPE, completely: a leaf is
 * `source.slice(span.start, span.end)`; `Token.lexeme` is never read; nothing is
 * classified; the tree is always present beside its failures; every published
 * value is JSON; the whole result is frozen to the bottom; and an abbreviation
 * keeps the character that was typed, so `'x` is `["'", ["x", null]]` and never
 * `(quote x)`.
 *
 * THREE THINGS DIFFER, each documented on the type it affects: a form is a chain
 * of pairs rather than an element array; `.` is consumed syntax rather than an
 * ordinary leaf, which makes `'misplaced-dot'` constructible here and nowhere
 * else in this module; and a path steps by cons slot rather than by element
 * index.
 */

/**
 * One lexeme, as the source spells it. The same contract as {@link Leaf},
 * verbatim and undecoded, under its own name.
 *
 * @remarks
 * Named separately rather than aliased so {@link ConsSexp} reads in one
 * vocabulary. Nothing distinguishes the two at runtime and nothing should: a
 * leaf is a leaf, and the shape around it is what changed.
 */
type ConsLeaf = string;

/**
 * The empty list, `()`. Not a pair and not a leaf.
 *
 * @remarks
 * Where the element shape writes `[]`, this writes `null` — Scheme's own answer,
 * and what a box-and-pointer diagram draws as the slash through a final cdr.
 *
 * It arrives TWO WAYS with one meaning: literally written, and SYNTHESIZED by a
 * proper list's close delimiter. The two are the same value and differ only in
 * where they are located — see {@link ConsSpansByPath}, rules 1 and 3.
 */
type ConsEmpty = null;

/**
 * The two-slot cell every Scheme structure is built from: `[car, cdr]`.
 *
 * @remarks
 * A TWO-ELEMENT ARRAY, exactly two slots always — the same runtime shape as
 * `../reading/`'s `Pair`, holding lexemes where that one holds atoms. Slot 0 is
 * the car and slot 1 the cdr; the tuple labels carry those names at the type
 * level without putting them in the runtime shape.
 *
 * A PROPER list is a chain ending in {@link ConsEmpty}; an IMPROPER list is a
 * chain ending in a {@link ConsLeaf}. `(1 2 3)` is `['1',['2',['3',null]]]` and
 * `(1 2 . 3)` is `['1',['2','3']]` — near-identical text, radically different
 * structure. Being able to ask which one a source wrote is the whole reason this
 * shape exists beside the flat one, and the flat one cannot express it.
 *
 * THERE IS NO SECOND WAY TO WRITE ONE SOURCE. `(1 . (2 3))` and `(1 2 3)` build
 * the same value, with no normalization rule to enforce it, because nothing here
 * flattens anything.
 */
type ConsPair = readonly [car: ConsSexp, cdr: ConsSexp];

/**
 * One skimmed s-expression in cons form: a lexeme, the empty list, or a pair.
 *
 * @remarks
 * NARROWING IS THREE POSITIVE TESTS AND NEEDS NO GUARD FUNCTION.
 * `typeof sexp === 'string'` is the leaf, `sexp === null` is the empty list, and
 * what remains is the pair.
 *
 * `Array.isArray` IS NEVER NEEDED HERE AND MUST NOT BE USED: it does not narrow
 * a readonly tuple, so its true branch hands back `any` and a walk loses its
 * types at the first step.
 *
 * This is SIMPLER than `../reading/`, which publishes `isPair` and `isAtom`
 * precisely because its atom is a record and cannot be told from a pair by
 * `typeof`. Nothing of that kind belongs here; do not add guards by analogy.
 *
 * Test the leaf and the empty list POSITIVELY rather than as an `else`. A fourth
 * shape is contemplatable — a Scheme vector has an obvious home here — and an
 * `else` would swallow it silently where a positive test fails at every call
 * site.
 */
type ConsSexp = ConsLeaf | ConsEmpty | ConsPair;

/**
 * Everything one source contains, in written order — always a JS ARRAY of forms,
 * NEVER a cons list.
 *
 * @remarks
 * The outer array is the SOURCE, not a form in it. `(1 2 3)` skims to
 * `[['1',['2',['3',null]]]]` and `1 2 3` to `['1','2','3']`. Making the sequence
 * itself a cons chain would collapse those two into one value — the same rule
 * {@link SexpSequence} states for the element shape and `../reading/`'s
 * `DatumSequence` for datums. A consumer walking a form starts from an element
 * of this, never from this.
 */
type ConsSequence = readonly ConsSexp[];

/**
 * @internal The brand that makes {@link ConsPath} incompatible with a bare
 * string. DECLARED AND NEVER DEFINED: it exists in the type system only and is
 * erased before anything runs.
 */
declare const consPathBrand: unique symbol;

/**
 * A stable, dot-delimited address for one sexp inside a cons result, rooted at
 * `$`: the sequence index, then one slot per step — `0` for a car, `1` for a
 * cdr. `$.0.1.0` is the second element of the first form.
 *
 * @remarks
 * The grammar is POSITIONAL, which is what keeps the numbers unambiguous: the
 * segment right after `$` is a sequence index and every segment after it is a
 * pair slot. Since a {@link ConsPair} is a two-element array, a path IS the
 * access path — split on `.`, drop the `$`, index the sequence with the first
 * segment and the sexp with the rest.
 *
 * BRANDED, unlike {@link SexpPath} and unlike `../reading/`'s `DatumPath`, both
 * of which are bare strings. The brand is erased at runtime: `typeof path` is
 * `'string'`, and a path survives `JSON` and `structuredClone` round trips
 * identically.
 *
 * WHY, when `../reading/types.ts` considered branding and declined it. THAT
 * DECISION WAS ABOUT A DIFFERENT CASE and remains correct: a STALE path — well
 * formed, persisted from an earlier read, naming a different datum — cannot be
 * caught by a brand, because no brand checks a digit against a structure.
 *
 * THE CASE HERE IS THE OTHER ONE. {@link SexpPath} and this type share a syntax
 * and mean different things: `$.0.1` is the SECOND ELEMENT of the first form
 * under one grammar and the TAIL of the first form under the other. Both are
 * well formed, both resolve, and both yield a span — so a view handed the wrong
 * grammar underlines the wrong characters and NOTHING ANYWHERE REPORTS A FAULT.
 * That is a compile-time question, a brand answers it, and the consumer this
 * shape was built for named it as its second requirement.
 *
 * The cost is one cast wherever a path is minted or recovered from
 * `Object.keys`, which returns `string[]`. It is confined to this module and to
 * tests.
 */
type ConsPath = string & { readonly [consPathBrand]: 'cons' };

/**
 * Where each sexp's text is, keyed by its cons path. TOTAL OVER THE TREE.
 *
 * @remarks
 * EVERY node has an entry: leaves, the empty list, written head pairs, and the
 * STRUCTURAL pairs and SYNTHESIZED terminators that appear nowhere in the source.
 *
 * Three rules, adopted VERBATIM from `../reading/types.ts` § SpansByPath, which
 * states them; `reading/` builds them too, and its `byPath` must agree with
 * this module's `spans`:
 *
 * 1. A WRITTEN node spans its own text — a leaf, a literal `()`, a list's head
 *    pair from its open delimiter through its close, and both halves of an
 *    abbreviation.
 * 2. A STRUCTURAL pair spans WHAT IT CONTAINS. `(1 2 3)` is three pairs and only
 *    the first is written; `$.0.1` stands for `(2 3)`, which appears nowhere, so
 *    it spans from `2`'s first character through `3`'s last.
 * 3. A SYNTHESIZED terminator is ZERO-WIDTH AT THE END OF ITS SIBLING `car`,
 *    immediately after the last element. NOT at the closing delimiter, which
 *    would place it outside its own parent whenever anything separates the last
 *    element from the close — and which an abbreviation has none of. NOT at the
 *    end of its PARENT'S span either: the two coincide for every list of two or
 *    more elements, but a one-element list's terminator has the written head
 *    pair for a parent, so `(1)` would place it at 3, past the close, instead of
 *    at 2.
 *
 * Rule 3 concerns ONLY the terminator a close delimiter synthesizes. A literally
 * written `()` in tail position, as in `(1 . ())`, is a written node under rule
 * 1 and keeps its own two characters.
 *
 * A LIST LEFT UNCLOSED at the end of the source has no close to end it, so the
 * node it folds to — its head pair, or the empty list when it holds nothing —
 * spans its open delimiter through the end of the last sexp it holds, or its
 * open delimiter alone — `(a bc` is `[0, 5)`, `(a #;bc` is `[0, 2)` and `(` is
 * `[0, 1)`. Its structural pairs and its terminator follow rules 2 and 3
 * unchanged, since neither reads the close.
 * `reading/` builds no unclosed list, so this rule is this module's alone.
 *
 * THE DOT HAS NO ENTRY AT ALL — it is consumed syntax here rather than a node.
 * See {@link SkimConsResult}.
 *
 * The `| undefined` is hand-written because `noUncheckedIndexedAccess` is off in
 * this repo, and it is honest only because the index is built on a NULL
 * PROTOTYPE, exactly as {@link SpansByPath} is and for exactly the same reason.
 */
type ConsSpansByPath = Readonly<Record<ConsPath, SourceSpan | undefined>>;

/**
 * Everything the cons surface produces from one source.
 *
 * @remarks
 * LENIENT, exactly as {@link SkimResult} is: `tree` is ALWAYS present and
 * `failures` may be non-empty at the same time.
 *
 * Frozen to the bottom. Each cell is frozen AS IT IS MADE, right to left at
 * frame close, never by recursing over the finished tree.
 *
 * ITS DEPTH IS THE LONGEST LIST'S, NOT THE SOURCE'S NESTING — the one place this
 * shape costs more than the element one. `(1 2 3)` is one level deep flat and
 * three levels deep as pairs, so a four-hundred-element quoted table is four
 * hundred pairs deep. The fold and the freeze here are iterative and do not
 * care, but `JSON.stringify` RECURSES: the wire-form guarantee this module makes
 * holds for every realistic program and meets a depth ceiling on this surface
 * sooner than on the other. `../reading/` carries the same property
 * undocumented; it is stated here rather than inherited in silence.
 *
 * TWO COSTS THE INDEX CARRIES, BOTH MEASURED, NEITHER SHARED WITH `skim`
 * [measured 2026-09-18: bundled with esbuild, `performance.now()` around one
 * call].
 *
 * The first is INHERENT to the cons path grammar and `../reading/` inherits
 * it. Element `i` of a list is reached by `i` cdrs, so its key is `O(i)`
 * characters and one list of `n` elements costs `O(n²)` in key text: a
 * 500-element list takes 7 ms and holds 0.5 M key characters, 2000 takes 47 ms
 * and 8 M, 8000 takes 608 ms and 128 M. `skim` addresses the same list with one
 * segment per element and pays none of it — 10 ms at 8000.
 *
 * The second is the DOTTED-TAIL address correction, which rescans the index once
 * per dotted frame: 100 NESTED dotted frames cost 26 ms, 400 cost 1394 ms and
 * 800 cost 12 750 ms. A flat list of 2000 dotted pairs is not affected (658 ms,
 * which is the first cost). Marking the mint order and moving only the tail's own
 * keys was tried and REJECTED: in the nesting case the outer frame's tail IS
 * almost the whole index, so the mark buys nothing and the re-minted keys grow
 * the log — measured 25 366 ms against 10 007 ms at depth 800, identical output
 * over 20 000 differentially fuzzed sources. Fixing it means minting the tail's
 * address correctly the first time and moving only on the malformed path, which
 * is a real change to the fold and is not made: neither cost is reachable by a
 * hand-typed program (below).
 *
 * A consumer redrawing on every keystroke should size its debounce from the
 * first cost and know the second exists. Neither is reachable by a program a
 * learner types by hand.
 */
type SkimConsResult = {
	/** Exactly `failures.length === 0`. Stated so a caller need not count. */
	readonly ok: boolean;
	readonly tree: ConsSequence;
	readonly spans: ConsSpansByPath;
	/**
	 * Every independent problem found, in source order by span start — no two
	 * share one, as {@link SkimResult} states; lexing's are merged ahead of
	 * skimming's own. No repair is attempted: nothing inserts a missing
	 * delimiter, guesses an intended one, or re-folds under a different
	 * assumption.
	 *
	 * ALL NINE of the lexical tier's causes can appear here, where
	 * {@link SkimResult} can produce only eight. `'misplaced-dot'` is
	 * constructible on this surface because a `.` is consumed syntax building a
	 * dotted tail rather than an ordinary leaf, so there are positions it cannot
	 * occupy. SIX CONDITIONS, and the enumeration is the contract rather than an
	 * illustration: `(a . )`, `(. a)`, MORE THAN ONE SEXP AFTER THE DOT
	 * (`(a . b c)`), a second dot in one list — reported at the second — a dot
	 * at top level, and A DOT REACHED WHILE A PREFIX WAITS FOR ITS DATUM
	 * (`(a ' . b)`, `' . a`, `(a #; . b)`). The sixth is refused at the dot,
	 * which spends the waiting prefixes as a sexp would and fails: from the top,
	 * one `'dangling-prefix'` for each abbreviation, and one for the first datum
	 * comment reached, where the cascade stops — so whatever lies below that
	 * datum comment keeps waiting, and `' #; . a` still quotes `a`. It spoils its
	 * frame as a second dot does.
	 *
	 * The third is not in the lexical tier's own examples and is refused anyway,
	 * because the cause's DEFINITION — a `.` where a dotted tail cannot go —
	 * covers it. `../reading/build.ts` could afford to take `elements.at(-1)` as
	 * the tail and read `(a . b c)` as `(a b . c)`, migrating the dot silently,
	 * because it discards every datum whenever a failure is recorded, so that
	 * tree would reach nobody. IT REFUSES TOO: the six conditions are the
	 * region's, not this surface's alone, and `../reading/` refuses each where
	 * this surface does, its prefixes spent in the same order on the same stack.
	 * The one difference is a frame still open at the end of the tokens, which
	 * is COMPLETED here as its close would complete it and is never placed
	 * there: for an unclosed source the failures here are `../reading/`'s for
	 * the same token sequence with one matching close appended per open frame,
	 * plus one `'unclosed-list'` per open frame. So `(. a` reports a `'misplaced-dot'` here
	 * and `'unclosed-list'` alone there, and `(#;#;(a` a `'dangling-prefix'` at
	 * the marker the completed `(a` left waiting; a dot refused where it stands —
	 * `(a ' . b` — is refused in both. The argument does not transfer even though
	 * the answer does: this surface publishes its tree BESIDE its failures, where
	 * a silent migration would draw a structure the learner did not write, and
	 * that is a reason `reading/` never had.
	 *
	 * ONE PER DOT THAT GOES WRONG, NEVER TWO FOR ONE DOT. A dot that spoils its
	 * frame — a second dot, or one a prefix was waiting at — and every dot after
	 * it is reported where it stands; the frame's first dot is then not
	 * re-reported, for the same reason a mismatched close yields one failure
	 * rather than a mismatch plus an unclosed list — one typo, one refusal.
	 *
	 * A MALFORMED DOT IS REPORTED AND THE TREE STILL DRAWS. The frame folds as a
	 * PROPER list and the dot contributes nothing, so `(. a)` is `['a']` beside
	 * its failure. THE DOT IS NEVER A NODE IN THIS SHAPE, well formed or not,
	 * which is what keeps "the dot has no span" a rule with no exception and
	 * keeps a malformed dot from shifting sibling paths already minted.
	 */
	readonly failures: readonly SourceFailure[];
};

/**
 * Skim a whole source string into the cons cells it draws as.
 *
 * @remarks
 * It takes ONE argument, exactly as {@link Skim} does. There is nothing to
 * configure and no code to inject, so the only throw is a source that is not a
 * string.
 *
 * A `{ cons: boolean }` OPTION ON `skim` WAS CONSIDERED AND DECLINED. The two
 * surfaces differ in their failure vocabulary, their path grammar, and whether
 * a `.` has a span, so one function would owe three paragraphs that fork on an
 * argument's value where two functions each state a flat truth.
 */
type SkimCons = (source: string) => SkimConsResult;

export type {
	Leaf,
	Branch,
	Sexp,
	SexpSequence,
	SexpPath,
	SpansByPath,
	SkimResult,
	Skim,
	ConsLeaf,
	ConsEmpty,
	ConsPair,
	ConsSexp,
	ConsSequence,
	ConsPath,
	ConsSpansByPath,
	SkimConsResult,
	SkimCons,
};
