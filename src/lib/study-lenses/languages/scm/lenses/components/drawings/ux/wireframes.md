<!-- cspell:ignore wireframes colour icicle skyline scrub -->

# wireframes — scheme-drawings

The spatial half of the user twin. The [README](../README.md) says what each
region holds; this says **where it sits and why**, because the arrangement is
carrying the pedagogy here rather than merely presenting it.

**One claim the whole layout rests on:** the picture is the point, and
everything else is in the way of it. Measured before the shell existed — **7,416
lines of chrome against 4,617 lines of picture**, and **3 of 11** exercises had
any collapse at all. The anatomy below is what spending that measurement looks
like: one region always visible, one region dominant, and everything else shut.

Every frame is drawn from the frozen bench at
[`bench/`](../../../../../../../../../.planning-handoffs/scheme-lens-migration/bench/README.md).

## Fresh mount

```text
┌──────────────────────────────────────────────────────────────┐
│  balance the parens                                          │  task
│                                                              │
│  Close every form that was opened.                           │
├──────────────────────────────────────────────────────────────┤
│  3 of 14 · no misses yet                                     │  status
├──────────────────────────────────────────────────────────────┤
│                                                              │
│      ╭─────╮                                                 │
│      │  ●  │  ╭────╮                                         │  stage
│      ╰──┬──╯  │ ●● │                                         │
│         │     ╰────╯                                         │
│      the drawing — the source beside it only where the lens  │
│      shows the source (below)                                │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │  feedback,
│                                                              │  empty
├──────────────────────────────────────────────────────────────┤
│  ▸ controls                                                  │  collapsed
│  ▸ how to read this                                          │  collapsed
└──────────────────────────────────────────────────────────────┘
```

**Six regions, always this order, whether or not each has content.** The
feedback band is drawn empty on arrival: no message yet, and its place already
held. A lens that supplies no status still leaves the region in place; the point
of a fixed anatomy is that the eye does not re-learn where to look between
lenses, and a region that appears and disappears defeats that more than an empty
one does.

**The task is one imperative sentence and is always visible.** Not a title, not
a description of what the lens is — what to **do**. A lens that cannot say it in
one sentence has not decided what it is asking.

**The stage is dominant by arrangement, not by instruction.** It is the only
region with no border of its own and the only one that grows. Everything else is
a strip.

⚠ **Controls and help are shut on arrival, and this is the whole point of the
wave that produced the shell.** One prototype shipped seven simultaneous
surfaces and its own author wrote that it _"may just read as busy"_; another
shipped 886 lines of surface and had to tell the reader to move a slider to 100
before it looked like anything. **Neither is a content problem.** Opening them
by default would re-create both.

## Controls open — the two-level picker, then the knobs

```text
├──────────────────────────────────────────────────────────────┤
│  ▾ controls                                                  │
│                                                              │
│    shape      [ elements ]  ( cons )                         │  ← level 1
│                                                              │
│    drawing    ( tree ) ( icicle ) ( boxes ) [ pairs ]        │  ← level 2
│               ( arcs ) ( skyline ) ( rainbow ) ( scrub )     │
│                                                              │
│    blanks     [ − ]━━━━●━━━━━━━━[ + ]   40%                  │
│               two of five leaves hidden                      │  ← describe
│                                                              │
│    show source          [ ✓ ]                                │
└──────────────────────────────────────────────────────────────┘
```

**The picker's top level is the shape, and that placement is the argument.**
Cons is not a drawing; it is a second answer to the same source. Shipping
box-and-pointer as one entry in a flat list of twelve **hid** that, and hid the
comparison that matters. Putting shape above drawing makes the two axes
independent on screen, which is what lets the same drawing style appear on both
sides of the toggle.

**A drawing that cannot draw the chosen shape is disabled, not hidden.** It
stays in place, greyed, so the roster does not reflow under the learner's hand
and so the absence is legible as _this picture has no cons reading_ rather than
as _that picture is gone_.

**A drawing the lens cannot offer is not rendered at all.** When the source is
hidden the four source-drawn entries **leave the row** — see the frame below.
The distinction is deliberate: a disabled control says _not for this shape_, an
absent one says _not in this exercise_, and conflating them teaches a learner
that the shape toggle removed a picture it did not remove.

**Every range knob shows what its number means, under the control.** The number
was never the problem; the unexplained number was. A knob with no `describe` is
a slider a learner moves to see what happens, which is the prototype this
replaced.

## Help open — the drawing's own legend, first

```text
├──────────────────────────────────────────────────────────────┤
│  ▾ how to read this                                          │
│                                                              │
│    box and pointer                                           │  ← the drawing
│    Each cell is a pair. The left half is the car, the        │     supplies
│    right half the cdr.                                       │     these
│      ╭──┬──╮                                                 │
│      │ ●│ ╱│   a slash means the list ends here              │
│      ╰──┴──╯                                                 │
│      ╭──┬──╮                                                 │
│      │ ●│ ▓│→ 3   a tinted cell means an atom, not a list    │
│      ╰──┴──╯                                                 │
│                                                              │
│    ── why you are being asked ───────────────────────────    │
│    the lens's own help follows, never above                  │  ← the lens
└──────────────────────────────────────────────────────────────┘
```

