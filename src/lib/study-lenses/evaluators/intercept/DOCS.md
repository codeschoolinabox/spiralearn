# intercept — Architecture & Decisions

Unit-level architecture for the evaluator described in [README.md](./README.md).
The region sketch owns the region shape; this document constrains only this
unit.

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

### Execution phases

1. **Answer applicability** (sync, pure) — constant-true; the consuming lens
   builds its options list. Input: the spec. Output: the verdict.
2. **Refuse or create** (sync, inert) — the environment refusal first (the
   shared wording), then the gate narrowing (`ast` and `entwined` facts), then
   the inert handle: the eager echoes read once, the streaming source built over
   the handle library, the generator-surface extras installed through the
   builder. Input: the spec. Output: the handle or a refusal; nothing
   engine-side exists.
3. **Ignite** (the library's start, either mode) — assemble and go: splice the
   guards on the original text, wrap the calls on the SPLICED text with spans
   read from the ORIGINAL parse, project the machinery spec (wrapped code,
   worker factory, worker config, thread hooks, seconds spread-if-set, the
   conditional fee waiver, the execution axis), begin the run, and RECORD the
   engaged mode — the ask posture reads it. Input: the start call with its mode.
   Output: a running machinery handle the source owns.
4. **Serve asks** (async, inbound, per ask) — the worker's asks are served at
   the io seam: mock first, the answer validated per verb and written back; no
   mock → the pending interaction while stepping, the structural cancel under a
   batch drain; any io failure — invalid answer, throwing mock, throwing console
   callback — RECORDS THE IO FLAG. A dialog failure ends the run through the
   machinery's call channel; a console-callback failure CANNOT (console is
   emit-only) — it ends through a synthetic non-consumer settlement at the
   mapper, the same flag deciding the arm. Input: an ask. Output: the validated
   answer written back, the minted interaction, or the flagged end.
5. **Enrich and deliver** (async, outbound, per record) — the worker's records
   are narrowed once and ENRICHED (offsets, node path, callee path, the graph
   accessors; a flagged io failure also lands here as a step-stamped in-stream
   error event) before yield. Input: wire messages plus the io flag's stream
   half. Output: enriched events in worker order.
6. **Settle** (async, exactly once) — map the machinery's settlement under the
   precedence (step 0 splits cancel/fail; the io flag; the ENGINE-authored stop
   record, read from the origin; the worker stop record's throw with its
   attributed call site; the engine-made error; the natural end; the defensive
   defect), accumulate the joins (records counted, every event joined, null keys
   excluded), deep-freeze, fulfill. Input: the engine settlement plus the io
   flag and the fail record. Output: intercept's result under the reference
   vocabulary.

### Data flow

```mermaid
flowchart TD
    SPEC["intercept spec<br/>(facts · axis · budget? · cap? · io?)"]
    VRD["applicability verdict<br/>(constant true)"]
    REF["refusal<br/>(environment species first, then spec)"]
    HND["InterceptHandle<br/>(inert; code · options · entwined echoes ·<br/>the generator surface)"]
    ASM["machinery projection<br/>(spliced+wrapped code · worker config ·<br/>thread hooks · seconds? · conditional waiver · axis)"]
    ASK{"moment kind?"}
    SRV{"dialog mocked?"}
    ANS["validated answer<br/>(per-verb table)"]
    PND["pending interaction<br/>(iterate mode)"]
    FLG["io flag<br/>(closure-side classification)"]
    ENR["enrichment<br/>(offsets · nodePath · calleePath ·<br/>non-enumerable graph accessors)"]
    STL["engine settlement<br/>(+ io flag · fail record)"]
    RES["InterceptResult<br/>(precedence-mapped · joins accumulated ·<br/>deep-frozen · memoized)"]

    SPEC -->|"answer applicability, pure sync"| VRD
    SPEC -->|"refuse, as data"| REF
    SPEC -->|"create, inert"| HND
    HND -->|"first touch, either mode:<br/>pull, next(), await, .then, .result"| ASM
    HND -->|"cancel before any touch:<br/>the inert thunk — fail door speaks 'fail'"| RES
    ASM -->|"a boundary moment arrives, async"| ASK
    ASK -->|"a dialog asks"| SRV
    SRV -->|"yes — answer, validate"| ANS
    ANS -->|"written back; the record follows"| ENR
    SRV -->|"no + iterate mode"| PND
    PND -->|"respond resumes; the record follows"| ENR
    SRV -->|"no + batch mode:<br/>the structural cancel (HR-7)"| STL
    SRV -->|"invalid answer · mock threw ·<br/>callback threw"| FLG
    FLG -->|"a step-stamped in-stream<br/>error event, source named"| ENR
    FLG --> STL
    ASK -->|"a console record · an error"| ENR
    ENR -->|"deliver in worker order,<br/>steps gapped where a mock answered"| HND
    ASM -->|"natural end · throw · trip · budget · cancel · fail ·<br/>the gate's refusal of the posed source"| STL
    STL -->|"map under the precedence,<br/>reference vocabulary only"| RES
    RES -->|"fulfills .result — memoized"| HND
```

