# total — the evaluator that only refuses

One of the three evaluators of `minimal`. It names the
[`running-total`](./notional-machine.md) machine and is handed a `minimal`
program value, and it runs nothing: its applicability accepts every program, and
its `main` answers every program with a refusal.

No DOCS.md: no data crosses this module's files.

That combination — accepted at build, refused at `main` — is one the evaluator
contract allows, and it is the whole of what this evaluator is for: the modules
that offer it carry an evaluation of it for every program, and a lens that runs
it meets a refusal as data rather than a throw. The evaluators that run are
[`tally`](../tally/README.md) and [`ledger`](../ledger/README.md). Because this
one never runs, it emits no event and so names no entity. The `running-total`
machine's own tests build the events its document tabulates.

## What it answers

- **`applicability`** — `true`, for every program value.
- **`main`** — a program refusal: `refused: true`, with a reason in its own
  words saying that `minimal` programs are added up by reading them and are not
  run. Handed a configuration the `running-total` machine's `configure` refuses,
  it answers with that refusal's reason; every other configuration, and none,
  gets the program refusal. It never answers with a handle — its handle type is
  `never` — and it never throws.

## What lives here

```text
total/
  README.md             this file
  index.ts              the evaluator object
  catalogs/             its names, in English
  notional-machine.md   the running-total machine: its events and its state
  running-total/        the machine's module — its types, its functions, its catalogs
```

The machine is kept with this evaluator because it was first named here; `tally`
and `ledger` emit it too, and where a machine several evaluators emit should
live is not settled. Its module, `running-total/`, is documented by
[`notional-machine.md`](./notional-machine.md) and by its types, and has no
DOCS.md: no data crosses its files.

## Navigation

- Parent: [`../README.md`](../README.md) — the language, and its evaluators.
- The contract:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md) —
  § The caller protocol has the combination.
