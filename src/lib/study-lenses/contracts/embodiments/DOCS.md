# embodiments — Architecture & Decisions

Kind-level architecture for the contract described in [README.md](./README.md).
The package sketch ([../../DOCS.md](../../DOCS.md)) owns the package-level shape
— the seams above this contract, its Fetch, Build and Mount phases among them.
Each language's module owns its own sketch under its directory,
`embodiments/<language>/<module>/`. This document constrains only what every
module and every consumer share.

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Execution phases

The kind runs nothing; these are the phases the data passes through in a
module's hands and its consumers', each with one owner: the first four are what
the README's courier model calls the build, the fifth its reading and handing
on. _Fetch_ is not a phase here: its product, the pack, arrives as part of the
build input, and the package sketch draws it.

1. **Canonicalize** (the module's; pure) — the source as written becomes the
   canonical source, with the text map between the two, under the untranslated
   posture. With the snippet's human language English, or nothing to translate,
   and a notation that is not lowered, both texts are the same and the map is
   the identity. A failure is a stage cause, and the canonical source is then
   the source as written. Input: the build input. Output: the canonical source,
   the map, and what was left untranslated.

2. **Derive** (the module's; direct or behind a promise; never throws, never
   rejects, always settles, tolerates overlapping calls, pure) — the module's
   own stages read the canonical source into its facts, tie what they made —
   each stage's entities to the others' and to the text, each entity's span
   projected through the map as it is made — index those entities by id and by
   canonical offset, and list the features the program uses. A failed stage is a
   stage cause on the barring edge; the stages that do not depend on it still
   run, and the failed one keeps its place in the indexes. Input: the canonical
   source and the text map. Output: the facts, the entwinement, the features
   list, and the barring edge or none.

3. **Gather** (the module's; sync, pure) — the module makes its language's
   program value — the canonical source, and whatever else its language carries
   on it — and asks every evaluator it lists its applicability. For each that
   accepts, it closes an evaluation over the program and derives the state a run
   starts from. One that rejects gets none. One that throws gets none and is
   named as an evaluator fault, with the error's message. No level is asked
   anything. A build whose canonicalizing failed asks no evaluator: there is no
   canonical text to run on. Input: the canonical source and the facts. Output:
   the evaluations and the evaluator faults.

4. **Seal** (the module's; sync) — the module resolves its phase labels and its
   cause's framing in the snippet's human language, assembles the embodiment
   around the input it was handed, and passes it through the one function that
   deep-freezes and brands it. Input: everything above. Output: the embodiment.

5. **Read** (consumers'; sync, pure reads) — the orchestrator reads the envelope
   and never the facts; a lens and a level open the facts only through the
   module's guard; a lens drives an evaluation, whose handle delivers shown
   events, settles with them, or both. Consumers' reads are pure reads of frozen
   data. Input: the embodiment. Output: what each consumer derives — outside the
   kind.

## Data flow

```mermaid
flowchart TD
    INP["build input<br/>(snippet · pack or none · untranslated posture)"]
    CAN["canonical source + text map<br/>(+ what was left untranslated)"]
    DER["facts · entwinement · features list<br/>(barring edge or none)"]
    EVA["evaluations<br/>(lazy runs · initial states)<br/>+ evaluator faults"]
    EMB["embodiment<br/>(frozen · branded · self-describing)"]
    RDS["consumers' readings<br/>(outside the kind)"]
    SHN["shown events<br/>(delivered, listed on the result, or both · labels resolved · each span with its written place · the handle's extras carried)"]
    INP -->|"canonicalize, pure — a failure is a stage cause, and the written text stands in"| CAN
    CAN -->|"derive — direct or behind a promise; never throws, never rejects; a failed stage sets the barring edge"| DER
    DER -->|"gather — every listed evaluator's applicability, sync, pure; a throw kept as data; no level asked"| EVA
    INP -->|"carried as handed"| EMB
    CAN -->|"the canonical source, in the program value"| EVA
    CAN --> EMB
    DER -->|"copy resolved in the snippet's human language"| EMB
    EVA -->|"seal — deep-freeze and brand, through the one function"| EMB
    EMB -->|"read — the envelope by anyone, the facts only through the module's guard"| RDS
    EMB -->|"a lens runs an evaluation — inert until consumed, refusal as data"| SHN
    SHN --> RDS
```

## Structural constraints

- **The courier rule.** The orchestrator reads an embodiment's envelope and
  nothing of its `facts`: `facts` is `unknown` on the envelope and opened only
  by the module's guard. Of the envelope it reads its snippet, its module id,
  its phases, its barring edge, its features, what it left untranslated and, in
  development, its evaluator faults. What it reads of the evaluations an
  embodiment carries is its own to state. Every read that crosses a function
  boundary re-narrows.
- **Phases are the module's, accessibility the embodiment's.** The phase list is
  static per module — the same for every snippet — so no phase appears or
  vanishes between builds by one module; accessibility is one barring edge per
  build, or none.
- **Names and the list of evaluators are the module's, and static.** A module's
  names, and its evaluators with theirs, are declared on the module and are the
  same for every snippet. They are read before any build and never ride an
  embodiment: a build asks every listed evaluator, and its evaluations name them
  by id.
- **A listed evaluator is run through an evaluation.** The list holds the
  evaluator objects themselves. A lens, and whoever else holds the list, runs
  none through it: only a build makes a program value from a snippet, and only
  the module's wrapper shows a run's events. The module's own build asks and
  runs them through its own imports of those evaluators. The list's type refuses
  a typed call of an entry.
- **Phase names are the module's and scoped.** Names are unique within a module;
  an edge names a declared phase; the contract reserves no name.
- **The count of phases has no domain.** No copy, count or type may assume one.
- **Barring is structural.** At most one edge; every phase from it on is barred
  with its cause, every phase before it is open; a stage's failure never bars
  the phase that studies it. There is nothing to normalise at intake and no
  scattered set to refuse; a module orders its phases monotonically in
  dependency.
- **A stage is not a phase.** A cause's own stage need not be a declared phase
  name; every phase it bars is one.
- **Failures are data, and copy travels with them.** A failed stage publishes a
  stage cause — the stage in the module's vocabulary, the framing a learner
  reads, which is the module's and required, with the machine's words inside it
  as a value slot, and its place: a span in UTF-16 code units into the canonical
  source, with the same place in the source as written beside it. Published copy
  — labels, short labels, framings — is learner copy: messages, resolved before
  any consumer reads them, with no machine vocabulary.
- **A build never throws, never rejects, and always settles.** Direct or behind
  a promise; a failure is a stage cause on the embodiment; overlapping calls are
  tolerated or serialised by the module.
- **A build is pure, and fetching is outside it.** It reads its input and
  nothing else — the pack is handed in — so the result of a build a later one
  overtook may be discarded and nothing is left behind that the discard cannot
  undo. Because it is pure, evaluation is lazy.
- **Static data is tied, indexed, and names no run.** A module's entities carry
  the shared header and reach one another by reference; the embodiment's
  entwinement indexes the same objects by id and by canonical offset; an event
  names entities by id, and nothing static — short of the module's freeze
  exceptions — reaches an evaluation, an initial state or a function, or names a
  step.
- **One text to run on, and every place in both.** Every stage after
  canonicalizing, every evaluator and every level reads the canonical source,
  and every `span` indexes it. Projecting onto what the learner wrote is a
  lookup in the map, done where a place is published — by the build for what the
  embodiment holds, by the wrapper of a run for its events — and its result
  stands beside the span as `written`, so no consumer converts a place it is
  handed. A span a module keeps in its own facts beyond the entity header is
  promised none: a lens that draws it projects it.
- **The posture is an input, never a mode.** A module holds no posture between
  builds; the embodiment carries the one it was built with.
- **Level-blind.** No level is run in a build, no verdict is on an embodiment,
  and no stage reads a chosen level.
- **A module recognises its own output.** The guard accepts the facts the
  module's own build produced and rejects every other module's; a language-bound
  consumer reads nothing of an embodiment its guard rejects.
- **Evaluations are inert and translated.** Nothing runs at build; a handle from
  an evaluation starts on first consumption; the events it delivers, and those
  its result lists, are shown events, so no lens translates or converts them;
  what the evaluator's own handle adds beside the kind's own handle is carried
  through, and a handle that only settles gains no iterator.
- **Loud versus graceful.** Loud, each a development-mode report: a throwing or
  rejecting build; a malformed module declaration; an evaluator fault, which the
  build keeps as data and the orchestrator reports. Graceful: a failed stage is
  a cause on the embodiment, never a throw; an evaluator that cannot serve the
  program gets no evaluation, and one whose applicability throws gets none
  either, so the learner's session goes on; one that cannot serve it after all
  refuses as data.
- **One immutability boundary.** Everything reachable from an embodiment is
  deep-frozen by the one function every module calls, and holds no `Map` or
  `Set`, stopping only at the freeze exceptions the module documents.
- **The kind imports only kinds.** Its contract has no parser, component or
  editor type in it; a language-bound consumer's runtime edge runs to its
  module's directory, never to the kind.

## Contract decisions

Settled shapes and why this shape rather than its alternatives — each grounds a
constraint above.

- **C1 — The courier model.** The orchestrator needs to know which phases exist
  and which are open, and to hand the rest to consumers who can read it. Reading
  facts at the orchestrator would make it language-bound, which the kind
  forbids.
- **C2 — Phases on the module, not the instance.** A per-instance phase list
  would let a phase appear and vanish per keystroke; a static declaration keeps
  the lifecycle's shape a property of the module. The embodiment carries the
  same phases with their copy resolved, because the words depend on the
  snippet's human language and the names do not.
- **C3 — The barring edge over a per-phase record.** A derivation yields one
  edge and one cause; a per-phase record's extra generality is exactly the
  illegal state (scatter, divergent causes) an intake would have to refuse. One
  value makes the suffix rule unbreakable.
- **C4 — Opaque facts behind a guard.** One narrowing, owned by the module that
  produced the data, is sounder than a language id compared and cast; the cost —
  a re-narrowing branch in every language-bound consumer — is accepted and
  named.
- **C5 — A build may be asynchronous.** Over a synchronous contract, because a
  language with a worker- or WASM-hosted reader joins without reopening the
  contract; the price — a pending state, a standing for a build in flight and
  the stale-build drop — is the orchestrator's.
- **C6 — A module declares the extensions it reads.** A snippet's `extension` is
  required and nothing downstream guesses one, so which modules may build a
  snippet is read off that extension and each module's declared list; a
  predicate over the snippet would be a second thing to keep in step with the
  list, and none is added until a case needs one. No module is a default: every
  match builds, and no match is not offered. A version or a mode of one
  extension is another module, or a field its language adds to the snippet.
- **C7 — Copy travels with the embodiment.** An author outside the orchestrator
  owns the words a learner reads for that author's phases and failures — the
  same rule a lens's label follows — and the machine-vocabulary obligation
  travels with the ownership. It travels resolved, so that nothing downstream of
  a build needs a catalog or a pack to show it.
- **C8 — The input rides on the output.** The snippet, the pack and the posture
  are carried on the embodiment as handed, so that an embodiment is enough to
  build again: a lens that raises needs nothing but what it was mounted with.
- **C9 — The written text stands in where canonicalizing fails.** A nullable
  canonical source would put a branch in every consumer; with the written text
  under the identity map, a cause's place is carried like any other, its two
  spans equal, and the barring edge already says that nothing may run on it.
- **C10 — The initial state rides beside the evaluation.** A machine's functions
  move state and never make it; where a run starts from depends on the program,
  and only the language that read the program knows it.

- **C11 — Ids over objects on an event.** An event could carry the entity
  itself, and one reference would then serve every reader. It carries the
  entity's id because an evaluator is handed a program value and no embodiment,
  and what it emits must survive a worker boundary: an id is what it can derive
  for itself and what a clone keeps. The price is one lookup in a lens, through
  an index built for it, and a miss that is data rather than a defect.

- **C12 — A thrown applicability is data.** A build is pure and reports nothing,
  so a throw it caught would leave no trace: the evaluator would simply be
  missing. Listed on the embodiment, with its message, the fault can be reported
  in development, shown, or sent on by whoever holds the embodiment — and the
  build stays pure.

## Out of scope

- **What is shown of a program several modules built** — the orchestrator's:
  every module that declares the extension builds, and which embodiment it
  shows, and which it hands a lens, is its own.
- **The ties among a language's entities, and how deep they go** — the module's
  own types, behind its guard; the kind types the header and the indexes.
- **From an entity to the moments that touched it** — a consumer's, derived from
  a run's events.
- **The pending state, the standing for a build in flight, and the stale-build
  drop** — the orchestrator's; what it shows while a build is pending is its
  own.
- **Wording a module's names and its listed evaluators'** — the orchestrator's,
  in the UI's human language, and so is where a learner reads them; no build
  resolves them.
- **Fetching, coverage and the selector lists** — the orchestrator's, and a
  lens's for a pack it fetches itself, over the [pack kind](../pack/README.md)'s
  shapes.
- **Rendering, and the orchestrator's own copy.**
- **Translating a program into another human language** — the translator's, on
  the package's `lib/`; the kind sees only the snippet it returns.
- **Level judgement** — a level's, over the finished embodiment, behind the
  module's guard ([`../levels/`](../levels/README.md)).
- **How a run happens** — the evaluator kind's
  ([`../evaluators/`](../evaluators/README.md)); the kind states only what an
  embodiment carries of it.
- **The orchestrator's development-mode checks** — its own; the constraint above
  names what is loud.
- **Any language's facts, freeze set, readers and parsers** — the module's,
  under its own directory, with its own sketch and tests.
- **The conformance factory's body** — it awaits the build's result, so one body
  serves a direct and a promised build; this sketch constrains the contract it
  tests, not its internals.
