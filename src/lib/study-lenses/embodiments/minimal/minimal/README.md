# minimal — the embodiment module that reads the numbers

A module that builds a `minimal` program's embodiment: it reads the program's
numbers, adds them up, and says where reading stopped if it did. It declares the
one extension `minimal`, which the [`bare`](../bare/README.md) module declares
too: which of the two builds a snippet is named by whoever loads it.

No DOCS.md: no data crosses this module's files.

## Its lifecycle

Three phases, the same for every program:

| phase     | what a learner studies there | the stage behind it                                 |
| --------- | ---------------------------- | --------------------------------------------------- |
| `text`    | the program as written       | canonicalizing — the identity: nothing to translate |
| `numbers` | each number, read in order   | reading                                             |
| `total`   | the sum                      | totalling                                           |

**Reading** splits the canonical source on whitespace and reads each word as a
number. It fails at the first word that is not one. That failure is studied in
`numbers` — which stays open, showing the numbers read before it — and the
barring edge falls on `total`, the first phase that needs every number: its
cause names the stage, frames the failure with the word quoted, and carries the
word's place. Canonicalizing and totalling never fail.

## What it builds

- **facts** — the numbers read, each with its place, and their total, or `null`
  for the total where reading failed
  ([`MinimalFacts`](./types/minimal-facts.ts)). Each number is a static entity:
  its id is `number:<index>`, the index its place among the program's words,
  from zero, and its stage is `reading`. It carries its `span` and its
  `written`, which are equal here: this module's text map is the identity.
- **entwinement** — the numbers again, the same objects: `byId` under each
  number's id, and `byOffset.reading` with one slot per code unit of the
  canonical source, holding the number that stands there — `-1` fills two slots
  — and `null` on whitespace and past the point where reading stopped. `reading`
  is its one stage key, present for every program, the empty one included.
- **features** — `number` where the program has any number, then `negative`
  where one is below zero; empty for the empty program.
- **evaluations** — it lists two of the language's three evaluators,
  [`tally`](../../../evaluators/minimal/tally/README.md) first, its default,
  then [`total`](../../../evaluators/minimal/total/README.md). It offers both,
  and carries one for each whose applicability accepted the program. It carries
  [`total`](../../../evaluators/minimal/total/README.md) for every program,
  barred or not, since its applicability accepts them all. It carries
  [`tally`](../../../evaluators/minimal/tally/README.md) where every word is a
  number — not where it rejects, and not where its applicability throws. In that
  last case the build settles all the same, and the embodiment's evaluator
  faults name `minimal:tally` with the error's message. So a program with a word
  that is not a number carries `total` and not the module's default. It does not
  list [`ledger`](../../../evaluators/minimal/ledger/README.md), so no
  embodiment it builds carries an evaluation of it. Each stands beside an
  initial state whose running sum is zero. A run of `tally` is wrapped so that
  its events, delivered and in its result, arrive shown and its `fail` is
  carried through.
- **the rest of the envelope** as the contract states it: the snippet and the
  module id, `minimal:minimal`, the canonical source and the identity map, the
  three phases with their labels resolved, the pack and the posture as handed,
  and nothing left untranslated.

Its build is synchronous, and passes its result through the package's
`freezeAndBrand`. It holds no freeze exception.

## Its guard

`isMinimalFacts` accepts a value of the facts' shape — an array of numbers, each
with its id, its stage and its place in both texts, and a total that is a number
or `null`, and no other member — and rejects everything else, the `bare` and
`commas` modules' facts among it.

## What sits beside it

- [`types/`](./types/) — its facts' type.
- [`catalogs/`](./catalogs/) — its names, the labels of the `numbers` and
  `total` phases, the reading stage's framing and its level's label and report,
  in English. The `text` phase's labels are the language's, in
  [`../catalogs/`](../catalogs/), since the `bare` and `commas` modules declare
  that phase too.
- [`levels/`](./levels/README.md) — the levels that judge what this module
  builds.

## Navigation

- Parent: [`../README.md`](../README.md) — the language's embodiment modules.
- The language it produces:
  [`../../../evaluators/minimal/`](../../../evaluators/minimal/README.md).
- The contract:
  [`../../../contracts/embodiments/`](../../../contracts/embodiments/README.md).
