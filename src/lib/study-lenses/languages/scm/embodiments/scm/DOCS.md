<!-- cspell:ignore skimmed skimming -->

# scm — Architecture & Decisions

[README.md](./README.md) says what this module is and names its vocabulary; this
document constrains its shape.

## Architectural Sketch

> Written Phase 0, before implementation. The implementation is held against
> this document — not what the code does, but what shape it takes.

A passive object — data and three pure functions, no state, no actor. Every call
stands alone.

## Execution phases

1. **Ask** (sync, pure, total) — the snippet in; out, whether it lists Scheme.
   It reads `lang` alone: never the source, never a parse.
2. **Build** (sync, pure) — the resolved snippet in; out, the embodiment, built
   and frozen here. Four stages, each over the source as written:
   1. **scan** — the source into its tokens and the lexical failures, both
      complete; frozen here, to the depth their type fixes.
   2. **read** — the source into its datums, or a refusal listing every failure,
      lexical and structural; it arrives frozen.
   3. **skim** — the lenient reading the lenses draw, carried as before; it
      arrives frozen.
   4. **expand** — the skim's derived forms into kernel forms, run only when the
      read succeeded; it arrives frozen. When the read refused, there is no
      expansion; when the expander overflows the stack — a `RangeError`, or an
      error named `InternalError` — that throw is caught here, and there is no
      expansion either, and no edge. Anything else the expander throws is not
      caught.

   Then the **barring edge**, read off the stages: a lexical failure bars from
   the `read` phase; a read refused with no lexical failure bars from the
   `expansion` phase; otherwise there is none.

3. **Guard** (sync, pure, total over plain data) — a consumer's question, not
   the module's: any value in; out, whether it carries this module's mark.

## Data flow

```mermaid
flowchart TD
    S[("snippet<br/>source · lang?")] -->|"ask: lang is 'scm', pure"| A{opts in?}
    A -->|no| N["not this module's"]
    A -->|yes, the orchestrator or a host resolves the goal| R[("resolved snippet")]
    R -->|"scan, pure"| T[("the tokens<br/>tokens · failures, frozen here")]
    R -->|"read, pure"| D[("the read<br/>datums and spans, or failures")]
    R -->|"skim, pure"| K[("the skim<br/>tree · spans · failures")]
    D --> RD{"read succeeded?"}
    RD -->|"no"| X0[("no expansion")]
    RD -->|"yes: expand the skim, pure"| X[("the expansion<br/>tree · provenance · flags")]
    RD -->|"yes, but the expander overflows the stack: caught"| X0
    K -.->|"the expander's input"| X
    T & D & K & X & X0 -->|"mark with the module's id"| F[("the facts")]
    T -->|"a lexical failure → from read"| B{"barring edge"}
    D -->|"refused, no lexical failure → from expansion"| B
    B -->|"or none"| E[("embodiment<br/>barringEdge · facts, frozen")]
    F --> E
    E -->|"facts, through a lens's applicability"| G{"the mark?"}
    O[("another module's embodiment")] -->|"facts"| G
    G -->|yes| L["a Scheme lens reads the facts"]
    G -->|no| Y["not this module's facts"]
```

## Structural constraints

- **Pure and synchronous.** No state between calls, no clock, no I/O; the same
  snippet builds an equal embodiment.
- **The phases are static and in dependency order.** `tokens`, `read`,
  `expansion` — the same for every snippet; a phase never precedes one it
  depends on, so barring stays a suffix.
- **A stage's failure never bars the phase that studies it.** The lexical
  failures render in `tokens` and bar from `read`; the read's refusal renders in
  `read` and bars from `expansion`; the expander's flags render in `expansion`,
  the last phase, and bar nothing; a read that succeeds sets no edge, whatever
  its expansion holds. At most one edge: the earliest one that applies.
- **A cause is the failure's own, framed.** The edge's cause carries the stage
  that failed and that stage's first failure in its own source order: the cause
  id verbatim as its message, the span's start as the offset and its start
  position as the position, and a framing authored per stage — learner copy,
  with no machine vocabulary.
- **The build never throws on a string source** within the skimmer's and the
  reader's limits (README § Stated limits); the expander's stack overflow — a
  `RangeError`, or an error named `InternalError` — is caught and publishes no
  expansion, and nothing else the expander throws is caught. A source that
  cannot be read whole is facts with failures and an edge, never a throw.
