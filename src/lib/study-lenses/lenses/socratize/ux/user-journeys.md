# user journeys — socratize

The user twin for this lens: an account of the learner in front of it, written
from where they sit. Not a specification — [`../README.md`](../README.md) is
that. This document exists so the thing most likely to be wrong about this lens
can be wrong on paper first.

**What is most likely to be wrong is the pacing, and it is the sharpest pacing
risk in this family.** The sibling lenses over in the `tokens` phase at least
show the learner something change. This one shows nothing change. A press opens
a question, and the entire value of that press is whatever happens next inside
the learner's head — which the surface cannot see, cannot confirm, and cannot
make feel like progress. There is no verdict, no attempt count, no score, and no
way past. **The reward for using this lens correctly is indistinguishable, on
screen, from the reward for using it wrong.**

That is not a defect to be fixed by adding a score; adding one would make it the
other lens. It is a risk to be designed around, and these journeys are where the
attempt is made. Seven journeys, written with a clock. The places where the
author does not believe his own design are marked **⚠ doubt**.

## Journey 1 — first contact

A learner two months into JavaScript. Their code works. They have never been
asked why it is written the way it is, because nobody has had a reason to ask.

**0:00 — the surface arrives.** Their program, whole, plain, and — unusually —
**not coloured**. Below or beside it, a shelf with two or three cards already
open, asking about the program as a whole. Nothing else. No form, no buttons
except the ones on the cards, nothing asked.

⚠ **This journey assumes a program long enough to have whole-program questions,
and that assumption is load-bearing.** Measured: nine lines of beginner
JavaScript yields three; `const x = 1;` yields **none at all**, while still
yielding four element-scoped questions [measured 2026-09-11]. On a short program
this journey's opening minute does not happen — the learner arrives at bare code
with nothing visible, and every word below about the shelf doing the first
minute's work is unavailable. See Journey 1b.

The first thing the lens communicates is that it wants nothing from them.

> ⚠ **doubt, and it is the first one.** A surface that asks nothing may read as
> a surface that _does_ nothing. The learner arrived from a phase panel and got
> what looks like their code with some text next to it. **Nothing on the initial
> render says "this code is pressable."** Un-colorized makes it worse, not
> better: colour is the ordinary signal that a code view is a live thing rather
> than a screenshot, and this lens has deliberately spent that signal elsewhere.
> The wire-frames owe an answer and do not confidently have one.

**0:10 — they read a shelf card.** "This program uses both `let` and `const`,
but some `let` declarations are never reassigned. What does that tell a reader?"
They had not noticed. They go and look at the code.

⚠ An earlier revision quoted a card about `var`. **The engine cannot emit one**:
no analyzer in the catalog reads `var` [measured 2026-09-11 → 0 hits], because
the declaration view it is built on filters `var` out. The card above is the
`mixed-declaration-style` consistency analyzer's actual subject.

**That is the loop, and it fired without a single press.** The shelf is doing
work here that the pick surface has not had a chance to do yet, and this journey
is the reason the shelf is always visible rather than opened by a control.

**0:30 — the first pick.** They press on `===` because the card mentioned
comparison. A panel opens: _"This comparison is strict. What would `==` have
done here, and would it have mattered?"_

They think. Maybe fifteen seconds. Then they press **reveal**.

**0:45 — the second rung.** _"`==` converts its operands before comparing. Both
sides here are numbers — so what is strict comparison protecting you from in
code you have not written yet?"_

> ⚠ **doubt, and it is the largest in this document.** Fifteen seconds is the
> optimistic reading. The pessimistic one is that they pressed reveal in **two**
> seconds, because reveal is the only interactive thing on the card and pressing
> it is what one does with buttons. The README argues at length that this is
> safe — there is no answer at the bottom of this ladder, so clicking through
> buys nothing. **That argument is about harm, not about value, and this
> document is about value.** A learner who presses reveal three times in five
> seconds has not been harmed and has not learned anything either. They have
> read three questions the way one reads a menu.
>
> The honest position: **the ladder protects against the wrong failure.** It was
> designed against hint-abuse, and hint-abuse is structurally impossible here.
> What it is not designed against is skimming, and skimming is the actual risk.

**2:00 — they pick a variable name.** _"Who is `d` addressed to?"_ They rename
it.

