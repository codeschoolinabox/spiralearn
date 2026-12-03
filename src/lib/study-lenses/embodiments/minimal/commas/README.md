# commas — the embodiment module that reads a second notation

A second notation of the test-only language
[`minimal`](../../../evaluators/minimal/README.md): the same numbers, separated
by commas.

```text
3, -1,20
```

It exists so that the contracts' conformance suites are proven against what the
[`minimal`](../minimal/README.md) module cannot show them: two notations of one
language, each with its own extension; a build whose canonical source is not its
source as written, so that a place's two spans differ; one evaluator offered by
two modules; and all three of its language's evaluators offered, the one that
only settles among them. No learner route reaches it.

No DOCS.md: no data crosses this module's files.

## The notation

- A program is zero or more **items** separated by commas. Spaces, tabs and line
  breaks may stand on either side of a comma, and before the first item and
  after the last.
- An item is a number as `minimal` writes one — an optional `-` and one or more
  digits. The module reads the lowered text's words, not the items: whitespace
  inside an item splits it into two words, so `3 4, 5` reads three numbers, and
  an empty item leaves no word, so `3,,5` reads two. Reading stops at the first
  word that is not a number.
- The empty program is a program.

It declares the one extension `commas`, and no other module does.

## Its lifecycle

Three phases, the same for every program:

| phase     | what a learner studies there | the stage behind it           |
| --------- | ---------------------------- | ----------------------------- |
| `text`    | the program as written       | canonicalizing — the lowering |
| `numbers` | each number, read in order   | reading                       |
| `total`   | the sum                      | totalling                     |

**Canonicalizing lowers the notation.** It rewrites the source as written into
the text the `minimal` notation would write: every separator — one comma with
the whitespace that follows it and, before it, the whitespace no earlier
separator took — becomes one space, and every other character stands as it is,
whitespace before the first item and after the last included. That lowered text
is this module's **canonical source**, and the text map ties the two: each
separator is a pair from the separator to its one space, and each stretch
between separators a pair whose two stretches are the same text, so that the
pairs cover both texts whole. It never fails. The module has nothing to
translate, takes no pack, and is available in every human language.

**Reading** splits the canonical source on whitespace and reads each word as a
number, as its own code and not the `minimal` module's. It fails at the first
word that is not one. That failure is studied in `numbers`, which stays open,
and the barring edge falls on `total`: its cause names the stage, frames the
failure with the word quoted, and carries the word's place — its span in the
lowered text and, beside it, where the learner wrote it. Totalling never fails.

## What it builds

- **facts** — how many separators it lowered, the numbers read, and their total,
  or `null` for the total where reading failed
  ([`CommasFacts`](./types/commas-facts.ts)). Each number is a static entity:
  its id is `number:<index>`, the index its place among the lowered text's
  words, from zero — the id the language's evaluators derive from the same
  program value — and its stage is `reading`. Its `span` is in the lowered text
  and its `written` in the source as written: for `3, -1,20` the second number
  is at 2 to 4 in the lowered text `3 -1 20` and at 3 to 5 in what was written.
- **entwinement** — the numbers again, the same objects: `byId` under each
  number's id, and `byOffset.reading` with one slot per code unit of the
  canonical source. `reading` is its one stage key, present for every program.
- **features** — `number` where the program has any number, then `negative`
  where one is below zero: the language's two ids, which its modules share.
- **evaluations** — it lists all three of the language's evaluators — `tally`
  first, its default, then `ledger`, then `total` — and offers them all. It
  carries one for each whose applicability accepted the program value, which is
  the canonical source alone. It carries
  [`total`](../../../evaluators/minimal/total/README.md) for every program. It
  carries [`tally`](../../../evaluators/minimal/tally/README.md) where it
  accepts — not where it rejects, and not where its applicability throws, in
  which case the embodiment's evaluator faults name it. It carries
  [`ledger`](../../../evaluators/minimal/ledger/README.md) where every word is a
  number. Each stands beside an initial state whose running sum is zero. The
  events a run of `tally` delivers, and its result's events, arrive with each
  span in both texts. So do the events a run of `ledger` lists on its result,
  the only place they are: its handle has no iterator before the module wraps it
  and none after.
- **the rest of the envelope** as the contract states it: the snippet and the
  module id, `minimal:commas`; the three phases with their labels resolved; the
  pack and the posture as handed; nothing left untranslated.

Its build is synchronous, and passes its result through the package's
`freezeAndBrand`. It holds no freeze exception.

## Its guard

`isCommasFacts` accepts a value of the facts' shape — a separator count that is
a whole number, an array of numbers, each with its id, its stage and its place
in both texts, and a total that is a number or `null` — and rejects everything
else, the `minimal` and `bare` modules' facts among it.

## What sits beside it

- [`types/`](./types/) — its facts' type.
- [`catalogs/`](./catalogs/) — its names, the labels of its `numbers` and
  `total` phases and its reading stage's framing, in English. The `text` phase's
  labels are the language's, in [`../catalogs/`](../catalogs/).

It has no level: the language's one level sits with the `minimal` module, and
answers that it cannot judge an embodiment this module built.

## Navigation

- Parent: [`../README.md`](../README.md) — the language's embodiment modules.
- The language it produces:
  [`../../../evaluators/minimal/`](../../../evaluators/minimal/README.md).
- The contract:
  [`../../../contracts/embodiments/`](../../../contracts/embodiments/README.md)
  — § What a build takes says what canonicalizing is for a notation that is
  lowered.
