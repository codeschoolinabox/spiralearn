<!-- cspell:ignore wireframes colour -->

# wireframes — tree

What this picture looks like at each state it can be in. The shell's own
arrangement is [`../../ux/wireframes.md`](../../ux/wireframes.md); this is the
inside of the stage.

Source throughout: `(define (square x) (* x x))`.

## Full, elements

```text
              ╭──────────╮
              │  define  │            ← underline = special form
              ╰────┬─────╯
           ┌───────┴────────┐
      ╭────┴───╮       ╭────┴───╮
      │  ( )   │       │  ( )   │     ← anonymous head, bracket pair
      ╰──┬──┬──╯       ╰──┬──┬──╯
      ╭──┴─╮╭┴──╮      ╭──┴╮╭─┴─╮╭──╮
      │square││ x │    │ * ││ x ││ x│
      ╰──────╯╰───╯    ╰───╯╰───╯╰──╯
```

**Hue on the label is the leaf's kind. An underline is special-form. The box
fill is depth.** Three facts, three properties, no overlap.

⚠ **The underline is load-bearing, not a style choice.** Labels are
width-measured by a hidden probe in the **normal** face; a bold or italic run
would be wider than what was measured, which is the clipping defect the
extraction fixed. **Do not substitute weight or slant.**

## Skeleton

```text
              ╭─────╮
              │  ●  │              no lexeme, no colour
              ╰──┬──╯
           ┌─────┴──────┐
      ╭────┴──╮     ╭───┴───╮
      │ ● ● │       │ ● ● ● │
      ╰───────╯     ╰───────╯
```

**Every leaf is an identical mark and nothing is coloured.** `kinds` is
source-derived, so honouring it here would be a tell a synthetic tree cannot
have. **Depth shading stays on** — it is derived from shape.

## A blank, and a blanked branch

```text
      ╭──────────╮            ╭──────────╮
      │  define  │            │  define  │
      ╰────┬─────╯            ╰────┬─────╯
     ┌─────┴─────┐           ┌─────┴─────┐
 ╭───┴──╮   ╭────┴──╮   ╭────┴──╮   ╭────┴───╮
 │ ▁▁▁  │   │ ( )   │   │ ( )   │   │  ▁▁▁   │  ← blanked BRANCH:
 ╰──────╯   ╰───────╯   ╰───────╯   ╰────────╯     no children drawn
```

**A blank is a fixed-width placeholder.** It does not size to the hidden lexeme
— width is an answer. **A blanked branch stops drawing its children**: its
content _is_ its children, and a placeholder must not advertise how many things
fill it.

## Marked, and ghosted

```text
      ╭──────────╮
      │  define  │
      ╰────┬─────╯
     ┌─────┴──────┬ ─ ─ ─ ┐
 ╭───┴──╮     ╭───┴──╮   ┆ ▨ ┆     ← a GHOST: dashed, at parent+index,
 │ ▓▓▓  │     │  ●   │   └ ─ ┘        occupying the position a missing
 ╰──────╯     ╰──────╯                form would have had
   target
```

**A ghost sits where the form would have been and shifts nothing.** It is keyed
by _parent + index_, not by a path, because a path only exists for a node that
is there — and it is an **insertion point**, so it can sit beside an existing
node at the same index.

## Focused

```text
   whole source › form 1 › element 2        ← the trail, in the shell

      ╭────────╮
      │  ( )   │        the focused sexp IS the root
      ╰──┬──┬──╯
      ╭──┴╮╭─┴─╮╭──╮
      │ * ││ x ││ x│
      ╰───╯╰───╯╰──╯
```

## Cons, and why it is tall

```text
      ╭─────╮
      │ ( ) │      (1 2 3) under cons: three levels, not one
      ╰──┬──╯
    ╭────┴────╮
  ╭─┴─╮    ╭──┴──╮
  │ 1 │    │ ( ) │
  ╰───╯    ╰──┬──╯
          ╭───┴───╮
        ╭─┴─╮  ╭──┴──╮
        │ 2 │  │ ( ) │
        ╰───╯  ╰──┬──╯
                 …
```

⚠ **Measured caveat, left as it is.** A cons tree is far deeper and the picture
grows one row per level, so cons drawings are tall and thin where element
drawings are short and wide. The depth cap is five, so the box wash stops
carrying information sooner here. **Deliberately not tuned per shape** — raising
the cap for one side would make the two pictures differ in the _drawing_ as well
as in the _data_, which is the comparison the toggle exists to keep clean.
`focus` is the answer to the height.

## Malformed source

The reader is lenient and always returns a tree, so there is **no error state
and no empty stage**. `(define (square x` draws the same picture with one branch
whose span runs to end of source; nothing here reports a failure, because that
is the source-drawn family's job.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
