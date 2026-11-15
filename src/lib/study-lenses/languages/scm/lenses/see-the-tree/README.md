<!-- cspell:ignore sexp sexps skimmed -->

# see-the-tree

**Read the program as the shape it is.** Point at any part of the tree and the
exact text it came from lights up; point at the text and its part of the tree
lights up. Click a part to make it the whole picture, and climb back out by the
trail. This is the first lens seated in the shared Scheme drawings, and it asks
nothing and grades nothing: the program is the exercise.

**Written for:** a learner who reads the brackets as punctuation — the drawings'
first persona,
[`../components/drawings/ux/personas.md`](../components/drawings/ux/personas.md)
§ The learner who cannot yet see structure — and its second, § The learner who
reads Scheme and has never seen a pair, who uses the shape toggle on the same
program.

It has the two layers the lens contract's anatomy names: **the pure core** — six
plain TypeScript functions that read the settings and the skim, follow the
learner's pointing, mark the failures and say what is pointed at — and **the
thin component**, `index.tsx`, the lens object of the contract's generic form,
which holds the pointing and hands the shell what a lens hands it.

## Where this sits

A member of [`languages/scm/lenses/`](../README.md), beside
[`slot-fill/`](../slot-fill/README.md). It consumes:

- the drawings' shell and `tree`,
  [`../components/drawings/`](../components/drawings/README.md) — the shell's
  `Exercise` renders every region, the stage with its trail, the drawing and the
  source pane; `tree` is the one drawing built so far;
- the skimmer's types,
  [`../../lib/skimming/types.ts`](../../lib/skimming/types.ts), and the shape
  helpers, [`../../lib/shapes/`](../../lib/shapes/README.md) — the walk and the
  lookup by path, for which part covers a failure and what a part is (the source
  index that says which part owns each character is the shell's pane's);
