# wireframes — quiz

The spatial half of the user twin. [`../README.md`](../README.md) says what each
region holds; this says where it sits and why, because the arrangement is
carrying the pedagogy here rather than merely presenting it.

**One claim the whole layout rests on:** the program is drawn **once**, plain,
and never redrawn or reflowed. Every character stays in the column it started
in. What changes is how each one looks — and because the program carries **no
syntax colour at all**, every mark a learner sees on it was put there by their
own answers.

⚠ **This is the arrangement risk, stated up front, and it is a budget problem.**
One element can carry four independent treatments at once: the **picked**
element's background, the **accrual** underline at one of four densities, the
**outstanding** overline, and — while armed — the **staged** box outline. Four
axes, one word, no hue available to any of them, on a monospace program. The
four are separated by mechanism rather than by colour precisely because they
must coexist: a background, an underline, an overline and an outline are four
different things to draw on a glyph, and none of them is `text-decoration`
twice. Whether a person can read four is the question this document exists to
worry at, and it is not settled below.

⚠ **A second budget problem shares the same page.** Which of two things a click
in the program means — pick, or answer — is carried today by one attribute and
nothing else. Making that legible needs a treatment too, and it is competing for
the same visual budget as the four above.

The program every frame below is drawn from:

```js
let count = 0;
count = count + 1;
```

## Fresh mount — nothing picked

```text
+--------------------------------------------------------------+
|  answer for each element                                     |
+--------------------------------------------------------------+
|                                                              |
|    let count = 0;                                            |
|    count = count + 1;                                        |
|                                                              |
|                                                              |
|                                                              |
|                                                              |
+--------------------------------------------------------------+
```

The program, and nothing else. No panel, no instruction, no legend.

**The panel region is absent rather than empty.** An empty panel with a "click
an element to begin" caption would be a fourth thing to read on a surface whose
first lesson is that the program is the only thing to read.

> ⚠ **doubt.** Nothing tells the learner that the program is clickable. The
> label got them here and the label said what to do, but a label in a tray is a
> long way from a surface with no affordance on it. A hover treatment is the
> cheapest answer and it is **not in the DOM contract** — which is deliberate,
> because a hover treatment is a fifth axis on the budget above and it competes
> with the four that carry meaning. This is a real tension and it is unresolved.

## An element picked — one question

```text
+--------------------------------------------------------------+
|  answer for each element                                     |
+--------------------------------------------------------------+
|                                    | what kind of syntax     |
|    let [count] = 0;                | element is this?        |
|    count = count + 1;              |                         |
|                                    | ( identifier      )     |
|                                    | ( keyword         )     |
|                                    | ( operator        )     |
|                                    | ( literal         )     |
|                                    | ( delimiter       )     |
+--------------------------------------------------------------+
```

`[count]` is the picked element, drawn with a **background**. The panel sits
**beside** the program, not below it.

**Beside, and this is the layout's one real decision.** The question is about a
specific word, and a learner reading the question has to be able to see the word
without scrolling or moving their head much. A panel below a two-line program
would be fine and a panel below a forty-line program would put the question off
screen from the element it is asking about. **Beside keeps the pair visible at
any program length**, which is the property that matters.

⚠ On a narrow viewport this must become below-and-anchored rather than beside,
and the failure mode to avoid is the question scrolling away from its element.
Nothing here settles the breakpoint.

## An answered question — the verdict, and the first mark

```text
+--------------------------------------------------------------+
|  answer for each element                                     |
+--------------------------------------------------------------+
|                                    | what kind of syntax     |
|    let [count] = 0;                | element is this?        |
|        .....                       |                         |
|    count = count + 1;              | ( identifier      ) ok  |
|    .....                           | ( keyword         )     |
|                                    | ( operator        )     |
|                                    |                         |
|                                    | correct — an identifier |
|                                    | is a name the program   |
|                                    | binds a value to        |
+--------------------------------------------------------------+
```

The dotted underline under **both** `count`s is the accrual channel at its first
density. The learner answered about one word; two words changed.

