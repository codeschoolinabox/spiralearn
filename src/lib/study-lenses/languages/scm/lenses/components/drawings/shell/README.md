# shell

**One anatomy for every Scheme lens.** Fixed regions in a fixed order, so a
learner's eye lands in the same place in every lens, and a lens passes
**content, never chrome**.

## The anatomy

| region       | rule                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------ |
| **task**     | one imperative sentence. **Always visible.** What to DO, not what this is                        |
| **status**   | one line of state — progress, streak, what is left                                               |
| **stage**    | the drawing. Everything else is subordinate to it                                                |
| **feedback** | transient, one at a time, always the same place. Detail goes in its own disclosure, never dumped |
| **controls** | the lens's knobs. **Collapsed**                                                                  |
| **help**     | how to read this, why it is asked. **Collapsed**                                                 |

**Collapsed-by-default is the whole point.** One prototype shipped seven
simultaneous surfaces and its own author wrote that it _"may just read as
busy"_; another shipped 886 lines of surface and had to tell the reader to move
a slider to 100 before it looked like anything. **Neither is a content problem.
Both are disclosure problems.**

## What is here

One concept per file, one default export each.

| file                 | is                                                                     |
| -------------------- | ---------------------------------------------------------------------- |
| `types.ts`           | `Knob` · `KnobValue` · `Feedback` · `ExerciseProperties`               |
| `exercise.tsx`       | the anatomy itself. Renders all six regions; a lens passes content     |
| `path-trail.tsx`     | a path as something a person can read, **and click**                   |
| `disclosure.tsx`     | the collapse the controls and help regions are built from              |
| `knobs.tsx`          | renders a lens's declared knobs. The lens never draws a control itself |
| `drawing-picker.tsx` | the **two-level** picker: shape, then drawing                          |

⚠ **The bench exported these five as named exports from one file.** Named
exports are banned outside a package entry point here, and there are no barrels,
so each is its own file with its own default export and every consumer imports
the concrete file.

## ⚠ Two thirds of this is not about Scheme, and is provisionally homed here

`exercise.tsx`, `disclosure.tsx` and `knobs.tsx` contain **nothing
Scheme-specific and nothing drawing-specific**. Task / status / feedback /
controls / help is generic exercise chrome, and `types.ts` publishes an
**exercise** vocabulary — `Knob`, `Feedback`, `ExerciseProperties` — inside a
module whose README says _"nothing here is a lens"_. Only `drawing-picker.tsx`
and `path-trail.tsx` are Scheme-specific.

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
non-Scheme lens that wants it — at which point these three files and their half
of `types.ts` go up to the package's own `components/` shelf — the home for
React that more than one language's lenses, or the orchestrator, share (the
package README's glossary, _shelf_) — and what stays here is the picker and the
trail.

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
owns two filters, and a lens must not build its own:

- a drawing that does not declare the chosen shape is **disabled**;
- when a lens hides the source, drawings **drawn on the source** are **not
  offered at all**.

## What the shell owns at a shape change

**The hard part, so nine lenses do not each do it.** When the shape changes it
substitutes the tree — a pair becomes a two-element branch, the empty list a
leaf — and **re-keys every path the lens handed down**: hover, selection, focus,
marks and blanks, by span **and** kind together.

That translation is **honest, not total**. Measured: **111 paths translate
(98.2%), 2 declined, 0 wrong**, and the declines are dot leaves. A declined path
is **dropped, never guessed**, and the shell **announces** the loss — a target
that silently vanishes is the same failure as one silently moved.

⚠ **Ghost slots cross differently.** A ghost has no span, so the span-and-kind
route cannot carry it; its **parent** crosses structurally instead, with no span
needed. A ghost whose parent declines is dropped and announced like any other
mark.

## The shell renders the drawing's legend

_How to read this picture_ follows the picture into the help disclosure, instead
of being re-explained by nine lenses. Switch the drawing and the explanation
switches with it.

## Navigation

[`../README.md`](../README.md) · [`DOCS.md`](./DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md) · the contract in
[`../types.ts`](../types.ts)
