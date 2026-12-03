# The evaluator machine

The machine twin of the evaluator kind — the operational model a consumer or
contributor predicts against when holding any evaluator's handle.
[README.md](./README.md) says what the kind is; [DOCS.md](./DOCS.md) constrains
its structure; this document models how the machine runs, so that "what will
this handle do under this touch?" is predictable in advance. It models the
**handle's consumption surface and the shared kind signature**, and it
deliberately does not model the **evaluation machinery**: what runs where, what
is counted, what is filtered, what is asked and answered is a black box here,
and each evaluator opens it its own way in its own machine twin. This file is
the lattice's root; the per-evaluator twins are its extensions.

**Which machine, exactly.** This is a machine twin, not a notional machine: it
models the kind's own handle, and has no event vocabulary of its own. The events
an evaluator emits and the state they change are a
[notional machine](../nm/README.md)'s, and no part of this model. Everything
stated here is committed contract ([README.md](./README.md) § The caller
protocol, [types.ts](./types.ts), [DOCS.md](./DOCS.md) § Structural
constraints); nothing here narrows or extends it.

**Pedagogy is not decided here.** This document describes what the machine does;
lenses choose what to teach. The contract is accuracy.

## The machine at a glance

An evaluator is a **running machine**: it takes a program value — the canonical
source, its language's own configuration and whatever else its language carries
on it — and runs the learner's program to answer with data. Ahead of the machine
sits a pure gate: `applicability`, a yes or a no with no cause, which runs
nothing. It is not a total pre-check — a true answer followed by a refusal at
`main` is legal. `main` itself answers exactly two ways: an **inert handle**, or
a **structured refusal** — data, never a throw at the learner (a typed boundary
throw stays kind-legal, for an evaluator that says so). One handle is one run's
whole life: created inert, touched into running, settled exactly once.

## States and transitions

The gate sits ahead of the diagram: a false answer means the embodiment carries
no evaluation of the evaluator, and a refusal at `main` means no handle ever
exists.

```mermaid
stateDiagram-v2
    [*] --> Refused : main(program) — a structured refusal, no handle
    [*] --> Inert : main(program) — nothing runs, nothing spawns
    Inert --> Running : ignition — the first consumption touch
    Inert --> Settled : cancel() before any touch — no spawn, no events
    Running --> Running : events deliver in arrival order (streaming handles)
    Running --> Settled : the run ends — any route, exactly once
    Settled --> [*] : the result fulfills — it never rejects
```

- **Inert.** Constructing a handle runs no learner code and spawns nothing. The
  evaluator's own eager preparation — echo fields, parsing, instrumentation — is
  not the run; inert bounds the RUN.
- **Ignition (first consumption).** Consumption is a closed touch list, and the
  first touch starts the run: the first iterator pull, an `await`/`.then`
  subscription, or a `.result` property access — three touches on a streaming
  handle, two on a settle-only one (no iterator exists to pull). Nothing else on
  the surface is a start: reading an echo observes, holding the handle waits.
- **Running.** On a streaming handle, events deliver in arrival order, minted
  where the run happens — order is never renumbered on the way out. Only the
  events the filtering configuration lets through are produced at all. An
  iterator created and then abandoned HOLDS the run: ceasing to pull is not a
  stop; break or cancel is the exit. `cancel()` is the outside door — a Stop
  button needs no iterator, and cancel is idempotent. The base has that one
  door; a widened handle may add a second (`fail`, the mid-stream stop with a
  reason), per evaluator.
- **Settled.** The run ends exactly once, any route, and the result ALWAYS
  fulfills — errors, timeouts, and cancellations are data on the result. The
  `result` promise is memoized: every touch reaches the same settling. Teardown
  answers out of band — ending the run never queues behind a pending pull — and
  latches: a later pull is inert, never a fresh run, never leftover data. One
  shot: a settled streaming handle does not replay its events; where the
  evaluator lists them on its result, the result's `events` array is the record.

## The shared vocabulary, as observable behavior

- **Outcomes have one spelling set.** The kind exports six outcome values —
  `complete`, `cancel`, `fail`, `timeout`, `iteration-limit`, `error` — and each
  evaluator's union is a subset or a declared extension. Two evaluators can
  never spell one shared outcome two ways.
- **`ok` is per-evaluator.** Knowing the outcome does not tell you `ok` without
  that evaluator's own truth table. A named prediction limit of this model.
- **A run can end with no consumer action.** A budget or a cap is the language's
  own configuration or the evaluator's own option, and may have a default the
  consumer never set — a run can time out on a budget nobody chose.
