# embodiments

The embodiment spine. Every region that renders or consults the program works
from one question — _what is true about this program?_ — and the answer is built
per language, by an **embodiment module** that lives in its own directory under
the language axis, [`languages/<id>/embodiments/`](../../languages/README.md)
(`languages/js/embodiments/js/` holds the JavaScript one). This directory holds
nothing that runs in a learner's session: it states what every module publishes
and what every consumer may rely on — the snippet, the module contract, the
embodiment envelope, and the join contract a second language is held to. The
package [README](../../README.md) owns what the shared words mean; this document
owns the contract they name.

The centre of the design is the human's (human ruling 2026-09-16): everything
centres on the snippet's code and language; the orchestrator manages the study
experience, and every module — embodiments, lenses, language levels, evaluators,
editor features — owns its own **applicability** and opts in for the current
snippet. Nothing here decides pedagogy, and nothing here knows a language: the
spine is language-blind by construction.

## The courier model

The orchestrator is a courier, not a reader (human ruling 2026-09-17). Per
settle it makes four moves, and the shell's shapes are exactly what those moves
need:

1. **Ask.** Every embodiment module on the roster answers `applicability` over
   the snippet alone — cheap, synchronous, never a parse.
2. **Build.** Exactly one of the modules that opted in builds the **active
   embodiment** — directly, or behind a promise (human ruling 2026-09-17: a
   build may be asynchronous); the build never throws and never rejects, and a
   settle superseded before its build completes never becomes active.
3. **Read.** From the module's static `phases` and the embodiment's barring edge
   the orchestrator knows which phases exist, in what order, with what display
   copy, and which of them are open. What its rail, panel and caption draw from
   that is its own, in its own documents.
4. **Route.** Every consumer — lens, evaluator, language level — answers its own
   applicability over the pair `(snippet, embodiment)`; the mounted lens
   receives the pair with its configuration, a level receives the embodiment, a
   lens hands its evaluator a spec built from the same pair.

The orchestrator never reads `facts`. It carries them, sealed, from the module
that built them to the consumers that know how to open them. What it assembles
from the answers — the **study**: which lenses sit on which phase — is its own
and is defined in [`orchestrate/`](../../orchestrate/README.md).

```mermaid
flowchart LR
    snip["snippet<br/>(source · lang? · goal?)"]
    mods["the modules that opted in"]
    act["one active embodiment<br/>(barring edge + opaque facts)"]
    cons["fitting consumers<br/>(lenses · evaluators · levels)"]
    snip -->|"each module's applicability, over the snippet alone"| mods
    mods -->|"build — direct or behind a promise; never throws, never rejects"| act
    act -->|"routed sealed — opened only by the module's guard"| cons
    snip -->|"the same snippet, beside the embodiment"| cons
```

## The boundary

**In** — a snippet, and a roster of embodiment modules the orchestrator composes
(the roster is the orchestrator's; the shell receives nothing of its own — it
has no runtime).

**Out** — the contract: the types every module implements and every consumer
imports, and the conformance suite every module's own tests register.

