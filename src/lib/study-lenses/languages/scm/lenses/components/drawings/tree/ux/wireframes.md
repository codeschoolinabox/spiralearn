<!-- cspell:ignore wireframes colour -->

# wireframes — tree

What this picture looks like at each state it can be in. The shell's own
arrangement is [`../../ux/wireframes.md`](../../ux/wireframes.md); this is the
inside of the stage.

Source throughout: `(define (square x) (* x x))`.

## Full, elements

```text
                     ╭────────────╮
                     │ define   ③ │      ← the box says its head; underline =
                     ╰──┬───┬───┬─╯        special form; ③ = three elements
                ┏━━━━━━━┛   │   └─────────────┐
           ╭────┸───╮  ╭────┴─────╮      ╭────┴────╮
           │ define │  │ square ② │      │  *   ③  │
           ╰────────╯  ╰──┬────┬──╯      ╰─┬──┬──┬─╯
                      ┏━━━┛    │       ┏━━━┛  │  └──┐
                   ╭──┸───╮ ╭──┴╮    ╭─┸─╮ ╭──┴╮ ╭──┴╮
                   │square│ │ x │    │ * │ │ x │ │ x │
                   ╰──────╯ ╰───╯    ╰───╯ ╰───╯ ╰───╯

   ━ the thick edge goes to the head, which is also a child of its form

   ((f x) y) — a form whose head is not a leaf:

                     ╭─────────╮
                     │ ⟨ ⟩   ② │      ← no lexeme to show, so the bracket pair
                     ╰──┬───┬──╯
                   ┏━━━━┛   └───┐
              ╭────┸───╮      ╭─┴─╮
              │  f   ② │      │ y │
              ╰────────╯      ╰───╯
                  …
```

**Hue on the label is the leaf's kind. An underline is special-form. The box
fill is depth.** Three facts, three properties, no overlap. A box says its
form's head and wears the head's hue and underline — the head is also drawn as
the form's first child, on the thick edge. The pill counts the form's elements
and sits on every branch that is not blanked. The bracket pair ⟨ ⟩ appears only
where a form's head is not a leaf, so there is no lexeme to show.

⚠ **The underline is load-bearing, not a style choice.** Labels are
width-measured by a hidden probe in the **normal** face; a bold or italic run
would be wider than what was measured, which is the clipping defect the
extraction fixed. **Do not substitute weight or slant** — on any label: every
label is painted in the face it was measured in.

## Skeleton

```text
                     ╭─────╮
                     │  ③  │           a pill and no lexeme, no colour
                     ╰┬──┬─┬╯
                ┏━━━━━┛  │ └──────────┐
             ╭──┸╮    ╭──┴──╮      ╭──┴──╮
             │ • │    │  ②  │      │  ③  │
             ╰───╯    ╰┬───┬╯      ╰┬──┬─┬╯
                    ┏━━┛   │     ┏━━┛  │ └─┐
                  ╭─┸─╮  ╭─┴─╮ ╭─┸─╮ ╭─┴─╮ ╭┴──╮
                  │ • │  │ • │ │ • │ │ • │ │ • │
                  ╰───╯  ╰───╯ ╰───╯ ╰───╯ ╰───╯
```

**Every leaf is an identical mark in a box of its own, and nothing is
coloured.** `kinds` is source-derived, so honouring it here would be a tell a
synthetic tree cannot have. A branch shows its pill and no lexeme — a head label
would leak one — so the pill carries the whole story: _a form of n_. **Depth
shading stays on** — it is derived from shape.

## A blank, and a blanked branch

```text
                     ╭────────────╮                    ╭────────────╮
                     │ define   ③ │                    │ ▁▁▁▁     ③ │ ← blanked HEAD:
                     ╰──┬───┬───┬─╯                    ╰──┬───┬───┬─╯   the box's label
                ┏━━━━━━━┛   │   └──────┐          ┏━━━━━━━┛   │   └─┐  and hue go too
           ╭────┸───╮  ╭╌╌╌╌┴╌╌╌╮  ╭───┴───╮  ╭╌╌╌┸╌╌╌╮  ╭────┴───╮ ╭┴───────╮
           │ define │  ╎  ▁▁▁▁  ╎  │ *   ③ │  ╎ ▁▁▁▁  ╎  │ square②│ │ *    ③ │
           ╰────────╯  ╰╌╌╌╌╌╌╌╌╯  ╰───────╯  ╰╌╌╌╌╌╌╌╯  ╰────────╯ ╰────────╯
                       ↑ blanked BRANCH:      ↑ the blanked head child
                         dashed, no children,    itself: dashed, as any blank
                         no pill
```

