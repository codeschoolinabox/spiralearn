# The embodiment, as data

The embodiment kind's data twin. The [README](./README.md) says what an
embodiment is and [`types.ts`](./types.ts) what it is made of; this document
says what neither can: what makes two embodiments the same, who holds one, how
long it lives, which of its members are ground and which are derived, and what
must stay true between an embodiment and the things beside it. It models the
shapes this kind hands on — the build input and the embodiment — and nothing of
any module's own facts, which are that module's to model.

## Ground and derived

Four values are **ground**: the three of the build input — the snippet, the pack
and the untranslated posture — and which module builds. Nothing else is. Every
other member of an embodiment is **derived** from the input by that module's
`build`, and can be derived again:

| member                             | standing                                                  |
| ---------------------------------- | --------------------------------------------------------- |
| `snippet`, `pack`, `posture`       | ground — the input, carried as handed                     |
| `module`                           | ground — which module built it                            |
| `canonicalSource`, `map`           | derived — from the snippet's source and the pack          |
| `phases`                           | derived — the module's phase specs, worded in `hl`        |
| `barringEdge`, `facts`, `features` | derived — by the module's stages                          |
| `entwinement`                      | derived — indexes over the entities the stages made       |
| `untranslated`                     | derived — by canonicalizing, under the posture            |
| `evaluations`                      | derived — closed over the program; never serializable     |
| `evaluatorFaults`                  | derived — the listed evaluators whose applicability threw |

Because the build is pure, the four ground values determine the rest. That is
why anything that must outlive a session stores inputs and never an embodiment;
rebuilding gives the same embodiment only from the same four ground values —
which of them a history snapshot keeps, and what a rebuild from fewer means, is
the orchestrator's to state.

## Identity

Two embodiments are **the same program in the same reading** when their ground
values are equal: the same snippet, field for field; the same pack, or both
none; the same posture; the same module. Nothing compares the derived members —
they follow.

Two embodiments are never the same **object**: every build returns a new one,
and nothing caches. A holder that needs to know whether two embodiments are one
build compares references; a holder that needs to know whether a program changed
compares snippets.

A **static entity** has two identities, and they answer different questions. Its
`id` is a function of the program: every build of one program mints it again,
which is what lets an event, written by an evaluator that never held the entity,
name it. Its object is one build's: within one embodiment the same frozen object
stands in the facts, in `entwinement.byId` and in `entwinement.byOffset`, and
across two builds nothing is the same object. A holder that keeps a place across
a rebuild of the same program keeps the id, never the object; across an edit
nothing is promised, and the same id may name another entity. Of an entity's
place, `span` follows the program and `written` the build: a rebuild in another
human language that leaves the canonical source unchanged keeps the first and
may move the second.

The **brand** is not identity. It says only that the one freezing function saw
this object, which is how the orchestrator tells a raised embodiment from a
hand-made object of the same shape. A branded embodiment is trusted as built;
which module built it is `module`, and whose facts it holds is the guard's to
say.

## Holders and ownership

Nobody owns an embodiment after it is built — it is frozen, so every holder
holds it read-only and none can spoil another's copy.

- **The orchestrator** holds the embodiments built from the active program: one
  for each module that declares its extension, built on a load, or, after a
  raise, the one the lens raised and whatever others of that program it builds,
  which is its own to state. Which of them it shows, and how long it keeps each,
  is its own to state. It reads the envelope and never opens the facts.
- **A mounted lens** holds those it was handed at mount, for as long as it is
  mounted, and is never handed another: a raise it makes changes what the
  orchestrator holds, not what the lens was given.
- **A lens that builds** holds the embodiments it built — its previews, its
  variants — as its own working state. They are a world inside the lens: none is
  known to the orchestrator unless the lens raises it, and all are let go at
  unmount.
- **A level's judgement** is handed one for the length of a call and keeps
  nothing.

The members an embodiment carries **by reference** are shared with whoever else
holds them: the pack is the one whoever called `build` fetched or was handed,
and a module's freeze exceptions are objects the module holds but does not own.
Neither is copied, and neither may be written through the embodiment.

## Lifetime

An embodiment is created in one place — a module's `build`, at the moment it
passes its result through the freezing function — and is never changed after.
There is no update: an edit, a change of human language, a change of posture and
a change of module each make a new snippet or a new input, and a new embodiment.

It ends when its last holder lets go. The orchestrator lets go of those it holds
when a load or a raise replaces the active program; a lens lets go at unmount.

An **evaluation's handle** has a shorter life than the embodiment that carries
its evaluation. `run` may be called any number of times, each call a new inert
handle; a handle a lens started dies with that lens's mount, while the
embodiment may live on in the orchestrator's hands. An **initial state** is
frozen with the embodiment and is never the state a run is in: a holder that
moves state holds its own, made by the machine's functions from this one.

