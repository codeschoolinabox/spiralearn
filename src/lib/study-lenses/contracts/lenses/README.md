# lenses

The component kind of study utility. A lens renders one pedagogical view of the
embodiment — an exercise, an annotation surface, a visualization, a way to run
the program and interrogate what happened. This region owns the lens kind's
contract. The lenses themselves live with what they read — a text lens under
[`../../lenses/`](../../lenses/README.md), a machine lens under its language's
[`../../languages/<id>/lenses/`](../../languages/README.md) — and every one
satisfies this contract.

The package [README](../../README.md) owns what lens, fit, and phase mean; this
document owns the kind contract's mechanics.

## What lives here

```text
lenses/
  README.md       this file — the kind's mechanics + navigation
  DOCS.md         the region's architectural sketch
  types.ts        the lens-kind contract, in its two forms
  tests/          the generic form's type-level claims
```

The editor is not a lens — it belongs to the orchestrator, which owns the one
edit intake the program's source changes through.

## The kind contract

Every lens has a name, an applicability, optionally declared phase(s), and the
component kind's fields; in the JavaScript form the first three are the
structural contract embody gates on, over the Facts (§ Two forms gives the
other):

- **main** — the React component. In the JavaScript form it receives exactly two
  things: the frozen embodiment and the lens's own resolved configuration; in
  the generic form, three: the embodiment and the snippet resolved beside it —
  or `undefined` and the snippet as listed — and the configuration. Everything
  the lens shows derives from those inputs.
- **config** (optional) — a pure factory: given the merged overrides the
  composition root resolved from the cascade, it returns the lens's complete
  configuration, defaults included. A lens without a factory gets the shared
  merge applied to the cascade directly.
- **recommend** (optional) — given the embodiment, propose next study steps:
  which lens (usually a self-reference), with what configuration, how relevant,
  under what label. Proposing is the lens's; ranking and rendering the proposals
  is the orchestrator's, and rendering passes through the enforcement mask.

A lens's name is its identity within the kind — two lenses with the same name is
a loud composition error, never a silent override.

The shape, compactly (the full contract with its doc-comments is
[`types.ts`](./types.ts)):

```ts
type Lens = Gateable & {
	main: ComponentType<LensProperties>; // { embodiment, config }
	config?: (overrides?: Partial<LensConfig>) => LensConfig;
	recommend?: (embodiment: Embodiment) => ReadonlyArray<Recommendation>;
};
```

### Two forms

The kind has two forms, one per kind of embodiment a lens reads.

- **The JavaScript form**, `Lens` above — its gate reads the JavaScript
  embodiment's Facts, its main receives that embodiment. The live orchestrator
  mounts this form, and only this form.
- **The generic form**, `GenericLens` — a lens over the embodiment spine's
  generic embodiment ([`../embodiments/`](../embodiments/README.md)): its gate
  is the spine's consumer applicability, over the snippet and the active
  embodiment where a module built one, and its main receives the pair with its
  configuration. The generic embodiment is minimal — a barring edge and opaque
  facts — and each language extends it through its own facts, which a lens opens
  only through that language module's guard. A phase name is the active
  module's, or `source`.

```ts
type GenericLens = {
	name: string;
	label: string;
	applicability: Applicability; // (snippet, embodiment?) => boolean
	phase?: PhaseName | ReadonlyArray<PhaseName>;
	main: ComponentType<GenericLensProperties>; // { snippet, embodiment, config }
	config?: (overrides?: Partial<LensConfig>) => LensConfig;
};
```

The generic form carries no `recommend`: a recommendation names a lens of the
JavaScript form, and ranking proposals across both forms belongs to an
orchestrator that mounts both. Until one does, a generic-form lens is mounted by
its **host** — a page that settles a snippet, asks the language's module, builds
the embodiment and hands the lens the pair. The host takes on the intake's
duties for the lenses it mounts: it resolves the snippet's goal beside an
embodiment, runs the lens's applicability over the pair and mounts the lens only
where it held — reading a throwing gate as no — mounts it only where its
declared phase is open, and hands it frozen props.

### The line: text lens, machine lens

