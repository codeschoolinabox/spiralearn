<!-- cspell:ignore Explorotron consultable Chiaburu Marinova Begel -->

# study-lenses

An interactive JavaScript study environment. One program at a time is embodied
as structured study data and rendered through **pedagogical lenses** arranged
over the program's own lifecycle. Learners read, predict, probe, and run code
where they write it; educators and embedding sites shape the study environment
through configuration without ever locking the learner out of their own
controls.

## The story

A program is more than its output: it has a text, a spelling, a grammar, a
lifecycle, a machine underneath. Study Lenses treats **any JavaScript** as
something worth studying — written, pasted, or generated — and makes each of
those layers a visible place to explore.

**Code is the UI.** The source text is the panel through which a programmer
operates the machine. Writing code yourself is one way to work that panel;
describing intent to an agent is another. Either way, the machine underneath is
the thing being learned — and a level's machine-facing lenses let you look at
its machine directly instead of inferring it from output.

**Language levels are configurable.** A level is a curated slice of JavaScript
small enough that every admitted program runs on a precise, bounded **notional
machine** (NM) — a machine a learner can twin: build a faithful working copy of
it in their own head. Embedding sites register whichever levels serve their
learners; **JEJ (Just Enough JavaScript)** ships as the first. With no level
selected, the environment is simply a JavaScript study bench.

```mermaid
flowchart LR
    js["any JavaScript<br/>(written · pasted · generated)"]
    env["the study environment<br/>(lifecycle phases + lenses)"]
    levels["configurable language levels 🧭<br/>(JEJ ships first)"]
    nm["each level's<br/>notional machine"]
    study["level-aware lenses<br/>(make the machine visible)"]
    js -->|"studied in"| env
    levels -->|"model"| nm
    nm -->|"studied through"| study
    study -->|"inside"| env
```

