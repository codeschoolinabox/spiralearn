# evaluators — Architecture & Decisions

Kind-level architecture for the evaluator kind described in
[README.md](./README.md). The package sketch owns the package-level shape; this
document constrains only this kind, at its root abstraction — one evaluator's
internals are its own DOCS's business.

## Architectural sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

### Execution phases

1. **Answer applicability** (sync, pure) — an embodiment module decides whether
   its embodiment carries an evaluation. Input: the program value. Output: the
   answer.
2. **Refuse or create** (sync, inert) — main answers. Input: the program value
   and the event-filtering configuration. Output: an inert handle carrying its
   eager echoes, OR a structured refusal. No learner code has run; nothing has
   been spawned.
3. **Start at first consumption** (the laziness latch) — the closed three-touch
   list fires: first pull, subscription, or result access. Input: the first
   touch. Output: the run begins, on whatever machinery the evaluator uses.
4. **Stream, answer, enrich** (async) — the run speaks. Input: the run's records
   and asks. Output: events — delivered in arrival order where the handle
   streams, kept for the result where the evaluator lists them there — only
   those the filtering configuration lets through, each state-changing one
   carrying its diff; asks answered at the evaluator's own seam — a supplied
   mock answers, an unmocked ask takes the evaluator's classified posture.
5. **Settle** (async, exactly once) — the run ends, any route. Input: the
   machinery's settlement. Output: the evaluator's result under the kind's
   vocabulary — outcome, ok, echoes, and events where the evaluator lists them —
   frozen, memoized; the result fulfills, and teardown answers out of band.

### Data flow

```mermaid
flowchart TD
    PRG["program value + filtering configuration<br/>(canonical source · the language's own configuration · what else its language carries on it)"]
    VRD["applicability answer<br/>(one evaluator's answer for whether an embodiment carries its evaluation)"]
    REF["structured refusal"]
    HND["handle<br/>(inert at creation; the consumer surface)"]
    REC["the run's records + asks<br/>(step order minted where the run happens)"]
    ASK{"ask mocked?"}
    ANS["validated mock answer"]
    POS["evaluator-classified posture"]
    EVT["events<br/>(canonical · the ones the configuration lets through ·<br/>each state change with its diff)"]
    RES["result<br/>(outcome · ok · echoes · events where listed —<br/>frozen, memoized)"]

    PRG -->|"answer applicability, pure sync"| VRD
    PRG -->|"refuse, as data, never a throw"| REF
    PRG -->|"create, inert"| HND
    HND -->|"first consumption: pull,<br/>subscription, or result access"| REC
    REC --> ASK
    ASK -.->|"yes — a supplied mock,<br/>per evaluator"| ANS
    ANS -->|"the answer rides the seam back"| REC
    ASK -->|"no"| POS
    POS -.->|"as a classified outcome —<br/>per evaluator"| RES
    POS -.->|"as a pending interaction event —<br/>per evaluator"| EVT
    REC -->|"filter where produced, narrow + enrich,<br/>before yield"| EVT
    EVT -->|"deliver in arrival order,<br/>where the handle streams"| HND
    EVT -->|"listed on the result,<br/>where the evaluator lists them"| RES
    HND -->|"cancel before any consumption:<br/>settle without spawning"| RES
    REC -->|"settlement at halt, mapped at the seam<br/>under the kind's vocabulary"| RES
```

Dotted edges are per-evaluator specification, not the kind's: which mocks an
evaluator takes, and whether an unmocked ask becomes a classified outcome or a
pending-interaction event, are each evaluator's declared posture. A pending
interaction is an event — it rides the delivery flow, never the result; only its
consequences reach the settlement. Translating events — delivered or listed on a
result — into the code's human language happens after this kind, between the
evaluator and the lens.

### Structural constraints

- **Refusal and results are data.** The result promise fulfills on every path;
  nothing is thrown at the learner.
- **Creation inert; consumption closed.** Nothing is spawned before the first of
  exactly three touches (two on a settle-only handle); a cancel before any of
  them settles without spawning. Teardown answers out of band, and a torn-down
  handle latches — a later pull is inert, never a fresh run.
