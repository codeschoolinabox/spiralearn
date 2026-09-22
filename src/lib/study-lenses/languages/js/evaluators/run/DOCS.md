# run — Architecture & Decisions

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
   shared wording), then the gate narrowing (a non-success `ast` fact is a spec
   refusal), then the inert handle: the eager echoes read once, the result-only
   source built over the handle library. Input: the spec. Output: the handle or
   a refusal; nothing engine-side exists.
3. **Ignite** (the library's `'batch'` start) — assemble and go: splice the
   guards on the original text, project the machinery spec (code, worker
   factory, worker config, thread hooks, seconds spread-if-set, the execution
   axis), begin the run. Input: the start call. Output: a running machinery
   handle the source now owns.
4. **Serve asks** (async, per verb) — the worker's dialog trap asks; run's
   wrapper answers from the mock, validates the answer per verb, records the io
   flag on any io failure, and routes. Input: an ask. Output: the validated
   answer written back, or the flagged end of the run.
5. **Settle** (async, exactly once) — map the machinery's settlement under the
   precedence (step 0 cancel; the io flag; the engine-authored stop record, read
   from the origin; the worker halt's throw; the engine-made error; the natural
   end; the defensive defect), narrow each authoring side's record once,
   deep-freeze, fulfill. Input: the engine settlement plus the io flag. Output:
   run's result under the reference vocabulary.

### Data flow

```mermaid
flowchart TD
    SPEC["run spec<br/>(facts · axis · budget? · cap? · io?)"]
    VRD["applicability verdict<br/>(constant true)"]
    REF["refusal<br/>(environment species first, then spec)"]
    HND["RunHandle<br/>(inert; code · ast · options echoes)"]
    ASM["machinery projection<br/>(guarded code · worker config ·<br/>thread hooks · seconds? · axis)"]
    ASK{"verb mocked?"}
    ANS["validated answer<br/>(per-verb table)"]
    FLG["io flag<br/>(closure-side classification)"]
    STL["engine settlement<br/>(+ the io flag)"]
    RES["RunResult<br/>(precedence-mapped · each side's record narrowed once ·<br/>deep-frozen · memoized)"]

    SPEC -->|"answer applicability, pure sync"| VRD
    SPEC -->|"refuse, as data"| REF
    SPEC -->|"create, inert"| HND
    HND -->|"first touch: await / .then / .result"| ASM
    HND -->|"cancel before any touch:<br/>the inert-cancel thunk — no machinery"| RES
    ASM -->|"a dialog verb suspends, async"| ASK
    ASK -->|"yes — answer, validate"| ANS
    ANS -->|"written back; the program continues"| ASK
    ASK -->|"no mock · invalid · mock threw"| FLG
    FLG -->|"the flagged run ends through the<br/>machinery's call-error route"| STL
    ASM -->|"natural end · throw · trip · budget · cancel ·<br/>the gate's refusal of the posed source"| STL
    STL -->|"map under the precedence,<br/>reference vocabulary only"| RES
    RES -->|"fulfills .result — memoized"| HND
```

### Structural constraints

- **The io flag is the mapper's one evaluator-owned input** — everything else is
  the carried settlement (plus `ast` and `seconds`, the two pass-through echoes
  the result and the timeout arm's `limit` re-state — inputs to the flow, never
  to arm selection); the flag is recorded closure-side, at run's wrapper, before
  the machinery can mislabel an io failure as a machinery defect; and the
  consumer's cancel outranks it (precedence step 0).
- **The WORKER's halt is narrowed exactly once, thread-side** — anything failing
  the narrowing routes to the defensive defect arm, never read field by field.
  The engine's own stop record is a different record with a different author, so
  it carries its own single narrowing rather than passing through the worker's.
- **Which side authored a payload is read from `haltOrigin`, never from the
  payload's shape** — the engine's contract states it (HR-25), the field exists
  so no consumer needs to sniff, and the origin step precedes the worker
  record's narrowing for exactly that reason.
- **Engine spellings never reach the result** — as run's OWN words. No engine
  outcome value is ever a run `outcome`: the mapper answers `'complete'`,
  `'cancel'`, `'timeout'`, `'iteration-limit'`, `'error'`, and never
  `'completed'` or `'timed-out'`. That is the whole of the rule, and it is
  narrower than it reads. Three things it does not forbid, each of them standing
  behavior rather than this seam's invention:
  - the machinery's free text, quoted rather than reworded — the timeout and
    defect arms echo an `EngineError`'s own `name` and `message`, and the
    refused-posing arm quotes an `EngineHalt`'s, less the position rendering it
    carries structurally instead;
  - the settlement's raw outcome named INSIDE a message, where an arm reports a
    settlement rather than a program — both defect messages do this, quoting the
    word rather than adopting it as an answer;
  - the three mirrored cause values, spelled identically to the machinery's on
    purpose, which is what makes the mirror lockable at all.

  The mirror is compile-locked inbound, and run's own cause values outbound.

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
- **The deep freeze is run's** — the machinery freezes only its own floor; run's
  mapper deep-freezes the result it authors.
- **The consumption laws are the library's** — inert creation, two-touch
  ignition, memoized settle, teardown latch: run builds a source and installs
  echoes through the builder; it re-implements none of them.
- **Two settle routes never reach the mapper** — the library's fallback thunks
  are run-authored results at the seam: the inert cancel (nothing started — no
  engine settlement exists) and the broken source (run's unreachable-outcome
  defect, pin run:289). Every other route flows through phase 5.
- **The echoes read the facts once, at creation** — `code` is
  `facts.source.value`; the spliced text never surfaces.
- **Two named import obligations** — the machinery's seconds default and its
  payload ceiling are imported, never re-declared; the seconds export is its own
  additive engine increment.

### Out of scope

- WIRING the engine's creation gate — the gate is the engine's own increment and
  sets `haltOrigin` nowhere today, so § The seam's step 2 arm is unreached until
  it lands and has never run against a real refusal. Any drift between the
  gate's eventual output and the shape this seam narrows stays invisible until
  then.

- Caller duties, ruled: a mock's liveness (`cancel()` is the exit) and a mock's
  side effects are the consumer's own; the spec's coherence (axis/facts pairing)
  is the consuming lens's.
- The intercept surfaces (generator members, pending interactions, enrichment),
  the engine's internals, the deprecated region, `danger`.
- The error-phase mechanism beyond the declared vocabulary — the engine's
  try/catch split (E2) landed as the run chain's opening increment; the phase
  rows run live against it. The mechanism stays engine-owned.
- `sandbox.html` until the chain's own increment (HR-15 cadence).
- Run-side error positions in the LEARNER's coordinate space — a named future
  increment, never a stack parse. The refused-posing arm's `posedPosition` is
  not that: it is in the posed source's space, labelled as such, and no
  translation between the two exists on run (no wrap layer, no delta table).

## Decisions

- **D5b, engaged and answered** (the restore-as-doc row). The reference's own
  DOCS record that throw-on-missing-mock was tried, tested, and RESCINDED in
  favor of native-dialog parity with intercept. This unit takes a THIRD posture
  — no mock ends the run as a classified io error — with the rescission's
  grounds on the table: the rescinded throw failed because it threw at the
  learner mid-run; the restored native fallback blocked the main thread and
  hangs headless contexts. The classified io error does neither — it is data on
  the result, on the channel every other ending already uses. The parity ground
  is answered rather than inherited: intercept answers the same silence with a
  pending interaction (its lens renders interaction), run with an ending — a
  ruled, learner-visible sibling asymmetry, stated in both units' models (HR-9).
- **Why the result is discriminated on outcome** (HR-4 exception, human ruling
  2026-08-18): runtime values identical to the reference's flat shape; each arm
  carries exactly the fields that exist for it, so narrowing never reads an
  absent field — the deprecated port's own commitment, kept at the type level
  the port did not have.
- **Why phase rides only the javascript arm** (human ruling 2026-08-18): it is
  the one arm where the value varies; a discriminant with one reachable value is
  noise, and the defect arm is not a phase of the learner's program at all.
- **Why cancel outranks the io flag** (human ruling 2026-08-19): a Stop pressed
  during an in-flight mock answers `'cancel'` — the outcome the presser already
  knows — never an io lesson nobody asked for; the mirror order (mock fails
  first, cancel second) still answers `'io'`.
- **Why the io flag exists at all**: an io failure reaches the machinery as its
  generic call-error cause; only run knows the exchange it interrupted, so
  classification is recorded where the knowledge is — the closure — and read at
  the seam (plan-of-record § 4's pattern, restored).
- **Why mock liveness is the consumer's** (human ruling 2026-08-18): the
  machinery's budget pauses across io exchanges by design, and neither the
  machinery nor the handle library installs watchdogs; a second timeout
  vocabulary would need its own number and its own arm for a case the consumer's
  own code creates. `cancel()` is the exit.
- **Why the seconds echo imports the machinery's default**: "the engine owns the
  number" (the region's spec rule) plus "always populated" (the ledger's row)
  admit exactly one honest mechanism — import the exported default; the export
  does not exist yet and is named as its own additive engine increment rather
  than smuggled in.
- **Why `RunHalt` stays run's own** (human ruling 2026-08-19): the shared
  halt-shape question is banked to P0-I's design inventory, where both units'
  halt needs are visible; a premature shared type would pre-answer intercept's
  design.