| Layer            | What it is                                                    | More                                                  |
| ---------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| snippet          | the raw program passed in — any JavaScript                    | [The model](#the-model)                               |
| embodiment       | the frozen study data rebuilt at every settle                 | [The model](#the-model)                               |
| lifecycle phases | the five-step journey; the interaction model itself           | [The five phases](#the-five-phases)                   |
| study lenses     | pedagogical views, offered where they fit                     | [Why lenses?](#why-lenses)                            |
| language levels  | configurable curated slices, each modeling a notional machine | [Guardrails, not cages](#guardrails-not-cages)        |
| the orchestrator | the one mounted component that renders it all                 | [The shape of the package](#the-shape-of-the-package) |

No level gets anything special from the architecture — JEJ is simply the first
one registered. The built-in machine-facing lenses consult JEJ because their
authors wrote them against it; an injected level powers the selector, editor
support, and enforcement identically — machine-facing lenses for it come from
its own author.

## Why lenses?

Understanding code is not one skill but many: predicting what the machine will
do, spotting the grammar of the language, tracing values, explaining a program's
purpose to another person. A **study lens** makes one of those perspectives
tangible — think of a kit of magnifying glasses 🔬, each lens revealing a
different aspect of the same program. Some lenses turn a program into an
exercise (fill in the blanks, reorder the lines), some annotate or visualize it,
some run it and let you interrogate what happened.

The learner carries the kit with them. Any JavaScript they meet — pasted from
anywhere, not just curriculum content — can be studied here. That is the
package's central pedagogical bet: the study skills, not the curated content,
are what learners take with them.

## How a program is studied

The learner writes in the editor. Every time typing settles, the program is
re-embodied — parsed and analyzed into study data — and laid out along its
**lifecycle**: the five-phase journey the language specification itself
describes, from raw text to a running program.

```mermaid
flowchart LR
    write["✍️ any JavaScript<br/>written or pasted"]
    phases["the program's lifecycle<br/>source · tokens · ast · environment · evaluation"]
    study["🔬 study lenses<br/>read · annotate · exercise · run"]
    levels["🧭 language levels — opt-in guides<br/>JEJ is the first"]
    write -->|"each settle: embodied"| phases
    phases -->|"offers the lenses that fit"| study
    levels -.->|"consulted"| phases
```

There is no top-level Run button: **the phases are the interaction model**. Each
phase offers the lenses that fit the current code, and running a program is
itself a lens — opened inside the `evaluation` phase, where output renders per
audience. When code doesn't parse, the `tokens` and `ast` phases speak the
parser's own voice: their lenses show the real error together with a
learner-worded explanation — spelling mistakes in `tokens`, grammar mistakes in
`ast`. The machine's implicit judgments become explicit, visible places to
study.

### The five phases

Every phase is a step the language specification itself names — nothing is
invented. Each one is a place to stop and look:

```mermaid
flowchart LR
    source["source<br/>the text itself"]
    tokens["tokens<br/>spelling"]
    ast["ast<br/>grammar"]
    environment["environment<br/>names come to be"]
    evaluation["evaluation<br/>the program runs"]
    source --> tokens --> ast --> environment --> evaluation
```

| Phase         | The machine's step                                     | Studying there                                                                                                                     |
| ------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `source`      | the raw text, before the machine reads anything        | annotate it, fill in blanks, reorder lines, quiz yourself — the phase serves any text, even broken; each lens appears when it fits |
| `tokens`      | the text is spelled out into the language's words      | the parser's spelling errors, explained                                                                                            |
| `ast`         | the words resolve into grammar                         | the parser's grammar errors, explained                                                                                             |
| `environment` | declarations come into being, before anything executes | how names are born, and what hoisting really means                                                                                 |
| `evaluation`  | the program runs                                       | the run lens — output per audience, dialogs, cancellation — and step-by-step traces                                                |

## Guardrails, not cages

A **language level** is a curated slice of JavaScript — small enough that a
learner can hold a precise model of the machine in their head. **JEJ (Just
Enough JavaScript)**, the first level, is just enough to write imperative,
text-and-number interactive programs on a bounded, learnable notional machine.

Levels are guides, never gatekeepers. Selecting one gets you: fit marks in the
level selector (does my code fit this level?), violation markers in the editor
gutter, documentation on hover, and — only if you opt into **strict** — a
guardrail that masks the study surfaces until the code returns to the level. The
default posture is **warn**: nothing is ever blocked, warnings simply appear
where you edit. Even under strict, the path to conformance stays alive: the
editor while it is mounted, the never-masked way back to it during any
excursion, and every control whose change can itself restore conformance. And a
typo never reads as a level violation — while code doesn't parse, the level
honestly says it cannot judge.

The point is guardrail-up, not scaffolding-down: keeping code inside a level
keeps that level's lenses available, and the boundary is always explained,
always learner-liftable.

## Two hats, four audiences

- 🔬 **The Frogrammer** studies the machine: predict what a phase will do, open
  its lenses, compare. The lifecycle phases are their instrument panel.
- 🎨 **The Vibetoader** studies outcomes: run first, observe, iterate. The same
  environment serves them — a run-first initial focus drops the learner straight
  into the evaluation phase's run lens.

Neither hat is better; they are a spectrum, and the environment never forces
one. When a program runs, its output speaks to **four audiences** — the
learner-as-user (dialog interactions), the developer (the console), the machine,
and the reader — and run output renders per audience, so learners see whom each
line of their program is talking to.

## Pedagogical grounding

This package implements the middle layers of the Explorotron framework (Malaise
& Signer 2023). The framework's own treatment — the full citation, the
quadrants, the pyramid figure, and the paper's principles with their citations —
is package pedagogy truth:
[PEDAGOGY.md § Meeting the learner: the Explorotron framework](./PEDAGOGY.md#meeting-the-learner-the-explorotron-framework).
What this section carries is the package's applied rendering.

The framework's curated/uncurated × guided/unguided axes apply at two scopes:
this package owns the **snippet scope** (one mounted instance), the embedding
LMS owns the **curricular scope** (which snippets, in what order, with what
configuration).

| Pyramid layer          | Snippet scope (this package)                | Curricular scope (the LMS)      |
| ---------------------- | ------------------------------------------- | ------------------------------- |
| Progress modelling     | —                                           | learner state, knowledge graph  |
| Lenses & defaults      | the lens kit; recommendations ranked by fit | _(subsumed)_                    |
| Path generation        | —                                           | sequencing snippets into a path |
| Manual recommendations | the initial-focus lens request              | the LMS picks the snippet       |
| Crafted paths          | —                                           | the full curriculum             |
| Monitored learning     | —                                           | grading, reports, integrity     |

Three of the paper's principles are load-bearing, here in this package's own
applied rendering:

- **Skill transfer** — learn where you'll work. Lenses live in the same editing
  environment learners use for real code, not a separate school tool.
- **Learner autonomy is structural.** Every lens the orchestrator offers is
  learner-reachable regardless of what the host curated; recommendations and
  initial-focus requests suggest, never confine. Educators structure learning
  _for_ learners and learners structure their own — both through the same
  component, differing only in configuration.
- **The fade is pull, not push.** Nothing is imposed, so support withdraws by
  not being opened: as mastery grows, learners stop reaching for the early
  phases' lenses. Level scaffolding follows the same grain — in warn posture
  nothing is ever blocked; strict is a visible, learner-liftable guardrail that
  keeps code where the level's lenses can serve it.

How the bullets relate to the paper's concepts
([PEDAGOGY.md § Three load-bearing principles](./PEDAGOGY.md#three-load-bearing-principles)
and
[§ Structuring learning, both ways](./PEDAGOGY.md#structuring-learning-both-ways)):

| Paper concept                                               | The package's applied form                                                                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Skill transfer (Chiaburu & Marinova 2005)                   | kept by name — learn where you'll work                                                                                          |
| Lifelong-learning autonomy                                  | rendered structurally as the second bullet: nothing curated can confine what a learner may reach                                |
| Expertise reversal (Sweller et al. 2003)                    | scaffolding that helps beginners hurts experts — ANSWERED by the third bullet's pull-fade, a design response, not a restatement |
| The Begel & Ko both-yes (§ Structuring learning, both ways) | folded into the second bullet's closing sentence: educators and learners structure through the same component                   |

## What this package does not own

- **Progress modelling and learner state** — knowledge graphs, learner profiles,
  ZPD positioning. The package never knows who the learner is.
- **Curricular sequencing** — which snippet comes next. This package renders one
  stepping stone; the embedding LMS arranges the path.
- **Monitored learning** — grading, reporting, LMS integration, cheating
  detection.
- **Executing code that does not parse** — by design, the parser is the study
  environment's execution ceiling. Execution is reached through the lifecycle's
  parse phases, whose lenses explain the parser's own errors; source-phase study
  serves any text.

## What crosses the boundary

**In** — from the embedding site: the program source; its initial snippet type;
an optional initial-focus lens request (a focus request, never a bypass: a
phase-declaring lens is honored when it is attached to an accessible phase, and
a panel-excluded lens is honored by running its applicability at mount — the
enforcement mask applies to a focus-mounted lens identically; the run-first
posture for curated examples is this request naming the run lens); configuration
(the top layer of a cascade the orchestrator resolves per lens by name, with the
learner's own tweaks always the final layer); additional lenses; additional
language levels; an initially selected level; an initial enforcement posture.
Injection is **append-only** — name and key collisions fail loudly, and
replacing or shadowing built-ins is out of scope. Every initial choice is a
default, not a lock: the learner can override level, strictness, snippet type,
lens choice, and configuration for their session.

**Out** — a rendered study environment: one mounted component, everything else
internal.

The public, versioned surface is the host boundary above, the lens contract, and
the language-level interface. The evaluator contract is internal.

## The model

> The sections above tell the story; the sections from here down state the
> domain model precisely. They are the naming contract for contributors and
> agents working in this package.

### One envelope, kinds by their main operation

Every study utility — whatever its kind — declares the same envelope: a name, an
applicability predicate, a main operation — and, for the lens kind, optional
configuration, lifecycle phase(s), and recommendations. Kinds differ in the
shared shape of the main operation. There are two kinds: **lenses** (components
that render views of the embodiment) and **evaluators** (headless runners that
execute code and emit events). Kind contracts carry no level fields — a
utility's level affinity, if any, lives privately inside its applicability and
main operation.

### The embodiment: facts + fit + accessibility, level-blind

Embodying a program derives its Facts as tagged stages, derives each lifecycle
phase's accessibility from those stages, runs every phase-declaring lens's
applicability over the Facts, attaches the fitting lenses to their phases, and
freezes the result. The embodiment is **level-blind**: it contains no language
level knowledge — level logic runs only inside individual utilities' own
internals. The frozen embodiment owns its structure, not the attached lens
modules; those remain owned by where they were defined.

### The lifecycle is the interaction model

Learners interact with a program only through its lifecycle phases. Each phase
presents the lenses that fit it. A barred phase renders as barred, with its
cause; within an accessible phase, lenses that don't fit simply don't appear.
Evaluation-phase lenses drive evaluators behind refusal-as-data.

### Language levels: consulted, never in charge

Level validation is memoized per settle and per level. The selected level's
verdict feeds the editor gutter (selected level only), the enforcement mask, and
the selector's closed face; the selector's open list shows per-level fit marks —
the same consultation run for each registered level. The selector is permanent
whenever levels are registered — it is the discovery and self-assessment
channel, with fit marks and documentation on hover. Whether a level admits the
current snippet type is checked the same way as code conformance.

Enforcement is **mask, not filter**: fit computation never changes when a level
is active — under strict, the mask covers what fit produced. The editor is never
masked while mounted — during an excursion the way back to it stays alive
instead — and so does every control whose change can itself restore conformance
(the selector, the strict toggle, the snippet-type toggle, the guide, the Edit
code button). While the code doesn't parse, the level's verdict is undetermined:
the mask never names a violation it can't know, and the parse phases' supports
stay available.

### The orchestrator

The orchestrator is the one component the host mounts. It renders: one surface
pane holding the editor — the home base, where the program's source is authored
and from which everything re-derives per settle — or, in its place, one
excursion: the open lens, or the generator, an AI-authoring view whose accepted
program lands back through the region's own edit intake; and above the pane, the
five-phase study panel, the permanent level selector, the selected-level gutter,
the strict toggle, the snippet-type toggle, and an embedded guide. It is also
the composition root: it owns a default roster of lenses and appends whatever
the host injects.

## Glossary — the ubiquitous language

These terms are the naming contract for the whole package: functions, types,
documents, and UI copy use them consistently.

- **embodiment** — the frozen data the active embodiment module builds from a
  program's snippet: its barring edge (accessibility) and its `facts`, opaque to
  everyone but that module's own consumers. The canonical name every lens
  receives it under. The **study** — each lifecycle phase's accessibility and
  the lenses that fit it, keyed by phase name — is the orchestrator's, assembled
  from the embodiment and the lens roster outside it (the courier model, human
  ruling 2026-09-17); the JavaScript module's documents and the orchestrator's
  README call that same record the study layer.
- **study** — the orchestrator's assembly of what a learner can do at each
  lifecycle phase: whether the phase is open, read off the active embodiment's
  barring edge, and which lenses sit on it, each by its own fit — one record
  keyed by phase name, built per settle in `orchestrate/` and nowhere else,
  never by a lens, never by an embodiment module (the courier model, human
  ruling 2026-09-17). The JavaScript module still computes this record itself
  today, as its `study` field, and its own documents — and the orchestrator's
  README, in its _study derivation_ entry — call it the study layer: one thing
  under an older name, each home its owning unit's to re-point.
- **embody** — the retired name of the embodiment machinery and of its former
  directory, `src/lib/study-lenses/embody/`: the contract is
  `contracts/embodiments/`, the JavaScript module
  `languages/js/embodiments/js/`. Live documents still carry the old word as a
  name
  (`git grep -ohwE "embody('s)?" -- 'src/lib/study-lenses/**/*.md' ':!src/lib/study-lenses/evaluators-deprecated' | wc -l`
  counts them; the count is ledgered, not kept here); wherever it stands it
  means the embodiment module or its contract, and each document is its owning
  unit's to re-point.
- **embodiment module** — the passive object under one language's `embodiments/`
  directory (`languages/<id>/embodiments/<module id>/`): an id, a label, its
  phase specs, its goals, an applicability over the snippet alone, a builder
  that never throws and never rejects — it returns the embodiment directly or
  behind a promise (human ruling 2026-09-17) — and the guard that recognises its
  own facts. Not a study utility — it has no main operation; it produces what
  the utilities consume.
- **active embodiment** — the one embodiment built per settle: the orchestrator
  chooses among the modules that opted in — the fence's choice, else the
  learner's session choice, else the first in roster order — and the chosen
  module builds it, directly or behind a promise (human ruling 2026-09-17); the
  one every consumer opts in against. When no module opts in there is none, and
  the surface is the editor with the source-phase lenses.
- **snippet** — the raw program passed in for study: the source text a learner
  or host brings, together with its language where one is listed and its goal
  where the language has one (`lang` is optional and applicability is always
  called: human ruling 2026-09-17).
- **language** — what a snippet is written in, named by the id string on its
  `lang` field. A registered language is a record the orchestrator keeps — its
  id, its label, and the grammar key the editor resolves — and `text` is the
  floor. No module declares which languages it serves: each decides in its
  applicability, and a snippet listing no language is still put to every one (no
  declarative language, human ruling 2026-09-17).
- **fence** — the code fence in curriculum markdown that brings a snippet in: it
  lists the initial language and may name the embodiment module to build, and
  its choice is the first the orchestrator honours when more than one module
  opts in.
- **Facts** — the `js` module's `facts`, capitalised as that module's documents
  spell it (the opaque member every embodiment carries is `facts`, below): the
  synchronous fact slice of the embodiment: the source text, its tokens, its
  syntax tree, the entwined source⇄tree binding, its static scope structure, and
  the snippet type. Each is a **fact stage**: a tagged result holding either its
  value or a structured cause of failure. A stage's own failure renders inside
  the lifecycle phase that owns it (kept beside `facts`, human ruling
  2026-09-17).
- **`facts`** — the member every embodiment carries: the module's own truth
  about the program, opaque to the orchestrator (typed `unknown` on the
  envelope) and read by a consumer only through that module's guard. One word at
  two levels: the capital names the `js` module's value, the code identifier
  names the member itself, and the module named tells them apart (human ruling
  2026-09-17).
- **lifecycle** — the five flat phases every program moves through:
  `source → tokens → ast → environment → evaluation`. The phases are peers,
  matching the language specification's own shape; the split between `tokens`
  (spelling) and `ast` (grammar) follows the parser's practical behavior. Four
  phase names — `source`, `tokens`, `ast`, and `environment` — each name a
  **fact stage** as well as a phase: the phase is where that stage is studied.
  Bare use names the phase, and "the … stage" names the fact (the way "the level
  selector's **fit marks**" is kept distinct from lens **fit**). Phase names are
  data; each phase carries its own learner-facing display copy, published by the
  embodiment module that declares it — the orchestrator draws it and never
  authors it.
- **phase accessibility** — a property of each lifecycle phase, read off the
  embodiment's **barring edge**: a phase is **barred** from the first phase a
  failed stage it depends on could not reach, every phase after it with it, and
  the edge carries that one cause. Distinct from a lens simply not applying (the
  barring edge, human ruling 2026-09-17).
- **applicability** — the gating predicate every study utility, and every
  embodiment module, declares: a pure, synchronous function of the utility's
  input domain answering "does this utility apply to this input?". Its internals
  are the utility's own business — no consumer knows or cares how it decides.
  For an embodiment module the input is the snippet alone; for a lens, an
  evaluator or a language level it is the snippet together with the active
  embodiment, where one was built (two applicability types, one per stage: human
  ruling 2026-09-17).
- **fit** — the outcome of running a lens's applicability over the Facts;
  fitting lenses are attached to their declared phases. Not the same thing as
  the level selector's **fit marks**, which are a language-level verdict about
  the code: fits / doesn't fit / not applicable for this snippet type /
  undetermined while unparsed.
- **study utility** — anything sharing the one utility envelope: a name, an
  applicability predicate, a main operation — and, for the lens kind only,
  optional configuration, declared lifecycle phase(s), and recommendations. A
  **kind** of utility is defined by the shared shape of its main operation.
- **composed study configuration** — the session-living result of composition:
  the lens and level rosters joined once at mount (collisions loud), plus the
  configuration cascade resolved per lens name — with the learner's session
  choices and tweaks always the final layer, re-resolved as they change.
- **lens** — the component kind of study utility: its main operation renders a
  pedagogical view of the program — of the embodiment for a machine lens, of the
  snippet's text for a text lens. Lenses are read-only views — they never mutate
  the embodiment. A lens that declares no phase is panel-excluded: it mounts
  only by explicit request.
- **text lens** — a lens that reads characters (lines, words, whitespace, a
  comment marker matched by pattern) and takes the snippet alone; it still works
  when the program is broken. Lives in `lenses/` (human ruling 2026-09-21).
- **machine lens** — a lens that reads a structure the language defines (a
  nesting, a token stream, a tree, scopes), however shallow, and takes the
  embodiment; a broken program closes it with the barring edge. Lives under
  `languages/<id>/lenses/` and may declare any phase, `source` included (human
  ruling 2026-09-21).
- **shared component** — a React component more than one importer uses, stateful
  or not, the orchestrator among the importers it may serve; its core logic is
  plain TypeScript, tested apart from its React view, and it lives in a
  `components/` shelf every importer reaches (**up-or-across**) —
  `languages/<id>/lenses/components/` when one language's lenses share it, the
  package's own `components/` when the orchestrator or a second language imports
  it too (human ruling 2026-09-23: shared "within a languages lenses or
  top-level if all lanagues would benefit … orchestrator and lenses can even
  share", where top-level means relative to what needs it — the human's
  clarification the same day). None exists yet; the first one creates its
  directory (ledger row 157).
- **shelf** — a `lib/` or `components/` directory: the shared machinery of the
  directory that holds it; its entries are its **members**. A `lib/` holds plain
  TypeScript and no React; a `components/` holds React more than one importer
  uses, each with its core logic in plain TypeScript tested apart from its view
  (human rulings 2026-09-23). Where a shelf may sit, and who may import it, is
  **up-or-across**.
- **up-or-across** (shelf placement) — the one rule for where a shelf's members
  may sit and who may import them (human ruling 2026-09-23: "things would go in
  the lowest lib level that allows import-up|across access only (eg. no up-down
  paths)"; then, at U0's third design review, the lowest-level half dropped —
  "should we dash this rule and let things sit at higher-than-lowest shelf? was
  that an overly-restricitve rule with no benefit?", answered "Never-down only"
  — and this name chosen the same day over "lexical", which the package already
  spends on lexical stages, seams and scopes). Any directory may hold a shelf
  except the axis `languages/`. An importer takes from its own directory's
  shelves and every enclosing directory's, or from its own module's files (up),
  or from a sibling's public surface — its `index.ts` or `types.ts`, DEV.md §
  Module Boundaries (across) — and never from a sibling's shelf (down); a shelf
  member importing another member of its shelf is going up, since that shelf is
  its enclosing directory's, and a test file is an importer like any other. A
  shared thing may sit on any shelf every importer reaches that way: the lowest
  such shelf is not required, and where it goes is the author's judgement. When
  a new importer cannot reach a leaf, who it is decides: a second language
  hoists it to the package's `lib/` (a language never imports another — the
  eslint config's tier 2); the orchestrator or a contract does not, since
  neither may know a language (the courier model, human ruling 2026-09-17; "all
  contracts should be language-agnostic", human ruling 2026-09-22), so its edge
  is a dated exception a Phase 0 retires (`STUDY_LENSES_LIB_EXCEPTIONS` in
  `eslint.config.mjs`; DEV.md § Module Boundaries; ledger rows 56 and 112–114);
  and a React component the orchestrator and the lenses share goes to the
  package's `components/`, because the human's "orchestrator and lenses can even
  share" covers components, not leaves. Two narrower rules sit on top:
  `contracts/` imports only `contracts/` (DEV.md § Module Boundaries, stated and
  not yet encoded), and a leaf on the package's `lib/` or a language's `lib/`
  reaches a contract only for structural fact-types, type-only, when that
  structure is the leaf's own subject (`lib/README.md`, human ruling 2026-08-18)
  — a kind directory's shelf imports its own kind's contract types
  (`languages/js/evaluators/lib/README.md`), and a region's own shelf is that
  region's machinery (`orchestrate/lib/`). The eslint tiers encode never-down
  between the regions for each region's top-level `lib/` only; nested shelves
  (`languages/js/evaluators/lib/`, `lenses/writeme/lib/`) and `components/` are
  unencoded until the code commit after U0 that lands the shelf test (ledger row
  157).
- **canon** — a language's one notional machine,
  `languages/<id>/notional-machine.md`; every module beneath it is a lens on the
  canon (human ruling 2026-09-21).
- **projection** — what a language level is to its language's canon: a filter on
  static code for the orchestrator to gate, defining a sub-language, not a
  different language (human ruling 2026-09-21).
- **container directory** — a directory that holds modules and no machinery of
  its own (`contracts/`, `lenses/`, `languages/`, `languages/<id>/`, the kind
  directories under a language — `embodiments/`, `lenses/`, `evaluators/`,
  `levels/` — and a shelf whose entries are module directories; a `lib/` whose
  entries are files is its enclosing module's machinery, under that module's
  DOCS, or, outside any module, documents its single-file leaves in its README);
  it carries a README written for a cold start and no DOCS (human ruling
  2026-09-21). A directory holding a README ahead of any code is a module in
  Phase 0, not a container: it owes its DOCS at step 0.3.
- **evaluator** — the headless runner kind of study utility: its main operation
  executes code and emits events. Evaluators are consumed by lenses and never
  rendered themselves; a lens is never an evaluator. (Deliberately not "the
  generator kind": **generator** names the orchestrator's AI-authoring pane
  occupant, and one word for two unrelated things is the homonym this glossary
  exists to prevent.)
- **refusal-as-data** — the main-operation convention: on input it cannot serve,
  a utility returns a structured refusal result, never a throw. The refusal
  shape is part of each kind's shared contract.
- **language level** — a curated slice of JavaScript packaged as a passive,
  consultable library: a validator over the parse facts (the tokens/ast portion
  of the Facts), the snippet types the level admits, reference and
  notional-machine documentation, editor support, and semantic-model builders. A
  level answers when consulted — it is never a plugin and never an actor — and
  levels never ship lenses.
- **notional machine (NM)** — a semantic model of how a machine reads or
  executes a program: the bounded conceptual machine a learner can hold in their
  head. One canon per language — `languages/<id>/notional-machine.md` — and
  every module beneath it is a lens on that canon: re-interpretive, subtractive,
  never a second language; a level's NM is a projection, and a module without
  its own inherits the canon (human ruling 2026-09-21). Today the JavaScript
  canon is unwritten; the modules under `languages/js/` that carry their own —
  the reader's with `embodiments/js/`, jej's projection, the engine's, the
  questioners', the evaluators' — are lenses on the canon to come, and each
  language's README lists them; the evaluator kind's is the contract's.
- **JEJ (Just Enough JavaScript)** — the first language level: just enough
  JavaScript to write imperative, text-and-number interactive programs on a
  precise, bounded notional machine.
- **none-state** — the reserved empty level key meaning "no constraining level
  is selected". Its selector entry is a label, not a level; generic JavaScript
  editing applies.
- **settle** — the moment the buffer is re-embodied: the debounced pause after
  typing, or an immediate absorb — a type toggle's, an excursion-open's, or an
  accepted generated program's; **per-settle** means once per re-embodiment.
- **excursion** — the span from opening a surface over the editor (a lens, or
  the generator) to returning to it. The program, its type, the level, and the
  posture are frozen for the excursion; whatever the surface started dies with
  its mount.
- **edit intake** — the one seam through which the program's source changes. The
  editor raises into it per keystroke, and an accepted generated program reaches
  it too — raised as intent, committed by the orchestrator. No surface writes
  the source itself.
- **goal** — a language-owned axis of how the program is read, published by its
  embodiment module together with a default. The `js` module's goals are
  `module` and `script` — whether the program is treated as a script or a
  module, its **snippet type**. The host chooses the initial goal; the learner
  can toggle it for the session (goals are plain names and the first is the
  default: human ruling 2026-09-17).
- **strict / warn** — the two enforcement postures for a selected language
  level. Warn (the default) blocks nothing: warnings surface on the editor's
  surfaces and the study panel is untouched. Strict masks the study surfaces
  until the code conforms to the level.
- **enforcement mask** — the strict-posture overlay across the maskable
  surfaces. Its trigger is the selected level's verdict; what it covers is what
  lens fit produced — it never edits fit or accessibility.
- **four-audiences pedagogy** — a program's run output speaks to distinct
  audiences: the learner-as-user (dialog interactions), the developer (the
  console), the machine, and the reader. Run output renders per audience.

## The shape of the package

Six roles, mirroring the story above — roles, not directories, and not the
boundary rule's regions either (those are the entries of `STUDY_LENSES_REGIONS`
in `eslint.config.mjs` — `contracts`, `lenses`, `orchestrate`, `lib` and one per
language — DEV.md § Module Boundaries). Each module documents itself in its own
README and DOCS; a container directory carries a README alone (human ruling
2026-09-21). (Solid arrows: builds or drives; dotted: consults.)

```mermaid
flowchart TD
    host["the embedding site"]
    orch["orchestrator — renders everything:<br/>editor · phase panel · level UI"]
    emb["embodiment factory —<br/>facts + fit + accessibility"]
    lenses["lenses 🔬 — pedagogical views,<br/>offered per phase"]
    evaluators["evaluators — headless runners"]
    levels["language levels 🧭 —<br/>passive libraries, JEJ first"]
    host -->|"snippet + configuration"| orch
    orch -->|"embodies per settle"| emb
    emb -.->|"attaches what fits"| lenses
    lenses -->|"drive"| evaluators
    lenses -.->|"consult"| levels
    evaluators -.->|"consult"| levels
    orch -.->|"consults"| levels
```

| Role                      | What it is                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **orchestrator**          | the one mounted component: the editor (where the source is authored), the five-phase panel, the level UI, the guide; the composition root                                                                                                                                                                                                                                                             |
| **lenses**                | the component kind of study utility — views attached to phases by fit                                                                                                                                                                                                                                                                                                                                 |
| **evaluators**            | the runner kind — headless program execution, driven by evaluation-phase lenses                                                                                                                                                                                                                                                                                                                       |
| **language levels**       | passive consultable libraries — validator, docs, editor support, model builders; JEJ is the first                                                                                                                                                                                                                                                                                                     |
| **embodiment factory**    | turns a snippet into the frozen embodiment, level-blind                                                                                                                                                                                                                                                                                                                                               |
| **shared leaf libraries** | the generic leaves every region but `contracts/` may import (`lib/`: the deep-object utilities — freezing, cloning, configuration merging — the local LLM runtime) and each language's private ones (`languages/<id>/lib/`: for JavaScript the parser's readings, the execution engine, the loop guard, the questioners; its evaluators' own shelf, the execution handle and the environment refusal) |

Those six roles are laid out along a language axis (human ruling 2026-09-20/21:
"languages move to the top level of src/lib/study-lenses/ — js/ and later scm/ —
with embody/, lenses/, evaluators/, levels/ and the JS-only lib/ leaves under
each language"), under five live top-level code directories, beside the
package's user twin and with the deprecated tree beneath them:

```text
study-lenses/
  README.md · DOCS.md · PEDAGOGY.md   the package: its story, its model, this glossary, its sketch
  ux/            the package's user twin — personas, user journeys, wireframes — drawn at the orchestrator, where a person meets the package
  contracts/     the four kind contracts — embodiments/, lenses/, evaluators/, levels/ — language-agnostic by rule
  lenses/        the text lenses (parsons, writeme) and their shelf of helpers
  languages/     one directory per language, named by its id — js/, scm/ — holding everything that knows that language
  orchestrate/   the one mounted component
  lib/           the package's shelf, which every region but contracts/ may import: utils, local-llm
  evaluators-deprecated/   (deprecated) the evaluators that languages/js/evaluators/ was rewritten from; read-only until its ruled deletion lands (2026-09-16, reaffirmed 2026-09-21; ledger rows 87, 132); no code imports it
```

- [`contracts/`](./contracts/README.md) holds what a kind _is_: what an
  embodiment module publishes (`embodiments/`), what a lens is (`lenses/`), what
  an evaluator is (`evaluators/`, with the kind's own notional machine), what a
  language level is (`levels/`) — each a README, a DOCS and a `types.ts` every
  member is held to. This glossary owns what the shared words mean; each
  contract's README owns the contract those words name and adds the mechanics it
  alone owns (`contracts/embodiments/README.md` for the embodiment, its module
  and its envelope). They are gathered in one directory by the human's ruling of
  2026-09-21 ("what if all contracts are under study-lenses/contracts/"), and
  "all contracts should be language-agnostic" (human ruling 2026-09-22): a
  contract names no language and imports none, and where one still does today
  that is the contract's own Phase 0 to retire. The embodiment contract's
  directory carries the plural, `embodiments/`, since the human's ruling of
  2026-09-22.
- [`lenses/`](./lenses/README.md) holds the **text lenses** — the ones that read
  a program as characters and take the snippet alone, so they still work when
  the program is broken: parsons scrambles lines, writeme writes into a blank —
  and, on its `lib/`, the text lenses' helpers. A **machine lens** reads a
  structure the language defines and takes the embodiment, so it lives with its
  language (human ruling 2026-09-21, "all clear!": the line is what a lens
  _reads_). Lenses may share components, stateful ones too, and the orchestrator
  may share them with the lenses; a shared component keeps its core logic in
  plain TypeScript, tested apart from its React view, and lives in a
  `components/` shelf every importer reaches —
  `languages/<id>/lenses/components/` for one language's lenses, the package's
  own `components/` when the orchestrator or a second language imports it too
  (human ruling 2026-09-23; **up-or-across**, in the glossary). No `components/`
  directory exists yet: the first shared component creates it. A `lib/` holds
  plain TypeScript and no React. A language's `components/` reaches what its
  language's members reach, up or across; the package's own `components/`, when
  it is created, joins the eslint regions as a shelf every region but
  `contracts/` and `lib/` may import and that itself imports only `lib/` and
  `contracts/` — the agent's reading of "linting boundaries should also be
  updated accordingly", which the human answered "yup" (2026-09-23), encoded by
  the code commit after U0 (ledger row 157).
- [`languages/`](./languages/README.md) is the axis: `languages/js/` and
  `languages/scm/`, each named by the id a snippet's `lang` carries, each
  holding its **embodiment modules** (`embodiments/<module id>/` — plural,
  "there may be more than one", human ruling 2026-09-21; the default module
  carries the language id), its machine lenses, its evaluators, its levels, its
  translations and its private `lib/`. A language never imports another: what
  two need is generic and lives in `lib/`, or is a contract. The language's own
  `notional-machine.md` is its **canon**; a module beneath it that carries its
  own is a **lens** on the canon, and a level's is a **projection** (human
  ruling 2026-09-21). The axis's README states every rule a language directory
  obeys.
- [`orchestrate/`](./orchestrate/README.md) is the one mounted component — the
  editor, the phase panel (the rail, in the user twin's words), the level UI,
  the guide, the composition root — and nothing that reports on the learner (a
  planned `telemetry/` withdrawn by the human, 2026-09-23: "this can go away
  entirely"); the study, which lenses sit on which phase, is assembled here and
  nowhere else, though the JavaScript module still computes it too today (the
  **study** entry). The package's user twin, `ux/` at the root, models the
  readers this component serves and the interface it renders — the orchestrator
  is where a person meets the package, so the twin is drawn there (human rulings
  2026-09-23: "move it!", on the agent's recommendation, and "package's twin");
  whether a module without a `ux/` of its own inherits the package's is the
  human's to rule (ledger row 163).
- [`lib/`](./lib/README.md) holds the package's shelf of generic leaves — the
  local LLM runtime and, since the human's instruction of 2026-09-22, the
  package's own copy of the deep-object utilities, so that no import in the
  package's code resolves outside `study-lenses/`. Every shelf in the package,
  this one included, answers to one rule, **up-or-across**: a member may sit on
  any shelf its importers reach without reaching down into a sibling's, so a
  leaf only JavaScript imports may sit on `languages/js/lib/` or on this shelf,
  and which is the author's judgement — the layout of 2026-09-20/21 put the
  JavaScript-only leaves under the language, and they stay there. What does
  force a move is a second language: a language never imports another, so what
  two languages import sits here. The human's test of 2026-09-21, "could these
  ever be used by other language evaluators?", asked about prospective use; it
  was a placement ground until 2026-09-23 and is judgement now (the execution
  handle and the environment refusal, which it had hoisted, went back down to
  the JavaScript evaluators' shelf that day under a stricter reading the human
  relaxed the same day — ledger row 158 — and may stay there). Whether the tree
  keeps never-down is the shelf test's to say, a code commit after U0 (ledger
  row 157); `lib/README.md` carries what U0 measured, with the command and its
  scope.

Where does a thing live, then: a lens that reads the JavaScript syntax tree,
under `languages/js/lenses/`; one that reorders lines, under `lenses/`; a helper
only JavaScript imports, on a JavaScript shelf its importers reach —
`loop-guard` splices guard calls into JavaScript loops by the parser's reading
of them, and its one importer is the JavaScript evaluators' shelf; it sits on
`languages/js/lib/` because the human placed it there ("that implementation is
js-specific", human ruling 2026-09-21), and `languages/js/evaluators/lib/` would
satisfy the rule as well; a leaf two languages import, under `lib/`, since a
language never imports another; a component two Scheme lenses share, under
`languages/scm/lenses/components/` (the drawings module is in Phase 0 under that
language's `lenses/lib/drawings/`, READMEs and their ux menus, no code yet; its
React lands under `lenses/components/`, its owners' move before their own 0.3 —
ledger row 121); a contract, under `contracts/` and nowhere else.

Each container directory — `contracts/`, `lenses/`, `languages/`, a language
directory, the kind directories under it and every `lib/` shelf — carries a
README written for a cold start: which rulings shaped it, cited by wording and
date; what its members are and why each is here; where a reader goes next. Each
module directory carries a README and a DOCS (human ruling 2026-09-21; the entry
_container directory_ above).

## Navigation

- Parent: [`src/lib/`](../README.md)
- [`DOCS.md`](./DOCS.md) — the package-level architectural sketch: execution
  phases, data flow, structural constraints.
- [`contracts/`](./contracts/README.md) · [`lenses/`](./lenses/README.md) ·
  [`languages/`](./languages/README.md) ·
  [`orchestrate/`](./orchestrate/README.md) · [`lib/`](./lib/README.md) — the
  five live top-level code directories, each with a README for a cold start.
- The user twin: [`ux/`](./ux/) — `personas.md`, `user-journeys.md`,
  `wireframes.md`: the package's readers, their journeys and the interface they
  meet, drawn at the orchestrator. Its journeys 8 and 9 are the model in motion
  — an author curating a snippet, a learner studying pasted code — moved there
  from the package's former `WORKFLOWS.md`, which the human then deleted — the
  agent's fold, on the human's "package's twin" (2026-09-23).
