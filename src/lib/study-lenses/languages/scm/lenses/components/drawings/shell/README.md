# shell

**One anatomy for every Scheme lens.** Fixed regions in a fixed order, so a
learner's eye lands in the same place in every lens, and a lens passes
**content, never chrome**.

## The anatomy

| region       | rule                                                                                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **task**     | one imperative sentence. **Always visible.** What to DO, not what this is                                                                                                        |
| **status**   | one line of state — progress, streak, what is left                                                                                                                               |
| **stage**    | the drawing, which the shell renders, headed by the trail under a focus, with the source pane beside it where it is seated. Everything else is subordinate to it                 |
| **feedback** | transient, one at a time, always the same place: the lens's message and the shell's announcements share it, and the latest wins. Detail goes in its own disclosure, never dumped |
| **controls** | the picker and the lens's knobs. **Collapsed**                                                                                                                                   |
| **help**     | how to read this, why it is asked. **Collapsed**                                                                                                                                 |

**Collapsed-by-default is the whole point.** One prototype shipped seven
simultaneous surfaces and its own author wrote that it _"may just read as
busy"_; another shipped 886 lines of surface and had to tell the reader to move
a slider to 100 before it looked like anything. **Neither is a content problem.
Both are disclosure problems.**

## What is here

One concept per file, one default export each.

| file                         | is                                                                                                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `types/`                     | `Knob` · `KnobValue` · `Feedback` · `LensNeeds` · `DrawingOffer` · `HandedPaths` · `StageInput` · `CrossingRoute` · `Announcement` · `ShapeChange` · `StagedDrawing` · `PathStep` · `ExerciseProperties` · `LitSegment`, one file each |
| `name-path-steps.ts`         | what each step of a path **is** — the core of the trail                                                                                                                                                                                |
| `offer-drawings.ts`          | which drawings the picker offers for a shape and a lens's needs — the core of the picker                                                                                                                                               |
| `cross-by-route.ts`          | one path crossed between the elements grammar and the shape on screen, by span or by structure                                                                                                                                         |
| `cross-shape.ts`             | every path a lens handed down, re-keyed into the shape on screen, with an announcement for each one that declines, a hover aside                                                                                                       |
| `list-unseen-annotations.ts` | an announcement for each annotation of a channel the drawing on screen does not draw                                                                                                                                                   |
| `channel-of.ts`              | the annotation channel an annotation is drawn on — read by the listing and by the announcement's sentence                                                                                                                              |
| `stage-drawing.ts`           | the core of the stage: the lens's state and both shapes' source facts in, the drawing's properties and what to announce out                                                                                                            |
| `announce.ts`                | the announcements as one feedback message, naming the drawing and the shape                                                                                                                                                            |
| `exercise.tsx`               | the anatomy itself. Renders all six regions, the drawing on the stage among them — the source pane beside it where it is seated; a lens passes content                                                                                 |
| `path-trail.tsx`             | a path as something a person can read, **and click**                                                                                                                                                                                   |
| `light-source.ts`            | each segment of the source lit for the lens's hovered or selected node and its focus — the core of the source pane                                                                                                                     |
| `source-pane.tsx`            | the source as typed beside the drawing, lit, and pointable: a segment reports its owner in the elements grammar                                                                                                                        |
| `disclosure.tsx`             | the collapse the controls and help regions are built from                                                                                                                                                                              |
| `knobs.tsx`                  | renders a lens's declared knobs. The lens never draws a control itself                                                                                                                                                                 |
| `drawing-picker.tsx`         | the **two-level** picker: shape, then drawing                                                                                                                                                                                          |

⚠ **The bench exported its five components — the exercise, the path trail, the
disclosure, the knobs and the picker — as named exports from one file.** Named
exports are banned outside a package entry point here, and there are no barrels,
so each is its own file with its own default export and every consumer imports
the concrete file.

## ⚠ Two thirds of this is not about Scheme, and is provisionally homed here

`disclosure.tsx` and `knobs.tsx` contain **nothing Scheme-specific and nothing
drawing-specific**, and neither does the order of `exercise.tsx`'s regions. Task
/ status / feedback / controls / help is generic exercise chrome, and `types/`
publishes an **exercise** vocabulary — `Knob`, `KnobValue`, `Feedback` — inside
a module whose README says _"nothing here is a lens"_. The picker, the trail,
the source pane and the stage are Scheme-specific: `exercise.tsx` renders the
stage — the drawing, the trail, the crossing back — so it is the one file that
splits when the generic part moves.

This matters beyond tidiness. Shared React sits on this shelf because 6,680
lines of shared React **drawings** serve nine Scheme lenses
([`../README.md`](../README.md) § Where this sits) — and the generic third is
not drawings, and does not serve nine **Scheme** lenses specifically. It would
serve every lens in the repo, and it is now parked behind a Scheme-specific name
on a Scheme-only shelf. The first non-Scheme lens wanting a collapsible control
strip must either import from this `lenses/components/drawings/` — absurd — or
write the 22nd idiom, which is the exact thing this wave existed to stop.

**It is homed here anyway, and deliberately:** moving it costs a human decision
this increment has not asked for, and a shell nobody can use yet is worse than
one in an imperfect place. **The condition under which it moves** is the first
non-Scheme lens that wants it — at which point `disclosure.tsx`, `knobs.tsx`,
the region layout out of `exercise.tsx` and their part of `types/` go up to the
package's own `components/` shelf — the home for React that more than one
language's lenses, or the orchestrator, share (the package README's glossary,
_shelf_) — and what stays here is the picker, the trail, the source pane and the
stage.