**A blank is a dashed, fixed-width placeholder.** Its border is dashed — the
ghost's is dotted and hangs on a dashed edge, so the two never look alike. It
does not size to the hidden lexeme — width is an answer — and its fill is the
same whether it hides a leaf or a form. **A blanked branch stops drawing its
children** and shows no pill: its content _is_ its children, and a placeholder
must not advertise how many things fill it. **A blanked head blanks its box
too**: the box says its head, so it would otherwise print the answer the blank
is hiding, and its hue would give it away by colour.

## Marked, and ghosted

```text
   before                                  with a ghost before element 2

          ╭────────────╮                         ╭────────────╮
          │ define   ③ │                         │ define   ③ │
          ╰──┬───┬───┬─╯                         ╰──┬───┬───┬─╯
       ┏━━━━━┛   │   └────┐               ┏━━━━━━━━━┛   │   └──┬───────────┐
  ╭────┸───╮ ╭───┴──────╮ ╭┴──╮      ╭────┸───╮ ╭───────┴──╮   ╎      ╭────┴──╮
  │ define │ │ square ② │ │ … │      │ define │ │▓square ②▓│ ┌┈┴┈┐    │  *  ③ │
  ╰────────╯ ╰──────────╯ ╰───╯      ╰────────╯ ╰──────────╯ ┊ ▨ ┊    ╰───────╯
                                                 ↑ marked:   └┈┈┈┘
                                                 its box     ↑ the ghost: dotted,
                                                 filled      on a dashed edge; it takes a
                                                                place; its sibling
                                                                moves aside and the
                                                                parent re-centres
```

**A mark fills its box** with the mark's tint — here `target` — so a marked node
reads at a glance without changing its label or width.

**A ghost sits where the form would have been, and takes its place.** Its
siblings move aside and its parent re-centres over them: a gap the learner can
see is the point. It is keyed by _parent + index_, not by a path, because a path
only exists for a node that is there — and it is an **insertion point**, so it
can sit beside an existing node at the same index.

## Focused

```text
   (the stage)  whole source › form 1 › element 2      ← the trail heads the stage

                  ╭─────────╮
                  │  *    ③ │       the focused sexp IS the root; its wash
                  ╰─┬──┬──┬─╯       starts again at depth 0, its paths stay real
                ┏━━━┛  │  └──┐
              ╭─┸─╮ ╭──┴╮ ╭──┴╮
              │ * │ │ x │ │ x │
              ╰───╯ ╰───╯ ╰───╯
```

## Cons, and why it is tall

```text
          ╭───────╮
          │ 1   ② │      (1 2 3) under cons: a pair is a two-element form,
          ╰─┬───┬─╯      so three levels, not one
          ┏━┛   └──┐
        ╭─┸─╮   ╭──┴────╮
        │ 1 │   │ 2   ② │
        ╰───╯   ╰─┬───┬─╯
                ┏━┛   └──┐
              ╭─┸─╮   ╭──┴────╮
              │ 2 │   │ 3   ② │
              ╰───╯   ╰─┬───┬─╯
                      ┏━┛   └──┐
                    ╭─┸─╮   ╭──┴─╮
                    │ 3 │   │ () │   the empty list: the leaf '()' here,
                    ╰───╯   ╰────╯   drawn with the same () face
```

⚠ **Measured caveat, left as it is.** A cons tree is far deeper and the picture
grows one row per level, so cons drawings are tall and thin where element
drawings are short and wide. The depth wash is capped
([`../face-tree.ts`](../face-tree.ts) states the cap), so the box wash stops
carrying information sooner here. **Deliberately not tuned per shape** — raising
the cap for one side would make the two pictures differ in the _drawing_ as well
as in the _data_, which is the comparison the toggle exists to keep clean.
`focus` is the answer to the height.

## Malformed source

The reader is lenient and always returns a tree, so there is **no error state**.
`(define (square x` draws the same picture with one branch whose span runs to
end of source; nothing here reports a failure, because that is the source-drawn
family's job.

## No forms

```text
   (the stage)  no forms
```

A source with nothing in it — empty, or only whitespace and comments — reads as
an empty sequence. The drawing says _no forms_ in the stage rather than drawing
an empty box; it is the one empty state, and it is not an error.

```text
   (the stage)   ┌┈┈┈┐      an empty program with a ghost before form 1:
                 ┊   ┊      the ghost is drawn in place of "no forms" —
                 └┈┈┈┘      the missing form is the whole answer
```

**A ghost in an empty program replaces _no forms_.** A lens that marks the
missing first form (a ghost on the sequence, before index 0) is saying something
is missing where nothing is; the picture draws that ghost, alone, and says
nothing else.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