- **Classification at the evaluator's seam.** The evaluator validates its own
  mock answers and classifies its own failures before the machinery can mislabel
  them as machinery defects.
- **Filtering where events are produced.** A filtered-out event is never
  produced; nothing is emitted and then discarded.
- **Order is authoritative where the run happens.** Step numbers and event order
  are minted there; enrichment adds fields, never renumbers.
- **Canonical in, canonical out.** An evaluator runs on canonical source and
  emits canonical events; it translates nothing.
- **Places ride events.** A span reaches a consumer only on the event stream and
  the result's `events`; no handle addition and no other member of a result
  carries one.
- **Level-blind, module-blind.** No level and no verdict reaches an evaluator,
  and none imports an embodiment module or a lens. An evaluator may bound its
  own applicability to what a level admits, stated over the program and never by
  reading a level.
- **Instrumentation is assumed sound.** No contract surface reports an
  instrumentation defect; when the premise is violated, the failure presents as
  the learner's own — the cost is stated, not hidden.
- **Loud failure vs. graceful degradation:** a machinery defect is loud —
  discriminated, never disguised as a learner error; an unmocked ask degrades
  gracefully into the evaluator's declared posture; an unanswered interaction
  never hangs the settle channel on the machine's own account.

### Out of scope

- Level judgement (the orchestrator's, over an embodiment).
- Replay and re-iteration (where the evaluator lists them on its result, the
  result's events array is the record).
- Per-evaluator surfaces: generator members, mock shapes, event unions, error
  taxonomies, result types, `ok` truth tables.
- Any language's program type, and any budget or cap on a run: each language's
  own, in its folder under `evaluators/`.
- The execution-handle library's construction seams, and every machinery's
  internals.
- Translating events, and deriving state from them: the message kind's and the
  notional-machine kind's.

## Decisions

- **Why a handle, not a bare stream**: the handle is a strict superset that
  leaves consumer-paced iteration intact; and an `AsyncIterable<never>` exists
  only to satisfy an interface it does not benefit from — the settle base
  answers the last ground structurally.
- **Why creation is inert**: start-at-first-consumption keeps both consumption
  modes byte-equivalent from first consumption on, adds hold-without-running,
  and leaves no race between creating a handle and claiming its stream.
- **Why the settle base exists, and its name**: a handle may settle without
  streaming, so constraining every main to the streaming shape would force a
  sham stream; and a settle-only handle must stay constructible. `ExecutionBase`
  is base vocabulary — the `…Handle` suffix is kept for per-evaluator widenings.
- **Why how a run's events arrive is not ruled**: an evaluator may stream its
  machine's events, list them on its result, or both, and each says which in its
  own documents; a lens is written against the evaluators it drives, and a rule
  can follow when two evaluators of one machine make a lens need one. The one
  shared name is `events`, on a result, because the wrapping that shows a
  settle-only run's events reads them there.
- **Why the outcome union is exported, subset-legal**: prose alone lets two
  evaluators spell one outcome two ways, while a closed kind union would
  pre-answer a future evaluator's vocabulary question. Subsetting pins the
  shared spellings at compile time; extension in an evaluator's own types keeps
  the vocabulary open.
- **Why no shared result type**: results are fully evaluator-owned, so the kind
  pins spellings and channels, never shapes.
- **Why the kind is generic over a program type**: what a run needs beyond the
  source differs per language, and a kind that named one language's facts would
  bind every evaluator to that language's embodiment module. A program value its
  language types keeps the kind language-agnostic and the evaluator independent
  of the module that lists it. It is also where a language puts what an
  evaluator needs of a program's static reading — a tree, a failure, an
  environment — so that no evaluator is handed an embodiment.
- **Why the notional machine types the filtering configuration**: a
  configuration mirrors a vocabulary, and one vocabulary may have several
  evaluators; typed per evaluator, two evaluators of one machine would drift and
  a lens would have to know which it drives.
- **Why an evaluator's members are function properties**: method-shorthand
  parameters are bivariant, and bivariance silently accepts a misplaced program
  type. The syntax is part of the contract; the type-contract slice pins both
  sides.
