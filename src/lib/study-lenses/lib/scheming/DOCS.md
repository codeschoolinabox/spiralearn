<!-- cspell:ignore scheming datums -->

# lib/scheming — Architecture & Decisions

Region-level architecture for the Scheme family. This document constrains only
the region at its own abstraction — which stages exist, which deliberately do
not, and what a member owes. Each member's own `DOCS.md` zooms into that member.

## Why a region and not a leaf

Scheme names its own stages — `source → read → import → expand → evaluate` — and
that list is the region's organizing principle rather than a description of what
is built. A leaf named for the one stage that exists today would have to be
renamed or displaced the moment a second arrives, and the phase list is the
thing a reader needs in view to understand why the first member stops where it
does: the reader hands on datums because the next stage, whichever it turns out
to be, is a different stage.

The region is deliberately thin. It **composes nothing and runs nothing**: no
entry point, no dispatch, no shared machinery. A member is reached directly, and
what the region contributes is the boundary and the admission rule, not a layer.

## Architectural sketch

> Written prospectively in Phase 0. Structure, not implementation.

### What a member owes

A member owns **one named Scheme stage** and speaks only Scheme. It states its
own contract in its own directory, owns its own vocabulary, and depends on no
consumer. Two properties follow from the tier this region sits on, and bind
every member: a member knows nothing of the study-lenses lifecycle, its language
levels, or its lenses; and a member that needed any of them would not belong
here, so relocating it is the honest move rather than widening the rule.

**The region mints no shared truth.** There is no region-level `types.ts` and no
region-level vocabulary. With one member there is nothing two members share, and
a shared contract written before its second user is a contract invented rather
than discovered. When a second member arrives, what the two genuinely share is
discoverable by comparison; until then, each member's own contract is the whole
story.

### Data flow

```mermaid
flowchart TD
    text[("Scheme source text")]
    text -->|"read — this region's only built stage"| datums[("located datums —<br/>plain nested data with their source spans")]
    datums -.->|"import — deliberately absent;<br/>cross-file macros force phase levels"| gap1[("resolved module graph")]
    gap1 -.->|"expand — deliberately absent"| gap2[("fully expanded program")]
    datums -.->|"evaluate — admissible, unbuilt"| values[("Scheme values")]
    gap2 -.->|"evaluate — the same absent stage,<br/>reached the long way"| values
```

**The dotted path is the language's shape, not this region's.** The region's own
shape is the single solid edge; everything dotted is drawn so a reader can see
what Scheme names and this region does not build — no dotted node is a contract,
and none is planned. The diagram distinguishes two reasons for an absence.
`import` and `expand` are **deliberately absent** — cross-file macros are what
force phase levels, and nothing the package teaches needs them — so the path
through them is drawn and will stay drawn unbuilt. `evaluate` is **admissible
and unbuilt**, and the solid edge into its input is the one that matters:
located datums are a complete hand-off in structure and in classification, so an
evaluator reads them directly and the two absent stages are skipped rather than
stubbed. What it does **not** get for free is values: an atom is `{ k, l }` —
the kind the reader classified and the text as written — so an evaluator turns
those into its own numbers and interned symbols on ingest, using whatever
numeric model it has (human ruling 2026-09-17). That is a consumer's work, not a
stage of this region's; the reader publishes `k` precisely so nobody re-derives
it. A reader's first question is what consumes the datums, and the answer this
diagram gives is "a sibling that does not exist yet".

### Structural constraints

- The region holds documentation only. It has no `types.ts` and no runtime file;
  adding either is a design event, not an edit.
- A member is imported directly by its own path. There are no barrel files here
  and no region entry point, so nothing routes between members.
- Members do not import each other. Nothing in the region composes, so a
  member-to-member dependency would be the first step of a layer the region
  deliberately does not have.
- The stage list is the naming rule. A member is named for the stage it owns.

### Out of scope

- **Running anything.** No member evaluates today, and the region supplies no
  machinery for one that will.
- **The package's domain** — lifecycle, language levels, lenses. That is the
  tier's bar, inherited rather than added here.
- **Cross-language abstraction.** This region is Scheme's. Nothing here is a
  general parser framework, and a shared abstraction over two languages would
  belong somewhere neither of them owns.

## Decisions

- **Named for the language, not for an activity** — unlike the tier's other
  entries (`classifying`, `scanning`, `screening`), which name what they do. A
  region holding several stages of one language cannot be named for one
  activity, and naming it for the language is what makes the stage list legible
  as its organizing principle.
- **`evaluate`'s placement is claimed, and its cost is named with it.** An
  evaluator that runs learner code needs a time budget, a sandbox and a
  streaming surface, and those live in `lib/engine/` and the evaluators region.
  The admission rule admits such a member — it speaks only Scheme — but says
  nothing about the dependency it will need. Whoever builds it either duplicates
  that machinery or reopens this rule; that is an open question, recorded where
  the placement claim is made rather than discovered after someone acts on it.
- **No region-level data twin or machine twin.** A region that composes nothing
  and runs nothing models neither a machine nor a shape; both twins belong to
  the members, where there is something to model.

## Related

- [`./README.md`](./README.md) — the region, its admission rule, and what lives
  here.
- [`./reading/DOCS.md`](./reading/DOCS.md) — the read stage's own architecture.
- [`../README.md`](../README.md) — the shared `lib/` tier and its bar.
- [`../questioning/DOCS.md`](../questioning/DOCS.md) — the tier's other parent
  directory, and the structural precedent for a region that scopes a family.
