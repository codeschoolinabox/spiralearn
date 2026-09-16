<!-- cspell:ignore scheming datums enliven enlivened enlivener enliveners -->
<!-- cspell:ignore quasiquote unquote -->

# reading — Architecture & Decisions

Vocabulary: [README.md § Ubiquitous language](./README.md). The refusal map:
[README.md § Edge cases](./README.md). The operational model a holder predicts
against: [notional-machine.md](./notional-machine.md). Identity, ownership and
lifetime of the shapes below: [data-model.md](./data-model.md). The
dependency-direction exemplar this module follows (own your contract; consumers
re-map): [`../../local-llm/DOCS.md`](../../local-llm/DOCS.md).

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

The module is a **drain machine in two stages behind one entry**. The first
stage reads characters and knows nothing of structure; the second assembles
structure and reads no characters. That separation is not an implementation
convenience — it is what makes the failure list trustworthy, and it is visible
from outside: an unterminated string swallowing an open delimiter yields one
failure rather than two, because the stage that would have opened a frame never
sees the delimiter. Everything is pure and synchronous; there is no I/O, no
clock, no randomness and no state between calls. The only foreign code that runs
is a caller's enlivener, and the sketch's job is to keep that call at one
identified point rather than spread through the assembly.

## Execution phases

1. **Resolve** (sync, pure, throws) — input: a caller's optional, partial set of
   enliveners. Output: a fully resolved configuration with no optional fields
   remaining. Absent enliveners fall back to the module's own. A supplied set is
   checked **for shape only** — a non-function entry is a malformed call and
   throws, before any character is read. What an enlivener _does_ when called is
   never checked: that is the caller's obligation, and the distinction between
   checking a shape and checking a behavior is the whole of this phase's
   validation.

2. **Scan** (sync, pure, total after its guard) — input: the raw source text.
   Output: a sequence of tokens each carrying its own span, plus the lexical
   failures found along the way. **Holds no structural knowledge**: it does not
   match delimiters, does not know what a datum is, and cannot tell a balanced
   source from an unbalanced one. Line and block comments are consumed here and
   leave nothing behind; a datum comment survives as a marker, because where the
   datum it discards ends is a structural question this stage cannot answer. A
   fault that cannot finish or classify a token is recorded and emits no token;
   an unreadable run ends at the next token delimiter and the scan resumes
   there, while an unterminated string or block comment has consumed the source
   to its end and leaves nothing to resume into. An `invalid-escape` is recorded
   without abandoning the token it sits in, and the scan continues to that
   string's closing quote. No fault ever abandons source that is still there.

3. **Build** (sync, pure, total) — input: the token sequence and the resolved
   configuration. Output: the datum graph, every datum's path and span, and the
   structural failures. **Reads no characters** — every span it records was
   measured by the previous stage. It opens a frame on an open delimiter, closes
   one on a matching close, resolves a dot into an improper tail, expands each
   abbreviation into its two-element list, discards the datum a marker precedes,
   and calls an enlivener for each atom **at the moment that atom is placed**. A
   datum-comment marker puts the builder into a **discard mode** for exactly one
   datum: it tracks that datum's extent by the same frame and prefix rules as
   any other, so it knows where the discarded form ends, and it suppresses
   enlivening throughout — which is why a caller's enlivener never runs for
   commented-out text, and why a malformed commented form still reports its own
   structural fault. A structural fault is recorded and the build continues.
   **It also freezes each cell as it places it** — this stage is the only one
   that knows which objects are its own, so freezing here is what lets the rule
   "never touch what an enlivener returned" hold without anything having to
   carry a list of exceptions across the seam.

4. **Index** (sync, pure) — input: the path-and-span record **carrying each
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

5. **Settle** (sync, pure) — input: both failure lists and everything built.
   Output: exactly one arm. With no failure recorded, the datums and both
   projections — this phase freezes the **containers** it publishes; the cells
   inside were already frozen where they were made. With any failure recorded,
   the merged failure list in source order and **nothing else** — every datum
   built along the way is discarded here.