⚠ **The second underline is the lesson and it appears in peripheral vision**,
because the verdict opens on the right and the eye follows it.
[`Journey 1` raises this as the largest doubt in the twin.](./user-journeys.md)
Nothing in this arrangement solves it. The candidates, none of them drawn: draw
the verdict nearer the element; give the propagating marks a moment of their
own; or accept that the second `count` is discovered later rather than seen now.

**The verdict sits under the choices, in the panel, and never over the
program.** A toast or an overlay would cover the thing the lesson is about.

## Four densities — the accrual channel alone

```text
    count            count            count            count
    .....            -----            _____            =====
    one              two              three            four
```

Four levels, drawn as increasing density rather than as a growing bar. **Four is
the whole scale** — the accrual step admits exactly four non-zero levels — so
density is a lossless encoding rather than an approximation of one.

**A bar would carry no more information and would cost the arrangement its
in-place property**, because a bar is a second thing beside the word rather than
a treatment of it.

⚠ Whether four densities are distinguishable at a glance on a monospace face at
body size is exactly the kind of thing a static document cannot answer. The
failure mode is that levels two and three read as the same mark, which would
silently halve the scale.

## An outstanding mark — wrong, and nothing taken away

```text
    count = [count] + 1;
    ‾‾‾‾‾     .....
    .....
```

The overline is the outstanding mark; the underline beneath it is the accrual
that answer did **not** remove.

**The two channels are drawn above and below the same glyphs on purpose.** They
are independent facts — how much has been earned, and whether something is
outstanding — and a learner has to be able to read either without reading the
other. Collapsing them onto one axis, or onto a red/green pair, would make them
one fact and would make it a fact about hue.

