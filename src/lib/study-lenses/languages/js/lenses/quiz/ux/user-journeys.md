# user journeys — quiz

The user twin for this lens: an account of the learner in front of it, written
from where they sit. Not a specification — [`../README.md`](../README.md) is
that. This document exists so the thing most likely to be wrong about this lens
can be wrong on paper first.

**Two things are most likely to be wrong, and they are different in kind.** The
**pacing** risk is that this surface has three separate memories with three
different lifetimes — a verdict that dies when the learner looks elsewhere,
mastery that does not, and a staged selection that dies on almost anything — and
a learner holds none of that in their head. They will find out what persists by
losing something. The **arrangement** risk is that one element can carry four
independent visual signals at the same time, on a program the lens has
deliberately stripped of syntax colour, and nothing on paper proves a person can
read four.

So the journeys below are written with a clock, and the places where the author
does not believe his own design are marked **⚠ doubt**.

Seven journeys. Five learners at the surface, one who does not use a mouse —
that one is here because the sibling family's twins found a package-wide
keyboard defect by having it, and dropping it now would be unlearning that — and
one who never reaches the surface at all.

The program the first five are looking at:

```js
let count = 0;
count = count + 1;
```

## Journey 1 — first contact

A learner who writes JavaScript and has never been asked to name a piece of it.
They opened this lens because the label said _answer for each element_.

**0:00 — the surface arrives.** Their two lines, exactly as they wrote them, in
plain black on white. **Nothing is coloured**, and this is the first thing that
strikes them, because every editor they have ever used colours code. There is no
panel, no question, no instruction — just their program, and the sense that it
is waiting.

**0:04 — they click `count` on the first line.** It highlights. A panel opens
beside it with one question: _what kind of syntax element is this?_ and five
choices.

They pick **identifier**. The panel says correct, and explains what an
identifier is in the machine's own terms. And underneath the word `count` —
**both** of them, the one they clicked and the one on the second line — a faint
dotted underline appears.

**That underline is the whole design in one moment.** They answered about one
word and two words changed. Nobody told them the two `count`s were the same
thing; the surface just said so.

> ⚠ **doubt, and it is the largest one here.** That moment only works if the
> learner **notices** the second underline. It is a dotted line under a word on
> a different line, appearing at the same instant as a verdict panel opens
> beside the first one — which is where their eyes are. The sibling family's
> twin records exactly this failure mode, that "a learner watching their success
> land is not looking at" the standing evidence. Here the standing evidence
> **is** the lesson, and it appears where they are not looking. Nothing in the
> arrangement solves this, and the obvious fix — animating it — is the one thing
> this lens family has consistently refused.

**0:20 — they click `let`.** Same question shape, different element. Correct
again. `let` gets its own faint underline; the two `count`s keep theirs and do
not change, because `let` is a different group.

