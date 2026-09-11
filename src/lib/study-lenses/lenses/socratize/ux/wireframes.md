# wireframes — socratize

The spatial half of the user twin. [`../README.md`](../README.md) says what each
region holds; this says where it sits and why, because the arrangement is
carrying the pedagogy here rather than merely presenting it.

**One claim the whole layout rests on:** the program and the questions are
**side by side and simultaneously readable**. Every question in this lens is a
question _about a particular piece of code_, and a layout that makes the learner
choose which of the two to look at has broken the exercise before it starts.

⚠ **This is the arrangement risk, stated up front.** This is the most crowded
surface in the region. It holds a source view, a highlight on that view, a panel
that appears and disappears, a tab strip that exists only sometimes, an
always-visible shelf, and — inside each card — **two independent disclosure
mechanisms** (the rung ladder, and a `<details>` for hints). Two of those
regions render the identical card component in different places. Whether all of
that can sit on one screen without the learner losing the code is the question
this document exists to worry at, and it is not settled below.

## Fresh mount — nothing picked

```text
+--------------------------------------+------------------------------+
|  const d = getData();                |  about the whole program     |
|  if (d.length > 0) {                  |                              |
|    console.log(d[0]);                |  +------------------------+  |
|  }                                    |  | voice                  |  |
|                                       |  | The name `d` is one    |  |
|                                       |  | character. Who is a    |  |
|                                       |  | name written for?      |  |
|                                       |  |         [ ask again ]  |  |
|                                       |  +------------------------+  |
|                                       |                              |
|                                       |  +------------------------+  |
|                                       |  | consistency            |  |
|                                       |  | ...                    |  |
|                                       |  +------------------------+  |
+--------------------------------------+------------------------------+
```

**The program is plain and un-colorized**, exactly as the learner wrote it. This
is the baseline every later state is read against, and it is the state in which
the surface's one colour — the picked span — is provably absent.

**The shelf is present on arrival and carries content.** It is not opened by a
control and it is not empty. [`user-journeys.md`](./user-journeys.md) Journey 1
turns on this: the first thing that happens is a shelf card sending the learner
back to the code, and it happens with no press at all.

**There is no panel**, because nothing has been picked. It is absent rather than
empty — presence is the state, as everywhere in this family.

> ⚠ **doubt, and it is Journey 1's first.** Nothing in this frame says the code
> is pressable. Un-colorized costs the ordinary signal that a code view is live
> rather than a screenshot, and this lens spent that signal deliberately. The
> candidates are a hover treatment (which a touch learner never sees), a
> one-line instruction above the source (which is a surface admitting its
> affordance failed), or nothing (Journey 5's position: the shelf carries the
> first minute and the pick is discovered later). **This document draws
> nothing**, because all three are running-surface judgements and an ASCII frame
> would fix one on no evidence.

## A pick that resolves one question

```text
+--------------------------------------+------------------------------+
|  const d = getData();                |  +------------------------+  |
|  if (d.length ▓>▓ 0) {               |  | operators              |  |
|    console.log(d[0]);                |  | This compares with `>`.|  |
|  }                                    |  | What is being compared,|  |
|                                       |  | and what would `>=`    |  |
|                                       |  | have done?             |  |
|                                       |  |        [ ask again ]   |  |
|                                       |  +------------------------+  |
|                                       |                              |
|                                       |  about the whole program     |
|                                       |  +------------------------+  |
|                                       |  | voice ...              |  |
+--------------------------------------+------------------------------+
```

**The picked span is the only mark on the program**, and this is what the
un-colorized ruling buys. `▓` here stands for whatever the stylesheet does; the
frame's claim is only that there is exactly one such thing on screen.

**The panel takes the position above the shelf, and the shelf does not move.**
The shelf's cards keep their scroll position and their revealed depth. A learner
who escalated a shelf card, then pressed the code, comes back to find it exactly
as they left it — the persistence rule, drawn.