- **Frozen plain data.** The embodiment, the facts and the tokens are frozen
  here; the tokens to the depth their type fixes — the lists, each token or
  failure, its span, the span's two positions — never by a walk whose depth the
  source chooses. The read, the skim and the expansion arrive frozen to the
  bottom from their modules and are handed on unchanged; the spans keep their
  missing prototype; no `Map` or `Set` is reachable from the embodiment.
- **The expansion runs only over a read that succeeded.** Its input is the skim,
  the only shape the expander takes; the gate keeps it from drawing a program
  the reader refused.
- **The guard reads one own member.** The mark is read as an own property of a
  non-null object and compared with the module's `id`, so plain data of any
  shape — JavaScript facts, `null`, a string, an object without a prototype — is
  answered, never thrown on. The predicate trusts the mark: a value that carries
  it is taken to be the module's facts.
- **The public surface is the object** and the module's `types/`. Applicability,
  build and guard are in-file functions behind `index.ts`; a consumer reaches
  the guard as the object's member, never by importing a file beside it.
- **Imports.** The reader (`lib/reading/read.js`), the skimmer
  (`lib/skimming/skim.js`), the expander (`lib/expanding/expand.js`), the
  scanner (`lib/lib/lexing/scan.js` — the one reach into that nested shelf the
  shelf rule lets through, listed in `eslint.config.mjs`), the reader's,
  skimmer's and expander's types, the tokens typed through `scan`'s return type
  — never `lexing/types.js` — and the spine's types. Never another language,
  never a lens, never the orchestrator.

## Decisions

- **The phases are the specification stages, now derived.** The language's
  phases are its specification stages — tokens, cons cells, macro expansion,
  evaluation — and the module now derives the first three. Evaluation is not
  derived here: the events belong to the evaluators, which consume the
  embodiment.
- **A lexical failure bars from `read`.** The read phase shows datums, and
  datums are built from tokens; a source whose tokens failed has none to show.
  The cost: the read's own structural failures for such a source — an
  `unclosed-list` beside an `unterminated-string` — are carried in the facts but
  shown in no open phase.
- **The expansion runs over the skim, behind the read.** The expander takes a
  skim, and the reader's datums are not its input; gating it on the read keeps
  the two phases from disagreeing about whether the program was read at all —
  `(a . b c)`, which the reader refuses and the skimmer reads, is never
  expanded.
- **Three lexical passes.** The scan, the read and the skim each lex the source
  themselves: no module publishes tokens beside its result, and each pass is
  linear.
- **The facts members are all required.** `tokens`, `read` and `expansion` were
  optional only while the build that derives them was written, so that the
  slot-fill lens and its preview page, which build through this module, stayed
  live.
- **The expander's overflow is caught, not passed on.** A consumer that builds
  through this module and never reads the expansion — the slot-fill lens, its
  preview page — would otherwise throw on a program deeper than the expander's
  recursion reaches, though the skimmer and the reader handle it; catching the
  overflow keeps the build total for them, at the cost of an expansion phase
  that shows nothing for such a program. Errors of the two classes the engines
  give an overflow are caught — V8's and JavaScriptCore's `RangeError`,
  SpiderMonkey's `InternalError`, which is not a `RangeError` — and no other
  class, so a defect of any other class in the expander still throws. The two
  classes are caught whole: an error of either class that is not an overflow
  would be caught as one too. What the expander allocates is bounded by the
  program, and README § Stated limits gives the bounds.
- **The module's id as the mark, rather than the language or a shape test.** A
  second Scheme module would share the language; it cannot share the id on a
  roster. Testing the facts' shape instead would accept any value that happened
  to look like a skim.
- **`lang` alone opts in.** Applicability may not parse, and a parse is the only
  thing that could tell an unlabelled Scheme program from a JavaScript one.

## Out of scope

- **The evaluation stage** — the evaluators'.
- **The cons shape, levels, evaluators.**
- **A roster and the choice among modules** — the orchestrator's, or a host's
  standing in for it.
- **A conformance suite** — the spine's, not yet written.
- **Lifting the skimmer's, the reader's and the expander's ceilings** — the
  stack and the heap — theirs.
- **Expanding the reader's datums** — the expander takes a skim.

## Related

- [`./README.md`](./README.md) — the module and its vocabulary.
- [`../../../../contracts/embodiments/DOCS.md`](../../../../contracts/embodiments/DOCS.md)
  — the spine's sketch.