**That is the win condition, and it happened in the editor, not here.** Worth
saying out loud: this lens's success is measured somewhere it cannot observe.

## Journey 1b — the same learner, on a four-line program

**0:00 — the surface arrives and appears to do nothing.** Their program. No
shelf, because nothing in four lines is worth a whole-program question. No
panel, because they have not pressed anything. No message, because there _are_
questions — four of them — so the surface is not empty and does not say it is.

**0:04.** They look at it. It is their code, uncoloured, with white space beside
it.

**0:09.** They leave.

> ⚠ **This is the worst journey in the document and it is the most likely one**,
> because a learner two months in writes short programs. Every other journey
> here depends on something being visible in the first five seconds; this one
> has nothing, and the lens's entire content is one press away with no sign that
> a press is possible.
>
> It is also the clearest argument that **something must mark the code as
> pressable** — which [`wireframes.md`](./wireframes.md) § What has no wireframe
> shows is in direct conflict with the exercise, because marking where the
> questions are hands over where the interesting code is. The conflict is real
> and this document does not resolve it. **It is sandbox observation 2**, and if
> the running surface confirms this journey, the conflict has to be resolved in
> favour of discoverability — an exercise nobody starts teaches nothing.

## Journey 2 — the learner who presses reveal on everything first

**0:00–0:20.** They open every card on the shelf and press reveal until every
control disappears. Now the surface is a wall of text: nine questions, fully
escalated, none of them read.

Nothing stopped them, and nothing should have. But the surface they now have is
strictly worse than the one they started with, and they made it worse by using
the only affordance it gave them.

> ⚠ **doubt.** This is the failure mode the `disclosure: 'all'` config key
> produces _by design_, arrived at by accident. If a learner can reach it in
> twenty seconds of ordinary button-pressing, the staged default is not staging
> anything — it is adding presses to a destination everyone reaches anyway.
>
> Two candidate answers, and this document picks neither: **(a)** the reveal
> control's copy carries its own brake — not "reveal" but something naming what
> is about to happen ("ask it another way"), so pressing it is a choice about
> the question rather than a request for more; **(b)** the surface does nothing,
> on the ground that a learner who wants the wall of text is entitled to it and
> the ones this lens is for will not do this. (b) is the comfortable answer and
> is probably wrong.

**A third answer is explicitly refused**: a timer, a forced attempt, or any gate
between rungs. See § The control this document considered and refused.

## Journey 3 — the press that resolves nothing, and how much of a program it is

⚠ **This journey has now been corrected twice, and the second correction
over-corrected.** Its original beat had the learner press a semicolon and get
nothing, on the reasoning that no analyzer has anything to say about a
semicolon. A 2026-09-11 revision called that **false**, on the strength of one
program: _"a semicolon resolves 3 questions — it sits inside its statement's
anchor"_ [measured then: the `;` at offset 19 → 3, at offset 78 → 3].

**A semicolon resolves 0, 1, 3 or 5, and which one depends on the statement it
closes** [measured 2026-09-16 over the fixtures published at
[`../README.md`](../README.md) § What a pick resolves]:

| program                             | the semicolon resolves                           |
| ----------------------------------- | ------------------------------------------------ |
| `console.log("hello world");`       | **0** — and it is that program's only dead piece |
| `for (let i = 0; i < 5; i++) { … }` | **0** at all three                               |
| `function greet(name) { … }`        | **0**                                            |
| `x;`                                | 1                                                |
| `const x = 1;`                      | 3                                                |
| the six-line `getData` program      | 3, 5, 5                                          |

⚠ **So the original beat was right on half of these**, and the correction that
called it false was the same generalize-from-one-fixture-family error this
journey is otherwise about. The rule underneath is the one § What a pick
resolves states: a semicolon is inside its statement's anchor **when that
statement carries a question**, and outside every anchor when it does not.

**On this program, almost everything opens something.** Measured over an
82-character program, **2 of 42 elements** resolve no question at all, and both
are the line terminators at statement boundaries.

