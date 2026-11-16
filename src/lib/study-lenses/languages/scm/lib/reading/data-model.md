<!-- cspell:ignore scheming datums enliven enlivener enliveners -->
<!-- cspell:ignore recomputable subsetting entwining quasiquote unquote -->

# reading — Data Model

This document is the reader's **data twin** (`twin-doc: machine + data`, human
ruling 2026-09-16, given once the module began returning a span projection as
well as datums). Where the machine twin
([`notional-machine.md`](./notional-machine.md)) models what does the
processing, this document models what is processed: the shapes this module
produces, holds and hands on — their identity, their owners, their lifetimes,
which are ground truth and which are restatements, the invariants binding two
separately-held values at the same instant, and what is deliberately never
written down.

[`types.ts`](./types.ts) stays authoritative for each shape's structure and for
every illegal state a union forecloses; the `DOCS.md` data-flow diagram carries
the route; [`README.md`](./README.md) names the vocabulary. This document
carries what none of them can state. Its section set follows the designated
first instance
([`../../../js/embodiments/js/data-model.md`](../../../js/embodiments/js/data-model.md))
— no house menu is pinned, so the sections are one per owned concern.

## Identity — what makes two values the same

- **A datum's identity is its datum path.** The path is the only identity that
  crosses the boundary: a plain dot-delimited string, `postMessage`-safe,
  persistable, comparable. **A path names exactly one datum, and one datum has
  exactly one path** (human ruling 2026-09-17, reversing "the reverse is not a
  function" of 2026-09-16). Every atom is a freshly allocated record, so two
  occurrences of `foo` are two objects that compare equal and are not the same
  object; no two paths address one value any more. What changed is not the rule
  but the shape it described — the old claim was true because a symbol was a
  bare primitive string and an interning factory could hand one instance to two
  paths, and neither of those exists now.

  **Nothing here makes `eq?` hold, and nothing here is asked to.** A consumer
  whose Scheme needs interned symbols or shared numerals interns the lexeme
  itself, on ingest, using `k` to know what it is looking at. That is the same
  act as building a numeric model, and it belongs in the same place.

- **Two datums are the same value when they are structurally equal.** A pair is
  a two-element array, an atom is a two-field record, the empty list is `null`,
  and there is nothing else — so two datums read from different sources, at
  different offsets, in different calls, compare equal exactly when they stand
  for the same Scheme datum. `(1 . (2 3))` equals `(1 2 3)`; `1` does not equal
  `1.0`, because they were not written the same way and the record says so.

  **This holds without qualification, which it did not before.** The earlier
  shape carried the property only "of the spine, and under the default
  enliveners": an injected factory could return a class instance, whose
  prototype `toStrictEqual` compares, or an object carrying a source position,
  putting locations back on the datums the commitment kept them off. With no
  injection point the qualifier is gone, and `toStrictEqual` is a legitimate
  oracle for the whole graph rather than for its spine.

- **Within one read, object identity is real but carries no meaning.** Each pair
  is allocated once and reachable by exactly one path; nothing dedupes
  structurally identical sublists. Across two reads **no identity holds**, even
  for byte-identical source — each call allocates a fresh graph.
- **A failure's identity is its cause and its span together.** Failures carry no
  id and no ordinal; two failures with the same cause at the same span would be
  the same failure, and the machine never produces one twice.
- **A place's identity is a character offset** into the one source string — the
  module's single position currency. Line and column are a **restatement** of an
  offset, carried on every span so a consumer can render without re-scanning,
  never a second identity.
- **A token's identity is its index** in the lexical stage's output. Internal:
  no token identity crosses into a result, and no published shape refers to one.

## Ownership — who holds each shape

The returned result is the sole holder of everything it publishes; ownership
here means sole reference, not authorship:

- **Owned and frozen — which is everything published, with no exception**: the
  result object itself, the pairs of the datum graph, every atom record, the
  by-path record, the by-offset array, the failure list, every failure, every
  span object, and every position object inside one. Most are allocated fresh in
  the call that publishes them — but **the spans and the failures are not, so
  objects from outside this module both arrive and get frozen here**: every one
  was measured by [`../lib/lexing/`](../lib/lexing/README.md), which freezes
  nothing on purpose. There is still no exception set, and the reason is
  narrower than authorship: nothing **foreign to the region** arrives, and what
  does arrive comes with a published obligation to freeze it rather than a hope
  (human ruling 2026-09-17). So freezing happens wherever it is cheapest rather
  than wherever a value was made, bounded by one rule: **no freeze whose
  recursion depth is a function of the input.** The structural stage freezes
  each cell and each atom as it places one, because the graph's depth is the
  source's. The entry freezes the result object, the four containers, and —
  completely, per element, at a depth its type fixes — every span in the by-path
  record and every failure in the merged list, each of which holds a span and
  two position objects a one-level freeze would leave mutable.
- **Never held at all**: the token sequence and the builder's frame stack. Both
  exist between the two stages and reach no result. **The token sequence is not
  this module's to begin with** — it arrives from
  [`../lib/lexing/`](../lib/lexing/README.md), which freezes nothing, so the
  spans and failures inside it ARE held: this module owns and freezes every one
  it publishes. Owning what you did not allocate is the whole content of that
  seam, and `skimming/` owns the same objects from the same call.
- **Not held, and not returned either — the source.** The module reads the
  caller's string and retains no reference to it. **A result does not carry its
  source**, so a consumer resolving a span to text must still be holding the
  string it passed in. The asymmetry with the projection is deliberate and is
  now partial rather than total: the spans are published, the string they index
  is not, and an atom's own text is — so recovering _an atom's_ lexeme needs no
  source, while recovering the text under any other span does.

## Lifetime — one call, one result

Every published shape is born in one `read()` call and lives exactly as long as
the caller keeps the result. Nothing has a teardown, because replacement is
wholesale: the next call allocates a new result and the old one is released.
There is no module-level cache, no memo, no history, and no cross-call channel
of any kind — one read knows nothing of another.

One thing outlives a result, and it is the caller's:

- **A persisted datum path.** Its meaning must be re-established against a later
  read, never assumed: the same path string names a different datum the moment
  the source changes, and nothing in the string says which read it came from.

Nothing else does. The earlier shape had a second — whatever a caller's factory
returned, which the caller could intern and keep — and deleting the injection
point deleted it, which is also what lets the freeze below be unconditional.

## Ground truth and restatement

Which shapes carry an authority's own reading, and which the module could
recompute:

- **Given**: the source string, and nothing else. There is no configuration to
  restate, and **the result restates the source in part** (human ruling
  2026-09-17): every atom carries the lexeme it was built from. The earlier
  shape restated neither, and made a result's usefulness conditional on a string
  the result does not carry.
- **The module's ground truth**: the datum sequence, every atom's kind and
  lexeme, the failure list, and the spans of **written** datums. Those spans are
  the load-bearing case. **Lexing measures each token against the one source —
  from a module one level down, which is where every position in a result is
  actually produced** — and building assembles a datum span from the token spans
  it is handed; either way a span is **not recoverable from the datums**,
  because a datum carries no trace of _where_ it came from even though an atom
  carries _what_ it came from. That is the whole reason the projection has to be
  published by this stage rather than derived by a later one — `read` is the
  only place that ever sees text and structure at the same time.
- **An atom's kind is ground truth of a narrow kind, and the narrowness is the
  point.** `k` asserts that the lexical stage classified this run of characters
  this way. It asserts nothing about what the text _means_:
  `{ k: 'integer', l: '1' }` says a numeral was written, not which number it
  denotes, and a consumer that builds the wrong number from it builds it without
  help or hindrance from here.
- **Recomputable restatements**, of which there are two kinds, and the
  written/structural split is what separates them. A **structural** datum's span
  is computed from its children — car's start to last element's end, or
  zero-width at the end of its sibling car — so given the shape and the written
  spans it is re-derivable, exactly as a path is. **By-offset** is an inversion
  of by-path over the source's length; any consumer holding by-path and the
  source could rebuild it, and it is published only to spare every consumer the
  same traversal.
- **By-path is therefore authored as a whole rather than restated**, because it
  mixes the two: its paths are recomputable, its structural spans are
  recomputable, and its written spans are ground truth measured against a source
  the result carries only in pieces.

## Invariants binding separately-held values at the same instant

The type system cannot state these; the stages enforce them:

- **Co-derivation.** Every key in by-path resolves by walking the datum
  sequence, and every datum reachable by walking has a key. The two are built in
  one pass by the same stage, which is why neither can drift from the other.
- **Key subsetting.** Every path appearing as a by-offset value resolves in
  by-path. The converse does not hold and must not be assumed: structural datums
  and the zero-width terminator are in by-path and deliberately absent from
  by-offset.
- **Index sizing — the home of this rule; the README and the machine twin
  restate it in their own registers and defer here.** By-offset has exactly one
  slot per source character. Unlike the node index this vocabulary comes from —
  where a hole is a defect, because a Program node covers the whole source —
  **holes are legal and expected here**: whitespace between forms and comment
  text belong to no datum, and a datum sequence has no root datum to play that
  part. Two consequences the stages carry rather than inherit: the element type
  is written `DatumPath | undefined` by hand, since this tsconfig does not set
  `noUncheckedIndexedAccess`; and the array's length is set from the source's,
  never from the last datum — a source ending in whitespace or a comment ends in
  a hole, so an index built by appending stops short.
- **Span well-formedness.** For every span, `start <= end`, both lie within
  `[0, source.length]`, the start position restates the start offset and the end
  position restates the end.
- **Containment.** A datum's span contains the span of every datum beneath it,
  the zero-width terminator included — which is why that terminator is anchored
  at the end of its sibling `car` rather than at the closing delimiter (human
  ruling 2026-09-16) — where "that terminator" means the one a close delimiter
  synthesizes, a literally written `()` in tail position being a written datum
  that keeps its own span. Anchored at the delimiter it would sit outside its
  parent whenever anything separates the last element from the close, and
  `(1 2 )` would falsify this line. Anchoring it at the end of its PARENT'S span
  keeps containment and is therefore not caught here — the two rules name the
  same offset for every list of two or more elements — but for a list of exactly
  one the terminator's parent is the written head pair, so `(1)` would place it
  at 3, just past the close, which is the placement this bullet's first sentence
  rejects. Containment is what makes deepest-wins well-defined; a violation
  would make by-offset ambiguous rather than merely wrong.
- **Positions restate one source.** Every line and column on every span was
  computed against the same string the offsets index. A span assembled from two
  reads would satisfy the type and break this.
- **Every atom built from an atom token restates that token.** Its `k` and `l`
  are copied from one token — the same token whose span became that atom's
  by-path entry — and neither is recomputed, adjusted, or derived from the
  other. Building reads no characters, so it has nothing to re-classify _from_;
  this is what that ignorance buys, and it is why a consumer can trust `k` as
  the lexical stage's own reading rather than as a second opinion.

  **The four abbreviation symbols are the exception, and the only one.** `'a`
  scans to an `abbreviation` token whose lexeme is the apostrophe, and the atom
  the builder places is `{ k: 'symbol', l: 'quote' }` — both fields minted from
  a fixed expansion table, neither copied. The set relation atom-kind ⊂
  token-kind survives it; the copying mechanism does not, and stating the
  invariant without this carve-out would put a falsehood into every suite
  written against this document.

- **A transform preserves the paths, or the projections die with it.** A
  consumer that turns atoms into its own values builds a **second** graph, and
  every key in by-path addresses the first. Replacing atoms in place keeps both
  projections valid; reshaping the spine invalidates them wholesale, and this
  module cannot detect that it happened. Under the retired seam this was
  structural rather than an obligation — a value was made at the moment its atom
  was placed, so it landed at exactly the recorded path. Deleting the seam moved
  a guarantee into a consumer's hands, and this line is where that is said.

- **A wrap cascades and a discard stops.** The five prefix forms share one
  pending stack, and they differ in what they do with the datum they take. The
  four abbreviations WRAP: each produces a new datum, which the next prefix on
  the stack then takes, so `''a` is quote of quote of `a` — every pending prefix
  is spent on one datum. `#;` DISCARDS: it produces nothing, so the prefixes
  still on the stack have received nothing and keep waiting. `#;#;a b` therefore
  discards `a` **and** `b`, two datums rather than one twice.

  Three consequences the specific cases in `README.md` § Edge cases do not
  reach. A prefix outside a discard survives it — in `#;#;(a)(b) c` the outer
  marker takes `(b)` after the inner one has taken `(a)`, so a frame that adopts
  prefixes must hand back whatever did not get its turn. A wrap before a discard
  still reaches past it: `('#;a b)` reads as `(quote b)`, the quote skipping the
  commented datum the way R7RS treats a datum comment as atmosphere. And the
  rule is stated here because no datum the suite places forces it — an
  independent wrap stack beside a discard counter satisfies every test that
  places a datum, discarding being idempotent and order-free (human ruling
  2026-09-18); only a dot reached while prefixes wait, which refuses them in
  stack order, tells the two apart.

  A dot is no datum: it spends the stack as a datum would, and fails — from the
  top, each wrap refused, the first discard refused and the cascade stopping —
  so whatever lies below keeps waiting, the same reach-past `('#;a b)` shows,
  and the one consequence `README.md` § Edge cases now reaches (`#; #; . a b`,
  `' #; . a`) (human ruling 2026-11-15).

## What is never written down

Stated positively — these exist only between two points, and are part of the
contract precisely because no artifact shows them:

- **The token sequence.** The lexical stage's whole output exists only between
  the two stages. It is never frozen, never published, and no published shape
  refers to a token. Its TYPE, by contrast, is exported — from
  **`../lib/lexing/types.ts`**, not from this directory's. The shape crosses
  three files in two modules, so it cannot be file-local, and **where it lives
  is no longer this module's ruling to make**:
  [`README.md` § Where this sits](./README.md#where-this-sits) records the
  earlier one — _it settles where that shape lives: in `types.ts`, exported_,
  meaning this directory's — as **overturned** (2026-09-17). The premise
  survives; only the directory changed.
- **The frame stack.** The builder's record of what is still open never leaves
  building; an unclosed frame becomes a failure, and the stack itself is
  discarded. **Each frame holds more than its elements** — the open delimiter's
  own token, the prefixes it adopted, and the first `.` that arrived in it — one
  still to be judged, or one already refused where it stood. The dot is held as
  its TOKEN rather than as a flag, because whether it earned a tail is not known
  until the frame closes and the failure it may become is located at the dot's
  own characters. **One genuine boolean sits beside it** — whether a dot in it
  was already refused where it stood, a second dot or one a prefix was waiting
  at — which is what keeps the close from reporting a dot that was already
  reported; it is the frame's only field that is a fact about what has already
  been said rather than about what is still open. None of that is published: a
  refused dot leaves a `misplaced-dot` and a proper list, and nothing else
  records that a dot was ever there.
- **The located record, and the written/structural mark it carries.** Building
  folds a record — each datum with its span, its mark, and its two children —
  rather than a bare datum, because the mark is recoverable from nothing that is
  published: a written `()` in tail position sits at a structural-looking path,
  and an abbreviation's pair begins at exactly its `car`'s start. It cannot live
  on the datum either. The empty list is `null`, which cannot key a `WeakMap`,
  and every `null` in a graph is the same value — while `(1)`'s synthesized
  terminator and `(1 . ())`'s written `()` occupy the SAME path with different
  spans and different marks. The record is never frozen, is born and discarded
  inside one call, and what a consumer receives is spans keyed by path and
  nothing more (human rulings 2026-09-16 for the mark, 2026-09-18 for the
  record's shape). [`DOCS.md` § Execution phases](./DOCS.md#execution-phases)
  names it as Index's input.
- **A lexeme that reached no atom.** Lexing produces one for every token,
  including those a datum comment discards and those a failing read throws away;
  only a lexeme that is placed survives, on its atom. **The lexeme of a placed
  atom is written down** (human ruling 2026-09-17, replacing "handed to an
  enlivener and dropped") — it is the atom's second field, and it is why the
  original text of an atom is recoverable without the source **in every case but
  two**: a string atom carries **decoded** content, so the four characters of
  `"a\nb"` cannot reproduce the six that were written, and the four synthesized
  abbreviation symbols carry their expansion name where the source holds a
  single prefix character. Every other atom — including every symbol the source
  actually spells — carries its text verbatim.
- **Recovered datums from a failing read.** Building constructs datums past a
  failure in order to keep finding more, and every one is discarded at settling,
  along with every span recorded for it. They are real, they are built, and no
  artifact ever shows them.
- **Anything at all, across calls.** No cache, no memo, no interning table of
  the module's own.

## Illegal states — foreclosed, and left representable

`types.ts` forecloses what a union can: `ok` discriminates the two arms, so a
result cannot carry datums and failures together, and the failure arm's list is
a non-empty tuple, so a refusal with no stated cause is a compile error.

The reachable-illegal states deliberately left representable, and why:

- **A by-path whose keys do not match the datum graph.** Expressing the
  correspondence in types would require a dependent type over the datum shape;
  the builder is the single writer and the co-derivation invariant lives there.
- **A by-offset entry naming a path absent from by-path**, and **a by-offset
  array whose length differs from the source's.** Same reason: both are
  relations between two separately-typed values.
- **A span whose end precedes its start**, or whose positions restate different
  offsets. A branded well-formed-span type would cost every construction site a
  conversion for an error only the module itself could make.
- **A `Pair` where a `DatumSequence` is expected.** A two-element array
  satisfies `readonly Datum[]`, so the compiler accepts a pair anywhere a
  sequence is asked for, and neither `Array.isArray` nor `isPair` can separate
  them at runtime — both answer yes to a sequence of two. Under the two-key
  spelling the types forbade it. Left representable because the sequence arrives
  under exactly one name and the convention is that a walk starts from an
  element of it, never from it — but the compiler no longer enforces that, the
  published guards cannot either, and this list exists to say so.
- **A datum path that does not parse**, or names a step no datum has.
  `DatumPath` is a `string`, so any string typechecks as a key; a branded or
  templated path type would buy compile-time rejection of a literal typo and
  nothing against the case that matters, which is a path persisted from an
  earlier read. The lookup's `SourceSpan | undefined` result is where that is
  actually handled.
- **A datum span that does not contain its children's.** The stages enforce
  containment; expressing it would need a dependent type over the datum shape.
  It is listed because the invariant above is a claim about behavior, not one
  the compiler checks — and a span rule that anchored the terminator wrongly
  would produce this state rather than merely permit it.
- **An atom whose kind and lexeme disagree** — `{ k: 'integer', l: 'foo' }` is
  representable and means nothing. The stages cannot produce one: for every atom
  built from an atom token, `k` and `l` are copied from that one token, which
  lexing classified from those very characters; and the four abbreviation
  symbols, the only atoms built from no atom token, are minted from a fixed
  expansion table that pairs `'symbol'` with `quote`, `quasiquote`, `unquote`
  and `unquote-splicing` and admits nothing else. Consistent by construction
  either way, rather than by check. Expressing it in types would need a
  dependent type over five lexeme grammars, and would re-state inside the
  contract what the lexical stage already decided. Listed because a hand-written
  test literal **can** reach it, and a suite is where one will appear first.

## Navigation

- [`README.md`](./README.md) — the domain model, the refusal map, and the
  glossary that names every shape this document models.
- [`notional-machine.md`](./notional-machine.md) — the machine twin: what does
  the processing.
- [`types.ts`](./types.ts) — each shape's structure, and the illegal states the
  unions foreclose.
- [`DOCS.md`](./DOCS.md) — the architectural sketch and the data-flow route
  these shapes travel.
