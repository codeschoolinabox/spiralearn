<!-- cspell:ignore scheming datums enliven enlivened enlivener enliveners -->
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
([`../../../embody/data-model.md`](../../../embody/data-model.md)) — no house
menu is pinned, so the sections are one per owned concern.

## Identity — what makes two values the same

- **A datum's identity is its datum path.** The path is the only identity that
  crosses the boundary: a plain dot-delimited string, `postMessage`-safe,
  persistable, comparable. A path names exactly one datum. **The reverse is not
  a function** — two paths can address the same JS value, and that is by design
  rather than by accident: under the default enliveners two occurrences of `foo`
  are the same primitive string, and an interning numeric enlivener returns one
  instance for two numerals precisely so `eq?` holds. A path-keyed consumer
  never meets a collision; an identity-keyed one meets them immediately and must
  tolerate it.
- **Two datums are the same value when they are structurally equal — of the
  spine, and under the default enliveners.** A pair is a two-element array and
  nothing else, so two datums read from different sources, at different offsets,
  in different calls, compare equal when they stand for the same Scheme datum.
  That is the property the no-locations-on-datums commitment exists to protect,
  and it is what makes `toStrictEqual` a legitimate oracle for a suite that uses
  the defaults.

  **It stops at the leaves the moment a caller injects an enlivener**, and the
  module's own commitments are what make it stop. Returns are never validated,
  so an enlivener may hand back an object carrying a source position — putting
  locations back on the datums for that caller, which is exactly what the
  commitment forecloses everywhere it can reach. `toStrictEqual` compares
  prototypes, so class instances make equality depend on a constructor, which is
  not a fact about the Scheme datum. And interning cuts the other way from the
  entry above: a **non**-interning numeric enlivener leaves two equal numbers
  structurally equal but not `eq?`, so "the same value" means one thing
  structurally and another Scheme-semantically. With injected enliveners the
  leaves are the caller's values and the oracle is only as good as they are.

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
- **A token's identity is its index** in scanning's output. Internal: no token
  identity crosses into a result, and no published shape refers to one.

## Ownership — who holds each shape

The returned result is the sole holder of everything it publishes; ownership
here means sole reference, not authorship:

- **Owned and frozen**: the pairs of the datum graph, the by-path record, the
  by-offset array, the failure list, and every span object. All allocated fresh
  in the call that publishes them, held by nobody else, frozen together.
- **Held, never owned — the one foreign reference the graph reaches**: whatever
  an enlivener returned, the module's OWN default enliveners included. Nothing
  skips them by name, because nothing needs to: **each stage freezes only what
  it made, at the moment it makes it** — the structural stage freezes each cell
  as it places one, the entry freezes the containers it publishes, and neither
  is ever asked to freeze a value it did not construct. There is no deep-freeze
  traversal to give an exception set to. So a default string box arrives
  unfrozen like an injected value would, and the rule needs no list of
  exceptions to cross the seam. Whatever comes out of an enlivener is the
  enlivener's.
- **Never held at all**: the token sequence and the builder's frame stack. Both
  exist between the two stages and reach no result.
- **Not held, and not returned either — the source.** The module reads the
  caller's string and retains no reference to it. **A result does not carry its
  source**, so a consumer resolving a span to text must still be holding the
  string it passed in. This is a deliberate asymmetry with the projection: the
  spans are published, the thing they index is not.

## Lifetime — one call, one result

Every published shape is born in one `read()` call and lives exactly as long as
the caller keeps the result. Nothing has a teardown, because replacement is
wholesale: the next call allocates a new result and the old one is released.
There is no module-level cache, no memo, no history, and no cross-call channel
of any kind — one read knows nothing of another.

Two things outlive a result, and both are the caller's:

- **A persisted datum path.** Its meaning must be re-established against a later
  read, never assumed: the same path string names a different datum the moment
  the source changes, and nothing in the string says which read it came from.
- **An enlivener's return value.** If the caller interns it, it outlives every
  result that referenced it. That is the caller's lifetime to manage, and the
  reason the freeze stops there.

## Ground truth and restatement

Which shapes carry an authority's own reading, and which the module could
recompute:

- **Given**: the source string and the enlivener set. The result restates
  neither — the source is not carried, and the enliveners are not reported.
- **The module's ground truth**: the datum sequence, the failure list, and the
  spans of **written** datums. Those spans are the load-bearing case. Scanning
  measures each token against the one source and building assembles a datum span
  from the token spans it is handed; either way the result is **not recoverable
  from the datums**, because a datum carries no trace of where it came from.
  That is the whole reason the projection has to be published by this stage
  rather than derived by a later one — `read` is the only place that ever sees
  text and structure at the same time.
- **Ground truth that is not the module's**: an **enlivened atom** is its
  _enlivener's_ output, not the reader's. The reader asserts exactly two things
  about it — that a lexeme occupied this span, and that the reader classified it
  as this kind — and nothing at all about what the value means. A wrong numeric
  model produces wrong values the reader will publish without comment.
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
  the result does not carry.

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

## What is never written down

Stated positively — these exist only between two points, and are part of the
contract precisely because no artifact shows them:

- **The token sequence.** Scanning's whole output exists only between the two
  stages. It is never frozen, never published, and no published shape refers to
  a token. Its TYPE, by contrast, is exported from `types.ts`: the shape crosses
  two files, so it cannot be file-local — the accepted price of the split, not a
  leak of the value.
- **The frame stack.** The builder's record of what is still open never leaves
  building; an unclosed frame becomes a failure, and the stack itself is
  discarded.
- **The lexeme.** Handed to an enlivener and dropped. A result holds what the
  enlivener made, never the text it was made from — which is why the span
  projection is what makes the original text recoverable **by a caller still
  holding its source**, and why exactness survives a lossy numeric default in a
  form such a caller can reach.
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
  sequence is asked for, and `Array.isArray` cannot separate them at runtime
  either. Under the two-key spelling the types forbade it. Left representable
  because the sequence arrives under exactly one name and the convention is that
  a walk starts from an element of it, never from it — but the compiler no
  longer enforces that, and this list exists to say so.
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
- **A value an enlivener returned that is not a datum.** The reader validates no
  return value, by commitment — so the declared return type is a caller
  obligation and the type system's claim here is honest only about intent. This
  is the one representable-illegal state that a _caller_ rather than the module
  can reach, which is why the README states it as a contract rather than leaving
  it to the signature.

## Navigation

- [`README.md`](./README.md) — the domain model, the refusal map, and the
  glossary that names every shape this document models.
- [`notional-machine.md`](./notional-machine.md) — the machine twin: what does
  the processing.
- [`types.ts`](./types.ts) — each shape's structure, and the illegal states the
  unions foreclose.
- [`DOCS.md`](./DOCS.md) — the architectural sketch and the data-flow route
  these shapes travel.