⚠ **That is this program's property, and an earlier revision of this journey
read it as the surface's** — "every keyword, every operator, every run of
indentation, the comment — opens something". On a `for` loop **half the elements
open nothing**, and the loop header and its braces dominate the dead ones — all
three of its line terminators are dead there too, so the contrast is which
dominates, not which occurs [measured 2026-09-16; see
[`../README.md`](../README.md) § What a pick resolves]. What decides it is
whether the enclosing construct carries a question at all — which is the
catalog's business, not this lens's. **The learner meets both programs.**

**0:15.** They press at the very end of a line, past the last character. Nothing
opens.

**0:18.** They press again, one character to the left, on the `;`. A panel opens
with the statement's questions — ⚠ **on this program.** On a program whose
enclosing statement carries no question the same press opens nothing, and the
learner has now pressed twice into silence.

**0:22.** They press the indentation before a line. A panel opens — the
enclosing block's questions.

> ⚠ **doubt, and it is the inverse of the one this journey used to carry.** The
> old worry was that too much silence would leave the learner pressing into
> nothing. The measured surface has the opposite property: **almost everything
> is pressable and most of it resolves the same set.**
>
> ⚠ **This is the dominant behaviour of the ruled surface, not one risk among
> several**, and an earlier revision of this paragraph said the learner would
> get the same tabs "four times" — which understated it by a factor of three.
> Measured over three programs [2026-09-11]: the longest run of consecutive
> elements resolving the **identical** question set is **10, 6 and 16**, and the
> share of elements sitting in a run of two or more is **90%, 70% and 95%**.
>
> ⚠ **The worst tab strip and the longest dead run are the same place.** On the
> nested program the 16-element run carries a **seven**-question set: the
> learner presses sixteen consecutive things and gets the same seven tabs each
> time. Whether that reads as stability ("this whole construct is about one
> thing") or as a surface that has stopped responding is a running-surface
> question, and it is the second half of sandbox observation 1.
>
> But the fix has a trap in it. Marking which spans are pressable, before any
> press, would tell the learner where the questions are — which is a map of
> where the interesting code is, handed over for free, on a surface whose whole
> point is that noticing is the exercise. **Discoverability and the exercise are
> in direct conflict here**, and Journey 1's first doubt is the same conflict
> seen from the other end. The wire-frames draw the conflict and do not resolve
> it.

## Journey 4 — the pick that resolves eight questions

**0:40.** They press on the `0` in `if (d.length > 0)`.

**Eight tabs appear.** All eight read `clarity`, numbered 1 to 8, in four rows
above one card.

⚠ **An earlier revision of this journey drew three tabs reading `operators`,
`control flow`, `clarity` and called that "the moment the lens is best".** Two
things were wrong with it. Those are `Feature` values and the strip is labelled
by `Category`. And three is not the typical case — measured over every offset of
a nine-line program, **three is that program's floor, five its mode, and eight
occurs** [measured 2026-09-11]. ⚠ **Not the surface's floor**, which is one
[measured 2026-09-16; [`../README.md`](../README.md) § What a pick resolves].

**0:44.** They read the first card: what kind of value `0` is, and what `''`
would have done. Good question.

**0:50.** They look at the strip. Eight identical words. They have no way to
tell what is behind chip 5, and no way to see two cards at once.

> ⚠ **doubt, and it replaces this journey's earlier one as the document's
> arrangement finding.** The pedagogical moment is real and unchanged — a
> character belonging to eight different things at once is something nothing
> else in the curriculum shows. **The chooser is what fails.** The engine emits
> no phrase a learner can read, so the strip cannot say what the doors lead to,
> and the disambiguation only arrives inside the card the learner has already
> committed to opening.
>
> Numbering is the degradation [`../README.md`](../README.md) § The tab strip
> rules. Whether it is usable is **sandbox observation 1**, and the honest
> expectation is that it is not, in which case the fix is upstream: a
> per-question title in the engine.

**0:58.** They press chip 3. The previous card's revealed depth stays where it
was; they come back to it and it is still on rung two.

## Journey 5 — the learner who only reads the shelf

**0:00–3:00.** They never press the code once. They read the three whole-program
cards, escalate two of them, and leave.

**This is a complete and successful session**, and it must not be treated as a
failure. The whole-program questions are the ones about naming consistency,
voice, and what the program is _for_ — which is to say the ones a learner two
months in most needs and is least likely to think to ask.

⚠ Named here because the temptation, when the pick surface is the hard part to
build, is to treat the shelf as the consolation prize. It is not.

⚠ **But an earlier revision drew a build-order conclusion from this journey —
"if the pick surface slipped a phase, this lens would still be worth having" —
and that conclusion is withdrawn.** It rests on the shelf being reliably
populated, and it is not: `const x = 1;` produces four questions and **zero**
whole-program ones [measured 2026-09-11]. A shelf-only lens would be empty on
exactly the programs a beginner brings. This journey is real and valuable; it is
not an argument that the pick surface is deferrable.

## Journey 6 — the learner who does not use a mouse

They navigate by keyboard.

**0:00.** Tab reaches the first shelf card's reveal control. Good. Tab again,
the next. The shelf is ordinary interactive content and behaves.

**0:20 — they try to reach the code.** And here the design has a hole in it.

**"Pick an element" is a pointing verb.** Every description in
[`../README.md`](../README.md) says _press_, _pick_, _the picked span_.

⚠ **An earlier revision said the ruled surface would need two hundred tab stops
on a two-hundred-element program, and that the other surface had no keyboard
path at all. Both are false, and the sibling proves it.** The `quiz` lens
contracts the ordinary composite-widget pattern inside its own editor: _"every
syntax element is a focus target, in source order, **behind a SINGLE stop**;
focus moves between them from there. Activating the focused element picks it …
the same span a click resolves to"_ [read:
[`../../quiz/README.md`](../../quiz/README.md) § UI structure]. One stop, not
two hundred — and it is the **elements** that carry it. ⚠ **The pattern
transfers; the population does not** — the sibling's elements are classified
tokens, this lens's are the input-element tiling, and the two are different
lengths. See the three-way choice below.