**Phases 3 and 4 both run inside the structural stage**, and phase 4 leaves with
phase 3's product rather than separately: that stage is the only one holding
paths and spans at the same time, so it publishes both projections together.
Phases 1 and 5 are the entry's; phase 2 is the lexical stage's. Five phases over
three stages, because a phase is a responsibility and a stage is a boundary.

## Data flow

```mermaid
flowchart TD
    options[("a caller's enliveners —<br/>any subset, or none")]
    source[("raw source text<br/>one string, complete")]
    options -->|"fall back to the module's own, pure;<br/>shape checked at the boundary —<br/>a malformed call throws here or nowhere"| config[("resolved enlivener set —<br/>no optional fields remaining")]
    source -->|"scan every character, pure<br/>no structural knowledge, never stops early<br/>every position measured here, once"| tokens[("token sequence, each with its span<br/>+ lexical failures")]
    tokens -->|"fold into datums, pure — frames, dotted tails,<br/>abbreviation expansion, datum-comment discard;<br/>each atom enlivened as it is placed;<br/>positions copied, never computed"| graph[("datum graph + every datum's by-path span,<br/>each marked written or structural<br/>+ structural failures")]
    config --> graph
    graph -->|"invert, pure — deepest datum MARKED WRITTEN wins"| index[("by-offset — one slot per source character,<br/>holes where no written datum reaches")]
    source -.->|"its length only, never its characters"| index
    tokens -->|"lexical failures carried past the fold, untouched"| gate
    graph --> gate{"was any failure recorded,<br/>in either stage?"}
    index --> gate
    gate -->|"none"| success[("datum sequence with both projections —<br/>frozen, except where an enlivener made the value")]
    gate -->|"one or more — merge in source order,<br/>discard every datum and span built"| refusal[("failure list — non-empty,<br/>each cause with its span")]
```

The **result** has two arms and no third, and the gate is the only place the two
failure lists meet — which is why the lexical thread is drawn reaching it past
the fold rather than through it: the structural stage receives tokens, not
scanning's failures, so those failures travel beside it and join only here. (The
_function_ has one more exit than the result does: a malformed call throws, at
the boundary, before any of this runs.) A lexical fault and a structural fault
are found by different stages, at different times, against different inputs —
and a consumer sees one list in one order, which is what the merge at the gate
is for. Nothing short-circuits toward either exit: both stages run to the end of
their input whatever they find, so the gate is reached by the same path for a
clean source and a broken one, and the only difference is what it has to hand
over.

## Structural constraints

- **The two stages are separated by what they may know, not by length.**
  Scanning may not consult structure and building may not consult characters.
  This is load-bearing: it is the reason an unterminated string swallowing an
  open delimiter produces one failure and not two, and the reason a malformed
  commented-out form still reports its own fault rather than being silently
  swallowed. A helper that let either stage reach across would be a defect even
  if every test still passed.
- **Both stages and the index are iterative.** Nesting depth is bounded by
  memory, not by a call stack, so there is no depth at which behavior changes
  and no too-deep cause to report. A recursive-descent build would make the
  depth ceiling a property of the runtime rather than the contract.
- **The enlivener call happens at one identified point** — leaf placement inside
  building — and nowhere else. It therefore never runs for a datum a datum
  comment discards, and it does run on a read that will ultimately refuse, since
  building cannot know that yet. An enlivener that throws is caught there and
  becomes a failure at that lexeme's span; a propagating throw would discard
  every failure already collected, which is the one thing the multi-failure
  contract exists to prevent.
