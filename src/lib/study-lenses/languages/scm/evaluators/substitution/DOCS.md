# scm/evaluators/substitution — architectural sketch

> Written at Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.

## Execution phases

0. **Offer** (sync, pure, at `applicability`) — the program's datums are walked
   for a special form the machine has no rule for. Input: the spec. Output:
   whether the evaluator may be offered — false exactly when such a form is
   found.
1. **Pose** (sync, at `main`) — the spec is checked and its options resolved.
   Input: the spec. Output: a refusal, for options it cannot resolve, or a bound
   out of range — `seconds` not finite and positive, `steps` not whole and
   positive; otherwise the resolved options and both bounds, defaulted where the
   spec names none.
2. **Wrap** (sync, inert) — the run is wrapped in a handle that echoes the
   source, the options and the bounds. Nothing steps until the handle is first
   consumed.
3. **Run** (async, on-thread) — the machine is stepped from its first state.
   Each step's outcome becomes an event if its gate is on, numbered among the
   emitted events; after each step the cap and the budget are checked and a
   cancel is honoured — the budget being the run's own time, spent stepping,
   never an emitted event's wait to be pulled; every so many steps the run gives
   the event loop a turn. Input: the program's datums. Output: the event stream.
4. **Settle** (sync) — the run's end becomes its result: the outcome, the
   events, the steps taken, the last value and its text, the error or the model
   break, and the heap.

## Data flow

```mermaid
flowchart TD
  SP["spec: source, read, bounds, options"] -->|pose · resolve options| Q{"servable?"}
  Q -->|no| REF["refusal"]
  Q -->|yes| H["inert handle"]
  H -->|first consumption| RUN["machine state"]
  RUN -->|step the machine| SO["step outcome"]
  SO -->|gate on · stamp and number| EV["event"]
  SO -->|gate off| RUN
  EV --> RUN
  SO -->|done, model break, error| END["run's end"]
  RUN -->|cap, budget, cancel| END
  END -->|settle| RES["result"]
```

## Structural constraints

- `main` never throws: a spec it cannot serve is a refusal; a run that fails is
  an outcome.
- A gated-off event is never built: no text is written and no stamp is minted
  for it, so a run with every gate off pays for stepping alone.
- The run yields through a message channel, not a zero timer: a zero timer is
  clamped to milliseconds in the browser, which would make a long run hundreds
  of times slower. A cancel lands at a yield, so the run checks for it on every
  step after one.
- A stop (`stop()`, which the handle's cancel calls) settles the run at once
  when the run waits between steps — before its first, or while an emitted event
  waits to be pulled: the handle's cancel and a `for await` loop's `break` pull
  no further, so a stop that waited for a pull might never settle. A stop made
  while the run gives the event loop a turn is seen at its next step.
- An event's span is the reader's span for its datum path, both `null` together;
  the reader's span record is read as it is, a missing path never replaced by a
  default.
- A throw from the machine is caught once, at the run, and settles it as
  `'error'` with an error of kind `'defect'`. It is never re-thrown.

## Out of scope

- Reading the source: the spec carries what the reader read.
- Choosing between evaluators, and drawing the events: a lens's.
- The environment model, normal order, and every form that needs state.