## What is never written down

**An embodiment is never persisted, never sent and never copied.** Its
evaluations are closures; they do not serialize, and a structured clone of an
embodiment is not an embodiment — it has lost its evaluations and its brand.
What crosses a boundary is always the ground: a snippet into history, a snippet
through the public door, a program value into an evaluator. Which module builds
crosses none: every module that declares the snippet's extension does.

A resolved message on an embodiment — a phase's label, a cause's framing — is
text in one human language, fixed at build. It is not a live binding to a
catalog: a change of the code's human language is a new build, and the old
embodiment goes on saying what it said.

## What must hold between values

These bind an embodiment to the things beside it. The types cannot state them;
the conformance suite checks the ones marked so, and the rest are the module's
obligation.

- **The source is the snippet's.** `map` covers `snippet.source` and
  `canonicalSource` whole. Every `span` the embodiment holds — in a cause, in an
  entity, in what it left untranslated, in a resolved message's slot — lies
  inside `canonicalSource`, and the `written` beside it lies inside
  `snippet.source` and is that span projected through `map`; so do a shown
  event's two. (Checked.)
- **The entwinement is the facts'.** Every entry of `entwinement.byId` and
  `entwinement.byOffset` is an object the facts also hold, filed under its own
  `id` and its own `stage`; the indexes add no entity and hide none the module
  means a consumer to reach. (Checked, but for the last: which of its objects a
  module publishes as entities is its own.)
- **Static data names no run.** Nothing reachable from `facts` or `entwinement`
  — the walk stopping at the module's freeze exceptions — is an evaluation, an
  initial state or a function, and nothing in them names a step. (Checked, but
  for the step: a step is a number like any other.)
- **The pack is the build's.** A pack that is not `null` is the one the building
  module's builds take, in the snippet's `hl`. An embodiment built with a pack
  its module's builds do not take is a defect of whoever called `build`, which
  the module is not asked to detect.
- **The extension is the module's.** `snippet.extension` is one of the
  extensions the module named by `module` declares; a build handed another is a
  defect of whoever called `build`, which the module is not asked to detect.
- **The facts are the module's.** The module named by `module` is the one whose
  guard accepts `facts`. (Checked.)
- **The features are the program's.** Every id in `features` is one the module
  mints, or its language mints for the modules that share it, and the list
  agrees with the facts it was read from; a level and a coverage check trust it
  without re-reading the source.
- **The evaluations are this program's.** Each is closed over the program value
  the module made from this snippet's canonical source, and each `initialState`
  is the state a run of that program starts from. (Checked: every evaluation and
  every entry of `evaluatorFaults` names an evaluator the module lists, and none
  is named twice. Not checked: that the build asked every listed evaluator,
  since a rejection leaves nothing to read: a module's own tests prove it, each
  listed evaluator over a program it accepts.)
- **A verdict is beside an embodiment, never on it.** What a level answered
  about an embodiment is the orchestrator's session state, held with the
  reference of the embodiment it was answered for, and stale the moment that
  embodiment is let go.

## States left representable

The types admit some values no build produces. They are left representable
because closing them would cost more than it buys, and each is caught elsewhere.

- **An unbranded object of the embodiment's shape.** The brand is a runtime
  mark, not a type: the compiler accepts a hand-written literal wherever an
  embodiment is expected, which is what lets a test write one. The guard beside
  the freezing function is what refuses it where it matters — at a raise.
- **A barring edge naming an undeclared phase**, and **a span outside the
  canonical source.** Both are plain strings and numbers to the compiler; the
  conformance suite refuses both.
- **An id no entity answers to.** An event's `at` holds strings, and nothing in
  the types ties one to a key of `byId`: evaluators know no module, so a module
  that derives fewer stages than its language's evaluator names leaves some ids
  without an entity. It is no defect — the read is `undefined`, and that id has
  no entity in that embodiment; the event's own place still places the moment.
- **A `written` that is not its `span` projected.** The types hold that the two
  stand together, never that one follows from the other; the conformance suite
  checks it, with the projecting function a module's tests hand it.
- **A canonical source that is not English.** Where canonicalizing fails, the
  canonical source is the source as written. The barring edge is what says so:
  every phase that needs the canonical text is barred, and no evaluation is
  carried.
- **`untranslated` under `error`.** The posture and the list are separate
  members; under `error` a build that found an untranslated element stopped at
  canonicalizing, so the list is empty. Nothing in the types ties the two.

## Navigation

- [README.md](./README.md) — the kind's domain model, the join contract and the
  glossary.
- [DOCS.md](./DOCS.md) — the phases the data passes through, and the data flow.
- [`types.ts`](./types.ts) — the shapes themselves.
- [`../../machine-twin.md`](../../machine-twin.md) — when the orchestrator and a
  lens come to hold an embodiment: the mounting lifecycle.
