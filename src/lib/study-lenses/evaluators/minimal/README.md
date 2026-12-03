# minimal

The contracts' test-only programming language. A `minimal` program is **integers
separated by whitespace**, and nothing else:

```text
3 -1 20
```

It exists for two reasons. Each kind's conformance suite needs a member to be
proven against, and a suite proven only against a real language cannot be told
apart from that language's quirks. And the orchestrator needs a language whose
build can stop, so that a barred phase and its cause can be shown before any
real language is in place. `minimal` is small enough that every one of its
members can be read whole, and it has more than one notation, more than one
module and more than one evaluator — so that the suites are proven on the
combinations before any real language. No learner route reaches it.

This directory carries a `README.md` and no `DOCS.md`: it holds the language's
members and no machinery of its own.

## The language

- A **number** is an optional `-` followed by one or more digits. `7`, `-7` and
  `007` are numbers; `+7`, `7.5` and `seven` are not.
- A program is zero or more numbers separated by spaces, tabs or line breaks.
  The empty program is a program.
- Its **total** is the sum of its numbers; the empty program's is zero.

That is the language's first notation, which its `minimal` and `bare` modules
read. It has a second, which its `commas` module reads: the same numbers,
separated by commas — `3, -1,20` — and lowered to the first before it is read.

It has nothing to translate: no keyword, no builtin. In its first notation its
canonical source is always its source as written, under the identity map; in its
second the canonical source is the lowered text, and the text map ties the two.
It is available in every human language.

## What it has

| member                         | where                                                                                                               | what it is                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| its types                      | [`types/`](./types/)                                                                                                | its program type; it adds no field to the snippet                                                                                                                             |
| its names                      | `names.ts`, worded in [`catalogs/`](./catalogs/)                                                                    | the label and the description a learner reads for the language, which each evaluator carries first among its own; worded again on the notation axis, and nothing ties the two |
| its catalogs                   | [`catalogs/`](./catalogs/), and [`../../embodiments/minimal/catalogs/`](../../embodiments/minimal/catalogs/)        | its names on each axis, and the labels of the `text` phase, which all of its modules declare, in English                                                                      |
| a module (planned)             | [`../../embodiments/minimal/minimal/`](../../embodiments/minimal/minimal/README.md)                                 | three phases, a reading stage that can fail, each number an entity, two of the three evaluators offered                                                                       |
| a second module (planned)      | [`../../embodiments/minimal/bare/`](../../embodiments/minimal/bare/README.md)                                       | one phase, nothing that can fail, no entity, no evaluator offered                                                                                                             |
| a third module (planned)       | [`../../embodiments/minimal/commas/`](../../embodiments/minimal/commas/README.md)                                   | the second notation, lowered to the first: a text map that is not the identity; all three evaluators offered                                                                  |
| an evaluator (planned)         | [`total/`](./total/README.md)                                                                                       | accepts every program and refuses to run any; names the `running-total` machine                                                                                               |
| a second evaluator (planned)   | [`tally/`](./tally/README.md)                                                                                       | runs and streams: adds the numbers in turn and emits the `running-total` machine's events                                                                                     |
| a third evaluator (planned)    | [`ledger/`](./ledger/README.md)                                                                                     | runs and only settles: adds the numbers at once and lists that machine's events on its result                                                                                 |
| one notional machine (planned) | [`total/running-total/`](./total/notional-machine.md)                                                               | a running sum: one event per number, each with a diff; all three evaluators name it                                                                                           |
| one level (planned)            | [`../../embodiments/minimal/minimal/levels/naturals/`](../../embodiments/minimal/minimal/levels/naturals/README.md) | admits programs with no number below zero                                                                                                                                     |

Its three modules, its level and the catalog they share are directories of
[`../../embodiments/minimal/`](../../embodiments/minimal/README.md), each module
with its own facts and, where it words something alone, its own catalog.

Its **features** are two ids: `number`, which a program with any number uses,
and `negative`, which a program with a number below zero uses.

## Its evaluators

An evaluator runs a program and emits one notional machine's events, or none; a
language may have several evaluators, or none. `minimal` has three, and all name
one machine: one that runs nothing, here so that a refusal is seen arriving as
data; one that runs and streams, here so that a run's events are seen arriving
shown, through the evaluation an embodiment carries; and one that runs and only
settles, here so that events listed on a result are seen arriving shown the same
way.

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

## What it lacks, on purpose

- **Anything to translate.** So the clauses of the embodiment contract on a pack
  and on the untranslated posture are not exercised here: the first module with
  a pack proves them. What its second notation does exercise is a text map that
  is not the identity, so that a place's two spans differ.
- **An evaluator that names no machine, and a machine of its own for each
  evaluator.** All three of its evaluators name `running-total`.
- **A module whose offered evaluators vary from one program to the next, and a
  settle-only evaluator whose result has no `events`.** Each of its modules
  offers the same evaluators for every program, and `ledger`, its one
  settle-only evaluator, lists its events: a module whose offers vary, and a
  handle handed on unwrapped for having nothing to show, are proven by the first
  member that has them.
- **A real machinery.** `tally` and `ledger` run in the page, each on a handle
  built by hand in its own `main`; nothing here crosses a worker boundary.
- **A lens of its own.** A language holds no lens; the test-only lens that reads
  its `minimal` module is
  [`../../lenses/minimal/`](../../lenses/minimal/README.md).

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis.
- Its embodiment modules:
  [`../../embodiments/minimal/`](../../embodiments/minimal/README.md).
- The contracts its members are held to:
  [`../../contracts/`](../../contracts/README.md) — its evaluators to
  [`../../contracts/evaluators/`](../../contracts/evaluators/README.md) and
  [`../../contracts/nm/`](../../contracts/nm/README.md).
