# total — the evaluator that only refuses

The one evaluator of `minimal`. It names the
[`running-total`](./notional-machine.md) machine and is handed a `minimal`
program value, and it runs nothing: its applicability accepts every program, and
its `main` answers every program with a refusal.

No DOCS.md: no data crosses this module's files.

That combination — accepted at build, refused at `main` — is one the evaluator
contract allows, and it is the whole of what this evaluator is for: the
`minimal` embodiment module has an evaluation to offer, and a lens that runs it
meets a refusal as data rather than a throw. An evaluator that runs is proven by
its own tests against a fixture program, in the first language that has one.
Because it never runs, it emits no event and so names no entity: the
`running-total` machine's events, with the ids they carry, are the ones its
[document](./notional-machine.md) tabulates and its own tests build.

## What it answers

- **`applicability`** — `true`, for every program value.
- **`main`** — a program refusal: `refused: true`, with a reason in its own
  words saying that `minimal` programs are added up by reading them and are not
  run. Handed a configuration the `running-total` machine's `configure` refuses,
  it answers with that refusal's reason; every other configuration, and none,
  gets the program refusal. It never throws.

## What lives here

```text
total/
  README.md             this file
  index.ts              the evaluator object
  notional-machine.md   the running-total machine: its events and its state
  running-total/        the machine's module — its types, its functions, its catalogs
```

The machine is kept with this evaluator because this is the only evaluator that
emits it. Its module, `running-total/`, is documented by
[`notional-machine.md`](./notional-machine.md) and by its types, and has no
DOCS.md: no data crosses its files.

## Navigation

- Parent: [`../README.md`](../README.md) — the language's evaluators.
- The contract:
  [`../../../../contracts/evaluators/`](../../../../contracts/evaluators/README.md)
  — § The caller protocol has the combination.
