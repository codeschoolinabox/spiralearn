# ledger — the evaluator that only settles

The third evaluator of `minimal`: it runs a program, and it does not stream. It
adds the program's numbers and answers with the whole record at once — the
[`running-total`](../total/notional-machine.md) machine's events, listed on its
result — the machine the [`total`](../total/README.md) and
[`tally`](../tally/README.md) evaluators name too.

No DOCS.md: no data crosses this module's files.

It exists so that the contracts are proven against a member that does what
`tally`, which streams, cannot show: a machine's events reaching a lens on a
run's result alone, shown, each with its place in both texts; a handle that only
settles, wrapped without gaining an iterator; an echo of the evaluator's own,
carried through to the lens; and one machine under an evaluator that streams and
one that does not. No learner route reaches it.

## What it answers

- **`applicability`** — over the program value, which is the canonical source:
  `true` where every word of it is a number — the empty program among them — and
  `false` otherwise. It never throws.
- **`main`** — a handle, or a refusal as data, never a throw:
  - handed a configuration the `running-total` machine's `configure` refuses, a
    refusal with that refusal's reason — first, whatever the program;
  - handed a program its applicability does not accept, a program refusal in its
    own words;
  - otherwise a [`LedgerHandle`](./types/ledger-handle.ts): a settle-only
    handle, inert until first consumed.

## A run

A run happens whole at the first touch — an `await`, a `.then` or a read of
`result`: the handle has no iterator to pull. Over a program of _n_ numbers it
records the _n_ + 1 moments the machine's
[document](../total/notional-machine.md) tabulates: one `add` per number, in
turn — its span the number's place in the canonical source, its `at` the
number's id, `number:<index>`, its diff the total before and after — then one
`done`. An event its configuration leaves out is never recorded, and steps count
over every moment all the same.

It settles with a [`LedgerResult`](./types/ledger-result.ts): `complete` and
`ok` where the run happened, its `total` the sum of the program's numbers
whatever its configuration left out; `cancel`, with no events and a total of
zero, where its consumer cancelled before any touch. The result's `events` are
the run's whole record, and the only place its events are: a lens that draws a
run of this evaluator reads them there, and stands at any step with the
machine's own functions. The result names no place but on its events. Its tests
prove that the ids its events name resolve in the embodiments the `commas`
module builds.

## The handle

The handle obeys the evaluator kind's consumption laws for a handle that only
settles — inert at creation, started by the first of its two touches, settled
exactly once, its result always fulfilling — and it is built here, in `main`, by
hand, as `tally`'s is. It adds one member to the settle base:

- **`count`** — the number of words in the program: an echo, derived at creation
  and read without starting the run. It names no place.

The run happens whole within the first touch, so the handle is settled from that
touch on: `cancel` after it, like `cancel` on any settled run, does nothing, and
a `ledger` result's `cancel` outcome only ever means a cancel before any touch.
Its § A run and this section open the kind's black box; the evaluator has no
machine twin of its own.

An embodiment module that offers this evaluator wraps the handle so that its
result's events arrive shown, and `count` is on the wrapped handle as it is
here; the wrapped handle has no iterator either. Of the language's modules,
[`commas`](../../../embodiments/minimal/commas/README.md) offers it — the one
whose written positions differ from its canonical ones.

## What lives here

```text
ledger/
  README.md             this file
  index.ts              the evaluator object
  catalogs/             its names, in English
  types/                its handle and its result
```

The machine it emits stays where it was first emitted, in
[`../total/running-total/`](../total/running-total/); where a machine several
evaluators emit should live is not settled.

## Navigation

- Parent: [`../README.md`](../README.md) — the language, and its evaluators.
- The contract:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md) —
  § The caller protocol and § The handles.
- The machine: [`../total/notional-machine.md`](../total/notional-machine.md).
