# stack-scrub

**"What am I inside right now", at every offset.** Drag the caret through the
source and the column beside it shows the forms currently **open** at that
offset: outermost at the top, innermost at the bottom, each labelled with its
head lexeme and where it opened.

Drawn **on the source**. Declares the **elements** shape only.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## Why it exists

That is the **left-to-right reading model** for Lisp, and it is the mental
operation a beginner is actually failing to perform. Every other drawing in the
family shows the **finished structure**; none of them shows the **act of reading
it**.

## Two things it refuses to fake

1. **Open is not the same as covered.** A form is open at caret `k` when the
   caret has passed its opener and has **not** yet passed its closer — except
   where the form was never closed at all, in which case it stays open through
   end of source. The reader reports that as an unclosed-list failure whose span
   is the **orphaned opener**, so a form is unclosed exactly when a failure
   starts where the form starts. This is what makes `(define (square x) (* x x)`
   sing: scrub to the end and **the column refuses to empty**.

2. **Characters owned by nobody stay owned by nobody.** The ownership index is
   null over comments and inter-form whitespace; hovering there reports nothing,
   never a neighbour's path.

   ⚠ **Corrected, because an earlier version of this claim was measured wrong:**
   in `(a ')` the `'` is covered by `$.0`'s span, so its owner **is** `$.0`, not
   nothing. Only a **top-level** dropped prefix is inert. Reporting `$.0` there
   is still the right answer to _what am I inside_ — you genuinely are inside
   that form — so the strip keeps doing it and **marks the character instead**:
   struck through, meaning _a form covers this text and no sexp is it_.

## Blank width

⚠ Like `rainbow`, this drawing emits **one glyph per hidden character**, so a
blank leaks its lexeme's length — obligation 2 is **not** met. Reported as a
measurement, not a gate, pending the source-drawn ruling.

## What it reads

`tree` · `spans` · `source` · `failures` · `mode` · `annotations` · `hovered` ·
`selected` · `focus` · `kinds` · `expandAbbreviations`.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