- **A pending interaction rides the event, never the iterator.** Its three
  guarantees: `respond` resumes the run from the event itself; answering twice
  is inert; answering after teardown is a no-op, never a throw.
- **Three channels, never mixed — with one stated exception.** Refusals answer
  at the door; learner outcomes ride the result; a broken machine is a machinery
  defect, discriminated — EXCEPT that instrumentation is assumed sound: no
  contract surface reports an instrumentation defect, and when that premise is
  violated the failure presents as the learner's own. The model carries the cost
  so nobody rediscovers it as a surprise.

## Laziness is a law; mode symmetry is not

Creation-inert IS kind law: the closed touch list is the only ignition, so
hold-without-running is real and there is no race between creating a handle and
claiming its stream.

Mode symmetry is narrower than it looks: on a streaming handle, `for await`
pulls events one at a time; `await handle` (or `.result`) drains internally and
resolves with the complete result; and two runs — one per mode — are
byte-equivalent from first consumption on. But the kind promises each mode
ALONE: one handle driven in both modes in one run is each evaluator's to
specify, not a kind-level promise.

## What the machine never does

- Never throws at the learner — refusals and results are data on every path.
- Never rejects the result promise — no consumer writes a rejection path.
- Never starts at construction, and never starts from any touch outside the
  closed list.
- Never replays a settled stream, and never serves data through a torn-down
  handle.
- Never produces an event its filtering configuration leaves out.
- Never carries a span anywhere but on an event — not on a handle addition, not
  on another member of the result.
- Never hangs the settle channel on its own account — the one sanctioned hang is
  the consumer's: an iterate ignition that neither responds nor cancels holds
  the run, because ceasing to pull is not a stop.
- Never ANSWERS in its machinery's words — a machinery's own outcome vocabulary
  is mapped, per evaluator, into the kind's, so no machinery outcome value is
  ever a result's own. Quoting is not answering: a machinery's error text may
  ride a result unreworded.

## The black box, and who opens it

What happens between first consumption and settling — the evaluation machinery —
is deliberately not modeled here. Each evaluator's own machine twin opens the
box its own way, modeling what that evaluator does between this surface and the
evaluation: what runs where, what is counted, what is filtered, what is asked
and answered. The openings genuinely differ: one evaluator runs a program in a
batch and answers its asks from mocks, with no event stream; another steps
through it and delivers a live stream whose unanswered asks surface as pending
interactions.

The boundary, in one table:

| layer                    | belongs to                                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| modeled HERE             | the consumption surface, the shared vocabulary                                                                                                 |
| opened by each evaluator | what runs where, what is counted, what is filtered, what is asked and answered; what an unanswered ask does — the evaluator's DECLARED posture |
| never this document's    | any machinery's own machine (a worker, a transport, budget mechanics); the events an evaluator emits and the state they change                 |

Where a batch drain's policy lives — in the handle library or in each
evaluator's assembly — is the handle library's own design question. What the
contract does fix, mode-agnostic: an unmocked ask takes the evaluator's declared
posture, and an unanswered interaction never hangs the settle channel on the
machine's own account — the consumer's sanctioned hold (neither responding nor
cancelling under an iterate ignition) is the one exception.

## Predictions worth making

A holder of this model should be able to answer, before running:

- Whether a true `applicability` answer guarantees a handle (no — a refusal at
  `main` is legal; environments and budgets change between the answer and the
  drive).
- Whether `try/catch` is needed around `await handle` (no — a program that
  throws, times out, or is cancelled still fulfills the result, with the outcome
  saying which).
- What `await handle` answers after the run already settled (the same result
  object, immediately — memoized, not re-run).
- What happens to a run whose iterator the consumer stopped pulling (it holds —
  break or cancel is the exit).
- What `cancel()` before any touch produces (a settled result with the cancel
  outcome and no events; nothing ever spawned).
- Whether two evaluators can disagree on an outcome's spelling (never) — and
  whether the same outcome means "ok" in both (not necessarily; the truth table
  is per evaluator).
- Whether an event the filtering configuration leaves out can still be read off
  the result (no — it was never produced).
- How a broken machine surfaces (a discriminated machinery defect — unless the
  defect is instrumentation's own, which presents as the learner's error under
  the assumed-sound premise, cost stated above).

## Navigation

- [`README.md`](./README.md) — the kind contract and the kind's glossary.
- [`DOCS.md`](./DOCS.md) — the architectural sketch and decisions.
- [`types.ts`](./types.ts) — the contract this model restates as behavior.
- [`../nm/README.md`](../nm/README.md) — the notional-machine kind: the events
  an evaluator emits and the state they change.
- Each evaluator's own `machine-twin.md` — the lattice's next level, authored
  with that evaluator's own Phase 0.
