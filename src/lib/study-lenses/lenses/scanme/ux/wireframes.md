<!-- cspell:ignore scanme spellme wireframes IdentifierName Punctuator -->

# wireframes — scanme

The spatial half of the user twin. [`../README.md`](../README.md) says what each
region holds; this says where it sits and why, because the arrangement is
carrying the pedagogy here rather than merely presenting it.

**One claim the whole layout rests on:** the program is drawn **once** and never
redrawn. Every character stays in the column it started in, for the whole
session. What changes is how each one looks — and because nothing moves, a
learner can trust that a character which now looks spent is the same character
they were reading a moment ago.

⚠ **This is the arrangement risk, stated up front.** `spellme` spreads three
fates across three regions — a tape, a token tape, a jar — so a character's fate
is legible from **where it is**. This lens has one region and no destinations,
so a fate has to be legible from **how it looks**, and it has to be legible
_simultaneously_ with a standing. Three fates times a **binary** standing is six
states in one strip of text, plus a treatment for whichever element is current.
(An earlier revision had a three-valued standing and therefore nine; making
standing binary and letting `aria-current` carry the singleton is the cheapest
third this risk has lost.) Whether that is readable is the question this
document exists to worry at, and it is not settled below.

## Fresh mount — position 0

```text
+------------------------------------------------------------+
|  scanme                                                    |
+------------------------------------------------------------+
|                                                            |
|  const x = 1; // hi                                        |
|                                                            |
|  nothing has been read yet                                 |
|                                                            |
+------------------------------------------------------------+
|                                        [ step forward > ]  |
+------------------------------------------------------------+
|  the three fates                                           |
|    solid    became a token                                 |
|    dotted   set aside, and kept                            |
|    hatched  evaporated                                     |
+------------------------------------------------------------+
```

⚠ **The caption inside the frame is this document's prose, not a region.** No
`data-*` hook carries "nothing has been read yet", and the DOM contract has no
place for it. It is drawn here to say what the state _is_; whether the surface
should say so out loud is an open question for a running surface, and inventing
a region for it in ASCII would be exactly the move these frames refuse
elsewhere.

**The program is plain.** Not greyed, not dimmed, not "pending" — plain, exactly
as the learner wrote it. On a **whole** reading, position 0 is the only state in
which this surface shows no reading at all, and it is the baseline every later
state is read against. ⚠ On a **partial** reading it is not: the unaccounted
read and the remainder belong to the account rather than to the position, so
they are drawn at position 0 too — and on a program whose extent is 0 they are
all there is to draw.

**There is no back control**, because there is nowhere to step back to. It is
absent rather than disabled: presence is the state, as everywhere else in this
family.

**The legend is open**, not collapsed. `spellme` draws this contrast
deliberately — its own legend is open because it "explains the answer
vocabulary, which they cannot [ignore]", while its fates panel is a collapsed
`<details>` because "a learner can play without the destinations". Here the
destinations **are** the content: a learner who cannot tell hatched from dotted
is looking at a coloured-in program and learning nothing. So the fates get the
open treatment `spellme` gives its vocabulary.

> ⚠ **doubt.** A legend the learner must consult on every element is a legend
> that has failed. The three fates want to be self-evident from the drawing —
> evaporated should _look_ gone, set aside should _look_ kept — and if they
> were, the legend would be a courtesy rather than a dependency. Whether that is
> achievable in text styling alone is a running-surface question.

## Mid-walk — position 6

```text
+------------------------------------------------------------+
|                                                            |
|  const x = 1; // hi                                        |
|  =====~=~=~                                                |
|                                                            |
|  = became a token   ~ evaporated   : set aside             |
|  ? read, no fate     . reached by nothing                  |
|  (blank = the scanner has not read it yet)                 |
+------------------------------------------------------------+
|  [ < step back ]                       [ step forward > ]  |
+------------------------------------------------------------+
```

The row of markers under the source is **notation for this document only** — it
is not a second row on the surface. The real surface carries the state on the
characters themselves.

⚠ **Both marker rows in this document are DERIVED, not typed.** An earlier
revision hand-drew them and got three of twelve markers wrong in this frame
alone, each one inverting the exact distinction the lens exists to teach — a
space drawn as a token, an identifier drawn as evaporated. They are now produced
by running acorn over the source with the same options
`languages/js/embodiments/js/derive-tokens.ts` passes and colouring each element
by its fate. **Recompute them; do not edit them by hand.** The ten elements of
this source are `const` · `" "` · `x` · `" "` · `=` · `" "` · `1` · `;` · `" "`
· `// hi`, so position 6 has read through the space after `=` and everything
from `1` onward is untouched.

