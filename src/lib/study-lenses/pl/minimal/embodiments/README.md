# embodiments

The embodiment modules of `minimal`. A language may have several — each builds
the same kind of thing from a snippet, by its own reading of the language — and
`minimal` has two so that the embodiment contract's conformance suite is proven
against both of the shapes a module can take: one that offers an evaluation, and
one that offers none.

This directory carries a `README.md` and no `DOCS.md`: it holds modules and no
machinery of its own.

## Members

- [`minimal/`](./minimal/README.md) — the default module, which carries the
  language's id: three phases, a reading stage that fails on a word that is not
  a number, the features list, and the `total` evaluation.
- [`bare/`](./bare/README.md) — the smallest module the contract admits: one
  phase, no stage that can fail, no feature, no evaluation.

Each module's facts are its own, and each module's guard rejects the other's: a
consumer that reads `minimal`'s facts reads nothing of an embodiment `bare`
built.

## Navigation

- Parent: [`../README.md`](../README.md) — the language.
- The contract both are held to:
  [`../../../contracts/embodiments/`](../../../contracts/embodiments/README.md).