> ⚠ **doubt.** By the fourth element the category question is a lookup rather
> than a question — the sibling lens's twin says the same of its own claims six
> through fifteen, and it is true here too. What saves it, if anything saves it,
> is that this lens does **not** ask one question per element: the elements
> carry different questions, and
> [§ Journey 2](#journey-2--one-element-three-questions) is where the learner
> discovers that. But nothing on the surface tells them to go looking, and a
> learner who clicks four identifiers in a row meets four identical questions
> and closes the lens. **What the design owes is a reason to click something
> that is not a name**, and nothing draws one.

## Journey 2 — one element, three questions

**0:45 — they click the `count` on the second line**, expecting the same
question.

There are **tabs** — three of them, labelled `1`, `2`, `3`. Tab `1` is selected
and it is the category question again. But there are two more.

**They read the labels and learn nothing**, which is deliberate. A tab that said
_what does this name do here?_ would tell them this element is being used rather
than declared, which is the answer to a question on another tab. So the labels
say `1`, `2`, `3` and the only way to find out is to look.

**0:55 — they select tab `2`.** _Is this name being read, or written?_ They
answer, correctly, and get a second underline group.

> ⚠ **doubt, and it is about what the tabs cost.** Three numbered tabs is a
> small, unlabelled menu on a surface that has just taught the learner that
> clicking things reveals questions. A learner who answers tab `1` and moves on
> never learns tabs `2` and `3` existed — and there is no indication anywhere
> that they were left unanswered. The mastery underlines are per **group**, not
> per question, so an element with two questions answered and one ignored looks
> exactly like one with three answered. **The surface cannot currently say "you
> have not finished here"**, and whether it should is a real question this
> document cannot settle.

**1:10 — they switch back to tab `1`.** Their earlier verdict is still there,
under the right prompt. They switch to `3` and back to `2`; each tab remembers
its own answer.

**That is worth having and it is invisible.** A learner never notices a thing
that does not go wrong.

## Journey 3 — the click that is suddenly an answer

**1:20 — tab `3` is the one that is different.** Its prompt says: _click where
this variable was declared._ There are no choices. There is a **Confirm**
button, greyed, and a **Cancel** beside it.

**The program has changed.** The highlight on the element they picked is gone,
and something about the surface says it is waiting for them.

**1:25 — they click `count` on the first line.** A box outline appears around
it. Confirm is now live and says how many they have selected.

**They press Confirm.** Correct.

> ⚠ **doubt, and it is the sharpest interaction risk in the lens.** Four seconds
> ago, clicking a word in the program **picked** it and opened a panel. Now the
> same gesture **is an answer**. The only thing that changed is which tab is
> selected, and the only signal is a data attribute and whatever the arrangement
> does with it. A learner who selects tab `3` to read it, then absent-mindedly
> clicks elsewhere in their program, has just staged an answer.
>
> The design mitigates this in the one place that matters: **staging is not
> grading.** A stray click stages a span and nothing else happens — no verdict,
> no mark against them — and Cancel is visible the whole time. That is why the
> substrate stages rather than grading on the answering click, and it is the
> right call. **But it does not make the mode change legible; it makes the mode
> change survivable.** Those are different, and the wireframes are where the
> first has to be earned.

**1:40 — they try to re-answer.** They click `count` again and it **picks** —
tabs reopen, verdicts gone. The question they just answered is answerable again
from the top.

> ⚠ **doubt.** That is coherent and it is not what they meant to do. They wanted
> to try again; they got a fresh start on all three questions, and the verdict
> they were proud of on tab `2` is gone. **Re-picking as the retry mechanism is
> stated in the contract and is not visible on the surface.** No control says
> "try again", so the learner invents one and it costs more than they expected.

## Journey 4 — the gesture that credits everything

**2:00.** They click `count` again and find a question they have not seen:
_click every occurrence of this variable._

**They click all three.** Each gets a box outline. Confirm says three selected.
They press it.

**Correct — and the underlines everywhere get denser at once.** Not just the
group they answered: several groups step together, because occurrences of one
variable are the same idea asked in several places.

**This is the best moment the lens has**, and it is the one the whole grouping
mechanic exists to produce: one gesture, and a claim about sameness pays out
across everything that shares it.

> ⚠ **doubt, and it is a fairness question rather than a design one.** A learner
> who gets this one right is credited for questions they never answered. That is
> intended — the sameness claim genuinely is the harder thing to know — but it
> means the accrual channel does not mean "you have answered this" and never
> did. It means "this group has been earned", which is a subtler statement than
> a learner will read off an underline. **The surface says nothing about which
> credit was earned directly and which propagated**, and whether it should is
> open.

⚠ And the asymmetry is invisible: a peer group that carried an **outstanding
mark** keeps it through this, because a mark is cleared only by answering that
peer's own question. So a learner can watch an underline get denser while an
overline stays put on the same word, with nothing explaining why.

## Journey 5 — getting it wrong

**2:30.** They click `=` on the second line and guess **operator** — correct —
then on tab `2` they guess wrong.

**The word gets an overline.** The underline it already had **does not change**.

> This is the design's clearest pedagogical position and it is worth stating
> from the learner's seat: **being wrong does not take anything away.** The
> outstanding mark says there is something here to come back to; it does not
> confiscate what was already understood. A learner who has watched other tools
> deduct points will read this correctly only if the two channels are visibly
> **independent** — and if they are not, the message inverts into "I lost
> something", which is the one reading this design exists to prevent.

**2:40 — they re-pick and answer that question correctly.** The overline clears
and the underline gets denser.

> ⚠ **doubt, on the arrangement rather than the rule.** An underline and an
> overline on the same word, in the same inherited colour, on a program with no
> syntax colour at all — plus, while armed, a box outline, plus the picked
> element's background. That is four treatments on one word and this document
> cannot tell you whether a person can read four. **It is the single most
> important thing for a running surface to answer**, and
> [§ Journey 3](#journey-3--the-click-that-is-suddenly-an-answer)'s mode problem
> is a second claimant on the same visual budget.

## Journey 6 — the learner who does not use a mouse

They arrive by keyboard, and **this is the journey the design has thought least
about.**

The panel is fine: tabs are buttons, options are buttons, Confirm and Cancel are
buttons. Tab and press. Nothing positional.

**The program is not fine.** Picking an element is a click at a coordinate, and
that is the only way in. A learner who cannot click cannot pick, so they cannot
reach a single question — and the code-gesture questions are worse, because
answering those is also a click at a coordinate.

> ⚠ **This doubt was raised here and ANSWERED at the design gate** (human ruling
> 2026-09-10). The elements are already a sequence with boundaries, so making
> them focusable in order was a known shape rather than an invention — the
> sibling lens over the same program walks a position through exactly such a
> sequence. The DOM contract now carries focusability in source order and an
> activation that resolves to the span a click would, so **the journey above
> describes a surface this lens no longer contracts.**
>
> **What is still open is what a learner SEES when an element is focused**, and
> that is a genuine arrangement question the wireframes do not draw: focus is a
> fifth treatment on a surface already budgeting four, and it lands on the same
> elements they do. Reaching an element is solved; showing which one you reached
> is not.

**The verdict, at least, is announced.** The verdict region is a live region
carrying the explanation as its own text, so a learner who answers in the panel
is told the outcome and the reason without seeing either. ⚠ That pairing is the
thing to check rather than assume: the family already has one recorded instance
of a live region contracted with **no text content**, which therefore announces
nothing at all. A live region is only as good as what is inside it.

> ⚠ **doubt, and it is what the verdict's announcement makes visible by
> contrast.** **The mastery change is announced to nobody.** A correct answer
> deepens an underline under every element sharing that group — on a different
> line, sometimes several — and that is the lens's actual lesson, the thing
> Journey 1 calls the whole design in one moment. It has no live region, no
> attribute, and no text anywhere. So a learner using a screen reader gets the
> verdict and misses the propagation, which is to say they get the feedback and
> miss the teaching. Nothing here is designed for it, and it is a harder problem
> than the verdict was: what would it even say — how many elements changed, or
> which?

⚠ **One thing carried over from the family's findings rather than
rediscovered.** In a default macOS Safari **no** button is reachable at all
until a preference is changed, which is package-wide and not this lens's defect.

## Journey 7 — the learner who flips a switch and loses the lens

**They are two minutes in and doing well.** Four elements answered, underlines
spreading. Beside the lens is the host's control for how the program is read —
module or script — and they flip it, either to see what happens or because they
were told to.

**The lens is gone.** Not empty, not disabled, not explaining itself: absent
from the tray. This lens describes module semantics only, and the gate is the
whole refusal channel, so a program it cannot serve produces no surface at all —
and their mastery went with the mount.

**Nothing here is a bug.** The gate is right to decline, and a declining lens is
right to be invisible. But from where the learner sits, a setting they changed
made a study tool disappear and took their work with it, and nothing on the
screen connects those two facts.

> ⚠ **doubt, and it is the one this twin was written last to catch.** What a
> learner meets in that state is the host's own empty-station copy, which
> **belongs to the orchestrator** and is not this lens's to write —
> [`the lens's own contract says so`](../README.md). So the whole burden of
> explaining a decline this lens caused falls on a caption written by someone
> who does not know why. That is a real seam, not a failure of this document,
> and naming it is the most the twin can do. ⚠ Note that the sibling family has
> the same seam and its README already records that a second lens does not fix
> it.
>
> The narrower question this twin **can** ask: should a learner be able to lose
> accrued mastery to a setting toggle with no warning? Disposable practice says
> yes and says it deliberately — nothing here persists, and pretending otherwise
> would be a different product. But "disposable" was reasoned about a learner
> **leaving**, not a learner **flipping a switch beside the thing they are
> using**, and those are not obviously the same act.

## What this document is asking of the design review

1. **Four treatments can land on one element at once** — the picked background,
   the accrual underline, the outstanding overline, the staged box — on a
   program with no syntax colour. Whether a person can read four is the single
   most important thing a running surface must answer.
2. **The mode change is survivable but not legible** (Journey 3). Clicking the
   program means two different things depending on which tab is selected, and
   the only carrier is an attribute. Staging-not-grading makes a mistake
   harmless; it does not make the state visible.
3. **The propagating underline appears where the learner is not looking**
   (Journey 1). It is the lens's best moment and its delivery is unsolved.
4. **Nothing says a question was left unanswered** (Journey 2). Mastery is per
   group, so a partly-answered element is indistinguishable from a finished one.
5. **Re-picking is the retry and no control says so** (Journey 3). The learner
   invents a retry and it costs them the pick's other verdicts.
6. **Propagated credit is indistinguishable from earned credit** (Journey 4),
   and the outstanding-mark asymmetry that rides with it is unexplained on the
   surface.
7. **Picking requires a pointer** (Journey 6). This one is a defect rather than
   a risk, and the fix is a contract change: the elements are already an ordered
   sequence, and the sibling lens already walks one. ⚠ **The design review
   should settle it now rather than later**, because the DOM contract is about
   to be written down and adding a focus order to a contract afterwards is
   exactly the kind of change a Phase 0 exists to front-load. Settling it does
   not require settling the arrangement.
8. **The mastery change is announced to nobody** (Journey 6). The verdict is —
   its region is live and carries text — so what a screen-reader learner gets is
   the feedback without the teaching.
9. **A setting toggle makes the lens vanish and takes the learner's mastery with
   it** (Journey 7), and the copy that would explain it belongs to the
   orchestrator rather than to this lens. Two questions ride on it: what that
   caption should say when the decline is this lens's, and whether disposable
   practice was ever reasoned about a learner flipping a switch rather than a
   learner leaving.

Items 1 through 6 are the shape of an exercise that asks a lot on a small
surface, which is what a design review is for. **Items 7, 8 and 9 were
different** — each named something a learner cannot work around. Item 7 has been
settled into the contract; item 8 is open and cheap; item 9's fix is not in this
module at all.

## The control this document considered and refused

Every doubt about tabs — that their labels say nothing, that a learner can miss
two of three questions, that selecting one silently changes what a click means —
is answered at once by **showing every co-anchored question at the same time**,
stacked in the panel rather than behind tabs. No hidden questions, no selection,
no mode that depends on which tab is active. Naming it is owed, because a twin
that raises three doubts one arrangement resolves and never mentions that
arrangement has not finished its analysis.

**It is refused, and the ground is the one thing the tabs are actually for.**
Questions co-anchored on one element leak each other's answers: a question
asking what kind of element this is sits beside one whose prompt names the
answer. Tabs exist to show exactly one prompt at a time, and the neutral labels
exist so the tab list itself does not leak. Stacking them puts every answer on
screen at once and the exercise stops working.

The sub-option — stack them but reveal each prompt only on expansion — is the
tabs again with more chrome, and is recorded so it is not re-proposed as new. If
the missed-questions problem is worth solving, **a mark on the tab list showing
which tabs have been answered this pick** is the shape to try first, because it
leaks nothing.

## Navigation

- The lens: [`../README.md`](../README.md) — what it is and what it teaches.
- Its sibling twin document: [`wireframes.md`](./wireframes.md) — the
  arrangement these journeys move through.
