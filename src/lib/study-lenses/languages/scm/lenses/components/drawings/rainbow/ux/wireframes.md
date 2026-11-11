<!-- cspell:ignore wireframes colour -->

# wireframes — rainbow

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

**Drawn on the source**, so a lens that hides the text must not offer it.
**Nothing moves.** The text is exactly what was typed, and colour carries the
whole structure.

## Full

```text
       (define (square x) (* x x))
       ╵      ╵          ╵
       │      │          └─ depth 2 hue
       │      └─ depth 2 hue
       └─ depth 1 hue, and DEFINE is heavier — special form
```

**Three independent channels, three different sources of truth.** The kill
question was _"is it one CSS rule wide?"_ — depth hue on a preformatted block,
which a learner's editor already does better. The answer is the second and third
channels, which no editor has.

| channel        | from                        | and the difference from an editor                                                                                                                                                                                                                                                         |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **hue**        | per-character nesting depth | an editor colours the **brackets** by depth; this colours **every character** by the depth of the form it is inside, so you can read the nesting of a line with no brackets on it                                                                                                         |
| **typography** | the lexer's own verdict     | modulates weight and chroma **within** the depth hue, so the channels cannot fight: a `define` is a heavier, fuller version of its own depth colour. And special-form is **position-sensitive** — `(define x 1)` is marked where `(list define)` is not; an editor's tokenizer marks both |
| **residue**    | what the reader kept        | the channel no editor has at all                                                                                                                                                                                                                                                          |

## Residue — three states, not two

```text
       (a b) ; a note
       ─────╴╴╴╴╴╴╴╴╴
       owned   inert        nothing covers the comment at all

       (a ')
       ──── ̶ ̶
       owned  dropped       a form's span COVERS this, but no sexp IS it
```

⚠ **The correction that forced a third state, measured.** A dropped `'`
**inside** a form is owned by the enclosing branch: in `"(a ')"` index 3 belongs
to `$.0` and is still dropped. **Only a top-level dropped prefix is inert.**
Ownership answers _whose span covers this?_; residue answers _did the reader
keep it?_ — two questions, two channels.

**Dropped text is struck through; inert text is dimmed.** They must not share a
treatment: one means _the reader threw this away inside a form you are in_, the
other means _you are not inside anything here_.

## Skeleton

This drawing has **no useful skeleton**. Its entire content is the source text,
and skeleton mode may not read the source. A lens that hides lexemes should
reach for `boxes`; the picker offers this drawing only where a source exists.

## Blanked — and the obligation this drawing does not meet

```text
       (define ▁▁▁▁▁▁ 1)
               ▲
               six glyphs for a six-character identifier
```

⚠ **This drawing emits one glyph per hidden character, so a blank leaks its
lexeme's length.** Obligation 2 is **not met** here.

**Why it is not simply fixed:** a neutral-width blank would move every following
character, which breaks the per-character alignment that is the premise of the
whole on-the-source family. Neutrality and alignment **genuinely conflict**, and
the conflict is **unruled** — reported as a measurement, never as a gate. See
[`../../../../../lib/shapes/LOSS-LEDGER.md`](../../../../../lib/shapes/LOSS-LEDGER.md)
§ Open.

## Marked, ghosted, focused

A marked region gets a background wash, not a recolour — hue is spoken for. A
**ghost** appears as a dashed caret between two characters at its parent's
index, occupying no width, because there is no text there to occupy any.

Focused: text outside the focused form is dimmed to near-background rather than
removed, for the same alignment reason as the blank.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
