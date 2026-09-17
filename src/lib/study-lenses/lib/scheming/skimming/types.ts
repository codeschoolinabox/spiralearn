// cspell:ignore skimming scheming sexp sexps datums

/**
 * @file The public contract of the Scheme skimmer — text in, nested arrays out.
 *
 * This module OWNS this contract. It imports only the LEXICAL tier
 * (`../lib/lexing/`), which it shares with `../reading/`; it imports nothing
 * from `reading/` itself and nothing from the package built on this region.
 *
 * Skimming produces SHAPE, NOT STRUCTURE AND NOT VALUES. A form is a plain
 * array of its elements in written order, and a lexeme is the text it was
 * written with, sliced from the source verbatim. Nothing here turns `'42'` into
 * the number 42, and nothing here knows that `define` is special.
 *
 * WHY THIS IS NOT `reading/`'s SHAPE, and why both exist. The reader builds
 * cons cells, so `(1 2 3)` is `[1, [2, [3, null]]]` — three pairs, which is
 * what Scheme's own data model says a list IS, and what draws a box-and-pointer
 * diagram. Here `(1 2 3)` is `['1', '2', '3']` — one array, which is what draws
 * a TREE. Neither is a better answer; they are two pictures of one source, and
 * a consumer picks the one its drawing needs. A skimmed sexp cannot be
 * evaluated, cannot express an improper list, and is not meant to.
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

// ─── The sexp ─────────────────────────────────────────────────────────────────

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
 * not recorded, matching `reading/`'s ruling that the two are one datum.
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

// ─── Locating a sexp ──────────────────────────────────────────────────────────

/**
 * A stable, dot-delimited address for one sexp inside a result, rooted at `$`:
 * the sequence index, then one index per step into a branch. `$.0.1.2` is the
 * third element of the second element of the first form.
 *
 * @remarks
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
 * last character its contents reached.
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

// ─── The result ───────────────────────────────────────────────────────────────

/**
 * Everything skimming produces from one source.
 *
 * @remarks
 * LENIENT, unlike `reading/`: `tree` is ALWAYS present and `failures` may be
 * non-empty at the same time. A source that stops mid-form yields the forms it
 * did contain plus one failure per frame left open, so a consumer drawing a
 * half-typed program draws what is there.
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
	 * Every independent problem found, in source order — span start, then span
	 * end, then lexing's before skimming's own. Skimming attempts no repair: it
	 * never inserts a missing delimiter, never guesses an intended one, and
	 * never re-skims under a different assumption.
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

export type {
	Leaf,
	Branch,
	Sexp,
	SexpSequence,
	SexpPath,
	SpansByPath,
	SkimResult,
	Skim,
};
