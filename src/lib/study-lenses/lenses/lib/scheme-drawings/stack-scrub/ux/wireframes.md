<!-- cspell:ignore wireframes colour scrub -->

# wireframes — stack-scrub

What this picture looks like at each state. The shell's own arrangement is
[`../../ux/wireframes.md`](../../ux/wireframes.md).

**Drawn on the source**, so a lens that hides the text must not offer it.

## Scrubbing

```text
       (define (square x) (* x│x))        ┌─ OPEN HERE ──────────┐
                              ▲           │ define    at col 0   │
                              caret       │   (…)     at col 19  │
                                          └──────────────────────┘
                                            outermost at the top,
                                            innermost at the bottom
```

**The column shows the forms currently OPEN at the caret**, each labelled with
its head lexeme and where it opened.

**Why this drawing exists:** that is the **left-to-right reading model** for
Lisp, and it is the mental operation a beginner is actually failing to perform.
Every other drawing shows the **finished structure**; none shows the **act of
reading it**.

## The column that refuses to empty

```text
       (define (square x) (* x x)│        ┌─ OPEN HERE ──────────┐
                                 ▲        │ define    at col 0  ⚠│
                                 end      └──────────────────────┘
                                            still open at end of source
```

**Open is not the same as covered.** A form is open at caret `k` when the caret
has passed its opener and has not yet passed its closer — **except** where the
form was never closed, in which case it stays open through end of source.

The reader reports that as an unclosed-list failure whose span is the **orphaned
opener**, so a form is unclosed exactly when a failure starts where the form
starts. **This is what makes `(define (square x) (* x x)` sing: scrub to the end
and the column refuses to empty.**

## Hovering text nobody owns

```text
       (a b) ; a note
              ▲                           ┌─ OPEN HERE ──────────┐
              hovering here               │  (nothing)           │
                                          └──────────────────────┘
```

**Characters owned by nobody stay owned by nobody.** The ownership index is null
over comments and inter-form whitespace; hovering there reports nothing, **never
a neighbour's path**.

## Hovering text a form covers but no sexp is

```text
       (a ')
           ▲                              ┌─ OPEN HERE ──────────┐
           hovering the dropped prefix    │  $.0      at col 0   │
                                          └──────────────────────┘
                                            and the character is
                                            STRUCK THROUGH in the source
```

⚠ **Corrected, because an earlier version of this claim was measured wrong.**
This drawing used to list _text the reader dropped_ among the unowned. In
`(a ')` the `'` is covered by `$.0`'s span, so its owner **is** `$.0`. **Only a
top-level dropped prefix is inert.**

Reporting `$.0` there is still the right answer to _what am I inside_ — you
genuinely are inside that form — so the strip keeps doing it and **marks the
character instead**: struck through, meaning _a form covers this text and no
sexp is it_.

## Blanked — and the obligation this drawing does not meet

⚠ Like `rainbow`, this drawing emits **one glyph per hidden character**, so a
blank leaks its lexeme's length. Obligation 2 is **not met**, for the same
reason and with the same unruled conflict between neutrality and alignment.

## Marked, ghosted, focused

A marked form is tinted **in the column** as well as in the text, so a learner
scrubbing can see when they have entered it. A **ghost** appears in the column
as a dashed row at its parent's depth — _something should be open here_ — which
is the only place in the family where a ghost is a temporal signal rather than a
spatial one.

Focused: the source outside the focused form is dimmed and the caret is clamped
to its span, so scrubbing cannot leave the subtree.

## Navigation

[`../README.md`](../README.md) ·
[`../../ux/wireframes.md`](../../ux/wireframes.md)
