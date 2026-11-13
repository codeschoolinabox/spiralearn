<!-- cspell:ignore wireframes colour icicle -->

# wireframes — icicle

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

Source throughout: `(define (square x) (* x x))`.

## Full, elements

```text
│◀────────────── the whole form ──────────────▶│
┌──────────────────────────────────────────────┐  depth 0
│ define                                       │
├────────┬──────────────────┬──────────────────┤  depth 1
│ define │ (square x)       │ (* x x)          │
├────────┼──────┬───────────┼─────┬─────┬──────┤  depth 2
│        │square│ x         │  *  │  x  │  x   │
└────────┴──────┴───────────┴─────┴─────┴──────┘
          ▲                  ▲
          │                  └─ the gap is the bracket and the space:
          │                     they belong to the parent, to no child
          └─ left edge = where that text starts
```

**Width is the width of the text; the left edge is where the text starts.** So
the picture keeps the two things a node-link tree throws away: **source order**
and **source length**. **The gaps between siblings are real** — brackets, spaces
and comments belong to the parent and to no child.

Geometry is percentages of the container, so there is no text measurement and
the picture reflows with the pane for free.

**The label's hue** is the leaf's kind — a branch's label is its head lexeme, so
a special-form head colours the form itself. **An underline** is special-form;
**bold is already spoken for** and means _this row is a branch_. **The slab's
wash** deepens with depth, **stepping monotonically and then holding** — it used
to cycle every five rows, which made depth 0 and depth 5 identical, and a
cycling ramp is a stripe pattern rather than a reading of depth.

## Skeleton — and the obligation this drawing does not meet

```text
┌──────────────────────────────────────────────┐
│                                              │
├────────┬──────────────────┬──────────────────┤
│        │                  │                  │
├────────┼──────┬───────────┼─────┬─────┬──────┤
│        │      │           │     │     │      │
└────────┴──────┴───────────┴─────┴─────┴──────┘
```

**No lexeme survives — that is asserted and tested.** But look at the column
positions: they came from `spans`.

⚠ **The same shape drawn from real source and from a synthetic tree produces
different boxes and different gutters.** `boxes` is byte-identical in that
comparison; this is not, **by its own design**. The consequence a lens must
honour: **an exercise that hides one real tree among synthetic ones must not
offer `icicle`** — the real one is spottable by its gutters alone, without
looking at the shape.

Measured before the rule existed: real spans gave `22.22/37.04/22.22/3.70` where
the synthetic tree gave `16.67/33.33/16.67/16.67`.

**This is unruled.** Whether the exclusion should be enforced by the contract
rather than by convention is an open question — see
[`../README.md`](../README.md).

## Without spans — the per-node fallback

```text
┌──────────────────────────────────────────────┐
├───────────────┬──────────────┬───────────────┤   widths are SUBTREE LEAF
│               │              │               │   COUNT, not characters
└───────────────┴──────────────┴───────────────┘
```

**The fallback is per-node, not per-tree.** A node whose span is missing borrows
the count rule while its siblings keep theirs, so a partly-synthetic tree still
gets a proportionally honest picture.

## A blank

```text
├────────┬──────────────────┬──────────────────┤
│ define │ ▁▁▁▁  x          │ (* x x)          │
```

⚠ **This drawing sizes its slab from the span**, so a blank here can leak how
long the hidden lexeme is. It is one of the three that do. Reported as a
**measurement, never a gate**, pending the neutral-width ruling.

## Marked, ghosted, focused

```text
├────────┬──────────────────┬───────┬──────────┤
│ define │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │ ┆▨▨┆  │ (* x x)  │
           target             ghost — dashed slab at parent+index,
                              given a nominal width since it has no span
```

Focused: the focused sexp becomes the **full width of the container** and its
depth becomes row 0.

## Weight

⚠ **This drawing is weight-bearing and ignores `weightMetric`.** Under the
rename test its default picture _does_ change, because _how much source does
this form take_ is the whole premise of the idiom. Honouring a node-count metric
here would mean drawing a **different chart**, not tuning this one.
[`../../../../../lib/shapes/types/weight-metric.ts`](../../../../../lib/shapes/types/weight-metric.ts)
licenses exactly this and asks the drawing to say so; this is the saying so.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
