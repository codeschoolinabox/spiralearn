# study-lenses

An interactive study environment for programs, in anything a module reads — a
programming language, a markup language or plain text — and in the human
language their author reads and writes. One program at a time is embodied as
structured study data and rendered through **pedagogical lenses**, one at a
time, beside the program's own lifecycle. Learners read, predict, probe, and run
code where they write it; educators and embedding sites shape the study
environment through configuration without ever locking the learner out of their
own controls.

## The story

A program is more than its output: it has a text, a spelling, a grammar, a
lifecycle, a machine underneath. Study Lenses treats **any program** as
something worth studying — written, pasted, or generated; plain text, Markdown,
Scheme, JavaScript, Python or anything else a module reads; its keywords in
English or in the language its author speaks — and makes each of those layers a
visible place to explore.

**Code is the UI.** The source text is the panel through which a programmer
operates the machine. Writing code yourself is one way to work that panel;
describing intent to an agent is another. Either way, the machine underneath is
the thing being learned — and a lens over a notional machine lets you look at
that machine directly instead of inferring it from output.

**Language levels are configurable.** A level is a curated slice of a
programming language, as a subset of one of its notations, small enough that a
learner can hold the whole of it; a **notional machine** (NM) is a machine a
learner can hold a faithful working copy of in their own head. It is the one
machine that reads a program and then runs it, watched at a chosen level of
abstraction: a model of how the program runs, not the physical computer. A
learner holds themselves to one level at a time, or to none; **JEJ (Just Enough
JavaScript)** is JavaScript's first. With no level held, the environment is
simply a study bench for the language.

```mermaid
flowchart LR
    prog["any program<br/>(written · pasted · generated)"]
    env["the study environment<br/>(the lifecycle + one lens at a time)"]
    levels["language levels 🧭<br/>(one held at a time, or none)"]
    nm["notional machines<br/>(what an evaluator's events describe)"]
    study["lenses<br/>(make the program and its machines visible)"]
    notation["notations<br/>(how a program is written — what an embodiment module reads)"]
    pl["programming languages<br/>(semantics — run by their evaluators)"]
    prog -->|"written in"| notation
    notation -->|"a notation of"| pl
    pl -->|"its evaluators emit"| nm
    prog -->|"studied in"| env
    levels -->|"a brake or a warning over"| env
    nm -->|"studied through"| study
    study -->|"inside"| env
```