> ⚠ **This was the biggest finding in this document. It is a smaller one now:
> the pattern is designed next door and not yet adopted here, rather than
> undesigned.** What stays genuinely open is which sequence the walk steps
> through.
>
> ⚠ An earlier revision said the gap "disqualifies both as drawn" and treated it
> as something that had to be settled before the surface could be chosen. **That
> was wrong about its force.** The way out below is **surface-agnostic** — it
> rescues either shape equally well — so it never discriminated between them and
> never blocked the ruling. It is owed on its own account, not as a tiebreak.
>
> **Three sequences the walk could step through, and none is chosen here.**
>
> ⚠ An earlier revision said an elements-walk "steps through whitespace and
> punctuation that resolve nothing", and a later one called that **false** on
> the strength of one fixture family. **Both were too broad.** On a program the
> catalog covers well, whitespace inside an anchor resolves 3–5 questions and
> only 2 of 42 elements resolve nothing; on a `for` loop, half the stops resolve
> nothing and they are the loop header, not the trivia [measured 2026-09-16]. So
> the elements-walk has **two** costs, and which one dominates depends on the
> program: it is longer than the token-walk and **repeats the same question set
> across consecutive stops**, and on constructs the catalog does not cover it
> steps through dead ground.
>
> - **the input elements** (42 on the probe) — what this lens draws, so pointer
>   and keyboard traverse the same thing. Long, and repetitive.
> - **the classified tokens** (27) — genuine parity with the sibling's walk, but
>   a population this lens does not draw.
> - **the questions** in source order (11) — shortest, never repeats, never
>   lands empty; but the keyboard learner then traverses something the pointer
>   learner cannot see.
>
> ⚠ **An earlier revision also said this walk would oblige the type contract to
> carry a new ordered sequence. It does not — the sequence already exists.** The
> engine sorts its output by source position on every call, so the model is
> already ordered and a question's model index is already a position. What the
> walk actually obliges is narrower and easier to lose: **the partition must
> carry those model indices through the split**, so that the position the walk
> counts and the position reveal state keys on cannot diverge. That is one
> field, it is invisible until it is a bug, and it is recorded at
> [`../README.md`](../README.md) § The partition.

**Also owed and not designed:** what a screen reader is told when a panel opens.
A panel appearing is a change of context announced to nobody today.

