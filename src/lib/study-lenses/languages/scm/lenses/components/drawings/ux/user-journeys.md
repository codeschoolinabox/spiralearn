<!-- cspell:ignore wireframes icicle skyline scrub colour -->

# user journeys — scheme-drawings

The temporal half of the user twin. [`wireframes.md`](./wireframes.md) says
where things sit; this says **in what order a person meets them, and what each
wrong turn earns** — because the pacing is where this module's disclosure rules
either pay off or do not.

**Scope.** These are journeys **across** the library, not inside any one
drawing: choosing a picture, changing the shape, going in and coming back out.
What happens **within** one picture belongs to that drawing's own wire-frames.

**One claim the journeys rest on:** every collapse in the shell is a bet that a
learner will open it **when they need it and not before**. A journey that ends
with somebody stuck behind a shut disclosure is that bet losing, and three of
the five below exist to check it.

## Journey 1 — first contact, and the legend that is shut

A learner who cannot yet see structure in parentheses opens their first Scheme
lens.

1. They see **one sentence** and **one picture**. Nothing else is open.
2. The picture is `rainbow` — their source, exactly as they typed it, in
   colours. **Nothing has moved.** This is the cheapest possible bridge between
   _this is code_ and _this is a shape_, and it is deliberately the default for
   a lens whose learners are new.
3. They notice the colours change at the brackets. They do not know why.
4. They open **how to read this**. The legend is three lines and a swatch.
5. They close it and do not open it again.

**What this journey is checking:** that step 3 happens **before** step 4 — that
the picture provokes the question the legend answers. A drawing that says
nothing at all until its legend is read has failed this journey, and it is the
reason a legend is _a few lines, not documentation_.

⚠ **The failure mode, and it is real.** If the learner reaches step 3 and does
**not** open the disclosure, they stare at a coloured block. The shell cannot
detect this. The mitigation is arrangement only: **help is the last strip and
its label is a question-shaped phrase**, not the word "help".

## Journey 2 — the shape toggle, which is the whole lesson

A learner who reads Scheme fluently and has never drawn a pair.

1. They are looking at `(1 2 3)` in `boxes`: **one box holding three marks**.
2. They open **controls** — because a lens told them to, or because they are
   exploring.
3. The top row says **shape**, with two choices. They press **cons**.
4. The stage redraws. Same drawing, same colours, same depth wash: **three boxes
   nested inside each other.**
5. They press **elements**. Back to one box holding three marks. They press cons
   again. They do this four or five times.

**Step 5 is the journey.** The learning is in the _flicker_, not in either
picture, and it only works because **the drawing did not change — only the data
did.**

⚠ **This is why the depth cap is not tuned per shape.** A cons tree is far
deeper, its wash stops carrying information sooner, and the cons picture is
genuinely worse to look at. Raising the cap for cons alone would make the two
sides differ in the **drawing** as well as in the **data**, and this learner
would read the difference as a property of cons. **The picture is worse and the
lesson is right**, and the trade is made here, on purpose, in the open.

**What the learner does next, and the module must survive it:** they switch to
`pairs`. Box-and-pointer is disabled under elements and enabled under cons, so
the roster changes as they toggle. The entries **grey out rather than
disappear**, so the row does not reflow under their hand.

## Journey 3 — the picture does not fit, and focus is the way in

1. A learner opens a five-line definition in `pairs`. The cdr chain measured
   **994px** on `(define (fact n) …)`; the picture runs off screen.
2. They can see the left end of the chain and nothing else. **Nothing tells them
   the rest exists.**
3. They click a car cell. The shell crosses the click back to the path the lens
   knows, and the lens sets a **focus**.
4. The stage redraws showing **only that subtree**, and a **trail** appears
   above it: `whole source › form 1 › head`.
5. They read the subtree. They click **whole source**. They are back.

**Step 4 is the load-bearing one, and step 5 is what makes step 4 permissible.**
Drawing one subtree is information hiding; drawing one subtree with no way back
is a learner stranded inside a program they cannot see. **The trail is not
decoration** — it is the precondition for offering focus at all.

