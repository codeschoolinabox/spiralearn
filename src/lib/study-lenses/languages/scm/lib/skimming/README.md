<!-- cspell:ignore skimming scheming datums sexp sexps quasiquote unquote splicing -->

# skimming

**Reading Scheme quickly, in two shapes.** It takes a string of Scheme source
text and drains it into the structure the text draws as — together with an index
tying every sexp back to the span of source it came from, and every problem it
found along the way.

**Two entry points, one posture.** [`skim.ts`](./skim.ts) publishes **flat n-ary
arrays**: one array where the source had a bracket, one string where it had a
lexeme, which is what draws a **tree**. [`skim-cons.ts`](./skim-cons.ts)
publishes **cons cells**: `[car, cdr]` pairs ending in `null`, which is what
Scheme's own data model says a list **is** and what draws a **box-and-pointer
diagram**. Neither is the better answer and neither is derived from the other;
both fold the same token sequence and a consumer picks the one its drawing
needs.

**The posture is what this module is, and it was never the shape** (the human's
choice): verbatim slices, nothing classified, LENIENT where the reader is
all-or-nothing, and no reverse offset index. Everything it publishes is JSON: no
classes, no cycles, nothing a `JSON.stringify` cannot carry into a page, a
worker, or a file.

This module does **not** translate Scheme into JavaScript, and what it produces
cannot be evaluated. `'42'` stays the three characters `'42'`; nothing here
knows that `define` is special, or that `(1 2 3)` is a call rather than data.

## Where this sits

A directory in [`languages/scm/lib/`](../README.md), Scheme's helpers. This
module is about **reading quickly** rather than about a lifecycle phase. **It
projects `read`, in two shapes.**

Under the shared [`lib/`](../../../../lib/README.md) tier, so the tier's bar
binds: it knows Scheme, and knows nothing of the study-lenses lifecycle, its
language levels, or its lenses. It **owns its contract and depends on no
consumer**.

