<!-- cspell:ignore wireframes colour -->

# wireframes — skyline

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

**Drawn on the source**, so a lens that hides the text must not offer it.

## One line

```text
       (define (square x) (* x x))
       ▁███████████████████████████▁
       ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  ← gridline, depth 2
        ▁▁▁▁▁▁▁███████▁▁▁▁███████▁▁
       ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  ← gridline, depth 1
```

**One bar per character, at the same monospace advance as the text above it.**
Bars are **absolute** depth, never per-line relative.

## Many lines — the fix, and what it cost

```text
       (define (fact n)
       ▁████████████████
        ▁▁▁▁▁▁▁▁████████
       ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

         (if (= n 0)
         ▁▁████████████
          ▁▁▁▁▁███████▁
       ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
```

**Each rendered line carries its own ribbon directly beneath it.**

The flaw it was promoted with: one ribbon for the **whole** source, under a
preformatted block. On a one-line definition that lines up character for
character and reads beautifully. On a five-line one it is a lie — the source
wraps, the ribbon does not, and **every claim it makes about _this bar is that
character_ is false from line 2 onward.**

**The rejected alternative** — declare it a standalone profile that does not
pretend to align — lost because **alignment IS the drawing**. This is the
on-the-source family: the text is the picture. A profile cut loose from the text
is a sparkline, and a worse one, because the one question it answers — _how deep
am I here?_ — needs a **here**.

**What the per-line fix costs, plainly:** the single continuous silhouette of
the whole file. A five-line definition is five skylines. Two things buy most of
it back: **absolute** bar heights, comparable across lines by eye, and **faint
gridlines at every depth across every ribbon**, so _is line 4 deeper than line
2_ is answered by reading which gridline the bars reach.

## The levels nobody typed a bracket for

```text
       (display '(1 2 (3 4)))
       ▁█████████████████████
        ▁▁▁▁▁▁▁▁▁████████████   ← depth 2 begins at the quote
         ▁▁▁▁▁▁▁▁▁███████████   ← depth 3 at the paren after it
                  ▲
                  the abbreviation is a real level
```

**In `(display '(1 2 (3 4)))` the paren after the quote is depth 3, not 2.** An
abbreviation is a two-element branch and a real level of the tree, whether or
not it typed a bracket. Honest, and visibly odd on screen.

**This is settled, not open** (human ruling 2026-09-19): desugaring swaps the
head _lexeme_ and does not change the _nesting_, so the level is there under
either reading. Recorded in
[`../../../../../lib/shapes/LOSS-LEDGER.md`](../../../../../lib/shapes/LOSS-LEDGER.md)
§ Closed.

## Where no bracket was typed

```text
       (define (square x
       ▁█████████████████
        ▁▁▁▁▁▁▁▒▒▒▒▒▒▒▒▒▒   ← hatched: depth held open by a form the
                              reader never saw closed
```

## Blanked, marked, focused

A blank replaces the lexeme in the text; **the bars beneath it are unchanged**,
because depth is a property of the brackets and not of what sits between them. A
marked region tints its bars rather than recolouring the text, so the two
channels stay separate.

Focused: bars outside the focused form drop to a flat baseline rather than
vanishing — removing them would break the per-character alignment that is the
whole drawing.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