### Structural constraints

- **The io flag and the fail record are the mapper's only evaluator-owned
  inputs** — everything else is the carried settlement; the consumer's stop
  outranks both directions (step 0: cancel route → `'cancel'`, fail route →
  `'fail'`).
- **The WORKER's stop record is narrowed exactly once, thread-side** — anything
  failing the narrowing routes to the defensive defect arm. The engine's own
  stop record is a different record with a different author, so it carries its
  own single narrowing at its own step rather than passing through the worker's
  — and that narrowing validates only the two members its arm reads, never
  reaching for the worker record's own call-site check, which gates a different
  field on a different record.
- **Which side authored a payload is read from `haltOrigin`, never from the
  payload's shape** — the engine's contract states it (HR-25), the field exists
  so no consumer needs to sniff, and the origin step precedes the worker
  record's narrowing for exactly that reason.
- **The wire record is deep-frozen at the narrowing site** — the engine's
  freeze-at-yield is shallow, so interior freezing of `args`/`loc` lives in
  `narrow-record-message`; enrichment separately builds and owns the delivered
  event.
- **Engine spellings never reach the result** — as intercept's OWN words. No
  engine outcome value is ever an intercept outcome. Quoting is not answering,
  and three things the rule does not forbid: the machinery's free text, quoted
  rather than reworded (the timeout and defect arms echo an `EngineError`'s own
  `name` and `message`, and the refused-posing arm quotes an `EngineHalt`'s,
  less the position rendering it carries structurally instead); the settlement's
  raw outcome named INSIDE a message, where an arm reports a settlement rather
  than a program, which both defect messages do; and the three mirrored cause
  values, spelled identically to the machinery's on purpose, which is what makes
  the mirror lockable. Locked inbound by that mirror, and outbound for
  intercept's own values (run's rule, mirrored).
- **Two records, two gates, one each.** The authoring side is read from the
  origin before either narrowing runs; each record is offered to exactly one
  gate and, failing it, takes the defensive arm — never the other gate. Falling
  back from one narrowing to the other would be reading the author from the
  shape by another route, which is the technique `haltOrigin` exists to make
  unnecessary. Each gate validates only the members its own arm reads and
  promises no more, so a record it never fully checked is never handed on as
  though it were whole.
- **An absent origin is not a third case.** The machinery's contract pairs the
  origin's presence with the payload's, so anything not declared engine-authored
  is read as the worker's. If that pairing ever moves, this seam is where it
  breaks.
- **The origin step outranks the engine-made error.** The machinery documents
  one settlement where a stop record and an error coexist — a thread hook
  throwing during an errored halt's refinement — and on it this seam answers the
  refused posing and the hook error is not surfaced. That is a decision, not an
  accident of line order: neither evaluator installs a refinement hook today,
  and if one ever does, this is the row it must revisit.
- **An arm quotes the other side's words; it never adopts them.** The
  refused-posing arm's own `name` stays the machinery's, because a parser's
  error name sitting in a result's `name` reads as the learner's own error; the
  refused record's words ride the message as evidence; and its position is
  carried as labelled data in the posed source's coordinate space rather than
  left inside the quoted prose. The arm removes the parser's own rendering of
  that position from the quoted words, and ONLY when the rendering's numbers
  equal the position the record declared — the equality is the test, so a
  parenthetical saying anything else survives whole. Stripping by PATTERN
  instead would be the recover-position-from-prose technique the machinery
  forbids; stripping by equality is de-duplicating data the arm already holds.
- **The refused posing is the one mapped arm whose archive is empty by
  construction** — the gate precedes every run resource, so no moment was ever
  delivered and both joins are empty. Emptiness there is the fact, not a loss.
- **The deep freeze is intercept's** — with the accessors as the named, scoped
  no-mutable-closures exception: installed at enrichment before the machinery's
  freeze-at-yield, never written after yield.
- **Worker order is authoritative** — enrichment adds fields, never sequence;
  steps are worker-minted, strictly increasing, legally gapped.
- **The consumption laws are the library's** — including the self-iteration
  guarantee the generator surface aliases; intercept re-implements none of them,
  and its ask posture reads the mode the source learned at start.
- **Two settle routes never reach the mapper** — the library's fallback thunks
  are intercept-authored results at the seam: the inert thunk (which reads the
  fail record and speaks `'fail'` or `'cancel'`) and the broken source's
  `'unreachable-outcome'` defect.
- **Facts never cross the worker boundary** — the worker sees wrapped code and
  the worker config; enrichment resolves thread-side through the facts the run
  was driven with.