There are no barrel files here. [`skim.ts`](./skim.ts) and
[`skim-cons.ts`](./skim-cons.ts) are the two entry points a consumer imports,
and each path IS its contract. Their lexical half is
[`../lib/lexing/`](../lib/lexing/README.md), the sub-tier this module shares
with [`../reading/`](../reading/README.md); their structural half is a fold
inside each file. **The two folds are separate copies**, not one shared engine
(the human's choice, for velocity): they differ at five points and a shared fold
would branch at every one of them. This is recorded duplication — a change to
frame or prefix semantics must be made in both files, but for what a dot does,
which only `skim-cons.ts` folds as syntax
([`DOCS.md` § Structural constraints](./DOCS.md#structural-constraints)).

**It imports no member and no member imports it.** It reaches `scan` by going
down into `lib/`, never across into `reading/`.

## Purpose, and why this is a second answer rather than a conversion

The reader and the skimmer answer different questions about one source text, and
the two shapes here answer two more.

|                | `reading/`                       | `skim`                        | `skimCons`                     |
| -------------- | -------------------------------- | ----------------------------- | ------------------------------ |
| The question   | what **data** is this?           | what **shape** is this?       | what **structure** is this?    |
| `(1 2 3)`      | three pairs of atoms             | `['1', '2', '3']` — one array | `['1',['2',['3',null]]]`       |
| `()`           | `null`                           | `[]`                          | `null`                         |
| A leaf         | `{ k, l }` — classified, decoded | `'1'` — the text as written   | `'1'` — the text as written    |
| `'x`           | `(quote x)` — expanded           | `["'", "x"]`                  | `["'", ["x", null]]`           |
| `(a . b)`      | an improper pair                 | `['a','.','b']` — a dot leaf  | `['a','b']` — an improper pair |
| On any failure | discards every datum             | publishes the tree beside it  | publishes the tree beside it   |
| What it draws  | a box-and-pointer diagram        | a tree                        | a box-and-pointer diagram      |
| What it feeds  | an evaluator                     | a view                        | a view                         |

**So what separates this module from `reading/` is the last four rows, not the
second.** Both directories can produce cons cells; only one of them classifies a
lexeme into `{ k, l }`, decodes a string literal's escapes, expands `'x` into
`(quote x)`, and throws the whole program away on one missing bracket. A
consumer drawing a program **as a learner types it** needs the posture,
whichever shape it draws — and without `skimCons` it could have the posture or
the pairs, never both.

**Nothing here is derived from anything else.** All three fold `scan`'s tokens
themselves, and their object graphs never touch. Converting between them was
considered and is the thing this module exists instead of: a converter would
make one shape the real answer and the others renderings of it, and the whole
claim is that they are pictures of equal standing.

## Ubiquitous language

### The material

- **source** — the raw Scheme text, complete. One string, never a port.
- **lexeme** — one run of source characters the lexical seam classified as a
  single unit. This module takes its **extent** and ignores its classification.
- **leaf** — one lexeme as the source spells it, `source.slice(start, end)`.
- **branch** — one bracketed form's elements, in written order.
- **sexp** — a leaf or a branch. The thing this module is made of.
- **form** — one top-level sexp. A source is a sequence of forms.
- **prefix** — one of the five lexemes that wait for the next sexp completed:
  the four abbreviations `'`, `` ` ``, `,` and `,@`, which wrap it, and the
  datum comment `#;`, which discards it. They wait on one stack, in the order
  written. The datum comment is also called a **marker**.
- **span** — a half-open `[start, end)` range of source, with a line and column
  at each end.
- **path** — a dot-delimited address for one sexp inside a result.
- **failure** — one typed refusal: what is wrong, and where. A value, never a
  thrown exception.

### The sexp's own shapes

Two under `skim`, and there is nothing else:

```ts
type Leaf = string;
type Branch = readonly Sexp[];
type Sexp = Leaf | Branch;
```

Narrowing is `typeof sexp === 'string'` — **the leaf case tested positively**.
`Array.isArray` does not narrow a `readonly` array type, and a guard written as
`!Array.isArray(sexp)` would silently admit a third shape if one were ever
added.

Three under `skimCons`:

```ts
type ConsLeaf = string;
type ConsEmpty = null;
type ConsPair = readonly [car: ConsSexp, cdr: ConsSexp];
type ConsSexp = ConsLeaf | ConsEmpty | ConsPair;
```

Narrowing is **three positive tests and no guard function**:
`typeof sexp === 'string'` is the leaf, `sexp === null` is the empty list, and
what remains is the pair. `Array.isArray` is never needed and must not be used.
This is **simpler** than `reading/`, which publishes `isPair` and `isAtom`
precisely because its atom is a record and `typeof` cannot tell it from a pair;
nothing of that kind belongs here.

A proper list is a chain ending in `null`; an improper list is a chain ending in
a leaf. `(1 . (2 3))` and `(1 2 3)` build the same value, with no normalization
rule to enforce it, because nothing is flattened.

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
recorded.** `[1 2]` and `(1 2)` produce the same branch, matching the reader,
where the two are one datum.

### Locating a sexp

A path is rooted at `$`: the form's index in the sequence, then — under `skim` —
one index per step into a branch. `$.0.1.2` is the third element of the second
element of the first form. Every sexp in the tree has a span, leaves included; a
branch spans its open delimiter through its close.

**Under `skimCons` the grammar is the cons one**: the sequence index, then `0`
for a car and `1` for a cdr, so `$.0.1.0` is the _second element_ of the first
form. The index stays total over the tree, which now includes cells the source
never wrote — a structural pair spans **what it contains**, and a synthesized
terminator is **zero-width at the end of its sibling car**. Both rules are
`reading/`'s, adopted verbatim; it states them and builds them too, and its
`byPath` must agree with this module's `spans`. **A `.` has no entry at all** —
under `skimCons` it is consumed syntax, not a node.

`ConsPath` is **branded** where `SexpPath` and `reading/`'s `DatumPath` are bare
strings, because the two grammars share a syntax and mean different things: a
view handed the wrong one underlines the wrong characters and nothing reports a
fault. The brand is erased at runtime and costs one cast at a mint site. It is
not in tension with `reading/`'s decision to decline a brand, which was about a
**stale** path — well formed, from an earlier read, naming a different datum —
which no brand can catch.

**The protection is ONE-DIRECTIONAL, and saying so is part of the contract.** A
brand makes a plain string unusable where the branded type is wanted, not the
reverse — so `consSpans[sexpPath]` is a compile error and `sexpSpans[consPath]`
compiles clean [measured: a two-line probe against `types.ts` under this repo's
`tsc`, 2026-09-18 — one `TS7053`, one silent pass]. A consumer drawing both
pictures should treat the unprotected direction as unguarded.

Branding `SexpPath` too closes it, at one line, and **was tried and reverted**:
it is a breaking change to the element surface — a consumer indexing
`spans['$.0']` with a literal stops compiling, and `tests/skim.test.ts` took 17
`TS7053` errors, in the one file whose being untouched proves the working
surface did not move. Worth doing on its own, with that surface's consumers in
scope; not worth smuggling into a change about cons cells. The diagnostic is
`TS7053` either way, so a consumer compiling without `noImplicitAny` gets `any`
and no error at all.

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
  missed lookup returns `undefined` in either — a rule `reading/` and this
  module both carry rather than this module's choice (the human's rule; stated
  in this module's [`DOCS.md`](./DOCS.md) and in `reading/`'s).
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

`skimCons` returns the same four fields over the other shape:

```ts
type SkimConsResult = {
	readonly ok: boolean; // exactly failures.length === 0
	readonly tree: ConsSequence; // ALWAYS present, partial when ok is false
	readonly spans: ConsSpansByPath;
	readonly failures: readonly SourceFailure[];
};
```

**Its sequence is a JS array too, never a cons list** — otherwise `1 2 3` and
`(1 2 3)` would be one value.

The full contract, with every type's reasoning, is [`./types.ts`](./types.ts);
its structure is [`./DOCS.md`](./DOCS.md).

## Owns vs. excludes

### Owns

- **Bracket matching.** The lexical seam holds no structural knowledge — it
  emits `open` and `close` tokens and cannot tell a balanced source from an
  unbalanced one. Frames, matching, and every structural refusal below are this
  module's.
- **Abbreviation and datum-comment resolution.** The seam passes `'` and `#;` on
  as tokens; deciding what they attach to is a structural question.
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
- **Improper lists — under `skim` only.** An element array has no tail slot, so
  a `.` is an ordinary leaf there. `skimCons` has a cdr and builds them; see the
  refusal map.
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

| source        | `skim`                         | `skimCons`                                             |
| ------------- | ------------------------------ | ------------------------------------------------------ |
| `'x`          | `[["'", "x"]]`                 | `[["'", ["x", null]]]`                                 |
| `'(1 2)`      | `[["'", ["1", "2"]]]`          | `[["'", [["1", ["2", null]], null]]]`                  |
| `` `(a ,b) `` | ``[["`", ["a", [",", "b"]]]]`` | ``[["`", [["a", [[",", ["b", null]], null]], null]]]`` |
| `,@x`         | `[[",@", "x"]]`                | `[[",@", ["x", null]]]`                                |
| `''x`         | `[["'", ["'", "x"]]]`          | `[["'", [["'", ["x", null]], null]]]`                  |

Under `skimCons` an abbreviation is a **proper two-element list**, which is what
`(quote x)` is — the wrapper's shape is Scheme's, and only the head lexeme is
left as typed.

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

**Under `skim`, eight of the union's nine causes can appear. Four are
constructed by this module and four arrive from the seam** [read:
`../lib/lexing/README.md`
[§ Nine causes, four of them this seam's](../lib/lexing/README.md#nine-causes-four-of-them-this-seams)]:

| source            | result                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `(a b`            | `[['a','b']]` · one `unclosed-list`, spanning the open delimiter alone                                                   |
| `(((`             | `[[[[]]]]` · **three** `unclosed-list`, one per open frame                                                               |
| `)))`             | `[]` · **three** `unexpected-close`; each is recorded and discarded                                                      |
| `(a]`             | `[['a']]` · **one** `delimiter-mismatch` — the close consumes the frame, so one typo yields one failure                  |
| `'` / `#;` at end | one `dangling-prefix`, named for the condition so a dangling `,@` is not reported as a dangling quote                    |
| `(a ')`           | `[['a']]` · one `dangling-prefix` — a frame closing with prefixes still waiting reports one per prefix and discards them |
| `"foo (bar`       | one `unterminated-string`, and **no** spurious `unclosed-list` — the seam consumes the whole run and emits no `open`     |
| `"a\qb"`          | one `invalid-escape`, and the string still completes                                                                     |
| `#\| a`           | one `unterminated-block-comment`                                                                                         |
| `1.2.3`           | one `unreadable-token`                                                                                                   |
| `(1 2 . 3)`       | `[['1','2','.','3']]` · **no failure**                                                                                   |
| `.`               | `['.']` · **no failure**                                                                                                 |
| `[1 2]`           | `[['1','2']]` — identical to `(1 2)`                                                                                     |
| `; note`          | `[]` — comments carry no shape                                                                                           |
| `#;(a) b`         | `['b']`                                                                                                                  |
| `'#;a b`          | `[["'",'b']]` · **no failure** — the quote reaches past the commented `a`                                                |
| `' #; a`          | `[]` · one `dangling-prefix`, at the `'` — the `#;` took `a`, and nothing is left for the quote                          |
| `(#;#;(a`         | `[[]]` · two `unclosed-list`, and one `dangling-prefix` at the first `#;`, which the completed `(a` left waiting         |

**`misplaced-dot` is the one cause `skim` can never construct.** A branch is an
element list, so there is no position a `.` cannot occupy and nothing to refuse.

**`skimCons` constructs it, and so does `reading/`'s build stage.** In
`skimCons` a `.` is consumed syntax building a dotted tail, so it has positions
it cannot occupy:

| source           | `skimCons` tree            | failure                                                                                                   |
| ---------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `(a . b)`        | `[['a','b']]`              | none                                                                                                      |
| `(1 2 . 3)`      | `[['1',['2','3']]]`        | none                                                                                                      |
| `(1 . ())`       | `[['1',null]]`             | none — the written `()` is the seed                                                                       |
| `(. a)`          | `[['a',null]]`             | one `misplaced-dot`, at the dot                                                                           |
| `(a . )`         | `[['a',null]]`             | one `misplaced-dot`, at the dot                                                                           |
| `(a . b c)`      | `[['a',['b',['c',null]]]]` | one `misplaced-dot`, at the dot                                                                           |
| `(a . b . c)`    | `[['a',['b',['c',null]]]]` | one, at the **second** dot                                                                                |
| `. a`            | `['a']`                    | one `misplaced-dot`, at the dot                                                                           |
| `(a ' . b)`      | `[['a',['b',null]]]`       | one `dangling-prefix` at the `'`, one `misplaced-dot` at the dot                                          |
| `' . a`          | `['a']`                    | the same                                                                                                  |
| `#; #; . a b`    | `['b']`                    | one `dangling-prefix` at the second `#;`, one `misplaced-dot` at the dot — the first `#;` still takes `a` |
| `' #; . a`       | `[["'",['a',null]]]`       | one `dangling-prefix` at the `#;`, one `misplaced-dot` at the dot — the quote below it still takes `a`    |
| `(x ' #; a . b)` | `[['x',['b',null]]]`       | one `dangling-prefix` at the `'`, one `misplaced-dot` — the `#;` took `a`, so the quote waits at the dot  |

**A dot is well placed only when exactly one sexp follows it, at least one
precedes it, and no prefix waits for its datum when it arrives. Everything else
folds the frame PROPER.** That is uniform across all six refusals, which is what
keeps two rules exceptionless: the dot is never a node and never has a span, and
a refusal never shifts a sibling's address.

**A dot does not change a prefix's mind.** Under `skim` the dot leaf is the sexp
the waiting prefixes take; here the dot spends them the same way and they are
refused. Either way the stack is spent from the top down to and including the
first `#;` it reaches, or whole where none waits, and whatever was written
before that `#;` — an abbreviation or another marker — keeps waiting and takes
the sexp after the dot under both, so a prefix never takes one sexp under `skim`
and a different one here.

**One `misplaced-dot` per dot that goes wrong, never two for one.** A dot that
spoils its frame — a second dot, or one a prefix was waiting at — and every dot
after it is reported where it stands; the frame's first dot is then not
re-reported. Same reasoning as a mismatched close, which yields one failure
rather than a mismatch plus an unclosed list: one typo, one refusal.

**`(a . b c)` is refused although the seam's cause list does not enumerate it**,
because it is literally a `.` where a dotted tail cannot go. `reading/build.ts`
refuses it too, though it could afford to migrate the dot and read `(a b . c)`,
because it discards its datums whenever a failure was recorded, so that tree
never reaches anybody. This module publishes its tree **beside** its failures,
so a silent migration would draw a structure the learner did not write.

**Failures arrive in source order, by span start — and no two share one.** Every
structural failure spans one token of its own — an open or close delimiter, a
prefix or a dot — and the fold refuses each such token at most once; no lexical
failure starts where one of those tokens does. So a start names exactly one
failure [measured: `tests/skim-cons.property.test.ts` — "no two failures share a
start", over both entries]. The seam's failures are merged ahead of this
module's own, so were two ever to share a start, the sort's stability would keep
the seam's first.

**The five prefixes wait on one stack, in the order written, and resolve as
`reading/` resolves them** [read: `../reading/data-model.md` § Invariants
binding separately-held values at the same instant — "A wrap cascades and a
discard stops"]. The next sexp completed is taken from the top down: each
abbreviation wraps it and hands the result on, and a `#;` discards it and stops,
so whatever was written before that `#;` keeps waiting for the sexp after.
`'#;a b` is therefore `'b` — the way R7RS treats a datum comment as atmosphere —
while `#;'a b` is `b`, and `' #; ' a b` spends the inner quote on the discarded
`a` and the outer on `b`. A frame captures the whole stack when it opens, so a
prefix applies to the branch rather than to what lands first inside it, and when
it closes hands back what its own branch did not spend.

**A commented-out form that is broken is still broken.** `#;(a` reports
`unclosed-list`: the frame was opened and never closed, and no marker hides
that. The marker still does its job — the drain COMPLETES the open frame, which
is the whole of the leniency, so the marker discards the completed branch and
the tree is empty. **Commenting a form out suppresses the form, never the
refusal.** Two further behaviors follow from the same placement and need no rule
of their own — `#;#;a b` discards two sexps, and `#;'(1 2)` discards the whole
quoted form rather than the apostrophe [read: `../reading/notional-machine.md`
[§ Why the datum comment lives in building, not lexing](../reading/notional-machine.md#why-the-datum-comment-lives-in-building-not-lexing)].

**A branch left open is completed as its close would complete it**, every
refusal that close would make included. So an unclosed source's tree is the one
its tokens give with one matching close appended per open frame, and its
failures are `reading/`'s for those tokens plus one `unclosed-list` per open
frame — only the spans that end where an open branch ends differ: the branch's
own, which ends at its last sexp rather than at a close, and every wrapper,
structural pair, terminator or enclosing open branch that ends with it
([`./types.ts`](./types.ts) § SpansByPath and § ConsSpansByPath). A prefix the
completed branch hands back with nothing left to take it is refused, as in
`(#;#;(a`, never carried up to the branch around it. `reading/` itself never
completes an open frame, so there it reports the `unclosed-list` alone.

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
  README.md               ← you are here — the contract and the vocabulary
  DOCS.md                   the architectural sketch, the folds, and the data flow
  types.ts                  both contracts in TypeScript
  skim.ts                   entry point: source text → element arrays, spans, failures
  skim-cons.ts              entry point: source text → cons cells, spans, failures
  tests/skim.test.ts        the element suite
  tests/skim-cons.test.ts   the cons suite
  tests/skim-cons.property.test.ts  the cons suite's agreement with skim, and both entries' failure order, by property
```

There is no twin document. `twin-doc: none` was the recorded answer at Phase 0
step 0.2; the machine story lives in
[§ Execution phases](./DOCS.md#execution-phases) and the data story in this
document and [`./types.ts`](./types.ts).

## Navigation

- Up: [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
- Tier: [`../../../../lib/README.md`](../../../../lib/README.md) — the shared
  `lib/` tier.
- [`./DOCS.md`](./DOCS.md) — this module's architectural sketch and decisions.
- [`./types.ts`](./types.ts) — this module's contract in TypeScript.
- [`../lib/lexing/README.md`](../lib/lexing/README.md) — the lexical seam: the
  grammar, the escape table, the lexical refusal map, and the types this module
  imports rather than declares.
- [`../reading/README.md`](../reading/README.md) — the sibling member, and the
  other picture of the same source text.
