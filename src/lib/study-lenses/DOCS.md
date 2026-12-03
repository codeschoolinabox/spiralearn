# study-lenses — Architecture & Decisions

Package-level architecture for the study environment described in
[README.md](./README.md): what shape a correct implementation takes, at the root
abstraction level. Each module's own DOCS.md zooms into its internals, and a
contract that owes a sketch owns it under `contracts/<kind>/DOCS.md`; § Out of
scope says where each lives. The mounting lifecycle a host and a lens can rely
on is [machine-twin.md](./machine-twin.md)'s; the session's own machine is the
orchestrator's. This document constrains only the package-level shape.

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Execution phases

1. **Open** (sync, never throws) — the public door reads the host's starting
   choices once. Each the package can judge by itself — the lens, the snippet's
   extension, the embodiment module, an evaluator against that module's list,
   the level — is checked against what is supported. One that is not is replaced
   by the nearest that is, the replacement reported in the lifecycle display.
   Whether the opening lens applies to the program, and whether the program
   carries the named evaluator, can be known only once Build has made the
   embodiment. A human language can be known only once Fetch has read the
   indexes, and a program's coverage only once Build has listed its features.
   Which phase replaces or reports any of these is the orchestrator's to state.
   Input: the host's props. Output: a session's starting state — a snippet, a UI
   HL, a chosen level or none, the untranslated posture, a lens, an embodiment
   module, an evaluator or the module's default, the host's configuration
   layers, a translations root.

2. **Fetch** (async, graceful) — the orchestrator reads the indexes that fill
   the selector row, and, before each build it runs, the pack the building
   module's builds take in the snippet's HL; before each mount, the packs for
   the modules the lens translates into. English, and a module with nothing to
   translate, need none. An unreachable root is no failure of the session: it
   falls back to English and says so, and a snippet in another human language
   then builds with a stage cause at canonicalizing. Input: the translations
   root + the snippet's extension and HL + the lens's declarations. Output:
   indexes and packs.

3. **Build** (pure, always settles) — the snippet's embodiment module turns the
   snippet and its pack into an embodiment, under the untranslated posture the
   learner chose, in stages: canonicalize — the source as written into canonical
   source, with the text map between them; read, by the module's own stages,
   which may tie what they make, the module publishing what they derive indexed;
   list the features the program uses; run the applicability of each evaluator
   the module offers, keeping one that throws as data; resolve the learner copy
   into the code HL; freeze and brand. A stage that fails is a stage cause that
   bars the phases after it, never a throw and never a rejection. Level-blind
   throughout. Input: a snippet + its pack + the untranslated posture. Output:
   the frozen embodiment.

4. **Judge** (sync, pure) — the orchestrator runs the one level the learner
   holds over the embodiment, each time an embodiment becomes the active one and
   each time another level is chosen. With no level held this phase does
   nothing. Input: the active embodiment + the chosen level. Output: that
   level's verdict with its report — session state, never part of the
   embodiment.

5. **Mount** (mechanical) — the selector lists are filled. Human languages are
   listed each with the share of the program it covers, and programming
   languages by the packs that exist or by having nothing to translate. Pairings
   are listed by the evaluations the active embodiment carries, and its module
   alone where it carries none. Lenses are listed by the notations they read,
   the machines they draw and their applicability to the active embodiment. The
   lifecycle display is drawn from the embodiment and the verdict, in the code
   HL, inside a frame in the UI HL. The lens is mounted with the UI HL, the
   embodiment, the picked evaluator's id or none, its resolved configuration,
   the packs fetched for it, the translations root and the callback it raises
   through. Where the session is configured to block on a level's "no" and the
   verdict is one, the study is held back until the code conforms or the learner
   lifts the block. Input: the embodiment + the verdict + the session's
   choices + the resolved configuration + the packs fetched for the lens + the
   translations root. Output: the rendered session.

6. **Interact** (async at the edges) — the learner and the mounted lens move the
   session, each re-entering its own phase. A raise is adopted and re-enters
   Judge, the selector lists and the display, the lens left mounted. An `hl` or
   `pl` change, a change of the untranslated posture, a history step and a
   selected snippet make a snippet or a build input and re-enter Fetch and Build
   through the one load path, and the lens is mounted afresh. A `pl` change is
   such a change where it names another module. A change of lens, of the picked
   evaluator alone or of the UI HL re-enters Mount, after Fetch has the packs
   that lens translates into, and rebuilds nothing; a change of level re-enters
   Judge and the display, rebuilds nothing and remounts nothing. A lens runs an
   evaluation the embodiment it was given carries: the run is lazy, its events
   are translated into the code HL between the evaluator and the lens, and
   unmounting the lens cancels it. Input: the rendered session + intent. Output:
   a new active embodiment, or a redraw.

