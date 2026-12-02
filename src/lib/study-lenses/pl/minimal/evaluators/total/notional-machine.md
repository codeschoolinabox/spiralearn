# The running-total machine

The notional machine all three of `minimal`'s evaluators name — `total`, which
never runs, [`tally`](../tally/README.md), which streams its events, and
[`ledger`](../ledger/README.md), which lists them on its result: a machine that
adds a program's numbers one at a time and holds the sum so far. It is small
enough to hold in your head whole, which is the point — it is the machine the
notional-machine contract's conformance suite is proven against.

## State

One number: the **running total**. A run starts from zero.

## Events

A run over a program of _n_ numbers has _n_ + 1 moments, in order:

| kind   | when                     | label                 | span              | at                           | diff                                          |
| ------ | ------------------------ | --------------------- | ----------------- | ---------------------------- | --------------------------------------------- |
| `add`  | once per number, in turn | "add" with the number | the number's span | the number's id, and no more | the total before, and the total after         |
| `done` | once, last               | "done"                | none              | absent                       | none — it is worth showing, and moves nothing |

Steps count from zero over every moment, so the `done` of a program of three
numbers is step 3 whatever was filtered out. A number's id is `number:<index>`,
the index its place among the program's words, from zero — the id the `minimal`
and `commas` embodiment modules give the same number, so the `add` of the third
number is `at: ['number:2']` and resolves to that number in the embodiment's
entwinement. An event's span is the number's place in the canonical source; a
lens receives it with the number's place in what the learner wrote beside it.

## Moving the state

**Applying** an `add` to a state whose total is the diff's "before" gives a
state whose total is its "after"; **reverting** it goes the other way. Applying
or reverting a `done` returns the state it was given. Both return a new state
and leave what they were handed untouched.

So a holder of a run's events can stand at any step: starting from zero and
applying the first _k_ events gives the total after _k_ numbers, and reverting
the last gives the total before it.

## Filtering

The configuration has one gate per kind, `add` and `done`, each on by default.
`configure` expands a configuration to both gates stated, and refuses one that
names anything else. A configuration **tracks state** exactly when `add` is on:
with `add` off no diff is emitted, and the run's state is unavailable.

## Predictions worth making

- After `3 -1 20`, the totals a learner steps through are 0, 3, 2, 22.
- Stepping back from the end shows 22, 2, 3, 0 — the same states, without the
  run being replayed.
- A program with no numbers has one moment, `done`, and its state never leaves
  zero.

## Navigation

- [README.md](./README.md), [`../tally/`](../tally/README.md) and
  [`../ledger/`](../ledger/README.md) — the three evaluators that name this
  machine.
- [`running-total/`](./running-total/) — the machine's module.
- The contract:
  [`../../../../contracts/nm/`](../../../../contracts/nm/README.md).
