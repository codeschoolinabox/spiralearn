<!-- cspell:ignore sexp -->

# user journeys — see-the-tree

The user twin for this lens: the learner in front of the program, written from
where they sit. It is not a specification — the README and the JSDoc are that.
It exists so the thing most likely to be wrong here can be wrong on paper first.

**What is most likely to be wrong is the pacing.** Nothing here is asked, so
nothing tells the learner they are done; the lens lives or dies on whether
pointing provokes the next point. The arrangement — the picture, the text beside
it, the trail — is the shell's, drawn in
[`../../components/drawings/shell/ux/wireframes.md`](../../components/drawings/shell/ux/wireframes.md)
§ The source pane; these journeys are about **in what order** a learner meets
it. The places where the author doubts the design are marked **⚠ doubt**.

The program throughout, unless a journey says otherwise:
`(define (square x) (* x x))`, drawn in `tree`.

## Journey 1 — the first point

A learner who counts brackets left to right and loses the count at the third.

1. **The page arrives.** One sentence — the task — then the picture, with the
   text beside it. Nothing else is open. The status line says how many parts the
   program has and that the whole program is showing.
2. **They move the pointer over the picture.** Over the `*` box, the text
   `(* x x)` lights, brackets and all, and the box's own characters are marked
   as its own. The status line says _a form of three parts, headed by `*`_, and
   on which line it starts.
3. **They move to the `x` under it.** One character lights.
4. **They move to the text.** Over the space between `x` and `x`, the `*` box
   lights: the space belongs to the form that holds it. Over a space or a
   comment between two top-level forms — in a program of two — nothing lights,
   and the picture lets go.

**Step 4 is the journey.** The learner finds that the space inside a form is the
form's, and the space outside every form is no one's — that the brackets, not
the line breaks, decide what belongs to what.

⚠ **doubt:** a learner who never moves the pointer over the text never meets
step 4. The task names both directions, and that is the only prompt.

## Journey 2 — going in, and climbing out

1. **They click the `*` box.** The picture is now that form alone, its shading
   starting again at its own depth. The trail appears above it:
   `whole source › form 1 › element 2`. The text outside `(* x x)` goes quiet;
   nothing is removed.
2. **They click the `x` inside it.** The picture is one leaf; the trail is one
   step longer.
3. **They click the same `x` again.** Back to the whole program — a second click
   on the selected part comes back out.
4. **They go in again, two levels, and click `form 1` on the trail.** The focus
   moves out one level and the selection with it.
5. **They click `whole source`.** Back where they started.

**What this journey is checking:** that going in is never a trap. Every focus
has a way back on screen — the trail — and the same click that went in comes
back out.

⚠ **doubt:** step 3 takes the learner all the way out, not one level up. That is
the prototype's rule, kept; the trail is the one-level-up control.

## Journey 3 — the shape flicker, with the text still joined

A learner who reads Scheme and has never drawn a pair, on `(list 1 2 3)`.

1. They open **controls** and press **cons**. The picture becomes a chain of
   pairs leaning right; the text does not change.
2. **They point at the `1` in the picture.** `1` lights in the text — the two
   shapes share that leaf.
3. **They point at a pair in the middle of the chain.** It stands for the
   sublist `(2 3)`, which nobody typed, so no run of text belongs to it: nothing
   lights, and nothing is said — a hover that cannot cross is dropped.
4. **They click it.** The feedback strip says that selection could not cross to
   the elements shape; the selection stays where it was.
5. They press **elements**. The picture is one form of four parts again, and
   whatever they had selected or focused before is back.

**Step 3 then 4 is the lesson the prototype said out loud:** a cdr cell holds a
sublist nobody wrote. Here the hover says nothing and the click is announced by
the shell.

⚠ **doubt:** the prototype said it on the hover, in the status line. Whether a
silent hover still teaches it is the open question this journey asks the design
review.

## Journey 4 — shape only

1. They open **controls** and turn on **shape only**. Every leaf in the picture
   is the same mark; nothing is coloured; each form shows only how many parts it
   has.
2. **The text beside the picture steps aside.** A skeleton beside its own text
   is no skeleton, so the shell seats no source pane in this mode. **They point
   at a form.** It lights with its kin, and the status line says _a form of
   three parts_ and names no head.
3. They turn shape only off. The names and the text come back.

**What this journey is checking:** that shape only hides every name — in the
picture, the status line and the text beside it — and that turning it off brings
all three back.

## Journey 5 — a broken program

The program `(define (square x) (* x x)` — one bracket short.

1. **The page arrives.** The picture is drawn anyway — the reader is lenient.
   The part the missing bracket left open carries a `wrong` mark, the text is
   underlined where the reader failed, and the feedback strip says the program
   could not be read whole and where.
2. **They point at the marked part.** Its text lights, to the end of the source,
   because that is where the reader stopped.

⚠ **doubt:** the mark sits on the whole `define` form, so going into any part of
this program leaves it outside the picture: it is not drawn and nothing says so
(README § Stated limits).

## What this document asks of the design review

1. **Is Journey 1 step 4 real?** The lens rests on a learner pointing at the
   text as well as the picture.
2. **Is Journey 3's silent hover enough?** If not, the drawings' contract — not
   this lens — would need a hover that says something, against its own rule that
   a hover is never announced.
3. **Is a second click coming all the way out (Journey 2 step 3) right**, or
   should it climb one level?

## Navigation

[`../README.md`](../README.md) ·
[`../../components/drawings/ux/personas.md`](../../components/drawings/ux/personas.md)
·
[`../../components/drawings/shell/ux/wireframes.md`](../../components/drawings/shell/ux/wireframes.md)