## Data flow

```mermaid
flowchart TD
    HST["host's starting choices<br/>(read once)"]
    TRN["translation data<br/>(indexes + packs, JSON)"]
    SNP["snippet<br/>(source as written, extension, hl, title, the language's fields)"]
    EMB["frozen embodiment<br/>(snippet + module id · canonical source + text map · entwinement · phases + barring edge ·<br/>facts · lazy evaluations · evaluator faults · features · learner copy in the code HL · the pack and posture, and what it left untranslated)"]
    VER["the held level's verdict<br/>(with its report)"]
    SES["session state<br/>(chosen level · untranslated posture · the `pl` entry — module and picked evaluator · lens · UI HL · the host's configuration layers · the translations root · history)"]
    SUR["rendered session<br/>(selector row · UI HL toggle · lifecycle display · level control · untranslated-posture control · the mounted lens)"]
    EVT["evaluation events<br/>(canonical, then in the code HL)"]
    HST -->|"open — checked against what is supported, never throws"| SNP
    HST -->|"open — the other starting choices"| SES
    TRN -->|"hand the pack in — fetched before, never inside, the build"| EMB
    SNP -->|"build, pure — canonicalize, read, list features, run the offered evaluators' applicabilities, resolve copy, freeze; failures become stage causes"| EMB
    SES -->|"the untranslated posture — a build input"| EMB
    EMB -->|"judge — the one level held, pure"| VER
    SES -->|"names the level held"| VER
    EMB -->|"mount — the lifecycle display and the lens"| SUR
    VER -->|"warn, or block by configuration"| SUR
    SES -->|"lens · picked evaluator · UI HL · resolved configuration · the translations root"| SUR
    TRN -->|"hand a lens the packs for the modules it translates into, at mount"| SUR
    TRN -->|"filter the selector lists"| SUR
    SUR -->|"a lens raises an embodiment — adopted, the lens left mounted"| EMB
    SUR -->|"hl or pl change · history step · a selected snippet — a new snippet; an untranslated posture change — the snippet held, built again; each through the load path"| SNP
    SUR -->|"level · lens · picked evaluator · UI HL · untranslated posture changes"| SES
    SUR -->|"a lens runs an evaluation the embodiment carries — lazy, async, refusal-as-data"| EVT
    EVT -->|"translated: labels through the catalog, slots through the pack; each span given its place in the source as written, through the text map"| SUR
```

## Structural constraints

- **The embodiment is level-blind.** No level knowledge in its data or its
  pipeline: the build runs no level, and a verdict is session state, never a
  member of the embodiment. A gate that throws degrades to not-applicable with a
  loud development-mode report.
- **Pure build, fetching outside it.** A build reads nothing but the snippet,
  the pack and the posture it is handed, and always settles; the pack is fetched
  before it — by the orchestrator, for a load or for the modules a lens
  translates into, handed to that lens at mount, or by a lens itself for a build
  of its own, from the session's root. Because the build is pure, evaluation is
  lazy: an embodiment carries evaluations closed over the program, run on
  demand.
- **All translation is finished before a lens sees anything.** Learner copy is
  resolved into the code HL in the build; an evaluation's events are translated
  between the evaluator and the lens. No lens translates a program between human
  languages, and none is trusted to. Every place a lens is handed carries its
  span in both texts, so no lens converts one — but for a span a module keeps in
  its own facts beyond the entity header, which is promised no second span: a
  lens that draws one projects it through the text map.
- **One parse truth for judgement.** A level reads the embodiment — its
  features, its canonical source, its module's facts through the guard — and
  never reads the source again.
- **Warn or block.** A verdict never edits what was built: the phases, the
  barring edge and the evaluations carried are the same with any level held or
  with none. A block holds the study back and removes nothing; while a level
  cannot judge, nothing is blocked. Whether the orchestrator's configuration may
  also narrow the lens list on a "no" is not fixed by this sketch.
- **Honesty lives at the lens gate.** A lens that draws a notional machine gates
  itself on what the program is — its features, its facts, the evaluations its
  embodiment carries — so no lens lies about a program beyond the machine it
  draws. It never gates on a level. For the picked evaluator, honesty lives at
  the declaration: a lens that draws machines is listed only for a pairing whose
  evaluator emits one of them, and the gate never sees the pick.
- **One immutability boundary.** Only an embodiment module's build creates an
  embodiment, and every one passes through the one function that deep-freezes
  and brands it, so whoever holds an embodiment can trust it.
