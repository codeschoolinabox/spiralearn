# arcs

**Every bracket joined to its partner by an arch over the source.** One arc per
branch, springing from the character that opened it and landing on the one that
closed it.

Drawn **on the source**, so it is unavailable when a lens hides the text and
must not be offered then. Declares the **elements** shape only.

Height is set by depth, outermost highest, so the arcs nest exactly the way the
brackets do and never cross. That is the whole claim: **balanced source draws a
set of arches that all land.**

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## Why it is the drawing for a bracket-balancing exercise

The reader is lenient, and its leniency hands this drawing the picture for free:

- an **unclosed list** gets a span running from its opener to the end of the
  source. Drawn as an arc, that is an arch which rises and then simply leaves
  the page — **an arc with no landing**. `(((` becomes three ledges at three
  heights, not one of them coming down. No diagnostic text needed; you can see
  the source did not finish.
- an **unexpected close** produces no branch at all, so there is nothing to draw
  an arc from. It gets a dashed stub with a cross on top: a landing site with no
  arch above it. `)))` is three of those and zero arcs, which is precisely what
  the reader built from it — nothing.
- an **unterminated string** or **block comment** swallows a run, so it gets a
  dashed rule under the swallowed characters rather than a point mark.

## Multi-line: arcs wrap, they do not span

Two honest options existed. **(a)** one tall canvas over the whole block, arcs
leaping from line 1 to line 4 across everything between. **(b)** one band per
line; a form crossing a line break is cut at the margin and continues at the
same height on the next line.

**(b) is what this does.** (a) loses immediately on a four-line definition: an
arc from the opener on line 1 to the closer on line 4 has to travel over lines 2
and 3, so it either covers the source it is annotating or the band grows tall
enough to push the text apart.

## What it reads

`tree` · `spans` · `source` · `failures` · `mode` · `annotations` (marks and
blanks; **not ghosts**) · `hovered` · `selected` · `focus` ·
`expandAbbreviations`.

⚠ **It does not carry the ghost channel.** An arch is drawn between two brackets
that were typed; a position where a form _should_ have been has no pair of
brackets to span. `draws.channels` says so, the picker leaves this drawing out
for a lens whose declared needs include ghosts — on that field rather than on a
README, and never by the lens's own filter — and a lens that declared too little
and uses ghosts anyway gets an **announcement** rather than silence.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