**Not owned** — the study (assembled in `orchestrate/`); the rosters and the
choice among several opted-in modules; rendering, display copy the orchestrator
authors for its own stations, and the count lines; the language table and the
editor's grammar; level validation and any distilling of a language's facts (the
level's, behind the module's guard — how a level reaches a language's distilled
facts is the level spine's own question); any language's facts, its freeze set,
its readers and parsers — those are the module's, under its own directory, with
its own documents and tests.

**Depends on** — nothing. The spine's `types.ts` has no import: no parser, no
component library, no editor type crosses it. A language-bound consumer imports
its module's `guard` — a runtime edge from that consumer's region into the
module's directory, which the module's own documents and the lint zones account
for; the spine itself is imported by everyone and imports no one.

## The snippet

A snippet is the raw program passed in for study: `source`, the text; `lang`,
the id of the language it is written in, where one is listed; `goal`, the
language-owned axis of how the program is read, where the language has one. The
contract names it twice, because two positions see it differently — the pattern
the orchestrator already uses for its host props and its settled snippet:

- a **snippet** (`Snippet`) is what every module's `applicability` reads: `lang`
  optional, `goal` as listed and unresolved. `lang` is optional and the
  orchestrator never invents one (human ruling 2026-09-17): a fence or a host
  may list none, and every module's applicability still runs — the applicability
  is the only thing that decides whether an embodiment is relevant to a snippet.
  An applicability does not depend on `goal`: at that position it may name
  another module's goal, or nothing.
- a **resolved snippet** (`ResolvedSnippet`) is what the chosen module's `build`
  receives, and what a consumer receives beside an active embodiment: `goal`
  decided — the key is always present, and that presence is what "decided"
  means; its value is `undefined` where the language has no goal axis. The
  orchestrator resolves it once per settle, after the module is chosen: a stated
  goal the module publishes stands; an absent or unpublished one resolves to the
  module's default, with a development-mode report when unpublished; a module
  without goals receives `undefined`. A resolved snippet is a snippet, so a
  consumer's applicability reads either; a snippet is not a resolved one, so a
  builder cannot be handed an unresolved goal — a type fact, unlike the
  applicabilities' arity.

A registered language is a record the orchestrator keeps beside its language
table; the id string is all a snippet carries.

## An embodiment module

One per language directory, exported as a passive object — data and pure
functions, never an actor:

| member          | what it is                                                                                                                                                |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | the module's identity: the roster refuses a collision loudly, and a fence may name it                                                                     |
| `label`         | what a learner reads in the selector when more than one module opted in                                                                                   |
| `phases`        | the phase specs, in order, after `source` — static: the same for every snippet; may be empty                                                              |
| `goals`         | optional: the goal names the language publishes — at least one where present, the first being the default; absent means the language has no goal axis     |
| `applicability` | a `SnippetApplicability` — cheap, synchronous, never parses; reads the snippet, and whatever of it the module cares about, `lang` included or not         |
| `build`         | the builder: resolved snippet in, frozen embodiment out — directly or behind a promise; never throws, never rejects — a failure is data on the embodiment |
| `guard`         | the type guard that recognises the module's own `facts`; the one way a consumer narrows the opaque member (human ruling 2026-09-17: a required member)    |

No module declares which languages it serves (human ruling 2026-09-17): language
is a matter for its applicability and its guard, and a declared list would be a
second thing to keep in step with them. A module's public surface is this object
and the module's own `types.ts`; a file beside them is an implementer, and
importing one is outside the contract.

The phase list is the module's declaration, not the embodiment's: the rail never
changes shape while a learner types in one language, and a phase that appears
and vanishes per keystroke cannot exist. A **phase spec** is a name in the
module's own vocabulary and the copy a learner reads for it — a label and an
authored short label, never a truncation. `source` is the orchestrator's own
station and no module publishes it.

## The embodiment

What `build` returns, deep-frozen by the module (human ruling 2026-09-17: the
builder freezes what it built — it alone knows which objects it borrowed and
must not reach):

- **the barring edge** (`barringEdge`) — accessibility, as one value or none:
  the first phase that needed a failed stage's result, and the cause. Every
  phase from that one on is barred with that cause; every phase before it is
  open; no edge means every phase is open (human ruling 2026-09-17). A stage's
  failure never bars the phase that studies it — the failure renders inside that
  phase, and the edge falls on the first phase after it that depends on the
  stage's result: in the JavaScript module a spelling failure leaves `tokens`
  open and puts the edge at `ast`. The orchestrator draws the edge _between_
  stations, just before the edge's phase — that rendering is
  [`orchestrate/`](../../orchestrate/README.md)'s, and its glossary entry of the
  same name names the boundary this value describes. Barring is a suffix by
  construction — there is nothing to normalise and no scattered set to refuse —
  which asks one thing of a module: order its phases so that a phase never
  precedes one it depends on.
- **`facts`** — the module's own truth about the program, typed `unknown` on the
  envelope. Opaque to the orchestrator; opened by a consumer only through the
  module's guard, and re-narrowed on every read that crosses a function boundary
  — the idiom the `spellme` lens core documents.

A **stage** is one step of the module's own derivation, named in the module's
vocabulary. A stage is not a phase: a phase is where a stage is studied, and a
module may derive something no phase shows (human ruling 2026-09-17 — in the
JavaScript module the source⇄tree binding is such a stage). A **stage cause** is
what a failed stage publishes: the `stage` that failed, the machine's own
`message` verbatim, its `offset` in UTF-16 code units when the machine reports
one, a plain `position` (line and column) when it reports that, and the
`framing` a learner reads around the machine's words. The framing is required
and is the module's (human ruling 2026-09-17): the stage name is machine
vocabulary that no surface may draw, and the orchestrator has no words of its
own for a stage it does not know. Display copy travels with the embodiment for
the same reason a lens carries its own label — an author outside the
orchestrator's region owns the string. The obligation travels with the
ownership: published copy is learner copy — a label, a short label or a framing
carries no machine vocabulary, by the same rule the orchestrator's own strings
and every lens's label already answer to (its `has-machine-vocabulary` test),
and the conformance suite applies that rule to every module's copy.

## The join contract

What a second language is held to, in the present tense:

1. **Identity, phases, an opt-in, a builder and a guard.** A module exports its
   `id`, its `label`, its `phases`, its `goals` where the language has any (at
   least one where present), an `applicability` that reads the snippet alone, a
   `build`, and a `guard`. The applicability is cheap and synchronous and parses
   nothing; reading only the snippet is a conformance obligation, not a type
   fact — the type system admits a second _optional_ parameter in both
   directions and refuses only a _required_ one.
2. **A module recognises its own output.** For every snippet the module opts in
   on, `guard` accepts the `facts` its `build` produced, and `guard` rejects
   every other module's facts — the property every consumer's narrowing rests
   on.
3. **The build never throws, never rejects, and always settles.** `build`
   returns the embodiment directly or behind a promise; a failure is a stage
   cause on the embodiment, never a throw and never a rejection; a promised
   build settles. `build` may be called again for a later settle before an
   earlier call settles: a module tolerates overlapping builds, or serialises
   them itself. The build is pure: the orchestrator may discard a superseded
   settle's result, so a build leaves nothing behind that the discard cannot
   undo.
4. **Failures are data.** A failed stage publishes a stage cause; its offsets
   are UTF-16 code units into the source — the package's one span currency.
5. **A stage is not a phase.** Every phase a cause bars is a published phase
   name; the cause's own `stage` need not be one, and it carries its own
   `framing`.
6. **Accessibility is the barring edge.** At most one edge, or none; the suffix
   rule is structural. The module's phase order is monotone in dependency — an
   obligation the suite cannot check, since the dependencies are the module's
   own.
7. **Published data is frozen plain data.** Everything reachable from the
   embodiment is deep-frozen and holds no `Map` or `Set`, stopping only at the
   freeze exceptions the module documents — objects it holds but does not own.
8. **Published copy is learner copy.** A phase's label and short label and every
   cause's framing are read by a learner and carry no machine vocabulary.
9. **A module's consumers are its own.** Its lenses declare `phase:` in its
   phase names and answer `false` for another module's embodiment; its
   evaluators' specs carry its own facts behind its guard.

## What a module and a consumer may rely on

Stated here at contract level; the intake that enforces them is the
orchestrator's, and it names the asserting site in its own documents.

- Exactly one active embodiment exists per settle when any module opts in,
  arriving when its build completes; a settle superseded before then never
  becomes active, and what the orchestrator shows while a build is pending is
  its own. Which module builds, when several opt in, is the orchestrator's
  policy (a fence's choice, else a session choice, else roster order) — see
  [`orchestrate/`](../../orchestrate/README.md). When none opts in, the surface
  is the editor and the source-phase lenses.
- A throwing applicability — a module's or a consumer's — is a defect, never a
  program state: the offender is treated as not opted in, a loud
  development-mode report names it, and the settle continues. A throwing or
  rejecting `build` is a defect too, and it ends its settle with no active
  embodiment — the none branch — with a report; no second build is attempted for
  that settle.
- A fence naming a module that did not opt in, or an id no roster entry carries,
  is ignored with a development-mode report; the default choice applies.
- A session choice among opted-in modules applies while its module opts in and
  is not forgotten when it does not.
- A lens declaring a phase the active module does not publish attaches nowhere;
  development reports it only when the lens's applicability said yes, and a
  focus request naming it falls back to normal rendering.
- Phase names are scoped to the active module and `source` is reserved. A
  duplicate name, a published `source`, or an edge naming an unpublished phase
  is a module defect: reported, and the module treated as not opted in. A module
  with no phases has no edge. The number of phases has no domain — no copy,
  count or type may assume one.
- The intake's development-mode reports are exactly these: a throwing or
  rejecting applicability or build; a lens declaring an unpublished phase when
  its applicability said yes; a malformed module declaration; a fence naming a
  module that is not there; a stated goal the module does not publish. The
  suffix rule needs none — the barring edge made it unbreakable.

## Conformance

The join contract is a behavioural bar, and the spine has no runtime to test it
with, so the bar is a **conformance suite**: under `tests/conformance/`, one
spec module per clause, each a describe-registering factory over an injected
embodiment module — the pattern of the engine's agnostic tier, whose spec
modules carry no `.test.ts` suffix so the unit project never collects them on
their own — registered by every module's own tests, so a clause that one
language satisfies and another does not fails the second language's run and no
other. A spec module awaits `build`, so one body serves a direct and a promised
build alike. One clause the suite cannot check is said so in the contract (the
phase order's monotonicity); every other clause is a spec module. The spine's
own suite, `tests/type-contracts.test.ts`, pins the contract's type-level claims
— what the compiler can be made to refuse, and the limits it cannot — and is
live-green: a types-only contract has no behaviour to bank skipped.

## What lives here

| File                                                                          | Audience       | What it is                                                                       |
| ----------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------- |
| `README.md` (this)                                                            | contributors   | the spine's domain model and glossary                                            |
| [`DOCS.md`](./DOCS.md)                                                        | developers     | the architectural sketch: the data's journey and the constraints on every module |
| [`types.ts`](./types.ts)                                                      | every consumer | the contract — the snippet, the module, the embodiment, the two applicabilities  |
| `tests/type-contracts.test.ts`                                                | implementers   | the type-level claims, live-green                                                |
| `tests/conformance/`                                                          | implementers   | the behavioural bar, one spec module per clause, registered by each module       |
| [`languages/js/embodiments/js/`](../../languages/js/embodiments/js/README.md) | contributors   | the JavaScript embodiment module, with its own documents, twins and tests        |

## Glossary — the spine's terms

The package glossary owns the shared meanings; these entries add the mechanics
the spine owns.

- **snippet** — the raw program passed in: `source`, `lang` where a language is
  listed, `goal` where the language has one — as listed, unresolved: what every
  module's applicability reads.
- **resolved snippet** — the snippet with its `goal` decided against the chosen
  module's goals — the key always present, `undefined` where the language has no
  goal axis: what `build` receives, and what a consumer receives beside an
  active embodiment. A subtype of the snippet, never the reverse.
- **language** — what a snippet is written in, named by its id string (`lang`).
  The registered record — id, label, grammar key — and its table are the
  orchestrator's; the spine carries the id only.
- **goal** — a language-owned axis of how the program is read, published by the
  module with a default. The JavaScript module's goals are `module` and
  `script`, its snippet type.
- **embodiment module** — the passive object under a language directory: `id`,
  `label`, `phases`, `goals`, `applicability`, `build`, `guard`. Not a study
  utility: it has no main operation, it produces what the utilities consume.
- **builder** — the module's `build`: resolved snippet in, frozen embodiment
  out, directly or behind a promise; never a throw, never a rejection, always a
  settlement; tolerant of overlapping calls; pure.
- **guard** — the module's type guard over `facts`: the one way the opaque
  member is narrowed, by the module that produced it.
- **embodiment** — what a builder returns: the barring edge and the opaque
  facts, deep-frozen. Nothing else — copy lives on the module's phase specs and
  on the cause, the study lives in the orchestrator.
- **active embodiment** — the one embodiment built this settle; every consumer
  opts in against it, and no other exists.
- **phase** — a place a learner stops to study, named by the module in its own
  vocabulary; `source` is the orchestrator's station and precedes every module
  phase.
- **phase spec** — a phase's name, its label, and its authored short label: the
  module's static declaration of one phase.
- **accessibility** — whether a phase is open or barred, read off the barring
  edge: barred from the edge's phase on, open before it.
- **barring edge** — the embodiment's one value for accessibility: the first
  barred phase and the cause that bars it, or nothing; never the phase that
  studies the failed stage. The orchestrator draws it between stations, and its
  glossary entry of the same name names that boundary.
- **stage** — one step of a module's own derivation, in its own vocabulary; not
  necessarily a phase.
- **stage cause** — what a failed stage publishes: `stage`, `framing`,
  `message`, and the machine's `offset` and `position` where it reports them.
- **framing** — the learner-facing words a module authors around a stage's
  machine message; required on every cause.
- **facts** — the module's own truth about the program, opaque on the envelope
  and opened by the guard. The JavaScript module names its value **Facts**.
- **applicability** — the opt-in predicate: a module's reads the snippet alone
  (`SnippetApplicability`); a consumer's reads the snippet and the active
  embodiment where one was built (`Applicability`). "Opts in" is its verb.
- **consumer** — a lens, an evaluator or a language level: anything that opts in
  against the pair `(snippet, embodiment)` and reads what a module built.
- **language-blind / language-bound consumer** — a consumer that answers from
  the snippet alone serves every language; one that reads a module's facts
  serves that module and answers `false` to every other embodiment.
- **machine vocabulary** — the package's own words (`embodiment`, `lens`,
  `applicability`, the data names of phases and stages …) that no learner-facing
  string may carry — the word "phase" itself passes; the orchestrator's
  `has-machine-vocabulary` test is the rule's one home, and published copy
  answers to it.
- **spine** — a region's contract root: the README, `types.ts` and DOCS every
  module or kind under it implements — the lens spine, the level spine, this
  one.
- **station** — the orchestrator's word for a phase as its rail renders it;
  defined in [`orchestrate/`](../../orchestrate/README.md), used here only to
  say what a module does not own.
- **roster** — an ordered, append-only collection the orchestrator composes,
  built-in entries before injected ones, collisions loud: there are three —
  embodiment modules, lenses, language levels.
- **fence** — the code fence in curriculum markdown that brings a snippet in: it
  lists the initial language and may name the module to build.
- **freeze exception** — an object reachable from an embodiment that the module
  holds but does not own — a process-global the parser shares across every
  parse, say — which the module's freeze must not reach and its documents name.
- **conformance suite** — the behavioural bar under `tests/conformance/`: one
  spec module per join-contract clause, registered by every module's tests.
- **study** — the orchestrator's assembly of which lenses sit on which phase;
  defined in [`orchestrate/`](../../orchestrate/README.md), never here.

## Navigation

- Package root: [`../../README.md`](../../README.md) — the domain model and the
  package glossary.
- [`DOCS.md`](./DOCS.md) — the architectural sketch, the data flow and the
  structural constraints.
- [`types.ts`](./types.ts) — the contract.
- [`languages/js/embodiments/js/`](../../languages/js/embodiments/js/README.md)
  — the JavaScript embodiment module.
- [`../../orchestrate/`](../../orchestrate/README.md) — the study, the rosters,
  the language table, the intake.
