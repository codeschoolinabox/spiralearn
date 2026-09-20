# tree

**The program as a node-link tree** — every form a box, every element an edge
below it. Hand-rolled SVG.

Drawn **from the tree**, so it needs no source and works on a synthetic tree.
Declares **both shapes**.

## What it reads

`tree` · `mode` · `blanks` · `marked` · `ghosts` · `hovered` · `selected` ·
`focus` · `kinds` · `expandAbbreviations` · `shape`. It does **not** read
`source`, and reads `spans` never.

## The three channels

Three facts on three separate visual properties, so they cannot be confused:

| channel                | carries                               |
| ---------------------- | ------------------------------------- |
| hue of the label       | the leaf's **kind**, from `kinds`     |
| underline on the label | **special form**                      |
| fill of the box        | **nesting depth**, one step per level |

⚠ **The underline is load-bearing, not a style choice.** Every label here is
width-measured by a hidden probe in the normal face, so a heavier or slanted
glyph run would be wider than what was measured — the clipping defect the
extraction fixed. An underline changes no advance width. **Do not substitute
bold or italic.**

## Layout

First-fit-by-depth with midpoint centring: Reingold–Tilford with the hard part —
subtree contour threading — traded for a per-depth high-water mark. Correct,
small, and good enough for a SICP-sized form.

Labels are **measured** with a hidden probe in the same font the SVG text uses.
A flat per-character constant survives only as the server-render fallback, where
there is no layout engine to ask.

## What it owes

All four obligations in [`../README.md`](../README.md) hold here without
exception. In `skeleton` mode it colours nothing: `kinds` is source-derived, so
honouring it would be a tell.

⚠ **Measured caveat on the cons shape:** a cons tree is far deeper. `(1 2 3)`
goes from depth 1 to depth 3, and the picture grows one row per level, so cons
drawings are tall and thin where element drawings are short and wide. The depth
cap is 5, so the box wash stops carrying information sooner under cons.
**Deliberately not tuned per shape** — raising the cap for one would make the
two pictures differ in the _drawing_ as well as in the _data_, which is exactly
the comparison the toggle exists to make clean. `focus` is the answer to the
height.

## Navigation

[`../README.md`](../README.md) · [`DOCS.md`](./DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md) · the contract in
[`../types.ts`](../types.ts)
