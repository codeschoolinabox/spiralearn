# boxes

**Nesting drawn as enclosure** — a branch is a box holding its children's boxes;
a leaf is a mark in `skeleton` mode or its own lexeme in `full`.

Drawn **from the tree**. Declares **both shapes**. At the smallest size of the
eight, it is **the reference implementation**: the smallest drawing that
satisfies the whole contract, and the one a new drawing is read against.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## What it reads

`tree` · `mode` · `annotations` · `hovered` · `selected` · `focus` · `kinds` ·
`expandAbbreviations` · `shape`. Never `spans`, never `source`.

## Two deliberate choices

1. **Skeleton mode never touches `spans` or `source`.** Everything drawn in
   skeleton mode is a function of **shape alone** — obligation 1, met without
   exception. `kinds` is source-derived, so it obeys the same rule: **no leaf
   colour in skeleton mode.** Depth shading is shape-derived and stays on.
2. **The whole drawing is phrasing content** — `span` elements, no `div` and no
   `p` — so a lens can drop it inside a `<button>` card without producing
   invalid HTML. At least one exercise does exactly that.

## The three channels

Hue on the lexeme chip is the leaf's **kind**; bold + underline is **special
form**; the box tint steps with **nesting depth**. Three facts, three visual
properties, no overlap.

Depth tinting stops at five: past five nested boxes the eye has lost count.

## What `focus` means here

The focused sexp **becomes the root** and this drawing draws _it_ — not the
whole tree with one box highlighted. Enclosure is the idiom, so a focused
picture is literally the outermost box and its contents.

## Why the cons shape reads well here

Enclosure shows the difference most bluntly: `(1 2 3)` goes from one box holding
three marks to three boxes nested inside each other.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
