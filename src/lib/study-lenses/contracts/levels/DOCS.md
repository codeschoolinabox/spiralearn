# levels — Architecture & Decisions

Kind-level architecture for the passive libraries described in
[README.md](./README.md). The package sketch ([../../DOCS.md](../../DOCS.md))
owns the package-level shape — its Judge phase among it; this document
constrains only this kind, at its root abstraction. Each level's own directory
zooms into that level.

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

**Inbound contract.** Every consultation arrives with what it needs: `judge`
receives a whole, frozen embodiment, handed by the orchestrator, which runs the
one level the learner holds and memoizes as it sees fit. A level initiates
nothing.

## Execution phases

1. **Open** (sync, pure) — the level opens the embodiment's facts through the
   guard of its own language's module, and reads the barring edge. An embodiment
   the guard rejects, or one whose barring edge bars what the judgement needs,
   ends here with the answer that it cannot judge. Input: the embodiment.
   Output: the language's facts, or that answer.

2. **Judge** (sync, pure) — the features list, the canonical source and the
   facts in, a verdict and its report out; no parsing, no state, no side
   effects. Each report entry is a message with its slots and the canonical span
   it is about, unworded. Input: the opened embodiment. Output: the judgement.

These are the kind's only two computations. A level's label and its catalogs are
static data read by the orchestrator, not an execution phase; wording and
projecting a report happen outside the kind.

## Data flow

```mermaid
flowchart TD
    EMB["frozen embodiment<br/>(features list · canonical source ·<br/>barring edge · sealed facts)"]
    OPN["the language's facts, opened"]
    JDG["judgement<br/>(yes · no · cannot judge —<br/>with unworded report entries)"]
    SHW["the report a learner reads<br/>(outside the kind)"]
    EMB -->|"open through the module's guard, pure"| OPN
    EMB -->|"guard rejects, or the barring edge bars what is needed — cannot judge"| JDG
    OPN -->|"judge, pure sync — never a second read of the source"| JDG
    JDG -->|"resolved through the language's catalogs · spans projected through the map — the orchestrator's"| SHW
```

## Structural constraints

- **Passive.** A level answers when consulted; it initiates nothing, renders
  nothing, registers nothing, and never acts.
- **Stateless and pure.** Same embodiment, same judgement; callers own all
  memoization.
- **Total.** `judge` returns a judgement for every embodiment it is handed and
  never throws: an embodiment it cannot read is answered, not refused.
- **One truth about the program.** `judge` reads the embodiment — its features,
  its canonical source, its own language's facts through the guard — and never
  parses, never reads the source as written and never derives what the build
  already derived.
- **Outside the build.** No build runs a level; a verdict is never on an
  embodiment, never a lifecycle stage and never the barring of a phase.
- **Single home for level facts.** Everything a level knows lives in its own
  directory — no copies elsewhere to drift.
- **Levels never ship lenses.** A lens gates on what a program is, never on a
  level, and no lens or evaluator is handed a verdict.
- **Entries never block execution.** What a "no" does is global and the
  orchestrator's — which is why a report entry carries no severity field.
- **Unworded.** A level returns message ids and slots; it words nothing, so one
  judgement can be shown in any human language.

## Decisions

- **Why a passive library.** One home for level facts kills the
  copies-that-drift pattern; and a level that cannot act cannot gatekeep —
  guides, never gatekeepers, by construction.
- **Why a whole embodiment, and not the features list alone.** A level is a
  sub-language, and a sub-language is more than a set of admitted features:
  where a construct stands can matter as much as that it appears. The embodiment
  is the one thing that holds everything already known about the program.
- **Why three answers.** A program that cannot be read has not stepped outside a
  level, and has not stayed inside it either; a third answer keeps a typo from
  reading as a violation, and keeps the level — which alone knows what its
  judgement needs — the one that says so.
- **Why report entries carry no severity.** An entry never blocks execution, and
  the warn/block posture is global — a per-entry severity would carry zero
  information and a false implication.
- **Why the level carries its catalogs.** Whoever runs a level words its report,
  and must be able to from the level alone; the ids stay the language's, so two
  levels of one language may share a message.

## Out of scope

- **The level's control, the warning and the block** — orchestrator surfaces
  over the one judgement; the memoization that shares it is the orchestrator's
  too.
- **Which level is held, and when it is run** — the orchestrator's session
  state.
- **Wording and projecting a report** — the orchestrator's, through the level's
  catalogs and the embodiment's map.
- **How registered levels are enumerated** — the orchestrator's registry.
- **What a language attaches to its levels beyond the contract** —
  documentation, editor data, models: that language's own.
- **Shared judging machinery** — a leaf a level's `judge` may use internally;
  the contract sees only the function.
- **Each level's content** — its curation and its judgement live in its own
  directory, documented there.