**Both controls are present**, because there is somewhere to go in both
directions. The forward control disappears at the end of the walk and the back
control at position 0; neither is ever greyed out.

**The current element is the one most recently read**, not the one about to be.
That is what makes a press feel like an answer rather than a prompt: you press,
and the thing you pressed for is what lights up.

> ⚠ **doubt.** The current element needs to be distinguishable from the other
> already-read elements **as well as** carrying its own fate, which is a fourth
> visual dimension on a strip that already has two. An outline or an underline
> is the obvious answer and it collides with whatever hatching the evaporated
> fate uses.

## The moment the whitespace goes

```text
       before                          after
  const x = 1;                    const x = 1;
       ^                               ^
  the space is plain              the space is hatched,
  and unread                      and still occupies its column
```

**This is the lens working, and it is one press.** The space did not move, did
not vanish, and did not go anywhere that could account for it. It is marked as
having evaporated while remaining exactly where it was written.

**That is the whole argument for drawing in place**, and it is inherited from
`spellme`'s own twin, which reaches the same conclusion and then records that it
cannot deliver on it: "a deleted character is gone and proves nothing; a dimmed
one that appears in no container below is the evidence" — followed by the doubt
that its learner "is not looking at it". Here they are.

> ⚠ **doubt.** A hatched space is a very small drawing. Hatching reads on a run
> of five spaces and may read as nothing at all on one. If the single-space case
> is illegible, the lens's central moment is illegible, and the fallback —
> making the space visibly a symbol — changes the characters on screen, which
> this arrangement's whole claim forbids.

## A comment, set aside in place

```text
  const x = 1; // hi
               :::::
               set aside, and kept
```

Dotted rather than hatched, and **not moved to a jar**, because there is no jar
here. `spellme` earns its jar by having somewhere for claimed elements to fall;
this lens has nowhere for anything to fall, so "kept" has to be drawn rather
than located.

> ⚠ **doubt, and it is the one place this lens is plainly weaker than its
> sibling.** `spellme`'s jar "stays visible and is never emptied", so at the end
> of a session a learner can see everything the scanner set aside, collected.
> Here the set-aside elements stay scattered through the source in their
> original positions, and there is no view that gathers them. The counter is
> that gathering them is exactly the move this lens refused — but "we refused it
> on principle" is not the same as "the learner loses nothing".

## The stop — a program that does not lex

```text
+------------------------------------------------------------+
|                                                            |
|  const x = 1; "                                            |
|  =====~=~=~==?.                                            |
|                                                            |
|  = token  ~ evaporated  : set aside                        |
|  ? read, no fate        . reached by nothing               |
+------------------------------------------------------------+
|  [ < step back ]                                           |
+------------------------------------------------------------+
|  the scan stopped here                                     |
|  the machine said: unterminated string constant            |
+------------------------------------------------------------+
|  the three fates ...                                       |
+------------------------------------------------------------+
```

**The forward control is gone**, which is how the learner finds out. There is no
banner, no warning at mount and no interruption mid-walk: the walk simply runs
out, and the explanation is waiting at the position they arrive at.

**The stop sits below the source, where the forward control used to be reachable
from** — so the place the learner was pressing is the place the answer appears.

**It is a sentence, not a panel** (human ruling 2026-09-08). This lens explains
rather than relays the parser's string, but the explanation is **light and the
parse stays the subject**: two short lines under the source, no border, no icon,
nothing competing with the drawing above it. A learner who cannot read the fates
at a glance is not helped by better prose about the one thing that went wrong,
and a stop region that dominates the frame has inverted this lens's priority.

**There are THREE regions here, not two, and the middle one is the correction
this document most needed.** The walk ends at the account's extent — index 12,
after the `;`. The machine's complaint points at index 13. **The space between
them was read cleanly by the scanner** and the account cannot represent it,
because the extent is fixed by the last token or set-aside comment and trivia is
neither. It is drawn `?` — read, and carrying no fate — which is precisely what
is true of it. An earlier revision of this document called those characters "the
turn that failed"; that was measured false, and the gap reaches six characters
on ordinary sources rather than the one drawn here.

**The remainder is drawn as reached by nothing.** Not as a fourth fate — it has
no fate, because no element covers it. Whatever the styling is, it must not be
one of the three, or the surface will have taught that the machine decided
something about those characters when it did not.