- **Loud versus graceful.** Loud: a member that breaks its contract, at its
  conformance suite; an applicability that throws — a lens's, caught by the
  orchestrator; an evaluator's, caught by the build and kept on the embodiment
  as an evaluator fault — reported in development, and read as not-applicable
  either way; the session machine's own invariants — one mounted lens, one
  active embodiment — unreachable by construction. Graceful: a lens that does
  not apply is silently absent; a starting choice that is not supported is
  replaced and the replacement reported; an unreachable translations root falls
  back to English and says so; a stage's failure renders as its cause on the
  barring edge; a member given input it cannot serve returns a structured
  refusal — nothing in the session ever throws at the learner or at the host.
- **One way in, mount-bounded life.** The active program changes only by a load
  or by a raise, which the orchestrator always adopts; nothing is ever sent into
  a mounted lens, and a lens is remounted only on a change the orchestrator
  itself instigates. Nothing a lens started outlives its mount: unmounting it
  cancels whatever it was running, an evaluation or a generation alike.
- **The embodiment knows no consumers.** An embodiment module imports its own
  PL's evaluators, to list and to offer them, the notional machines they emit,
  to word their events, and its program type; it imports no lens, no level and
  nothing of the orchestrator. A lens takes evaluations from the embodiment it
  was given, and imports no evaluator.
- **Props start a session; they do not drive it.** The door reads its props once
  at mount, as a lens receives its parameters once at mount; a host that wants a
  fresh start unmounts and mounts again.
- **One composition root.** The orchestrator holds the registries of lenses,
  levels, embodiment modules and languages and resolves the configuration
  cascade; a host adds to none of them.
- **One translations root per session.** The door settles it once, at Open — the
  host's, or the default — and it never changes while the session lasts. The
  orchestrator fetches from it and tells it to every lens at mount, so a lens's
  own fetch of a pack goes to the same root and to no other.
- **Fetched data is data.** Indexes and packs are untrusted JSON, whether the
  orchestrator fetched them from the translations root or a lens fetched a pack
  itself, through the same fetching members of `lib/`: each is checked against
  its contract's shape before use, and no text from a pack, an index or a
  catalog reaches the page as markup or code.
- **Contracts know no language and no framework.** `contracts/` imports only
  `contracts/`; a lens and the public door are DOM mount functions.

## Out of scope

- **Learner identity, progress, grading, sequencing** — the embedding LMS's
  layers, above and below this package's middle slice.
- **Running a program its embodiment module cannot read** — a failed stage bars
  the phases after it; what is studied then is what the earlier stages produced.
- **Translation data** — Legesher's, fetched as JSON from the translations root.
  This package stores none of it and runs none of Legesher's code.
- **Any contract as a host's surface** — a host adds no lens, no level and no
  language; the contracts are what the package's own members are held to.
- **Reporting back to the host** — no data or telemetry channel leaves the
  session, and no session choice persists beyond the session.
- **How the frame is arranged** — where the selector row, the lifecycle display
  and the level's control sit is the orchestrator's own, in its documents and
  its wireframes.
- **Module internals** — each role of the README's § The shape of the package
  (orchestrator, lenses, evaluators, language levels, embodiment modules, shared
  leaves) owns its modules — the embodiment modules with their levels on the
  notation axis, the evaluators on the language axis, the rest at the package
  root — and each module in it owns its own architecture, in its own DOCS.md
  where
  [the `phase-0` skill § 0.3](../../../.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
  owes one: the orchestrator's under `orchestrate/`, a lens's under
  `lenses/<name>/`, an evaluator's under its language, an embodiment module's
  under `embodiments/<language>/<module>/`, a level's under its module, a shared
  leaf's or a shared component's on the shelf that holds it (`lib/<name>/`,
  `components/<name>/`, at any level a shelf may sit); a contract that owes a
  sketch owns it under `contracts/<kind>/DOCS.md`. A container directory carries
  a README and no sketch — `contracts/`, `lenses/`, `embodiments/`,
  `evaluators/`, a language's folder under either, its kind directory, a
  module's `levels/`, and a shelf whose entries are module directories; a `lib/`
  whose entries are files is its enclosing module's machinery, under that
  module's DOCS.md; a shelf outside any module whose entries are single-file
  leaves documents each leaf in its README, and a leaf that grows into several
  files serving one contract becomes a module, with its own DOCS.md where § 0.3
  owes one
  ([DEV.md § Directory Documentation Convention](../../../DEV.md#directory-documentation-convention)).
  The deprecated trees are outside this statement. This sketch binds only the
  package-level shape and the seams above.
