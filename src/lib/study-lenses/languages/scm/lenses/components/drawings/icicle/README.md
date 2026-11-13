# icicle

**The flamegraph idiom, applied to source.** One row per depth; a node's width
is the width of its text and its left edge is where that text starts.

Drawn **from the tree**, so it works without a source. Declares **both shapes**.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## What it keeps that a node-link tree throws away

**Source order** — left to right is the order you typed. **Source length** — a
wide box is a lot of characters. The gaps between sibling boxes are real too:
they are the brackets, spaces and comments that belong to the parent and to no
child.

Geometry is fractions of the container, rendered as percentage-width absolute
divs — no text measurement at all, and the picture reflows with the pane for
free.

## What it reads

`tree` · `spans` · `mode` · `annotations` · `hovered` · `selected` · `focus` ·
`kinds` · `shape`. With `spans` it measures the real text; without them it falls
back to subtree **leaf count**, so a synthetic tree still gets a proportionally
honest picture. **The fallback is per-node, not per-tree:** a node whose span is
missing borrows the count rule while its siblings keep theirs.

## The three channels

A slab already spends both geometric dimensions on order and length, so the
three facts go into colour and type: the **label's hue** is the leaf's kind (a
branch's label is its head lexeme, so a head in the special-form list colours
the form itself); an **underline** is special-form — bold is already spoken for,
it means _this row is a branch_; and the **slab's wash** deepens with nesting
depth.

The wash **steps monotonically and then holds**. It used to cycle every five
rows, which made depth 0 and depth 5 identical — a cycling ramp is not a reading
of depth, it is a stripe pattern.

## Two obligations this drawing does not meet, both deliberate and both open

⚠ **1. Its skeleton is NOT shape-only.** No lexeme survives — that is asserted
and tested — but the **geometry still comes from `spans`**, so the same shape
drawn from real source and from a synthetic tree produces different boxes and
different gutters. `boxes` is byte-identical in that comparison; this is not, by
its own design. **Consequence a lens must honour: an exercise that hides one
real tree among synthetic ones must not offer `icicle`** — the real one is
spottable by its gutters alone.

⚠ **2. It is weight-bearing and ignores `weightMetric`.** Under the rename test,
its default picture _does_ change, because measuring how much source a form
takes is the whole premise of the idiom.
[`../../../../lib/shapes/types/weight-metric.ts`](../../../../lib/shapes/types/weight-metric.ts)
licenses exactly this — _"a drawing whose whole premise is that question should
ignore the metric and say so"_ — and this is the saying so. Whether the
exclusion in 1 should instead be enforced by the contract rather than by
convention is **unruled**.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
