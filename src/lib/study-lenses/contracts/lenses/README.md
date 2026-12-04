# lenses

The lens kind. A lens renders one pedagogical view of a program, from the
embodiments it is handed — an exercise, an annotation surface, a visualization,
a way to run the program and interrogate what happened. This directory owns the
lens kind's contract. The lenses themselves live on one shelf at the package
root, [`../../lenses/`](../../lenses/README.md), whatever notations they read —
and every one satisfies this contract.

The package [README](../../README.md) owns what lens, applicability, raises and
mount function mean; this document owns the kind contract's mechanics.

## What lives here

```text
lenses/
  README.md       this file — the kind's mechanics + navigation
  DOCS.md         the kind's architectural sketch
  types.ts        the lens-kind contract
  tests/          the kind's type-level claims, and the conformance suite
                  every lens's own tests register
```

The editor is a lens like any other: it shows and edits the source as written,
raises what the learner types, and is the lens every snippet opens in where no
other is named.

## The kind contract

Every lens is one object: an identity, its declarations, an applicability, and a
mount function.

- **id** — the lens's identity within the kind. Two lenses with the same id is a
  loud composition error, never a silent override.
- **label** — what a learner reads where the lens is offered, as a
  [message](../message/README.md) of the lens's own, worded in the UI's human
  language. Required, because `id` is machine vocabulary and no surface may draw
  it: a learner reads _rebuild the order_, never `parsons`. One test governs it:
  would a learner who never read this package's glossary understand it?
- **catalogs** — the wording of the label and of the lens's own text, one
  catalog per human language, the English one complete. A lens owns its text.
- **reads** — the notations it reads: the ids of the embodiment modules whose
  embodiments it can show. It is handed no embodiment another module built, and
  the order of the ids means nothing.
- **draws** — the notional machines it draws, by id; empty for a lens that draws
  none. A lens runs a carried evaluation whose machine is one of them. The ids
  are compared as plain strings, though a machine's id is unique only within its
  language. Nothing lists a lens by this declaration: its applicability is what
  says whether it can study a program.
- **translates** — the embodiment modules it builds a program through beside
  those it reads: what it can turn a program into. Empty for most. Reading and
  translating are separate capabilities.
- **raises** — whether it ever hands the orchestrator a new embodiment. A
  capability declared statically.
- **applicability** — pure and synchronous: the UI's human language and a whole
  embodiment in, a boolean out. It is asked of one embodiment at a time, however
  many modules built the program.
- **config** (optional) — a pure factory: given the overrides resolved from the
  configuration cascade, it returns the lens's complete configuration, defaults
  included. A lens without a factory gets the cascade's result as it stands.
- **mount** — the mount function, `mount(element, parameters) → unmount`. It
  receives the element to render into, and its parameters. They are the UI's
  human language, the frozen embodiments it is handed — one or several — the
  lens's own resolved configuration, the packs the orchestrator fetched for the
  modules it translates into, the session's translations root, and the `raise`
  callback. Everything the lens is told is among those inputs; what it fetches
  or runs for itself afterwards — a pack, from that root, among it — it pulls,
  and is never sent.

The shape, compactly (the full contract with its doc-comments is
[`types.ts`](./types.ts)):

```ts
type Lens = {
	id: LensId;
	label: Message;
	catalogs: ReadonlyArray<Catalog>;
	reads: ReadonlyArray<ModuleId>;
	draws: ReadonlyArray<NotionalMachineId>;
	translates: ReadonlyArray<ModuleId>;
	raises: boolean;
	applicability: (ui: HumanLanguageId, embodiment: Embodiment) => boolean;
	config?: (overrides?: Partial<LensConfig>) => LensConfig;
	mount: (element: HTMLElement, parameters: LensParameters) => Unmount;
};
type LensParameters = {
	ui: HumanLanguageId;
	embodiments: ReadonlyArray<Embodiment>;
	config: LensConfig;
	packs: ReadonlyArray<Pack>;
	translationsRoot: TranslationsRoot;
	raise: (embodiment: Embodiment) => void;
};
```

**A lens is a mount function, never a framework's component.** The contract
imports no framework, so a lens may be written in any, or in none. One adapter,
a member of the package's `components/`, turns a React component that takes the
mount parameters as props into a mount function, for a lens written in React.

### What a lens is told, and when

Everything a lens will ever be told arrives at mount, and nothing is sent into a
mounted lens. Whatever it needs to know later, it learns by being mounted again.
The package's [machine twin](../../machine-twin.md), § A lens's life, says when
a lens is remounted, and that a raise never remounts it.

The translations root a lens is told is the session's — the one the host named,
or the default where it named none — and the same at every mount of that
session: it is never a reason a lens is mounted again.

What a lens offers the learner inside itself is its own choice. No rule obliges
it to offer a setting, and what a learner changes inside a mounted lens is that
lens's own: nothing outside it sees the change, and it is gone at the next
mount. Where a lens offers no setting for a value, the value it was mounted with
stands.