Recorded rather than left implicit, because a boundary that is wrong silently is
how it becomes permanent.

## The path trail says what each step _is_

`$.0.2.1` is not navigation, it is an address. Measured before the trail
existed: **7 of 11** exercises dealt in paths and **not one showed them the same
way** — some raw, some as prose, most not at all.

So the trail names what each step **is**, not just which index: a head position
is called the **head**, because in Scheme position is meaning and element 0 of a
form is the operator. That distinction is the single most useful thing a trail
can carry.

⚠ **It tolerates an absent path as well as an empty one.** A peer crashed three
prototypes on a path that was simply not there; a shared component may not be
picky about which kind of nothing it was handed.

## Knobs replace the single difficulty number

Six prototypes independently reported that one number cannot order their space —
one needed blanked-count and source-hidden as separate axes, another edit-count
and parting-depth, a third had a slider that was a dead four-band step. So a
lens declares **named** knobs and the shell draws them, which is also the shape
a lens's own config wants: a flat record of named, serializable values.

**Every range knob carries a `describe`.** The number was never the problem; the
unexplained number was.

## The picker is two levels, and the top one is the shape

**Cons is not a drawing. It is a second answer to the same source.** Shipping
box-and-pointer as one entry in a flat list hid that, and hid the comparison
that matters: `(1 2 3)` as a flat three-child node beside the same source as a
right-leaning chain of pairs, **in the same drawing style**. That is the
substance of SICP chapter 2 and no single drawing can show it.

So the picker offers **shape** first, then the drawings that can draw it. It
owns the filters, and a lens must not build its own: the lens declares its
**needs** — the shapes it offers, whether it shows the source, whether it needs
a skeleton read from the tree alone, and the annotation channels it uses — and
the picker does the rest:

- a drawing that does not declare the chosen shape is **disabled**;
- when a lens hides the source, or the tree has none, drawings **drawn on the
  source** are **not offered at all**;
- a drawing whose skeleton is not shape-only is not offered to a lens that needs
  one — `icicle`, to a shape-matching lens;
- a drawing that lacks a channel the lens uses is not offered — `arcs` and
  `skyline`, to a lens that draws ghosts.

## What the shell owns at a shape change

**The hard part, so nine lenses do not each do it.** A lens hands the shell its
tree's origin — a source and its skim, or a synthetic tree — and the shell
gathers the source facts for both shapes itself. A lens keeps every path it
holds in the elements grammar it wrote and never re-keys one itself. When the
cons shape is on screen the shell substitutes the tree — a pair becomes a
two-element branch, the empty list a leaf — and **re-keys every path the lens
handed down**: hover, selection, focus, marks and blanks, by span **and** node
class together, on every render. Switching back to elements therefore restores
every mark by construction. Where the cons side has no spans — a synthetic tree,
or skeleton mode, where the pairs are derived from the tree — paths cross by
structure instead. A path the drawing reports — a hover, a click — is crossed
back to the elements grammar before the lens hears of it.

That translation is **honest, not total**. Measured: **111 paths translate
(98.2%), 2 declined, 0 wrong**, and the declines are dot leaves. A declined path
is **dropped, never guessed**, and the shell **announces** the loss — a target
that silently vanishes is the same failure as one silently moved. The one
exception is a hover: transient, dropped silently, never announced. A click with
no element answer is announced as the selection that could not cross.

⚠ **Ghost slots do not cross into cons.** A ghost names a position between
siblings, and a pair has no such position, so under the cons shape every ghost
is dropped and announced, whatever its parent does
([`../README.md`](../README.md) § The target union). Under the elements shape it
needs no crossing at all.

## The source pane — the text beside the picture

**A lens that shows the source gets the link between the text and the picture
from the shell, not from a panel of its own.** The prototype that joined the two
— hover a node and its exact characters light, hover the characters and the
innermost node lights — did it with a source panel the lens drew itself, one
more of the idioms the shell exists to stop: every lens that shows the source
would write its own. So the stage seats the source beside the drawing, and the
link rides on the channels every drawing already honours: the lens's hovered,
selected and focus.

It needs **no crossing**. The pane reads the elements source facts and the paths
the lens handed down, both already in the elements grammar, and a segment the
learner points at reports its innermost owner — or nothing, for the whitespace
and comments between top-level forms — straight to the lens. The drawing on
screen hears of it the way it hears of any hover: the shell crosses it down.
Under the cons shape the text still lights for any node the two shapes share; a
hover that does not cross reaches the drawing as nothing, silently; a selection
that does not cross is announced, as any is.

**Where it is seated, and where it is not:** only where the lens shows the
source (`needs.sourceShown`), the tree has one, the mode is `full`, the chosen
drawing is not drawn on the source (`draws.needsSource`), and the lens neither
declares the `'blank'` channel nor hands down a blank. Not beside a drawing
drawn on the source — the text would be on the stage twice, and the stage holds
one picture. And not for a lens that uses or hands down blanks: the pane draws
no annotation, so a blank's hidden lexeme would be on the page beside its
placeholder. And not in `skeleton` mode: the skeleton rule binds the pane as it
binds a drawing — a skeleton beside its own source is no skeleton.

Every segment is text, never markup. The pane is reached by pointer; the
keyboard's way to a node is the drawing and the trail — a stated limit.

## The shell renders the drawing's legend

_How to read this picture_ follows the picture into the help disclosure, instead
of being re-explained by nine lenses. Switch the drawing and the explanation
switches with it.

## Navigation

[`../README.md`](../README.md) · [`DOCS.md`](./DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md) · the contract in
[`../types/`](../types/drawing.ts)
