# bare — the smallest embodiment module

A second module of `minimal`, and the smallest one the embodiment contract
admits: it shows a program's text and reads nothing of it. It declares the
extension `minimal`, as the `minimal` module does, so both build a `minimal`
snippet. It exists so that the contract's conformance suite is proven against a
module that lists no evaluator and names no notional machine — as a module of a
language with no evaluator does, and as this one does by listing none of its
language's three.

No DOCS.md: no data crosses this module's files.

## Its lifecycle

One phase, `text`: the program as written. Canonicalizing is the identity, as
for every module that reads the language's first notation, and no other stage
runs, so no build of this module has a barring edge.

## What it builds

- **facts** — the length of the text, in UTF-16 code units
  ([`BareFacts`](./types/bare-facts.ts)).
- **entwinement** — empty, both indexes: it derives no entity, so it has nothing
  to tie. An id the language's machine names — `number:0` — finds no entity in
  an embodiment this module built, which is no defect.
- **features** — none: it reads no number.
- **evaluations** — none, and so no evaluator fault: it lists no evaluator, so
  its builds ask none.
- **the rest of the envelope** as the contract states it: the snippet and the
  module id, `minimal:bare`; the canonical source and the identity map; the one
  phase with its label resolved; the pack and the posture as handed; nothing
  left untranslated.

Its build returns behind a promise, where the `minimal` module's returns
directly, so the conformance suite is proven against both shapes; it passes its
result through the package's `freezeAndBrand`.

## What sits beside it

- [`types/`](./types/) — its facts' type.
- [`catalogs/`](./catalogs/) — its names, in English. Its one phase's labels are
  the language's, in [`../catalogs/`](../catalogs/).

## Its guard

`isBareFacts` accepts a value of the facts' shape — a length that is a whole
number, and no other member — and rejects everything else, the `minimal`
module's facts among it.

## Navigation

- Parent: [`../README.md`](../README.md) — the language's embodiment modules.
- The language it produces:
  [`../../../evaluators/minimal/`](../../../evaluators/minimal/README.md), whose
  catalog, in [`../catalogs/`](../catalogs/), words its one phase.
- The contract:
  [`../../../contracts/embodiments/`](../../../contracts/embodiments/README.md)
  — § Evaluations says why a module with none conforms.
