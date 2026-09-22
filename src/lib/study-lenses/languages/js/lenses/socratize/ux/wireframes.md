# wireframes — socratize

The spatial half of the user twin. [`../README.md`](../README.md) says what each
region holds; this says where it sits and why, because the arrangement is
carrying the pedagogy here rather than merely presenting it.

**One claim the whole layout rests on:** the program and the questions are
**side by side and simultaneously readable**. Every question in this lens is a
question _about a particular piece of code_, and a layout that makes the learner
choose which of the two to look at has broken the exercise before it starts.

⚠ **The arrangement risk, stated up front, and it is not the one an earlier
revision of this document named.** That revision called the crowding the risk —
a source view, a highlight, an appearing panel, a sometimes-present tab strip, a
shelf, and two disclosure mechanisms inside each card. Measurement moved the
ranking, and both of the top two are things this document had drawn wrongly or
not at all:

1. **The surface can arrive with nothing visible on it.** Four questions can
   exist with none of them whole-program, which draws as bare code with no
   shelf, no panel and no notice. Measured on `const x = 1;`. § Three arrival
   states.
2. **A single press can open eight controls all reading the same word.**
   Measured on nine lines of beginner JavaScript. § A pick that resolves several
   questions.
3. The crowding, which is real and which the frames below do draw.

**The two-disclosure-mechanisms tension is demoted**: hints appear on 2.6% of
prompts in the catalog and on none at all in the probe program, so the
two-control card is a rare shape rather than the design's centre. § A card,
fully escalated.

## Three arrival states, not one

⚠ **An earlier revision of this document drew one fresh-mount frame and asserted
the shelf "is not empty".** That is false: whether any whole-program question
exists is a property of the learner's program, not of the design. Measured
[2026-09-11]:

| program                              | questions | program-level | element-scoped |
| ------------------------------------ | --------- | ------------- | -------------- |
| `const x = 1;`                       | 4         | **0**         | 4              |
| nine lines of beginner JS            | 23        | 3             | 20             |
| empty, or trivia only                | 0         | 0             | 0              |
| an ordinary out-of-level declaration | **0**     | 0             | 0              |

⚠ **The fourth row was added 2026-09-16 and is a third route to arrival state
(c).** `function greet(name) { return name; }` is ordinary source that yields an
**empty model** — function declarations sit outside the language level the
engine serves, and this lens does not gate on level (human ruling 2026-09-16).
See [`../README.md`](../README.md) § Edge cases.

### (a) Questions including whole-program ones — the frame that was drawn

```text
+--------------------------------------+------------------------------+
|  const d = getData();                |  about the whole program     |
|  if (d.length > 0) {                  |                              |
|    console.log(d[0]);                |  +------------------------+  |
|  } else {                             |  | clarity                |  |
|    console.log('none');              |  | The name `d` is one    |  |
|  }                                    |  | character. Who is a    |  |
|                                       |  | name written for?      |  |
|                                       |  |         [ ask again ]  |  |
|                                       |  +------------------------+  |
|                                       |  +------------------------+  |
|                                       |  | consistency ...        |  |
|                                       |  +------------------------+  |
+--------------------------------------+------------------------------+
```

**The program is plain and un-colorized**, exactly as the learner wrote it. This
is the baseline the later frames are read against, and it is the state in which
the surface's one colour — the picked span — is provably absent.

**The shelf is present without a press.**
[`user-journeys.md`](./user-journeys.md) Journey 1 turns on this: the first
thing that happens is a shelf card sending the learner back to the code, with no
press at all.

### (b) Questions, but none about the whole program — the hard one

```text
+--------------------------------------+------------------------------+
|  const x = 1;                        |                              |
|                                       |                              |
|                                       |                              |
+--------------------------------------+------------------------------+
```

**Four questions exist. None of them is visible.** No shelf, because nothing is
whole-program; no panel, because nothing has been picked; and **no empty
notice**, because the model is not empty. The surface arrives looking like a
screenshot of the learner's code.