| Layer                 | What it is                                                                                                     | More                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| snippet               | the program as written — its source, the extension naming its notation, its human language                     | [The model](#the-model)                               |
| notations             | the ways a language's programs are written; each embodiment module, under `embodiments/`, reads one or several | [Kinds of language](#kinds-of-language)               |
| embodiment            | the frozen study data an embodiment module builds from a snippet                                               | [The model](#the-model)                               |
| lifecycle             | the phases the module that built an embodiment declares, shown to the learner                                  | [How a program is studied](#how-a-program-is-studied) |
| programming languages | semantics, under `evaluators/`: each with its evaluators, the runtimes that run its programs                   | [Kinds of language](#kinds-of-language)               |
| notional machines     | the event vocabularies evaluators emit and the state they fold into — the machine a lens shows                 | [Notional machine (NM)](#notional-machine-nm)         |
| study lenses          | pedagogical views, offered where they apply                                                                    | [Why lenses?](#why-lenses)                            |
| language levels       | curated slices of a programming language, each a subset of one of its notations; a brake or a warning          | [Guardrails, not cages](#guardrails-not-cages)        |
| the orchestrator      | the session around the active program, behind the package's one public door                                    | [The shape of the package](#the-shape-of-the-package) |

Nothing a snippet is written in gets anything special from the architecture:
plain text, a markup language such as Markdown and a programming language such
as Scheme, JavaScript or Python follow one pattern, and so does every human
language a program is written in. No level does either — a level is its
notation's own judgement over a program, and a lens gates on what a program is,
never on a level.

## Why lenses?

Understanding code is not one skill but many: predicting what the machine will
do, spotting the grammar of the language, tracing values, explaining a program's
purpose to another person. A **study lens** makes one of those perspectives
tangible — think of a kit of magnifying glasses 🔬, each lens revealing a
different aspect of the same program. Some lenses turn a program into an
exercise (fill in the blanks, reorder the lines), some annotate or visualize it,
some run it and let you interrogate what happened.

The learner carries the kit with them. Any program they meet — pasted from
anywhere, not just curriculum content — can be studied here. That is the
package's central pedagogical bet: the study skills, not the curated content,
are what learners take with them.

## Kinds of language

- A **programming language** (PL) — Python, JavaScript, Scheme — is a
  **semantics**: what its programs mean. It is written in notations, extended by
  surface languages, modelled by notional machines and made causal by a runtime
  — here, an evaluator. "Language" alone means a PL in this package. Notation,
  surface language and language are three tiers: constructs of its own tell a
  surface language from a notation, and a semantics of its own — what its
  programs do when they run — tells a language from both, a mode inside one
  semantics, such as JavaScript's strict and non-strict, being the same
  language:
  - a **notation** is a way of writing a language's programs — the marks and
    their grammar, never the editor that makes them — with no construct the
    language lacks: Python as `py` text, or that text with its keywords in
    another human language. What stays the same from one notation to another is
    the program's **abstract syntax** — to a learner, the same program;
  - a **surface language** has constructs of its own and no semantics of its
    own: its programs are rewritten into a core language's and mean what those
    mean — Hy, over Python;
  - a **language** has a semantics of its own: Scheme's is not Python's.

  A PL is named in full, and a file extension names a notation of it — or one of
  each language whose modules declare it. A snippet carries its extension, and
  its language is the one an embodiment module that builds it produces. Modules
  of more than one language may declare one extension, and then each
  embodiment's language is its own module's. Each embodiment module maps itself
  to the name and version Legesher — the project whose translation data this
  package fetches — has for what it translates, in one place.

  Not everything a snippet is written in is a programming language. A **markup
  language** — Markdown, HTML — has a grammar and describes a document: nothing
  in it runs, so it has no evaluator and no notional machine. **Plain text** is
  neither: text with no grammar. Each still has an embodiment module, and
  follows the same pattern as a programming language's.

- A **human language** (HL) — `en`, `fr`, `ar`, a Bantu language — is what
  people read and write. Two human languages are in play at once, and they are
  kept apart:
  - **the code HL** — the snippet's `hl`: the language the program's keywords
    and builtins are written in, its stored form, and the language of everything
    shown about the program (phase labels, stage causes, level reports, event
    labels); a property of the program;
  - **the UI HL** — the language and script of the orchestrator's selectors, its
    guides and its own frame; a property of the session.

  A French learner may study code written in English under a French UI, and the
  reverse. The two start as one when a session opens, unless the host names
  another UI HL, and part only when the learner chooses another UI HL or opens a
  snippet written in another human language.

English is canonical inside the machinery and always supported, by identity; for
a module with nothing to translate, the canonical source is the source as
written — or, where its notation is lowered into another, the lowered text — and
that module is listed for every human language. **What is not supported is not
offered** — a PL is listed for an HL only where a pack exists or it has nothing
to translate — while a human language that only partly covers a program is
offered, with the share of the program's features its translation covers shown
beside it. What a build does with a code element its pack leaves untranslated is
the **untranslated posture** the learner chooses: `error`, the default, under
which the build stops there; `warn`; or `pass-through` — under either of those
the element stays in English and the lifecycle display says so.

**Whom a language is designed for** is a third distinction, and the architecture
does not draw it. A language is a production language, an expert language or a
learning language by what it was designed for
([PEDAGOGY.md § Whom a language is designed for](./PEDAGOGY.md#whom-a-language-is-designed-for)),
and nothing in a snippet, an embodiment module or an evaluator says which. In
those three names "language" is wider than a programming language. What answers
a program back is the same for all three: an embodiment module and the lifecycle
it declares where the text is read; an evaluator, and its notional machine where
it emits one, where the program runs. Where a statement is checked rather than
run — by proof, or by a model checker as for TLA+ — no member answers it back
([PEDAGOGY.md § Prediction is the ground](./PEDAGOGY.md#prediction-is-the-ground)).

## How a program is studied

A learner defines a study by three choices, which the orchestrator shows as one
row of selectors: **`[hl | pl | lens]`** — the code HL, the extension the
program is read and run by, the lens. Each list holds only what works with the
others, in reading order — left to right, or right to left in a right-to-left UI
— so a learner defines their study step by step. The `pl` slot lists file
extensions — with a version or a mode where a language has one — and no
evaluator: a learner never chooses there among a language's embodiment modules
or its evaluators. The orchestrator builds every module that reads the snippet's
extension, and a lens says whether it can study the program. Each choice narrows
the next: an HL, then the extensions whose modules have it, then the lenses that
apply to the program. The code HL and the extension are fields of the snippet; a
version or a mode beside an extension is a field its language adds to the
snippet, or another module that reads that extension. The third picks the lens.
What the `pl` slot shows and how its entries are labelled, which of the three
comes first, and whether they sit in one row, are the orchestrator's to settle.

The learner writes in the editor, which is itself a lens. Each time it hands up
a new program — already embodied, read and analyzed into study data, by the lens
that raised it — a **lifecycle** of that program is shown. Which one, where
several modules built it, is the orchestrator's to state. It is the journey the
module that built that embodiment declares, from raw text onward — two phases
for plain text, more for a language that is parsed and run.

```mermaid
flowchart LR
    write["✍️ any program<br/>written or pasted"]
    phases["the program's lifecycle<br/>the phases an embodiment's module declares"]
    study["🔬 one study lens at a time<br/>read · annotate · exercise · run"]
    levels["🧭 a language level — an opt-in guide<br/>one held at a time, or none"]
    write -->|"each new program: embodied"| phases
    phases -->|"shown beside"| study
    levels -.->|"judges the whole embodiment"| phases
```

There is no top-level Run button: **running a program is itself a lens**, where
output renders per audience. The lifecycle is shown, never clicked through: no
lens sits under a phase, and a phase is a clue a lens may read, never a
placement. When a stage fails, the display speaks the machine's own voice — the
real error together with a learner-worded framing, in the language the code is
written in — and bars the phases that depend on it. The machine's implicit
judgments become explicit, visible places to study.

**Language levels are a separate, parallel feature**: a teaching device beside
the row, not part of its narrowing — each level its notation's own, run by the
orchestrator as a brake or a warning over the row's choice, and never a field of
the snippet. The orchestrator runs the one level the learner holds, and no
other. Legesher speaks of translated and untranslated features; this package
speaks of levels; both are judgements over a program — coverage over the
features it uses, a level over its whole embodiment, that list included — and
one pass that lists those features serves both.

One line divides the package, and it is the line to reason from:

|                | Inside the seam                                                                                                                                                     | Outside the seam                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| What           | the snippet, its embodiments, the lens                                                                                                                              | the orchestrator's selectors, guides and frame                                               |
| HL             | the code HL (`snippet.hl`)                                                                                                                                          | the UI HL                                                                                    |
| A change means | a new snippet and its embodiments: one the orchestrator instigates is built and the lens remounted; one a lens raises is adopted and the raising lens stays mounted | nothing is rebuilt; a UI HL change remounts the active lens; a level change remounts nothing |

The guides and frame may therefore speak one language while the code and what is
shown about it speak another; that dissonance is accepted for the flexibility it
buys.

Inside the seam, who instigates a change decides whether the lens is remounted:
the orchestrator's own changes — a load, a history step, an `hl` selector
change, a `pl` selector change, a change of which embodiments the lens is handed
— remount it; a raise does not. The lens is remounted too, with nothing rebuilt,
when the UI HL changes, outside the seam: it is one of the things a lens was
told at mount. Nothing is ever sent into a mounted lens;
[`machine-twin.md`](./machine-twin.md) § A lens's life has the whole rule.

## Guardrails, not cages

A **language level** is a curated slice of a programming language, as a subset
of one of its notations — small enough that a learner can hold a precise model
of it in their head. **JEJ (Just Enough JavaScript)**, JavaScript's first level,
is just enough to write imperative, text-and-number interactive programs.

Levels are guides, never gatekeepers. Holding one gets you a verdict on the
program in front of you, with a report of where the code steps outside — and,
only where the session is set to **block**, a guardrail that holds the study
back until the code returns to the level. The default posture is **warn**:
nothing is ever blocked, the warning simply appears. Even when blocked, the path
to conformance stays alive: the code can always be edited, and the level and the
posture can always be changed. And a typo never reads as a level violation —
while a program cannot be read, the level honestly says it cannot judge.

The point is guardrail-up, not scaffolding-down: keeping code inside a level
keeps the learner on ground they can predict, and the boundary is always
explained, always learner-liftable.

## Two hats, four audiences

- 🔬 **The Frogrammer** studies the machine: predict what a phase will do, open
  a lens, compare. The lifecycle display is their instrument panel.
- 🎨 **The Vibetoader** studies outcomes: run first, observe, iterate. The same
  environment serves them — a session opened on a lens that runs drops the
  learner straight into it.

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

| Pyramid layer          | Snippet scope (this package)                                                      | Curricular scope (the LMS)      |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------- |
| Progress modelling     | —                                                                                 | learner state, knowledge graph  |
| Lenses & defaults      | the lens kit, each lens offered where it applies                                  | _(subsumed)_                    |
| Path generation        | —                                                                                 | sequencing snippets into a path |
| Manual recommendations | the lens a host opens the session on, and the host's layers of lens configuration | the LMS picks the snippet       |
| Crafted paths          | —                                                                                 | the full curriculum             |
| Monitored learning     | —                                                                                 | grading, reports, integrity     |

Three of the paper's principles are load-bearing, here in this package's own
applied rendering:

- **Skill transfer** — learn where you'll work. Lenses live in the same editing
  environment learners use for real code, not a separate school tool.
- **Learner autonomy is structural.** Every lens the orchestrator offers is
  learner-reachable regardless of what the host curated; a host's starting
  choices suggest, never confine — inside a lens, as far as that lens offers the
  learner its settings. Educators structure learning _for_ learners and learners
  structure their own — both through the same public door, differing only in
  configuration.
- **The fade is pull, not push.** Nothing is imposed, so support withdraws by
  not being opened: as mastery grows, learners stop reaching for the early
  lenses. Level scaffolding works the same way — in warn posture nothing is ever
  blocked; a block is a visible, learner-liftable guardrail. The learner
  decides, and guidance advises: a host's starting choices and a next-lens
  recommendation are advice a learner may set aside.

How the bullets relate to the paper's concepts
([PEDAGOGY.md § Three load-bearing principles](./PEDAGOGY.md#three-load-bearing-principles)
and
[§ Structuring learning, both ways](./PEDAGOGY.md#structuring-learning-both-ways)):

| Paper concept                                                                                      | The package's applied form                                                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Skill transfer (the paper cites Chiaburu & Marinova 2005, unchecked here)                          | kept by name — learn where you'll work                                                                                          |
| Lifelong-learning autonomy                                                                         | rendered structurally as the second bullet: nothing curated can confine what a learner may reach                                |
| Expertise reversal (Kalyuga, Ayres, Chandler & Sweller 2003; the paper lists it as Sweller et al.) | scaffolding that helps beginners hurts experts — ANSWERED by the third bullet's pull-fade, a design response, not a restatement |
| The Begel & Ko both-yes (§ Structuring learning, both ways)                                        | folded into the second bullet's closing sentence: educators and learners structure through the same public door                 |

## Why the theory comes first

What programming produces is not the program text but the programmer's theory of
the program — "a theory, of the matters at hand" (Naur 1985, "Programming as
Theory Building"). The text and its documents are secondary; the theory is what
lets someone explain a program, justify it and change it well. This package
takes that as its ground, twice over.

For a learner, the thing to learn is the machine. A lens makes the machine
visible and prediction builds the learner's own mental model of it; having the
notation written for them does not build it. That last step extends Naur, who
wrote of handovers between teams and never of tools. It is argued for AI coding
tools in
["AI slows down open source developers. Peter Naur can teach us why."](https://johnwhiles.com/posts/mental-models-vs-ai-tools)

For the package itself, it is why contracts, twins, sketches and a pedagogy are
written beside the code and not after it. An architecture is the mental model
behind the software made concrete, so a division in the vocabulary is a division
in the directories: notations stand apart from evaluators, which is what lets a
lens show a program's machine whoever wrote its notation
([PEDAGOGY.md § When an LLM writes the notation](./PEDAGOGY.md#when-an-llm-writes-the-notation)).
Naur's own limit stands: a theory cannot be expressed in a document, and
rebuilding one from documents alone is, in his words, "strictly impossible".
These documents are written so that whoever works here next rebuilds the theory
faster, not so that they skip building it.

## What this package does not own

- **Progress modelling and learner state** — knowledge graphs, learner profiles,
  ZPD positioning. The package never knows who the learner is.
- **Curricular sequencing** — which snippet comes next. This package renders one
  stepping stone; the embedding LMS arranges the path.
- **Monitored learning** — grading, reporting, LMS integration, cheating
  detection.
- **Running a program a module cannot read** — by design, a failed stage bars
  the phases after it. What can still be studied is what the stages before it
  produced; a lens that needs only the text serves any text.
- **Translation data, and Legesher's code** — the mapping of a language's
  keywords and builtins between English and another human language is
  Legesher's, fetched as JSON. This package stores none of it and runs none of
  Legesher's code: it applies the data with its own translator.

## What crosses the boundary

**In** — from the host page (a home page, a course page, an embed), read once,
when the public door opens:

- the snippet — its source, its `extension`, its `hl`, an optional title and the
  fields its language adds;
- the UI HL to start in, the snippet's `hl` where none is named;
- the level the session starts with, where the host names one;
- the lens to open on, the editor where none is named;
- the host's layers of lens configuration (layers of a cascade the orchestrator
  resolves per lens, over the lens's own defaults);
- the translations root, Legesher's API where none is named.

A host names no embodiment module and no evaluator: every module that reads the
snippet's extension builds it. Whether a host may say which of several
embodiments a session shows first is the orchestrator's to state.

The UI HL, the snippet's `extension` and `hl`, the level and the lens a host
starts with are defaults, not locks: the learner can change each, and the
level's posture and the untranslated posture, for their session. A lens's
configuration is not among them: what happens inside a mounted lens is opaque to
the orchestrator, what it lets a learner change inside it is the lens's own
choice, and a value it offers no setting for stays as the host set it. A
starting choice that is not supported is not offered, as anywhere — the door
opens on the nearest supported one and says so in its lifecycle display, never
throwing.

**Out** — a rendered study environment, and the function that unmounts it.
Nothing else comes out: no host consumes its events, and no learner telemetry
leaves it.

The public surface is the host boundary above. The contracts under `contracts/`
are what the package's own members are held to.

## The model

> The sections above tell the story; the sections from here down state the
> domain model precisely. They are the naming contract for contributors and
> agents working in this package.

### Snippet

A snippet is a program as written. Every snippet has **`source`, `extension` and
`hl`** — the file extension that names its notation, and the code HL — and an
optional **`title`**, the name it goes by in a list of snippets. It names no
language: its language is the one an embodiment module that builds it produces.
Each language adds the fields it defines — JavaScript adds `sourceType`
(`script | module`); a language that needs nothing adds nothing. A version
selects the translation data for a program, and it is the embodiment module's:
each module says which pack its builds take. The base type knows only `source`,
`extension`, `hl` and `title`; a language's extra fields are its own type, in
its folder under `embodiments/`. `source` is the **stored form**: the code as
its author wrote it, in their language, never pre-translated. A level is not a
field of a snippet: the level a learner holds a program to is the
orchestrator's.

### Notional machine (NM)

An NM is defined by its **events** — the vocabulary of what the machine does as
a program runs — **and the state those events fold into**. Events are canonical;
state is derived from them only by the NM's own functions, so that two lenses
never disagree about one program. An NM is its own module — its event, state and
diff types, the functions that apply and revert a diff, its event-filtering
configuration and its catalogs — that evaluators and lenses both import. NMs
belong to evaluators, not to languages: a language may run under several NMs
(Scheme under SICP's substitution and environment models), or under none. And
**one NM may be emitted by several evaluators** — different internals, one event
vocabulary: JavaScript's step machine by a lighter evaluator and by a heavy-duty
one.

There is one machine: it reads a program, then runs it. A notional machine is
that machine watched at a chosen level of abstraction — a model of how the
program runs, not the physical computer — and a learner meets it as "the
machine" before they meet the term. Two choices set how closely a run is
watched: the **model** — which NM the program is watched under — and the
**grain** — which of that NM's events are shown, which the event-filtering
configuration sets. The events one run emits, in order, are its **trace**.

In this package "notional machine" means only this — an evaluator's event
vocabulary and the state it folds into; a language has none, and a level has
none. That is a deliberate divergence from the field, where a notional machine
is a pedagogic device — "a pedagogical tool, and it must explain" (Dagstuhl
Seminar 19281, _Notional Machines and Programming Language Semantics in
Education_) — and an execution model is often left implicit in the tools that
visualize a run (Krishnamurthi & Fisler, "Programming Paradigms and Beyond").
Here the name is kept for the vocabulary and its fold, which helps formalize the
idea of a notional machine while leaving how one is presented flexible. In this
package's terms, the field's notional machine is this one as a lens presents it,
at a grain. A document of a module's internals is another thing, a **machine
twin** ([The shape of the package](#the-shape-of-the-package) places both).

An NM's events **carry all the data its fold needs**: an event that changes the
machine's state carries a reversible diff — what was there before and what is
there after — and one that changes nothing carries none. The fold is applying a
run's diffs, in order, to the state the run starts from, with the NM's own
functions; a lens that shows state calls them and never derives state for
itself. An event also names the **static entities** its moment belongs to — the
node being evaluated, the binding being read — by ids its evaluator derives from
the program, so a lens goes from a moment of a run to the static entity it names
in one step, where the embodiment publishes one, and nothing static ever names a
run. An event's **slots are typed** by what kind of text they carry, so an event
can be shown in any human language: a builtin (`print`, shown through the pack),
a keyword value (`True`, shown through the pack), a name the learner chose (kept
as written), a value (kept), a span (offsets in canonical source). The slot
kinds are the message contract's to state. An event's own vocabulary — what kind
of event it is — is learner copy: a message id with those slots, never a
sentence. The translations of an NM's event labels belong to the NM and are
stored with it.

### Evaluator

An evaluator is a PL's runtime in this package: it runs a program, and **emits**
one NM's events for it, or none — and then it only settles; several evaluators
may emit the same NM. How those events arrive — stepped through live, listed on
the run's result, or both — is each evaluator's own, stated in its own
documents. **What it receives** is the canonical source and its PL's own
configuration — JavaScript's `sourceType`, say — as one program value, of the
program type its PL declares, and beside it an **event-filtering configuration**
that says which events to emit and which to omit: its NM types that
configuration, and the lens that runs the evaluation supplies it. A PL's program
value may carry more of what is known before a run — its parsed tree, a static
failure, a statically built environment — and an evaluator is handed no
embodiment. An evaluator has an applicability function over the program value —
cheap, synchronous, never running the program — which every embodiment module
that lists the evaluator asks at each build whose canonicalizing succeeded. An
embodiment carries an evaluation of it only when it supports that program (the
substitution model refuses `set!`). An evaluator's id is its directory's path
under `evaluators/`, its folders joined by `:` — `minimal:tally` — as a module's
is under `embodiments/`. It declares its **names**: a label and a one-sentence
description for each folder of that path; where a learner reads them is the
orchestrator's to state. Evaluators are level-blind, run on canonical source,
and import neither embodiment modules nor lenses. An evaluator may wrap another,
of its PL or of another, importing it and consuming its events — JavaScript's
syntax tracer over its semantics tracer, Lykn's evaluator over JavaScript's: it
imports any evaluator, at any depth, by its public surface, and never a shelf
inside another language.

What an evaluator hands back is an **execution handle** — one wrapper that can
be awaited for the result, cancelled and, where the evaluator streams, stepped
through event by event — shared by every language.

### Pack and catalog

A **pack** is Legesher's translation data for one programming language, one
language version and one human language: JSON, fetched over a read-only API with
no authentication. It maps the language's features — keywords, builtins and
whatever else the language has — between English and the human language,
reversibly. English needs none. This package **owns no translation data and runs
no Legesher code**: it fetches packs and applies them with its own translator.

Legesher's API also gives:

- **indexes** keyed by HL and by PL, so the packs that exist can be found from
  either side;
- a **vetting tag** on each translation, from experimental to fully vetted by
  native speakers;
- for each PL and HL, **which language features are translated, and at which
  vetting level**.

A program is **covered** in an HL when every feature it uses that its module's
lexicon names is translated. The check returns the whole answer — the features
the program uses that its module's lexicon names, and those among them missing —
and the share a selector shows beside an HL is counted off it; what a build does
with what is missing is the untranslated posture's. Where several modules built
the program, whose lexicon and which share the selector shows is the
orchestrator's to state.

A **catalog** maps message ids to text in one HL. Catalogs are this package's
own, and whoever owns the ids owns the catalogs:

- an embodiment module owns the labels of the phases it alone declares, its
  stage-cause framings and its levels' reports;
- a PL owns what several of its modules word alike;
- a folder that is a step of a module's or an evaluator's id owns its names;
- an NM owns its event labels;
- a lens owns its text;
- the orchestrator owns its UI and guides, in `orchestrate/`.

A lens is handed at mount the packs for the modules it translates into, and may
still fetch text, or a pack, at its own discretion; nothing requires it. A pack
it fetches comes from the translations root it was told at mount, and from
nowhere else. Where a lens fetches its own text from is its own; the
translations root does not govern it, and an offline host cannot rely on it.

What this package builds itself, because no Legesher code is used: the
translator (to English and back, over a pack), the text map, the handling of
names that look like builtins and of a learner's name that collides with a
translated word, the coverage check, and fetching with its fallback. Three
behaviours of Legesher's own tools are the reference, and they are the whole of
it: the stored form is the author's language; a round trip to English and back
returns the same program; a name that is not the builtin keeps its spelling.

### Human language

An HL is **data only** — it has no behaviour and no applicability of its own.
The list of human languages, their names and what each supports come from
Legesher's indexes at run time; this package keeps no registry of its own. What
this package adds for a language — its **small language models**, for lenses
that need one — has no directory yet: where one sits is decided when a lens
first needs one.

Whether a program is available in an HL is the coverage check above, plus one
thing only a build can find: a learner's names may collide with translated
words. A build that cannot canonicalize says so as a stage cause. A program may
be available in an HL and stop being so one edit later.

### Embodiment

An embodiment **embodies** the lifecycle of one snippet. It is the package's
lingua franca: what the orchestrator hands a lens and what a lens raises back.
It is a frozen data structure describing the literal snippet it was built from,
and nothing else. Rendering its program in another HL is never a lens's, and no
second function of its module does it: the translator, a member of the package's
`lib/`, makes the new snippet, and the orchestrator builds it.

Only an **embodiment module's `build`** creates one. `build` takes the snippet,
the pack that module's builds take in the snippet's HL, and the untranslated
posture; the pack is fetched before `build` is called, never inside it, so
`build` stays pure. Its first stage is **canonicalizing**: when the snippet's
`hl` is not English, the module translates the source to English through the
pack — and a module whose notation is lowered into another of its language
rewrites it into that one — keeping a **text map** between the source as written
and the canonical source; a word the pack cannot place, a collision, a missing
pack and — under the `error` posture — an element the pack leaves untranslated
are each a stage cause like any other, barring what follows. Every later stage —
reading, evaluators — runs on canonical source. Its reading stages may tie what
they make — each stage's data to the other stages' and to the text, as deeply as
the language allows — and the module publishes the entities they derive indexed
by id and by canonical offset, so that a published entity is reached in one
step, without walking a tree: the **entwinement** every language is encouraged
to, how deep being the language's own. The module then makes its PL's program
value and runs the applicability of every evaluator it lists, keeping as data
any that threw. Which of them accept is each evaluator's own answer, and free to
differ from one program to the next. `build` runs no level, a level being the
orchestrator's to run over the finished embodiment. It then passes the result
through the one function that deep-freezes and brands it. Because the builder
freezes what it built, source and facts are bound at creation; whoever holds an
embodiment can trust it. `build` is pure and always settles, so evaluation is
**lazy**: the embodiment carries evaluations closed over the program, run on
demand, with the loop guard inside the run. A language may have several
embodiment modules (Scheme's interpreters with and without macros); every module
that declares a snippet's extension builds it, and each embodiment names the one
that built it.

**All translation is finished before a lens sees anything.** An embodiment
trusts no lens, and nobody else, to translate: its learner copy is resolved into
the code HL in `build`, and the events of a lazy evaluation are translated —
labels through the catalog, keyword and builtin slots through the pack — between
the evaluator and the lens. **And every place is converted before a lens sees
it**: the embodiment's purpose is to hand lenses accurate, frozen data to draw,
so whatever has a place carries it in both texts, and a lens converts none of
them. One span is outside that promise: a span a module keeps in its own facts
beyond the entity header has no second span promised, and a lens that draws it
projects it through the text map.

An embodiment carries:

- **The snippet** it was built from — `source` as written, `extension`, `hl`,
  `title` and the language's own fields, resolved — and **the id of the module
  that built it**. An embodiment is self-describing.
- **The canonical source and the text map** between it and the source as
  written. A `span`, wherever it stands — in a module's facts, a static entity,
  a cause, an untranslated element, a resolved message's span slot, an event —
  is a stretch of the canonical source, in UTF-16 code units. Beside it, on
  every place an embodiment or a run hands a lens — a static entity, a cause, an
  untranslated element, a resolved message's span slot, an event — stands
  `written`: the same stretch in what the learner wrote, the span projected
  through the map by whoever published the place — the build, or, for a run's
  events, the module's wrap of its evaluator's handle; an evaluator, which holds
  no map, emits `span` alone. A lens draws `written` and reads `span` where it
  needs the canonical text; it projects none of those places — only a span a
  module keeps in its own facts beyond the entity header, which no `written` is
  promised beside. With `hl` English and a notation that is not lowered, both
  are the same text, the map is the identity and the two spans are equal.
- **The entwinement** — two indexes over the program's static entities, by id
  and by offset in the canonical source: the way into the module's static data
  for a consumer that knows no language, and where an event's ids are resolved.
  Empty for a module with nothing to tie.
- **The phases and the barring edge** — the module's lifecycle, and which phases
  a failed stage bars.
- **The facts** — the module's own truth about the program, opened only through
  the module's guard.
- **The evaluations** — one for each evaluator its module lists whose
  applicability accepted the program, lazy, each beside the state a run of its
  NM starts from, which the language derives.
- **The evaluator faults** — each listed evaluator whose applicability threw,
  with the error's message: none for nearly every program, and there so that the
  orchestrator can report the defect in development.
- **The pack and the posture it was built with**, and what it left untranslated,
  so that a lens building again needs nothing more than it was mounted with.
- **The features the program uses** — the list the coverage check reads, and
  part of what a level's judgement reads. An embodiment carries **no level
  verdicts**.
- **Learner copy, in the code HL** — phase labels, stage-cause framings — each a
  message id with typed slots, already resolved through the message catalog, the
  pack and the text map.

### Level (LL)

A level is a subset of a notation. It defines a sub-language: a filter on the
source a learner wrote, checked on canonical source before any expansion, per
embodiment module — it only subsets, and changes nothing of what a program
means; the spans in its report project onto what the learner wrote through the
text map. It carries no events and no machine. Levels and evaluators are
independent axes, many to many: a host or a curriculum may pair a level with the
evaluator whose applicability covers it — by the lens it opens on, since it
names no evaluator — and the package ties neither to the other. A level is its
notation's pure judgement over **a whole embodiment** — the features list, the
canonical source, its module's facts through the guard — so it can check more
than which features appear (a function defined below the top level, say); **the
orchestrator runs it**, over the embodiment `build` returned, never `build`
itself, and its verdict is not on the embodiment. A verdict is never a lifecycle
stage, never a build input, never the barring of a phase — a program that breaks
the learner's level is still built whole: it reads, and its evaluations are
carried. A notation may present its levels as a progression (as SICP's do), and
a learner may hold themselves to one of them at a time, or to none. The
orchestrator runs the one level the learner holds — over the embodiment its own
module built of each program as it becomes the active one, and again when
another level is chosen — and no other. No verdict is kept for a level not held,
and with no level held no judgement runs. Nothing guarantees a notation's levels
nest, so the verdict speaks for the level held and for no other, never as a
"lowest admitting level". Lens and evaluator applicabilities never see a verdict
or the chosen level — they gate on features and facts — and the orchestrator
warns or blocks on a verdict by configuration: a brake over the
`[hl | pl | lens]` choice.

A judgement returns **a verdict with a report**, and the report may be empty; on
a "no" the orchestrator warns by default. The verdict is one of three answers —
yes, no, or cannot judge — and the level itself returns it. A report's entry is
a message id with typed slots and a span of canonical source, returned unworded:
the orchestrator resolves it through the level's catalogs — those of the
embodiment module it sits with — in the code HL.

### Programming language

A programming language is a semantics, and its directory,
`evaluators/<language>/`, named in full — `evaluators/python/`,
`evaluators/scheme/` — holds what knows what that language's programs mean: its
program type — what its evaluators receive — its evaluators and their NMs, each
NM with the evaluator that emits it or, where several share one, in a
`notional-machines/` directory of the language, and its private helpers. Where
its program value carries more than the source — a parsed tree, a static
environment — the code that makes one may be published on the folder's public
surface, for its embodiment modules' builds to call. Its embodiment modules live
beside it, in the language's folder under `embodiments/` — `embodiments/python/`
— which holds its snippet type, where its language adds fields to a snippet, and
the catalogs several of its modules share. Each module is a directory there,
named for the first file extension it reads, or with a name of its own where
several modules read one, as a test-only module has. Its id is that directory's
path, its folders joined by `:` — `minimal:bare`. The directory holds the
module's facts, the catalog of what it alone words, the levels that judge what
it builds, and what translating it needs. That last is how the source it reads
is split into tokens, its lexicon — the English word of each feature a pack may
translate — and its mapping to Legesher's name and version. Each folder that is
a step of a module's or an evaluator's id declares its names, a label and a
description a learner reads. A module lists its evaluators, in no order and with
no default, and its build asks every one. Each module declares the extensions it
reads, and none is a default: a snippet is built by every module that declares
its extension; where none does, the snippet is not offered. A version or a mode
of one extension is another module, or a field the language adds to the snippet.
A language holds **no lenses** and no packs. A language imports another only by
its public surface: an evaluator imports any evaluator, at any depth, never a
shelf inside another language. A language never imports a notation or a lens. An
embodiment module imports any embodiment module or evaluator, of any language
and at any depth, by its public surface, never a shelf inside it. The human
languages a module's programs can be written in are the packs Legesher has for
it; a module with nothing to translate — plain text's, Markdown's — is listed
for every human language.

### Lens

**All lenses live at the package root**, one shelf, whatever notations they
read. A lens is a view into a program and its NMs. It exports a **mount
function**, `mount(element, parameters) → unmount`, never a framework's
component; one adapter turns a React component into a mount function, for a lens
written in React. At mount it receives, as those parameters, **the UI HL, the
embodiments it is handed — one or several — its resolved configuration, the
packs fetched for the modules it translates into and the session's translations
root**, and does with them what it will. It **may raise an embodiment**, through
a `raise` callback that is also among those parameters. A raise replaces the
orchestrator's active program and leaves the raising lens mounted: a lens is
remounted only on a change the orchestrator instigates, and nothing is ever sent
into a mounted lens.

- The **editor** is a lens that raises; it shows and edits the source as
  written, in the code HL, and is the lens a selected snippet opens in — the
  default lens for every snippet. **Parsons** is one that doesn't raise.
  **Blocks** and **flowcharts** are each a notation an embodiment module reads,
  and a lens that edits one raises, as the editor does; so does a lens that asks
  a model for a program and raises the one the learner accepts. Raising is a
  capability a lens declares statically.
- A lens's **applicability** reads the UI HL and the whole embodiment — snippet,
  phases, barring, facts, evaluations, features — and uses as much as it wants.
  It is asked of one embodiment at a time, however many modules built the
  program. It reads no level verdict and no chosen level: a lens gates on
  features and facts, never on levels. Phases and the barring edge are clues for
  a lens, never a placement: no lens sits under a lifecycle phase.
- A lens **consumes evaluations from the embodiments** it was given, never by
  import, supplies each run's event-filtering configuration, and draws NM events
  through the NM's types; the events arrive already in the code HL. No evaluator
  is named to it: it runs a carried evaluation whose NM it draws, and where
  several emit one, which it runs is its own choice. It shows state only through
  the NM's own functions. It reads facts through the guard of a module it reads,
  one guard per module.
- A lens is handed **one embodiment, or several**: of those built from the
  active program, only ones a module it reads built and its applicability
  accepts. How many, and which comes first, the orchestrator decides. A lens
  that shows one shows the first, and a lens that compares two readings of a
  program is handed both.
- A lens declares the notations it **reads** — the embodiment modules whose
  embodiments it shows — and the notional machines it **draws**, and may
  **translate** a program into another module's notation (a lens that shows a
  Python text program as blocks builds it through a blocks module of Python).
  Reading and translating are separate capabilities: the editor reads
  JavaScript's and Python's modules and translates into neither. Translation
  between HLs never belongs here: it is the translator's, and a lens handles an
  embodiment in whatever HL it is given and translates only its own text.
- A lens **builds through the embodiment modules it reads or translates into**,
  both to raise and to work on program variants. Its internal embodiments are a
  world inside a world that it orchestrates itself; only what it raises reaches
  the orchestrator. The pack and the posture its build takes are the ones an
  embodiment it was given carries — or, through a module it translates into, the
  pack it was handed at mount for that module. A lens may still fetch a pack
  itself, for any module it builds through, from the translations root it was
  told at mount.
- A lens owns **its own text**, as catalogs. By default it follows the code HL;
  what it does where a translation is missing is its own business.
- A lens may declare **configuration** with defaults; it receives one resolved
  configuration and never sees how it was assembled.
- A lens with a surface of its own (a block, a flowchart box) keeps its map from
  that surface to source **private**. The text map between the source as written
  and the canonical source is the embodiment's, not a lens's.

Shared evaluation across notations comes from the language a lens builds its
programs in, not from shared evaluators: a lens that edits a flowchart notation
of Python and the editor share Python's evaluators, since both raise Python
programs; a Python-looking lens that raises Scheme runs on Scheme's. Two
canonical languages never share an evaluator — real Python's scoping and
statement model are not SICP's environment model.

### Orchestrator

The orchestrator holds the active program, the embodiments built from it, and
the session around them:

- **The session is one state machine.** The package's machine twin,
  [`machine-twin.md`](./machine-twin.md), models the part of it a host and a
  lens can observe — the door's mount and unmount, a lens's mount, raise and
  remount; everything between those moments is the orchestrator's own machine,
  for the twin beside its README. As much of the whole package as possible is
  that one machine, or state machines nested in it: the machine is pure, in
  plain TypeScript, and the view renders its state and dispatches its events.
  Which library carries it, if any, is the orchestrator's own choice; no
  contract depends on it.
- **One active lens at a time.** The orchestrator mounts and unmounts lenses: it
  calls a lens's mount function and, later, the unmount it returned. It passes
  the UI HL, the embodiments it hands that lens, the lens's configuration, the
  packs it fetched for the modules that lens translates into, the translations
  root and the `raise` callback **only at mount**.
- **A one-way event listener.** Lenses raise embodiments, through the `raise`
  callback they were handed at mount; the orchestrator listens and **always
  adopts** what is raised. It never sends events into a lens. There is no echo
  and no push/pull protocol. After a raise it updates its own UI and does not
  remount the raising lens. It remounts a lens only on a change it instigates
  itself — a load, a history step, a selector change, a change of which of the
  program's embodiments it hands that lens, or the UI HL toggle
  ([`machine-twin.md`](./machine-twin.md) § A lens's life).
- **Shows the lifecycle to the learner** — phases, barring, the stage cause, the
  chosen level's verdict and its report. Its content comes from an embodiment —
  which, where several modules built the program, is the orchestrator's to state
  — and the verdict and its report from the level it ran over that embodiment,
  in the code HL; its frame is in the UI HL. This display is the feedback
  channel after a raise, and after a snippet fails to load, so a lens owes no
  diagnostics of its own; inline diagnostics are a lens's option, from its own
  previews.
- **Loading a snippet** is one path: it builds the snippet's embodiments, one by
  each module that declares its extension, resets what was settled from the
  previous program, and mounts the lens afresh (the old one unmounted, a mount
  function called anew). Opening the public door is a load; so is a history
  step; so is a PL switch, which reloads the same source as a new snippet with
  that extension. So is an HL switch, and a change of the untranslated posture;
  so is a selection from a list of snippets. One snippet, loaded once, goes
  through the same path as any later one.
- **The selector row is `[hl | pl | lens]`**, filled from Legesher's indexes and
  from what the members declare. An HL is listed for a program with the share of
  the program's features its translation covers beside it. An entry of the `pl`
  slot is listed for an HL when a pack exists or its modules have nothing to
  translate, and the entry of the snippet's own extension is never dropped
  because the program fails to parse. A lens is listed when a module it reads
  built the program and its applicability accepts that embodiment: the lens says
  whether it can study the program, and nothing else lists it. A change of `hl`,
  or of the extension in the `pl` slot, is the orchestrator's own: it makes a
  new snippet, builds it, and remounts the lens. What choosing another version
  or mode of the same extension does, where it is another module that already
  built the program, is the orchestrator's to state.
  - **The `pl` slot lists file extensions, and no evaluator.** It lists them
    with a version or a mode where a language has one. The orchestrator builds
    every module that declares the snippet's extension, and a learner never
    chooses there among a language's modules or its evaluators. What the slot
    shows and how each entry is labelled, what a learner sees where several
    modules built one program, what is done with the names a module and an
    evaluator declare, and where the controls sit, are the orchestrator's to
    state.
  - **Another machine for the same program** is a lens, or a setting inside one.
    Nothing in the selectors names an evaluator, so no change there switches
    one.
  - **Switching the HL**, the orchestrator has the program translated by the
    translator in `lib/`, with a module's tokenizing and lexicon — which
    module's, where several built the program, is the orchestrator's to state —
    never by a lens — and builds the snippet it returns. Where the builds cannot
    canonicalize, the switch behaves as a PL switch does: the new program is
    adopted with its stage causes, which the lifecycle display shows, and
    history keeps the one it replaced.
  - **Switching the PL** — choosing another extension in the `pl` slot — reloads
    the same source as a new snippet with that extension. What the builds make
    of it shows as stage causes, and history keeps the program it replaced.
  - **A lens that raises an embodiment whose snippet carries another extension**
    moves the row too: the orchestrator adopts it, the lists re-filter, and the
    lens stays mounted.

  Any lens is reachable from any lens.

- **The UI HL toggle** is the orchestrator's own, separate from the row. It
  changes how the selectors, guides and frame are shown, and remounts the active
  lens, which is told the UI HL at mount; it rebuilds nothing.
- **Fetching translations for a load** is the orchestrator's: it reads the
  indexes and packs from the translations root — Legesher's API by default, or
  wherever the host points it — and hands a pack to `build`. It also fetches the
  packs for the modules a lens translates into, and hands them to that lens at
  mount. Fetching is not its alone: a lens that builds may still fetch a pack
  itself, from the same root, which it is told at mount. When the root cannot be
  reached, the session falls back to English and says so in the lifecycle
  display; a snippet whose `hl` is not English then builds with a stage cause at
  canonicalizing.
- **The untranslated posture** — `error`, the default, `warn` or `pass-through`
  — is the learner's to choose in a control of the orchestrator's own, and is an
  input of `build`, so a change of it is a load.
- **The chosen level** is session state, not a field of the snippet — chosen by
  the learner, or by the host at the public door, one at a time — shown in a
  control of its own, outside the row. The orchestrator runs that one level over
  the embodiment its own module built of each program as it becomes the active
  one, and again when another level is chosen, and keeps no verdict for a level
  not held. No lens and no evaluator sees the level or its verdict. What the
  orchestrator does on a "no" — nothing, a warning, a block — is its
  configuration, and by default a warning; whether a host may seed that posture
  is the orchestrator's to state. Changing the chosen level rebuilds nothing and
  remounts nothing.
- **Configuration cascades**: a lens's defaults, then the host's layers. The
  lens receives the result at mount. A setting a learner changes inside a lens
  is that lens's own: the orchestrator never sees it, and it is gone at the next
  remount — a lens is disposable study, and remounting resets it.
- **Navigation history** stores inputs, never embodiments (their closures don't
  serialise, and they rebuild from the same inputs): the snippet — with its
  `extension` and `hl` — the lens, the UI HL and the chosen level, as whole
  snapshots. What else a snapshot keeps is the orchestrator's to state. A PL
  switch replaces the active program and history keeps the one it replaced, and
  so for an HL switch whose build cannot canonicalize; selecting another snippet
  does the same, so stepping back recovers unsaved work.
- **The orchestrator builds an embodiment itself** only from inputs it holds — a
  history step, the opening snippet, the snippet an `hl` or `pl` change makes, a
  selected one — through the load path, by every module that reads its
  extension. Every other embodiment comes from a lens, but for any it builds of
  a raised program by the other modules that read its extension — whether, and
  when, it does is its own to state.

No lens recommends a next lens: a recommendation, where there is one, is the
orchestrator's, and proposes a next lens, never a next snippet. A host adds no
lenses or levels of its own.

### The public door

The package's public door is one mount function wrapping the orchestrator —
`mount(element, props) → unmount`, the shape a lens exports: a host page calls
it on an element and gets the whole study-lenses experience — selectors,
lifecycle display, the active lens. The package is used standalone, so the door
assumes no React host; a React wrapper of the door serves a React site.

- **Props start a session; they don't drive it.** The door reads them once at
  mount, as the orchestrator hands a lens its embodiments only at mount: from
  then on the learner's choices and the lenses' raises move the session, and a
  prop changing afterwards is not seen. A host that wants a fresh start unmounts
  and mounts again.
- **The starting level is a prop, never a field of the snippet**, since the
  chosen level is the orchestrator's session state and a learner holds one at a
  time.
- **The snippet is one typed object**, never loose fields, so a list of snippets
  can sit beside it with no change to what is already there.
- **The first embodiments** come through the load path, as any later load's
  will.
- **The translations root is replaceable.** A host that must work offline, or
  wants its translations pinned, may serve a snapshot of the indexes and packs
  it needs and pass that URL. A snapshot is also what pins a course to one
  version of the translations. Every fetch of a pack or an index in the session
  goes to that one root, a lens's own included: each lens is told it at mount.
- **Nothing comes out.** The door has no output to its host but the unmount
  function it returns.
- **Props are checked against what is supported**
  ([What crosses the boundary](#what-crosses-the-boundary)).

## Glossary — the ubiquitous language

These terms are the naming contract for the whole package: functions, types,
documents, and UI copy use them consistently. [The model](#the-model) says what
each member does; an entry here says what the word means.

- **programming language (PL)** — a semantics: what its programs mean. It is
  written in notations, extended by surface languages, modelled by notional
  machines and made causal by a runtime, and it is named in full — Scheme,
  JavaScript, Python. A snippet names none: it carries a file extension (`scm`,
  `js`, `py`), which names a notation of each language whose modules declare it,
  and its PL is the one an embodiment module that builds it produces. "Language"
  alone means a PL, except in **production language**, **expert language** and
  **learning language**, where it is wider.
- **semantics** — a programming language's defined meaning. What its programs do
  when they run is what makes two languages two, and a mode inside one semantics
  — JavaScript's strict and non-strict — is the same language: a notation has no
  semantics of its own, and a surface language borrows another's, whatever
  checks it adds before a run. A learner meets the term itself, in context.
- **notation** — a way of writing a programming language's programs: the marks
  and their grammar, never the editor that makes them. A file extension names
  one in each language whose modules declare it, an embodiment module reads one
  or several, and a keyword translation of one is a notation of the same
  language. A learner meets the term itself, in context.
- **surface language** — what has constructs of its own and no semantics of its
  own: its programs are rewritten into a core language's and mean what those
  mean — Hy, over Python. A learner meets the term itself, in context.
- **markup language** — a grammar and a document, and nothing that runs:
  Markdown, HTML. It has no evaluator and no notional machine, and is named in
  full as a PL is. Plain text is neither a PL nor a markup language: text with
  no grammar. Each has an embodiment module and follows the one pattern.
- **abstract syntax** — what stays the same when a program is written in another
  notation. A learner meets it first as "the same program", and later by name.
- **production language** — a language designed for scalability, security,
  optimization, maintainability and being written by agents. The industry's
  general-purpose languages are today's: JavaScript, Python. Its machine
  supplies everything a program means, at a volume no person holds in their
  head.
- **expert language** — a scoped language designed for representing, testing and
  discussing an expert's understanding of one kind of thing: data structures,
  architecture, operations. TLA+ is one. Its meaning is fixed, and it assumes
  its reader already holds a model of the domain.
- **learning language** — a scoped language designed for building and correcting
  a mental model, around a concept's thresholds and misconceptions. It assumes
  nothing of its reader and shows each belief at its own scale. It is a language
  of its own: a subset of another language is a level.
- **human language (HL)** — what people read and write, named by an id on a
  snippet's `hl` field or on the session. Data only: it has no behaviour. A
  learner meets it first as "my language", and later by name.
- **code HL** — the snippet's `hl`: the human language a program's keywords and
  builtins are written in, and the language of everything shown about the
  program. A property of the program.
- **UI HL** — the human language and script of the orchestrator's own selectors,
  guides and frame. A property of the session.
- **snippet** — a program as written: `source`, `extension`, `hl`, an optional
  `title`, and the fields its language adds.
- **intent** — the prose a learner gives an LLM that writes a program for them:
  what they mean, not how it is written. It sits above the notations, with the
  learner's computational thinking, and is not one of them. Elsewhere, "intent"
  or "learner intent" for a click or a keystroke — as in a sketch's Interact
  phase — is the plain word, not this term. A learner meets the term itself, in
  context.
- **stored form** — a snippet's `source`: the code as its author wrote it, in
  their language, never pre-translated.
- **canonical source** — the program in English, in the notation its module's
  stages read: the form every stage after canonicalizing runs on. Where nothing
  was translated or lowered, it is the source as written.
- **canonicalizing** — `build`'s first stage: the source as written into
  canonical source — translated through the pack, and, for a notation lowered
  into another of its language, rewritten into that one.
- **entwinement** — the binding of everything static about a program: every
  stage's data tied to the other stages' and to the text, and every event of a
  run tied back to that data, one way. Every language is encouraged to it. On an
  embodiment, the word also names the member that holds its two indexes.
- **text map** — the map between the source as written and the canonical source,
  kept by the embodiment; it projects a span in the canonical source onto what
  the learner wrote — done wherever a place is published, so that the place
  carries both spans, and by a lens, for a span a module keeps in its own facts
  beyond the entity header — and is read the other way from a learner's cursor.
  The first strand of entwinement.
- **static entity** — one piece of what a language's stages derive from a
  program before any run — a token, a tree node, a scope — carrying its
  **header** — an id, the stage that derived it and, where it has one, its
  place: its span in the canonical source and the same stretch in the source as
  written; what an event names, by id.
- **embodiment** — the frozen data an embodiment module builds from a snippet:
  the snippet and the id of the module that built it, the canonical source and
  the text map, the entwinement, the phases and the barring edge, the `facts`,
  the evaluations it carries and the evaluator faults, the features it uses, its
  learner copy in the code HL, and the pack and posture it was built with, and
  what it left untranslated. The canonical name every lens receives it under.
- **embody** — the retired name of the embodiment machinery: wherever a document
  still carries it as a name, it means the embodiment module or its contract.
- **embodiment module** — what reads a notation of one language and builds
  embodiments from it, in its own directory in its language's folder under
  `embodiments/` (`embodiments/<language>/<module>/`). It is an id — that
  directory's path, its folders joined by `:` — the language it produces, the
  file extensions it reads, its names, the evaluators it lists, its phases, a
  `build` that never throws and always settles, and the guard that recognises
  its own facts. A language may have several, and none is a default: a snippet
  is built by every module that declares its extension.
- **`build`** — an embodiment module's pure function from a snippet, its pack
  and the untranslated posture to an embodiment; the only thing that creates
  one.
- **untranslated posture** — what a build does with a code element its pack
  leaves untranslated: `error`, the default, `warn` or `pass-through`. The
  learner's to choose; a change of it is a load.
- **`facts`** — the member every embodiment carries: the module's own truth
  about the program, opaque to the orchestrator and read by a consumer only
  through that module's guard.
- **guard** — an embodiment module's function that recognises its own `facts`,
  through which a lens that reads that module, or one of its levels, reads them.
- **features** — the list of language features a program uses, carried by its
  embodiment; what the coverage check reads, and part of what a level reads.
- **lifecycle** — the phases a program moves through, as the module that built
  one of its embodiments declares them, each embodiment having its own: two for
  plain text, more for a language that is parsed and run. The phases are peers,
  named in the module's own vocabulary and ordered so that none precedes one it
  depends on. Phase names are data; each phase carries its own learner-facing
  display copy, published by the embodiment module that declares it — the
  orchestrator draws it and never authors it.
- **phase accessibility** — a property of each lifecycle phase, read off the
  embodiment's **barring edge**: a phase is **barred** from the first phase a
  failed stage it depends on could not reach, every phase after it with it, and
  the edge carries that one cause. Distinct from a lens simply not applying.
- **stage** — one step of an embodiment module's own derivation, named in its
  vocabulary; not a phase: a phase is where a stage is studied, and a module may
  derive something no phase shows. A failed stage publishes a stage cause.
- **stage cause** — why a stage of `build` failed: the stage, its framing — a
  message id with typed slots, resolved in the code HL — and where the machine
  reports one its place — its span in the canonical source and the same stretch
  in the source as written — carried on the barring edge.
- **learner copy** — text a learner reads about a program — phase labels,
  stage-cause framings, level reports, event labels — always a message id with
  typed slots, never a sentence in code.
- **catalog** — a map from message ids to text in one HL, owned by whoever owns
  the ids.
- **pack** — Legesher's translation data for one PL, one language version and
  one HL, mapping the language's features between English and that HL,
  reversibly.
- **covered** — said of a program in an HL when every feature it uses that its
  module's lexicon names is translated there. A program an HL only partly covers
  is still offered in it, with its share.
- **lexicon** — an embodiment module's list of the features a pack may
  translate, each with its English word: what the coverage check counts, and
  what the module hands the translator with its tokenizing.
- **translations root** — where a session's indexes and packs are fetched from,
  by the orchestrator and by a lens that fetches a pack itself: Legesher's API,
  or a URL the host passes. One for a session, told to every lens at mount.
- **applicability** — the gating predicate a lens and an evaluator each declare:
  a pure, synchronous function answering "does this apply to this input?". Its
  internals are its owner's own business — no consumer knows or cares how it
  decides. For a lens the input is the UI HL and one whole embodiment at a time;
  for an evaluator, the program value.
- **lens** — a pedagogical view of a program and its NMs: a mount function with
  its declarations — the notations it reads, the machines it draws, the modules
  it translates into, whether it raises, an applicability, its text, its
  configuration defaults. A lens never mutates an embodiment it was given.
- **mount function** — `mount(element, parameters) → unmount`: what a lens and
  the public door each export, in place of a framework's component.
- **raises** — what a lens does when it hands the orchestrator a new embodiment
  through the `raise` callback it received at mount. The orchestrator always
  adopts it, and the raising lens stays mounted.
- **reads / draws / translates** — what a lens declares: the embodiment modules
  whose embodiments it can show, the notional machines it draws, and the modules
  it can turn a program into. Reading and translating are separate capabilities.
  A lens is handed only embodiments the modules it reads built, and runs a
  carried evaluation whose machine it draws; nothing lists a lens by what it
  draws.
- **evaluator** — a headless runner: it emits one NM's events for a program, or
  none, and hands back an execution handle; its id the path of its directory
  under `evaluators/`, its folders joined by `:`, with its names for each folder
  of that path. Evaluators are consumed by lenses, from the embodiment, and
  never rendered themselves; a lens is never an evaluator.
- **evaluation** — what an embodiment carries for one evaluator its module lists
  whose applicability accepted the program: the run, closed over the program and
  not yet started, beside the state a run of its NM starts from.
- **evaluator fault** — a listed evaluator whose applicability threw, kept on
  the embodiment with the error's message; the orchestrator reports it in
  development.
- **offered** — the plain word for **listed**, said of a lens, a human language,
  a PL or a snippet: shown to a learner by the orchestrator's selectors, a lens
  only once its applicability holds. Said of a lens's settings, it is what the
  lens lets a learner change inside it. It is not said of an evaluator: a module
  lists its evaluators, and a build asks every one.
- **lists** — what an embodiment module does with its evaluators: it holds them,
  the evaluator objects themselves, the same for every snippet, in no order and
  with no default. Whoever holds the module reads each one's id, the machine it
  emits and its names there, and runs none through the list: a lens runs one
  through an evaluation an embodiment carries. A build asks every listed
  evaluator its applicability. Said of the orchestrator's selectors — an HL, an
  entry of the `pl` slot or a lens — "listed" is the plain word for what a
  learner is shown.
- **names** — what a learner reads for one folder of a module's or an
  evaluator's id: a label and a one-sentence description, with the catalogs that
  word them. Each such folder declares its own, and a member carries one for
  each folder of its id, in order. The orchestrator words them in the UI HL, and
  where a learner reads them is its own to state. A language's two folders, one
  on each axis, each declare the language's names, and nothing checks that they
  agree. Not the names a learner chooses in a program, which keep the plain
  word.
- **emits** — what an evaluator does with an NM's events.
- **execution handle** — what an evaluator hands back: one wrapper that can be
  awaited for the result, cancelled and, where the evaluator streams, stepped
  through event by event.
- **program type** — the type a PL declares for what its evaluators receive: the
  source, that PL's own configuration, and whatever else the PL carries on it —
  a parsed tree, a static failure, a statically built environment. A **program
  value** is one of them.
- **event-filtering configuration** — what an evaluator receives beside the
  program value: which events to emit and which to omit. It is what sets a run's
  grain.
- **notional machine (NM)** — an evaluator's event vocabulary and the state
  those events fold into: the bounded conceptual machine a learner can hold in
  their head. It is the evaluators', never a language's and never a level's; one
  NM may be emitted by several evaluators. It is the one machine that reads and
  runs a program, watched at a chosen level of abstraction: a model of how the
  program runs, not the physical computer. A learner meets it first as "the
  machine", and later by name. The field uses the name for a pedagogic device;
  [§ Notional machine (NM)](#notional-machine-nm) states the divergence.
- **model** (of a run) — which notional machine a program is watched under: the
  substitution model or the environment model of one language, say. Elsewhere
  "model" is the plain word — a mental model, a model of computation, a language
  model, the domain model — and not this term.
- **grain** — which of one notional machine's events a run shows; the
  event-filtering configuration sets it.
- **trace** — the events one run emits, in step order. Not a tracer:
  JavaScript's syntax tracer and semantics tracer are evaluators.
- **closeness of mapping** — how close a notation sits to a machine, a degree:
  the field's term (Green & Blackwell 1998), the domain here being the machine.
- **collapsing** — the extreme of closeness of mapping: a language whose
  notation is so nearly its machine that reading the one is reading the other —
  the lambda calculus, Forth, Iota. The package's word for it.
- **fold** — applying a run's diffs, in order, to the state the run starts from,
  with the NM's own apply; its revert goes back.
- **machine twin** — a document of a module's internals, in a file named
  `machine-twin.md` beside that module's README. Not a notional machine: it has
  no event vocabulary and no fold, and nothing inherits it.
- **user twin** — a module's `ux/` directory beside its README, modelling the
  readers it serves: the package's, at the root, holds its personas and user
  journeys; the orchestrator's, its wireframes. Not a machine twin.
- **language level (LL)** — a curated slice of a programming language, as a
  subset of one of its notations: that notation's pure judgement over a whole
  embodiment, run by the orchestrator, returning a verdict with a report. A
  level answers when consulted — it is never a plugin and never an actor — and
  levels never ship lenses.
- **verdict** — a level's answer about one embodiment: yes, no or cannot judge.
  Never on the embodiment, never a lifecycle stage. A **judgement** is a level's
  pure reading of one embodiment, and what that reading returns: the verdict
  with its **report**, which may be empty.
- **chosen level** — the one level a learner holds a session to, or none.
  Session state of the orchestrator, never a field of the snippet.
- **warn / block** — the postures the orchestrator may take on a level's "no",
  where its configuration does not set it to do nothing. Warn (the default)
  blocks nothing. Block holds the study back until the code conforms to the
  level or the learner lifts it. Not the untranslated posture, whose `warn` is a
  build's, about a code element its pack leaves untranslated.
- **JEJ (Just Enough JavaScript)** — JavaScript's first language level: just
  enough JavaScript to write imperative, text-and-number interactive programs.
- **sourceType** — JavaScript's own snippet field, `script | module`: whether
  the program is read as a script or a module. It is part of the program — which
  grammar its text is read by — and no notional machine of its own.
- **orchestrator** — what holds the active program, the embodiments built from
  it and the session around them: the selectors, the lifecycle display, the
  chosen level, the untranslated posture, the UI HL, history, fetching, and the
  one mounted lens.
- **session** — one opening of the public door, from mount to unmount: one state
  machine, the orchestrator's; the package's machine twin describes its mounting
  lifecycle.
- **load** — the one path by which the orchestrator builds a snippet it holds,
  by every module that declares its extension, and mounts the lens afresh.
  Whether it also builds a raised program by the other modules, with no remount,
  is its own to state; such a build is not a load.
- **snippet list** — the snippets a learner may select from, shown by title;
  selecting one is a load, and it opens in the editor. Where its snippets come
  from is the orchestrator's to state.
- **the seam** — the line between the snippet, its embodiments and the lens over
  it, and the orchestrator's selectors, guides and frame: a change inside it
  makes a new snippet and its embodiments, and a change outside it rebuilds
  nothing. Which changes remount the lens is § How a program is studied's.
- **public door** — the package's one entry: a mount function wrapping the
  orchestrator, whose props start a session.
- **configuration cascade** — how a lens's configuration is resolved: the lens's
  defaults, then the host's layers. The lens receives the result and never sees
  how it was assembled; a setting a learner changes inside a lens is that lens's
  own and no part of the cascade.
- **navigation history** — the session's stored inputs, as whole snapshots: the
  snippet, the lens, the UI HL and the chosen level, and what else the
  orchestrator states. Never an embodiment.
- **shared component** — a React component more than one importer uses, stateful
  or not, the orchestrator among the importers it may serve; its core logic is
  plain TypeScript, tested apart from its React view, and it lives in a
  `components/` shelf every importer reaches (**up-or-across**) —
  `lenses/components/` when only lenses share it, the package's own
  `components/` when the orchestrator imports it too, top-level meaning relative
  to what needs it. The package's own `components/` holds, first, the adapter
  that turns a React component into a mount function.
- **shelf** — a `lib/` or `components/` directory: the shared machinery of the
  directory that holds it; its entries are its **members**. A `lib/` holds plain
  TypeScript and no React; a `components/` holds React more than one importer
  uses, each with its core logic in plain TypeScript tested apart from its view.
  Where a shelf may sit, and who may import it, is **up-or-across**.
- **up-or-across** (shelf placement) — where a shelf's members may sit and who
  may import them. Any directory may hold a shelf except an axis, `evaluators/`
  or `embodiments/`. An importer takes from its own directory's shelves and
  every enclosing directory's, or from its own module's files (up). It takes
  from a sibling's public surface — its `index.ts`, its `types.ts` or a file of
  its `types/` (across) — and never from a sibling's shelf (down). A shelf
  member taking another member of its shelf is going up, and a test file is an
  importer like any other. A shared thing may sit on any shelf every importer
  reaches that way; the lowest is not required. When a new importer cannot reach
  a leaf, who it is decides: another language does not reach it where it sits,
  so a leaf that knows no language moves to the package's `lib/`, and one that
  knows its language is published on that language's public surface and taken
  across; the orchestrator or a contract does not reach into a language's shelf,
  since a contract knows no language and the orchestrator reaches a language
  only through its embodiment modules and levels; and React the orchestrator and
  the lenses share goes to the package's `components/`, because what the
  orchestrator and the lenses may share is components, not leaves. Two narrower
  rules sit on top: `contracts/` imports only `contracts/`, and a leaf on the
  package's `lib/` or a language's `lib/` reaches a contract only for structural
  fact-types, type-only, when that structure is its own subject
  (`lib/README.md`); a kind directory's shelf imports its own kind's contract
  types, and a region's own shelf is that region's machinery. The boundaries are
  [DEV.md § Module Boundaries](../../../DEV.md#module-boundaries).
- **container directory** — a directory that holds modules and no machinery of
  its own (`contracts/`, `lenses/`, `embodiments/`, `evaluators/`, a language's
  folder under either — `embodiments/<language>/`, `evaluators/<language>/` —
  the kind directory under a language, `notional-machines/`, a module's
  `levels/`, and a shelf whose entries are module directories; a `lib/` whose
  entries are files is its enclosing module's machinery, under that module's
  DOCS, or, outside any module, documents its single-file leaves in its README);
  it carries a README written for a cold start and no DOCS
  ([DEV.md § Directory Documentation Convention](../../../DEV.md#directory-documentation-convention)).
  A directory holding a README ahead of any code is a module in Phase 0, not a
  container: it writes its DOCS at step 0.3 where
  [the `phase-0` skill § 0.3](../../../.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
  owes one.
- **refusal-as-data** — the convention for a member given input it cannot serve:
  it returns a structured refusal, never a throw. The refusal shape is part of
  each kind's contract.
- **four-audiences pedagogy** — a program's run output speaks to distinct
  audiences: the learner-as-user (dialog interactions), the developer (the
  console), the machine, and the reader. Run output renders per audience.

## Adding to it

- **A human language** (a translator): its packs are added at Legesher, and it
  is then listed here with no change to this package. This package's own texts —
  the orchestrator's UI and guides, each embodiment module's and each PL's
  catalogs, each folder's names, each NM's event labels, each lens's text — are
  translated here, in any order.
- **A snippet** (a content author): write `source` in the HL you wrote it in,
  name its `extension` and `hl`, optionally a `title`; pick the lens it opens in
  and that lens's configuration. A level is not a field of the snippet; the
  level a session starts with is the public door's to take.
- **A programming language**: a folder under `evaluators/`, named in full, with,
  each optional, evaluators with their NMs and the program type they receive;
  and a folder of the same name under `embodiments/`. That second folder holds a
  snippet type, where its language adds fields to a snippet, and an embodiment
  module in a folder of its own. That folder is named for the first extension
  the module reads, or has a name of its own where several modules read one, as
  a test-only module has. The module passes the contract's conformance suite. It
  declares the extensions it reads, its names and the evaluators it lists, with
  its tokenizing, its lexicon and its mapping to Legesher's name and version.
  Its stages' data are tied to one another and to the text as deeply as the
  language allows — the entwinement every language is encouraged to, which no
  suite measures. Its levels are each optional. Each of the two folders declares
  the language's names. A markup language, or plain text, has its embodiment
  module under `embodiments/` the same way, and no evaluator. The embodiment
  module comes first, then the evaluators.
- **A level**: under the embodiment module whose embodiments it judges
  (`embodiments/<language>/<module>/levels/`) — a pure judgement over a whole
  embodiment, run by the orchestrator, returning a verdict with a report that
  may be empty.
- **An evaluator**: under its PL, with its names — a label and a description for
  its folder — and the NM whose events it emits, where it emits one: a new one,
  or one another evaluator of that PL already emits. That NM's
  `notional-machine.md` documents its events and the state they fold into (a
  document of the evaluator's own internals is a machine twin,
  `machine-twin.md`). Its README states how its run's events arrive — stepped,
  listed on its result, or both. Each embodiment module of its language that
  lists it asks it at every build whose canonicalizing succeeded. It is held to
  the evaluator conformance suite and to its own tests against a fixture
  program.
- **A lens**: a folder under `lenses/` exporting a mount function — a lens
  written in React through the adapter in `components/` — and declaring the
  notations it reads, the machines it draws, the modules it translates into and
  whether it raises; an applicability; its text; its configuration defaults.

## The shape of the package

Six roles — roles, not directories, and not the boundary rule's regions either
(those are the entries of `STUDY_LENSES_REGIONS` in `eslint.config.mjs`,
[DEV.md § Module Boundaries](../../../DEV.md#module-boundaries)). Each module
documents itself in its own README, and in a DOCS where
[the `phase-0` skill § 0.3](../../../.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
owes one; a container directory carries a README alone. (Solid arrows: builds,
runs or mounts; dotted: reads.)

```mermaid
flowchart TD
    host["the host page"]
    orch["orchestrator — the session:<br/>selectors · lifecycle display · level · untranslated posture · UI HL · history"]
    emb["embodiment modules —<br/>build: snippet + pack + posture → embodiment"]
    lenses["lenses 🔬 — mount functions,<br/>one mounted at a time"]
    evaluators["evaluators — headless runners,<br/>each emitting one NM's events"]
    levels["language levels 🧭 —<br/>pure judgements, JEJ first"]
    host -->|"opens the public door: snippet + starting choices"| orch
    orch -->|"builds on a load"| emb
    orch -->|"mounts, with its embodiments"| lenses
    lenses -->|"raise an embodiment"| orch
    lenses -->|"build through"| emb
    emb -->|"at build — ask every listed evaluator's applicability; carry the accepted runs, lazily"| evaluators
    lenses -.->|"run, from the embodiment"| evaluators
    orch -->|"runs the one held"| levels
    levels -.->|"read the embodiment — its features, its canonical source, the module's facts through its guard"| emb
```

| Role                      | What it is                                                                                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **orchestrator**          | the session behind the public door: the selector row, the lifecycle display, the chosen level, the untranslated posture, the UI HL, history, fetching, and the one mounted lens                         |
| **lenses**                | mount functions — views of a program's embodiments, each offered where it applies                                                                                                                       |
| **evaluators**            | headless runners — each emits one NM's events and hands back an execution handle, run by a lens from the embodiment                                                                                     |
| **language levels**       | pure judgements over a whole embodiment, each its notation's own; JEJ is JavaScript's first                                                                                                             |
| **embodiment modules**    | turn a snippet, its pack and the untranslated posture into the frozen embodiment, level-blind                                                                                                           |
| **shared leaf libraries** | the generic leaves every region but `contracts/` may import (`lib/`: the translator, fetching, the execution handle, the deep-object utilities, the local LLM runtime) and each language's private ones |

Three of those roles are laid out along two axes — the embodiment modules and
their levels along the notations, and the evaluators, with their NMs, along the
languages — and the rest sit at the package root, but for each language's
private leaves, which sit under that language:

```text
study-lenses/
  README.md · DOCS.md · PEDAGOGY.md   the package: its story, its model, this glossary, its sketch, its pedagogy
  machine-twin.md                     the package's machine twin: the door's and a lens's mounting lifecycle
  ux/            the package's user twin — personas and user journeys
  contracts/     what each kind is — language-agnostic by rule
  embodiments/   one folder per programming language, named in full, holding one folder per embodiment module, named for the first file extension it reads, or by a name of its own where several read one or it is test-only; a module's id is its path here, joined by `:`
  evaluators/    one folder per programming language, named in full
  lenses/        every lens, each a mount function
  orchestrate/   the orchestrator, behind the package's one public door
  lib/           what knows no language: the translator, fetching, the execution handle, utilities
  components/    the package's shared-component shelf: first, the adapter from a React component to a mount function
  languages/     (deprecated) the languages that predate evaluators/ and embodiments/; new code imports those, never this
  evaluators-deprecated/   (deprecated) read-only; no code imports it
```

- [`contracts/`](./contracts/README.md) holds what a kind _is_ — a snippet, a
  pack and its coverage, a catalog and its messages, the text map and the static
  entity, a notional machine, an evaluator, an embodiment and its module, a
  level, a lens — each a README and a `types.ts` every member is held to, with a
  DOCS where the kind owes one. This glossary owns what the shared words mean;
  each contract's README owns the contract those words name and adds the
  mechanics it alone owns. They are gathered in one directory, and every
  contract is language-agnostic: a contract names no language and imports none,
  and no framework either — a lens and the public door are DOM mount functions.
- [`embodiments/`](./embodiments/README.md) is one axis: one folder per
  programming language, named in full, holding its snippet type, the catalogs
  several of its modules share, and one folder per **embodiment module**
  (`embodiments/<language>/<module>/` — a language may have more than one, and
  none is a default), each holding its facts' types, the catalog of what it
  alone words, its tokenizing, its lexicon and its mapping to Legesher's name
  and version, and the levels that judge what it builds. A module imports any
  embodiment module or evaluator of any language by its public surface, never a
  shelf inside it, and so does what another language's folder here shares among
  its modules. A piece another language's module needs is published on its
  module's public surface, or moves to `lib/` where it knows no language.
- [`evaluators/`](./evaluators/README.md) is the other: one folder per
  programming language, named in full, each holding its program type, its
  evaluators and their NMs and its private `lib/`. A language's evaluators
  import any other language's, at any depth, by their public surface, and never
  a shelf inside it: a leaf two languages need lives in `lib/` where it knows no
  language, on its language's public surface where it knows one, or is a
  contract. A language imports nothing under `embodiments/` — no notation, and
  not the catalogs its own modules share — and holds no lenses and no packs.
- [`lenses/`](./lenses/README.md) holds every lens, whatever notations it reads,
  and, on its `lib/`, the lenses' helpers. Lenses may share components, stateful
  ones too, and the orchestrator may share them with the lenses; a shared
  component keeps its core logic in plain TypeScript, tested apart from its
  React view, and lives in a `components/` shelf every importer reaches —
  `lenses/components/` for the lenses alone, the package's own `components/`
  when the orchestrator imports it too (**up-or-across**, in the glossary). A
  `lib/` holds plain TypeScript and no React. The package's own `components/` is
  a shelf every region may import but `contracts/`, `lib/` and the two axes. It
  imports only `lib/` and `contracts/`. Those edges are encoded in
  `eslint.config.mjs` and held by the zone test beside it
  (`eslint-rules/tests/study-lenses-zones.test.ts`), but for the two axes':
  `eslint-rules/study-lenses-axes/` is to refuse them once wired.
- [`orchestrate/`](./orchestrate/README.md) is the orchestrator — the session's
  state machine, the selector row, the lifecycle display, the level's control,
  the untranslated posture's control, the UI HL toggle, history, fetching —
  behind the package's one public door, and nothing that reports on the learner.
  It carries the wireframes of what it renders,
  [`orchestrate/ux/wireframes.md`](./orchestrate/ux/wireframes.md); the
  package's user twin, `ux/` at the root, models the readers the package serves
  and their journeys through it.
- [`lib/`](./lib/README.md) holds the package's shelf of generic leaves — what
  knows no language: the translator, fetching, the execution handle, the local
  LLM runtime and the package's own copy of the deep-object utilities, so that
  no import in the package's code resolves outside `study-lenses/`. The
  translator knows no language: the pack carries the human language, and the
  embodiment module supplies how the source it reads is split into tokens. Every
  shelf in the package, this one included, answers to one rule,
  **up-or-across**: a member may sit on any shelf its importers reach without
  reaching down into a sibling's, so a leaf only JavaScript imports may sit on
  `evaluators/javascript/lib/` or on this shelf, and which is the author's
  judgement — the package's layout puts the JavaScript-only leaves under the
  language, and they stay there. What does force a move is a second language: a
  leaf on a language's shelf is out of its reach, so one that knows no language
  sits here, and one that knows its language is published on that language's
  public surface. Prospective use — whether a leaf could ever serve another
  language — is judgement, not a placement ground. Whether the tree keeps
  never-down is the shelf test's to say
  (`eslint-rules/tests/study-lenses-shelves.test.ts`, run with the unit tests);
  `lib/README.md` carries the measurement, with the command and its scope.

**Import rules** — each kind's rule, held by its contract:

- `contracts/` imports only `contracts/`.
- A language never imports a lens, anything under `embodiments/`, or a shelf
  inside another language. Another language's evaluators it may import, by their
  public surface.
- A language left under `languages/` imports no other language, nor another it.
- A notation imports any notation, shared folder or evaluator of any language by
  its public surface, never a sibling's shelf, and no lens.
- Evaluators import neither embodiment modules nor lenses.
- A lens imports, of the two axes, only the embodiment modules it reads or
  translates into and the notional machines it draws, and no evaluator.
- Only `build` creates an embodiment.

No embodiment module imports a level — `build` runs none — and the orchestrator
does. An evaluator and its PL's embodiment module both import the PL's program
type: the module hands a program value to the evaluators it lists, and no
evaluator imports the module.

The lint is to hold the shelf rule and the two axes' rules by folder shape,
naming no language or module, once its rule is wired:
[`eslint-rules/study-lenses-axes/`](../../../eslint-rules/study-lenses-axes/README.md),
with `import/no-cycle` on the axes. Until then, `eslint.config.mjs`'s generated
zones hold the axes to the older, closed rule.

**Where machine twins and NM documents live.** This README is the rule that
places them, and it keeps two things apart.

- A **machine twin** is a document of a module's internals, `machine-twin.md`
  beside the README of the module whose machine it models. The package holds one
  at each of these sites, wherever that module's own Phase 0 owes it: beside
  this README, for the package itself — the mounting lifecycle of the door and
  of a lens; beside the README of the orchestrator, for the session's own
  machine; beside the README of a contract kind (`contracts/evaluators/`);
  beside the README of a shelf member, or of a module nested in one — the
  package's `lib/`, a language's `lib/`, a kind directory's `lib/`; beside the
  README of an embodiment module, whose twin models that module's own lifecycle
  — the phases its build derives and what bars what; and beside the README of an
  evaluator, for the evaluator's own internals.
- **A notional machine's own document** is `notional-machine.md`. It documents
  the NM's events and the state they fold into, and a document beside an
  evaluator carries that name if and only if that is what it documents. It is
  kept beside the README of the evaluator that emits the NM — or, where several
  evaluators of one language emit it, in a `notional-machines/` directory under
  that language. There is no canonical NM per language, and none for a level.

Where does a thing live, then: a lens, under `lenses/`, whatever it reads; an
embodiment module, in its language's folder under `embodiments/`, with its
levels; an evaluator, under its language in `evaluators/`; a helper only
JavaScript imports, on a JavaScript shelf its importers reach; a leaf two
languages import, under `lib/` where it knows no language, on its language's
public surface where it knows one; a component two lenses share, under
`lenses/components/`; a contract, under `contracts/` and nowhere else.

Each container directory — `contracts/`, `lenses/`, `embodiments/`,
`evaluators/`, a language's folder under either, the kind directory under it, a
module's `levels/` and every shelf whose entries are module directories —
carries a README written for a cold start: which decisions shaped the directory
and why each is the right choice; what its members are and why each is here;
where a reader goes next
([DEV.md § Directory Documentation Convention](../../../DEV.md#directory-documentation-convention)).
Each module directory carries a README, and a DOCS where
[the `phase-0` skill § 0.3](../../../.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
owes one (the entry _container directory_ above).

## Navigation

- Parent: [`src/lib/`](../README.md)
- [`DOCS.md`](./DOCS.md) — the package-level architectural sketch: execution
  phases, data flow, structural constraints.
- [`machine-twin.md`](./machine-twin.md) — the mounting lifecycle a host and a
  lens can rely on: its states, its transitions, the predictions they allow.
- [`PEDAGOGY.md`](./PEDAGOGY.md) — the pedagogy the package's members build on.
- [`contracts/`](./contracts/README.md) ·
  [`embodiments/`](./embodiments/README.md) ·
  [`evaluators/`](./evaluators/README.md) · [`lenses/`](./lenses/README.md) ·
  [`orchestrate/`](./orchestrate/README.md) · [`lib/`](./lib/README.md) — each
  with a README for a cold start; and [`languages/`](./languages/README.md), the
  deprecated axis.
- The user twin: [`ux/`](./ux/) — `personas.md` and `user-journeys.md`: the
  package's readers and their journeys. Its journeys 8 and 9 are the model in
  motion — an author curating a snippet, a learner studying pasted code — and
  its learning journeys A to H walk the paths [PEDAGOGY.md](./PEDAGOGY.md)'s
  hypothesis asks the instrument to support. The wireframes of the interface
  they meet are the orchestrator's,
  [`orchestrate/ux/wireframes.md`](./orchestrate/ux/wireframes.md).
