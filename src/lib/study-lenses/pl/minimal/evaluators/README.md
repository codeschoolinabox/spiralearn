# evaluators

The evaluators of `minimal`. An evaluator runs a program and emits one notional
machine's events; a language may have several, or none. `minimal` has one, and
it runs nothing: it is here so that an embodiment has an evaluation to offer,
and so that a refusal is seen arriving as data.

This directory carries a `README.md` and no `DOCS.md`: it holds evaluators and
no machinery of its own.

## Members

- [`total/`](./total/README.md) — the evaluator: it accepts every program and
  refuses to run any. With it, the notional machine it names,
  [`running-total`](./total/notional-machine.md), whose module sits in the
  evaluator's directory because no other evaluator emits it.

## Navigation

- Parent: [`../README.md`](../README.md) — the language.
- The contracts:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md)
  and [`../../../contracts/nm/`](../../../contracts/nm/README.md).