⚠ **And the tab pattern is a floor, not the full one.** The DOM contract
specifies `role="tablist"`, `role="tab"` and `aria-selected`; it does not
specify `role="tabpanel"`, `aria-controls`, the id linkage, or roving
`tabindex`. A tab with no associated panel has no announced relationship. The
`quiz` lens defers the same tab-pattern gap — while contracting the _other_
half, an `aria-live` verdict region, under the rule that a live region is worth
only what its text content says [read:
[`../../quiz/README.md`](../../quiz/README.md) § UI structure]. That rule is
pointed at exactly where this lens is heading, so when a panel-open announcement
lands here it is contracted **with its text**. The floor is now recorded in the
DOM contract itself ([`../README.md`](../README.md) § UI structure), not only
here — an attribute the contract omits is one the tests will not assert.

## What this document is asking of the design review

⚠ **Five of the original seven were ruled on 2026-09-11 and are struck below**,
with what they were ruled. What remains is what a running surface has to answer.

**Still open — for the first sandbox checkpoint:**

1. **The skimming risk** (Journey 1, Journey 2). The ladder defends against
   hint-abuse, which cannot happen here, and not against skimming, which can. Is
   the reveal control's copy the brake, or is nothing owed?
2. **Discoverability against the exercise** (Journey 1b, Journey 3). Marking the
   pressable spans teaches where the questions are; not marking them leaves the
   learner in front of what looks like a screenshot. Both cost something real,
   and Journey 1b is the case that makes it urgent.
3. **Whether an eight-chip strip of identical labels is usable at all** (Journey
   4). If not, the fix is upstream — a per-question title in the engine.
4. **Whether silence is the right answer to a press that resolves nothing**
   (Journey 3) — and this is a **first-order** question, not a footnote. ⚠ An
   earlier revision ranked it below its own inverse "noting the measured rarity:
   only 2 of 42 elements resolve nothing". That figure is one program's; on a
   `for` loop **half** the presses hit silence, and on an ordinary function
   declaration **all** of them do [measured 2026-09-16; see
   [`../README.md`](../README.md) § What a pick resolves]. `core.ts` now rules
   the empty result **an ordinary path, not a corner**, and this observation is
   what tests whether the surface reads that way to a learner. **Its inverse is
   also owed**: whether several consecutive presses resolving the identical set
   reads as stability or as a dead surface.
5. **Announcements** (Journey 6). A panel opening is a context change with no
   announcement. What is said, and is it polite or assertive?

**Ruled, and closed:**

- ~~Which pick surface~~ — **the program is drawn as elements**, on the region's
  own precedent for keyboard-native and browser-free-testable controls.
- ~~The keyboard path~~ — **required**, and no longer undesigned: the sibling
  `quiz` lens contracts a single-stop roving walk over its elements. **The
  pattern transfers; the population does not** — its elements are classified
  tokens, this lens's are the input-element tiling. What stays open is which of
  **three** sequences to walk (Journey 6), and all three oblige the partition to
  carry model indices.
- ~~A tab cap~~ — **none**; the strip scrolls. Dropping a co-anchored question
  drops the exercise.
- ~~Whether a persona document is owed~~ — **not owed**, on the ground that
  `'all'` is defined-only in v1 so nothing yet varies by expertise. The reader
  this lens serves is now named in [`../README.md`](../README.md) § Who this
  lens is for, which is what Journey 2's option (b) was leaning on without a
  document behind it.
- ~~Whether the shelf can carry the lens alone~~ — **no.** Measured: a four-line
  program yields zero whole-program questions. See Journey 5.

## The control this document considered and refused

**A gate between rungs** — a forced attempt, a timer, or a "what do you think?"
box that must be filled before reveal unlocks.

It is the obvious answer to Journey 2, and it is refused, because it would make
this the other lens. A box that must be filled is a claim; a claim invites a
verdict; and the moment there is a verdict this is no longer the register where
a human judges. **The open register's whole charter is that nothing here is
graded**, and a gate that cannot grade is worse than no gate — it demands
compliance and then admits it could not tell whether it got any.

The friction this lens is allowed is the friction of a good question, and if
that is not enough friction then the questions are the thing to fix.

## Navigation

- [`wireframes.md`](./wireframes.md) — the sibling twin: what the surface looks
  like at each state, including both candidate pick surfaces drawn side by side.
- [`../README.md`](../README.md) — the lens's specification.
- [`../DOCS.md`](../DOCS.md) — the architectural sketch.
