<!-- cspell:ignore sexp confusables -->

# user journeys — slot-fill

The user twin for this core: the learner in front of the board, written from
where they sit. It is not a specification — the README and the JSDoc are that.
It exists so the thing most likely to be wrong here can be wrong on paper first.

**What is most likely to be wrong is the pacing.** The core decides it, though
it draws nothing: how many slots a setting opens, what a wrong chip earns, when
a decoy shows itself, when the board is over. A test can pin each rule; none can
say whether the tenth placement is still worth making. The places where the
author doubts the design are marked **⚠ doubt**.

Each journey names the board the core would build. The trees are `skim`'s own
output for the region's sample snippets [measured: `skim` over
`../../lib/shapes/samples.ts`, esbuild-bundled at `73da5216`].

## Journey 1 — first contact, recall

A learner who has read a few Scheme definitions and typed none. Source hidden,
no decoys, the fraction at a half, the program `(define (square x) (* x x))`.

**0:00 — the board arrives.** Six leaves: `define`, `square`, `x`, `*`, `x`,
`x`. Half of six is three, so three slots open, and the three blanks are the
same width whatever they hide. The bank holds three chips, shuffled.

**0:15 — the first chip.** They pick `define` and put it in the first blank. It
fits; the slot closes and the chip leaves the bank. Nothing is scored: a correct
placement just sticks.

**0:40 — a wrong one.** They put `*` where `square` was. It is refused out loud,
the chip stays in the bank, and the refused count goes up by one. The board does
not say which slot `*` belongs in — that would be the answer.

**1:10 — done.** The last slot closes and the board is solved. The refused count
is the only number the core has to report.

## Journey 2 — two of the same

The same program with the body's two `x`s lifted: `(* ▁ ▁)`, two chips reading
`x`.

The learner expects each `x` to have its own home and hesitates over which chip
goes left. It does not matter: **matching is by text**, so either `x` fits
either slot, and the second `x` fits whichever slot is still open. Nothing here
asks the learner to tell two identical lexemes apart, because the program cannot
either.

## Journey 3 — a bank that lies

The factorial program, a quarter of its fourteen leaves lifted, two decoys asked
for.

The first decoys come from **the program's own vocabulary**: a text that sits
unlifted elsewhere on the board — `fact`, say, when no slot wants `fact`. That
is the strong decoy. The learner can see `fact` two lines up and must still
reject it, by reading the structure rather than spotting a typo. Only when the
program cannot lend enough does the core reach for the confusables table —
`when` where a lifted `if` was, `cdr` where a lifted `car` was; a learner coming
from another Lisp may meet `defun` where `define` was.

No chip says it is a decoy, and no id gives it away. When the board is solved,
the decoys are simply the chips left in the bank — the lens can say "these never
had a slot" then, and not before.

**⚠ doubt.** A decoy borrowed from the program is also a text the learner has
just seen placed somewhere else. Whether that teaches structure-reading or only
frustrates is a question for watching learners at the board, not for a test.

## Journey 4 — a program too small to lie

`1 2 3`, the fraction at a tenth, eight decoys asked for.

A tenth of three rounds to nothing, but any fraction above zero lifts at least
one leaf, so one slot opens. The unlifted vocabulary lends two texts, and the
table has nothing for digits, so the bank holds one real chip and two decoys,
not eight. The bank's length is the only report of the shortfall; the lens is
the one to say it in words.

**⚠ doubt.** One slot and two decoys is a guess between three chips. The core
will build it; whether the lens should offer it is the lens's call.

## Journey 5 — the quote is a leaf

`(display '(1 2 (3 4)))`, every leaf a candidate.

The `'` is a leaf like any other, so it can be lifted: in the blanked tree the
quoted branch is headed by the blank instead of `'`, and a chip reading `'` sits
in the bank. How a drawing shows a branch whose sugar is hidden is the
drawing's, and a drawing that names sugar by its head cannot name this one until
the slot is filled. A learner who reads the brackets but not the quote will try
a number there first. The dot of `(1 2 . 3)` is a leaf too, and can be lifted
the same way.

**⚠ doubt.** A blank in place of the quote is a hard first board: the learner
must see that the brackets after it are data before any chip fits. The fraction
is the learner's lever: a low one rarely picks the quote.

## Journey 6 — a broken program

`(define (square x) (* x x)` — one `)` missing.

`skim` still hands back the tree it could build, so the board is the same six
leaves; the core ignores the failure. A broken source is still worth putting
back together, and saying that it is broken is the lens's job.

Some sources leave nothing to lift: `(((`, `)))`, `"foo (bar`. The tree has no
leaves, the puzzle has no slots, and a puzzle with no slots is never solved —
the board must not congratulate a learner who did nothing.

## Journey 7 — turning the fraction up

A learner solves `square` at a third (two slots) and turns the fraction up to
two thirds.

The lens builds a new puzzle with the same series, and **the two slots they just
closed are still slots** — raising the fraction only adds slots. The board grows
from the one they know rather than reshuffling under them. Changing the decoy
count never moves a slot either, so a learner can make the bank lie more without
losing their place in the program.

**⚠ doubt.** Whether the new board keeps the old placements is not the core's to
decide — progress belongs to a puzzle, and a new puzzle starts empty.

## Journey 8 — transcription

The same board with the source shown. Nothing about the puzzle changes: the
slots, the bank and the rules are identical. The learner is copying rather than
remembering, and the core does not know the difference.

## What this document asks of the design review

- Is every rule a journey leans on in a stub's contract — the count rule
  (journeys 1, 4), match by text (2), the decoy sources and the absent flag (3,
  4), every leaf a candidate (5), the failures ignored and the never-solved
  empty puzzle (6), the two independences (7)?
- Does any journey need a rule the README excludes — scoring, hints, carrying
  progress across puzzles?
- The ⚠ doubts are pacing questions. None of them is a reason to change the core
  before a board exists to watch.

## Navigation

- [`../README.md`](../README.md) — the core's contract and vocabulary.
- [`../DOCS.md`](../DOCS.md) — its architectural sketch.