**The legend belongs to the drawing and is rendered first.** Switch the drawing
and the explanation switches with it; add a drawing and every lens explains it
for free. Before this, a legend was whatever each exercise happened to write,
and most wrote none — box-and-pointer and the icicle both arrived with no way
in.

**The lens's own help sits below it, never above.** _How to read this picture_
has to come before _why you are being asked_, because a learner who cannot read
the picture cannot act on the reason.

## With a focus — the trail appears

```text
├──────────────────────────────────────────────────────────────┤
│  whole source › form 1 › head › element 2                    │  stage:
│                                                              │  the trail
│      only the focused subtree is drawn                       │  heads it
│                                                              │
```

**The trail heads the stage; it is not a seventh region.** The shell renders it
there itself, above the drawing, only while there is a focus — so the anatomy
stays six bands, and a lens passes no trail of its own.

**The trail is the only thing that makes `focus` safe to offer.** Drawing one
subtree is information hiding; drawing one subtree with no way back is a learner
stranded inside a program they cannot see. Every crumb is a control.

**A crumb says what the step IS, not which index it was.** `head`, not `0` —
because in Scheme position is meaning and element 0 of a form is the operator.
Measured before the trail existed: **7 of 11** exercises dealt in paths and
**not one showed them the same way**; most showed raw `$.0.2.1`, which is an
address and not navigation.

## Source shown — the text beside the picture

```text
├──────────────────────────────────────────────────────────────┤
│   ╭────────────╮               │ (define (square x)          │  stage:
│   │ define   ③ │               │   (* x x))                  │  the drawing,
│   ╰──┬───┬───┬─╯               │   ░░░░░░░  ← lit            │  then the
│      …  ▓* ③▓ ← hovered        │                             │  source pane
├──────────────────────────────────────────────────────────────┤
```

**Where a lens shows the source, the shell seats it beside the drawing**, so the
link between a node and its text is the shell's and not a panel each lens draws.
Pointing at either lights the other; nothing about it is the lens's to build. It
is still one picture on the stage: beside a drawing made on the source there is
no pane, because that drawing is the text. Nor is it there for a tree nobody
typed, in skeleton mode, or for a lens that uses blanks.

## Source hidden — the roster is shorter, and says so

```text
│    shape      [ elements ]  ( cons )                         │
│                                                              │
│    drawing    [ tree ] ( icicle ) ( boxes ) ( pairs )        │
│               this exercise hides the source, so the four    │
│               drawings made over the text are not offered    │
```

```text
│    shape      [ elements ]  ( cons )                         │
│                                                              │
│    drawing    [ tree ] ( icicle ) ( boxes ) ( pairs )        │
│               this tree was not typed, so the drawings       │
│               made over the text are not offered             │
```

**The four source-drawn drawings are removed, and the removal is explained in
place** — by the exercise's choice where it hides the source, which is said
first when both hold, and by the tree's own lack where it was never typed. A
learner who has seen `rainbow` in one lens and not in another should not have to
wonder whether it broke. **The lens never filters this list itself** — a
hardcoded roster was how a prototype shipped a blank stage. It declares its
needs — whether it shows the source, among them — and the picker leaves out what
it cannot use.

## A shape change that strands a mark

```text
├──────────────────────────────────────────────────────────────┤
│  ⚠ the target was a dot, which boxes, in the cons shape,     │  feedback
│    has no cell for.                                          │
├──────────────────────────────────────────────────────────────┤
```

**This frame is an obligation, not a courtesy, and it is the one rule in the
module whose entire output is a sentence a person reads.** Translation between
the shapes is honest but not total: measured, **111 paths translate (98.2%), 2
are declined, 0 are wrong**, and the declines are dot leaves. A declined mark is
**dropped, never guessed** — a mistranslated mark puts a learner's target on the
wrong cell silently, which is worse than an absent one.

**But a silently absent one is the same failure in a different coat.** The
learner cannot tell _the drawing cannot show this_ from _I did something wrong_,
and the first persona defaults to the second. So the shell says which, naming
the drawing and the shape.

**One message at a time, the latest wins.** The lens's own feedback and the
shell's announcements share the band; whichever came last is the one shown. A
click on a pair no element answers is announced here too. A hover is not: it is
transient, and a message per hover would bury everything else.

## What has no wireframe, deliberately

**The eight drawings' own interiors.** Each has its own `ux/wireframes.md`
beside it, because what sits beside what **inside** a picture is that drawing's
question and not the shell's.

**Error states of the stage.** There are none. The reader is lenient and always
returns a tree, so a drawing renders something for all fourteen fixtures
**including the six malformed ones** — a drawing that blanks on `(a b` has
failed, and that is a test rather than a frame. The one empty state is a source
with no forms at all, which a drawing shows as _no forms_ in its own frames.

**Anything about a lens's own controls beyond the knob row.** A lens declares
knobs and the shell draws them; a lens that renders its own control has defeated
the wave, and no frame here should make that look possible.

## Navigation

[`personas.md`](./personas.md) · [`user-journeys.md`](./user-journeys.md) ·
[`../README.md`](../README.md) · [`../shell/README.md`](../shell/README.md)