⚠ **Step 2 is an open weakness and is not solved here.** The overflow is visible
only as a picture that stops. A learner who does not already know that focus
exists has no prompt to reach for it. This is the drawing's known weakness,
recorded in [`../pairs/README.md`](../pairs/README.md), and the journey does not
pretend the trail fixes it.

## Journey 4 — the mark that could not cross

The journey that exists because of one rule.

1. A lens asks the learner to locate the **dot** in `(1 2 . 3)`. The target is
   marked in `boxes` under the elements shape: the dot is an ordinary leaf and
   the mark sits on it.
2. The learner, exploring, presses **cons**.
3. The cons grammar consumes the dot as **syntax** and gives it no node. The
   mark has nowhere to go.
4. **The shell says so**, in the feedback strip, naming the drawing and the
   shape: _the target was a dot, which boxes, in the cons shape, has no cell
   for._
5. The learner presses **elements**. The target is back — the lens never lost
   it: it kept the mark in the elements grammar it wrote, and the shell crosses
   it afresh for whichever shape is on screen.

**Step 4 is an obligation, not a courtesy.** Measured: **111 paths translate
(98.2%), 2 are declined, 0 are wrong**. A declined mark is **dropped, never
guessed** — a mistranslated mark puts the target on the wrong cell _silently_,
which is worse than an absent one.

**But a silently absent one is the same failure wearing a different coat.** The
learner cannot distinguish _this drawing cannot show that_ from _I did something
wrong_, and the first persona defaults to the second. **Without step 4 this
journey ends in a learner doubting themselves over a correct answer.**

## Journey 5 — the lens author, who is also a user

Not a learner. The person composing a lens, meeting this module for the first
time.

1. They have a tree and a question. They read [`../README.md`](../README.md).
2. They reach for a `<div>`, because eleven prototypes did.
3. The shell has to be **more convenient than the `<div>`** at exactly this
   moment, or it loses. They pass content — a sentence, a status line, a
   feedback object — and the six regions appear.
4. They declare two knobs. The shell draws them. They never write a control.
5. They hand down some marked paths. **They do not think about the shape axis at
   all** — the shell re-keys everything they passed, and crosses every click
   back before it reaches them.

**Step 5 is where this module earns its existence.** The author owns an
exercise, not a grammar. Nine authors each re-keying paths by hand is nine
chances to light the wrong cell, and the measurement that prompted the shell —
22+ idioms for the same five widgets — is what nine hand-rolled versions of
anything looks like.

⚠ **The one thing this journey cannot shield them from.** Two constraints used
to be ones they must simply be told. One is now enforced: **`icicle` must not be
offered for a shape-matching exercise** (its geometry comes from spans, so the
real tree is spottable by its gutters), and the author declares that the lens
needs a skeleton from the tree alone, so the picker never offers it. The other
cannot be: **a dot target has no cell under cons**. It is in the READMEs, and it
is announced when it happens rather than prevented.

## What this document is asking of the design review

Three things, in order of how much they would cost to get wrong:

1. **Is Journey 1 step 3 real?** The whole collapsed-by-default arrangement
   rests on a picture provoking the question its legend answers. If it does not,
   help should be open by default for a first mount and the anatomy changes.
2. **Is Journey 4's sentence enough?** It is the module's only direct address to
   a learner. If a sentence in the feedback strip is not enough to stop the
   self-doubt, the mark needs a visible residue on the stage — a ghost of its
   own — and that is a change to the contract's types, not a copy change.
3. **Journey 5 step 3 is a convention, not a mechanism.** Nothing stops a lens
   author from rendering their own frame. If the review thinks the convention
   will not hold across nine lenses, the shell needs a mechanism, and it does
   not have one.

## Navigation

[`personas.md`](./personas.md) · [`wireframes.md`](./wireframes.md) ·
[`../README.md`](../README.md)
