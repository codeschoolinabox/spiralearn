<!-- cspell:ignore parsons writeme scanme spellme socratize embodiments -->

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
  lib/                     the text lenses' helpers — plain TypeScript, no React (Track B's README; lens-agnostic)
  components/              ○ none yet — React the text lenses would share, core logic beside the view
  agent-lenses.concept.md  a concept note on agent-driven lenses (not a lens)
```

- [`parsons/`](./parsons/README.md) — the Parsons exercise: the program's lines,
  shuffled, for the learner to put back in order.
- [`writeme/`](./writeme/README.md) — the blank-page exercise: the learner
  writes the program; the lens supplies the editor, the keyword vocabulary and
  the snippet-free autocomplete.
- [`lib/`](./lib/README.md) — the text lenses' helpers: `seeded-random`,
  `snippet-free-autocomplete` and `js-keywords`, single-file leaves the shelf's
  own README documents
  ([DEV.md § Directory Documentation Convention](../../../../DEV.md#directory-documentation-convention),
  human ruling 2026-09-23). Today writeme imports the autocomplete, the
  autocomplete reads the keyword table, and nothing but its own test imports
  `seeded-random` (ledger row 177); they stay here because later text lenses may
  want a seeded shuffle, an editor's completion without snippet templates or a
  keyword table (the agent's choice on the human's delegation, 2026-09-23). The
  shelf's README states Track B's two rules for it — a helper used by exactly
  one lens lives in that lens's own `lib/`, and no React — the first stricter
  than the package's **up-or-across**, which lets a member sit on any shelf its
  importers reach, the second the package's rule for every `lib/` (ledger row
  156). Nothing a machine lens imports sits here. Components more than one lens
  shares — stateful ones as well, their core logic in plain TypeScript tested
  apart from the view — live in a `components/` shelf every importer reaches:
  `lenses/components/` if two text lenses ever share one, a language's
  `lenses/components/` for its own, the package's `components/` when the
  orchestrator or a second language shares it (human ruling 2026-09-23; none
  exists yet).
- `agent-lenses.concept.md` — a concept note, kept where it was written.

## The line: text lens, machine lens

The human ruled the line on 2026-09-21 ("all clear!"); its home is the lens
contract's README (U3's Phase 0 writes it there; it is not there yet), and it is
carried here early, verbatim, because this shelf is defined by it.

The line is what a lens **reads**, never why it reads it or how simplified its
picture is:

- a **text lens** reads characters — lines, words, whitespace, a comment marker
  matched by pattern — and takes the snippet alone;
- a **machine lens** reads a structure the language defines — a nesting, a token
  stream, a tree, scopes — however shallow, however much its view then hides,
  and takes the embodiment.

**The operational test:** break the program. A text lens still works (parsons
scrambles lines, writeme writes, an outline by indentation outlines); a machine
lens has nothing to read and closes with the barring edge. A machine lens may
declare any phase, `source` included (human ruling 2026-09-21; the `source`
station itself — always present, never barred — is the ruling of 2026-09-19):
one socratizer per language, only the active language's in the dropdown. In the
human's words: "source lenses are for things like parsons or writeme that treat
the code as text, not parsed instructions of any sort (even if there's a little
language-specific logic for things like formatting or stripping comments, but
that can be a light abstraction layer within the lens)"; "language-specific
lenses can also be source-phase keyed! they just take an embodiment instead."

**Projection, not a second source:** Scheme's tree-of-instructions (skim) lens
and its cons drawings are two pictures of one reading — the reader's first move
is nesting parentheses into combinations (SICP 1.1.1), datums come after — so
the skim lens is a machine lens that is subtractive and re-interpretive on the
`scm` canon, the same relation as a level's notional machine to its language's.

**One truth:** the skimmer is language machinery the `scm` module publishes as
an early phase (`skim` before `read`), never re-implemented inside a lens — two
lenses must not disagree about one program.

**The light-layer allowance for text lenses** is text operations only: strip
lines by a per-language comment-marker table, normalise whitespace, split on
lines; the moment it nests, it has parsed and belongs behind the embodiment.

Examples: parsons, writeme, an indentation outline — text; a parenthesis outline
(skim tree), cons/box-and-pointer drawings, scanme, spellme, quiz, socratize —
machine. The dropdown consequence: with `skim` and `read` published, a broken
program closes both at the edge and the text lenses remain — the line is the
panel's own behaviour.

## What the shelf still carries that the line says it should not

Measured at the authored follow-up (2026-09-22): `writeme/core.ts` imports the
`Embodiment` and `Facts` types from the JavaScript module (the lens contract's
`applicability` signature carries the embodiment, and U3's Phase 0 rewires the
text lenses to the snippet alone — wave 1's rewire, ledgered under the campaign
plan); both lenses' tests build a JavaScript embodiment to render against; and
`lib/js-keywords.ts`, a JavaScript keyword table, sits on this shelf. The
operational test above still holds for both lenses — a broken program does not
close them — so their kind is not in question; the residue is. Where a text
lens's per-language _data_ lives when Scheme arrives (a keyword table, the
comment-marker table the light-layer allowance names) — here as `lib/<lang>-…`,
under `languages/<id>/`, or behind a registry — is open, and is U3's to decide
before the lens contract's `types.ts` locks (raised by the follow-up's ar-1).

## Why this shelf is thin

This directory holds neither every lens nor the lens contract. The five machine
lenses that read the JavaScript embodiment (scanme, spellme, quiz, socratize,
debug-props) live under [`../languages/js/lenses/`](../languages/js/README.md)
because they read that embodiment; the Scheme drawings under
[`../languages/scm/lenses/lib/drawings/`](../languages/scm/README.md) because
Scheme's lenses share them; the contract under
[`../contracts/lenses/`](../contracts/lenses/README.md) beside the other three
kinds (each move is ledgered under § The layout transport, commits 5 to 7, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`). What
stays is what reads text. `lib/`'s README is Track B's document, written for the
shared helpers when the Scheme members sat here; it still names them, and its
owners rewrite it when they resume (ledger row 121).

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- Contract: [`../contracts/lenses/README.md`](../contracts/lenses/README.md).
- Siblings: [`../languages/`](../languages/README.md),
  [`../contracts/`](../contracts/README.md),
  [`../orchestrate/`](../orchestrate/README.md), [`../lib/`](../lib/README.md).
