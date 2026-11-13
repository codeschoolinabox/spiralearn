# rainbow

**The source itself, coloured by nesting depth.** Nothing moves, nothing is
re-laid-out, no glyph is added or removed: the text is exactly what was typed,
and colour carries the whole structure.

Drawn **on the source**. Declares the **elements** shape only. It is the
cheapest drawing that still teaches, which is the reason to keep it.

**Not built yet.** No code: this README and its `ux/` are its account until a
lens needs it. Its `Drawing` entry, its code and the `DOCS.md` owed beside them
arrive with its build.

## Three channels, three different sources of truth

The kill question put to this drawing was _"is it one CSS rule wide?"_ — depth
hue on a preformatted block and nothing else, which a learner's editor already
does better. The answer is that it carries **three** independent channels, and
no editor carries the second or the third.

1. **Hue = nesting depth.** One ramp, from the ownership index's per-character
   depth. An editor's rainbow-parens plugin colours the **brackets** by depth;
   this colours **every character** by the depth of the form it is inside, which
   is a different and stronger claim — you can read the nesting of a line that
   has no brackets on it.

2. **Typography = lexical class**, from `kinds`, which is the lexer's own
   verdict. Never a regex; a prototype was retired for guessing. Class modulates
   weight and chroma **within** the depth hue rather than taking a palette of
   its own, so the two channels cannot fight: a `define` is a heavier, fuller
   version of its own depth colour. And because special-form is
   **position-sensitive**, `(define x 1)` is marked where `(list define)` is not
   — an editor's tokenizer marks both.

3. **Residue = what the reader kept.** The channel no editor has, and the whole
   reason this drawing belongs to the reader rather than to a syntax
   highlighter. **Three states, not two:**
   - **owned** — some sexp in the tree _is_ this text;
   - **inert** — nothing covers it at all: comments between forms, inter-form
     whitespace, an unterminated string's body;
   - **dropped** — covered by a form's span, but no sexp _is_ this text.

   ⚠ The correction that forced the third state, measured: a dropped `'`
   **inside** a form is owned by the enclosing branch. In `"(a ')"` index 3
   belongs to `$.0` and is still dropped. Only a **top-level** dropped prefix is
   inert. Ownership answers _whose span covers this?_; residue answers _did the
   reader keep it?_

## Blank width

⚠ This drawing emits **one glyph per hidden character**, so a blank here leaks
its lexeme's length — obligation 2 is **not** met. Reported as a measurement,
not enforced as a gate, until the source-drawn family has a ruling on neutral
width. See
[`../../../../lib/shapes/LOSS-LEDGER.md`](../../../../lib/shapes/LOSS-LEDGER.md)
§ Open.

## What it reads

`tree` · `spans` · `source` · `failures` · `mode` · `annotations` · `hovered` ·
`selected` · `focus` · `kinds`.

## Navigation

[`../README.md`](../README.md) · [`ux/wireframes.md`](./ux/wireframes.md) · the
contract in [`../types/`](../types/drawing.ts)
