<!-- cspell:ignore wireframes colour -->

# wireframes — boxes

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

Source throughout: `(define (square x) (* x x))`.

## Full, elements

```text
┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   dashed = the SEQUENCE,
                                                     which is not a form
╷  ╭───────────────────────────────────────────╮ ╷
   │ define  ╭──────────────╮ ╭──────────────╮ │
╷  │  ‾‾‾‾‾  │ square    x  │ │  *    x   x  │ │ ╷
   │         ╰──────────────╯ ╰──────────────╯ │
╷  ╰───────────────────────────────────────────╯ ╷
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

**Nesting is enclosure.** A branch is a box holding its parts; an atom is a chip
inside it. The **outer dashed box is the sequence** — the whole source — and it
is dashed precisely because it is _not_ a form.

Hue on the chip is the leaf's kind; **bold + underline** is special-form; the
box tint steps with depth, stopping at five.

## Skeleton

```text
┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
╷ ╭───────────────────────╮ ╷
  │ ●  ╭───────╮ ╭───────╮│
╷ │    │ ● ●   │ │ ● ● ● ││ ╷
  │    ╰───────╯ ╰───────╯│
╷ ╰───────────────────────╯ ╷
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

**This is the picture a shape-matching exercise compares.** Skeleton mode
touches neither `spans` nor `source` — everything drawn is a function of shape
alone, so a real tree and a generated one are **byte-identical** when their
shapes match. **No leaf colour**, because `kinds` is source-derived. Depth
shading stays, because it is not.

⚠ **This is the property that makes `boxes` the reference implementation**, and
the property `icicle` does not have.

## A blank, and a blanked branch

```text
╭─────────────────────────────╮
│ define ╭──────╮ ╭─────────╮ │
│        │ ▁▁▁ x│ │  ▁▁▁▁▁  │ │  ← right box is a blanked BRANCH:
│        ╰──────╯ ╰─────────╯ │     one placeholder, no children
╰─────────────────────────────╯
```

Fixed placeholder width. A blanked branch draws **one placeholder, not an empty
box**: an empty box would advertise that something with parts was hidden there.

## Marked, and ghosted

```text
╭───────────────────────────────────╮
│ define ╭──────────╮ ┆▨┆ ╭───────╮ │
│        │ ▓▓▓▓▓  x │     │ * x x │ │
│        ╰──────────╯     ╰───────╯ │
╰───────────────────────────────────╯
            target      ghost, between two real children
```

A ghost is a **dashed chip at its parent's index**, inline with its siblings.
Because enclosure has no gutters, the ghost's own dashes are the whole signal.

## Focused

```text
╭───────────╮
│  *  x  x  │     the focused sexp BECOMES the root — not the whole
╰───────────╯     tree with one box highlighted
```

**Enclosure is the idiom, so a focused picture is literally the outermost box
and its contents.** No trail is drawn here; the shell owns that strip.

## Cons

```text
╭─────────────────────╮
│ ╭─────────────────╮ │     (1 2 3) under cons: three boxes nested,
│ │1 ╭───────────╮  │ │     not one box holding three marks
│ │  │2 ╭─────╮  │  │ │
│ │  │  │3 ∅  │  │  │ │
│ │  │  ╰─────╯  │  │ │
│ │  ╰───────────╯  │ │
│ ╰─────────────────╯ │
╰─────────────────────╯
```

**Enclosure shows the difference most bluntly of the three shape-capable
drawings**, which is why this one is worth reaching for when the shape toggle is
the lesson.

## A note on the markup, which is a constraint not an aesthetic

The whole drawing is **phrasing content** — no block elements — so a lens can
drop it inside a `<button>` card without producing invalid HTML. At least one
exercise does exactly that. **A refactor that introduces a `div` here breaks a
consumer.**

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
