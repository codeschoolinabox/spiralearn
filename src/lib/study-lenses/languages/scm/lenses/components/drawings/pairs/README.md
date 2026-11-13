<!-- cspell:ignore cdrs -->

# pairs

**Box and pointer — SICP's own diagram**, and the only drawing in the family
that draws the **cons** shape rather than the element array.

Drawn **from the tree** (it needs no source), and declares **`['cons']` alone**:
box-and-pointer _is_ the cons shape drawn, and there is no element-array reading
of it.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## Why it needs its own shape

Every other drawing draws the element tree, where `(1 2 . 3)` is
`['1','2','.','3']`: the dot is an ordinary leaf and the dotted tail is a
**convention** you have to already know how to read. Here it is a **shape** —
the last cdr holds an atom instead of pointing onward — and the picture cannot
help but show it.

That is the whole reason this drawing exists, so **the three things a cdr can
hold are drawn three unmistakably different ways**:

| cdr holds      | drawn as                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| a pair         | plain cell, dot, plain arrow **right** to the next pair box                                                        |
| the empty list | a **diagonal slash** filling the cell, no arrow at all                                                             |
| an atom        | accent-tinted cell, thick accent arrow right, and the atom in an accent pill **on the chain row** — never below it |

`(1 2 . 3)` carries those marks; `(1 2 3)` carries none of them.

Car contents hang **below** their cell, SICP's own layout: an atom in a rounded
box with a short arrow down, a pair as its own chain one row down. An empty list
in a car is the same slash, drawn in place, because it is not a thing to point
at.

## The highlight channel, which is the hard part

`hovered` · `selected` and every `annotations` target are keyed on a **sexp
path**, an element index. A cons cell has no element index, and the cons path is
**branded** precisely so the compiler refuses the cast.

So this drawing links the two grammars **by span AND kind together** — two nodes
correspond when their offsets agree _and_ their kinds agree (pair↔branch,
leaf↔leaf, empty↔empty). Kind is load-bearing, not decorative: in `'x` the cons
pair and the element leaf both span the same two offsets, and without the kind
node-kind test a cell would light the wrong node with nothing reporting a
failure.

In `skeleton` mode spans are **forbidden** (obligation 1), so it falls back to a
**structural** link that pairs the two trees positionally, walks them together,
and **stops at the first divergence rather than guessing past it**. Exact for
synthetic trees, since an element array cannot express a dotted tail.

## What did not survive transport

⚠ **No `isConsPair`.** The bench narrowed cons cells with a guard function built
on `Array.isArray`. Upstream is explicit that _"narrowing is three positive
tests and no guard function… `Array.isArray` is never needed and must not be
used"_, and that guard was **retired when the shape helpers were established**.
Narrow with `typeof cell === 'string'` for the leaf and `cell === null` for the
empty list; what remains is the pair.

## Known weakness, measured

**Width.** `(define (fact n) …)` measured **994px**. The cdr chain is inherently
wide, there is no zoom or collapse, and a real program runs off screen fast.
`focus` is the answer, and it is available.

⚠ **The dot has no node here.** The cons grammar consumes it as syntax, so an
exercise targeting a `.` leaf shows nothing in this drawing while every other
drawing shows the target. Measured: element→cons translates **148/157 (94.3%)**,
and the 5.7% it misses is that one thing. **Unruled** — see the open items in
[`../../../../lib/shapes/LOSS-LEDGER.md`](../../../../lib/shapes/LOSS-LEDGER.md).

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
