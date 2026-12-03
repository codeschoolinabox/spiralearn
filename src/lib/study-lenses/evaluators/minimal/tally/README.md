# tally — the evaluator that streams

The second evaluator of `minimal`, and the one that runs a program and streams
it: it adds the program's numbers one at a time and emits the
[`running-total`](../total/notional-machine.md) machine's events as it goes —
the machine the [`total`](../total/README.md) and
[`ledger`](../ledger/README.md) evaluators name too.

No DOCS.md: no data crosses this module's files.

It exists so that the contracts are proven against a member that does what
`total`, which only refuses, cannot show: a run whose events arrive shown
through an embodiment's evaluation, each with its place in both texts; one
machine emitted by more than one evaluator; a handle that adds a control of its
own, carried through to the lens; and an applicability that answers all three
ways — accepts, rejects, and throws. No learner route reaches it.

## What it answers

- **`applicability`** — over the program value, which is the canonical source:
  - `true` where every word of it is a number — the empty program among them;
  - `false` where a word is not a number and no word is `!throw`;
  - **it throws** where any word is `!throw`, whatever the other words are. That
    is deliberate, and is the only reason the word means anything: an embodiment
    module that offers this evaluator carries no evaluation of it where its
    applicability throws and lists the throw among its embodiment's evaluator
    faults, and its build must still settle; the embodiment conformance suite
    needs a member to prove that on. No real evaluator's applicability should
    throw.
- **`main`** — a handle, or a refusal as data, never a throw:
  - handed a configuration the `running-total` machine's `configure` refuses, a
    refusal with that refusal's reason — first, whatever the program;
  - handed a program its applicability does not accept, a program refusal in its
    own words — a program holding `!throw` among them;
  - otherwise a [`TallyHandle`](./types/tally-handle.ts): the streaming handle,
    inert until first consumed.

## A run

A run over a program of _n_ numbers has the _n_ + 1 moments the machine's
[document](../total/notional-machine.md) tabulates: one `add` per number, in
turn — its span the number's place in the canonical source, its `at` the
number's id, `number:<index>`, its diff the total before and after — then one
`done`. An event its configuration leaves out is never produced, and steps count
over every moment all the same. Nothing is awaited between moments: the run is
as long as its consumer makes it.

It settles with a [`TallyResult`](./types/tally-result.ts): `complete` and `ok`
where every number was added; `cancel` where its consumer cancelled; `fail`,
with the reason, where its consumer called `fail`. The result's `events` are the
ones emitted before the run ended, and its `total` the sum so far. The result
names no place but on its events.

With `tally`, `minimal` is the first language whose evaluator runs: its tests
prove that the ids `tally`'s events name resolve in the embodiments the
`minimal` and `commas` modules build.

## The handle

The handle obeys the evaluator kind's consumption laws — inert at creation,
started by the first of the three touches, settled exactly once, its result
always fulfilling — and it is built here, in `main`, by hand: the package's one
handle library sits on a shelf of `languages/js/`, a language left under
`languages/`, which no language under `evaluators/` imports. It adds one member
to the streaming handle:

- **`fail(reason)`** — stops the run with a reason. Called before any touch, it
  settles the run without starting it, with the `fail` outcome, the reason and
  no events. Called on a settled run it does nothing.

One handle driven in both modes in one run — iterated and awaited — is not
specified. Its § A run and this section open the kind's black box; the evaluator
has no machine twin of its own.

An embodiment module that offers this evaluator wraps the handle so that its
events arrive shown, and `fail` is on the wrapped handle as it is here.

## What lives here

```text
tally/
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