- **Each stage freezes what it made, at the moment it makes it.** The structural
  stage freezes every cell as it places it; the entry freezes the containers it
  publishes. **There is no deep-freeze traversal anywhere** — no pass walks the
  finished graph, because every object in it was already frozen by whoever
  constructed it. Nothing has to carry a list of exceptions across the seam,
  because no stage is ever asked to freeze something it did not make. What an
  enlivener returned is therefore never touched — not cloned, not frozen — and
  that holds for the module's OWN default enliveners too: whatever comes out of
  an enlivener is the enlivener's, so a default string box arrives unfrozen like
  any other. Cloning would destroy the identity `eq?` depends on, which is why
  the rule is "untouched" rather than "copied then frozen". So "one frozen value
  out" is true of the containers and the cells and false at the leaves — which
  is the precise statement, and the only one both the README and the suite
  support.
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
  type and the shape of a supplied enlivener set are checked before any
  character is read, and are the module's only throws. Everything a source can
  do wrong is a returned value.
- **Each stage guards its own input, because each is separately importable.**
  The entry checks both the source's type and the enlivener set's shape; the
  lexical stage checks the source's type again, because nothing stops a consumer
  importing it directly and it must not be the one file in the module that
  answers a malformed call with a `TypeError` from somewhere inside itself. That
  is a second consequence of the split, alongside the governed seam shape —
  redundant when the stages are composed, and the only honest posture when they
  are not.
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
  Scanning's ignorance of structure is enforced by an oracle: a source where a
  string swallows an open delimiter must yield one failure, and one where a
  string swallows a close must yield two. That asymmetry is why the second is a
  named test rather than a nice-to-have.
- **The two stages are separate files, each separately tested against real
  inputs** (human ruling 2026-09-16, departing from the house rule that a new
  file needs two or more call sites). The price is the point: the shape that
  crosses between them is a governed contract, so reshaping it is an inter-file
  event requiring a check-in, not a Refactor-step liberty.
- **A datum path is a literal access path.** The structural stage emits
  positional segments — the sequence index, then one pair slot per step, `0` for
  a car and `1` for a cdr — so nothing in this module and nothing in a consumer
  translates a path into a walk. That is a property consumers execute against,
  not a private naming convention, which is why it is a constraint here rather
  than a note in the glossary. It carries one obligation the grammar cannot
  express: a resolver must confirm each node is a pair before descending,
  because a symbol is a bare JS string and a JS string answers numeric indexing,
  so a stale path into one returns a character instead of missing.
- **Failure ordering is part of the contract**, not an artifact of which stage
  ran first: span start, then span end, then scanning's before building's. That
  binds the structural stage's own list too, not only the merge: unwinding a
  frame stack finds the innermost unclosed open first, and `(((` must still
  report its three failures at offsets 0, 1, 2.

## Out of scope

- **Evaluation, in every form** — nothing here applies a procedure, resolves a
  binding, or runs anything. An evaluator is a future sibling in this region.
- **Special-form recognition and the code/data question** — a list beginning
  with `define` is a list. Whether a datum is treated as code is settled at
  evaluation time by machinery that knows about shadowing and macros.
- **Macro expansion** — the abbreviations have one fixed expansion each and are
  the complete set; no user-defined transformer runs.
- **Numeric semantics** — exactness, magnitude and the rest of the tower live
  behind the enlivener seam. This module classifies a lexeme and hands over its
  text.
- **Validating what an enlivener returned** — the declared return type is a
  caller's obligation, and the module checks nothing.
- **Carrying the source** — a result does not include the text it was read from.
  A consumer resolving a span must still hold the string it passed in.
- **Printing** — nothing turns a datum back into text.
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
- **Awaiting anything.** An enlivener is called synchronously and its return
  value is placed as-is, so one that returns a promise puts a promise in the
  datum sequence and one that performs I/O breaks this module's purity from
  outside it. Neither is detected and neither is prevented.

## Related

- [`./README.md`](./README.md) — what this module is: the boundary, the
  ubiquitous language, the refusal map, the design commitments.
- [`./notional-machine.md`](./notional-machine.md) — the machine twin.
- [`./data-model.md`](./data-model.md) — the data twin.
- [`./types.ts`](./types.ts) — the contract in TypeScript.
- [`../DOCS.md`](../DOCS.md) — the `scheming/` region's own architecture.
- [`../../local-llm/DOCS.md`](../../local-llm/DOCS.md) — the sibling whose
  `ok`-discriminated result and refusal-map shape this module follows.