- **Two named import obligations** — the machinery's seconds default and its
  payload ceiling are imported, never re-declared (shared with run).

### Out of scope

- Caller duties, ruled: a mock's and a responder's liveness (`cancel()` is the
  exit), a mock's side effects, the spec's coherence.
- The join helper (`nodeAtSpan`) — the deepest-exact-span contract is stated;
  the helper landed in `embody/` beside its consumer (HR-22), and the
  stack-parse position's conversion landed worker-side (human ruling
  2026-09-01). Both stay out of this sketch's own phases.
- run's surfaces, the engine's internals, the deprecated region, `danger`.
- REPORTING the refusal in the learner's own coordinates — named, not done.
  `posedPosition` is in the posed source's space, mirroring run. intercept could
  go further: the assembly site already builds a per-line column delta table
  across the guard splice, and extending it across the wrap would let this arm
  translate. That is its own increment; mirroring run's shape today imports
  run's constraint — no wrap, no delta table — into the module that does not
  have it.
- WIRING the engine's creation gate — the gate itself is the engine's own
  increment and sets `haltOrigin` nowhere today, so the mapper's refused-posing
  arm stays unreached until it lands. What is NO LONGER out of scope is the
  mapper's decision about that record: this sketch previously deferred it to
  "the increment that wires the engine's creation gate to intercept's `'module'`
  axis", and it is now answered above — a deliberate defect arm chosen by
  reading the origin, naming the event rather than the blame. Nothing is lost
  from the deferred bullet but the deferral itself; its one substantive
  qualifier, that the arm is unreachable while the engine sets the field
  nowhere, is kept in the first clause here. The premise it rested on — that the
  record is unreachable under a `'function'` axis — was wrong: intercept is
  level-blind and serves both axes (README.md § The evaluator object).
- The error-phase mechanism beyond the declared vocabulary (E2 landed as the run
  chain's opener; the phase rows run live against it).
- `sandbox.html` until the chain's own increments (HR-15 cadence; the deprecated
  page's five checkpoint flows are the named inventory).

## Decisions

- **Why the ask posture is mode-keyed** (HR-7): under a batch drain nobody can
  ever respond, so "unanswered" is structural — no mock for that verb — and the
  run cancels at the ask with the events so far; while stepping, the ask rides
  the stream as the pending interaction. The library's mode latch is the
  delivery mechanism; the posture is intercept's own.
- **Why the generator surface aliases the memoized iterator** (human ruling
  2026-08-19, the library's self-iteration amendment): stepping and looping are
  one consumption path only if there is one iterator; the alias makes `return()`
  literally the function `for await`-break invokes, and `next()` substitutes the
  settled result on every done route.
- **Why `throw(thrown)` is the fail door** (its supersede row): the reference's
  native `.throw` skipped teardown — a latent defect; nothing is ever thrown
  into the learner's program, so the only honest semantics is the structured
  consumer stop.
- **Why the fail door speaks the machinery's own `fail`**: the engine's
  `'failed'` settlement is then real, carried data — the mapping never guesses;
  pre-ignition, the inert thunk reads the fail record instead (the library's
  route, intercept's shape).
- **Why the attribution fallback carries the one sanctioned stack parse** (human
  ruling 2026-08-19): a throw with no live wrapped frame has no other input —
  the alternatives were losing attribution the reference had or a fallback with
  no arm; the parsed position is in spliced coordinates, and its column is
  corrected WORKER-SIDE through the config's per-line splice deltas before
  stamping (human ruling 2026-09-01, ledger `9e692aa7`) — one coordinate space
  on the wire.
- **Why record-only console** (human ruling 2026-08-19): the record IS the
  observation and the lens renders it; the host console stays the machinery's.
  The whole-surface trap with an open-string `method` keeps every legal call
  faithful (HR-18); mock keys stay the closed nineteen.
- **Why the conditional fee waiver** (human ruling 2026-08-19): the waiver's
  premise is that loop safety rests on the cap, so it arrives only with a
  finite, positive cap — one named owner, always; pin :495 stays retained for
  the fee-charged case.
- **Why `visitCounts` counts records**: two moments, one dialog — counting
  delivered events would make the number mock-dependent; the record exists on
  both paths, so the count means what the reference's meant.
- **Why null keys are excluded, not bucketed**: an honest absence is readable
  (run's iteration-count rule, same ground); the event still rides `events` with
  its `loc: null`, so nothing is hidden — it just mints no key.
- **Why the result is discriminated on outcome** (run's HR-4 exception, mirrored
  with citation): each arm carries exactly the fields that exist for it; runtime
  values identical to a flat shape.
- **Why `entwined`, eager** (two ruled departures, 2026-08-19): run's `ast` is a
  real `Program` — one region must not spell two things one way — and the gate
  guarantees the entwining before main is driven, so the reference's Promise
  wrapper is ceremony.