### What a lens reads

- **One embodiment, or several.** A lens is handed a list that is never empty.
  Each embodiment in it was built from the one active program, by a different
  module the lens reads, and was accepted by the lens's applicability. Whoever
  mounts the lens decides how many it hands and which comes first. A lens that
  shows one shows the first; a lens that compares two readings of a program is
  handed both, and builds neither itself.
- **Each embodiment, whole.** Its snippet, phases, barring edge, features and
  evaluations as the envelope types them; its `facts` only through the guard of
  a module it reads, one guard per module. Phases and the barring edge are clues
  for a lens, never a placement: no lens sits under a lifecycle phase.
- **No level.** A lens reads no verdict and no chosen level, at its gate or
  after it: a lens gates on features and facts, never on levels.
- **No evaluator, by name.** A lens is told no evaluator at mount. Where several
  evaluations an embodiment carries emit a machine the lens draws, which it runs
  is its own choice, by the evaluation's id and what its handle has: two
  evaluators may emit one machine and deliver its events differently. A lens
  that offers the learner another machine does so inside itself.
- **Evaluations from an embodiment, never by import.** A lens that runs the
  program takes an evaluation an embodiment it was handed carries, supplies the
  run's event-filtering configuration — which the
  [notional machine](../nm/README.md) types — and receives shown events, already
  in the code's human language. How they arrive is the evaluator's — streamed by
  the handle, listed on its result, or both, as that evaluator's own documents
  say — and a lens is written against the evaluators it drives: it may step a
  handle that has an iterator, and reads the result's `events` where the
  evaluator lists them there. It shows state only by moving the evaluation's
  initial state with the machine's own `apply` and `revert`, never by deriving
  state for itself. An event's `at` names static entities by id, which a lens
  resolves through the embodiment's `entwinement.byId`, reading own keys only:
  an id no entity answers to has no place in that embodiment and is drawn
  nowhere.
- **Places, already in both texts.** Whatever the embodiment or a run hands a
  lens that has a place — a shown event, a static entity, a stage cause, an
  element left untranslated, a span slot of a resolved message — carries `span`,
  in the canonical source, and `written`, the same place in what the learner
  wrote ([map](../map/README.md)). A lens draws `written` and converts none of
  them. A span a module keeps in its own facts beyond the entity header is
  promised no `written`: a lens that draws one projects it through the
  embodiment's map, with the package's `lib/`. Going the other way — from a
  learner's cursor to the entity under it — it reads the text map through the
  package's `lib/`, then the embodiment's `byOffset`.

### What a lens may do

- **Raise.** A lens that declares `raises` may call `raise` with an embodiment
  it built. The orchestrator always adopts it, and the lens stays mounted. A
  lens that does not declare it never calls it.
