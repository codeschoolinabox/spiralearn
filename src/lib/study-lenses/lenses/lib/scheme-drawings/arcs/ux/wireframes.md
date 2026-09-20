<!-- cspell:ignore wireframes colour -->

# wireframes — arcs

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

**Drawn on the source**, so a lens that hides the text must not offer it — and
the picker removes it rather than disabling it.

## Balanced source

```text
        ╭───────────────────────────────────╮
        │      ╭─────────────╮   ╭────────╮ │
        │      │             │   │        │ │
       (define (square x)         (* x x)   )
```

**One arc per branch**, springing from the character that opened it and landing
on the one that closed it. **Height is depth, outermost highest**, so the arcs
nest exactly the way the brackets do and **never cross**.

**The whole claim: balanced source draws a set of arches that all land.**

## Unclosed — the arc with no landing

```text
        ╭────────────────────────────────────────▶
        │      ╭─────────────────────────────────▶
        │      │      ╭──────────────────────────▶
       (define (square x
```

**An unclosed list gets a span running to the end of the source**, so its arc
rises and then simply **leaves the page**. `(((` becomes three ledges at three
heights, **not one of them coming down**.

**No diagnostic text is needed.** You can see the source did not finish, and
that is why this is the drawing for a bracket-balancing exercise.

## Unexpected close — a landing site with no arch

```text


              ╳      ╳      ╳
       ┄┄┄┄┄┄┄┆┄┄┄┄┄┄┆┄┄┄┄┄┄┆┄┄┄
       (a b)  )      )      )
```

**An unexpected close produces no branch at all**, so there is nothing to draw
an arc from: a dashed stub with a cross on top. `)))` is three of those and
**zero arcs**, which is precisely what the reader built from it — nothing.

## An unterminated run

```text
       (display "hello
                ┄┄┄┄┄┄┄┄┄  ← a dashed RULE under the swallowed run,
                              not a point mark
```

An unterminated string or block comment **swallows a run**, so it gets a rule
rather than a mark. Three failure shapes, three visual treatments: an arc that
does not land, a stub with no arc, a rule under a run.

## Multi-line — arcs wrap, they do not span

```text
       (define (fact n)          ╭──────────────────▶
         (if (= n 0)             │   ╭──────────────▶
             1                   │   │
             (* n (fact (- n 1))))│   ╰──────────────◀
                                 ╰──────────────────◀
```

**A form crossing a line break is cut at the margin and continues at the same
height on the next line.**

The rejected alternative was one tall canvas over the whole block, with arcs
leaping from line 1 to line 4. **It loses immediately on a four-line
definition:** such an arc has to travel over lines 2 and 3, so it either covers
the source it is annotating or the band grows tall enough to push the text
apart. Wrapping costs the single continuous silhouette and keeps the text
readable, which is the trade this family always makes.

## Blanked, marked, focused

```text
        ╭───────────────────────────────────╮
        │      ╭─────────────╮   ╭════════╮ │   ═ marked arc
        │      │             │   │        │ │
       (define (▁▁▁▁▁▁ x)         (* x x)   )
```

A blank replaces the lexeme **in the text**; the arc above it is unchanged,
because an arc is about brackets and not about what sits between them.

Focused: only the focused form's own arc and its descendants are drawn; the text
outside it is dimmed rather than removed, because removing it would move every
remaining character and break the alignment the drawing rests on.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
