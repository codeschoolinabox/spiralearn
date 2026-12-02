# evaluators

The evaluators of `minimal`. An evaluator runs a program and emits one notional
machine's events; a language may have several, or none. `minimal` has two, and
both name one machine: one that runs nothing, here so that a refusal is seen
arriving as data, and one that runs, here so that a run's events are seen
arriving shown, through the evaluation an embodiment carries.

This directory carries a `README.md` and no `DOCS.md`: it holds evaluators and
no machinery of its own.

## Members

- [`total/`](./total/README.md) — it accepts every program and refuses to run
  any. With it, the notional machine both evaluators name,
  [`running-total`](./total/notional-machine.md), whose module is kept where it
  was first emitted; where a machine two evaluators emit should live is not
  settled.
- [`tally/`](./tally/README.md) — it runs: it adds a program's numbers in turn
  and streams each step, on a handle that adds a control of its own. Its
  applicability accepts, rejects and, on one word, throws.

## Navigation

- Parent: [`../README.md`](../README.md) — the language.
- The contracts:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md)
  and [`../../../contracts/nm/`](../../../contracts/nm/README.md).
