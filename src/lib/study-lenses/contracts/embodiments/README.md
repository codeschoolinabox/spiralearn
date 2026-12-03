# embodiments

The embodiment kind. Every member that renders or consults the program works
from one question — _what is true about this program?_ — and the answer is built
per notation, by an **embodiment module** that lives in its own directory under
the notation axis, `embodiments/<language>/<module>/`. This directory holds
nothing that runs in a learner's session: it states what every module publishes
and what every consumer may rely on — the module contract, what a build takes,
the embodiment, and the join contract every language is held to. The package
[README](../../README.md) owns what the shared words mean; this document owns
the contract they name.

Everything centres on the snippet — its code and its two languages; the
orchestrator manages the study experience, and a lens and an evaluator each own
their **applicability**. Nothing here decides pedagogy, and nothing here knows a
language: the kind is language-blind by construction.

## The courier model

The orchestrator is a courier, not a reader. On a load it makes four moves, and
the kind's shapes are exactly what those moves need:

1. **Fetch.** The pack each building module's builds take, in the snippet's
   `hl`, is fetched before its build, never inside it; English, and a module
   with nothing to translate, have none. Which pack that is belongs to the
   module that will build.
2. **Build.** Every module that declares the snippet's `extension` builds an
   embodiment from the snippet, its pack and the untranslated posture, directly
   or behind a promise; the build never throws and never rejects, and what a
   load overtaken by a later one built is never shown.
3. **Read.** From an embodiment's phases and its barring edge the orchestrator
   knows which phases exist, in what order, with what display copy, and which of
   them are open. From its features and what it left untranslated, it knows what
   the selectors and the lifecycle display say. In development it reads its
   evaluator faults. What it draws from that, which of a program's embodiments
   it shows, and what it does with the names their modules and evaluators
   declare, is its own, in its own documents.
4. **Hand on.** A mounted lens receives whole each embodiment it is handed; the
   level the learner holds is run over the embodiment its own module built; a
   lens drives the evaluations its embodiments carry.

The orchestrator never reads `facts`. It carries them, sealed, from the module
that built them to the consumers that know how to open them. What a lens builds
and raises is the lens kind's ([`../lenses/`](../lenses/README.md)). The four
moves are the orchestrator's on a load, and fetching is not its alone: it also
fetches the packs it hands a lens at mount, for the modules that lens translates
into, and a lens that builds may still fetch a pack itself.

```mermaid
flowchart LR
    snip["snippet<br/>(source · extension · hl · title · the language's fields)"]
    inp["build input<br/>(snippet · pack or none · untranslated posture)"]
    act["one embodiment<br/>(self-describing · barring edge · sealed facts · lazy evaluations)"]
    cons["consumers<br/>(a lens · the level held · the lifecycle display)"]
    snip -->|"the pack fetched before the build, never inside it"| inp
    inp -->|"build — direct or behind a promise; never throws, never rejects"| act
    act -->|"handed on whole — facts opened only by the module's guard"| cons
    cons -->|"a lens builds through the same module, and raises"| act
```

## The boundary

**In** — a build input: the snippet, the pack its module's builds take in its
`hl` where one is needed, and the untranslated posture. The kind receives
nothing of its own — it has no runtime.

**Out** — the contract: the types every module implements and every consumer
imports, and the conformance suite every module's own tests register.

