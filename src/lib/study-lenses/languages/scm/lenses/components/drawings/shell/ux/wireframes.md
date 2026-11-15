<!-- cspell:ignore wireframes colour icicle skyline scrub -->

# wireframes — shell

The **inside** of the six components. The anatomy as a whole — which region sits
where, and which are shut — is
[`../../ux/wireframes.md`](../../ux/wireframes.md); this is what each component
renders once you are looking at it.

## The path trail

```text
   whole source  ›  form 1  ›  head  ›  element 2
   └──────────┘     └────┘     └──┘     └───────┘
    all clickable, including the root
```

**Every crumb says what the step IS, not which index it was.** `head`, not `0` —
because in Scheme position is meaning and element 0 of a form is the operator.
**That distinction is the single most useful thing a trail can carry.**

Measured before this existed: **7 of 11** exercises dealt in paths and **not one
showed them the same way** — some raw `$.0.2.1`, some as prose, most not at all.
`$.0.2.1` is an **address**, not navigation.

**The root crumb is a control too.** It is how a learner leaves a focus, which
is what makes offering focus permissible at all.

⚠ **It tolerates an absent path as well as an empty one.** A peer crashed three
prototypes reading `.split` off a path that was simply not there. **A path that
is absent is as ordinary as one that is explicitly empty, and a shared component
may not be picky about which kind of nothing it was handed.**

## The disclosure

```text
   ▸ controls                        shut — a triangle and a word
   ────────────────────────────

   ▾ controls                        open
   ────────────────────────────
     …content…
```

One affordance, used by both the controls and the help regions, so the two
strips at the bottom of every lens behave identically.

**The label is a noun phrase, not a verb.** _controls_, _how to read this_ — not
_show controls_. The triangle carries the action; a verb in the label would say
it twice.

## The knob row

```text
   blanks     [ − ]━━━━━●━━━━━━━[ + ]   40%
              two of five leaves hidden          ← describe, always

   show source          [ ✓ ]
              the text is visible beside the picture

   weight     ( nodes )  [ leaves ]  ( characters )
              size is how many leaves a form contains
```

**Three kinds and no more: a range, a toggle, a choice.** A lens declares them;
**the lens never draws a control itself.**

**Every range knob carries a `describe`, and the description sits under the
control, not beside it.** The number was never the problem; the unexplained
number was. Six prototypes independently proved one `difficulty` number could
not order their space — one needed blanked-count and source-hidden as separate
axes, another edit-count and parting-depth, a third had a slider that was a dead
four-band step.

⚠ **`describe` is required on a range and optional on the other two**, because a
toggle's label and a choice's option text already say what they mean, and a
number does not.

## The drawing picker — two levels, three states per entry

```text
   shape      [ elements ]  ( cons )

   drawing    ( tree ) ( icicle ) ( boxes ) [ pairs ]
              ( arcs ) ( skyline ) ( rainbow ) ( scrub )
```

| state                  | drawn as         | means                                                                                                                                  |
| ---------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **selected**           | `[ … ]`, pressed | on the stage now                                                                                                                       |
| **available**          | `( … )`          | press to switch                                                                                                                        |
| **disabled**           | greyed, in place | **this drawing has no reading of the chosen shape**                                                                                    |
| **absent**             | not rendered     | **this exercise cannot use it at all**                                                                                                 |
| **selected, disabled** | `[ … ]`, greyed  | **chosen, but it cannot draw this shape**: the stage says so in place of a picture, until another drawing or the other shape is picked |

**Disabled and absent must not be conflated**, and the distinction is the reason
a disabled entry stays in place rather than disappearing:

- Under **cons**, `arcs` · `skyline` · `rainbow` · `scrub` grey out — they
  declare elements only. The row does not reflow, so the absence reads as _this
  picture has no cons reading_ rather than _that picture is gone_.
- When a lens **hides the source**, those same four **leave the row entirely**,
  with a sentence saying why.
