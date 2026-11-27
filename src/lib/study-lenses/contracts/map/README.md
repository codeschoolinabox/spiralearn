# map

The map kind: how a place in a program is named, and how a place in the
canonical source is tied back to what the learner wrote. A program has two texts
— the **source as written**, in its author's human language, and the **canonical
source**, in English, which every stage after canonicalizing runs on. The map
between them is what lets a parser's error, a level's report or an evaluator's
event, each found in the canonical text, be shown on the learner's own. The
package [README](../../README.md) owns what the shared words mean; this document
owns the contract they name.

No DOCS.md: no data crosses this module's files.

## The contract

- A **span** is a run of text: a start offset, inclusive, and an end offset,
  exclusive, in **UTF-16 code units**. That is the one unit every contract
  speaks. A language whose tokenizer counts in bytes, code points or lines and
  columns converts at that tokenizer's edge.
- **Every span in an embodiment indexes the canonical source** — in its facts,
  its stage causes and its evaluations' events. Spans are stored canonical and
  projected when shown; they are never stored projected, so one span means one
  thing wherever it travels.
- The **entwinement map** is a sorted list of **span pairs**, each naming one
  stretch of the program in both texts. Together the pairs cover both texts
  whole and overlap in neither. Neighbouring stretches that are the same text in
  both are merged into one pair. Translation keeps the order of a program's
  stretches, so the pairs are sorted in both texts at once. Projecting maps an
  offset inside an identity pair exactly, and widens one inside a translated
  pair to that pair's whole written span.
- **The identity map is one pair.** With `hl` English, or a language with
  nothing to translate, both texts are the same and the map is a single pair
  covering the whole source. The pair and the map exist even where they
  coincide, so no consumer branches on whether a program was translated.

An embodiment carries the canonical source and the map. The map is built by the
embodiment module's canonicalizing stage, from what the translator hands back;
what the translator takes and returns is its own member's contract, on the
package's `lib/`.

([`types.ts`](./types.ts) holds the three types.)

## What this kind does not hold

A lens's own map from a surface of its own — a block, a flowchart box — to
source is that lens's, and private. The binding between a language's syntax tree
and the characters it read is that language's own facts'; it has no type here.

## Glossary — the kind's terms

- **span** — a run of text, start inclusive and end exclusive, in UTF-16 code
  units.
- **source as written** — a snippet's `source`.
- **canonical source** — the program in English; the text every span indexes.
- **span pair** — one stretch of a program, as a span in each text.
- **entwinement map** — the sorted span pairs covering a program's two texts.
- **identity map** — the one-pair map of a program whose two texts are the same.
- **projecting** — turning a canonical span into the span of what the learner
  wrote, through the map.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `Span`, `SpanPair`, `EntwinementMap`.
- Carried by: [`../embodiments/`](../embodiments/README.md). Used in slots by:
  [`../message/`](../message/README.md).
