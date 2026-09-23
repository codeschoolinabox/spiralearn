# embodiments — Architecture & Decisions

Spine-level architecture for the contract described in [README.md](./README.md).
The package sketch ([../../DOCS.md](../../DOCS.md)) owns the package-level shape
— the seams above this contract; its own derive phase and embodiment node are
the orchestrator's to state under it. Each language module owns its own sketch
under its directory
([`languages/js/embodiments/js/DOCS.md`](../../languages/js/embodiments/js/DOCS.md)
is the JavaScript module's). This document constrains only what every module and
every consumer share.

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

## Execution phases

The spine runs nothing; these are the phases the data passes through in the
orchestrator's hands, named as the README's courier model names them, each with
one owner. _Read_ — which phases exist and which are open — is not a phase here:
its product is the orchestrator's own shape, drawn in the orchestrator's sketch;
the courier rule below carries the constraint.

1. **Ask** (the module's; sync, pure) — every embodiment module on the roster
   answers its applicability over the snippet alone — cheap, never a parse,
   whatever the snippet's language field says. A throw is caught by the
   orchestrator, reported in development, and read as no. Input: the snippet and
   the roster of modules. Output: the modules that opted in.

2. **Resolve** (the orchestrator's; sync, pure) — the chosen module's goals
   decide the snippet's goal: a stated goal the module publishes stands; an
   absent or unpublished one resolves to the module's default; a module without
   goals leaves it undefined. Which module is chosen among several is policy,
   out of scope. Input: the snippet and the chosen module. Output: the resolved
   snippet — or nothing, when no module opted in.

3. **Build** (the module's; direct or behind a promise; never throws, never
   rejects, always settles, tolerates overlapping calls, pure) — the module
   builds. A settle superseded before its build settles never becomes active; a
   rejecting build ends its settle with no active embodiment, with a report, and
   no second build is attempted for that settle. Input: the resolved snippet.
   Output: the active embodiment.

4. **Route** (the orchestrator hands, consumers answer; sync, pure reads) — the
   pair — the resolved snippet and the active embodiment — goes to every
   consumer; each answers its applicability and opens the facts only through the
   module's guard. Consumers' applicabilities are pure reads of frozen data.
   Input: the pair and the module's static phases. Output: each consumer's
   answer — from which the study is assembled, outside the spine.

## Data flow

```mermaid
flowchart TD
    SNP["snippet<br/>(source · lang? · goal as listed)"]
    OPT["opted-in modules"]
    DEC{"any opted in?"}
    RES["resolved snippet<br/>(goal decided against the chosen module's goals)"]
    ACT["active embodiment<br/>(barring edge or none · opaque facts)"]
    ANS["consumers' answers"]
    STU["the study<br/>(orchestrate's — outside the spine)"]
    SNP -->|"each module's applicability — cheap, sync, pure; a throw is caught and reported"| OPT
    OPT --> DEC
    DEC -->|"no"| STU
    DEC -->|"yes — the orchestrator's choice among several, then the goal resolved against its goals; sync, pure"| RES
    RES -->|"build — direct or behind a promise; never throws, never rejects, always settles; a superseded settle's build never becomes active"| ACT
    ACT -->|"each consumer's applicability over the pair; facts opened only through the module's guard"| ANS
    RES -->|"the same snippet, beside the embodiment"| ANS
    ANS -->|"assemble, outside the spine"| STU
```

## Structural constraints

- **The courier rule.** The orchestrator reads a module's static phases and an
  embodiment's barring edge, and nothing else of the embodiment: `facts` is
  `unknown` on the envelope and opened only by the module's guard. Every read
  that crosses a function boundary re-narrows.
- **Phases are the module's, accessibility the embodiment's.** The phase list is
  static per module — the same for every snippet — so no phase appears or
  vanishes between settles in one language; accessibility is one barring edge
  per build, or none.
- **Phase names are the module's and scoped.** `source` is reserved to the
  orchestrator and no module publishes it; names are unique within a module; an
  edge names a published phase; a module with no phases has no edge.
- **The count of phases has no domain.** No copy, count or type may assume one.
- **Barring is structural.** At most one edge; every phase from it on is barred
  with its cause, every phase before it is open; a stage's failure never bars
  the phase that studies it. There is nothing to normalise at intake and no
  scattered set to refuse; a module orders its phases monotonically in
  dependency.
- **A stage is not a phase.** A cause's own stage need not be a published phase
  name; every phase it bars is one.
- **Failures are data, and copy travels with them.** A failed stage publishes a
  stage cause — the stage in the module's vocabulary, the machine's message
  verbatim, offsets in UTF-16 code units — and the framing a learner reads,
  which is the module's and required. Published copy — labels, short labels,
  framings — is learner copy: no machine vocabulary.
- **A build never throws, never rejects, and always settles.** Direct or behind
  a promise; a failure is a stage cause on the embodiment; overlapping calls are
  tolerated or serialised by the module; the build is pure, so the orchestrator
  may discard a superseded settle's result and nothing is left behind that the
  discard cannot undo.
- **A module recognises its own output, and a bound consumer recognises its
  module.** The guard accepts the facts the module's own build produced and
  rejects every other module's; a language-bound consumer answers `false` to
  every other module's embodiment.
- **No declarative language.** Neither the envelope nor the module names the
  languages it serves; the snippet's language field is optional; every module's
  applicability runs whatever it says, and the applicability is the only
  decider.
- **Two applicabilities, one assignability.** A module's reads the snippet
  alone; a consumer's reads the snippet and the active embodiment where one was
  built; the first is assignable to the second. The arity is a conformance
  obligation, not a type fact.
- **Two snippets, one subtype.** A resolved snippet is a snippet whose goal key
  is always present; a snippet is not a resolved one, so a builder cannot be
  handed an unresolved goal.
- **Loud versus graceful.** Loud, each a development-mode report: a throwing
  applicability, a throwing or rejecting build, a malformed module declaration,
  a fence naming a module that is not there, a stated goal the module does not
  publish. Graceful: a failed stage is a cause on the embodiment, never a throw;
  a rejecting build ends its settle on the none branch.
- **Frozen plain data.** Everything reachable from an embodiment is deep-frozen
  by the module and holds no `Map` or `Set`, stopping only at the freeze
  exceptions the module documents.
- **The spine imports nothing.** Its contract has no parser, component or editor
  type in it; a language-bound consumer's runtime edge runs to its module's
  directory, never to the spine.

## Contract decisions

Settled shapes and why this shape rather than its alternatives — each grounds a
constraint above (human rulings 2026-09-16 and 2026-09-17, recorded in the
README where they are cited).

- **C1 — The courier model.** The orchestrator needs to know which phases exist
  and which are open, and to hand the rest to consumers who can read it. Reading
  facts at the orchestrator would make it language-bound, which the spine
  forbids.
- **C2 — Phases on the module, not the instance.** A per-instance phase list
  would let a phase appear and vanish per keystroke; a static declaration keeps
  the rail's shape a property of the language.
- **C3 — The barring edge over a per-phase record.** The JavaScript derivation
  always yields one edge and one cause; a per-phase record's extra generality is
  exactly the illegal state (scatter, divergent causes) an intake would have to
  refuse. One value makes the suffix rule unbreakable.
- **C4 — Opaque facts behind a guard.** One narrowing, owned by the module that
  produced the data, is sounder than a language id compared and cast; the cost —
  a re-narrowing branch in every language-bound consumer — is accepted and
  named.
- **C5 — A build may be asynchronous.** Over a synchronous contract, because a
  second language with a worker- or WASM-hosted reader joins without reopening
  the contract; the price — a pending state, a standing for a build in flight
  and the stale-build drop — is the orchestrator's, and the JavaScript module
  builds directly.
- **C6 — No declarative language.** A declared list of served languages would be
  a second thing to keep in step with the applicability that already decides;
  the least restrictive form is none.
- **C7 — Copy travels with the module.** An author outside the orchestrator's
  region owns the strings a learner reads for that author's phases and failures
  — the same rule a lens's label follows — and the machine-vocabulary obligation
  travels with the ownership.
- **C8 — Two snippet types.** The applicability's position sees an unresolved
  goal and the builder's a decided one; two names make that a type fact, the
  pattern the orchestrator already uses for its host props and its settled
  snippet.

## Out of scope

- **The study** — which lenses sit on which phase is assembled by the
  orchestrator, outside the spine.
- **The rosters and the choice among opted-in modules** — a fence's choice, a
  session choice, roster order: the orchestrator's policy.
- **The pending state, the standing for a build in flight, and the stale-build
  drop** — the orchestrator's; what it shows while a build is pending is its
  own.
- **Rendering, the orchestrator's own copy and count lines, the language table
  and the editor's grammar.**
- **Level validation and any distilling of a language's facts** — the level's,
  behind the module's guard; how a level reaches a language's distilled facts is
  the level spine's own question.
- **The intake's development-mode checks** — the orchestrator's; the constraint
  above names what is loud.
- **Any language's facts, freeze set, readers and parsers** — the module's,
  under its own directory, with its own sketch and tests.
- **The spec modules' bodies** — each awaits the build's result, so one body
  serves a direct and a promised build; this sketch constrains the contract they
  test, not their internals.