> ⚠ **doubt, and it is the arrangement's worst case — worse than the eight-tab
> strip, because it is the COMMON one on the short programs a learner two months
> in actually writes.** Everything this lens has to offer is behind a press, and
> nothing on screen says a press is possible. Un-colorized makes it worse, not
> better: colour is the ordinary signal that a code view is live rather than
> inert, and this lens spent that signal deliberately.
>
> The candidates are a hover treatment (which a touch learner never sees), a
> one-line instruction above the source (a surface admitting its affordance
> failed), or marking the pickable spans — which § What has no wireframe
> explains is the option that costs the exercise. **This document draws none of
> them**, because all three are running-surface judgements. **This is sandbox
> observation 2.**

### (c) No questions at all

Drawn at § The neutral empty state below.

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

## A pick that resolves several questions

⚠ **An earlier revision of this document drew three tabs and called three "the
good case"; a later one called three the **floor** — "the fewest a pick ever
resolves where any question exists at all". Both are wrong, and the second is
the one that mattered**, because it stated as a universal what was measured on
one program. On the nine-line program three is that program's floor, five its
mode, and eight occurs [measured 2026-09-11]. **The surface's floor is one**,
and on a `for` loop half the presses resolve nothing at all [measured
2026-09-16; see [`../README.md`](../README.md) § What a pick resolves, which is
where the distribution now lives]. The frames below draw a small case and the
worst case, because the worst case is the one the arrangement has to survive.

### A small case — two tabs

```text
+--------------------------------------+------------------------------+
|  for (let i = 0; i ▓<▓ n; i++) {     | [clarity 1][clarity 2]       |
|    total += items[i];                |  +------------------------+  |
|  }                                    |  | This comparison decides|  |
|                                       |  | how many times the body|  |
|                                       |  | runs. What decides `n`?|  |
|                                       |  |        [ ask again ]   |  |
|                                       |  +------------------------+  |
+--------------------------------------+------------------------------+
```

⚠ **This frame was re-measured 2026-09-16 and redrawn.** It had shown three
chips; pressing the `<` of that exact program resolves **two** —
`clarity/comparison-result` and `clarity/operator-swap` — so the strip carries
two, numbered within their repeated run. ⚠ **And note which program it is**: a
`for` loop, which is this lens's headline **sparse** case. Eighteen of its
thirty-six pieces resolve nothing; this frame draws one of the eighteen that do.

⚠ **The labels were drawn wrong here too, and the correction is the point.** An
earlier revision drew `[operators][control flow][clarity]` — but `operators` and
`controlFlow` are **`Feature`** values, and the DOM contract labels a tab by its
**`Category`**. Categories are
`voice | clarity | consistency | caution | trap | easter-egg`, and on
control-flow code they collapse to `clarity`.

### The worst measured case — eight tabs, all reading the same word

```text
+--------------------------------------+------------------------------+
|  if (d.length > ▓0▓) {               | [clarity 1][clarity 2]       |
|    console.log(d[0]);                | [clarity 3][clarity 4]       |
|  } else {                             | [clarity 5][clarity 6]       |
|    console.log('none');              | [clarity 7][clarity 8]       |
|  }                                    |  +------------------------+  |
|                                       |  | What kind of value is  |  |
|                                       |  | `0` here, and what     |  |
|                                       |  | would `''` have done?  |  |
|                                       |  +------------------------+  |
+--------------------------------------+------------------------------+
```

**This is the real arrangement risk, and the earlier revision drew nothing like
it.** Eight controls, eight identical words, four rows of strip above a single
card. The numbering is the degradation [`../README.md`](../README.md) § The tab
strip rules: the engine has no per-question title, so the label cannot
distinguish and the card carries the disambiguation instead.

> ⚠ **doubt, and it is now the largest in this document.** Eight same-labelled
> chips is not a chooser — it is eight doors with the same sign. The card below
> tells the learner which door they are behind, but only after they open it, and
> there is no way to see two at once. **This is sandbox observation 1** and it
> is the one most likely to send the design back.

**The tab strip sits inside the panel, above the card**, and exists only because
this pick resolved more than one question. On the single-resolve frame there is
no strip at all — not an empty one, not a one-tab one.

