<!-- cspell:ignore datums -->

# scm/evaluators

Scheme's evaluators: each one runs a Scheme program under one of SICP's semantic
models and answers with data — a stream of events naming what its machine did,
and a result that always settles. A program is read first, by
[`../lib/reading/`](../lib/reading/README.md); an evaluator is handed what the
reader read, never source it must read itself.

Each evaluator is its own machine. There is no shared Scheme machine above them:
two evaluators that both run a program agree on its final value and on nothing
else, because each model describes a different process. What they share is the
shape of the contract — this directory — and the data they compute with, on the
shelf at [`../lib/evaluating/`](../lib/evaluating/README.md), which holds values
and no step rules.

## What lives here

```text
evaluators/
  README.md              this file — the kind every Scheme evaluator satisfies
  types/                 the kind in types: evaluator, spec, handles, outcome, refusal, defect kind, event stamp
  default-seconds.ts     the wall-clock budget when a spec names none
  default-steps.ts       the step cap when a spec names none
  lib/execution-handle/  the handle factory every evaluator here builds its handle with
  substitution/          SICP's substitution model (§1.1.5), its machine on ../lib/substituting/
  environment/           SICP's environment model (§3.2), its machine on ../lib/framing/ — runs programs; no bench or lens uses it yet
  sandbox/               a live bench: a program, an evaluator and its options, its events and result
```

No DOCS.md: no data crosses this module's files.

## The kind

The kind mirrors the package's evaluator contract,
[`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md), in
Scheme's own types: the same three members, the same handle laws, the same three
channels for what went wrong. It is declared here rather than imported because
that contract's spec carries JavaScript's embodiment facts, and a language never
imports another. What it drops is everything that belongs to JavaScript: the
execution axis (`'function' | 'module'`), the worker boundary, the posed source
and its positions, the creation phase of an error, and the `'fail'` outcome — no
Scheme handle offers a mid-stream `fail()`.

An evaluator is an object of three readonly function properties:

- **name** — a stable label.
- **applicability** — pure and synchronous over the spec: may this evaluator be
  offered for this program?
- **main** — given the spec, the evaluator's handle, or a refusal as data. Never
  a throw.

The **spec** carries the source text, the reader's success for it, and two
optional bounds: `seconds`, the budget on the run's own time, and `steps`, the
cap on machine steps. An evaluator widens the spec only with optional members —
its options, for one.

The **handle** is inert at creation and starts on the first of three touches —
the first iterator pull, an `await` or `.then`, or a read of `.result` — and
both consumption modes work: `for await` pulls events one at a time, `await`
drains them and resolves with the whole result. The result always fulfills;
`cancel()` stops a run from outside the loop and is idempotent. A settled handle
does not replay its events: the result's `events` array is the record. Every
evaluator here builds its handle with
[`lib/execution-handle/`](./lib/execution-handle/README.md).

## Rules every evaluator here obeys

- **Refusal as data at main.** A spec the evaluator cannot serve — options it
  does not know, a bound out of range — is answered with
  `{ refused: true, reason }`, in the evaluator's own words.
- **A program that fails is an outcome, never a throw.** A learner's error — a
  name with no binding, a procedure called with the wrong number of arguments —
  ends the run with outcome `'error'` and the error on the result. A failure of
  the machine itself is also `'error'`, its error of kind `'defect'`, so a
  consumer can tell the two apart.
- **Applicability is by model, not by level.** A level says what a program may
  be written with; an evaluator says how it runs. An evaluator states which
  programs its model can describe in terms of the forms a program uses, never in
  terms of a level.
- **On-thread, and the run yields.** An evaluator runs on the main thread; a run
  that lasts gives the browser a turn every so often, and checks its budget and
  its cap between steps, so a loop that never ends is still caught and a Stop
  button still answers.
- **Events are minted after their gates.** An event an evaluator's options turn
  off is never built; `step` numbers the events that were emitted, from 1,
  without gaps.

## Glossary

- **evaluator** — one object satisfying the kind:
  `{ name, applicability, main }`. One per semantic model.
- **semantic model** — one of SICP's accounts of how a program runs: the
  substitution model (§1.1.5), the environment model (§3.2). Each is a different
  machine.
- **machine** — what an evaluator steps: its state and the rules that move it
  from one state to the next. It lives on the language's shelf,
  `../lib/<machine>/`; its evaluator wraps it in the kind.
- **spec** — what an evaluator is driven with: `source`, `read`, and the
  optional `seconds` and `steps`. Not the package contract's spec, which carries
  JavaScript's facts.
- **read** — the reader's success for the source: its datums and their spans.
- **handle** — what `main` answers with: an execution that streams events and
  settles with a result.
- **step** — one move of a machine. The step cap counts machine steps, emitted
  or not; an event's `step` field numbers emitted events. The two counts differ
  whenever an option turns an event off.
- **event** — one emitted moment of a run. Every event carries the stamp: its
  `step`, its `event` name, and the `datumPath` and `span` of the source datum
  it is about — `null` both, when it is about no written datum.
- **event vocabulary** — the set of events one evaluator emits; its
  `notional-machine.md` defines its machine by it. Vocabularies are per
  evaluator; only the stamp is shared.
- **outcome** — how a run ended: `'complete'`, `'cancel'`, `'timeout'` (the
  budget ran out), `'iteration-limit'` (the step cap was reached), `'error'`. An
  evaluator may add its own, as substitution adds `'model-break'`.
- **ok** — the result's boolean summary; each evaluator states its own truth
  table.
- **refusal** — `main`'s answer instead of a handle, for a spec it cannot serve.
- **budget** — `seconds`: the run's own time — the wall-clock time it spends
  stepping, never an emitted event's wait to be pulled — checked between steps.
- **cap** — `steps`: the most machine steps a run may take.

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme language directory.
- The package's evaluator contract:
  [`../../../contracts/evaluators/`](../../../contracts/evaluators/README.md).
- The data shelf: [`../lib/evaluating/`](../lib/evaluating/README.md).
- The reader: [`../lib/reading/`](../lib/reading/README.md).
- The corpus the evaluators run:
  [`spiralearn/scheming/`](../../../../../../spiralearn/scheming/README.md).
