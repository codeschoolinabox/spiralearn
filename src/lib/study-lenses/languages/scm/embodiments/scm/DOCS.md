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
2. **Build** (sync, pure) — the resolved snippet in; the skim of its source;
   out, the embodiment, built and frozen here: no barring edge, and the facts —
   the mark and the skim.
3. **Guard** (sync, pure, total over plain data) — a consumer's question, not
   the module's: any value in; out, whether it carries this module's mark.

## Data flow

```mermaid
flowchart TD
    S[("snippet<br/>source · lang?")] -->|"ask: lang is 'scm', pure"| A{opts in?}
    A -->|no| N["not this module's"]
    A -->|yes, the orchestrator or a host resolves the goal| R[("resolved snippet")]
    R -->|"build: skim the source, pure"| K[("the skim<br/>tree · spans · failures, frozen")]
    K -->|"mark it with the module's id; freeze the facts and the envelope"| E[("embodiment<br/>barringEdge: null · facts")]
    E -->|"facts, through a lens's applicability"| G{"the mark?"}
    O[("another module's embodiment")] -->|"facts"| G
    G -->|yes| L["a Scheme lens reads the skim"]
    G -->|no| X["not this module's facts"]
```

## Structural constraints

- **Pure and synchronous.** No state between calls, no clock, no I/O; the same
  snippet builds an equal embodiment.
- **The build never throws on a string source** within the skimmer's own limits
  (README § Stated limits). A source the skimmer cannot read whole is a skim
  with failures, never a throw.
- **Frozen plain data.** The embodiment and the facts are frozen here; the skim
  arrives frozen to the bottom from the skimmer [read:
  `../../lib/skimming/types.ts`, `SkimResult` — "Frozen to the bottom"], its
  spans a record without a prototype, and no `Map` or `Set` is reachable from
  the embodiment.
- **No edge, ever.** With no published phase there is no phase to bar.
- **The guard reads one own member.** The mark is read as an own property of a
  non-null object and compared with the module's `id`, so plain data of any
  shape — JavaScript facts, `null`, a string, an object without a prototype — is
  answered, never thrown on. The predicate trusts the mark: a value that carries
  it is taken to be the module's facts.
- **The public surface is the object.** Applicability, build and guard are
  in-file functions behind `index.ts`; a consumer reaches the guard as the
  object's member, never by importing a file beside it.
- **Imports.** The skimmer and the spine's types. Never another language, never
  a lens, never the orchestrator.

## Decisions

- **Zero phases rather than one.** A phase is a place a learner stops; the skim
  is what a lens draws on at `source`, and it always yields a tree, so no
  failure of it could bar a later phase. That departs from the language's README
  and the text lenses' README, which describe `skim` as a published early phase
  (README § Stated limits names them); a phase `skim` with an edge that is
  always empty is the alternative, at the cost of one phase spec and its learner
  copy. A phase that studies datums arrives with the reader, and the edge with
  it.
- **The module's id as the mark, rather than the language or a shape test.** A
  second Scheme module would share the language; it cannot share the id on a
  roster. Testing the facts' shape instead would accept any value that happened
  to look like a skim.
- **`lang` alone opts in.** Applicability may not parse, and a parse is the only
  thing that could tell an unlabelled Scheme program from a JavaScript one.

## Out of scope

- **The reader and its phases**, the cons shape, levels, evaluators.
- **A roster and the choice among modules** — the orchestrator's, or a host's
  standing in for it.
- **A conformance suite** — the spine's, not yet written.
- **Lifting the skimmer's ceilings** — the skimmer's.

## Related

- [`./README.md`](./README.md) — the module and its vocabulary.
- [`../../../../contracts/embodiments/DOCS.md`](../../../../contracts/embodiments/DOCS.md)
  — the spine's sketch.
