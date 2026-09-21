# lib/distilling — Architecture & Decisions

## Why this module exists

Two consumers in different regions — `orchestrate/derive-study.ts` and
`lenses/quiz`'s applicability gate — need the same four values out of the same
staged facts, and each hands the result to a language level. Written at each
call site, that is four stage narrowings and four failure branches duplicated,
and two independent answers to "did enough of this program derive?" that nothing
forces to agree. This leaf factors the reduction into one place both regions may
reach: a lens may not import an orchestrator's internals, and an orchestrator
has no business holding a lens's gate. See [`./README.md`](./README.md) for the
distil rule, the glossary, and the bounded context ("distilling reduces;
consumers judge").

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

### Execution phases

`assemble-parse-facts.ts` is the single public export; the phases below are one
pure pass over the facts, hoisted in-file as helpers where readability asks.

1. **Guard** (pure) — read the `ok` tag of each of the four stages the bundle
   needs: `tokens`, `ast`, `entwined`, `environment`. Any one not `ok` ends the
   pass. **Input:** the embodiment's facts. **Output:** either the undetermined
   signal, or permission for every read below to be unconditional.

   ⚠ **Guard-first is structural, not stylistic.** It is what makes phases 2 and
   3 free of narrowing, and it is the only reason this function is total.

2. **Unwrap** (pure) — take the token stream, the set-aside comments and the
   syntax tree out of their stage values, by reference. **Input:** three
   succeeded stages. **Output:** three borrowed values, no envelopes.

3. **Project the escape list** (pure) — map the root scope's `through`
   references to `UnresolvedReference` entries: the identifier's name, the
   identifier node, and the node's canonical path read from the entwined graph
   at the identifier's start offset. **Input:** the scope environment and the
   entwined index. **Output:** one entry per escaped reference, in `through`
   order.

4. **Freeze what is owned** (pure, shape finalization only) — deep-freeze the
   bundle and the reference entries, excepting the carried values and the
   borrowed identifier nodes. **Input:** the four projected members. **Output:**
   a frozen `ParseFacts`.

### Data flow

```mermaid
flowchart TD
    FACTS["the embodiment's facts<br/>each stage tagged: value, or cause<br/>(and possibly an account)"]
    GATE{"tokens · ast · entwined · environment<br/>all ok?"}
    UND["null — the undetermined signal<br/>(no consumer consults a level)"]
    VALS["three borrowed values<br/>token stream · comments · syntax tree"]
    THROUGH["the root scope's through list"]
    REFS["UnresolvedReference per escaped name<br/>name · node · nodePath"]
    OUT["frozen ParseFacts<br/>{ ast, comments, tokens, unresolvedReferences }"]

    FACTS --> GATE
    GATE -->|"no — an account is never distilled"| UND
    GATE -->|"yes — unwrap, pure"| VALS
    GATE -->|"yes"| THROUGH
    THROUGH -->|"stamp each with its node path<br/>from the entwined graph, pure"| REFS
    VALS --> OUT
    REFS --> OUT
```

### Structural constraints

- **Values, never envelopes.** No stage envelope, no cause, **no account**, and
  no embody type leaves this leaf. The bundle's four keys are the whole output
  surface.
- **A failed stage's account is never read.** Embody's failure grammar lets a
  failed stage carry partial or recovered data under the same `value` key; the
  guard narrows on `ok` alone. A recovered tree is not a parse, and distilling
  one would hand a consumer an invented program to answer about.
- **No second parse.** The syntax tree and token stream are carried by reference
  from the facts; nothing here reads source text, walks the tree, or resolves a
  scope.
- **Total — nothing throws.** Every `Facts` yields a bundle or `null`. The
  unconditional `byOffset` read this depends on is sound because of embody's
  no-hole contract: every offset in `[0, source.length)` resolves at least to
  the root.
- **Freeze what you own.** The bundle and its entries are frozen here; the
  carried values and the borrowed identifier nodes arrive from the embodiment
  and leave exactly as they came.
- **`types.ts` imports `acorn` only.** `language-levels/types.ts` re-exports
  these declarations, so anything that file imports becomes a type edge of the
  level spine — and the repo's existing subsystem-boundary zones do not reach
  it, because this tier sits outside the subsystem-boundary zones. See §
  Decisions.
- **No level knowledge, in source or in tests.** The leaf names no language
  level, imports none, and its suite imports none.

### Out of scope

- **The snippet type.** Not a parse artifact. A consumer whose question needs it
  reads `facts.type` itself.
- **Judgment.** Admissibility, whether an escaped name is a mistake, whether a
  lens should be offered: every one of those is the consumer's.
- **Deriving anything.** Parsing, tree-walking and scope resolution are
  embody's, computed once and only read here.
- **Memoization.** Callers that need one hold it (`orchestrate` does); this leaf
  holds no state of any kind.
- **The seam with a real language level.** Pinned in
  `orchestrate/lib/validating/tests/`, not here — see § Decisions.

## Decisions

- **The function moves; its two types are published here and re-exported by the
  level region** (human ruling R-P1-4, 2026-09-11). The alternative — a
  structural mirror in each place — would leave two permanent declarations of
  one cross-region contract joined by nothing, which is the drift this tier
  exists to prevent. The mechanism is the one `language-levels/types.ts` already
  applies to the screening leaf's `Violation` and `SourceRange`, on its own
  stated ground that "a second declaration would be a second source". The edge
  runs region → leaf, which the tier charter permits; **no edge runs leaf →
  region**, which is what the earlier ruling required.

- **`types.ts` is constrained to `acorn` and the constraint is written down
  because nothing enforces it.** The re-export makes this file's imports the
  level spine's transitive edges, and the subsystem-boundary lint zones cannot
  reach this tier. The natural mistake is in plain view: `nodePath` is
  `NodePath` in embody, and reaching for the precise type is the obviously-right
  instinct. ⚠ This also forecloses declaring the input as `Pick<Facts, …>` — a
  declared subset would put `Facts` in this file. The narrowing is documented in
  the README instead.

- **The input is the whole `Facts`, not the unwrapped values** — the one place
  this leaf differs from every sibling on its tier. Deciding whether four stages
  completed **is** the leaf's subject, so taking unwrapped values would leave
  the caller holding exactly the work the leaf exists to remove. The cost,
  stated rather than optimized away: this leaf consumes embody's **staging
  record** rather than a structural fact-type, which stretches the tier
  charter's widening further than `scoping`'s scope graph does. Admissible on
  the widening's own ground — the import is type-only, no runtime edge is
  created, no cycle can arise — but a stretch, and named as one.

- **No alias for the nullable return.** `ParseFacts | null` is written at each
  call site, because an alias would hide from every caller the one decision this
  leaf hands back. `orchestrate`'s `AssembledParseFacts` is untouched and is a
  different thing: that region's word for its own caller-side undetermined
  branch.

- **The suite splits at the bounded-context line** (human ruling R-P1-5,
  2026-09-11). The reduction's contract tests live here; the five tests that
  cross into a real language level — pinning that two independent walks stamp
  the same node-path dialect, a divergence that would otherwise be silent — stay
  in `orchestrate/lib/validating/tests/`, where both halves of that seam are
  legally in scope. Moving them would have made this the first `lib/` test to
  import a language level, under a charter bar stated categorically.

- **The directory is named for the reduction, the export keeps its old name.**
  `distil` had no prior use in the package, while _assemble_, _project_ and
  _reproject_ were all taken — _project_ is the tier's universal verb, and
  `Assemble + freeze` is a standing phase name in three sibling sketches on this
  tier. The export stays `assembleParseFacts` because it arrived by transport
  and renaming it across its call sites would be authorship; a directory verb
  differing from its export's is ordinary here.

## Navigation

- [`README.md`](./README.md) — what this leaf is, and the distil rule.
- [`types.ts`](./types.ts) — `ParseFacts` and `UnresolvedReference`.
- Tier index: [`../../../../lib/README.md`](../../../../lib/README.md).
