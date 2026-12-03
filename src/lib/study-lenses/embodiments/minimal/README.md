# minimal

The folder of the contracts' test-only language on the notation axis: its
embodiment modules, and the one catalog they share. What a `minimal` program is
and means — its grammar, its program type, its evaluators and their machine — is
the language's own README,
[`../../evaluators/minimal/`](../../evaluators/minimal/README.md).

This directory carries a `README.md` and no `DOCS.md`: it holds modules and no
machinery of its own.

## Members

- [`minimal/`](./minimal/README.md) — the module that reads the numbers: three
  phases, a reading stage that can fail, two of the language's three evaluators
  offered. Its level, [`naturals`](./minimal/levels/naturals/README.md), sits
  with it.
- [`bare/`](./bare/README.md) — the smallest module the embodiment contract
  admits: one phase, nothing that can fail, no evaluator offered.
- [`commas/`](./commas/README.md) — the module that reads the language's second
  notation, numbers separated by commas, lowered to the first before it is read;
  all three evaluators offered.
- `names.ts` — the language's names on this axis: the label and the description
  a learner reads for it, which each module carries first among its own.
- [`catalogs/`](./catalogs/) — the language's names, and the labels of the
  `text` phase, which all three modules declare, in English. What one module
  alone words is in that module's own catalog.

## Navigation

- Parent: [`../README.md`](../README.md) — the notation axis, and what shaped
  it.
- The language:
  [`../../evaluators/minimal/`](../../evaluators/minimal/README.md).
- The contract every module here is held to:
  [`../../contracts/embodiments/`](../../contracts/embodiments/README.md).