> ⚠ **doubt.** The panel appearing above the shelf pushes the shelf down. On a
> short viewport a learner who was reading a shelf card and then pressed the
> code watches that card leave the screen. The alternatives — the panel
> replacing the shelf, or the panel appearing below it — each break something
> else (the first loses the always-visible property outright; the second puts
> the answer to "what did I just press?" below the fold). **Unsettled, and it
> wants a running surface at two viewport heights.**

## A pick that resolves three questions

```text
+--------------------------------------+------------------------------+
|  for (let i = 0; i ▓<▓ n; i++) {     | [operators][control flow]    |
|    total += items[i];                | [clarity]                    |
|  }                                    |  +------------------------+  |
|                                       |  | This comparison decides|  |
|                                       |  | how many times the body|  |
|                                       |  | runs. What decides `n`?|  |
|                                       |  |        [ ask again ]   |  |
|                                       |  +------------------------+  |
+--------------------------------------+------------------------------+
```

**The tab strip sits inside the panel, above the card**, and exists only because
this pick resolved more than one question. On the previous frame there is no
strip at all — not an empty one, not a single-tab one.

**Tabs are labelled by category, not by index.** A descriptive label over a
gradable item would leak the answer, which is why the `quiz` lens uses indices;
this register has no answer to leak, so the label can do its job. It is what
lets the learner choose which of the three to read rather than clicking blind.

**The first tab is selected**, and it is the most specific question — the one
about the character actually pressed rather than the loop containing it.

**Only the active tab's card is drawn.** Not three cards with two hidden.

> ⚠ **doubt, and it is Journey 4's.** Three tabs fit. Nothing caps the count,
> and a press deep inside a nested expression could resolve five or six. The
> frame already shows the strip wrapping to a second line at three, which is the
> honest drawing and also the warning. **Whether a cap is owed, and whether
> overflow is dropped, collapsed behind a control, or scrolled, is unsettled** —
> and it is genuinely a layout question, so it is one this document should have
> answered and cannot, because it depends on how wide the panel ends up being.

## A card, fully escalated

```text
+--------------------------------------------------------+
|  voice                                                 |
|                                                        |
|  This name is one character. A name is the shortest    |
|  documentation a program has.                          |
|                                                        |
|  open        Who is this name written for?             |
|              > hints                                   |
|                                                        |
|  pointed     Read the line aloud. Does it say what it  |
|              does?                                     |
|              > hints                                   |
|                                                        |
|  comparative If this were called `records`, what would |
|              the next line read like?                  |
|                                                        |
|  (no control — there is nothing further to ask)        |
+--------------------------------------------------------+
```

**The reveal control is absent once fully revealed**, not disabled.

**Earlier rungs stay on screen.** Escalating adds a question; it does not
replace one. A learner who has reached `comparative` can still see what `open`
asked, and the three read as one thickening question rather than three separate
ones.

**`hints` is a `<details>`, closed, inside its own rung** — a sub-disclosure,
not a fourth rung. The frame draws it collapsed because that is its default and
because an open one would make this card twice as tall.

> ⚠ **doubt, and it is the largest in the twin.** This card has **two** things a
> learner can press, and they mean different things: reveal asks the same
> question harder, hints hand over a tool. Nothing in the drawing distinguishes
> them structurally — they are both just controls on a card. Journey 2's failure
> (press everything, get a wall of text) is a direct consequence.
>
> The rung labels in the left column are this document's attempt at a brake:
> naming a rung `comparative` before the learner presses toward it at least says
> what kind of thing is coming. **Whether the control's copy carries the brake
> instead — "ask again" rather than "reveal", as drawn on the earlier frames —
> is item 1 of what the journeys ask of the review**, and this document draws
> one option without claiming it.

## The neutral empty state

```text
+--------------------------------------+------------------------------+
|  const x = 1;                        |                              |
|                                       |  nothing to ask about this   |
|                                       |  program                     |
+--------------------------------------+------------------------------+
```

**The program is still drawn.** A learner whose program produced no questions
has not made a mistake and is not being told off; the code stays, and the
message is neutral rather than an alert. **This is one state, not two** — a
program that is empty and a program that is unremarkable reach it identically,
and the surface must not distinguish them.