What a lens **reads** decides where it lives and what it takes. A **text lens**
reads characters — lines, words, whitespace — and takes the snippet alone; it
still works when the program is broken. A **machine lens** reads a structure the
language defines — a nesting, a token stream, a tree, scopes — however shallow,
and takes the embodiment. The operational test and its examples are in
[`../../lenses/README.md` § The line](../../lenses/README.md#the-line-text-lens-machine-lens).

## Anatomy of a lens

Each lens directory exports a single lens object, of one form — the object is
the lens's identity: the composition root imports it by reference and keys it by
`name`. Inside, every lens is a two-layer module:

1. **The pure core** — display derivation, validation, scoring: pure functions
   of the facts and the configuration, narrowing what they read — the tagged
   fact stages in the JavaScript form, the facts behind the module's guard in
   the generic form. Testable without a DOM.
2. **The thin component** — the `main` wrapper: it calls the core, renders what
   the core derived, and holds the lens's local working state. Tested with a
   DOM.

A lens directory's shape:

```text
<name>/          under lenses/ or languages/<id>/lenses/
  README.md      what this lens is, for whom
  DOCS.md        why this lens — decisions + its own data flow
  index.tsx      the lens object (default export), of either form
  core.ts        the pure core
  types.ts       per-lens types — its config shape, its internal state
  tests/         core tests (no DOM) · component tests (DOM)
```

**Purity rule:** a lens never imports runtime values from embody or from the
orchestrator — the embodiment arrives via props, and embody is a type-only
import. Among the package's regions, language levels and evaluators are the only
sanctioned runtime imports, and both stay lens-internal; shared leaf libraries
and external dependencies are ordinary imports. A generic-form lens adds one:
its language module's guard, read from the module object that module's directory
exports — a language-bound consumer opens the opaque facts only through it.

## Totality — the gate is the refusal

A lens's applicability is its whole refusal channel: a lens that cannot serve
the current facts is simply never offered. Once mounted, main may assume its
gate held — mounting a lens whose applicability did not hold is a consumer bug,
not a case main defends against. For the component kind, refusal-as-data is
realized at the gate, before any component exists.

## What a phase declaration means

A declared phase is the pedagogical target — which lifecycle phase the lens
teaches understanding of — not which facts the lens reads: a source-phase
exercise may well consume the syntax tree. Declaring a phase also subjects the
lens to that phase's accessibility: an evaluation-phase lens is simply absent
while its phase is barred. A multi-phase lens declares an array; the
error-interpreting lens declares both parse phases. Absent means panel-excluded:
the lens mounts only by explicit request.

Neither main nor applicability receives a phase discriminator: a multi-phase
lens attaches to every declared accessible phase uniformly and derives what to
show from what it receives alone. Whether any lens needs a column-aware seam is
a question owned by the orchestrator's mounting contract and that lens's own
design — not by the kind contract here.

## Rules every lens obeys

- **Read-only views.** A lens never mutates the embodiment or its configuration
  — both arrive frozen, and in the generic form the snippet too. A lens's
  working state (an answer in progress) is local and disposable: nothing
  persists across mount cycles.
- **Gates are cheap and pure.** Applicability is synchronous and budgeted to the
  Facts it reads — no derived-model construction inside a gate. Heavy derivation
  belongs in the lens core, at render, from the facts and the configuration.

  **One exception stands, it is narrow, and it is to the budget alone:** a gate
  may **exceed its Facts budget and walk the whole program** where **admission
  to a language level is itself a whole-program property**, so that no cheaper
  predicate answers the same question. ⚠ **The ban on derived-model construction
  is untouched and absolute** — the excepted case consults a level and keeps
  nothing, and no lens may cite this exception to build a model in a gate.

  Two conditions bound it, and both are conditions rather than reassurances. The
  first is the whole-program-property test above — a gate wanting a walk for its
  own convenience is the case this rule still refuses. The second is that the
  lens **declares a phase**, so embody asks its gate exactly once per settled
  program; a panel-excluded lens's applicability runs at mount and again on the
  reachability judgment, which is computed per render while the lens is open, so
  nothing bounds how often and the exception does not reach it. `quiz` takes
  this exception; see
  [quiz/README.md § The gate, and why it costs what it costs](../../languages/js/lenses/quiz/README.md#the-gate-and-why-it-costs-what-it-costs).

- **Consultation is private.** A lens may import a language level's validator,
  documentation, or model builders; evaluation-phase lenses import and drive
  evaluators behind refusal-as-data. Both stay internal — no contract field
  names a level or an evaluator.
- **The module surface is synchronous.** Async setup lives inside the component;
  teardown is unmounting — no dispose anywhere. An unmount cancels whatever the
  lens was driving.
- **Configuration stays flat.** Primitives and primitive arrays only —
  deterministic hashes, no schema drift, no functions smuggled through config.

## The roster

Lenses such as annotate, blanks, parsons, writeme, quiz, and socratize serve the
`source` phase; spellme and scanme serve the `tokens` phase — spellme putting
the learner where the scanner stands, scanme walking them through what the
scanner did; the error-interpreting lens speaks the parser's voice across both
parse phases; the run lens staffs the `evaluation` phase, driving the
evaluators. Each lens documents itself in its own directory.

**The parse phases are not only an error channel.** The package's phase table
glosses `tokens` by what goes wrong there, which was true while the
error-interpreting lens was the only candidate. spellme is the first lens of
those phases that is not about an error, and the family it opens — the
goal-symbol question, the scanner's stopping point, one-character sabotage — is
not either.

**Two `source`-phase lenses ask about the same program, and the line between
them is who judges the answer.**
[`quiz/`](../../languages/js/lenses/quiz/README.md) asks what kind of element
something is and grades the answer against a key;
[`socratize/`](../../languages/js/lenses/socratize/README.md) asks why the code
is written the way it is, and has no key at all — the answer is reflection, a
human judges it, and escalating reveals another question rather than a solution.
A learner moving between them is meant to.

**The family's two members ask and show the same sequence.**
[`spellme/`](../../languages/js/lenses/spellme/README.md) asks the learner to
claim each input element before the machine confirms it;
[`scanme/`](../../languages/js/lenses/scanme/README.md) asks nothing and draws
what became of each one, in place, as the learner steps forward and back. Both
explain a tokenization that stopped early, and the boundary between them is the
**trigger** — scanme on passive arrival, spellme only if and after a learner
mispredicts.

## Glossary — region terms

The package glossary owns the shared meanings; these entries add the mechanics
this region owns.

- **lens core** — the pure functions behind a lens's component, taking the facts
  and the configuration and narrowing what they read; the component is a thin
  wrapper around them.
- **LensConfig** — the flat, serializable configuration record a lens receives:
  primitives and primitive arrays only.
- **JavaScript form / generic form** — the kind's two forms: `Lens`, over the
  JavaScript embodiment, which the live orchestrator mounts; `GenericLens`, over
  the embodiment spine's embodiment — the generic one, a barring edge and opaque
  facts, which each language extends with its own facts — mounted by its host
  until an orchestrator mounts both.
- **host** — the page or component that mounts the study for a snippet. Until an
  orchestrator mounts the generic form, the host stands in for it for a
  generic-form lens: it settles the snippet, asks the modules, builds the
  embodiment, runs the lens's gate and hands the lens the pair.
- **resolved config** — what a mounted lens actually gets: the cascade's merged
  overrides passed through the lens's own factory, or through the shared merge
  when it declares none. One word, two roles: the envelope's `config` is the
  factory; the props' `config` is that factory's resolved output.
- **Recommendation** — a lens's proposal of a next study step: the lens (usually
  a self-reference), configuration overrides the proposal opens with (they enter
  the target's cascade — the learner's tweaks stay the final layer), a relevance
  normalized to the 0–1 range (higher ranks first — the shared scale that makes
  cross-lens ranking meaningful), and a label (the proposal's own display copy).
  Proposed here, ranked and rendered by the orchestrator.

## Navigation

- Package root: [`../../README.md`](../../README.md) — the domain model and the
  package glossary.
- [`DOCS.md`](./DOCS.md) — this region's architectural sketch.
- [`types.ts`](./types.ts) — the lens-kind contract: `Lens`, `LensProperties`,
  `LensConfig`, `Recommendation`, and the generic form's `GenericLens` and
  `GenericLensProperties`.
- `tests/type-contracts.test.ts` — the generic form's type-level claims,
  live-green.
- Each lens's own directory documents that lens.
