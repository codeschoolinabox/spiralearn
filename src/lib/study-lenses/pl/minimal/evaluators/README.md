# evaluators

The evaluators of `minimal`. An evaluator runs a program and emits one notional
machine's events, or none; a language may have several evaluators, or none.
`minimal` has three, and all name one machine: one that runs nothing, here so
that a refusal is seen arriving as data; one that runs and streams, here so that
a run's events are seen arriving shown, through the evaluation an embodiment
carries; and one that runs and only settles, here so that events listed on a
result are seen arriving shown the same way.

This directory carries a `README.md` and no `DOCS.md`: it holds evaluators and
no machinery of its own.

## Members

- [`total/`](./total/README.md) — it accepts every program and refuses to run
  any. With it, the notional machine all three evaluators name,
  [`running-total`](./total/notional-machine.md), whose module is kept where it
  was first emitted; where a machine several evaluators emit should live is not
  settled.
- [`tally/`](./tally/README.md) — it runs: it adds a program's numbers in turn
  and streams each step, on a handle that adds a control of its own. Its
  applicability accepts, rejects and, on one word, throws.
- [`ledger/`](./ledger/README.md) — it runs and only settles: it adds a
  program's numbers at once and answers with the whole record, its events listed
  on its result, on a handle that adds an echo of its own and has no iterator.

## Navigation

- Parent: [`../README.md`](../README.md) — the language.
- The contracts:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md)
  and [`../../../contracts/nm/`](../../../contracts/nm/README.md).