> ⚠ **doubt, and it is what remains of this document's sharpest question.** An
> earlier revision of this block said the characters between the extent and the
> offset "belong to the turn that failed" and that no frame drew them. Both are
> now fixed: they are trivia the scanner read cleanly, the frame above draws
> them `?`, and the third treatment costs nothing net because standing went
> binary in the same round.
>
> **What is left is that the region should not need to exist.** "Read, and we
> cannot say what became of it" is a strange thing to show a learner, and it is
> an artifact of how the account's extent is defined upstream rather than
> anything about this program. The honest fix — extend the account to the
> machine's own offset — is embody's, and this lens can only name it. Until then
> the surface is drawing a seam in someone else's contract, which is worth
> knowing every time it looks odd.

## An extent of zero — no token and no comment completed

```text
+------------------------------------------------------------+
|                                                            |
|  "hello                                                    |
|                                                            |
+------------------------------------------------------------+
|                                                            |
+------------------------------------------------------------+
|  the scan stopped before it completed anything             |
|  the machine said: unterminated string constant            |
+------------------------------------------------------------+
```

**No spans, no controls, and the surface is the stop.** This is a real state —
the account is published on every tokens failure, and a stop before any complete
turn yields empty channels — and it is the one arrangement in which this lens
draws no walk at all.

⚠ **It is NOT only "fails on the first character", and the second case is the
one that matters.** The extent is fixed by the last token or set-aside comment,
so a program of nothing but blank lines followed by a bad character reaches an
extent of zero too — measured, a source of three line endings then a stray quote
fails on its **fourth** character and still has an extent of `0`:

```text
+------------------------------------------------------------+
|                                                            |
|  (three blank lines)                                       |
|  ???                                                       |
|  "                                                         |
|  .                                                         |
|                                                            |
+------------------------------------------------------------+
|                                                            |
+------------------------------------------------------------+
|  the scan stopped before it completed anything             |
|  the machine said: unterminated string constant            |
+------------------------------------------------------------+
```

The walk is empty and the surface still has something true to draw: the scanner
**did** read those three line endings, and they are unaccounted rather than
unread. So the copy is "**before it completed anything**", never "before it read
anything" — an earlier revision said the latter, and it is false of this
program.

**It is not an error state and it is not empty.** "The scanner completed nothing
before it gave up" is a complete and useful answer to the question the learner
opened this lens to ask, and the arrangement should read as that answer rather
than as a lens that failed to load.

## What has no wireframe, deliberately

**The hues.** The three fates carry a non-hue signal each — solid, dotted,
hatched — so the surface reads without colour at all, and that is what these
frames draw. Which hues sit on top resolves through CSS custom properties, and
the package-wide palette question is not this lens's to settle. `spellme` defers
the same decision for the same reason.

**Whether standing and fate can share a strip.** The six-state problem named at
the top of this document is the arrangement's central risk, and ASCII cannot
answer it: drawing six plausible cell treatments here would fix a decision on
the strength of a picture that cannot show line weight, opacity or texture. It
wants a running dev server and a sandbox checkpoint.

**A fate drawn on a multi-line element.** A `LineTerminator` run is one element
and therefore one span, and a span crossing line boundaries has a fragmented
inline box — so a border, an underline or a texture on it draws as several
disconnected pieces rather than one. Journey 3 steps onto exactly this,
deliberately. It is the hardest drawing on this surface and the only one with
neither a frame nor a settled approach; ASCII cannot show it, and guessing here
would fix a decision on a picture that cannot carry the evidence.

**Any transition.** Whether a colour change needs an animation to be noticed —
Journey 1's largest doubt — is the same class of question. `spellme` deferred
its falling animation to a checkpoint for exactly this reason, and its own
record shows the checkpoint earning it: three of that campaign's findings were
only visible to a human looking at the running surface.

**Naming the current element's kind.** [`user-journeys.md`](./user-journeys.md)
item 5 raises it: every span carries `data-element-kind` and no frame here shows
it, because whether this lens teaches the vocabulary or only the destinations is
a scope question rather than a layout one. If it is ever answered yes, the space
for it is beside the stop region and these frames do not reserve it.

## Navigation

- The lens: [`../README.md`](../README.md) — what each region holds.
- Its sibling twin document: [`user-journeys.md`](./user-journeys.md) — the
  learner moving through this arrangement, with a clock.