> ⚠ **doubt.** An overline is an unusual mark and a learner has no prior for it.
> The risk is not that they misread it as something else; it is that they read
> it as **damage** — as the thing that took their underline away — which is the
> exact opposite of what it means. [§ The legend](#the-legend), below, is the
> only mitigation drawn and it may not be enough.

## Three questions on one element — the tab list

```text
+--------------------------------------------------------------+
|  answer for each element                                     |
+--------------------------------------------------------------+
|                                    | ( 1 ) [ 2 ] ( 3 )       |
|    let count = 0;                  |                         |
|        .....                       | is this name being      |
|    [count] = count + 1;            | read, or written?       |
|     .....                          |                         |
|                                    | ( read            )     |
|                                    | ( written         )     |
+--------------------------------------------------------------+
```

Three tabs, labelled `1`, `2`, `3`. **The labels say nothing, and that is the
contract rather than a placeholder.** A tab labelled with its own prompt — or
with a verb naming its gesture — leaks the answer to a co-anchored question
about what kind of element this is. A bare index says only that there is another
question here.

**The tab list is drawn wherever there is still something to select** — which is
not the same as "wherever there are several". The one frame it is absent from is
a single question **whose tab is selected on arrival**, where a tab would be a
control with nothing to decide. A single question whose tab is **not** selected
on arrival still gets its tab, because selecting it is the only thing that can
arm the program; that frame is not drawn here because no generator produces it
today, and it is contracted anyway.

⚠ **_armed_ is reserved for the program throughout this module** — a tab is
_selected_. The two invert in the ordinary case, which is why the reservation
exists; [`../README.md` § Glossary](../README.md#glossary--lens-terms) carries
it.

> ⚠ **doubt, drawn nowhere.** Nothing on this frame distinguishes a tab the
> learner has answered from one they have not, so an element with one of three
> answered looks like an element with three of three. The twin's own refused
> alternative names the shape a fix would take — a mark on the answered tabs,
> which leaks nothing because it says only _visited_ — and it is deliberately
> not in the contract, because adding a state to a control whose whole job is to
> say nothing needs to be argued rather than assumed.

## Armed — a click is now an answer

```text
+--------------------------------------------------------------+
|  answer for each element                                     |
+--------------------------------------------------------------+
|                                    | ( 1 ) ( 2 ) [ 3 ]       |
|    let +-----+ = 0;                |                         |
|        |count|                     | click where this        |
|        +-----+                     | variable was declared   |
|    count = count + 1;              |                         |
|                                    | [ Confirm (1) ] [ x ]   |
+--------------------------------------------------------------+
```

The box outline is the **staged** span. The picked element's background is
**gone** — suppressed while armed — so the only background-free element carrying
a box is the one the learner put it on.

**Suppressing the pick background while armed is what keeps the two readable.**
Otherwise the element they picked and the element they staged would both be
marked, on a surface where those mean opposite things: one is what the question
is about, the other is their answer to it.

> ⚠ **doubt, and it is the twin's item 2.** Nothing else about this frame says
> the program has changed meaning. A learner who selected tab `3` to read it,
> and then clicks anywhere in the program, has staged an answer. **The design
> makes that harmless** — staging is not grading, Confirm is a separate act,
> Cancel is right there — but harmless is not legible. What the arrangement owes
> is something that says _the program is listening now_, and no frame draws it.
> A border on the program region is the cheapest candidate and it is a fifth
> axis.

**Confirm carries its own count**, so the learner reads how many spans they have
staged without counting boxes. **Cancel is visible for the whole armed state**,
because every armed state needs a way back that does not require answering.

## The sameness gesture — several groups step at once

```text
+--------------------------------------------------------------+
|    let +-----+ = 0;                | click every occurrence  |
|        |count|                     | of this variable        |
|        +-----+                     |                         |
|    +-----+ = +-----+ + 1;          | [ Confirm (3) ] [ x ]   |
|    |count|   |count|               |                         |
|    +-----+   +-----+               |                         |
+--------------------------------------------------------------+

    after Confirm:

    let count = 0;
        -----
    count = count + 1;
    -----   -----
```

Three boxes staged, one Confirm — and every `count` steps to the next density
together, along with the other groups the gesture credited.

**This is the surface's best moment and it is also its densest**: three boxes
clear and three underlines deepen in the same instant.

⚠ **The propagated credit is drawn identically to earned credit**, and a peer
group's outstanding overline **survives** this frame unchanged. So a learner can
watch a word's underline deepen while its overline stays put, with nothing on
the surface explaining the asymmetry. Both are twin item 6.

## The legend

```text
+--------------------------------------------------------------+
|  ..... earned      ‾‾‾‾‾ come back to this    +--+ selected  |
+--------------------------------------------------------------+
```

**A plain region, not a disclosure.** The three marks are the entire non-textual
content of this surface; a learner who cannot tell them apart is looking at an
underlined program. The sibling lens made the same call for the same reason.

⚠ **It names three of the four axes.** The picked element's background is left
out, because it is transient and self-explanatory — it appears under the thing
you just clicked. That reasoning is the author's and is exactly the kind of
"obvious" that a running surface disproves.

**"come back to this" rather than "wrong".** The mark's meaning is that
something is outstanding, and naming it _wrong_ would license the reading the
design most wants to avoid — that being wrong took something away.

## What has no wireframe, deliberately

- **A refusal state.** A program this lens cannot serve never reaches this
  surface; the gate is the whole refusal channel. There is no notice to draw and
  drawing one here would re-invent the second gate the greenfield contract
  removed.
- **A score, a progress bar, or a count of answered questions.** Mastery is
  drawn on the program and nowhere else. A number beside the program would
  become the thing the learner optimises, and it would say something the
  underlines already say less honestly.
- **A retry control.** Re-picking is the retry. The twin records that this costs
  the learner the pick's other verdicts and that no control says so — that is a
  question for the contract, not something a frame can paper over.
- **A hover treatment on the program.** Named as the obvious fix for the
  fresh-mount affordance problem, and left out because it is a fifth axis
  competing with four that carry meaning.
- **What a focused element looks like.** ⚠ **Reaching an element without a
  pointer is settled** (human ruling 2026-09-10): the DOM contract carries
  focusability in source order and an activation resolving to the span a click
  would. **What focus is drawn as is not settled**, and it is this document's
  sharpest undrawn item — a **fifth** treatment on the four-axis budget above,
  landing on the same elements the other four do, and needing to stay
  distinguishable from the picked element's background in particular, since
  those two will frequently be the same element one keystroke apart. No frame
  draws it because no frame can settle it; a running surface can.
- **The narrow-viewport arrangement.** Named above as a real requirement with no
  breakpoint settled.

## Navigation

- The lens: [`../README.md`](../README.md) — what it is and what it teaches.
- Its sibling twin document: [`user-journeys.md`](./user-journeys.md) — the
  learners moving through these frames.
