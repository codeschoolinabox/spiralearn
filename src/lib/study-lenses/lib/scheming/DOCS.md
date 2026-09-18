<!-- cspell:ignore scheming datums -->

# lib/scheming — Architecture & Decisions

Region-level architecture for the Scheme family. This document constrains only
the region at its own abstraction — which stages exist, which deliberately do
not, and what a member owes. Each member's own `DOCS.md` zooms into that member.

## Why a region and not a leaf

Scheme names its own stages — `source → read → import → expand → evaluate` — and
that list is the region's **map** rather than a description of what is built. It
was also its organizing principle until 2026-09-18, when the admission rule's
stage clause was struck (human ruling) and the region became organized by the
one thing the rule still names: it speaks only Scheme [read:
[`./README.md` § The region's boundary](./README.md#the-regions-boundary)]. The
list still does the work this section describes. A leaf named for the one stage
that exists today would have to be renamed or displaced the moment a second
arrives, and the phase list is the thing a reader needs in view to understand
why the first member stops where it does: the reader hands on datums because the
next stage, whichever it turns out to be, is a different stage.

The region is deliberately thin. It **composes nothing and runs nothing**: no
entry point, no dispatch, nothing that routes between members. A member is
reached directly, and what the region contributes is the boundary and the
admission rule, not a layer.

**It is no longer true that the region holds no shared machinery, and the
sentence that said so is amended rather than argued around.** `lib/` is a
sub-tier under this one, holding what two members demonstrably share; it is not
a member, owns no stage, and is imported **down** into rather than routed
through. Composition is what the region still refuses — a sub-tier that several
members import is not a layer between them, because nothing there calls a member
or knows one exists.

## Architectural sketch

> Written prospectively in Phase 0. Structure, not implementation.

### What a member owes

A member owns **one named Scheme stage — or one named projection of one** — and
speaks only Scheme. It states its own contract in its own directory and depends
on no consumer. It no longer owns the whole of its vocabulary: a member states
what is its own and **imports the rest from `lib/`**, which is what stops two
members minting two names for one thing. Two properties follow from the tier
this region sits on, and bind every member: a member knows nothing of the
study-lenses lifecycle, its language levels, or its lenses; and a member that
needed any of them would not belong here, so relocating it is the honest move
rather than widening the rule.

**The region minted no shared truth, and then a second member arrived.** The
position was that a shared contract written before its second user is a contract
invented rather than discovered — and it carried its own release condition:
_when a second member arrives, what the two genuinely share is discoverable by
comparison._ That condition was met on 2026-09-17, not overruled.

What the comparison found lives in **[`lib/`](./lib/README.md)**, a sub-tier
that is not a member. There is still **no region-level `types.ts`** — nothing
beside this document mints a type — and the distinction is the whole of the
change: shared truth moved one directory down into something members import,
rather than up into something that wraps them. `lib/`'s own README carries the
admission rule that governs what may join it, which is stricter than this one.

### Data flow

```mermaid
flowchart TD
    text[("Scheme source text")]
    text -->|"read — this region's only built stage"| datums[("located datums —<br/>plain nested data with their source spans")]
    datums -.->|"import — deliberately absent;<br/>cross-file macros force phase levels"| gap1[("resolved module graph")]
    gap1 -.->|"expand — deliberately absent"| gap2[("fully expanded program")]
    datums -.->|"evaluate — admissible, unbuilt"| values[("Scheme values")]
    gap2 -.->|"evaluate — the same absent stage,<br/>reached the long way"| values
    text -->|"skim — a projection of read,<br/>not a stage of its own"| sexps[("a flat n-ary array —<br/>one node per datum, no improper list")]
    text -->|"skimCons — the same projection,<br/>the other shape"| cells[("cons cells carrying verbatim lexemes —<br/>pairs, the empty list, improper tails")]
```

**The dotted path is the language's shape, not this region's.** The region's own
shape is the two solid edges — `read`, its only built stage, and `skim`, a
projection of that stage rather than a stage of its own; everything dotted is
drawn so a reader can see what Scheme names and this region does not build — no
dotted node is a contract, and none is planned. The diagram distinguishes two
reasons for an absence. `import` and `expand` are **deliberately absent** —
cross-file macros are what force phase levels, and nothing the package teaches
needs them — so the path through them is drawn and will stay drawn unbuilt.
`evaluate` is **admissible and unbuilt**, and the solid edge reaching _its_
input — the one into `datums`, not the projection's — is the one that matters:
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

- **The region directory holds documentation only.** It has no `types.ts` and no
  runtime file beside this document; adding either is a design event, not an
  edit. This once said _the region_ rather than _the region directory_, and the
  narrowing is the record of 2026-09-17: `lib/` holds runtime files, and putting
  them there was that design event rather than an edit made under this bullet.
- A member is imported directly by its own path. There are no barrel files here
  and no region entry point, so nothing routes between members.
- Members do not import each other. Nothing in the region composes, so a
  member-to-member dependency would be the first step of a layer the region
  deliberately does not have. **`lib/` is the shape that keeps this true under a
  shared seam**: members import down into it, and it imports no member back.
- The stage list is the naming rule. A member is named for the stage it owns, or
  for the stage it projects. Nothing in `lib/` is named for a stage, because
  nothing there owns one.
- **A published index keyed by a path is built on a null prototype.**
  `Object.create(null)`, so a path a member never minted reads as `undefined`
  rather than as an inherited `toString`. The keys are machine-minted, but a
  consumer may hold an arbitrary string — one read out of a DOM attribute, say —
  and a `Record` lookup is the only published place a member can hand back
  something it never put there; on a plain object literal the lookup returns a
  function typed as a span and the crash lands a frame later on `.start`
  [measured: `node -e "console.log(typeof ({})['toString'])"` → `function`]. It
  reaches `SpansByPath`, which both members declare, and nothing else today —
  `PathsByOffset` is an array rather than a `Record`, so no key of a caller's
  can reach it.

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
  and runs nothing models neither a machine nor a shape. This document's scope
  is the region directory: it does not reach into `lib/`, whose modules carry
  whatever twins their own Phase 0 records, and it no longer says the twins
  belong to _the members_, because `lib/lexing/` is not one and still holds a
  contract worth modelling.
- **The admission rule was widened to admit a projection, and the stage list
  survived it** (human ruling 2026-09-17). `skimming/` owns no stage; rather
  than drop the stage clause and leave the region organized by nothing, the rule
  gained _or one named projection of one_, and a projection is named for the
  stage it projects.
  [`./README.md` § What a projection is](./README.md#what-a-projection-is-and-why-the-rule-names-one)
  carries the definition and the alternative that was rejected.
- **Shared truth landed in a sub-tier, not in this directory.** `lib/` is
  imported down into by members and imports none of them back, so the region's
  non-composition holds under a shared seam. The alternative — a `types.ts`
  beside this document — would have made the region a layer members reach
  through, which is the one thing
  [§ Why a region and not a leaf](#why-a-region-and-not-a-leaf) rules out.
- **One prototype rule for the region's path-keyed indexes** (human ruling
  2026-09-17). `SpansByPath` is declared twice under one name, once per member,
  over two different key types — and for one commit the two were also being
  built on two different prototypes. A homonym that already costs a reader one
  distinction was not going to be allowed a second one about what a missed
  lookup returns, so the constraint above binds both rather than either.

  **The rule is stated ahead of one member implementing it, which is what an
  end-state document is for.** `skimming/` ships it. `reading/`'s builder still
  constructs its own on an ordinary object literal — the `BuildOutcome`
  literal's `byPath: {}`, which `grep -n 'byPath' reading/build.ts` finds, the
  only occurrence in that file — and owes the change in a Phase 1 increment. The
  alternative considered and rejected was recording the divergence as permanent:
  it would have made "assume neither" a standing cost on every consumer holding
  both, to save one line in a module that is mid-increment anyway.

## Related

- [`./README.md`](./README.md) — the region, its admission rule, and what lives
  here.
- [`./reading/DOCS.md`](./reading/DOCS.md) — the read stage's own architecture.
- [`./lib/README.md`](./lib/README.md) — the sub-tier, and the stricter
  admission rule that governs what may join it.
- [`../README.md`](../README.md) — the shared `lib/` tier and its bar.
- [`../questioning/DOCS.md`](../questioning/DOCS.md) — the tier's other parent
  directory, and the structural precedent for a region that scopes a family.