**A program that does not parse never reaches this frame at all.** The gate
declines it and the lens is not offered, so there is no notice to draw. The
source design had a `fallback` alert region here; it is gone, and its absence is
the gate doing its job.

## The two candidate pick surfaces, side by side

The one thing this document is drawing **for the design review to rule on**, and
neither is claimed. See [`../README.md`](../README.md) § The named open build
question for the full argument; these are the shapes.

### Option A — the program drawn as elements

```text
|  const d = getData();       |   each drawn piece is a real element
|        ^^^^                 |   carrying its own offset; a press on
|        one span, one offset |   it is an ordinary press
```

- Every pressable thing is visible in the accessibility tree and reachable by an
  ordinary press. Fully exercisable without a browser.
- ⚠ **The drawn pieces and the questions are two different populations.**
  Questions nest — the operator, the condition, the whole loop — and no flat
  partition of the text can be that. The pieces are how the press becomes an
  offset, and nothing more; the highlight is then drawn over a span the pieces
  do not correspond to.
- ⚠ **A token-derived partition does not tile the source** — it covers tokens
  and not the space between them. Presses in the gaps must land somewhere, which
  means the gaps are drawn pieces too.

### Option B — a read-only editor, the press read from coordinates

```text
|  const d = getData();       |   one opaque view; a press is a pair of
|                              |   coordinates the view maps to an offset,
|                              |   and the highlight is drawn by the view
```

- The highlight is the view's own mechanism and lands on exactly the span asked
  for, nesting or not. Shares a substrate with the future `quiz` lens.
- ⚠ **Mapping coordinates to an offset needs layout, and the test environment
  has none** — so the entire press path is unexercisable in the ordinary
  component tests, and the tier that could exercise it does not currently reach
  this kind of test file.
- ⚠ **It has no keyboard story at all.** Coordinates are a pointer's, and a
  learner navigating by keyboard reaches the shelf and nothing else.

> ⚠ **The keyboard gap is the strongest thing this document has to say about the
> choice, and it is not a tiebreak — it disqualifies both as drawn.** Option B
> has no path; Option A's path is two hundred tab stops on a two-hundred-piece
> program. [`user-journeys.md`](./user-journeys.md) Journey 6 sketches the way
> out — walk the **questions** in source order rather than the characters — and
> notes what it costs: the questions become an ordered sequence with a position,
> which is state this lens does not have and the type contract does not carry.
> **That is owed before the types lock**, which makes it the one item in this
> twin with a deadline.

## What has no wireframe, deliberately

**The hues.** The picked span carries the surface's only colour, and which
colour resolves through CSS custom properties against a package-wide palette
this lens does not own. What these frames claim is the **count** — one — not the
value.

**Where the split falls.** Every frame draws the program left and the questions
right, and on a narrow viewport that is wrong. Whether the panel and shelf move
below the program, become a drawer, or something else is a responsive question
that ASCII cannot pose, let alone answer.

**Whether the pressable spans are marked before a press.** Journey 1 and Journey
3 are the same conflict from two ends: marking them teaches where the
interesting code is, which is the exercise handed over for free; not marking
them leaves the learner pressing into silence. **This is drawn nowhere on
purpose** — a frame showing marks would settle it, and a frame showing none
would settle it the other way.

**Any transition.** Whether a panel appearing needs motion to be noticed, and
whether a rung arriving should announce itself, are running-surface questions.
The sibling lenses' own record shows checkpoints earning their keep on exactly
this class of question.

**What a screen reader is told when a panel opens.** Journey 6's second finding.
A panel appearing is a change of context announced to nobody today; whether it
gains a live region, and whether that region is polite or assertive, is owed and
not drawn.

## Navigation

- The lens: [`../README.md`](../README.md) — what each region holds.
- Its sibling twin document: [`user-journeys.md`](./user-journeys.md) — the
  learner moving through this arrangement, with a clock.
- [`../DOCS.md`](../DOCS.md) — the architectural sketch.
