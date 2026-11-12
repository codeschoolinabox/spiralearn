# lenses

The **text lenses** — the lenses that read a program as characters and take the
snippet alone — and their helpers. A text lens still works when the program is
broken: parsons scrambles lines, writeme writes into a blank. Every lens that
instead reads a structure the language defines lives with its language under
[`../languages/<id>/lenses/`](../languages/README.md), and the contract both
kinds satisfy is [`../contracts/lenses/`](../contracts/lenses/README.md).

## What lives here

```text
lenses/
  README.md                this file — the text-lens shelf, and the line that puts a lens here
  parsons/                 reorder the program's lines — a text lens
  writeme/                 write the program from a prompt — a text lens
  lib/                     the text lenses' helpers — plain TypeScript, no React, lens-agnostic
  components/              ○ none yet — React the text lenses would share, core logic beside the view
  agent-lenses.concept.md  a concept note on agent-driven lenses (not a lens)
```

- [`parsons/`](./parsons/README.md) — the Parsons exercise: the program's lines,
  shuffled, for the learner to put back in order.
- [`writeme/`](./writeme/README.md) — the blank-page exercise: the learner
  writes the program; the lens supplies the editor, the keyword vocabulary and
  the snippet-free autocomplete.
- [`lib/`](./lib/README.md) — the text lenses' helpers:
  `snippet-free-autocomplete` and `js-keywords`, single-file leaves the shelf's
  own README documents
  ([DEV.md § Directory Documentation Convention](../../../../DEV.md#directory-documentation-convention)).
  Today writeme imports the autocomplete and the autocomplete reads the keyword
  table; they stay here because later text lenses may want an editor's
  completion without snippet templates or a keyword table. The shelf's README
  states two rules for it — a helper used by exactly one lens lives in that
  lens's own `lib/`, and no React — the first stricter than the package's
  **up-or-across**, which lets a member sit on any shelf its importers reach,
  the second the package's rule for every `lib/`. Nothing a machine lens imports
  sits here: reproducible shuffling, which a machine lens needs too, is
  `seeded-random` on the package's shelf,
  [`../lib/utils/`](../lib/utils/README.md). Components more than one lens
  shares — stateful ones as well, their core logic in plain TypeScript tested
  apart from the view — live in a `components/` shelf every importer reaches:
  `lenses/components/` if two text lenses ever share one, a language's
  `lenses/components/` for its own, the package's `components/` when the
  orchestrator or a second language shares it (none exists yet).
- `agent-lenses.concept.md` — a concept note, kept where it was written.

## The line: text lens, machine lens

The line is written out here, verbatim, because this shelf is defined by it.

The line is what a lens **reads**, never why it reads it or how simplified its
picture is:

- a **text lens** reads characters — lines, words, whitespace, a comment marker
  matched by pattern — and takes the snippet alone;
- a **machine lens** reads a structure the language defines — a nesting, a token
  stream, a tree, scopes — however shallow, however much its view then hides,
  and takes the embodiment.

**The operational test:** break the program. A text lens still works (parsons
scrambles lines, writeme writes, an outline by indentation outlines); a machine
lens has nothing to read and closes with the barring edge — except a lens over
the skim, which is a machine lens by what it reads but sits at `source`, where a
broken program still has a skim. A machine lens may declare any phase, `source`
included — the `source` station itself is always present and never barred: one
socratizer per language, only the active language's in the dropdown. Source
lenses "are for things like parsons or writeme that treat the code as text, not
parsed instructions of any sort (even if there's a little language-specific
logic for things like formatting or stripping comments, but that can be a light
abstraction layer within the lens)"; "language-specific lenses can also be
source-phase keyed! they just take an embodiment instead."

**Projection, not a second source:** Scheme's tree-of-instructions (skim) lens
and its cons drawings are two pictures of one reading — the reader's first move
is nesting parentheses into combinations (SICP 1.1.1), datums come after — so
the skim lens is a machine lens that is subtractive and re-interpretive on the
`scm` canon, the same relation as a level's notional machine to its language's.

**One truth:** the skimmer is language machinery the `scm` module owns — an
internal reading of the source and its cons structure, not a phase — never
re-implemented inside a lens: two lenses must not disagree about one program.

**The light-layer allowance for text lenses** is text operations only: strip
lines by a per-language comment-marker table, normalise whitespace, split on
lines; the moment it nests, it has parsed and belongs behind the embodiment.

Examples: parsons, writeme, an indentation outline — text; a parenthesis outline
(skim tree), cons/box-and-pointer drawings, scanme, spellme, quiz, socratize —
machine. The dropdown consequence: with the language's phases published — its
specification's stages, tokens to evaluation — a broken program bars the phases
after the stage that failed, the text lenses and the skim's lenses remain at
`source` — the line is the panel's own behaviour.

## What the shelf still carries that the line says it should not

`writeme/core.ts` imports the `Embodiment` and `Facts` types from the JavaScript
module [read: `writeme/core.ts`, its imports] (the lens contract's
`applicability` signature carries the embodiment, until the text lenses take the
snippet alone); both lenses' tests build a JavaScript embodiment to render
against; and `lib/js-keywords.ts`, a JavaScript keyword table, sits on this
shelf. The operational test above still holds for both lenses — a broken program
does not close them — so their kind is not in question; the residue is. Where a
text lens's per-language _data_ lives when Scheme arrives (a keyword table, the
comment-marker table the light-layer allowance names) — here as `lib/<lang>-…`,
under `languages/<id>/`, or behind a registry — is open, and is decided before
the lens contract's `types.ts` locks.

## Why this shelf is thin

This directory holds neither every lens nor the lens contract. The five machine
lenses that read the JavaScript embodiment (scanme, spellme, quiz, socratize,
debug-props) live under [`../languages/js/lenses/`](../languages/js/README.md)
because they read that embodiment; the Scheme drawings under
[`../languages/scm/lenses/components/drawings/`](../languages/scm/lenses/components/drawings/README.md)
because Scheme's lenses share them; the contract under
[`../contracts/lenses/`](../contracts/lenses/README.md) beside the other three
kinds. What stays is what reads text. `lib/`'s README was written for the shared
helpers when the Scheme members sat here, and it still names them.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- Contract: [`../contracts/lenses/README.md`](../contracts/lenses/README.md).
- Siblings: [`../languages/`](../languages/README.md),
  [`../contracts/`](../contracts/README.md),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
