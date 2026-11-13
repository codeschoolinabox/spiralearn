# skyline

**Nesting depth as a profile drawn under the source, per line.** One bar per
character, at the same monospace advance as the text above it.

Drawn **on the source**, so it is unavailable when a lens hides the text.
Declares the **elements** shape only.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## The flaw it was promoted with, and the fix

It graduated from a depth ribbon inside one exercise, where it was one row of
bars for the **whole** source laid under a preformatted block. On a one-line
definition that lines up character for character and reads beautifully. On a
five-line one it is a lie: the source wraps, the ribbon does not, and you get a
profile floating under nothing in particular. Every claim it makes about _this
bar is that character_ is false from line 2 onward.

**The fix: align per line.** Each rendered line carries its own ribbon directly
beneath it.

The alternative — declare it a standalone profile that does not pretend to align
— was **rejected, because alignment IS the drawing**. This is the on-the-source
family: the text is the picture. A profile cut loose from the text is a
different drawing (a sparkline), and a worse one, because the one question it
answers — _how deep am I here?_ — needs a **here**.

**What the per-line fix costs, stated plainly:** you lose the single continuous
silhouette of the whole file. A five-line definition is now five skylines. Two
things buy most of it back:

- bars are **absolute** depth, never per-line relative, so heights are
  comparable across lines by eye;
- faint gridlines sit at every depth level across every ribbon, so _is line 4
  deeper than line 2_ is answered by reading which gridline the bars reach.

## Depth counts abbreviation forms

In `(display '(1 2 (3 4)))` the paren after the quote is **depth 3, not 2** — an
abbreviation is a two-element branch and a real level of the tree, whether or
not it typed a bracket. Honest, and visibly odd on screen.

This is **settled, not open** (human ruling 2026-09-19): desugaring swaps the
head _lexeme_ and does not change the _nesting_, so the level is there under
either reading. See
[`../../../../lib/shapes/LOSS-LEDGER.md`](../../../../lib/shapes/LOSS-LEDGER.md)
§ Closed.

## What it reads

`tree` · `spans` · `source` · `failures` · `mode` · `annotations` (marks and
blanks; **not ghosts**) · `hovered` · `selected` · `focus`.

⚠ **It does not carry the ghost channel.** A bar is drawn per character that was
typed; a position where a form _should_ have been occupies no characters and so
has no bars. `draws.channels` says so, the picker leaves this drawing out for a
lens whose declared needs include ghosts, and a lens that declared too little
and uses ghosts anyway gets an **announcement** rather than silence.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