**The first tab is selected, and it is the most specific question** — the one
about the character actually pressed rather than the loop or the branch
containing it.

⚠ **That is true because the lens re-orders, not because the model gives it.**
An earlier revision asserted it as though it were free. The model sorts
ascending `start`, so the **outermost** span comes first: at the worst offset
the model's first entry is the whole `if`/`else` at `[21,95)` and its last is
the single character at `[36,37)`. Resolution reverses that — innermost first —
and the reversal is a contract the tests pin.

**Only the active tab's card is drawn.** Not eight cards with seven hidden.

**Nothing is capped and the strip wraps or scrolls.** Dropping a co-anchored
question drops the exercise: the eight-tab offset is where a character belongs
to the most things at once, which is the most interesting thing this surface has
to show.

## A card, fully escalated — the representative case

```text
+--------------------------------------------------------+
|  clarity                                               |
|                                                        |
|  This name is one character. A name is the shortest    |
|  documentation a program has.                          |
|                                                        |
|  open        Who is this name written for?             |
|                                                        |
|  pointed     Read the line aloud. Does it say what it  |
|              does?                                     |
|                                                        |
|  comparative If this were called `records`, what would |
|              the next line read like?                  |
|                                                        |
|  (no control — there is nothing further to ask)        |
+--------------------------------------------------------+
```

⚠ **No hints disclosure, and that is the correction.** An earlier revision drew
`> hints` under two of three rungs and then called the two-controls-per-card
tension its largest doubt. Measured, **3 of 116 prompt literals in the whole
catalog carry hints — 2.6%** [measured 2026-09-11, summing per-file counts over
the analyzers, from the repo root: `grep -rc "hints:"
src/lib/study-lenses/languages/js/lib/questioning/socratizing/analyzers/ | awk
-F: '{s+=$2} END {print s}'` → 3, and the same form over `register: '` → 116. ⚠
The path is load-bearing: an earlier revision published this with a bare `.`,
which is CWD-dependent and sweeps `node_modules/` from the repo root], and the
nine-line probe program produced **zero** questions carrying any. So the earlier
frame drew a 3% case at 67% density and ranked its doubts off that drawing.

**The realistic card has one control**, and the two-control tension is a rare
shape rather than the design's centre. Where hints do appear they sit as a
closed `<details>` **inside** their own rung — a sub-disclosure, not a fourth
rung.

**The reveal control is absent once fully revealed**, not disabled.

**Earlier rungs stay on screen.** Escalating adds a question; it does not
replace one. A learner who has reached `comparative` can still see what `open`
asked, and the three read as one thickening question rather than three separate
ones.

**The rung labels in the left column are this document's attempt at a brake.**
Naming a rung `comparative` before the learner presses toward it at least says
what kind of thing is coming.

> ⚠ **doubt.** Whether the control's copy should carry the brake instead — "ask
> again" rather than "reveal", as the earlier frames draw it — is item 1 of what
> [`user-journeys.md`](./user-journeys.md) asks of the design review. This
> document draws one option without claiming it.

⚠ **The first rung shown is not always `open`.** 15 of 57 questions in the
catalog do not emit `open` first, and 3 carry no `open` rung at all [measured
2026-09-11], so this frame draws the usual case and not the only one. A card
whose lowest present rung is `pointed` opens on `pointed`, with the same layout
and one fewer row.

## The neutral empty state

```text
+--------------------------------------+------------------------------+
|  function greet(name) {              |                              |
|    return name;                       |  nothing to ask about this   |
|  }                                    |  program                     |
+--------------------------------------+------------------------------+
```

⚠ **This frame was redrawn 2026-09-16, and the program it used to show was
wrong.** It drew `const x = 1;` — which 220 lines above, at § (b), this same
document draws as state **(b)** and captions _"Four questions exist."_ Measured,
`const x = 1;` yields 4 questions and 0 program-level, so it is state (b) and
has never been state (c). One program in two mutually exclusive states was a
straight contradiction inside one file. The frame now uses a genuine state-(c)
program: an ordinary function declaration, **0 questions** [measured
2026-09-16].

