<!-- cspell:ignore skimming scheming datums sexp sexps quasiquote unquote splicing -->

# skimming

A **projection of Scheme's `read` stage**: it takes a string of Scheme source
text and drains it into the **flat n-ary arrays** the text draws as — one array
where the source had a bracket, one string where it had a lexeme — together with
a projection tying every sexp back to the span of source it came from, and every
problem it found along the way.

It exists so a program can be **drawn as a tree instead of read as a line of
text**. Everything it publishes is JSON: no classes, no cycles, nothing a
`JSON.stringify` cannot carry into a page, a worker, or a file.

This module does **not** translate Scheme into JavaScript, and what it produces
cannot be evaluated. `'42'` stays the three characters `'42'`; nothing here
knows that `define` is special, or that `(1 2 3)` is a call rather than data.

## Where this sits

A member of the [`scheming/`](../README.md) region, admitted as a **projection**
rather than as a stage — the admission rule was widened on 2026-09-17 to make
room for it [read: `../README.md`
[§ What a projection is, and why the rule names one](../README.md#what-a-projection-is-and-why-the-rule-names-one)
— "A projection names the stage it projects **in its README**, not in its
directory name"]. **This module projects `read`.**

Under the shared [`lib/`](../../README.md) tier, so the tier's bar binds: it
knows Scheme, and knows nothing of the study-lenses lifecycle, its language
levels, or its lenses. It **owns its contract and depends on no consumer**.

There are no barrel files here. [`skim.ts`](./skim.ts) is the entry point a
consumer imports. Its lexical half is
[`../lib/lexing/`](../lib/lexing/README.md), the sub-tier this module shares
with [`../reading/`](../reading/README.md); its structural half is the fold
inside `skim.ts` itself.

**It imports no member and no member imports it.** It reaches `scan` by going
down into `lib/`, never across into `reading/` — which is the shape that keeps
the region's non-composition rule true [read: `../DOCS.md`
[§ Structural constraints](../DOCS.md#structural-constraints) — "Members do not
import each other"].

## Purpose, and why this is a second answer rather than a conversion

The reader and the skimmer answer two different questions about one source text.

|               | `reading/`                          | `skimming/`                   |
| ------------- | ----------------------------------- | ----------------------------- |
| The question  | what **data** is this?              | what **shape** is this?       |
| `(1 2 3)`     | `[a, [b, [c, null]]]` — three pairs | `['1', '2', '3']` — one array |
| A leaf        | `{ k, l }` — kind and text          | `'1'` — the text as written   |
| What it draws | a box-and-pointer diagram           | a tree                        |
| What it feeds | an evaluator                        | a view                        |

A pair chain is what Scheme's own data model says a list **is**, and an
evaluator needs it. An element array is what a tree view needs, and no evaluator
could use it: it cannot express an improper list, it has no `cdr` to walk, and
it has thrown away the distinction between a symbol and a string literal's
contents.

**Neither is derived from the other.** Both call `scan` themselves, and their
object graphs never touch. Converting one into the other was considered and is
the thing this module exists instead of: a converter would make one of the two
shapes the real answer and the other a rendering of it, and the whole claim here
is that they are two pictures of equal standing.

## Ubiquitous language

### The material

- **source** — the raw Scheme text, complete. One string, never a port.
- **lexeme** — one run of source characters the lexical seam classified as a
  single unit. This module takes its **extent** and ignores its classification.
- **leaf** — one lexeme as the source spells it, `source.slice(start, end)`.
- **branch** — one bracketed form's elements, in written order.
- **sexp** — a leaf or a branch. The thing this module is made of.
- **form** — one top-level sexp. A source is a sequence of forms.
- **span** — a half-open `[start, end)` range of source, with a line and column
  at each end.
- **path** — a dot-delimited address for one sexp inside a result.
- **failure** — one typed refusal: what is wrong, and where. A value, never a
  thrown exception.

### The sexp's own shapes

There are two, and there is nothing else.

```ts
type Leaf = string;
type Branch = readonly Sexp[];
type Sexp = Leaf | Branch;
```

Narrowing is `typeof sexp === 'string'` — **the leaf case tested positively**.
`Array.isArray` does not narrow a `readonly` array type, and a guard written as
`!Array.isArray(sexp)` would silently admit a third shape if one were ever
added.

**A leaf is the source, verbatim, delimiters and escape characters included.**
The symbol `hello` is the leaf `'hello'`; the string literal `"hello"` is the
leaf `'"hello"'`, its quotes intact. That is the whole reason the rule is
"slice", and it is not a stylistic preference:

> `Token.lexeme` is **decoded** for a string token. Scanning `"a\nb"` — six
> characters — yields a lexeme of three, `a`, a real newline, and `b`, with the
> quotes already gone. Worse, scanning `"a\qb"` yields the three characters
> `aqb`: the backslash of an invalid escape is dropped entirely [measured:
> `npx esbuild ../lib/lexing/scan.ts --bundle --format=esm` then
> `scan('"a\\qb"').tokens[0].lexeme`].

A consumer drawing the program wants the characters that were typed. One that
wants a decoded value brings its own codec — this module publishes neither, and
would have to choose a numeric model to publish one.

**Every pair of brackets is one array, and which bracket was written is not
recorded.** `[1 2]` and `(1 2)` produce the same branch, matching the reader's
ruling that the two are one datum.

### Locating a sexp

A path is rooted at `$`: the form's index in the sequence, then one index per
step into a branch. `$.0.1.2` is the third element of the second element of the
first form. Every sexp in the tree has a span, leaves included; a branch spans
its open delimiter through its close.

**Locations never sit on a sexp.** They reach a caller through `spans` beside
the tree, so two structurally identical sexps compare equal — `(a)` and `(a)`
written twice in one source are the same value — and a consumer that wants only
the picture can ignore the index entirely.

### Homonyms, resolved here rather than in review

Three names in this region mean different things in different directories. Two
of them are this module's, and both are deliberate rather than accidental.

- **`SpansByPath`** exists here and in
  [`../reading/types.ts`](../reading/types.ts). Same name, **different key
  type**: keyed by `SexpPath` here and by `DatumPath` there. A module importing
  both must alias one. The parallel name is kept because the two mean the same
  thing about two different trees; renaming one would hide that. **The key type
  is the only axis they differ on.** Both are built on a null prototype, so a
  missed lookup returns `undefined` in either — a region rule rather than this
  module's choice
  ([`../DOCS.md` § Structural constraints](../DOCS.md#structural-constraints),
  human ruling 2026-09-17).
- **`SexpPath` and `DatumPath`** share the `$.0.1.0` syntax and **not its
  meaning**. A step is an element index here; there it is `0` for a car and `1`
  for a cdr, so the same string walks a cons chain. **Neither type can detect
  being handed the other's**, and nothing mechanical catches the mistake. Do not
  pass a path between the two modules.
- **`skim`** names this module's operation and appears nowhere in Scheme. It is
  not a stage and does not claim to be; the stage it projects is `read`.

## What it produces (the boundary)

```ts
type SkimResult = {
	readonly ok: boolean; // exactly failures.length === 0
	readonly tree: SexpSequence; // ALWAYS present, partial when ok is false
	readonly spans: SpansByPath;
	readonly failures: readonly SourceFailure[];
};
```

**The top level is always an array of forms.** `(1 2 3)` skims to
`[['1', '2', '3']]` and `1 2 3` to `['1', '2', '3']`, so one form and three
forms are never the same value.

The full contract, with every type's reasoning, is [`./types.ts`](./types.ts);
its structure is [`./DOCS.md`](./DOCS.md).

## Owns vs. excludes

### Owns

- **Bracket matching.** The lexical seam holds no structural knowledge — it
  emits `open` and `close` tokens and cannot tell a balanced source from an
  unbalanced one. Frames, matching, and every structural refusal below are this
  module's.
- **Abbreviation and datum-comment resolution.** The seam passes `'` and `#;` on
  as markers; deciding what they attach to is a structural question.
- **The `spans` index's prototype.** It is built with `Object.create(null)`, so
  a path this module never minted reads as `undefined` rather than as an
  inherited `toString`. A consumer may hold an arbitrary string — one read out
  of a DOM attribute, say — and this is the only published field where a lookup
  could otherwise hand back something the module never put there
  ([§ Structural constraints](./DOCS.md#structural-constraints)).
- **Freezing everything it publishes.** `scan` freezes nothing, and that is a
  published obligation rather than an omission [measured:
  `npx esbuild ../lib/lexing/scan.ts --bundle --format=esm` then
  `const o = scan('(a "b")')` and `Object.isFrozen` over `o`, `o.tokens`,
  `o.failures`, `o.tokens[0]`, `o.tokens[0].span` and its two positions] — all
  seven false. Each branch is frozen as it closes; the result object, `spans`,
  `failures`, and every span and position are frozen to the bottom. **Per call,
  not per object**: this module and `reading/` each call `scan` themselves, so
  their graphs are disjoint and neither may assume the other froze anything.

### Excludes

- **Values.** `'42'` is three characters. A numeric model is a consumer's.
- **Meaning.** No `isQuoted`, no `isSpecialForm`, no `isData`. `'(1 2 3)` skims
  to `["'", ['1', '2', '3']]` and the module stops.
- **Improper lists.** An element array has no tail slot. A `.` is an ordinary
  leaf; see the refusal map.
- **Repair.** It never inserts a missing delimiter, never guesses an intended
  one, and never re-skims under a different assumption.
- **Anything that reads characters.** Every span it records was measured by the
  lexical seam. It slices the source by those offsets and classifies nothing.

## Scope of the syntax

Exactly the seam's, inherited whole — this module adds no syntax and subtracts
none [read: `../lib/lexing/README.md`
[§ Scope of the syntax](../lib/lexing/README.md#scope-of-the-syntax)]. The four
abbreviations `'`, `` ` ``, `,` and `,@` are supported, and **each keeps the
character that was typed** rather than expanding to a symbol:

| source        | tree                           |
| ------------- | ------------------------------ |
| `'x`          | `[["'", "x"]]`                 |
| `'(1 2)`      | `[["'", ["1", "2"]]]`          |
| `` `(a ,b) `` | ``[["`", ["a", [",", "b"]]]]`` |
| `,@x`         | `[[",@", "x"]]`                |
| `''x`         | `[["'", ["'", "x"]]]`          |

**This diverges from the reader deliberately.** `reading/` mints the symbol
`quote` from a fixed expansion table; here the leaf is source text by
definition, so expanding would be the one place a leaf stopped being what was
typed. A consumer that wants the expansion holds the same four-entry table.

## Edge cases (the refusal map)

Every "cannot proceed" here is a **returned value**. The only throw is a call
that did not hand `skim` a string — a fault in the calling program, not a fact
about anyone's Scheme, and there is exactly one because there is exactly one
argument.

**A skim is LENIENT, and this is the sharpest divergence from
[`../reading/`](../reading/README.md)**, which is all-or-nothing: a source with
one failure returns failures and no datums. Here `tree` is always present and
`failures` may be non-empty beside it.

The argument is the consumer, not convenience. A reader hands its product to an
evaluator, and an evaluator must never be given a partially-read program — one
missing parenthesis changes what the rest of the source means. A skim hands its
product to a **view**, which is redrawn on every keystroke of a program being
typed. Under all-or-nothing, the tree would vanish the moment someone opened a
bracket and reappear when they closed it, which is most of the time a learner
spends writing anything. The failure list is what a view underlines; the partial
tree is what it keeps drawing.

**Eight of the union's nine causes can appear here. Four are constructed by this
module and four arrive from the seam** [read: `../lib/lexing/README.md`
[§ Nine causes, four of them this seam's](../lib/lexing/README.md#nine-causes-four-of-them-this-seams)]:

| source            | result                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `(a b`            | `[['a','b']]` · one `unclosed-list`, spanning the open delimiter alone                                                  |
| `(((`             | `[[[[]]]]` · **three** `unclosed-list`, one per open frame                                                              |
| `)))`             | `[]` · **three** `unexpected-close`; each is recorded and discarded                                                     |
| `(a]`             | `[['a']]` · **one** `delimiter-mismatch` — the close consumes the frame, so one typo yields one failure                 |
| `'` / `#;` at end | one `dangling-prefix`, named for the condition so a dangling `,@` is not reported as a dangling quote                   |
| `(a ')`           | `[['a']]` · one `dangling-prefix` — a frame closing with markers still pending reports one per marker and discards them |
| `"foo (bar`       | one `unterminated-string`, and **no** spurious `unclosed-list` — the seam consumes the whole run and emits no `open`    |
| `"a\qb"`          | one `invalid-escape`, and the string still completes                                                                    |
| `#\| a`           | one `unterminated-block-comment`                                                                                        |
| `1.2.3`           | one `unreadable-token`                                                                                                  |
| `(1 2 . 3)`       | `[['1','2','.','3']]` · **no failure**                                                                                  |
| `.`               | `['.']` · **no failure**                                                                                                |
| `[1 2]`           | `[['1','2']]` — identical to `(1 2)`                                                                                    |
| `; note`          | `[]` — comments carry no shape                                                                                          |
| `#;(a) b`         | `['b']`                                                                                                                 |

**`misplaced-dot` is the one cause this module can never construct.** A branch
is an element list, so there is no position a `.` cannot occupy and nothing to
refuse. It stays in the shared union regardless: splitting the union would give
the region two names for `unclosed-list`, which costs more than one member going
unused here.

**Failures arrive in source order** — by span start, then span end, then the
seam's before this module's own.

**A commented-out form that is broken is still broken.** `#;(a` reports
`unclosed-list`: the frame was opened and never closed, and no marker hides
that. The marker still does its job — the drain COMPLETES the open frame, which
is the whole of the leniency, so the marker discards the completed branch and
the tree is empty. **Commenting a form out suppresses the form, never the
refusal.** Two further behaviors follow from the same placement and need no rule
of their own — `#;#;a b` discards two sexps, and `#;'(1 2)` discards the whole
quoted form rather than the apostrophe [read: `../reading/notional-machine.md`
[§ Why the datum comment lives in building, not lexing](../reading/notional-machine.md#why-the-datum-comment-lives-in-building-not-lexing)].

## Design commitments

- **A sexp is plain nested data.** No node type, no metadata wrapper, no
  location on the value, no flag about how it will be used.
- **A leaf is the source slice, never `Token.lexeme`.** Argued above; this is
  the commitment the rest of the leaf vocabulary rests on.
- **Everything published is JSON, and the WIRE FORM is what that means.**
  `JSON.stringify(JSON.parse(JSON.stringify(result)))` is identical to
  `JSON.stringify(result)` — no classes, no cycles, no `undefined` inside
  `tree`, no `NaN`. **Object identity is a separate property and is not
  claimed**: `spans` has a null prototype and comes back from `JSON.parse` with
  `Object.prototype` restored, which is the one difference that constraint makes
  visible. The suite asserts the serialized text for the whole result, and
  `toStrictEqual` field by field where the prototype is ordinary.
- **Frozen at placement, never by recursion.** A branch is frozen as it closes.
  The finished tree is never walked to freeze it, because its depth is the
  source's nesting depth and a recursive freeze would put a call-stack ceiling
  on how deeply a program may nest. Spans and failures **are** frozen
  recursively, because their depth is fixed by the type.
- **Lenient, and `ok` states it.** `ok` is exactly `failures.length === 0`,
  published so a caller need not count.
- **One argument, one result, no configuration.** There is nothing to inject,
  which is why there is exactly one throw.

## Testing posture

No I/O, no clock, no randomness, no shared state, no injected code: one string
in, one frozen value out. Every behavior is directly unit-testable against real
inputs, with nothing mocked and nothing injected — there is nothing to inject.
`skim` is covered against the **real** seam, never a mock; `vi.mock` on
`../lib/lexing/` would paper over the boundary these tests exist to check.

**`toStrictEqual`, not `toEqual`.** `toEqual` ignores `undefined`-valued
properties and does not compare prototypes, which is exactly the looseness the
plain-arrays-and-frozen commitment wants checked.

Tests are grouped in ZOMBIES order and a whole-tree literal is used up to about
three elements, with an accessor walk beyond that — the same rule the peer
suites follow.

## What lives here

```text
skimming/
  README.md          ← you are here — the contract and the vocabulary
  DOCS.md              the architectural sketch, the fold, and the data flow
  types.ts             the contract in TypeScript
  skim.ts              the entry point: source text → tree, spans, failures
  tests/skim.test.ts   the suite
```

There is no twin document. `twin-doc: none` was the recorded answer at Phase 0
step 0.2; the machine story lives in
[§ Execution phases](./DOCS.md#execution-phases) and the data story in this
document and [`./types.ts`](./types.ts).

## Navigation

- Up: [`../README.md`](../README.md) — the `scheming/` region, its admission
  rule, and what a projection is.
- Tier: [`../../README.md`](../../README.md) — the shared `lib/` tier.
- [`./DOCS.md`](./DOCS.md) — this module's architectural sketch and decisions.
- [`./types.ts`](./types.ts) — this module's contract in TypeScript.
- [`../lib/lexing/README.md`](../lib/lexing/README.md) — the lexical seam: the
  grammar, the escape table, the lexical refusal map, and the types this module
  imports rather than declares.
- [`../reading/README.md`](../reading/README.md) — the sibling member, and the
  other picture of the same source text.