- **Build.** A lens builds through the embodiment modules it reads or translates
  into — to raise, and to work on variants of the program. It builds with the
  pack and the posture an embodiment it was given carries, or, through a module
  it translates into, the pack it was handed at mount for that module. Those are
  not the only sources of a pack: a lens may still fetch one itself. It fetches
  that pack from the translations root it was told at mount and from nowhere
  else, handing the root whole to the package's fetching members, on its `lib/`
  ([the pack kind](../pack/README.md)'s seam), so that a host's pinned or
  offline root holds for a lens as it does for the orchestrator; where the root
  gives it no pack, its build is a build with no pack, as the pack kind states
  it. The embodiments it builds and does not raise are a world inside the lens
  that it orchestrates itself. A lens that translates a program builds through
  the module it translates into, and reading what it raises is its own business.
- **Translate its own text, and nothing else.** A lens handles an embodiment in
  whatever human language it is given, and by default follows the code's human
  language for its own text; what it does where a translation is missing is its
  own business. Translating a program between human languages is never a lens's.
- **Keep its own map private.** A lens with a surface of its own — a block, a
  flowchart box — keeps its map from that surface to source to itself. The text
  map between the source as written and the canonical source is the
  embodiment's.

## Anatomy of a lens

Each lens directory exports a single lens object — the object is the lens's
identity: the orchestrator's registry imports it by reference and keys it by
`id`. Inside, every lens is a two-layer module:

1. **The pure core** — display derivation, validation, scoring: pure functions
   of the embodiment and the configuration, narrowing what they read — the facts
   behind the module's guard. Testable without a DOM.
2. **The thin view** — what `mount` renders: it calls the core, renders what the
   core derived, and holds the lens's local working state. Tested with a DOM.

A lens directory's shape:

```text
lenses/<id>/
  README.md      what this lens is, for whom
  DOCS.md        why this lens — decisions + its own data flow, where one is owed
  index.ts       the lens object (default export)
  …              its mount function, its pure core, its catalogs, its types
  tests/         core tests (no DOM) · view tests (DOM)
```

**Purity rule:** a lens imports nothing of the orchestrator, and no evaluator.
It imports the embodiment modules it reads or translates into — to build, and
for their guards — and the notional machines it draws, for their types and
functions; shared leaves, shared components and external dependencies are
ordinary imports.

## Totality — refusal before mount

A lens refuses before it is mounted, in two ways. Its declarations are the
static one: a lens is handed only embodiments built by modules it reads. Its
applicability is the other, asked of each such embodiment: a lens is never
handed one its gate rejects, and a lens that can serve none of a program's
embodiments is simply never offered. Once mounted, `mount` may assume its gate
held over every embodiment it was handed — mounting a lens whose applicability
did not hold is a consumer bug, not a case the lens defends against. For this
kind, refusal-as-data is realized before mount — by the declarations and by the
gate — before anything is rendered. One case is not the lens's to refuse: a lens
that raised a program its own gate would reject stays mounted over what it was
mounted with.

## Rules every lens obeys

- **Read-only views.** A lens never mutates the embodiment or its configuration
  — both arrive frozen. A lens's working state (an answer in progress) is local
  and disposable: nothing persists across mount cycles.
- **Gates are cheap and pure.** Applicability is synchronous and budgeted to
  what it reads off the embodiment — no derived-model construction inside a
  gate. Heavy derivation belongs in the lens core, at render, from the
  embodiment and the configuration. A gate that throws is a defect, read as "no"
  and reported in development.
- **The module surface is synchronous.** Async setup lives inside the view;
  teardown is unmounting — no dispose anywhere. An unmount cancels whatever the
  lens was driving, an evaluation or a generation alike, and leaves the element
  it was given empty.
- **Configuration stays flat.** Primitives and primitive arrays only —
  deterministic hashes, no schema drift, no functions smuggled through config.
- **Plain text on the page.** A resolved message's text, a learner's names and a
  machine's words are shown as text, never as markup.

## Conformance

What no type holds is checked by the lens conformance suite, a registering
factory under `tests/` that every lens's own tests call with the lens and
embodiments the modules it reads built. The suite mounts the lens with the mount
parameters, once for each embodiment those tests name as applicable, in a list
of that one. The lens's own tests supply the two parameters the suite cannot
invent. One is a translations root no request can reach, so that a lens under
test never reaches a real one. The other is the packs for the modules it
translates into — none for a lens that translates into nothing.

What the suite holds:

- applicability is synchronous, answers the same twice and leaves its inputs
  untouched;
- `mount` returns a function and renders only inside the element it was given;
- unmounting leaves that element empty and may be called twice;
- the lens's label and every id its catalogs word are in its English catalog;
- a lens that does not declare `raises` never calls `raise`, and one that does
  raises only embodiments a build made;
- the mount and unmount rows above hold for every applicable embodiment the
  suite mounts with.

One rule the suite does not hold: that a lens fetches a pack from the root it
was told and from nowhere else. The suite cannot tell a lens's requests for a
pack from its other requests, so each lens that fetches a pack states, in its
own tests, how that is checked. Nor does the suite mount a lens with several
embodiments at once: a lens that reads two modules that can build one program
proves that mount in its own tests.

## Glossary — the kind's terms

The package glossary owns the shared meanings; these entries add the mechanics
this kind owns.

- **lens id** — a lens's identity within the kind; what the orchestrator's
  registry keys it by.
- **mount parameters** — what a lens is told at mount: the UI's human language,
  the embodiments it is handed, one or several, its resolved configuration, the
  packs fetched for the modules it translates into, the translations root, and
  `raise`.
- **unmount** — the function `mount` returns; calling it is the whole of a
  lens's teardown.
- **lens core** — the pure functions behind a lens's view, taking the embodiment
  and the configuration and narrowing what they read; the view is a thin wrapper
  around them.
- **LensConfig** — the flat, serializable configuration record a lens receives:
  primitives and primitive arrays only.
- **resolved config** — what a mounted lens actually gets: the cascade's merged
  overrides — the lens's defaults, then the host's layers — passed through the
  lens's own factory, or as they stand when it declares none. One word, two
  roles: the lens object's `config` is the factory; the mount parameters'
  `config` is that factory's resolved output.
- **adapter** — the one function that turns a React component into a mount
  function; a member of the package's `components/`.

## Navigation

- Package root: [`../../README.md`](../../README.md) — the domain model and the
  package glossary.
- [`../../machine-twin.md`](../../machine-twin.md) — a lens's life: mounted,
  raising, remounted, unmounted.
- [`DOCS.md`](./DOCS.md) — this kind's architectural sketch.
- [`types.ts`](./types.ts) — the lens-kind contract: `Lens`, `LensId`,
  `LensParameters`, `Mount`, `Unmount`, `Raise`, `LensConfig`.
- What a lens is handed: [`../embodiments/`](../embodiments/README.md). What it
  draws: [`../nm/`](../nm/README.md). What it runs:
  [`../evaluators/`](../evaluators/README.md). Where a pack it fetches comes
  from: [`../pack/`](../pack/README.md).
- Each lens's own directory documents that lens.