- the lens contract's generic form,
  [`../../../../contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts),
  and the embodiment spine's types, type-only;
- the Scheme embodiment module,
  [`../../embodiments/scm/`](../../embodiments/scm/README.md) — its guard, read
  from the module object, the one way the lens opens the facts;
- React, in `index.tsx` only.

No orchestrator mounts it: the live one mounts the contract's JavaScript form
only [read: `../../../../contracts/lenses/README.md` § Two forms — "The live
orchestrator mounts this form, and only this form"]. Its host is a demo page,
`src/pages/see-the-tree-preview.tsx`, written with the component, as slot-fill's
is.

## Ubiquitous language

Inherited unchanged from the drawings' glossary
([`../components/drawings/README.md`](../components/drawings/README.md) §
Ubiquitous language): _drawing · shell · stage · feedback · mark · knob · legend
· trail · announce · needs · source pane · segment_; through it, the shape
helpers' _shape · path · skeleton · focus_, and skimming's _tree · leaf · span ·
failure_.

| term             | means                                                                                                                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **part**         | one sexp of the tree — a form or a leaf — the learner's word, used in this lens's copy and docs; its code says _node_ (`describeNode`, the lit node), as the drawings' prose does                                                      |
| **pointing**     | what the learner's pointer has said so far: the part hovered, the part selected, and the focus — every path in the elements grammar, whichever of the picture or the text it came from                                                 |
| **lit node**     | the part the text and the status line light for: the hovered one, else the selected one                                                                                                                                                |
| **going in**     | a click on a part: it becomes the selection and the focus, so the picture is that part alone. A click on the selected part again comes back out to the whole program                                                                   |
| **climbing out** | a click on a trail step: the focus and the selection move to that step; the trail's root crumb sets both to none                                                                                                                       |
| **shape only**   | the knob that draws the picture in `skeleton` mode — every leaf the same mark, nothing coloured — so the learner reads structure, not names. The source pane steps aside while it is on: a skeleton beside its own text is no skeleton |
| **failure mark** | a `wrong` mark on the innermost part covering a place the reader failed, so a broken program shows where it broke in the picture as well as the text                                                                                   |
| **status line**  | the one line saying what the lit node is: a form of so many parts headed by what, or a leaf, and where in the text it starts. Never a raw path or an offset, and never a lexeme while shape only is on                                 |
| **settings**     | the values the lens reads from its configuration once, at mount — whether shape only starts on, and which shape the picture starts in — each falling back to its default where the configuration gives no usable value                 |

⚠ **Homonyms, resolved here.** _Selected_ is the drawings' pointer channel; a
_selection_ here is never a text selection in the page. _Shape only_ is the
learner's name for `skeleton` mode and never a shape (elements or cons) — nor
the drawings' _shape-only_ skeleton (`draws.skeletonIsShapeOnly`,
`needs.shapeOnlySkeleton`), a skeleton read from the tree alone: this lens turns
`skeleton` mode on and needs no such skeleton, so it declares
`shapeOnlySkeleton` false. Its code says `skeleton` for the knob's state, never
`shapeOnly`.

## What crosses the boundary

In: the snippet and its embodiment — the generic form's pair — and the
configuration. Out: what a lens hands the shell (`ExerciseProperties`): its id,
the task, the status line, the help, the lens's feedback, one knob, the drawing
list and the one chosen, the needs, the origin, the shape, the mode, two fixed
values no knob moves — abbreviations drawn as written (`expandAbbreviations`
false) and forms weighed by the sexps they hold (`weightMetric` `'sexps'`) — and
the pointing with the failure marks as the handed paths. The shell answers with
hovers, selections, focus moves, a knob, a drawing and a shape, each already in
the elements grammar; the core turns them into the next pointing and settings.

The exact rules live in each function's JSDoc, written with its tests in its
slice:

- [`read-settings.ts`](./read-settings.ts) — the settings and their defaults;
- [`read-skim.ts`](./read-skim.ts) — the skim, through the Scheme module's
  guard;
- [`update-pointing.ts`](./update-pointing.ts) — going in, climbing out, a
  hover;
- [`mark-failures.ts`](./mark-failures.ts) — which part each failure marks;
- [`describe-node.ts`](./describe-node.ts) — every word the status line says;
- [`describe-failures.ts`](./describe-failures.ts) — the feedback message for a
  program the reader could not read whole;
- [`index.tsx`](./index.tsx) — the lens object, its gate and its component.

The types are in [`types/`](./types/), one per file.

**What it declares to the shell:** both shapes; the source shown — the source
pane is this lens's whole point; no need for a skeleton read from the tree
alone, since nothing is hidden to give away; and the `mark` channel alone, for
the failure marks. So every drawing the drawings module offers that draws marks
can be picked, and where the chosen drawing is drawn on the source, the shell
seats no pane — that drawing is the text; nor does it in shape only.

## Owns vs. excludes

**Owns** — the pointing and its two rules, going in and climbing out; which part
a failure marks; the status line's words and the failure message's; the task and
the help; the settings and their defaults.

**Excludes:**

- **The picture, the source pane, the trail, the picker, the crossing between
  shapes and every announcement** — the shell's and the drawing's. The lens
  never lights text itself, never re-keys a path, never names a trail step.
- **Grading, hints, progress.** Nothing is asked, so nothing is right or wrong;
  the failure mark is the reader's verdict, not the lens's.
- **The reveal channel.** Nothing here is hidden, and focus is not reveal; the
  channel stays open in the drawings' contract for its first real consumer.
- **Registration** on an orchestrator's roster.

## What the prototype had that this does not

The lens ports `tree-render--proto-1`
([`bench/protos/tree-render--proto-1/`](../../../../../../../.planning-handoffs/scheme-lens-migration/bench/protos/tree-render--proto-1/index.tsx),
read-only quarry). Dropped, each on purpose:

- **The hoverable failure rows** in the feedback's detail — hover one and its
  part lit. The shell's feedback detail is text, not markup; the failure mark
  and the source pane's underline show where each failure is instead.
- **"No element node stands here"** in the status line, on a hover over a cons
  pair no element answers. The shell drops a hover that cannot cross, silently,
  so the lens never hears of it; a click on one is announced by the shell.
- **The text beside the skeleton.** The prototype kept its source panel beside
  the picture in shape only, so a learner could match the marks to the text they
  typed. The shell seats no source pane in `skeleton` mode — its skeleton rule
  binds the pane as it binds a drawing — so shape only here is the picture
  alone. Nothing here is hidden to give away; whether the pane may stay for a
  lens that needs no shape-only skeleton is the drawings' to rule on. The human
  kept that rule at the Phase-0 gate (2026-11-14).
- **The lit node's own text in the status line** — its first 48 characters,
  control whitespace as glyphs. The source pane lights that text instead, and in
  shape only it would name what the picture hides.
- **The idle status's mode word** — _shape only_ or _lexemes showing_. The knob
  shows its own state in the controls.
- **The raw path and the character offsets** in the status line — an address,
  not navigation (the drawings' shell wireframes, § The path trail).
- **The difficulty-driven skeleton default.** Shape only is a knob, and its
  starting value a setting.
- **Its own source panel and its own trail.** Both are the shell's now.

## Stated limits

- **Pointer only, in the text.** The source pane is reached by pointer; the
  keyboard's way to a part is the drawing and the trail.
- **A failure mark outside the focus is not drawn.** `tree` draws the focused
  part alone, so a mark on a part outside it is neither shown nor announced — a
  stated limit of the drawings' stage too
  (`../components/drawings/shell/stage-drawing.ts`, the human's ruling,
  2026-11-14).
- **One feedback slot, latest wins.** A shape change's announcement can take the
  slot from the failure message; the underline in the text still shows each
  failure, except in shape only, where no text is beside the picture.
- **`tree` is the one drawing built.** The picker lists the others as they land;
  the lens imports each drawing's entry by hand.

## The user twin

`twin-doc: user` — [`ux/user-journeys.md`](./ux/user-journeys.md). Its menu
holds **user journeys** only: what this lens risks is pacing — the order a
learner points, goes in, climbs out and toggles the shape, and what each wrong
turn earns. Wireframes are not owed: the arrangement is the shell's, drawn in
[`../components/drawings/shell/ux/wireframes.md`](../components/drawings/shell/ux/wireframes.md)
§ The source pane. Personas are the drawings' own, named above. Stories are not
owed: no capability's done-ness is arguable once the journeys are written.

## What lives here

```text
see-the-tree/
  README.md               ← you are here — the contract and the vocabulary
  DOCS.md                   the architectural sketch and the data flow
  ux/user-journeys.md       the user twin
  types/                    one type per file
  read-settings.ts          the settings, and the configuration's defaults
  read-skim.ts              the skim, through the Scheme module's guard
  update-pointing.ts        going in, climbing out, a hover
  mark-failures.ts          a wrong mark on each failure's part
  describe-node.ts          the status line
  describe-failures.ts      the failure message
  index.tsx                 the lens object and its component
  tests/                    one file per kind of test, per function, added
                            with each function's rules
```

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme lenses.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch.
- [`./ux/user-journeys.md`](./ux/user-journeys.md) — the user twin.
- [`../components/drawings/README.md`](../components/drawings/README.md) — the
  drawings and their shell, the contract this lens is written against.
