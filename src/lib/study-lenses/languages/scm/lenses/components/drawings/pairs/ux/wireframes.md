<!-- cspell:ignore wireframes colour cdrs -->

# wireframes — pairs

What box and pointer looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

**This drawing declares the cons shape alone.** There is no elements frame.

## A proper list — `(1 2 3)`

```text
   ╭────┬────╮      ╭────┬────╮      ╭────┬────╮
   │ ●  │ ●──┼─────▶│ ●  │ ●──┼─────▶│ ●  │ ╱  │  ← slash: the list
   ╰─┬──┴────╯      ╰─┬──┴────╯      ╰─┬──┴────╯     ends here
     │                │                │
     ▼                ▼                ▼
   ╭───╮            ╭───╮            ╭───╮
   │ 1 │            │ 2 │            │ 3 │        ← cars hang BELOW
   ╰───╯            ╰───╯            ╰───╯
```

**Car contents hang below their cell; the chain runs right.** SICP's own layout.

## An improper list — `(1 2 . 3)`, the whole reason this exists

```text
   ╭────┬────╮      ╭────┬────╮
   │ ●  │ ●──┼─────▶│ ●  │▓▓▓═┿━━━━▶( 3 )   ← FOUR channels at once
   ╰─┬──┴────╯      ╰─┬──┴────╯                1 tinted cell
     │                │                        2 thick arrow
     ▼                ▼                        3 accent pill
   ╭───╮            ╭───╮                      4 pill ON THE CHAIN ROW
   │ 1 │            │ 2 │                        — never below it
   ╰───╯            ╰───╯
```

**Four independent channels, so it cannot be misread.** `(1 2 3)` carries none
of them. In the element grammar the dot is an ordinary leaf and the dotted tail
is a **convention you must already know how to read**; here it is a **shape**,
and the picture cannot help but show it.

**The pill sits on the chain row, never below it**, because below is where every
car lives — putting an atom-cdr below would say it was a car.

## An empty car

```text
   ╭────┬────╮
   │ ╱  │ ●──┼─────▶
   ╰────┴────╯
```

The same slash, **drawn in place**, because the empty list is not a thing to
point at.

## Skeleton — the structural link

```text
   ╭────┬────╮      ╭────┬────╮
   │ ●  │ ●──┼─────▶│ ●  │ ╱  │
   ╰─┬──┴────╯      ╰─┬──┴────╯
     ▼                ▼
   ╭───╮            ╭───╮
   │ ● │            │ ● │
   ╰───╯            ╰───╯
```

**Spans are forbidden here** (obligation 1), so the span-and-kind link cannot be
used. It falls back to a **structural** link that walks both trees positionally
and **stops at the first divergence rather than guessing past it**. Exact for
synthetic trees, since an element array cannot express a dotted tail.

## Marked, and the highlight channel's limit

```text
   ╭────┬────╮      ╭────┬────╮
   │▓▓▓ │ ●──┼─────▶│ ●  │ ╱  │       target, linked by span AND kind
   ╰─┬──┴────╯      ╰─┬──┴────╯
```

**Kind is load-bearing, not decorative.** In `'x` the cons pair and the element
leaf both span the same two offsets; without the kind test a cell would light
the wrong node with nothing reporting a failure.

⚠ **The dot has no cell here.** An exercise targeting a `.` leaf shows nothing
in this drawing while every other drawing shows the target. Measured:
element→cons translates **148/157 (94.3%)**, and the 5.7% it misses is that one
thing. **The shell announces the loss** — see
[`../../ux/user-journeys.md`](../../ux/user-journeys.md) journey 4.

## Ghosted

```text
   ╭────┬────╮      ┆╌╌╌╌┬╌╌╌╌┆
   │ ●  │ ●──┼─────▶┆ ▨  ┆ ?  ┆      a ghost cdr: the pair that should
   ╰─┬──┴────╯      └╌╌╌╌┴╌╌╌╌┘      have been here, dashed
```

⚠ **This frame is WRONG and is kept only to show what was ruled out.** An
earlier draft argued that SICP's slash proves absence is native to this grammar.
**It proves the opposite.** The slash draws `'()` — the empty list, which is a
**value**, not a vacancy. A pair's car and cdr always hold something, so there
is no position here for a ghost to occupy, and a dashed pair hanging off a cdr
that already draws a slash says two contradictory things about one cell.

**In Scheme there is no empty slot.** Absence is not a property of a tree at
all; it is a property of a **comparison between two trees**, which is why SICP's
own treatment of it is structural recursion reporting **where two structures
diverge** — the same move this drawing already makes in skeleton mode, walking
both trees together and stopping at the first divergence.

**So a `before` target is an ELEMENTS-grammar annotation and this drawing never
receives one.** An n-ary branch has positions _between_ its children; a pair
does not. A ghost declines the crossing into cons and **the shell announces
it**, exactly as it does for a dot target.

## Known weakness, measured

**Width: `(define (fact n) …)` is 994px.** The cdr chain is inherently wide,
there is no zoom or collapse, and a real program runs off screen fast. `focus`
is the answer and it is available — but **nothing on screen prompts a learner to
reach for it**, which is an open weakness recorded in
[`../../ux/user-journeys.md`](../../ux/user-journeys.md) journey 3.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