**Not owned** — what is shown of a program several modules built, where several
declare a snippet's extension; fetching; rendering, and the copy the
orchestrator authors for its own frame; level judgement (a level's, over the
finished embodiment, behind the module's guard). Nor any language's facts, its
freeze set, its readers and parsers — those are the module's, under its own
directory, with its own documents and tests. Nor the snippet
([`../snippet/`](../snippet/README.md)), the features list
([`../features/`](../features/README.md)), the text map and the static entity
([`../map/`](../map/README.md)), learner copy
([`../message/`](../message/README.md)), the pack
([`../pack/`](../pack/README.md)) and the evaluator
([`../evaluators/`](../evaluators/README.md)) — each its own kind's.

**Depends on** — the sibling kinds, type-only, and nothing else: no parser, no
component library, no editor type crosses it. A language-bound consumer imports
its module's `guard` — a runtime edge from that consumer into the module's
directory; the kind itself is imported by everyone and imports no member.

## An embodiment module

What reads a **notation** — one way a language's programs are written — and
builds the embodiment. One per directory in a language's folder under
`embodiments/`, exported as a passive object — data and pure functions, never an
actor:

| member       | what it is                                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`         | the module's identity: its directory's path under `embodiments/`, folders joined by `:` — `minimal:bare` — so no two modules share one                 |
| `names`      | what a learner reads for each folder of that path, in order: a label and a one-sentence description, with the catalogs that word them                  |
| `language`   | the id of the language whose programs it produces, named in full                                                                                       |
| `extensions` | the file extensions it reads, at least one; a snippet is built only by a module that declares its extension                                            |
| `evaluators` | its evaluators — the evaluator objects themselves, in no order and with no default; a build asks every one; empty for a module with none               |
| `phases`     | the phase specs, in order — static: the same for every snippet                                                                                         |
| `build`      | the builder: a build input in, frozen embodiment out — directly or behind a promise; never throws, never rejects — a failure is data on the embodiment |
| `guard`      | the type guard that recognises the module's own `facts`; the one way a consumer narrows the opaque member                                              |

A language may have several modules — two interpreters of one language, say —
and each embodiment names the one that built it. **There is no default module.**
Every module that declares a snippet's extension fits the snippet and builds it;
where none does, the snippet is not offered. A version or a mode of one
extension is another module, or a field its language adds to the snippet, as
that language decides. What a learner sees of several modules is the
orchestrator's. A module may declare several extensions, and an empty list is a
module defect. What must be known before a build — the phase list, which pack is
fetched, the module's names and its evaluators — is a module's. A setting of the
program's own that only a build reads is a field its language adds to the
snippet. A module's public surface is this object, at its directory's
`index.ts`, and the files of its `types/`. Any other file there is an
implementer, and importing one is outside the contract.

The phase list is the module's declaration, not the embodiment's: the lifecycle
never changes shape while one module builds what a learner types, and a phase
that appears and vanishes per keystroke cannot exist. A **phase spec** is a name
in the module's own vocabulary and the copy a learner reads for it — a label and
an authored short label, never a truncation — each a
[message](../message/README.md) of the module's own, or of its language's where
several modules declare that phase. A module declares its whole lifecycle, the
phase that shows the text as written included: plain text has two phases, a
language that is parsed and run has more, and the contract reserves no phase
name. A module declares at least one phase; an empty list is a module defect.

A module's **names** are what a learner reads for the module: one entry for each
folder of its id, in path order, each a label and a one-sentence description
with the catalogs that word them ([message](../message/README.md)). Each folder
declares its own entry once — a language's folder in a file of its own, a
module's in the module — and the modules beneath a folder read that one. A
language has a folder on each axis, and each declares the language's names;
nothing checks that the two agree. The orchestrator words a module's names, in
the UI's human language; a build never does. Where a learner reads them is the
orchestrator's to state.

A module **lists** its evaluators: its `evaluators` holds the evaluator objects
themselves, possibly none, and nothing else is declared of them. Their order
means nothing, and none is a default. Whoever holds a module reads each one's
id, its machine and its names off the list. A lens, and whoever else holds the
list, runs a listed evaluator only through an evaluation an embodiment carries:
only a build makes a program value from a snippet, and only the module's wrapper
shows a run's events. The list is typed by the bare evaluator, so the compiler
refuses a typed call of an entry's `main` or `applicability`. A module's own
build asks each applicability and closes each evaluation over `main`, through
its own imports of those evaluators, and an evaluator may wrap another
([the evaluator kind](../evaluators/README.md#rules-every-evaluator-obeys)). The
list is static, and a build asks every evaluator on it. Which of them a given
program carries an evaluation of is each evaluator's own answer, known only once
that program is built.

## What a build takes

`build` takes one **build input** ([`types.ts`](./types.ts)):

- **the snippet** — typed as the [base snippet](../snippet/README.md), so a
  caller that does not know the language can hand one over; the module reads its
  language's own fields off it, a missing one at its default;
- **the pack** the module's builds take in the snippet's `hl`, or `null`:
  English has none, a module with nothing to translate has none, and none is
  handed when the translations root cannot be reached;
- **the untranslated posture** — what the build does with a code element the
  pack leaves untranslated: `error`, the default; `warn`; or `pass-through`.

The pack and the posture are inputs, so the build stays pure, and a change of
either is a new build. No second function sits beside `build`: rendering a
program in another human language is the translator's, a member of the package's
`lib/`, and what it returns is a snippet, which is built like any other.

**Canonicalizing is the first stage of every build.** Where the snippet's `hl`
is not English, the module translates the source to English through the pack and
keeps the [text map](../map/README.md) between the two texts; every later stage
runs on the canonical source. With `hl` English, or nothing to translate, and a
notation that is not lowered (below), both texts are the same and the map is the
identity. What can stop it:

- under every posture — no pack handed where `hl` is not English and the module
  has something to translate; a learner's own name that collides with a
  translated word; a word the pack cannot place;
- under `error` only — a code element the pack leaves untranslated. Under `warn`
  and `pass-through` that element stays in English, canonicalizing goes on, and
  the embodiment lists it among what it left **untranslated**, so the lifecycle
  display can say so. How each of the two is shown is the orchestrator's.

Each is a stage cause like any other. Where canonicalizing fails there is no
English text to run on: the embodiment's canonical source is then the source as
written, under the identity map, so the cause's `written` equals its `span`, and
the barring edge bars every phase that needs the canonical text, and no
evaluation is carried: a build whose canonicalizing failed asks no evaluator.

A module whose notation is lowered into another notation of its language
canonicalizes by that rewriting: its canonical source is the lowered text, and
its text map ties each stretch of what the learner wrote to the stretch it
became.

## The embodiment

What `build` returns, deep-frozen and branded by the one function every module
passes its result through, a member of the package's `lib/` — the builder
freezes what it built, since it alone knows which objects it borrowed and must
not reach. An embodiment describes the literal snippet it was built from, and
nothing else:

- **the snippet and the module id** — the snippet as handed, the language's own
  fields resolved to their defaults, and the id of the module that built it. An
  embodiment is self-describing;
- **the canonical source and the text map** (`map`) — every `span`, in the
  entities, the causes, what it left untranslated and the events a machine
  emits, indexes the canonical source; beside each `span` on an entity, a cause,
  an untranslated element and a resolved span slot stands `written`, the same
  place in the source as written ([map](../map/README.md)) — the build projects
  every place it publishes, and the module's wrapper of a run every place on a
  shown event, so that a lens converts none of them; a span a module keeps in
  its own facts beyond the entity header is promised no `written` (join clause
  10);
- **the entwinement** (`entwinement`) — the two indexes over the program's
  [static entities](../map/README.md#static-entities), by id and by canonical
  offset: the entry points into the module's static data that need no guard.
  Required, and empty for a module with nothing to tie. Their entries are the
  same frozen objects the facts hold, each carrying the shared header — its
  place in both texts where it has one, attached by the stage that made it; a
  language-bound consumer that goes from an event's id to its typed entity reads
  it from its module's facts, behind the guard — through an index there, where
  the module publishes one — so the guard stays the one narrowing;
- **the phases** — the module's phase specs with their copy resolved in the
  snippet's `hl`;
- **the barring edge** (`barringEdge`) — accessibility, as one value or none:
  the first phase that needed a failed stage's result, and the cause. Every
  phase from that one on is barred with that cause; every phase before it is
  open; no edge means every phase is open. A stage's failure never bars the
  phase that studies it — the failure renders inside that phase, and the edge
  falls on the first phase after it that depends on the stage's result: a
  spelling failure leaves the phase that shows the tokens open and puts the edge
  at the phase that shows the tree. Barring is a suffix by construction — there
  is nothing to normalise and no scattered set to refuse — which asks one thing
  of a module: order its phases so that a phase never precedes one it depends
  on;
- **`facts`** — the module's own truth about the program, typed `unknown` on the
  envelope. Opaque to the orchestrator; opened by a consumer only through the
  module's guard, and re-narrowed on every read that crosses a function
  boundary. A guard is per module: two modules of one language recognise their
  own facts and reject each other's;
- **the evaluations** — one for each evaluator the module lists whose
  applicability accepted the program, lazy (below);
- **the evaluator faults** (`evaluatorFaults`) — one entry for each evaluator
  the module lists whose applicability threw: the evaluator's id and the error's
  message. Empty for nearly every build; it is there because a build is pure and
  reports nothing, so a defect it met is kept on the data for whoever holds the
  embodiment to show or log;
- **the features** — the [features list](../features/README.md) of the program:
  what a coverage check reads, and part of what a level's judgement reads;
- **the pack and the posture it was built with, and what it left untranslated**
  — so that a lens rebuilding through the same module, in the same `hl`, needs
  nothing more than what it was mounted with. The pack an embodiment carries is
  one source of a pack, not the only one: a lens is handed packs at mount for
  the modules it translates into, and may fetch one itself.

An embodiment carries **no level verdict** and no chosen level: `build` runs no
level, and a program that breaks the learner's level is still built whole.

A **stage** is one step of the module's own derivation, named in the module's
vocabulary. A stage is not a phase: a phase is where a stage is studied, and a
module may derive something no phase shows — the binding between a syntax tree
and the characters it read is such a stage. A **stage cause** is what a failed
stage publishes: the `stage` that failed; the `framing` a learner reads — a
resolved message of the module's own, or of its language's where several modules
share one, in the snippet's `hl`, the machine's own words riding inside it as a
value slot; and the place the failure belongs to, where the machine reports one
— its `span` in the canonical source and its `written` in what the learner
wrote. The framing is required and is the module's: the stage name is machine
vocabulary that no surface may draw, and the orchestrator has no words of its
own for a stage it does not know. Display copy travels with the embodiment for
the same reason a lens carries its own label — an author outside the
orchestrator owns the words. The obligation travels with the ownership:
published copy is learner copy — a label, a short label or a framing carries no
machine vocabulary.

## Evaluations

`build` is pure and always settles, so evaluation is **lazy**: for each
evaluator the module lists whose applicability accepted the program, the
embodiment carries an **evaluation** — the run, closed over the program, not yet
started. An evaluation names its evaluator and the
[notional machine](../nm/README.md) that evaluator emits, and carries two
things:

- **`run`** — given the machine's event-filtering configuration, which the lens
  supplies, it answers as the evaluator's `main` would — with a handle, or a
  refusal as data — the handle being the evaluator's, wrapped by the module so
  that its events arrive shown: whatever that evaluator's handle adds beside the
  kind's own handle — the streaming handle, or the settle base where it only
  settles — is carried through as the evaluator made it, and the handle from
  `run` has an iterator exactly where the evaluator's has one. The events such a
  handle delivers, where it streams, and the `events` of the result it settles
  with, where the evaluator lists them there, are **shown events** — labels
  resolved in the snippet's `hl`, each span with its place in the source as
  written beside it — so a lens translates none of them and converts none. A
  handle with nothing to show — an evaluator's that names no machine, or a
  settle-only one whose result has no `events` — is handed on as the evaluator
  made it. Creation stays inert: nothing runs before the handle is first
  consumed;
- **`initialState`** — the state a run of that machine starts from, for the
  machine's `apply` and `revert` to move. The language derives it as it sees
  fit: from its static stages where it has them, structure holding no values;
  empty where it has none. A statically built environment may ride it. It is
  `null` where the evaluation names no machine.

A build asks every evaluator its module lists: it calls each one's applicability
once, over the program value its language declares. That value is the
language's: the canonical source, the language's own configuration, and whatever
else its language carries on it — its parsed tree, a static failure, a
statically built environment
([the evaluator kind](../evaluators/README.md#what-an-evaluator-receives)).
Which evaluators accept is each one's own answer, and may differ from one
program to the next. The embodiment carries an evaluation for each listed
evaluator that accepted, and for no other: one that rejected the program gets
none, and one whose applicability threw gets none and is named among the
embodiment's evaluator faults, with the error's message — the build still
settles. A module that lists no evaluator conforms: its embodiments carry no
evaluation and name no machine. How an evaluation's events arrive — streamed,
listed on its result, or both — is its evaluator's, stated in that evaluator's
own documents ([the evaluator kind](../evaluators/README.md#the-handles)). An
evaluation's types beyond this envelope are its machine's and its evaluator's; a
lens that draws a machine checks the machine the evaluation names and asserts
the evaluation to that machine's types — the one type assertion the contract
leaves to a consumer, since no type ties a machine id to its types.

## The join contract

What every language's module is held to, in the present tense:

1. **Identity, names, a language, extensions, a list of evaluators, phases, a
   builder and a guard.** A module exports its `id`, its `names` — one entry for
   each folder of its id — its `language`, its `extensions` — at least one — its
   `evaluators`, each with one entry of names for each folder of its own id, its
   `phases`, a `build` and a `guard`.
2. **A module recognises its own output.** `guard` accepts the `facts` its
   `build` produced, and `guard` rejects every other module's facts — the
   property every consumer's narrowing rests on.
3. **The build never throws, never rejects, and always settles.** `build`
   returns the embodiment directly or behind a promise; a failure is a stage
   cause on the embodiment, never a throw and never a rejection; a promised
   build settles. `build` may be called again before an earlier call settles: a
   module tolerates overlapping builds, or serialises them itself. The build is
   pure: it reads nothing but its input, and the result of a build a later one
   overtook may be discarded with nothing left behind that the discard cannot
   undo.
4. **Failures are data.** A failed stage publishes a stage cause; its span is in
   UTF-16 code units into the canonical source — the package's one span
   currency.
5. **A stage is not a phase.** Every phase a cause bars is a declared phase
   name; the cause's own `stage` need not be one, and it carries its own
   `framing`.
6. **Accessibility is the barring edge.** At most one edge, or none; the suffix
   rule is structural. The module's phase order is monotone in dependency — an
   obligation the suite cannot check, since the dependencies are the module's
   own.
7. **Published data is frozen plain data.** Every embodiment passes through the
   one function that deep-freezes and brands it; everything reachable from it is
   frozen and holds no `Map` or `Set`, stopping only at the freeze exceptions
   the module documents — objects it holds but does not own.
8. **Published copy is learner copy.** A phase's label and short label and every
   cause's framing are messages of the module's own, or of its language's where
   several modules share one, resolved in the snippet's `hl` — in English where
   the catalog lacks one — and carry no machine vocabulary.
9. **An embodiment describes its input.** Its snippet, pack and posture are the
   ones `build` was handed; its module id is the module's; its phases are the
   module's, in order.
10. **Two texts, one map, and every place in both.** The text map covers the
    source as written and the canonical source whole, and is the identity where
    nothing was translated or lowered. Every `span` the embodiment holds or a
    shown event carries lies inside the canonical source. On a static entity, a
    stage cause, an element left untranslated, a span slot of a resolved message
    and a shown event, a `written` stands exactly where a `span` does, lies
    inside the source as written, and is that `span` projected through the
    embodiment's map; a span a module keeps in its facts beyond the entity
    header is promised no `written` — a lens that draws one projects it through
    the embodiment's map.
11. **Evaluations are the accepted ones, and inert.** A build whose
    canonicalizing succeeded asks every evaluator its module lists, and no
    other, and an evaluation's `nm` is its listed evaluator's. An evaluation is
    carried for exactly the listed evaluators whose applicability accepted the
    program. One whose applicability rejected it gets none; one whose
    applicability threw gets none and an entry among the evaluator faults,
    naming it with the error's message; and the build settles either way. None
    runs before its handle is consumed. The handle `run` answers with has an
    iterator exactly where the evaluator's has one; the events it delivers,
    where it streams, and those its result lists under `events`, are shown
    events, resolved in the snippet's `hl`, each span with its `written` beside
    it; what the evaluator's handle adds beside the kind's own handle is on the
    handle `run` answers with; each evaluation carries its machine's initial
    state.
12. **Level-blind, and consumer-blind.** A module imports its own language's
    evaluators, to list and to ask them, the notional machines those evaluators
    emit, to word their events, and that language's program type; it imports no
    lens, no level and nothing of the orchestrator.
13. **The entwinement indexes what the module published.** Every key of `byId`
    is its entity's `id`, and every entity's place obeys clause 10. The keys of
    `byOffset` are the same for every program of a module, a barred one
    included; each of its lists is as long as the canonical source; each entry's
    `stage` is its key; each entry is a `byId` value whose span covers its
    offset, and no entity of that stage with a strictly smaller span covers it;
    a slot is `null` only where no `byId` entity of its stage covers its offset,
    and the stage of every `byId` entity with a non-empty span is a key. Every
    entry of either index is an object reachable from `facts`. Two builds of one
    input publish equal sets of ids and equal headers.
14. **Static data names no run.** Nothing reachable from an embodiment's `facts`
    or `entwinement` — the walk stopping at the module's freeze exceptions, as
    the freeze does — is one of its evaluations, an object that is one of their
    initial states, or a function.

## What a module and a consumer may rely on

Stated here at contract level; the intake that enforces them is the
orchestrator's, and it names the asserting site in its own documents.

- A build's embodiment arrives when the build completes; what a load overtaken
  by a later one built is never shown, and what the orchestrator shows while a
  build is pending is its own.
- A throwing or rejecting `build` is a defect, never a program state: a loud
  development-mode report names the module, and no second build is attempted for
  that load.
- An evaluator fault is a defect of that evaluator, never a program state: in
  development, each fault an embodiment the orchestrator holds lists is
  reported, naming the evaluator and the message, and the session goes on
  without that evaluation.
- Phase names are scoped to the module. A duplicate name, or an edge naming an
  undeclared phase, is a module defect. The number of phases has no domain — no
  copy, count or type may assume one.
- What a lens raises is an embodiment a module built: the brand is how that is
  recognised, and nothing else makes one.

## Conformance

The join contract is a behavioural bar, and the kind has no runtime to test it
with, so the bar is a **conformance suite**: under `tests/`, a registering
factory over an injected embodiment module and the build inputs its language
supplies, which carries no `.test.ts` suffix so the unit project never collects
it on its own — registered by every module's own tests, so a clause that one
language satisfies and another does not fails the second language's run and no
other. The factory awaits `build`, so one body serves a direct and a promised
build alike. It has a case for a module that lists no evaluator. A factory
imports only contracts, so a module's tests hand it what only the member
reaches:

- the module's own directory, as the tests find it from where they sit — off
  whose path below the package's axis `embodiments/` the suite reads the id the
  module must declare;
- the brand's guard;
- the function that projects a span, with which the suite checks that each
  `written` is its `span` projected;
- the evaluators the module lists, each with whether its handle streams and what
  its handle adds, none for a module that lists none.

No test names which input an evaluator accepts or throws on. The suite reads
what each input's embodiment carries, and checks clause 11 over every evaluation
it finds there, a run on the channel its handle has.

Against the module's own declarations the suite holds five things more. Its
names, and each listed evaluator's, are one entry for each folder of the id. The
evaluators its tests name are exactly the ones it lists. Every carried
evaluation and every fault names a listed evaluator, an evaluation's machine
being that evaluator's, and none is named twice among them. No input the tests
hand it yields a fault: a thrown applicability is proven by the own tests of a
module that lists such an evaluator. And each names entry's label and
description are in its English catalog.

What the suite cannot check is said so here. It cannot check that a build asked
every listed evaluator, a rejection leaving nothing to read: a module's own
tests prove it, each listed evaluator over a program it accepts. Nor can it
check the phase order's monotonicity; that published copy carries no machine
vocabulary; or that nothing in the facts or the entwinement names a step, a step
being a number like any other. And, against a module with nothing to translate,
it cannot check the clauses on the posture and on a pack — those are proven by
the first module that has a pack. That the ids a running evaluator names resolve
in the embodiment of a module that lists it, for every stage that ran to its
end, is proven the same way, by the first language whose evaluator runs. Every
other clause is a case of the factory. The kind's own suite,
`tests/type-contracts.test.ts`, pins the contract's type-level claims — what the
compiler can be made to refuse, and the limits it cannot.

## What lives here

| File                                  | Audience       | What it is                                                                                      |
| ------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `README.md` (this)                    | contributors   | the kind's domain model and glossary                                                            |
| [`DOCS.md`](./DOCS.md)                | developers     | the architectural sketch: the data's journey and the constraints on every module                |
| [`data-model.md`](./data-model.md)    | every holder   | the data twin: who holds an embodiment, for how long, and what is ground in it                  |
| [`types.ts`](./types.ts)              | every consumer | the contract — the module, the build input, the embodiment, the evaluation, the evaluator fault |
| `tests/type-contracts.test.ts`        | implementers   | the type-level claims                                                                           |
| `tests/describe-embodiment-module.ts` | implementers   | the behavioural bar, registered by each module's own tests                                      |
| `embodiments/<language>/<module>/`    | contributors   | each language's modules, with their own documents, twins and tests                              |

## Glossary — the kind's terms

The package glossary owns the shared meanings; these entries add the mechanics
the kind owns.

- **embodiment module** — the passive object a module's directory under
  `embodiments/` exports: `id`, `names`, `language`, `extensions`, `evaluators`,
  `phases`, `build`, `guard`. It has no main operation of its own beyond the
  build: it produces what every consumer reads.
- **module id** — a module's identity among the package's modules: the path of
  its directory under `embodiments/`, its folders joined by `:` — its language's
  folder, then each folder down to its own. Its own folder is named for the
  first file extension it reads, or has a name of its own where several modules
  read one, as a test-only module has. The conformance suite holds the id to
  that path.
- **build input** — what `build` takes: the snippet, the pack or `null`, and the
  untranslated posture.
- **builder** — the module's `build`: a build input in, frozen embodiment out,
  directly or behind a promise; never a throw, never a rejection, always a
  settlement; tolerant of overlapping calls; pure.
- **untranslated posture** — what a build does with a code element its pack
  leaves untranslated: `error` (a stage cause; the default), `warn` or
  `pass-through` (the element stays in English and is listed).
- **guard** — the module's type guard over `facts`: the one way the opaque
  member is narrowed, by the module that produced it. One per module.
- **embodiment** — what a builder returns, deep-frozen and branded: the snippet
  and the module id, the canonical source and the text map, the entwinement, the
  phases, the barring edge, the opaque facts, the evaluations, the evaluator
  faults, the features, and the pack and posture it was built with.
- **entwinement** (the member) — an embodiment's two indexes over its static
  entities, by id and by canonical offset; the [map kind](../map/README.md)
  types them.
- **brand** — the mark the one freezing function leaves on an embodiment, by
  which anything handed one can tell it was built.
- **phase** — a place a learner stops to study, named by the module in its own
  vocabulary.
- **phase spec** — a phase's name, its label, and its authored short label: the
  module's static declaration of one phase.
- **accessibility** — whether a phase is open or barred, read off the barring
  edge: barred from the edge's phase on, open before it.
- **barring edge** — the embodiment's one value for accessibility: the first
  barred phase and the cause that bars it, or nothing; never the phase that
  studies the failed stage.
- **stage** — one step of a module's own derivation, in its own vocabulary; not
  necessarily a phase. A **phase** is declared, shown and barred; a stage is
  run, and may fail.
- **canonicalizing** — the first stage of every build: the source as written
  into canonical source, with the text map between them.
- **stage cause** — what a failed stage publishes: `stage`, `framing`, and its
  place in both texts where the machine reports one.
- **framing** — the learner-facing words a module authors around a stage's
  machine message; required on every cause.
- **facts** — the module's own truth about the program, opaque on the envelope
  and opened by the guard.
- **list** — what a module does with its evaluators: it holds them, the
  evaluator objects themselves, the same for every snippet and in no order. A
  build asks every listed evaluator its applicability, and none is a default.
- **names** — a module's, or a listed evaluator's: one label and one description
  for each folder of its id, with the catalogs that word them.
- **evaluation** — what an embodiment carries for one accepted evaluator: the
  run, closed over the program, not yet started, beside its machine's initial
  state.
- **evaluator fault** — a listed evaluator's applicability that threw, as the
  embodiment records it: the evaluator's id and the error's message.
- **consumer** — a lens or a language level: anything that reads what a module
  built.
- **language-blind / language-bound consumer** — a consumer that reads only what
  the envelope types serves every language; one that reads a module's facts
  serves that module and finds its guard rejecting every other embodiment.
- **machine vocabulary** — the package's own words (`embodiment`, `lens`,
  `applicability`, the data names of phases and stages …) that no learner-facing
  string may carry — the word "phase" itself passes.
- **freeze exception** — an object reachable from an embodiment that the module
  holds but does not own — a process-global the parser shares across every
  parse, say — which the freeze must not reach and the module's documents name.
- **conformance suite** — the behavioural bar under `tests/`: a registering
  factory over the join contract's clauses, registered by every module's tests.

## Navigation

- Package root: [`../../README.md`](../../README.md) — the domain model and the
  package glossary.
- [`DOCS.md`](./DOCS.md) — the architectural sketch, the data flow and the
  structural constraints.
- [`data-model.md`](./data-model.md) — the data twin.
- [`types.ts`](./types.ts) — the contract.
- Sibling kinds an embodiment is made of: [`../snippet/`](../snippet/README.md),
  [`../features/`](../features/README.md), [`../map/`](../map/README.md),
  [`../message/`](../message/README.md), [`../pack/`](../pack/README.md),
  [`../evaluators/`](../evaluators/README.md), [`../nm/`](../nm/README.md).
- Its readers: [`../levels/`](../levels/README.md),
  [`../lenses/`](../lenses/README.md).
