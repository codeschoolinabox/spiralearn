<!-- cspell:ignore scheming datums -->
<!-- cspell:ignore quasiquote unquote -->

# reading — Architecture & Decisions

Vocabulary: [README.md § Ubiquitous language](./README.md#ubiquitous-language).
The refusal map:
[README.md § Edge cases](./README.md#edge-cases-the-refusal-map). The
operational model a holder predicts against:
[notional-machine.md](./notional-machine.md). Identity, ownership and lifetime
of the shapes below: [data-model.md](./data-model.md). The dependency-direction
exemplar this module follows (own your contract; consumers re-map):
[`../../../../lib/local-llm/DOCS.md`](../../../../lib/local-llm/DOCS.md).

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

The module is a **drain machine in two stages behind one entry, and only the
second stage lives here**. The first reads characters and knows nothing of
structure — it is [`../lib/lexing/`](../lib/lexing/DOCS.md), a sub-tier this
module shares with `skimming/`; the second assembles structure and reads no
characters. The seam between them is a module boundary, which is why the shape
crossing it is declared below the seam rather than in this directory's
`types.ts`. That separation is not an implementation convenience — it is what
makes the failure list trustworthy, and it is visible from outside: an
unterminated string swallowing an open delimiter yields one failure rather than
two, because the stage that would have opened a frame never sees the delimiter.
Everything is pure and synchronous; there is no I/O, no clock, no randomness and
no state between calls. **No foreign code runs at all** — there is no injection
point and nothing to configure — so the module's purity is structural rather
than promised, and the result is frozen with no exception anywhere.

## Execution phases

1. **Scan** (sync, pure, total after its guard) — **not this module's stage**;
   it is `scan` from [`../lib/lexing/`](../lib/lexing/DOCS.md), called here.
   Input: the raw source text. Output: a sequence of tokens each carrying its
   own span, plus the lexical failures found along the way. **Holds no
   structural knowledge**: it does not match delimiters, does not know what a
   datum is, and cannot tell a balanced source from an unbalanced one. Its
   internal behaviour — comment handling, fault recovery, the escape table — is
   stated once, below the seam, and is **not** restated here; what this module
   depends on is the published guarantee: **total**, so a failure never
   truncates the token sequence, and both lists that come back are complete. A
   datum comment survives as a bare marker, because where the datum it discards
   ends is a structural question that stage cannot answer. **That is a
   consequence of the seam's own ignorance, not an accommodation of this
   module** —
   [`../lib/lexing/DOCS.md` § Out of scope](../lib/lexing/DOCS.md#out-of-scope--and-what-the-caller-owns-instead)
   rules accommodations out, and both consumers receive the marker and answer
   the structural question their own way.

2. **Build** (sync, pure, total) — input: the token sequence and the source's
   length. Output: the datum graph, every datum's path and span, and the
   structural failures. **Reads no characters** — every span it records was
   measured by the previous stage. It opens a frame on an open delimiter, closes
   one on a matching close, resolves a dot into an improper tail **or refuses
   one that could not become a tail**, expands each abbreviation into its
   two-element list, discards the datum a marker precedes, and **builds each
   atom at the moment it is placed** by copying its token's kind and lexeme —
   five kinds straight through, plus the four abbreviation symbols, minted from
   a fixed expansion table because their token is an `'abbreviation'` whose
   lexeme is the prefix character. A datum-comment marker puts the builder into
   a **discard mode** for exactly one datum: it tracks that datum's extent by
   the same frame and prefix rules as any other, so it knows where the discarded
   form ends, and it suppresses **placement**: nothing it builds for discarded
   text ever reaches a result, while a malformed commented form still reports
   its own structural fault. The claim is about what is PUBLISHED, not about
   what is allocated — an earlier wording said no atom or cell was allocated at
   all, and that is not achievable: a marker discards the next datum the builder
   COMPLETES, and a datum's extent is not known until it has been built (human
   ruling 2026-09-18, after the claim was measured false). A structural fault is
   recorded and the build continues. **It also freezes each cell and each atom
   as it places it** — this stage is the only one that knows which objects are
   its own, and since no foreign value ever enters the graph, "only what it
   made" and "everything" name the same set.

3. **Index** (sync, pure) — input: the path-and-span record **carrying each
   datum's written-or-structural mark**, and the source's length. Output: the
   offset index, one slot per source character, holding the deepest written
   datum reaching that character or nothing. An inversion, not a new authority:
   it adds nothing the previous stage did not already know, and exists to spare
   every consumer the same traversal. The mark is named because without it this
   phase cannot do its job: writtenness is not recoverable from a path or a
   span, since a literally written `()` in tail position sits at a
   structural-looking path and an abbreviation's pair begins at exactly its
   `car`'s start. It is internal to the structural stage and crosses no
   published boundary — the record a consumer receives is spans keyed by path,
   and nothing more (human ruling 2026-09-16).

4. **Settle** (sync, pure) — input: both failure lists and everything built.
   Output: exactly one arm. With no failure recorded, the datums and both
   projections — this phase freezes the **containers** it publishes; the cells
   inside were already frozen where they were made. With any failure recorded,
   the merged failure list in source order and **nothing else** — every datum
   built along the way is discarded here.

**Build and Index both run inside the structural stage**, and Index leaves with
Build's product rather than separately: that stage is the only one holding paths
and spans at the same time, so it publishes both projections together. Scan is
the lexical stage's. **Settle is the entry's, and it is the only phase neither
stage is capable of performing** — lexing never sees a structural failure and
building never sees a lexical one, so neither can produce the contractual source
order, and the entry is where the module's two failure vocabularies meet. Four
phases over two stages and one entry, because a phase is a responsibility and a
stage is a boundary.

**Phases are cited by name, never by number** — a deleted phase renumbers every
one after it, and a numbered cross-reference in another file goes stale without
a word of warning. This has happened once here already.

## Data flow

```mermaid
flowchart TD
    source[("raw source text<br/>one string, complete")]
    source -->|"scan every character, pure<br/>no structural knowledge, never stops early<br/>every position measured here, once"| tokens[("token sequence, each with its span<br/>+ lexical failures")]
    tokens -->|"fold into datums, pure — frames, dotted tails,<br/>abbreviation expansion, datum-comment discard;<br/>each atom built from its token's kind and lexeme;<br/>positions copied, never computed"| graph[("datum graph + every datum's by-path span,<br/>each marked written or structural<br/>+ structural failures")]
    graph -->|"invert, pure — deepest datum MARKED WRITTEN wins"| index[("by-offset — one slot per source character,<br/>holes where no written datum reaches")]
    source -.->|"sizes the index; its characters are never read here"| index
    graph -->|"the written/structural mark is dropped here —<br/>it crosses no published boundary"| outcome[("datums + spans keyed by path + by-offset<br/>+ structural failures")]
    tokens -->|"lexical failures carried past the fold, untouched"| gate
    outcome --> gate{"was any failure recorded,<br/>in either stage?"}
    index --> outcome
    gate -->|"none"| success[("datum sequence with both projections —<br/>frozen throughout, with no exception")]
    gate -->|"one or more — merge in source order,<br/>discard every datum and span built"| refusal[("failure list — non-empty,<br/>each cause with its span")]
```

The **result** has two arms and no third, and the gate is the only place the two
failure lists meet — which is why the lexical thread is drawn reaching it past
the fold rather than through it: the structural stage receives tokens, not the
lexical stage's failures, so those failures travel beside it and join only here.
(The _function_ has one more exit than the result does: a malformed call throws,
at the boundary, before any of this runs.) A lexical fault and a structural
fault are found by different stages, at different times, against different
inputs — and a consumer sees one list in one order, which is what the merge at
the gate is for. Nothing short-circuits toward either exit: both stages run to
the end of their input whatever they find, so the gate is reached by the same
path for a clean source and a broken one, and the only difference is what it has
to hand over.

## Structural constraints

- **The two stages are separated by what they may know, not by length.** Lexing
  may not consult structure and building may not consult characters. This is
  load-bearing: it is the reason an unterminated string swallowing an open
  delimiter produces one failure and not two, and the reason a malformed
  commented-out form still reports its own fault rather than being silently
  swallowed. A helper that let either stage reach across would be a defect even
  if every test still passed.
- **Both stages and the index are iterative.** Nesting depth is bounded by
  memory, not by a call stack, so there is no depth at which behavior changes
  and no too-deep cause to report. A recursive-descent build would make the
  depth ceiling a property of the runtime rather than the contract.
- **An atom is built at one identified point** — leaf placement inside building
  — and nowhere else, save the four abbreviation symbols, minted at a second
  site from a fixed table. Building it is a copy, not a computation: the token's
  kind becomes `k` and its lexeme becomes `l`, and the minted symbols are the
  sole exception, having no atom token to copy from. Nothing classifies a second
  time, which is what keeps building's ignorance of characters honest — a stage
  that re-derived a kind from a lexeme's first character would be reading
  characters by another name. Selecting which five of the ten token kinds become
  atoms is **dispatch over a closed set**, not classification; what would be a
  second classification is deriving a kind from a lexeme's characters. **The
  narrowing is exhaustive over the token vocabulary and takes no cast** — a
  token kind must flow visibly into an atom kind, so a rename in either
  vocabulary is a compile error at the copy site. A cast, a string-keyed table
  or a membership test would each silence that, and each would falsify the
  cannot-drift-unnoticed claim the contract makes to consumers.
- **Everything published is frozen, and some of what is published arrived from
  outside this module** (human ruling 2026-09-17; re-authored the same day, when
  the lexical stage moved down a tier). The rule used to be "each stage freezes
  only what it made", and its whole purpose was to keep the module's hands off a
  foreign value. **It once narrowed to "nothing from outside the module is ever
  frozen, because nothing from outside the module ever arrives" — and that is
  now false**: every span and every failure in a result was measured by
  [`../lib/lexing/`](../lib/lexing/DOCS.md), which **freezes nothing on
  purpose**, so objects from outside both arrive and get frozen here. There is
  still no exception set, and the reason is narrower than it was: nothing
  **foreign to the region** arrives, and what does arrive comes with a published
  obligation to freeze it rather than a hope. Within that, freezing happens
  wherever it is cheapest — the structural stage freezes each cell and each atom
  as it places one, and the entry freezes what it publishes.
- **The constraint is on DEPTH, not on the shape of the loop: no freeze whose
  recursion depth is a function of the input; a freeze whose depth is a constant
  of the shape is unconstrained.** Iteration and recursion are the same act here
  — a deep freeze over the datum graph is forbidden however it is spelled,
  because the graph's depth is the source's nesting depth and nothing may put a
  call-stack ceiling on how deeply a source may nest. **Every cell and atom is
  therefore frozen where it is placed.**

  Everything else the module publishes has a depth its own type fixes: a span is
  a span and two positions, a failure is a failure and a span and two positions.
  The entry freezes each of those **completely**, per element, along with the
  four containers and the result object. **"Flat" is the wrong word for what is
  being carved out** — the by-path record is flat and its values are not, and a
  one-level freeze of a span leaves a consumer a mutable line number. The depth
  bound is what makes these safe, not their position in a container.

- **A list is folded from its tail, at frame close.** This falls directly out of
  freezing at construction: a frozen pair's cdr slot cannot be patched, so a
  list cannot be grown by appending to the pair before it. The builder holds a
  frame's elements until the close and then folds right-to-left, which is also
  why a frame is the thing the failure vocabulary names when one never closes.
- **Reading is all-or-nothing at the gate, and recovery happens before it.**
  Datums are built past a failure so more failures can be found, and are
  discarded. The two are not in tension: recovery serves the failure list, never
  the success arm.
- **No repair, ever.** No missing delimiter is inserted, no intended one is
  guessed, and no source is re-read under a different assumption. A consumer
  that wants a single friendly message from six unclosed-list failures decides
  that itself.
- **The offset index is holey by construction and must be sized from the
  source.** Whitespace between forms and comment text belong to no datum, and a
  source ending in either ends in a hole — so an index built by appending stops
  short of the source's length. Structural datums are deliberately absent from
  it; including them would make the closing delimiter of a list resolve to the
  list's own suffix.
- **A malformed call fails loudly; a malformed source never does.** The source's
  type is the module's only **checkable precondition** — there is exactly one,
  because `read` takes exactly one argument — and it is checked before any
  character is read. Everything a source can do wrong is a returned value. A
  defensive assertion on an internal invariant is a different thing and does not
  count against this: it forecloses a fault no type can express, and deleting
  one to satisfy this bullet would trade a test failure for a hung process.
- **Each stage guards its own input, because each is separately importable.**
  The entry checks the source's type and the lexical stage checks it again. The
  two guards check the same value and buy different things, which is why both
  stay: without the entry's, a malformed call to `read` would answer with the
  lexical stage's message and name a file the caller never called; without the
  lexical stage's, a consumer importing it directly gets an undirected
  `TypeError` from somewhere inside the scan loop. **The structural stage guards
  its scalar and not its sequence.** Its two inputs are not alike: checking a
  token sequence is an O(n) shape walk rather than a boundary type check, so it
  is not done and a malformed direct call with a bad sequence is undefined
  behaviour; the source's length is one comparison, and it sizes an invariant no
  type can express — the offset index is as long as the source, never as long as
  the last datum — so a wrong value there produces a malformed projection
  silently. That is exactly what the defensive-assertion carve-out above is for.
- **Positions are measured once, while characters are being read, and are only
  ever copied thereafter.** A structural datum's span — a suffix pair's, a
  terminator's, an abbreviation pair's — is assembled from positions the lexical
  stage already measured. There is no offset-to-position computation on the
  structural side, and needing one would mean the seam had been crossed. This is
  the specific path by which the separation above gets broken silently, because
  "I need a line and column for offset _n_" is the most natural reason to reach
  for the source from inside the fold.
- **The two ignorances are enforced differently, and both are checkable.**
  Building's ignorance of characters is enforced by its inputs — the source is
  not a parameter, so a violation cannot compile without an inter-file change.
  **Lexing's** ignorance of structure is enforced by an oracle, and the oracle
  is stated at the level it holds at, because an earlier wording stated it at
  the wrong one. At the **lexical** level both sources yield **one** failure and
  differ only in tokens: `"foo (bar` is one `unterminated-string` and **zero**
  tokens; `(foo "bar)` is one `unterminated-string` and **two** tokens that
  still surface [measured: `scan()` on both]. The **1-versus-2 asymmetry is
  `read`'s, not lexing's** — it appears only where a structural cause can be
  constructed, which is one level up — and its test is `read.test.ts` §
  exceptions, currently skipped against an unimplemented `read`. The previous
  sentence here read _a source where a string swallows an open delimiter must
  yield one failure, and one where a string swallows a close must yield two_
  under the heading of scanning's ignorance, which asked the lexical stage for a
  number only the composition produces.
- **The two stages are separate MODULES, each separately tested against real
  inputs** (human ruling 2026-09-16 for the split; 2026-09-17 for the move down
  into `../lib/lexing/`). The 2026-09-16 ruling departed from the house rule
  that a new file needs two or more call sites; **that departure now covers one
  file rather than two** — `build.ts`, which has a single caller. The lexical
  half needs the argument no longer: it has two importers in two modules, which
  is the ordinary rule rather than an exception to it. The price is still the
  point and it went up: the shape crossing between them is a governed contract,
  reshaping it means rewriting **three** test suites rather than two, and it is
  now a **cross-module** event requiring a check-in, not an inter-file one.
  [`README.md` § Where this sits](./README.md#where-this-sits) carries the full
  accounting.
- **A datum path is a literal access path.** The structural stage emits
  positional segments — the sequence index, then one pair slot per step, `0` for
  a car and `1` for a cdr — so nothing in this module and nothing in a consumer
  translates a path into a walk. That is a property consumers execute against,
  not a private naming convention, which is why it is a constraint here rather
  than a note in the glossary. It carries one obligation the grammar cannot
  express: a resolver must confirm each node is a pair before descending, which
  is what the published pair narrowing exists for. A stale path now **misses** —
  an atom is a record, so indexing into one reads `undefined` — where under the
  retired spelling it answered with a character, because a symbol was a bare JS
  string and a JS string takes a numeric index (human ruling 2026-09-17).
- **Two narrowings are published beside the pipeline and are no part of it.**
  Neither runs during a read; both exist because a consumer walking a datum
  needs them and the naive spelling is wrong in a way nothing reports. The
  atom's is a **positive** test rather than an `else`, so a third datum shape —
  a Scheme vector has an obvious home in this union — fails at every call site
  instead of being absorbed into the atom branch and read as a kind and a
  lexeme.
- **Failure ordering is part of the contract**, not an artifact of which stage
  ran first: span start, then span end, then lexing's before building's. That
  binds the structural stage's own list too, not only the merge: unwinding a
  frame stack finds the innermost unclosed open first, and `(((` must still
  report its three failures at offsets 0, 1, 2.
- **A published index keyed by a path is built on a null prototype** (human
  ruling 2026-09-17). `Object.create(null)`, so a path a member never minted
  reads as `undefined` rather than as an inherited `toString`. The keys are
  machine-minted, but a consumer may hold an arbitrary string — one read out of
  a DOM attribute, say — and a `Record` lookup is the only published place a
  member can hand back something it never put there; on a plain object literal
  the lookup returns a function typed as a span and the crash lands a frame
  later on `.start` [measured: `node -e "console.log(typeof ({})['toString'])"`
  → `function`]. It reaches `SpansByPath`, which both members declare, and
  nothing else today — `PathsByOffset` is an array rather than a `Record`, so no
  key of a caller's can reach it.

  **The rule was stated ahead of either member implementing it.** `skimming/`
  ships it on both surfaces. `reading/` shipped it in `4f4b661a`. The
  alternative considered and rejected was recording the divergence as permanent:
  it would have made "assume neither" a standing cost on every consumer holding
  both, to save one line.

## Out of scope

- **Evaluation, in every form** — nothing here applies a procedure, resolves a
  binding, or runs anything. An evaluator is a future sibling in this region.
- **Special-form recognition and the code/data question** — a list beginning
  with `define` is a list. Whether a datum is treated as code is settled at
  evaluation time by machinery that knows about shadowing and macros.
- **Macro expansion** — the abbreviations have one fixed expansion each and are
  the complete set; no user-defined transformer runs.
- **Numeric semantics** — exactness, magnitude and the rest of the tower are a
  consumer's. This module classifies a lexeme, publishes the classification, and
  hands over the text unchanged.
- **Turning an atom into a value** — `{ k: 'integer', l: '42' }` is where the
  reader stops. Nothing here decides whether that numeral becomes a double, an
  exact rational or a bignum.
- **Carrying the source** — a result does not include the string it was read
  from, so a consumer resolving a **span** must still hold it. An atom's own
  text is the one exception and is not a general one: `l` is the atom's text,
  not the source's, and for a string literal it is decoded rather than verbatim.
- **Printing** — nothing turns a datum back into text.
- **Interning, and anything `eq?` rests on** — every atom is allocated fresh, so
  two occurrences of one symbol are two records. A consumer whose Scheme needs
  interned names does that on ingest, from `l`;
  [data-model.md § Identity](./data-model.md#identity--what-makes-two-values-the-same)
  carries the full statement.
- **The resource budget** — reading is linear in the source's LENGTH, quadratic
  in its NESTING DEPTH, and nothing is capped, so a caller feeding unbounded or
  untrusted input owns that budget. The quadratic term is the by-path
  projection's contract rather than an implementation's choice: a path carries
  its whole route, so a `d`-deep chain's keys total Θ(`d`²) characters and no
  implementation can emit them in less (human ruling 2026-09-18, narrowing an
  unqualified "linear in the source" that the by-path implementation measured
  false). [`README.md` § Design commitments](./README.md#design-commitments)
  carries the full statement and the numbers.
- **A consumer's serializer ceiling** — the iterative-stages bound is the
  reader's own. A long list is as deep as it is long, so serializing one meets
  whatever recursion ceiling the consumer's engine has, and the atom record
  lowered that ceiling by an object per element.
- **Incremental or re-entrant reading** — one call, one whole source, one
  answer. There is no port, no held position, and no end-of-file object.
- **Re-establishing a persisted path against a later read.** A path is a string
  a consumer may keep; what it names changes the moment the source does, and a
  lookup against the wrong read succeeds silently with a span for a different
  datum. The module neither versions a path nor detects a stale one.
- **Checking that a span and a source belong together.** The offset index's
  length equals the source's, which makes the check one comparison — but the
  module does not perform it, because it does not carry the source to compare
  against.
- **Awaiting anything.** Every stage is synchronous and nothing can make one
  otherwise: with no injection point, a caller has no way to introduce a
  promise, I/O or a clock into a read.

## Related

- [`./README.md`](./README.md) — what this module is: the boundary, the
  ubiquitous language, the refusal map, the design commitments.
- [`./notional-machine.md`](./notional-machine.md) — the machine twin.
- [`./data-model.md`](./data-model.md) — the data twin.
- [`./types.ts`](./types.ts) — the contract in TypeScript.
- [`./is-pair.ts`](./is-pair.ts) and [`./is-atom.ts`](./is-atom.ts) — the two
  published narrowings, no part of `read`.
- [`../lib/lexing/DOCS.md`](../lib/lexing/DOCS.md) — the lexical stage this
  module calls, and the seam's own architecture.
- [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
- [`../../../../lib/local-llm/DOCS.md`](../../../../lib/local-llm/DOCS.md) — the
  sibling whose `ok`-discriminated result and refusal-map shape this module
  follows.