**The program is still drawn.** A learner whose program produced no questions
has not made a mistake and is not being told off; the code stays, and the
message is neutral rather than an alert. **This is one state, not two** — a
program that is empty and a program that is unremarkable reach it identically,
and the surface must not distinguish them.

⚠ **There are now THREE routes to it, and whether the third deserves different
copy is OPEN.** _"Nothing to ask about this program"_ is true of an empty file
and of an unremarkable one; it is arguably false of a well-formed function
declaration, about which the engine has plenty to say and simply does not serve
this level. The "must not distinguish" rule currently forbids fixing that, so
re-asking it is Phase-1 work, not a wording tweak. Recorded rather than
resolved.

**A program that does not parse never reaches this frame at all.** The gate
declines it and the lens is not offered, so there is no notice to draw. The
source design had a `fallback` alert region here; it is gone, and its absence is
the gate doing its job.

## The pick surface — ruled, and what was weighed

**Ruled 2026-09-11: the program is drawn as elements.** Both shapes stay drawn
here because the ruling's ground is the comparison.

### Option A — the program drawn as elements · **RULED**

```text
|  const d = getData();       |   each drawn piece is one published input
|        ^^^^^^^              |   element carrying its own offset; a press
|        one element, one offset  |   on it is an ordinary press
```

- Every pressable thing is in the accessibility tree and reachable by an
  ordinary press. Fully exercisable without a browser.
- ⚠ **An earlier revision listed "a token partition does not tile the source" as
  a cost. It is not a cost, because the lens does not build a partition** — it
  reads the published element tiling, which covers `[0, source.length)` with no
  gaps and no overlaps, whitespace included. The sibling `scanme` already draws
  one span per element over the same sequence.
- The drawn pieces and the questions remain two different populations —
  questions nest and the tiling is flat — but that is by design: a piece
  produces an offset, and the highlight is drawn from the resolved question's
  own anchor.

### Option B — a read-only editor, the press read from coordinates · not taken

```text
|  const d = getData();       |   one opaque view; a press is a pair of
|                              |   coordinates the view maps to an offset,
|                              |   and the highlight is drawn by the view
```

- The highlight is the view's own mechanism and lands on any anchor, nesting or
  not. Shares a substrate with the `quiz` lens — which has since landed, and
  whose own § Future direction keeps the element-drawn surface open as "a
  structural constraint rather than a plan", so the convergence runs toward this
  lens's shape rather than away from it.
- ⚠ Mapping coordinates to an offset needs layout, which the unit test
  environment has none of, so the press path would be unexercisable there — and
  the tier that could reach it does not accept this kind of test file today.
- ⚠ An earlier revision listed "no keyboard path at all" here. **False** — the
  sibling `quiz` lens chose this shape and contracted a single-stop roving walk
  over its **elements** inside it [read:
  [`../../quiz/README.md`](../../quiz/README.md) § UI structure]. Coordinates
  are only how a pointer arrives. The testability bullet above is what carried
  the ruling.

**The ground was this region's own precedent**: `spellme` chose its stepper over
a drag control because the stepper is keyboard-native and testable without a
browser where the drag is neither, and named `parsons`'s drag as a gap it
declined to inherit. Coordinates are the drag here.

> ⚠ **The keyboard gap survives the ruling, but smaller than two revisions of
> this document claimed.** The first said it "disqualifies both as drawn" and
> treated that as a reason the choice could not be made; the way out is
> surface-agnostic, so it never discriminated between the shapes and never
> blocked the ruling. The second called it undesigned; **it is designed next
> door** — one stop, roving focus over the elements. **The pattern transfers;
> the population does not**: the sibling walks classified tokens, this lens
> draws the input-element tiling, and the two are different lengths. What stays
> open is which of **three** sequences to walk — input elements, tokens, or
> questions ([`user-journeys.md`](./user-journeys.md) Journey 6). Phase-1
> design; what any of them obliges of the contract is recorded in
> [`../README.md`](../README.md) § The partition.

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