- When a lens needs a skeleton from the tree alone, `icicle` leaves the row;
  when it uses ghosts, `arcs` and `skyline` do. Each is read from the lens's
  declared needs against the drawing's capabilities.

Conflating them would teach a learner that the shape toggle removed a picture it
did not remove.

⚠ **The lens never filters this list itself.** A hardcoded roster is how a
prototype shipped a blank stage. It declares its needs, and the picker reads
them.

## The source pane

```text
   ┌─ the drawing ───────────────┐  ┌─ the source ─────────────────┐
   │        ╭──────────╮         │  │ (define (square x)           │
   │        │ define ③ │         │  │   (* x x))                   │
   │        ╰─┬──┬───┬─╯         │  │   ░░░░░░░                    │
   │      ┏━━━┛  │   └──┐        │  │    ↑ lit: every character    │
   │   ╭──┸───╮ ╭┴───╮ ╭┴▓▓▓▓╮   │  │      inside the hovered      │
   │   │define│ │sq ②│ │▓* ③▓│ ← │  │      node's span, its own    │
   │   ╰──────╯ ╰────╯ ╰▓▓▓▓▓╯   │  │      segments ruled beneath     │
   └─────────────────────────────┘  └──────────────────────────────┘
        hover a node: its text lights   hover the text: its node lights
```

**The text and the picture are one program, and pointing at either lights the
other.** A segment lights when it lies inside the lit node's span — containment,
not path prefix, so the whitespace and comments inside a form light with it and
the highlight is not speckled — and the node's own segments are marked as its
own. Under a focus the text outside the focused span goes quiet; nothing is
removed. Where the reader failed, the text carries a wavy underline, a different
mark from the rule beneath.

**Text no node owns — whitespace and comments between top-level forms — reports
nothing** when pointed at, so the picture lets go rather than lighting a guess.

**It is not there beside a drawing made on the source**, which is already the
text, nor for a tree nobody typed, nor in skeleton mode, nor for a lens that
hides the source or uses blanks — a skeleton beside its own text is no skeleton,
and a placeholder beside its own answer is no placeholder.

## The exercise frame

```text
   ┌──────────────────────────────────┐
   │  task            ALWAYS VISIBLE  │
   │  status                          │
   │  ┌────────────────────────────┐  │
   │  │  trail, under a focus      │  │  ← the only region that grows,
   │  │  the drawing │ the source  │  │    and the only one with no
   │  └────────────────────────────┘  │    border of its own
   │  feedback        one at a time   │
   │  ▸ controls      shut            │
   │  ▸ how to read   shut            │
   └──────────────────────────────────┘
```

**A region with no content still keeps its place.** The point of a fixed anatomy
is that the eye does not re-learn where to look between lenses, and a region
that appears and disappears defeats that more than an empty one does.

**The shell fills the stage itself.** The trail heads it under a focus, the
chosen drawing fills it, and the source pane sits beside the drawing where it is
seated; a lens passes none of them, so no lens can seat a picture in a frame of
its own.

**Feedback is one at a time and never stacked.** The lens's message and the
shell's announcements share it, and the latest wins. Detail goes into its own
disclosure rather than being dumped — one exercise produced cards with up to
fourteen simultaneous findings and its author called that _"honest and
useless"_.

**The drawing's legend renders at the top of the help disclosure**, above the
lens's own help, because a learner who cannot read the picture cannot act on the
reason they were asked.

## What this component set does not render

**Anything a lens owns:** its question, its grading, its distractors, its
scoring. The shell is a frame and a set of controls, and it has no opinion about
pedagogy.

**Its own state, beyond two things.** Every control is driven by a prop and
reports through a callback; the shell holds only the open/shut of its two
disclosures and which message has the one feedback slot, since the latest of the
lens's and its own wins.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md) ·
[`../../ux/user-journeys.md`](../../ux/user-journeys.md)
