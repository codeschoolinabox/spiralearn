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
attempt is made. Six journeys, written with a clock. The places where the author
does not believe his own design are marked **⚠ doubt**.

## Journey 1 — first contact

A learner two months into JavaScript. Their code works. They have never been
asked why it is written the way it is, because nobody has had a reason to ask.

**0:00 — the surface arrives.** Their program, whole, plain, and — unusually —
**not coloured**. Below or beside it, a shelf with two or three cards already
open, asking about the program as a whole. Nothing else. No form, no buttons
except the ones on the cards, nothing asked.

The first thing the lens communicates is that it wants nothing from them.

> ⚠ **doubt, and it is the first one.** A surface that asks nothing may read as
> a surface that _does_ nothing. The learner arrived from a phase panel and got
> what looks like their code with some text next to it. **Nothing on the initial
> render says "this code is pressable."** Un-colorized makes it worse, not
> better: colour is the ordinary signal that a code view is a live thing rather
> than a screenshot, and this lens has deliberately spent that signal elsewhere.
> The wire-frames owe an answer and do not confidently have one.

**0:10 — they read a shelf card.** "This program uses `var` in one place and
`let` in three. What does the inconsistency tell a reader?" They had not
noticed. They go and look at the code.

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

## Journey 3 — the pick that resolves nothing

**0:15.** They press in the whitespace between two statements. Nothing opens.

They press again, on the semicolon. Nothing opens — no analyzer had anything to
say about that semicolon.

**0:22.** They press on a keyword and a panel opens.

Three presses, two of which did nothing, and no explanation was given for
either. The surface's answer to "why did nothing happen?" is currently
**silence**.

> ⚠ **doubt.** Silence is right for whitespace — nothing is there. It is
> arguably wrong for the semicolon, which is a real element the learner
> deliberately aimed at. From where they sit those two presses are identical
> events, and the lens knows they are not.
>
> But the fix has a trap in it. Marking which spans are pressable, before any
> press, would tell the learner where the questions are — which is a map of
> where the interesting code is, handed over for free, on a surface whose whole
> point is that noticing is the exercise. **Discoverability and the exercise are
> in direct conflict here**, and Journey 1's first doubt is the same conflict
> seen from the other end. The wire-frames draw the conflict and do not resolve
> it.

## Journey 4 — the pick that resolves three questions

**0:40.** They press on the `<` inside `for (let i = 0; i < items.length; i++)`.

Three tabs appear: **operators**, **control flow**, **clarity**. Three different
questions, all true of the character they pressed, at three different sizes —
the comparison, the loop's condition, the loop itself.

The first is selected. They read it, then notice the other two.

**This is the moment the lens is best**, and it is worth naming why: the learner
just discovered that one character belongs to three different things at once.
Nothing else in the curriculum shows that as directly.

> ⚠ **doubt.** Three tabs is the good case. The design permits more, and nothing
> caps it. A press deep inside a nested expression inside a callback inside a
> loop could plausibly resolve five or six, and a six-tab strip over a card is a
> different and much worse object than a three-tab one. **Whether a cap is owed
> — and if so whether the overflow is dropped, collapsed, or scrolled — is not
> settled**, and the wire-frames draw only the three-tab case honestly.

**0:55.** They press the **clarity** tab. The operator card's revealed depth
stays where it was; they come back to it and it is still on rung two.

## Journey 5 — the learner who only reads the shelf

**0:00–3:00.** They never press the code once. They read the three whole-program
cards, escalate two of them, and leave.

**This is a complete and successful session**, and it must not be treated as a
failure. The whole-program questions are the ones about naming consistency,
voice, and what the program is _for_ — which is to say the ones a learner two
months in most needs and is least likely to think to ask.

⚠ Named here because the temptation, when the pick surface is the hard part to
build, is to treat the shelf as the consolation prize. It is not. If the pick
surface slipped a phase, this lens would still be worth having.

## Journey 6 — the learner who does not use a mouse

They navigate by keyboard.

**0:00.** Tab reaches the first shelf card's reveal control. Good. Tab again,
the next. The shelf is ordinary interactive content and behaves.

**0:20 — they try to reach the code.** And here the design has a hole in it.

**"Pick an element" is a pointing verb.** Every description in
[`../README.md`](../README.md) says _press_, _pick_, _the picked span_ — and one
of the two candidate surfaces resolves a pick from **screen coordinates**, which
a keyboard does not have. Under that option there is no keyboard path to the
element-scoped questions at all, and the learner reaches the shelf and nothing
else. Under the other option every drawn span is a real element and can be
focusable — but a program of two hundred spans is two hundred tab stops, which
is not a usable path either.

> ⚠ **This is the biggest finding in this document, and it is not a doubt — it
> is a gap.** Neither candidate surface has a keyboard story, and the two fail
> differently: one cannot be reached at all, the other can only be reached
> unusably. **A keyboard path is a requirement, not an enhancement**, and it is
> the one consideration in this document that the design review can settle on
> paper rather than at a running surface, because it is structural.
>
> Sketched, not chosen: a roving-tabindex walk over the **questions** rather
> than the characters — next question, previous question, in source order —
> which makes the element-scoped set reachable in as many presses as there are
> questions and gives the pointing learner a second way in as a bonus. Note what
> it implies: **the questions themselves become an ordered sequence with a
> position**, which is a state this lens does not currently have and which the
> type contract would need to carry.

**Also owed and not designed:** what a screen reader is told when a panel opens.
A panel appearing is a change of context announced to nobody today.

## What this document is asking of the design review

1. **The skimming risk** (Journey 1, Journey 2). The ladder defends against
   hint-abuse, which cannot happen here, and not against skimming, which can. Is
   the reveal control's copy the brake, or is nothing owed?
2. **The keyboard gap** (Journey 6). Structural, settleable on paper, and
   currently unanswered under both candidate surfaces. **Ruling this may add a
   position to the type contract**, so it is owed before the types lock.
3. **Discoverability against the exercise** (Journey 1, Journey 3). Marking the
   pressable spans teaches where the questions are; not marking them leaves the
   learner pressing into silence. Both cost something real.
4. **A tab cap** (Journey 4). Is one owed, and what happens to the overflow?
5. **Whether silence is the right answer to a pick that resolves nothing**
   (Journey 3), and whether the semicolon case differs from the whitespace one.
6. **Announcements** (Journey 6). A panel opening is a context change with no
   announcement. What is said, and is it polite or assertive?
7. **Whether the shelf can carry the lens alone** (Journey 5) — which, if yes,
   is an argument about build order rather than about design.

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
