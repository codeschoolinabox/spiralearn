<!-- cspell:ignore wireframes colour -->

# personas — scheme-drawings

The first third of the user twin. The [README](../README.md) says what this
module draws; this says **who is in front of it and what each of them needs it
to make cheap** — because the demands do not agree, and the shell has one stage
to spend.

This document holds no clock and no screen. A persona that acquires a timeline
has become a journey; one that acquires a position has become a wire-frame. Both
are sibling documents here.

## The claim this document exists to make

**This module has two users, at two removes, and only one of them can be
asked.**

A lens author **composes** the shell and chooses which drawings to offer. A
learner **meets** whatever that choice produced and cannot renegotiate it. The
lens author is reachable — they read the README, they can be told a rule, they
can be given a type error. The learner is not: they get the arrangement, and the
arrangement is the only thing that speaks to them.

So every rule in this module has to decide **which of the two it protects**, and
the answer is not always the same one:

- **Obligation 1** — a skeleton derives from the tree alone — protects the
  **learner**, from an exercise whose answer is readable off the gutters. It is
  enforced against the lens author, who never sees the failure it prevents.
- **The two-level picker's filters** protect the **lens author**, who would
  otherwise offer a source-drawn picture with no source and ship a blank stage.
- **The announcement at a shape change** protects the **learner** directly, and
  is the only rule in the module whose whole output is a sentence a person
  reads.

`spellme` declined to write personas and said why: _"the reader in front of this
lens is the package's, not this lens's"_
([`../../../../../js/lenses/spellme/README.md`](../../../../../js/lenses/spellme/README.md))
— handing the debt upward, where `orchestrate` paid it. **This module cannot
hand it either way.** Its learner is any of the nine lenses' learners, so it is
nobody's in particular; its author is a colleague, not a learner at all. Writing
them down is how the module stops pretending it serves one reader.

## The learner who cannot yet see structure

**What they already believe:** that the parentheses are punctuation — noise to
be got right, the way semicolons are. They count brackets left to right and lose
the count around the third one.

**What they need made cheap:** seeing that the brackets _are_ the structure and
not a notation for it. Nothing about depth, nothing about order, nothing about
how much anything weighs — just that there is a shape in there at all.

**What costs them most:** any picture that must be read in a legend before it
says anything. They are the reason a legend exists **and** the reason a drawing
must be partly legible without one.

**Which drawings serve them:** `rainbow` first, because nothing moves and the
text stays exactly where they typed it — the cheapest bridge between _this is
code_ and _this is a shape_. Then `boxes`, where enclosure is the whole idiom.
`arcs` is the one that makes an unfinished program visibly unfinished.

⚠ **They are also the persona most damaged by an unannounced loss.** A target
that vanishes when the shape changes reads to them as _I did something wrong_,
not as _this drawing cannot show that_.

## The learner who reads Scheme and has never seen a pair

**What they already believe:** that a list is a primitive — `(1 2 3)` is a thing
of three parts, the way an array is. They can write recursive list code by
pattern and cannot say what `cdr` returns without running it.

**What they need made cheap:** the comparison, not either picture. `(1 2 3)` as
a flat three-child node **beside the same source as a right-leaning chain of
pairs**, in the same drawing style, so the difference on screen is the data and
nothing else.

**What costs them most:** two pictures drawn by two different hands. If the cons
cons drawing is prettier, or deeper-shaded, or laid out differently, they learn
cons is _a way of drawing_ rather than a second answer about their source —
which is the exact misconception the shape axis exists to prevent.

⚠ **This persona is why the depth cap is not tuned per shape.** A cons tree is
far deeper and its wash stops carrying information sooner; raising the cap for
one side would make the two pictures differ in the **drawing** as well as in the
**data**, and this learner would read the difference as a property of cons. The
picture is worse and the lesson is right, and that trade is made on their
behalf.

## The lens author

**What they already believe:** that they will need to draw something themselves.
Eleven prototypes believed it, and between them wrote 7,416 lines of chrome
around 4,617 lines of picture and 22+ idioms for the same five widgets.

**What they need made cheap:** _not_ drawing. The shell has to be more
convenient than a `<div>`, or it will not be used, and the rule that it is not
optional is the weakest kind of enforcement — a convention.

**What costs them most:** a contract that makes them think about the shape axis.
They own an exercise, not a grammar. Every path they hand down is in the grammar
they wrote it in, and the re-keying is the shell's job precisely because nine
authors doing it nine times is nine chances to light the wrong cell.

**The one thing they cannot be shielded from:** a drawing that declines to carry
their mark. They are told at the type level where possible and in the README
where not: `icicle` is not offered for shape-matching — they declare that the
lens needs a skeleton from the tree alone, and the picker leaves it out — and a
dot target has no cell under cons, which the shell announces rather than
prevents.

## What this document does not decide

Which lens exists, what any of them asks, and how difficulty is ordered — all
nine lenses' own. This module has no opinion about pedagogy and says so in its
README; the personas here describe **who the picture has to work for**, not what
anyone should be taught.

## Navigation

[`wireframes.md`](./wireframes.md) · [`user-journeys.md`](./user-journeys.md) ·
[`../README.md`](../README.md)
