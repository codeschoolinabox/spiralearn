<!-- cspell:ignore scm sicp metacircular datums skimming scheming sexp -->

# TRACK B — the SICP Scheme evaluators

**Written for:** the agent opening the first Phase 0 of this track, in a fresh
session, with no memory of the design conversation. Read this whole file before
anything else in the track.

**Status:** design complete, nothing executed. Zero commits under `src/`.

---

## 1. The mission

Build one evaluator per SICP language level: each satisfying the evaluators
region's kind contract, each with the full generator surface, each streaming a
**fine-grained, pedagogically precise** event record of the notional machine its
level teaches.

Four constraints from the human that shape everything:

- **On-thread. No web worker.** Async is fine where it is the right tool; a
  worker is not.
- **The reader is `lib/scheming/reading/`.** Its cons output is what the
  evaluators consume, and its `DatumPath` is the identity space events are keyed
  to — the same space a future `scm` embodiment will resolve against.
- **Every evaluator ships an NM-driven config tree** that turns each event kind
  on and off, the way the Aran tracers do. _"This is critical for lens
  consumers."_ § 10.7 — it is a requirement, not a refinement.
- **Passable I/O**: a `dev` channel (console-esque) and a `user` channel (basic
  type inputs — prompt/alert/confirm), introduced into the language as bindings
  in the global environment. § 11.

**What this is not:** Track A. Track A makes the package language-agnostic and
is in execution now. Track A's brief names this track's scope for us [read:
`TRACK-A-LAUNCH.md` § Scope — *"Track B (Scheme reader, evaluators, levels,
Scheme lenses, `embody/scm/`'s real derivations — the wave-3 slice is a stub
Track B later fills by calling `lib/scheming/`)"*].

**Also not this track:** `lib/scheming/` itself. That directory is another
session's [read: `TRACK-A-LAUNCH.md` § Scope — *"(isolated, live, another
session's)"*]. We consume its published types and send it questions; we do not
edit it. § 13 carries the two questions we owe it.

---

## 2. Required reading, in order

Governance first, always.

1. `CLAUDE.md` → the `AGENTS*.md` your model id routes to → `DEV.md` on demand.
2. `TRACK-A-LAUNCH.md` beside this file — the campaign's settings, its
   scaffolding-commit definition, its reviewer convention, and what Track A is
   doing to the spine underneath us.
3. `RESUME.md` beside this file — **superseded as a launch document**, but § 8
   (SICP findings) and § 7 (the human's decisions) are where several rulings
   this track depends on were first recorded. Read those two sections.
4. `src/lib/study-lenses/contracts/evaluators/README.md` — the kind contract,
   the handle lattice, the glossary, the rules every evaluator obeys. **This is
   the contract we satisfy.**
5. `src/lib/study-lenses/contracts/evaluators/DOCS.md` — **the region's own
   architectural sketch**, and _"the Refactor step is held against this
   document."_ ⚠ It is written around a worker: phase 3 hands _"a clone-safe
   engine projection"_ to the machinery, phase 4's input is _"worker-authored
   records and asks"_, and a structural constraint reads _"**Worker-authored
   order is authoritative.** Step numbers and event order are minted
   worker-side."_ Eight on-thread evaluators satisfy none of that as written,
   and § 10.1 mints `step` thread-side. Either the region sketch widens to
   machinery-shaped, or Track B's evaluators are held against a sketch they
   cannot satisfy. **Wave 0 ask — see § 15.**
6. `src/lib/study-lenses/languages/js/evaluators/intercept/README.md` +
   `types.ts` — the closest working analogue: streaming handle, generator
   surface, io mocks, pending interaction, enriched events. Read both end to
   end.
7. `src/lib/study-lenses/lib/execution-handle/README.md` + `create-execution.ts`
   — the factory that builds the consumption laws. § 9 says exactly what it does
   and does not give.
8. `src/lib/study-lenses/languages/scm/lib/reading/` — `README.md`, `types.ts`,
   `data-model.md`, `notional-machine.md`. The reader's contract is our input
   contract.
9. `src/lib/study-lenses/languages/js/evaluators/lib/step-instrumentation/types.ts` +
   `data-model.md` + `notional-machine.md` — the ratified JS event model. **Our
   event model mirrors its shape.**
10. `src/lib/study-lenses/languages/js/levels/jej/notional-machine.md` — the
    fully-worked NM document. It is the target shape for each of ours, and its §
    granularity rules are the ones we follow.
11. `src/lib/embody/lib/evaluating/trace/semantics/tracing/types.ts` — the
    legacy Aran tracer's event contract (read-only quarry). Its layer model and
    its expression→resolve split are what ours adapt.

---

## 3. Measured baselines

Re-measure all of these at plan approval; they drift daily. The campaign's ruled
gate is _"zero NEW failures vs. the pasted baselines (tsc error set, failing
test files, markdownlint count)"_ — **three** baselines, not one.

```text
[measured: git rev-parse --short HEAD, 2026-09-19]  b3075103    ← the AR-5 baseline

[measured: npx tsc --noEmit | grep -c "error TS", 2026-09-19]  9
    all under src/lib/embody/.../aithor/ — all foreign

[measured: npx vitest run --reporter=basic, 2026-09-19]
    Test Files  8 failed | 558 passed | 10 skipped (576)
    Tests      41 failed | 13137 passed | 526 skipped | 17 todo (13721)
    The eight, all foreign:
      scripts/lib/check-tables/tests/find-table-defects.test.ts
      src/lib/embody/lib/evaluating/shared/guard-loops/sandbox.test.ts
      src/lib/study-lenses--deprecated-architecture/embody/language-levels/
        just-enough-javascript/aithor/tests/aithor.test.ts
      …/aithor/tests/make-aithor-runtime.test.ts
      …/embody/lib/evaluating/trace/variables/tests/trace-variables.test.ts
      …/embody/lib/evaluating/trace/variables/tests/variables-worker-setup.test.ts
      …/embody/tests/embody-trace-variable-lifecycle.test.ts
      src/plugins/study-lenses/tests/remark-study-lenses.test.ts   (the stale `configs` seam)

[measured: npx markdownlint-cli2 "**/*.md" "#node_modules" | grep -oE "Summary: [0-9]+", 2026-09-19]
    8148   — read the tool's OWN Summary line. A `grep -c " error "` over-counts by 2:
    the tool's `Finding:` and `Summary:` lines both contain the word. This brief
    contributes 0 (verified by re-measuring with it moved out of the tree).

[measured: git status --short | wc -l, 2026-09-19]  12 — and MOVING: it read 8,
    then 13, then 12 within one session as a peer worked in reading/. All foreign.
    Do not pin this number; re-measure at the instant you need it (see B1, B9).
```

> ⚠ **Three ways this measurement goes wrong.**
>
> - **`npm run validate` cannot see the test baseline.** It is
>   `typecheck && lint && format:check && test` and it short-circuits at
>   typecheck, which is red at baseline — so the test leg never runs. Measure
>   failing test files with **`npx vitest run`** directly, and paste the file
>   list. This is not academic: see B1.
> - **Two eslint invocations give two numbers.** `lint:js` is
>   `eslint "**/*.{js,mjs,jsx,ts,tsx}"` (code only); `eslint .` also lints
>   markdown. They disagree by hundreds on this tree (measured 584 vs 238 on a
>   previous increment). Compare like with like or the delta is invented.
> - **A count in a throwaway `git worktree` under-reports** — without a real
>   `node_modules` the type-aware rules do not all run.

---

## 4. Settings and governance

```text
work: software · twin-doc: none · ceremony: full (AR-3 n/a, AR-4 n/a) · prospective
```

- **`work: software`** — derived from the path, mechanically. This file is under
  `.planning-handoffs/`, which is unnamed, which is software work.
- **`ceremony: full`** — **inherited, not re-decided.** This track rides the
  campaign's own ruling [read: `TRACK-A-LAUNCH.md` § Settings]: AR-1 · AR-2 ·
  AR-3 · AR-4 · AR-5, **one reviewer instance per gate, invoked by registered
  name (`ar-1` … `ar-5`), never with a `model` parameter** (human ruling
  2026-09-16). Do not ask the human for a ceremony value; it is already given. ⚠
  But **transcribing the human's level is not stating it** — the agent MUST
  carry it, with its n/a parenthetical, onto every commit. The campaign ruled
  the exact string [read: `ledgers/embody.md` § Rulings, human ruling
  2026-09-17]: _"The settings line of every scaffolding commit reads
  `ceremony: full (AR-3 n/a, AR-4 n/a)` and its body cites the verdicts."_ AR-3
  and AR-4 are n/a because a documentation change has no failing test to
  challenge and no implementation to audit. **The body cites the AR-1 and AR-2
  verdicts.** AR-2's scope is named in its prompt: the workflow-shaping block
  the commit rewrites.
- **`prospective`** — always. **`retrospective` is blocked in `DEV.md`**; under
  it AR-1 has no inputs and Phase 0 collapses. This has cost rework before.
- **`twin-doc`** ⚠ **is `none` only where no twin exists.** [read: `DEV.md` §
  Phase 0, the twin ask]: _"**Where a twin already exists, the tree is the
  answer.** Silence resolves to `none` only where **no** twin document exists."_
  Four regions this track edits already hold twins — `evaluators/` (both `run/`
  and `intercept/` carry a `notional-machine.md`), `language-levels/jej/`,
  `lib/scheming/reading/`, `embody/js/` — so `none` is **wrong** for any commit
  under them, and the `6a981589` precedent's own line reads
  `twin-doc: machine + data`. `none` is the standing value outside Phase 0 only
  where the tree holds no twin; **this brief's own commit is such a case**
  (nothing under `.planning-handoffs/` has a twin). Inside Phase 0, step 0.2
  **asks** the human, per module, and that answer **expires with the session** —
  `DEV.md`: _"re-asked, not remembered — do not carry the answer in a plan
  file."_ Re-ask every session, every module.

**Scaffolding commits.** A commit whose pathspec lies entirely under
`.planning-handoffs/language-agnostic-study-lenses/` is a scaffolding commit and
runs `ar-1` + `ar-2` before landing, `ar-5` before a handoff. **A commit under
`src/` is never a scaffolding commit, whatever its body claims** — it runs the
ordinary set, and a transport-shaped one owes `ar-4` as well.

**The tree is shared.** A peer commits to `main` while you work. Never
`git add -A`; stage and commit in one invocation by explicit path
(`git commit --only <paths>`), and re-measure HEAD and `git status` **at the
instant of commit**.

**Commit announcement.** Announce each commit as it lands — full SHA plus
message — so the human can audit and revert (invariant 5).

---

## 5. Blocking dependencies

| #      | Blocker                                                                                    | Evidence                                                                                                                                                                                                                                                                                                                                                                                                        | What the track does about it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B1** | ~~`read()` is a stub~~ **CLOSED 2026-09-20**                                               | `[measured: git log --oneline -1, 2026-09-20]` → `ea79e20c add: two stages settle into one frozen result, or into one refusal`. `[measured: grep -c "not implemented" reading/read.ts]` → 0. `[measured: git status --short src/lib/study-lenses/languages/scm/lib/]` → clean. It landed **while this brief was being written** — the stub state recorded at baseline `b3075103` was already stale when written | **Consume it.** And take the lesson: this brief's own baselines are a snapshot of a tree a peer is committing to. Re-measure at the instant you need a fact (B9)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **B2** | `EvaluationSpec.facts` is acorn-shaped and required                                        | `evaluators/types.ts` — `readonly facts: Facts` imported from `../embody/js/types.js`. Spec widening _"adds OPTIONAL members only"_, so it cannot be narrowed away                                                                                                                                                                                                                                              | Track A's AR-1 proposed the fix: _"the opaque embodiment is a required member of the base spec; the JS narrowing sits inside `main` behind the module's guard"_. **Unresolved.** Wave 0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **B3** | **`EvaluationSpec.execution` is a second required JS-shaped member**                       | `evaluators/types.ts` — `readonly execution: ExecutionAxis` (`'function' \| 'module'`). Named as a Phase-0 constraint by Track A: _"`EvaluationSpec.execution` (JS-only, required today): the base spec must not force a JS value on other languages"_. And `lib/engine/types.ts` already ships a three-valued `ExecutionPath` against the two-valued axis                                                      | A Scheme program is neither value. _"Any Phase 0 hits this on day one"_. Wave 0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **B4** | **`applicability` has nothing to discriminate on**                                         | `applicability: (spec: TSpec) => boolean` must answer "is this spec mine?" — and the only thing it is given is `spec.facts`, which is JS's                                                                                                                                                                                                                                                                      | The discriminant lives on the embodiment. **This is why wave 0 comes first**: without it no evaluator's applicability can be written, let alone tested                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **B5** | The `LanguageLevel` spine's acorn edge is one hop away                                     | `language-levels/types.ts` header: _"(Levels themselves still read acorn; **this spine no longer does**.)"_ The edge runs `lib/distilling/types.ts` → `import type { Program } from 'acorn'` → `ParseFacts.ast`                                                                                                                                                                                                 | The widening question is about **`ParseFacts`**, not `LanguageLevel`. Wave 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **B6** | `embody/scm/` is Track A wave 3's, and hollow by design                                    | Track A: _"one embodiment, zero phases after source, no reader — it imports NOTHING from lib/scheming/"_ — verbatim, **no backticks in the source** and the sentence **wraps across two lines** inside a column-aligned code fence, so grep the fragment `zero phases after source` and read the block                                                                                                          | Track B fills it at wave 8. Do not build it early                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **B7** | **The reader classifies five atom kinds, and rationals and characters are not among them** | `AtomKind = 'symbol' \| 'integer' \| 'decimal' \| 'string' \| 'boolean'`. `TokenKind` adds only structural kinds. No `#\a`, no `1/3`, no `#e`/`#i`/`#x`                                                                                                                                                                                                                                                         | ⚠ **CORRECTED by AR-1 — an earlier draft said `1/3` "lexes as a symbol". It does not; it REFUSES, loudly.** [read: `lexing/scan.ts`, `classifyWord`] — a lexeme matching `NUMBER_START_PATTERN` that parses as neither integer nor decimal returns `null`, and `scanWordToken` makes it one whole-run `unreadable-token` **failure with no token**. So `(+ 1/3 1/6)` reaches an evaluator as a `ReadFailureReport`, never as a bogus symbol — **the good state, and the opposite of what the draft described.** Same for `#\a`, the radix and exactness prefixes, and `#true`/`#false`. Two neighbours the draft missed: `#(1 2)` is a **partial** refusal (one `unreadable-token` for the bare `#` plus four ordinary tokens), and **`+inf.0`/`-inf.0`/`+nan.0`/`-nan.0` lex as ordinary SYMBOLS** — so § 10.6's `isNaN?`/`isInfinity?` legs have no producer either, and an evaluator meets `+inf.0` as an unbound variable. **The ask is therefore not "stop lying about rationals" but "does the reader grow rational support, and until it does, is a refusal the right learner experience at L2?"** |
| **B8** | The `(a . b c)` divergence is unresolved upstream                                          | `scheming/README.md` § Where the members disagree: `build.ts`'s `foldFrame` _"takes `elements.at(-1)` as the tail unconditionally and would read the same source as `(a b . c)` — migrating the dot silently"_, and _"When `reading/`'s `exceptions` cluster lands it must either match this refusal or record why the region carries two answers for one source"_                                              | If it lands as silent migration, an L2 evaluator evaluates a structure the learner did not write. **§ 13 — the second ask**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

---

## 6. The level ladder

> ⚠ **SUPERSEDED by § 19.1–19.2** — the levels nest, so one threshold table
> replaces the per-level directories, and one evaluator replaces the six.

**Six levels, six evaluators.** ⚠ **REVISED** — an earlier draft had seven and
eight. AR-1 showed L0's two orders produce the identical sequence; the human
ruled the strategy onto a config field instead, and the same field collapses
L1's pair too. § 7.2 and R1 carry it. Each level adds exactly one thing to the
notional machine. Each evaluator's event union covers only what its level
admits.

| #   | Directory            | Level                        | Forms added                                                             | Notional machine                                                                                                                                                                                                                                                                                                      | SICP               | I/O            |
| --- | -------------------- | ---------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | -------------- |
| L0  | `sicp-arithmetic/`   | **arithmetic**               | numbers, `+ - * /`, comparison, nested combinations                     | one rewriting machine, two strategies. ⚠ **At L0 they produce the IDENTICAL sequence** — primitives are strict, so leftmost-outermost has no outer redex and is forced into innermost. That is the lesson, and it is now _structurally_ demonstrable rather than a coincidence between two codebases (AR-1 blocker 5) | §1.1.1–1.1.3       | none           |
| L1  | `sicp-procedures/`   | **application**              | `define`, `lambda`, `if`, `cond`, `and`/`or`, `let` as sugar, recursion | substitution model; deferred depth; tail position. **`strategy` decides applicative vs normal — and here they genuinely DIVERGE**: `(f 5)` → `(sum-of-squares (+ 5 1) (* 5 2))`                                                                                                                                       | §1.1.4–1.3, §1.1.5 | **dev**        |
| L2  | `sicp-data/`         | **data**                     | `cons`/`car`/`cdr`, `quote`, symbols, `null?`/`pair?`/`eq?`, list ops   | substitution still holds — everything is immutable                                                                                                                                                                                                                                                                    | ch2                | dev            |
| L3  | `sicp-state/`        | **state**                    | `set!`, `set-car!`/`set-cdr!`, `begin`, internal `define`               | **the substitution model breaks**; the environment model takes over                                                                                                                                                                                                                                                   | §3.1–3.3           | dev + **user** |
| L4  | `sicp-streams/`      | **delayed evaluation**       | `delay`/`force`, `cons-stream`, stream ops                              | promises, memoization, infinite structure                                                                                                                                                                                                                                                                             | §3.5               | dev + user     |
| L5  | `sicp-metacircular/` | **the metacircular machine** | `eval`/`apply` as procedures, program-as-data                           | the machine evaluating itself                                                                                                                                                                                                                                                                                         | §4.1               | dev + user     |

**The pair appears twice, deliberately** (human ruling, this track's opening
gate). At L0 the two orders **agree** — primitives are strict, so
`(+ (* 2 3) (- 10 6))` reaches `10` either way — and the agreement is the
lesson: two pictures, one answer. At L1 they **disagree**, and `(f 5)` →
`(sum-of-squares (+ 5 1) (* 5 2))` shows the difference in work done. A learner
meets "there is more than one order" once where it is safe, then again where it
matters.

Beyond L5: **§4.2 lazy · §4.3 `amb` · §4.4 logic · §5.4 explicit control** are
mutually independent extensions, scheduled as one wave.

> ⚠ **Do not call those "spokes."** That word names a different taxonomy in a
> recorded human ruling in another campaign — _"Wheel with spokes, not a ladder
> — rhetorics / mathematics / metamachines / algorithms / data modeling… **It is
> not this campaign's to re-decide**"_ [`RESUME.md` § 7 #3, citing > > > > > > >
>
> > `TAKE-1-RULINGS.md` 2026-09-11]. That ruling is about **curricular**
> > organisation and lives in Docusaurus navigation, not in this package; this
> > track's ladder is about **what the machine admits**, which is a different
> > axis entirely. The two do not conflict in substance, but they must not share
> > a word. Call ours **extensions**.

---

## 7. The two machines

> ⚠ **SUPERSEDED in part by § 19.1–19.4** — § 7.1's seam laws and its
> anti-`yield*` ruling STAND. The machine assignment and § 7.2's re-cut do not.

Two machines, named by what they are. There is no single "level-blind core" —
L0b's notional machine is _"the whole expression rewritten,
leftmost-outermost"_, which is term rewriting, not eval/apply.

### M1 — the explicit-control machine

**`evaluators/lib/scheme-control/`. Serves L0a, L1, L2, L3, L4, L5.**

SICP §5.4's own evaluator: a **flat loop** over an explicit machine state
`(expression, environment, continuation-stack)`, yielding one event per machine
step.

**Why not a `yield*`-delegating recursive generator**, which is the obvious
first idea and is wrong. `yield*` keeps every delegated frame alive for the life
of the delegation, so:

- `(define (loop) (loop))` overflows the JS stack instead of running forever in
  constant space.
- `(define (iter n acc) (if (= n 0) acc (iter (- n 1) (* n acc))))` at n =
  100000 overflows — the canonical §1.2.1 **iterative** process, whose entire
  lesson is that it does not grow.
- Each `next()` costs O(delegation depth), so deep-recursion programs — the
  exact §1.2.1 demonstrations — go quadratic in event count.
- The event stamp carries `tail: boolean`, and L1 promises a `tail-call` event
  meaning _the continuation is reused, not pushed_. Under `yield*` the host
  contradicts the event at runtime.

Under M1 every one of those inverts:

| Property           | Under M1                                                                                                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tail calls         | A tail call **replaces** the top continuation. `tail` and `tail-call` are observably true                                                                                                                                                                                                                |
| `depth`            | A measured continuation-stack height, not a proxy for JS frames                                                                                                                                                                                                                                          |
| Step budget        | A loop counter, owned by the driver                                                                                                                                                                                                                                                                      |
| Macrotask yield    | **The DRIVER's, not the machine's** — `setTimeout(…, 0)` / `MessageChannel` / `scheduler.yield()`. ⚠ An `await` schedules a MICROTASK and never lets the browser paint; an earlier draft of this row said otherwise and was simply wrong                                                                 |
| Cancel             | The driver's `stop()`. ⚠ **NEVER `events.return()`** — the seam bans it by name and pin (§ 7.1)                                                                                                                                                                                                          |
| **I/O suspension** | **Cheap, not free.** The machine state is a value, so "pause for `prompt`" is the driver not calling `step()` again until the answer arrives — no `SharedArrayBuffer`, no `Atomics.wait`, no COOP/COEP headers. But a parked machine takes no steps, so the budget cannot be a step-clock (§ 7.1, law 2) |
| `amb` / `call/cc`  | Nearly free later, instead of forcing a second core at wave 9                                                                                                                                                                                                                                            |

### 7.1 The seam laws M1 owes — and why the machine is SYNCHRONOUS

**M1 is a synchronous step function over
`(expression, environment, continuation-stack)`. The DRIVER owns every
asynchronous thing.** The driver holds the `ExecutionMode`, the wall clock, the
step guard, the macrotask yield, the release latch, and the `StreamingSource`
adaptation. M1 knows none of them.

An earlier draft answered "sync or async" three incompatible ways — an `await`
in the loop (§ 7), "the machine must be async" (§ 8), and "is a synchronous
generator" as the hoist trigger (§ 13). The last one is right and the other two
were wrong; § 14 already drew it correctly
(`DRIVE["driver: budget · step guard · macrotask yield"] --> M1`). Putting the
async in the driver also makes § 13's hoist trigger **satisfiable** instead of
self-refuting, gives § 7.1's timer an owner, and gives the release latch a home.

Four laws the seam imposes. **None is optional, and an implementation that
misses any one of them will pass its own tests and hang in a browser.**

1. **Teardown is `stop()`, never `events.return()`.** Verbatim [read:
   `execution-handle/README.md` § The laws]: _"Never routed through a
   generator's `.return()` and never queued behind a pending pull (pins run:140,
   intercept:292 — the quarry's own `cancel()` did `generator.return()`, **which
   deadlocks a suspended ask** against the machinery's teardown design;
   superseded)"_. `stop()` is synchronous and at most once.
2. **`stop()` must synchronously arrange for `result` to fulfill — including
   when the machine is parked at an unanswered ask.** `cancelExecution` does not
   settle; it calls `stop()` and returns the existing latch, and the settle
   arrives only when `source.result` fulfills. So `stop()` sets the abort latch,
   **releases any parked ask with a cancel sentinel**, and resolves `result`
   with the cancel-outcome result. intercept discharges this with an explicit
   release registry on its ask seam; Track B mirrors intercept's _posture_ in §
   11 and owes its _release_.
3. **The budget is an independent wall-clock timer, not a step-clock.** A
   step-clock only advances when steps happen, so a machine parked at an
   unanswered `prompt` never trips it and `result` never settles. The library is
   explicit that this is ours: _"the library provides no watchdog — a source
   whose `result` never settles hangs the settle channel, and the kind's 'an
   unanswered interaction never hangs the settle channel' promise is kept by
   **each evaluator's posture and the machinery's budget**, not by this
   library."_ intercept inherited an off-thread engine timer; we deleted the
   engine, so we owe the timer. Arm it at `start(mode)`, disarm at settle, and
   route its fire through the same door as `stop()`.
4. **`events` is constructed mode-blind; `result` is a construction-time
   promise.** `createExecution` reads `source.events` during construction,
   before `start(mode)` runs — so the iterator object must read the mode from a
   cell written by `start`, and `result` must exist before its resolver does.
   Both are mutable closures, banned by `DEV.md` § Codebase Conventions #8
   **except under the named low-level exception**, which intercept invokes
   explicitly in its file header. The Phase 0 must name that exception, or the
   Refactor step has no cover for it.

⚠ **Open, and it belongs to the driver:** does an abandoned iterate consumer
time out, or does the kind's sanctioned consumer-hang apply?

### M2 — the rewriting machine, strategy-parameterised

**`evaluators/lib/scheme-rewriting/`.**

A term-rewriting machine over the datum graph: pick a redex **by a strategy
passed in**, rewrite, emit one `substitute` event, repeat. It is what §1.1.5's
pictures literally are, and the strategy is the only thing that varies.

### 7.2 ⚠ Which machine serves which level — RE-CUT, and it needs your ruling

**AR-2 found that L0a was on the wrong machine. Following the finding through §
6's own notional-machine column moves four more levels, and the result is a much
cleaner design than the one it replaces.**

The reviewer's test, applied to my own table: § 7 justifies two machines because
_"L0b's notional machine is 'the whole expression rewritten,
leftmost-outermost', which is term rewriting, not eval/apply."_ But § 6 says
L0a's machine is _"the tree of combinations, **reduced from the leaves up**"_ —
that is leftmost-**innermost** rewriting. Same machine, different redex picker.
And the difference IS the lesson the ladder is built on: _"two pictures, one
answer."_ Under the old cut that one lesson was drawn by two unrelated
implementations, so the comparison a learner makes would be an artifact of the
implementation rather than of the strategy.

Pulling the same thread through the rest of the column goes further than the
reviewer did, because **SICP teaches the substitution model until §3.2**:

| Level  | § 6's own notional machine                                                              | Machine                        |
| ------ | --------------------------------------------------------------------------------------- | ------------------------------ |
| L0     | "reduced from the leaves up" / "rewritten leftmost-outermost" — one machine, `strategy` | **M2**, innermost              |
| L1     | "**substitution model**; deferred depth; tail position"                                 | **M2**, innermost + procedures |
| L2     | "**substitution still holds** — everything is immutable"                                | **M2**                         |
| L3     | "**the substitution model breaks**; the environment model takes over"                   | **M1**                         |
| L4, L5 | environment model                                                                       | **M1**                         |

So: **M2 serves L0a, L0b, L1, L1n and L2; M1 serves L3, L4 and L5.** Every cell
in that middle column is text I wrote before the reviewer looked at it, and it
says the environment model does not arrive until L3. The old cut put five levels
on a machine whose defining state — the environment and the continuation stack —
their notional machines do not contain.

**Three things this buys:**

- **R3 dissolves.** "`depth`, `frameId` and `tail` have no meaning at L0" was
  the symptom of a level mounted on a machine it does not use. On M2, `frameId`
  does not exist below L3 at all, and `depth` has a _better_ meaning than a
  continuation-stack height: **the size of the pending expression** — which is
  exactly §1.2.1's expanding-then-contracting picture, and exactly how SICP
  draws a recursive process against an iterative one. A rewriting machine shows
  "the expression does not grow" directly; a continuation stack shows it by
  proxy.
- **`amb` and `call/cc` stay M1's**, arriving at wave 9 on the machine that has
  a continuation stack to manipulate — which is where they belong.
- **The first vertical slice gets cheaper**, because M2 is the smaller machine.

**Cost, stated:** waves 2 and 4 swap, and M1's first customer becomes L3 rather
than L0a. That is a real change to § 15 and it is why this is **R10**, not a
silent edit. See § 12.

---

## 8. Where it lives

```text
src/lib/study-lenses/evaluators/
├── js-run/                   (existing `run/`, renamed — see § 8.1)
├── js-intercept/             (existing `intercept/`, renamed — see § 8.1)
├── lib/
│   ├── execution-handle/     (existing — we use it)
│   ├── scheme-control/       M1 — the explicit-control machine
│   ├── scheme-rewriting/     M2 — the term-rewriting machine
│   ├── scheme-values/        the value domain + the heap codec
│   ├── scheme-events/        the stamp, the pure event builders, and the emission
│   │                         seam (§ 10.7) — ONE stamp for all eight evaluators;
│   │                         eight copies is the drift this campaign exists to end
│   ├── scheme-options/       the six option laws: shorthand expansion, defaults fill,
│   │                         verify (incl. cross-field refusals), filter XOR-normalize,
│   │                         freeze. The TREES are per-level; this machinery is not
│   ├── scheme-driver/        ⚠ level-blind, and § 14 wrongly drew it per-level: the
│   │                         wall-clock budget, the step guard, the macrotask yield,
│   │                         the release latch, and the StreamingSource adaptation
│   │                         (§ 7.1). M1/M2 stay synchronous; this owns the async
│   └── scheme-levels/        the level-table FORMAT and the gate (the tables themselves
│                             live in each evaluator; both hoist to language-levels/ at wave 8)
├── sicp-arithmetic/          L0   ┐
├── sicp-procedures/          L1   │  each: README · DOCS · notional-machine.md ·
├── sicp-procedures/          L1   │  types.ts · index.ts · its level table · tests
├── sicp-data/                L2   │
├── sicp-state/               L3   │
├── sicp-streams/             L4   │
└── sicp-metacircular/        L5   ┘
```

**Flat, beside `run/` and `intercept/`** (human ruling, this track's opening
gate). The region is flat by construction — `evaluators/README.md` § What lives
here shows `run/`, `intercept/`, `lib/`, `tests/` and says _"Each evaluator's
own directory documents that evaluator."_ Nesting the Scheme evaluators one
level deeper would be a structural departure from the region's own shape, and a
second nested `lib/` would need a ruling rather than a layout diagram.

**The shared machinery goes in `evaluators/lib/`, which its own ruling
requires:** _"anything well-abstracted and potentially usable by an evaluator
belongs here, whether one evaluator consumes it today or several do"_ (human
ruling 2026-09-05, which explicitly widened away from a shared-by-more-than-one
rule).

### 8.1 Renaming the JavaScript evaluators

**`run/` → `js-run/` and `intercept/` → `js-intercept/`** (human ruling, this
track's opening gate). Once eight `sicp-*` directories sit beside them, two
unqualified names claiming the generic words _run_ and _intercept_ misdescribe a
region that serves two languages.

A path-only rename, **semantically null**, with an exact in-house precedent:
Track A moved `embody/` → `embody/js/` at `6a981589`, **before its Phase 0
opened** (human ruling 2026-09-16), so that later units would edit files already
in their final home. That commit's own body is the template for this one's —
read it whole before writing yours. Its shape, in its own words:

- **36 tracked files moved, 137 re-pointed, 173 in the diffstat.** Do not quote
  the diffstat number as a count of moved files; the two are different facts and
  only one of them is the move.
- _"Semantically null: no declaration, no test and no sentence changes; only
  paths."_
- Every move by `git mv` — _"permitted; deletion commands are not"_.
- **Every reference resolved to its real target before rewriting.** The trap it
  names: _"from inside `study-lenses/` a one-level `../embody/` is this region
  while a deeper `../../embody/` is the legacy `src/lib/embody/` tree, so a
  textual substitution would have corrupted the legacy references."_ The
  equivalent trap here is `evaluators-deprecated/`, which is in the tsc program
  and read-only.
- Its settings line:
  `work: software · twin-doc: machine + data · ceremony: full (AR-1 n/a, AR-2 n/a, AR-3 n/a, AR-4 n/a) · prospective`
  — the gates are `n/a` on a transport commit, not skipped. **Ours is
  `twin-doc: none`**; the evaluators being renamed carry no twin.

Size:
`[measured: git ls-files src/lib/study-lenses/languages/js/evaluators/run src/lib/study-lenses/languages/js/evaluators/intercept | wc -l, 2026-09-19]`
→ **44 tracked files**.

`[measured: grep -rn "evaluators/run\|evaluators/intercept" --include=*.ts --include=*.tsx --include=*.mjs --include=*.json, excluding those two directories and the deprecated tree, 2026-09-19]`
→ **zero inbound code references.** Every hit is prose in `.planning-handoffs/`
or a root doc. The region has no barrel and nothing outside it imports either
evaluator yet, so the rename is `git mv` plus intra-directory relative imports,
the two `vite.sandbox.config.ts` files, the two `sandbox.html` pages, and
`evaluators/tests/type-contracts.test.ts`.

> ⚠ **This collides with Track A's wave 1, which names those exact directories**
> — `TRACK-A-LAUNCH.md` § Waves: _"evaluators/run + evaluators/intercept — spec
> widening, applicability, + the engine-defaults-to-module change."_ A rename
> and a contract change must not run concurrently on 44 files. **Land the rename
> before Track A's wave 1 reaches them, or after it lands — never alongside.**
> Confirm the window with the human, and follow the `6a981589` precedent: its
> own commit, its own body, nothing else in the pathspec.

**Open sub-question for the same commit:** four `evaluators/lib/` members are
JavaScript's alone — `iteration-guard/` (splices into JS loop bodies),
`guarded-worker-base/`, `step-instrumentation/` (a Babel transform), and
`environment-refusal/` (probes `Worker` and `SharedArrayBuffer`).
`execution-handle/` is genuinely language-blind and stays. Do those four take a
`js-` prefix too? The human ruled the **evaluators**; the lib members are a
separate ask. Put it to them rather than inferring it.

### Why not `lib/scheming/evaluating/`

The shelf names that home for a future evaluator, and then names the catch
[read: `lib/scheming/README.md` § Stages with no member yet]:

> **`evaluate` is simply unbuilt.** It is on the stage list, it speaks only
> Scheme, and when the package needs one it lands **here**, beside `reading/`.
> **The consequence, named where the claim is made:** an evaluator that runs
> learner code needs a time budget, a sandbox and a streaming surface, and those
> live in `lib/engine/` and the evaluators region. The rule admits such a member
> but says nothing about the dependency it will need, so whoever builds it
> either duplicates that machinery or reopens this. **A real open question, not
> a settled placement.**

An earlier draft of this design argued the no-worker ruling _closes_ that
question. **It does not, and the argument is withdrawn.** Three things break it:

1. **The macrotask yield is itself a dependency.** Yielding periodically in
   batch mode requires the machine to know the handle's `ExecutionMode` — the
   streaming-surface dependency walking back in through the side door. And a
   _synchronous_ generator cannot await a macrotask, so the machine must be
   async, which contradicts "it is a plain generator; the wrapper adapts it."
2. **"No worker" is a package-level product decision.** The shelf's bar is
   _"every member is lifecycle-blind, level-blind and lens-blind… Knowing a
   language is not knowing the package's domain."_ Settling a shelf placement by
   appeal to a package ruling imports the package's domain into the bar that
   exists to keep it out.
3. **The level-aware half is barred outright** by that same rule: _"Something
   needing the package's lifecycle payload, **a language level**, or a lens is
   not admissible here."_

**So: build it all in `evaluators/`, and let the hoist be a discovery.** The
sub-tier's own standing rule is _"A module earns a place here by being
discovered, never by being anticipated."_ The trigger is measurable: M1 imports
no `ExecutionMode`, no engine default, is a synchronous generator, and has two
consumers. § 13 carries a request to that directory's owning session to add a
**pointer**, not an answer.

### On level-blindness

The region's ruling, quoted in full so the clause that cuts against us is
visible [read: `evaluators/README.md` § Rules every evaluator obeys]:

> **Level-blind.** The kind, the shared signature, and the engine are designed
> against all of JavaScript; a language level is a per-tracer scoping concern,
> settled later, **and a design argument resting on what a level admits is out
> of order at this layer** (human ruling 2026-08-12).

**The reading this track takes:** the **kind** is level-blind, and no argument
about the _kind's shape_ may rest on what a level admits — which is why this
track proposes **zero** changes to `evaluators/types.ts` on level grounds. A
per-evaluator scoping concern _"settled later"_ is precisely what eight
level-scoped evaluators are. **Put this reading to AR-1 at the first Phase 0
rather than assuming it.**

---

## 9. What you build, and what is already there

An earlier draft got this badly wrong in the optimistic direction. Corrected and
verified:

| Thing                                                                                                                                             | Status                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[Symbol.asyncIterator]`, `result`, `cancel`, `then`                                                                                              | **Given** by `createExecution`                                                                                                                                                                                                                                                                                    |
| Inert creation · the closed three-touch ignition · one-shot streaming · the batch drainer · source-defect routing · idempotent out-of-band cancel | **Given**                                                                                                                                                                                                                                                                                                         |
| `next` / `return` / `throw` / `fail`                                                                                                              | **Yours.** `InterceptSurface` is intercept's own type, passed to the factory via `buildExtras` (`intercept/create-intercept-handle.ts`). Mirror it as an **explicit type alias** — never the TypeScript lib's `AsyncGenerator` token, which the region pins against                                               |
| `start`, `stop`, `result`, `inertCancelResult`, `sourceDefectResult`, **`events`**                                                                | **Yours** — the five `SourceBase` members PLUS `events: AsyncIterator<TEvent>`, which `StreamingSource` adds. **Six, not five** — a streaming evaluator owes the event seam too, and the library never asks for a second iterator, so one-shot-ness is by construction (`execution-handle/types.ts`)              |
| `SchemeResult`: `outcome`, `ok`, `events`, the echoes, `eventsByDatum`                                                                            | **Yours.** Vocabulary is settled: `EvaluationOutcome`'s six values, each evaluator's union a **subset**; `ok` truth table stated per evaluator                                                                                                                                                                    |
| The value domain and the heap codec                                                                                                               | **Yours.** The JS **types** are precedent (`CompoundDescriptor`, `HeapObject`, `DescribedValue`) but the **codec is not written**: `step-instrumentation/runtime/describe.ts`, `represent-value.ts`, `undescribe.ts` and `read-cap-trip.ts` all `throw new Error('not implemented — Phase 1 un-skips the suite')` |
| The `seconds` **default**                                                                                                                         | **The engine's, by ruling.** `lib/engine/default-seconds.ts`: _"consumers that echo a resolved budget import it from here rather than declaring a second copy (human ruling 2026-08-25)"_, and `create-intercept-handle.ts` does exactly that. So `lib/engine/` is not skipped entirely — one import survives     |

**Genuinely skipped:** the worker machinery · `guarded-worker-base/` ·
`environment-refusal/` (it probes `Worker` **and `SharedArrayBuffer`**, and we
need neither) · `iteration-guard/` (it splices `__$il(n, loc)` counters into JS
**loop bodies**; _"Scheme has no loop bodies. The guard moves to **application**
— one counter in an owned evaluator, strictly better than source splicing"_
[`RESUME.md` § 8]).

---

## 10. The event model

### 10.1 The stamp

Every event carries this, and every leg is **required** — the ratified
no-empty-required-fields discipline.

```ts
type SchemeEventBase = {
	readonly step: number; // 1-based, contiguous; minted AFTER the gates
	readonly semantics: EventLayer; // fixed per variant, never chosen at runtime
	readonly category: string; // the event family
	readonly event: string; // the moment within the family
	readonly datumPath: DatumPath | null; // '$.0.1.0' — see below; NOT all car/cdr
	readonly span: SourceSpan | null; // from read()'s byPath; null WITH datumPath
	readonly depth: number; // continuations pending — §1.2.1
	readonly frameId: number | null; // the environment frame in force
	readonly tail: boolean; // is this evaluation in tail position
};
```

Design notes that are decisions, not description:

- **`category` + `event` are both present.** `semantics` alone cannot tell a
  `lookup-step` from a `tail-call`. The JS precedent carries all three:
  `BindingEvent` is `category: 'variable'` ×
  `event: 'declare' | 'initialize' | 'available' | 'read' | 'update'`.
- **No `source: string`.** JS events carry the source slice because they cross a
  **worker boundary** by structured clone and must be self-contained. The
  no-worker ruling ends that boundary; keeping the field would mean megabytes of
  duplicated substrings on the main thread for a `(fib 25)` trace, all derivable
  from `span` plus the handle's `code` echo.
- **`datumPath` is nullable, and `span` is null with it.** Once L5 evaluates
  `(eval (list '+ 1 2))`, or anything consed at runtime, there is no source
  path. This is intercept's `nodePath: NodePath | null` precedent, with its
  null-key policy: loc-null events are excluded from `eventsByDatum`, honest
  absence over a sentinel bucket.
- **`depth` and `tail` ride every event** because §1.2.1's
  linear-recursive-vs-iterative distinction is chapter 1's payoff and is
  invisible without them. The campaign already named the shape: _"the process
  shape (does the pending-operation stack grow?) is §1.2.1's distinction,
  **derivable statically** (tail position) **and observable dynamically**
  (context depth). Both on one program is predict-then-verify applied to the
  book's own thesis."_
- ⚠ **The first path segment is a SEQUENCE INDEX, not a car.** Verbatim [read:
  `reading/types.ts`]: _"the segment right after `$` is always a sequence index,
  and every segment after that is always a pair slot."_ So in `$.0.1.0` the
  leading `0` selects the first top-level form and only the rest are car/cdr. An
  implementer reading "car = 0, cdr = 1" alone will get this wrong.
- **The path grammar is `reading/`'s `DatumPath`.** Three grammars exist in this
  package — `DatumPath` (bare string), `SexpPath` (bare string), `ConsPath`
  (**branded**). They must never be mixed: _"⚠ THE BRAND IS NOT BEING DEFEATED
  HERE… It is crossing them that is forbidden, not choosing one"_
  [`lenses/lib/scheme/cons-as-sexp.ts`]. We choose `DatumPath` and say so once,
  at the region root.

Two traps a first implementation will hit:

- ⚠ **`SpansByPath` returns `SourceSpan | undefined`, on a null-prototype
  object** [`reading/types.ts`; the null-prototype is a human ruling
  2026-09-17]. Do **not** write `byPath[p] ?? null` — that erases the difference
  between "this datum has no span" and "this path is stale", which is the
  loud-miss property the ruling was bought to get.
- ⚠ **One `datumPath` fires many times.** The reader's guarantee — _"A path
  names exactly one datum, AND ONE DATUM HAS EXACTLY ONE PATH"_ — is **static**.
  In a trace, a recursive body emits the same path at every depth, so
  `eventsByDatum` is many-to-one and any lens keyed on path needs `step` +
  `depth` + `frameId` to disambiguate.

### 10.2 The layers, and what each holds

| Layer       | Categories                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------- |
| `lifecycle` | the anchors: `source` → `read` → `evaluate`                                                 |
| `eval`      | `combination` (operand order) · `special-form` · `datum` · `substitute` (M2) · `force` (L4) |
| `apply`     | `application` · `tail-call` · `primitive`                                                   |
| `resolve`   | **the value carrier** — one category, one event                                             |
| `frame`     | `create` (carries `parentFrameId`) · `bind` · `lookup-step`                                 |
| `store`     | `alloc` (L2) · `mutate` (L3) — allocation is not mutation; both live here                   |
| `emit`      | `dev` · `user` · `pending-interaction`                                                      |
| `error`     | the error channel, including the out-of-level moment                                        |

**There is no `environment` layer, and no state-snapshot event of any kind.**
JEJ's parsimony rule, quoted correctly [read: `jej/notional-machine.md` § The
memory picture is derivable, not an event]:

> The full picture of scopes and bindings at any point **in `evaluation`** is
> not a separate event type — **there is no `category: 'environment'` event**.
> It is **derivable** from the initial snapshot… the running memory picture is
> not a separate thing that _happens_ — it is the substrate the other events
> happen in.

So the `frame` layer holds **deltas only**. And `frameId` alone cannot draw a
chain — the `frame/create` delta must carry **`parentFrameId`**, or the
environment chain is not derivable and the parsimony rule buys us nothing.

### 10.3 The eval → resolve split

Adopt it wholesale [read: `trace/semantics/tracing/types.ts` header]:

> Every expression-producing event is paired with a ResolveEvent that carries
> the resulting value. The ResolveEvent IS the result — expression events carry
> context (operator, operands, name, etc.), not the value.

It transfers to Scheme **better** than to JS, because it _is_ §4.1: `eval` takes
an expression and an environment and returns a value. The `eval` event is the
call; the `resolve` event is the return. `resolve` also carries **`valueId` /
`sourceValueIds`**, the provenance chain the quarry specified — _"the full
data-flow graph is reconstructable from the resolve stream alone"_ — which is
what lets a box-and-pointer lens say "that is the same pair."

⚠ **AR-1 should still challenge this** as a possible JS idiom being forced onto
Scheme. The argument above is the defence; it is not a foregone conclusion.

### 10.4 The fine grain

The moments each level buys. Because we **own** the interpreter, an emission
point costs a line — where the Aran tracer needs a pointcut plus a
tag-propagation pre-walk — so the moments the quarry typed-but-never-built
become cheap.

| Event                                  | From     | The teaching moment                                                                                                                                                                                                                                           |
| -------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eval/combination` with operand index  | L0a      | which operand is evaluated now — **and that the order is unspecified**. SICP says so at §1.1.3 and again at §3.4. JS has no equivalent moment                                                                                                                 |
| `eval/substitute`                      | L0b, L1n | one rewrite step — the whole-expression picture, which is literally what §1.1.5 draws                                                                                                                                                                         |
| `eval/special-form`                    | L1       | this list head was recognized as syntax, not a call — the code-vs-data question the reader **deliberately refuses** to answer (_"whether a list is code or data is a SEMANTIC one, answered at evaluation time by an evaluator's own special-form dispatch"_) |
| `frame/lookup-step`                    | L1       | one frame checked, `hit: boolean`, **as its own event**. The quarry only ever typed this as an optional array field (`ScopeChainStep`, marked PROVISIONAL) and never built it                                                                                 |
| `apply/tail-call`                      | L1       | the continuation is **replaced, not pushed** — the moment an iterative process is iterative                                                                                                                                                                   |
| `apply/primitive` + its `coercion` leg | L0a      | exact→inexact contagion. **This is Scheme's coercion.** ⚠ Gated on **B7**                                                                                                                                                                                     |
| `store/alloc`                          | L2       | a cons cell is allocated — box-and-pointer                                                                                                                                                                                                                    |
| `store/mutate`                         | L3       | a cons cell is written — §3.3's identity lesson, and the moment the substitution model dies                                                                                                                                                                   |
| `eval/force`                           | L4       | a promise is forced, **and whether it was memoized**                                                                                                                                                                                                          |
| `error/<out-of-level>`                 | all      | a form this level does not admit, carrying the offending `datumPath` and naming the level that does admit it                                                                                                                                                  |

> **On "finer than Aran" — the honest version.** An earlier draft claimed Aran
> loses `x++`'s identity. **It does not.** `tracing/DOCS.md` says the `prefix`
> gate _"ride[s] the pre-walk propagation pattern already used for
> `bindingKind`… **Implementation detail, not a redesign**"_, and `eventsByNode`
> _"groups all of them under the node the learner wrote."_ Do not repeat that
> claim. The real advantage is narrower: emission cost, and the never-built fine
> band becoming affordable.

### 10.5 The out-of-level moment — and R4

**`(set! x 1)` at L1 should say "assignment arrives at level 3 — the
substitution model cannot describe it", not "unbound variable `set!`".** That
message is the pedagogical payload of per-level evaluators; it is the single
best thing in this design.

But **three senses of "refusal" collide** and the word must not be reused:

- `lib/scheming/` fuses two: _"**failure** — one typed refusal: what is wrong,
  and where."_
- `evaluators/` uses it for `EvaluatorRefusal` — `main` returns
  `{ refused: true, reason }` **instead of a handle**, so there are no events
  and no teaching moment at all.
- This would be a third.

**Proposal (R4, § 12):** a **mid-stream `error` event at `phase: 'creation'`**,
spelled with a word that is not "refuse" — because a refusal carries no events,
and the message _is_ the product. Candidate spellings: `error/beyond-level`,
`error/not-yet`, `error/out-of-level`.

### 10.6 Values

The reader's `Atom` carries **no value** — _"A consumer that wants JS values
builds them from `k` and `l` itself"_ — and its `Pair` is frozen at construction
(`build.ts` calls `Object.freeze([...] as Pair)`) and **source-only**. So the
runtime domain is ours:

```ts
type SchemeValue =
	| { type: 'exact-integer'; value: string } // bigint as a decimal string — JSON-safe
	| { type: 'exact-rational'; numerator: string; denominator: string } // ⚠ B7
	| {
			type: 'inexact-real';
			value: number;
			isNaN?: true;
			isInfinity?: true;
			isNegative?: true;
	  }
	| { type: 'boolean'; value: boolean }
	| { type: 'string'; value: string }
	| { type: 'symbol'; name: string }
	| { type: 'character'; codepoint: number } // ⚠ B7
	| { type: 'empty-list' }
	| { type: 'pair'; id: number } // IDENTITY into the heap
	| {
			type: 'procedure';
			kind: 'primitive' | 'compound';
			name: string | null;
			arity: string;
			id: number;
	  }
	| { type: 'promise'; id: number; forced: boolean } // L4
	| { type: 'unspecified' };
```

**Pairs, procedures and promises carry an id, not a structure.** `set-cdr!`
makes cyclic structure reachable and closures capture environments, so inlining
would not terminate. The precedent shape is
`CompoundDescriptor { category: 'compound', at: number }` into a `HeapObject[]`
side table, with identity _"preserved WITHIN one described value… severed across
values."_ **The types are precedent; the codec is unwritten** (§ 9).

⚠ **CORRECTED by AR-1.** An earlier draft claimed a negative grep — _"the number
model has never been recorded"_ — and the grep was wrong.
`[measured: grep -rni "numeric tower|exact-rational" --include=*.md --include=*.ts . | grep -v node_modules, 2026-09-20]`
→ `reading/README.md:554`, present at baseline `b3075103` too. The hit is in our
own input contract: _"Exactness, magnitude, and the rest of the numeric tower
are **a consumer's**, built from those two facts"_ and
_"`{ k: 'integer', l: '42' }` is where the reader stops."_ **So the reader has
already ruled the tower ours.** R5(a) is not unrecorded — half of it is, against
the reader growing it — which also removes the ground for § 13 ask #1's _"or
does the reader grow kinds?"_. Re-pose R5(a) as: **which tower do we build?** ⚠
Note the class: a negative grep is the most dangerous sourced claim there is,
because it cannot be spot-checked by reading, only by re-running.

### 10.7 The NM-driven config tree — every event gated, per evaluator

**This is critical for lens consumers and it is not a nice-to-have** (human
ruling, this track's opening gate). Every evaluator ships a configuration tree
that turns each event kind on and off, the way the Aran tracers do.

#### The governing rule: NM-driven means structurally checkable

> **Every option node names a moment the level's `notional-machine.md` names,
> and every moment that document names has an option node. The option tree is
> the NM document's table of contents, expressed as data.**

That is not a slogan — it is a **conformance test** each evaluator's suite runs:
walk the resolved option tree, walk the NM document's moment headings, assert
the two sets are equal. It is the JEJ one-authored-table pattern taken all the
way, and JEJ states the pattern plainly: _"The set is exactly the notional
machine's § Realm — and the source the allowlist's admitted globals derive
from."_ One authored account, several consumers.

Two consequences worth stating, because they are the point:

- **A level's option tree is narrower than its neighbour's.** L0a has no
  `frame`, no `apply.tailCall`, no `store` — those moments do not exist in its
  machine, so they do not exist in its config. The tree _is_ the level.
- **A lens configures by naming a mechanism, not by filtering a stream.** A
  box-and-pointer lens asks for `store` + `data.heap` and nothing else. A
  substitution lens asks for `eval.substitute`. An environment-diagram lens asks
  for `frame`. None of them post-filters.

#### The shape

Mirroring the quarry's `TraceOptions` and the ratified `options-schema.ts`, with
the Scheme notional machine's own joints:

```ts
type SchemeTraceOptions = {
	// the value layer — what flowed
	resolve?:
		| boolean
		| {
				dependent?: boolean; // does a resolve ride every eval, or stand alone? (co-gating)
				provenance?: boolean; // valueId / sourceValueIds — the data-flow graph
				kinds?:
					| boolean
					| {
							selfEvaluating?: boolean;
							variable?: boolean;
							quote?: boolean;
							combination?: boolean;
							specialForm?: boolean;
							application?: boolean;
							primitive?: boolean;
							lambda?: boolean;
					  };
		  };

	// the eval half of §4.1's loop
	eval?:
		| boolean
		| {
				combination?:
					| boolean
					| { enter?: boolean; operator?: boolean; operand?: boolean };
				specialForm?:
					| boolean
					| {
							if?: boolean;
							cond?: boolean;
							define?: boolean;
							lambda?: boolean;
							let?: boolean;
							quote?: boolean;
							begin?: boolean;
							and?: boolean;
							or?: boolean;
							set?: boolean;
							consStream?: boolean;
							delay?: boolean; // L3 / L4 only
							filter?: NameFilter;
					  };
				datum?:
					| boolean
					| {
							number?: boolean;
							boolean?: boolean;
							string?: boolean;
							symbol?: boolean;
							character?: boolean;
							emptyList?: boolean;
					  };
				substitute?: boolean; // M2 only — L0b, L1n
				force?: boolean | { hit?: boolean; miss?: boolean }; // L4: was it memoized?
		  };

	// the apply half
	apply?:
		| boolean
		| {
				application?:
					| boolean
					| { enter?: boolean; exit?: boolean; filter?: NameFilter };
				tailCall?: boolean; // L1+ — the iterative-process moment
				primitive?: boolean | { filter?: NameFilter };
				numericTower?: boolean; // the coercion leg — ⚠ B7
		  };

	// the environment — deltas only, never a snapshot (§ 10.2)
	frame?:
		| boolean
		| {
				create?: boolean; // carries parentFrameId
				bind?: boolean | { filter?: NameFilter };
				lookup?: boolean | { steps?: boolean; filter?: NameFilter }; // steps = the per-frame walk
		  };

	// the heap
	store?: boolean | { alloc?: boolean; mutate?: boolean }; // L2 / L3

	// the channels (§ 11)
	emit?:
		| boolean
		| {
				dev?:
					| boolean
					| { display?: boolean; newline?: boolean; write?: boolean };
				user?:
					| boolean
					| { prompt?: boolean; alert?: boolean; confirm?: boolean };
				pending?: boolean; // the unanswered-ask event
		  };

	// §1.2.1's two legs, gateable because a chapter-1 lens wants them and a
	// chapter-2 lens does not (see R3 — at L0 they may not exist at all)
	process?: boolean | { depth?: boolean; tail?: boolean };

	errors?: boolean;

	// runtime residual
	range?: SourceRange; // a source window; events outside it drop
	data?: {
		value?: boolean; // do events carry SchemeValue at all
		heap?: boolean; // the heap side table — ties to R5
		dt?: boolean; // ms since the machine's clock zero
	};
};
```

#### The laws it inherits

Every one of these is ratified in `options-schema.ts` / `resolve-options.ts` and
is copied, not re-litigated:

1. **Every gate `default: true`.** An empty options object is first-class and
   means "everything this level has." A consumer opts _out_.
2. **`additionalProperties: false` at every level.** An unknown key **refuses**,
   loudly — it is never silently dropped. This is what catches a lens naming a
   moment the level does not have.
3. **Boolean shorthand expands at the seam.** `{ frame: false }` becomes the
   full `frame` object with every leaf `false`;
   `{ eval: { specialForm: false } }` turns off all of them. No shorthand
   survives into the resolved form.
4. **Filters are `include` XOR `exclude` name lists**, deduplicated, normalized
   to `{ mode: 'include' | 'exclude' | 'none', names }`. An empty list does not
   count as provided. The XOR is enforced at the seam with a named error, not by
   the schema.
5. **The resolved form is frozen and is the only shape downstream code accepts**
   — nothing re-validates, and that is compile-checked.
6. **Cross-field refusals are named, with authored wording** — the JS seam
   refuses four combinations by hand (a double-sided filter, a sub-event without
   its co-gated begin, a value-less resolve, a dependent resolve with no
   expressions to ride). Ours will grow its own; the pattern is a refusal with a
   sentence, not a boolean.

#### Two-tier gating — construct-time and runtime

The JS tracers gate twice, and the reason transfers: _"Gate worker-side BEFORE
emit, twice: weave-time (disabled gate ⇒ no advice call woven ⇒ zero runtime
cost) and runtime (range / filters / caps drop before transport). **Never
emit-then-filter.**"_

We have no weave, so the first tier becomes **construct-time**: a gated-off
event kind means the machine **never builds the event object at all** — the
builder is not called, the value is not represented, the heap is not walked. The
second tier is the runtime residual: `range` and the name filters, checked
before the event is handed to the stream.

On-thread the cost being avoided is allocation and value-representation rather
than `postMessage`, but the rule is unchanged and it is load-bearing: a
`(fib 25)` trace with `data.heap` on and everything else off should pay for the
heap and nothing else.

#### Per-level defaults

Each evaluator ships a **resolved-options default that is its level's full event
vocabulary** — everything its machine can observe, on. The same level table that
produces that default also produces the out-of-level wording (§ 10.5) and the
level's global-environment table (§ 11). **One authored table, four consumers**:
the initial environment, the admitted-forms gate, the option-tree default, and
the NM document's conformance check.

### 10.8 The budget and the guard

- **`seconds` works better on-thread than in a worker.** The machine checks the
  clock between steps, so a runaway `(define (loop) (loop))` still steps and is
  still caught. The **default number** comes from
  `lib/engine/default-seconds.ts`, by ruling.
- **The guard counts steps at application, not depth.** _"A depth guard catches
  runaway recursion but **not** runaway iteration — a Scheme tail loop runs
  forever without growing memory. The single max must count **steps or time**"_
  [`RESUME.md` § 8]. Sub-question carried open (R6): a global step count
  (simple, honest) vs per-procedure attribution (matches JS's reset semantics,
  not free).
- ⚠ **The batch drain starves the event loop.** `createExecution`'s
  `drainUntilSettleOrExhaustion` is
  `for (;;) await Promise.race([settle, events.next()])` — microtask-only, so
  the browser cannot paint. **M1 must yield a macrotask periodically in batch
  mode.** A Phase 0 constraint, not a later bug.

---

## 11. I/O — the dev and user channels

> ⚠ **SUPERSEDED by § 19.3–19.4** — I/O is no longer a separate mechanism;
> `display` and `prompt` are provisions like any other.

Two channels, named as the package already names them [`jej/notional-machine.md`
§ I/O Channels: "Developer Console" / "User Interface"; the quarry's `io.dev.*`
/ `io.user.output` / `io.user.input` gates].

| Channel  | Verbs                         | Pauses evaluation?                           | Determinism                                                                                                                    |
| -------- | ----------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **dev**  | `display`, `newline`, `write` | **No** — an append-only stream               | deterministic                                                                                                                  |
| **user** | `prompt`, `alert`, `confirm`  | **Yes** — evaluation suspends until answered | `prompt`/`confirm` set `nonDeterminism.userInput`; **`alert` is effectful but deterministic from the program's point of view** |

**They are bindings in the global environment** — the Scheme analogue of JEJ's
realm model. Each level therefore ships a **global-environment table** (name ·
arity · channel · effect), exactly as JEJ ships `REALM_BINDINGS`, and that one
table feeds three consumers: the evaluator's initial environment, the level's
admitted-globals list, and a global-environment lens.

```ts
type SchemeIo = {
	readonly user?: {
		readonly prompt?: (
			message: string,
			defaultValue?: string,
		) => string | null | Promise<string | null>;
		readonly alert?: (message: string) => void | Promise<void>;
		readonly confirm?: (message: string) => boolean | Promise<boolean>;
	};
	readonly dev?: {
		readonly display?: (value: SchemeValue) => void | Promise<void>;
		readonly newline?: () => void | Promise<void>;
		readonly write?: (value: SchemeValue) => void | Promise<void>;
	};
};
// rides each evaluator's spec widening — optional-only, so bare-roster assignability holds
```

**Unmocked posture: intercept's, mirrored.** A pending interaction while
stepping — `respond` rides the event, answering twice is inert, answering after
teardown is a no-op — and a structural cancel under a batch drain.
`PendingInteraction<TRequest, TAnswer>` is already generic at the kind root, so
Scheme binds its own shapes rather than inheriting an `unknown`-parameter
ceiling.

**The on-thread simplification is large and worth naming explicitly.** In a
worker a synchronous `prompt` needs `SharedArrayBuffer` + `Atomics.wait` plus
COOP/COEP headers. On the main thread with M1, the machine state is a **value**:
suspending for I/O is just not calling `step()` again until the answer arrives.
**This is the second independent argument for the explicit-control core.**

**Determinism carries JEJ's vocabulary**, which the campaign already measured as
_"spec-without-code"_ in study-lenses — specified in `jej/notional-machine.md`,
implemented nowhere under `src/lib/study-lenses/`. So we implement it rather
than invent it: `nonDeterminism` flags plus a derived `isDeterministic`. And the
property that makes interactive exercises gradeable is already recorded:
`options.io` mocks pin an answer, and pinning _"doesn't change the static
`isDeterministic` flag"_, so exercises stay reproducible.

---

## 12. Open rulings

Two are answered; five are owed. **Put each to the human at the Phase 0 that
needs it, not in a batch — and record the answer in the commit body of the
commit it governs, not here.**

| #       | Question                                                                                                                                                                                                                            | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R1**  | What are "the two ways of evaluating basic arithmetic from chapter 1"?                                                                                                                                                              | **RE-ANSWERED 2026-09-20, after AR-1 blocker 5.** The first answer was "both, as two evaluators" — unsound: at L0 primitives are strict, so leftmost-outermost has no outer redex and is **forced into** innermost. The two produce the identical sequence, not two sequences that agree, and §1.1.5 is about PROCEDURE application — SICP draws no outside-in picture of pure arithmetic because there isn't one. **The ruling: the strategy is a field on the evaluator's spec widening, not a second evaluator.** `strategy?: 'innermost' \| 'outermost'`, optional so bare-roster assignability holds. It rides the SPEC, not `SchemeTraceOptions` — the options tree gates observation, the spec poses the run. The same field collapses L1's pair too, so the learner meets one machine under two strategies and sees them **agree at L0 and diverge at L1**. Six levels, six evaluators                                                                                                                                                                                                                                          |
| **R2**  | One evaluator per level, or one per machine with `level` as an option?                                                                                                                                                              | **ANSWERED: one per level — but re-confirm against the real count.** AR-1 measured my price as ~33% low: the Phase-0 unit is the MODULE, and § 15 now names **thirteen** before wave 8, not eight. **Seven of the thirteen are shared lib modules any factoring needs**, so one-per-level's isolated price is **6 rather than 2** — four extra Phase 0s, each buying a notional-machine document for a level that has one. R1's collapse already removed two of the eight. The argument that settled it stands: each level _is_ a notional machine, and eight NM documents were eight chapters of teaching material                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **R3**  | **`depth`, `frameId` and `tail` have no meaning at L0.** L0's machine is a tree of combinations — no procedures, no environments, no tail position. Required fields with no meaning violate the no-empty-required-fields discipline | **DISSOLVES IF R10 IS TAKEN** — it was the symptom, not the disease: a level mounted on a machine whose defining state its notional machine does not contain. On M2 `frameId` does not exist below L3, and `depth` becomes the size of the pending expression, which is a _better_ reading than a continuation-stack height. **If R10 is declined, R3 stays owed** with its three bad options: a narrower base type for L0 · redefine `depth` as combination nesting · make the three optional and lose the discipline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **R4**  | What is the out-of-level moment called, and what shape is it?                                                                                                                                                                       | **OWED**, at L1's Phase 0. § 10.5 carries the proposal and the three-way word collision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **R5**  | The number model — and heap cardinality                                                                                                                                                                                             | **OWED**, at `scheme-values/`'s Phase 0. Two parts: (a) Scheme-faithful numbers (bigint/rational/inexact) has **never been recorded in a commit body**, so it needs a first ruling; (b) **CLOSED by AR-2: one heap per run, `store/alloc` and `store/mutate` are its deltas.** Three things forced it. § 10.2's own parsimony rule already says the `frame` layer holds deltas only and a lens folds them — a cons cell is the same category of thing as a binding, so a per-event snapshot would give one machine two opposite answers to one question. The cited JS precedent is an **anti**-precedent for the purpose: _"identity ACROSS snapshots is deliberately severed"_, while § 10.6 wants ids precisely so a lens can say "that is the same pair". And clone-and-freeze plus one-shot events makes a per-event heap a deep-frozen clone of the live heap per event — quadratic in time and memory, on the main thread, which is the exact `(fib 25)` case § 10.7's gating rule exists to prevent. **Record the departure**: identity is preserved ACROSS this run's events, in deliberate, cited contrast to the JS precedent |
| **R6**  | The guard's attribution: global step count vs per-procedure                                                                                                                                                                         | **OWED**, at `scheme-control/`'s Phase 0. Carried open from the campaign record                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **R7**  | The user verbs' names, and where each channel first appears                                                                                                                                                                         | **OWED**, at L1's Phase 0. SICP uses `display` and `newline` and has **no interactive input at all**, so `prompt`/`alert`/`confirm` are **additions to the language** and should be named as such rather than smuggled in. Options: keep the JS names (learner transfer; honest about the borrowing) · Scheme-ify them (`read-line`, `message`, `ask`) · both, one aliasing the other. And: this brief puts **dev at L1** (SICP uses `display` from §1.1) and **user at L3**, because `prompt` is not substitutable and so collides head-on with the substitution model — the recorded collision, with its three recorded postures: _"no I/O at level 1 · I/O with the boundary taught · **I/O at the edges only** (functional core, imperative shell; recommended default)"_                                                                                                                                                                                                                                                                                                                                                           |
| **R8**  | Do the four JavaScript-only `evaluators/lib/` members take a `js-` prefix alongside the two evaluators?                                                                                                                             | **OWED**, at wave 0b. `iteration-guard/`, `guarded-worker-base/`, `step-instrumentation/`, `environment-refusal/` are JS's alone; `execution-handle/` is genuinely language-blind and stays either way. The human ruled the evaluators; this is a separate ask (§ 8.1)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **R9**  | Does the NM-conformance check (§ 10.7) gate a commit, or only report?                                                                                                                                                               | **OWED**, at the first level with both an option tree and an NM document. Asserting set-equality between an option tree and a document's headings is cheap to write and brittle to maintain; report-only is honest, gating is what actually keeps them aligned                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **R10** | **The machine re-cut (§ 7.2): does M2 serve L0a, L0b, L1, L1n and L2, leaving M1 to L3–L5?**                                                                                                                                        | **OWED, and it is the largest open question on the track.** AR-2 found L0a on the wrong machine; following its test through § 6's own notional-machine column moves four more levels, because SICP teaches the substitution model until §3.2. It dissolves R3, gives `depth` a better meaning at L1 (the size of the pending expression — §1.2.1's own picture, rather than a continuation-stack proxy), and makes the first vertical slice cheaper. **Cost: waves 2 and 4 swap and M1's first customer becomes L3.** § 7.2 carries the argument and the table                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

**Also re-confirm before building on them** — the campaign record warns that
these are _"the human's choices as stated in an exploratory conversation…
Re-confirm each with the human before building on it"_: SICP Scheme as the
target with **chapters 4 and 5 retained** · I/O via `prompt`/`alert`/`confirm`
in the browser · one repetitions guard covering recursion and iteration
together.

---

## 13. Asks we owe other sessions

**To `lib/scheming/`'s owning session** (do not edit that directory; send
these):

1. **B7 — rationals and characters.** `AtomKind` is
   `'symbol' | 'integer' | 'decimal' | 'string' | 'boolean'`, so `1/3` lexes as
   a **symbol** and `#\a` has no kind at all. An evaluator needs both, and
   §2.5's numeric tower needs exactness prefixes too. Does the reader grow
   kinds, or does each evaluator ship a second numeric scanner over `Atom.l`?
   **Blocks L2 and every `numeric-tower` event.**
2. **B8 — the `(a . b c)` divergence.** `build.ts`'s `foldFrame` _"takes
   `elements.at(-1)` as the tail unconditionally and would read the same source
   as `(a b . c)` — migrating the dot silently"_, and the region's own note says
   the `exceptions` cluster _"must either match this refusal or record why the
   region carries two answers for one source."_ If it lands as silent migration,
   an L2 evaluator evaluates a structure the learner did not write.
3. **A pointer, not an answer.** In `lib/scheming/README.md` § Stages with no
   member yet, beside the recorded open question: Track B's evaluators are being
   built at `evaluators/`, and if the machine proves package-blind it hoists
   here. The hoist trigger, stated so it is measurable: M1 imports no
   `ExecutionMode`, no engine default, is a synchronous generator, and has two
   consumers.

**To Track A** (wave 0 cannot start without these): **B2**, **B3** and **B4** —
how a Scheme spec is posed when `facts` and `execution` are both required and
both JS-shaped, and what `applicability` discriminates on.

---

## 14. Data flow

```mermaid
flowchart TB
  SRC["source: string"] --> READ["lib/scheming/reading/ read()"]
  READ -->|"ReadFailureReport"| CERR["error event · phase: 'creation'"]
  READ -->|"ReadSuccess: datums + byPath"| GATE

  subgraph EVAL ["evaluators/sicp-&lt;name&gt;/ — one per level"]
    TABLE["the level table (data):\nforms · globals · event vocabulary"]
    TABLE --> GATE["level gate"]
    TABLE --> OPTS["the NM-driven option tree\n(resolved default = this level's\nfull event vocabulary)"]
    GATE -->|"form not admitted"| OOL["error event · phase 'creation'\n+ datumPath + the level that admits it"]
    GATE -->|"admitted"| DRIVE
    OPTS --> DRIVE["driver: budget · step guard ·\nmacrotask yield"]
    IO["SchemeIo mocks (dev / user)"] --> DRIVE
  end

  subgraph SHARED ["evaluators/lib/ — shared machinery"]
    DRIVE --> M1["scheme-control (M1)\n(expr, env, continuation-stack)\nflat loop · proper tail calls"]
    DRIVE --> M2["scheme-rewriting (M2)\nleftmost-outermost redex"]
    HEAP["scheme-values:\nheap by id — pairs, closures, promises"] <--> M1
    M1 --> BUILD["pure event builders"]
    M2 --> BUILD
  end

  M1 -->|"user verb: suspend"| PEND["pending-interaction event\ncarries respond()"]
  PEND -->|"answer"| M1

  BUILD -->|"stamp: step · semantics · category · event ·\ndatumPath · span · depth · frameId · tail"| STREAM["SchemeEvent"]
  STREAM --> SRCADAPT["StreamingSource: start · stop · result ·\ninertCancelResult · sourceDefectResult"]
  SRCADAPT --> CE["createExecution\n→ asyncIterator · result · cancel · then"]
  BX["buildExtras: next · return · throw · fail\n+ echoes: code · options · read"] --> CE
  CE --> HANDLE["the handle"]

  HANDLE -.->|"for await"| LENS["a Scheme lens"]
  HANDLE -.->|"await"| RESULT["SchemeResult: outcome · ok ·\nevents · echoes · eventsByDatum"]
  READ -.->|"byPath — resolve datumPath → span"| HANDLE
```

---

## 15. Waves — every Phase 0 named and counted

> ⚠ **SUPERSEDED by § 19.2** — one evaluator obsoletes most of these thirteen.
> The seven shared lib modules and the counting RULE stand; the evaluator rows
> do not.

**R2 was ruled against a count I understated.** AR-1 measured it: the unit of
Phase 0 is the **module**, not the evaluator, and my summary hid four modules
inside two rows. AR-2 then added three more modules the design needs. This table
names every one so R2 can be re-confirmed against the real number.

**Counting rule.** One row = one module = one full Phase 0 at `ceremony: full`:
0.1 README (glossary inside) → 0.2 twin ask → **AR-1** → 0.3 `types.ts` + DOCS
sketch + skipped tests → **AR-2** → review → commit → **human gate**; then
Red→Green→Refactor→Lint per increment with **AR-3**, **AR-4**, **AR-5**.

### Preliminaries — no Phase 0 of ours

| Wave   | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Gated on                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| **0**  | **The discriminant, and the region sketch.** Resolve B2 + B3 + B4 with Track A — how a Scheme spec is posed, what `applicability` discriminates on — **and** widen `evaluators/DOCS.md`'s worker-shaped phases 3–4 and its worker-authored-order constraint to machinery-shaped. A joint ruling. ⚠ **DEADLINE: before Track A's Phase 0 unit 4 (`evaluators/`) reaches AR-1**, whose answer window _"closes at AR-1, not at the commit"_. After that the answer costs a re-opened, human-gated contract | Track A's spine                    |
| **0b** | **The rename** (§ 8.1): `run/` → `js-run/`, `intercept/` → `js-intercept/`. 44 files, `git mv`, semantically null, its own commit. ⚠ `twin-doc: machine` — both carry a `notional-machine.md`. **Never concurrent with Track A's wave 1**                                                                                                                                                                                                                                                               | a window agreed with the human; R8 |

### The thirteen Phase 0s

| #   | Wave | Module                  | What it is                                                                                              |
| --- | ---- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| 1   | 1    | `lib/scheme-values/`    | the value domain, the heap codec, `SchemeResult`'s shape                                                |
| 2   | 1    | `lib/scheme-events/`    | the stamp, the pure builders, the emission seam (AR-2 F7)                                               |
| 3   | 1    | `lib/scheme-options/`   | the six option laws: expand · fill · verify · normalize · freeze (AR-2 F7)                              |
| 4   | 1    | `lib/scheme-levels/`    | the level-table format and the admitted-forms gate                                                      |
| 5   | 2    | `lib/scheme-driver/`    | budget, step guard, macrotask yield, release latch, `StreamingSource` adaptation (AR-2 F7; § 7.1)       |
| 6   | 2    | `lib/scheme-rewriting/` | **M2**, strategy-parameterised. **The first machine** — smaller than M1, and five of six levels ride it |
| 7   | 3    | `sicp-arithmetic/`      | **L0, end to end** — the first complete vertical slice. One evaluator, `strategy` on its spec           |
| 8   | 4    | `sicp-procedures/`      | L1. Same two strategies, now genuinely divergent. **dev channel**                                       |
| 9   | 5    | `sicp-data/`            | L2. The heap becomes load-bearing. ⚠ gated on **B7**                                                    |
| 10  | 6    | `lib/scheme-control/`   | **M1**, the explicit-control machine. Its first customer is L3                                          |
| 11  | 6    | `sicp-state/`           | L3. Substitution retired; environment model arrives. **user channel**                                   |
| 12  | 7    | `sicp-streams/`         | L4                                                                                                      |
| 13  | 7    | `sicp-metacircular/`    | L5                                                                                                      |

### After

| Wave  | Content                                                                                 | Phase 0s                                                                                                        |
| ----- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **8** | The level libraries hoist to `language-levels/`; `embody/scm/`'s real derivations       | **+2 at least** (B5 decides whether `ParseFacts` widens, and whether six level libraries are one module or six) |
| **9** | The extensions: §4.2 lazy · §4.3 `amb` · §4.4 logic · §5.4 explicit control — all on M1 | **+4**                                                                                                          |

### The real number

**13 Phase 0s before wave 8**, plus 0b's rename commit, plus wave 0's joint
ruling — against the **8** R2 was priced at. At `ceremony: full` that is 13 ×
(AR-1 + AR-2 + human gate), plus AR-3/AR-4/AR-5 per increment, plus AR-5 over
the campaign SHA list before each handoff.

**What the one-per-level choice actually costs, isolated.** Six of the thirteen
are evaluators; the other **seven are shared lib modules that any factoring
needs** — they are not a cost of one-per-level. So R2's real price is **6 rather
than 2**, i.e. four extra Phase 0s, and each of those four buys a
notional-machine document for a level that has one.

### Two things no wave owns yet

- **The region root goes stale on the first Scheme evaluator** (AR-1 F20):
  `evaluators/README.md`, `DOCS.md`, `notional-machine.md`, and
  `tests/type-contracts.test.ts` — the last written against two evaluators.
- **Sandbox pages.** `run/` and `intercept/` each carry `sandbox.html` **and**
  `vite.sandbox.config.ts`. Six evaluators is twelve more files, scheduled
  nowhere (AR-1, wave-0 omissions #3).

## 16. What every wave owes

**Write these into each wave's own plan.** _"Plans are execution checklists, not
references… if a step is not written in the plan, it will be skipped."_

1. **Plan mode, and a Plan-agent design pass inside it** (invariant 10) — after
   exploration, before exiting to request approval. Never skip it because the
   design feels tightly templated by existing patterns. Only the human waives
   it.
2. **Phase 0 in its unconditional artifact order**: 0.1 README (with the
   ubiquitous-language glossary inside it) → 0.2 the twin ask → **AR-1** → 0.3
   `types.ts` + the DOCS.md architectural sketch with a Mermaid data-flow
   diagram + tests written-and-skipped → **AR-2** → review, resolve, commit →
   **the human gate**.
3. **A `notional-machine.md` per evaluator**, shaped like
   `jej/notional-machine.md`. This is the per-level deliverable with the most
   learner value — it is why R2 came out the way it did.
4. **Per increment**: Red → Green → Refactor → Lint. **AR-3** after the first
   failing test, before implementation. **AR-4** after self-review, before
   merge. **AR-5** after all increments, before the commit prompt.
5. **One concept per file, no named exports** (`import/no-restricted-export`).
   Any "group these ten helpers into one module" design is illegal here.
6. **Quality checks before every commit**: `npm run format:md`,
   `npm run format:check`, `npm run lint:js`, `npm run lint:md`. (`lint:names`
   does **not** reach `src/` — `.ls-lint.yml`'s `ls:` block covers only
   `spiralearn` and `.github`. Nor does `check:governance`.)
7. **Gate on the three-baseline delta**, never on `npm run validate` passing —
   it is red at baseline and has been throughout.
8. **Validate every handoff context-free, on two framings** (invariant 11): one
   _orientation_ agent (could it start? where would it stumble?) and one
   _fact-check_ agent (are the claims true?). **They catch disjoint defects** —
   confirmed twice on this campaign. Apply must-fix findings before the handoff
   is final.

---

## 17. Vocabulary — check before you name anything

Seven names in this package are already taken against their obvious meaning.
Grep every region you consume for every glossary term **before** locking a
`types.ts`.

| Word                                   | Means here                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **projection**                         | a whole member directory — _"a projection of `read`, in two shapes"_                                                                                                                                                                                                                                                                                                                                                             |
| **shape**                              | the elements-vs-cons axis within one projection                                                                                                                                                                                                                                                                                                                                                                                  |
| **refusal**                            | fused with **failure** in `lib/scheming/`; a different thing again in `evaluators/` (`EvaluatorRefusal` — returned _instead of_ a handle). See R4                                                                                                                                                                                                                                                                                |
| **spokes**                             | a curricular taxonomy in a recorded human ruling in another campaign. **Ours are extensions**                                                                                                                                                                                                                                                                                                                                    |
| **gate**                               | `evaluators/` already has a **creation gate** — _"the machinery's parse of the posed source, thread-side, before any worker exists. It can refuse."_ § 14's "level gate" is a fifth sense of an already-overloaded word. **Rename it**                                                                                                                                                                                           |
| **`iterations` / `'iteration-limit'`** | `EvaluationSpec.iterations` means _spliced loop iterations_ — _"Guards always splice, so the iteration total is real on every halt."_ § 9 skips `iteration-guard/` because _"Scheme has no loop bodies"_, so reporting `'iteration-limit'` for a **step-count** trip reuses the vocabulary against its meaning. Either R6 names a Scheme-side cap as a spec widening and leaves `iterations` alone, or the departure is recorded |
| **`SourceRange`**                      | already two incompatible things: `lib/screening/types.ts` has `{start: number, end: number}`; `step-instrumentation/types.ts` has `{start: RangePosition, end: RangePosition}`. The reader hands you a third shape, `SourceSpan`. § 10.7's bare `range?: SourceRange` must name its import                                                                                                                                       |

Three senses of "execution" live in the evaluators region alone (the spec's
axis; the `Execution` handle type; the retired error-phase spelling). Four
senses of "evaluate". Read `evaluators/README.md` § Glossary before minting
anything.

---

## 17.5 AR-2's findings, and what they changed

AR-2 returned **PAUSE** with four blockers. Every citation was re-verified
against the source before being acted on; all six load-bearing quotes were
verbatim. What changed:

| #        | Finding                                                                                                                                                                         | Disposition                                                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1       | Cancel via `events.return()` is banned by name and pin — _"which deadlocks a suspended ask"_                                                                                    | **Applied.** § 7.1 law 1; the M1 table row replaced                                                                                                                                                |
| F2       | A step-clock cannot fire while the machine is parked at an ask, and the library provides no watchdog                                                                            | **Applied.** § 7.1 laws 2–3: an independent wall-clock timer, and `stop()` must release a parked ask                                                                                               |
| F3       | "sync or async" answered three incompatible ways, and `await` is a **microtask**, so the macrotask row was simply wrong                                                         | **Applied.** § 7.1: M1 is synchronous, the driver owns the async. This also makes § 13's hoist trigger satisfiable instead of self-refuting                                                        |
| F4       | Construct-time gating has no seam; gates gate stamp legs the stamp declares required                                                                                            | **Partly applied** — `scheme-events/` now owns the emission seam (§ 8). The "gates remove whole events, never stamp legs" rule and the cross-gate refusals are owed at `scheme-options/`'s Phase 0 |
| F5       | `evaluators/DOCS.md` was never read, and it is worker-shaped — _"Worker-authored order is authoritative"_                                                                       | **Applied.** Added to § 2 with the conflict named; widening it is a wave-0 deliverable                                                                                                             |
| F6       | Wave 0 is an input to Track A's Phase 0 unit 4 and had no deadline                                                                                                              | **Applied.** Wave 0 now carries the window: before that unit's AR-1                                                                                                                                |
| F7       | Three shared modules had no directory; the driver was drawn per-level                                                                                                           | **Applied.** `scheme-events/`, `scheme-options/`, `scheme-driver/` added to § 8. The datum→runtime-value ingest is still unowned                                                                   |
| F8       | R5(b) was not actually open                                                                                                                                                     | **Applied — R5(b) closed** as per-run deltas, with the departure from the JS precedent's severed-identity law recorded                                                                             |
| F9       | The out-of-level moment is specified three mutually exclusive ways, and `ErrorPhase` is closed at two values                                                                    | **Owed.** R4 must split into a static refusal (`'creation'`) and a dynamic moment (`'evaluation'`) — the latter is the only one that survives L5's runtime-consed forms                            |
| F10      | L0a's stated notional machine is rewriting, and § 7 assigned it to eval/apply                                                                                                   | **Applied and extended.** § 7.2 + **R10** — following the test through § 6's own column moves L0a, L0b, L1, L1n and L2 to M2. R3 dissolves with it                                                 |
| F11      | `scheme-values/` bundles a domain all eight need with a heap only M1 uses                                                                                                       | **Owed** — § 8 must say which members M2 consumes                                                                                                                                                  |
| F12      | § 14 draws components and types, not data states; `byOffset` is passed and never used; `span` is computed twice; a build-status annotation was baked into a structural artifact | **Partly applied** — `STUB` and `byOffset` removed. The full redraw as a data-state diagram is owed                                                                                                |
| F13, F15 | `iterations`/`'iteration-limit'` and `SourceRange` are vocabulary collisions                                                                                                    | **Applied** — § 17                                                                                                                                                                                 |
| F14      | R8/R9 were malformed GFM and rendered as pipe soup                                                                                                                              | **Applied**, and the cause was mine: a blank line orphaned the rows so prettier re-wrapped them as a paragraph. All ten rows now render                                                            |
| F16      | The `DatumPath` grammar's first segment is a sequence index, not a car                                                                                                          | **Applied** — § 10.1                                                                                                                                                                               |

**Not accepted as stated:** none. **Reviewer's tier note**, carried because the
protocol asks for it rather than assumes it: this review ran as
`claude-opus-5[1m]` against a campaign whose authoring session is recorded as
Fable 5.1. Whether those are the same tier is the human's call.

---

---

## 19. Supersession — provisions, and the collapse to one evaluator

> **Read this before §§ 6–11, 15 and 12's R1/R2/R10.** It supersedes them. They
> are kept unedited because they are the text AR-1 and AR-2 reviewed, and
> because rewriting seven interlocking sections by hand is exactly how the
> thirteen factual errors those gates caught got in. Each superseded section
> carries a banner pointing here.
>
> Settled in design conversation 2026-09-20/21, after both gates ran. **Nothing
> here has been through AR-1 or AR-2** — the re-run is the next session's first
> obligation, against frozen text, serially.

### 19.1 The levels nest; the machines do not

L0 ⊂ L1 ⊂ L2 ⊂ L3 ⊂ L4 ⊂ L5 is **purely additive** at every step, so one
threshold table replaces eight allowlists. § 6's per-level directories were a
ladder of _evaluators_ built out of what is really a ladder of _thresholds_.

But the machines are not nested. Substitution is **not a restriction of** the
environment model — §3.2 says it breaks down and **replaces** it. An L1 program
on the environment machine gives the identical answer and a completely different
trace, and the trace is the product here.

⇒ **A level selects a threshold PLUS a view**, and the view is **defaulted by
level and overridable** — SICP does this itself, since ch4's metacircular
evaluator is environment-based and runs all of ch1's programs. "Show me this ch1
program under the environment model" is a real exercise, not a hack.

### 19.2 One evaluator

`{ level, strategy, view }` on the spec widening. **This supersedes R1, R2 and
R10 together**, and most of § 15's thirteen Phase 0s — those were mostly eight
evaluators and their scaffolding.

`strategy: 'applicative' | 'normal' | 'lazy'` — call-by-value, call-by-name,
call-by-need — applies across the whole ladder. At L0 the first two coincide
(AR-1 blocker 5: strict primitives leave leftmost-outermost no outer redex). At
L1 they diverge, and the difference in _work done_ is §1.1.5's lesson. **At L2+
the third IS §4.2's lazy evaluator**, which arrives nearly free from a field
added for another reason.

### 19.3 Levels are provision bundles, not code

Primitives **and special forms** are both provisions. What remains in the
machine: self-evaluating datums, symbol lookup, combination, apply. **That is
§4.1's own shape** — the metacircular evaluator's structure, reached from the
other direction.

**Two things cannot be config, and they are the honest limit:** the **machine**
(substitution vs environment) and **tail-call behaviour**. So `{ sicp: N }`
selects a **triple** — bundle + machine + default strategy — not a bundle.

Three consequences:

- The region's `level-blind` ruling (§ 8, quoted in full there) stops being a
  tension and is **satisfied exactly**: the evaluator knows nothing about SICP.
- The out-of-level message gets _better_. `set!` at L1 is simply absent from the
  bundle, so lookup fails naturally, and the teaching sentence comes from a
  **rejection table** that is itself config. This resolves **AR-1 F9** in favour
  of mid-stream `'evaluation'` — the only version that survives L5's
  runtime-consed forms.
- Lookup order is **fallback, not shadowing**: learner bindings → the level's
  bundle → further provisions → unbound. A provision can never silently change
  what `car` means, and a learner can shadow one with their own `define`.

### 19.4 Provisions are generators

The inversion. A provision that calls out and returns is opaque **by
construction**; one that yields is not. Honest scorecard:

| Flaw               | Under call/return                | Under yield                                                                                                                       |
| ------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Opacity            | black box between enter and exit | **fixed** — it narrates itself                                                                                                    |
| Guard leak         | a loop inside is one application | **mostly** — every yield is countable; a provision that spins without yielding still hangs, and no on-thread design prevents that |
| Determinism        | undecidable, must be declared    | **mostly** — yielded effects are structurally observable; only effects hidden between yields need declaring                       |
| Trust              | arbitrary JS, unbounded          | **reduced** — opaque handles, bounded yields; spinning remains                                                                    |
| Interning          | —                                | **reframed**: a machine policy, not a provision                                                                                   |
| Bundle composition | —                                | **untouched, still owed**                                                                                                         |

**This is not a reversal of § 7.1's anti-generator ruling.** The machine's
eval/apply _spine_ must not be a `yield*` chain — delegation keeps every frame
alive, which is what breaks TCO. A provision is a **leaf** the flat loop drives
with `.next()`: one generator object, iterated, no delegation.

```js
function* ifForm([test, consequent, alternate], tools) {
	const t = yield { evaluate: test };
	return yield { tailEvaluate: truthy(t) ? consequent : alternate };
}
```

**The five instructions:**

```js
yield { evaluate: datum, in: env }      // resumes with the value
yield { tailEvaluate: datum, in: env }  // tail position — replaces, never pushes
yield { emit: event }                   // narrate into the trace
yield { await: promise }                // the DRIVER awaits; the machine stays synchronous
yield { fail: { name, message } }       // a learner error, never a machinery defect
```

`emit` is what makes a DSL **teachable** rather than merely usable. `await`
being the driver's is what **stops the wall clock on a parked provision** —
fixing AR-1 finding 15 structurally instead of as a special case.

`tools` carries the value constructors, an **opaque** env handle,
`tools.closure(params, body, env)`, `emit` and `fail`. Opaque because a
provision must not be able to corrupt machine structures — the trust surface §
19.4's table calls _reduced, not eliminated_.

### 19.5 Persistent state, not copy-and-freeze

The continuation stack is a **linked list**, so capturing a continuation is
holding the head pointer — **O(1)**, immutable already, nothing for a freezing
ceremony to do, and N captures cost N pointers rather than N × depth. _The
continuation stack is a Scheme list._

Copy-per-capture is the per-event-heap mistake **AR-2 F8 already closed**,
wearing a new hat. Same for the environment: persistent chain, so `lambda`'s
capture is also O(1).

⚠ **Persistent spine, mutable boxes at the leaves.** SICP's environment model is
mutable — two closures sharing a frame must see each other's writes.
Immutability all the way down silently changes what `set!` means. And a captured
continuation shares those boxes, so a `set!` after capture is visible on
backtrack — which is correct, and is why §4.3's own amb evaluator does explicit
side-effect undo.

**Continuation capture is illegal while a provision is suspended** — JS
generators are not clonable, so a state containing one is not a value. Opt-in
escape: a provision may declare itself `replayable`, recording its suspension as
_(provision, args, N yields completed)_ and resuming by re-running and
fast-forwarding. Sound exactly when the provision is pure; `display` is not, and
backtracking through it would re-print. `amb` over pure Scheme — which is what
§4.3 actually does — is unaffected.

**What this buys beyond amb:** the run becomes **checkpointable**. Save and
restore an exercise mid-run; time-travel a trace; diff two machine states. For
prediction exercises specifically, a learner's predicted state can be diffed
**structurally** against the real next state, rather than comparing printed
output. Cost, named: the state's shape becomes **published API** — versioned,
and breaking it breaks provisions.

### 19.6 Tail calls emit both

- **`depth` on every event** — lets a lens _draw_ §1.2.1's
  expanding-then-contracting shape.
- **A discrete `apply/tail-call` event** — marks the moment the continuation was
  **reused rather than pushed**.

Both, because the book's point is that iterative-vs-recursive is a property of
the **process**, not the procedure: the same syntactic recursion is either,
depending on position. A non-tail call needs no special event — it is
`apply/application` with `tail: false` and `depth` incrementing. A `maxDepth`
summary is a **fold**, so the parsimony rule (§ 10.2) puts it in the lens, not
on the result.

### 19.7 `eq?` — freedom, with the policy one layer lower

Overriding `eq?` is **allowed** and **marked** (`provenance: 'provided'`).
Overriding a predicate yields a confusing answer, which is explorable and
therefore fine.

The knob that produces **incoherence rather than an interesting result** is the
**interning policy** underneath it — the reader allocates every atom fresh and
says so, so a consumer wanting `(eq? 'a 'a)` to hold interns on ingest. Swapping
the predicate without it just changes which wrong answer you get.

⇒ Make the policy configurable too: `{ interning: 'symbols' | 'none' | 'all' }`.
That turns "what if numerals were interned?" into an experiment a learner can
run — a genuine §2.5-adjacent question — instead of an override that silently
disagrees with the machine beneath it. **Freedom by lowering the knob, not by
removing the guardrail.**

### 19.8 Provenance, and the placement argument withdrawn

Every event carries `provenance: 'machine' | 'learner' | 'provided'`. A provided
procedure that looked structurally identical to a learner-defined one would make
the trace lie; this is also what makes provisions _teach_ rather than merely
work.

**§ 8's placement argument is withdrawn — second time, and finally.** I argued
against `lib/scheming/evaluating/`, and AR-2 agreed; both of us were right about
the design _as it stood_, where the macrotask yield and `ExecutionMode` were
real dependencies dragging the package's domain into a shelf whose bar forbids
it.

Provisions **remove the dependency** instead of arguing past it. A
provision-driven, level-blind, synchronous step machine genuinely _"speaks only
Scheme"_; the driver — budget, macrotask yield, `StreamingSource`, the handle —
stays in `evaluators/`. That is **verbatim the hoist trigger § 8 already
states**: _"imports no `ExecutionMode`, no engine default, is a synchronous
generator, and has two consumers."_ So the shelf's recorded open question closes
honestly, and its stage list finally gets the `evaluate` member it has been
naming.

### 19.9 Still owed after this

From the gates: **AR-1 F9** (the stamp as a literal-typed discriminated union,
not `category: string` — **highest cost-to-reverse once a `types.ts` locks**),
**F11** (`scheme-values/` half-serves), **F12** (redraw § 14 as data states);
**AR-2 F4** (gates remove whole events, never stamp legs; the cross-gate
refusals). From this section: **bundle composition semantics** — extend,
override or shadow; bundle-on-bundle; two bundles binding one name.

---

## 20. The layout transport — the move map, and what it changed besides paths

**Track A moved the tree on 2026-09-22** (`71b4853b` and six earlier commits).
Every absolute `src/lib/...` path in this document has been **re-pointed and
verified to exist**.

> ⚠ **Short region names in the prose above are PRE-TRANSPORT and were
> deliberately left alone.** `evaluators/` appears ~48 times and now maps to
> **three** different places depending on which sense is meant, so a blind
> substitution would be wrong more often than right. **This section is the
> authority.** House convention, stated by the transporting session: a dated
> record keeps the path it describes.

### The map

| Was                                                                                      | Is                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `lib/scheming/`                                                                          | `languages/scm/lib/`                                                                                                                                                           |
| `lib/scheming/reading/`                                                                  | `languages/scm/lib/reading/`                                                                                                                                                   |
| `lib/scheming/skimming/`                                                                 | `languages/scm/lib/skimming/`                                                                                                                                                  |
| `lib/scheming/lib/lexing/`                                                               | `languages/scm/lib/lib/lexing/` ⚠ doubled `lib/lib`, accepted by the human                                                                                                     |
| `lib/scheming/sandbox/`                                                                  | `languages/scm/sandbox/`                                                                                                                                                       |
| `lenses/lib/scheme/`                                                                     | `languages/scm/lib/shapes/`                                                                                                                                                    |
| `lenses/lib/scheme-drawings/`                                                            | `languages/scm/lenses/lib/drawings/`                                                                                                                                           |
| **`evaluators/{README,DOCS,notional-machine}.md`, `types.ts`, `tests/`**                 | **`contracts/evaluators/`**                                                                                                                                                    |
| `evaluators/run/`, `evaluators/intercept/`                                               | `languages/js/evaluators/`                                                                                                                                                     |
| `evaluators/lib/{guarded-worker-base,iteration-guard,step-instrumentation}/`             | `languages/js/evaluators/lib/`                                                                                                                                                 |
| `evaluators/lib/{execution-handle,environment-refusal}/`                                 | **`languages/js/evaluators/lib/`** — hoisted to the generic `lib/` by the transport and **back down on 2026-09-23** (ledger row 158) under the lexical rule. See consequence 3 |
| `embody/js/`                                                                             | `languages/js/embodiments/js/`                                                                                                                                                 |
| `language-levels/{jej,scaffold}/`                                                        | `languages/js/levels/`                                                                                                                                                         |
| `lib/{engine,questioning,scanning,classifying,scoping,distilling,loop-guard,screening}/` | `languages/js/lib/`                                                                                                                                                            |

`src/lib/embody/` — the read-only Aran quarry, a _different top-level tree_ —
has **not** moved yet; `→ src/lib/embody--deprecated/` is named as next.
Re-check before citing it.

`[verified: every target above resolved on disk before this section was written, 2026-09-22]`
`[measured: the old directories hold 0 tracked files — only .DS_Store residue and empty dirs]`

### Four things the transport changed that are NOT paths

1. **§ 8.1's rename is MOOT — strike wave 0b and R8.** `run/` → `js-run/`
   existed to disambiguate once Scheme evaluators sat beside them. They now live
   at `languages/js/evaluators/`, where the **path carries the `js`**. A whole
   wave, a ruling, and a Track-A scheduling collision all evaporate.
2. **The placement debate is settled by the layout, not by argument.** Track B's
   evaluators go at **`languages/scm/evaluators/`**, mirroring
   `languages/js/evaluators/`; the machine at
   **`languages/scm/lib/evaluating/`**, mirroring `languages/js/lib/`. The
   `lib/scheming/evaluating/` versus `evaluators/` question — which I argued
   twice, AR-2 weighed in on, and § 19.8 withdrew "finally" — no longer exists.
   **§ 8 is superseded entirely.**
3. ⚠ **`execution-handle/` sits under `languages/js/`, and Track B importing it
   IS the hoisting trigger.** An earlier draft of this section said it had
   become a generic `lib/` member and that this _strengthened_ § 9. **That was
   true for one day and is now false** —
   `[measured: find . -type d -name execution-handle, 2026-09-23]` →
   `languages/js/evaluators/lib/execution-handle`. It came back down under the
   **lexical placement rule** (human ruling 2026-09-23): _"a leaf lives on the
   lowest shelf level every importer reaches by going up"_, and _"what a leaf
   knows is not the test any more."_

   The consequence is the opposite of what that draft claimed, and it is a
   scheduling fact rather than a blocker. `languages/README.md`: _"**A language
   never imports another language**"_, and _"a consumer arriving from outside
   the language is the rule firing, the **hoisting trigger**, not the
   definition."_ So **Track B's first evaluator is the event that hoists
   `execution-handle` up to the package `lib/`** — we do not import across the
   boundary, we trigger the move. Name it in wave 1. § 9's reuse claims are
   unchanged; only their address, and the hoist event, are new.

4. **B2/B3 got structurally obvious, and AR-2 F5 still stands.**
   `[measured: grep -n "import type { Facts }" contracts/evaluators/types.ts, 2026-09-22]`
   → the **language-neutral contracts region imports `Facts` from
   `languages/js/embodiments/js/types.js`**. A contract importing one language's
   implementation is now visible in the path itself — a much stronger argument
   for wave 0 than the brief had. And
   `[measured: grep -n "worker-authored" contracts/evaluators/DOCS.md]` → still
   _"**Worker-authored order is authoritative.** Step numbers and event order
   are minted worker-side"_, plus _"clone-safe engine projection"_ and _"Facts
   never cross the worker boundary."_ **F5 is unresolved; wave 0's widening ask
   stands, now against `contracts/evaluators/DOCS.md`.**

### Five more things reorientation turned up (2026-09-23)

1. **Track B's home is ruled, not inferred.** `languages/README.md` § The shape
   of a language directory gives every language `embodiments/`, `lenses/`,
   `evaluators/` _"with their own `lib/`"_, `levels/`, `translations/`,
   `sandbox/`, `lib/`. So the evaluators go at **`languages/scm/evaluators/`**
   and the machine at **`languages/scm/lib/evaluating/`** — by the ruled
   pattern, not by my argument.
2. **The placement debate is settled on different grounds than § 19.8 gave.** I
   argued the machine belongs with the Scheme shelf because it _"speaks only
   Scheme"_. The lexical rule retires that reasoning outright — _"what a leaf
   knows is not the test any more"_ — and reaches the same answer for a better
   one: only Scheme imports it. **Right conclusion, superseded argument.** Cite
   the rule, not § 19.8's reasoning.
3. **`languages/scm/README.md` already cites this brief and encodes § 19.1** —
   `levels/` is listed as _"○ Track B's — six nested levels, six evaluators
   (TRACK-B-LAUNCH.md § 19.1)"_, and `embodiments/scm/` as the hollow slice with
   _"TRACK-B-LAUNCH.md B6: 'Do not build it early'"_. § 19 is load-bearing for
   another session already, **despite having been through neither gate.** That
   raises the cost of leaving it unreviewed.
4. ⚠ **NEW SCOPE — the canon is Track B's to author.**
   `languages/scm/README.md`: _"The `scm` canon —
   `languages/scm/notional-machine.md` — is unwritten; **Track B's Phase 0
   authors it**."_ No wave in § 15 covers this. It is the language's one
   notional machine, and every level and lens under `scm/` is a lens or
   projection on it.
5. **"Levels are projections, not separate machines"** (human ruling
   2026-09-21): _"they only provide a filter on static code for the orchestrator
   to gate. they truly define sub-languages not different languages."_ This
   **confirms § 19.1's nesting in the human's own words**, and reframes R2:
   per-level notional-machine documents are **lenses on the one canon**, not
   eight independent documents. R2 is already moot under § 19.2's single
   evaluator — this is why it is moot.

### Stale after the transport

**Everything in § 3.** HEAD, the failing-test file list, the markdownlint count
— all of it. § 3 says how to re-measure and why `npm run validate` cannot be the
gate. The eight failing test files in particular are named by their old paths.

## 18. Navigation

- Campaign sibling: [`TRACK-A-LAUNCH.md`](./TRACK-A-LAUNCH.md) — the settings,
  the gate, the scaffolding definition, what is moving under us
- Campaign history: [`RESUME.md`](./RESUME.md) — superseded as a launch doc; §§
  7 and 8 still bind
- The contract we satisfy: `src/lib/study-lenses/contracts/evaluators/README.md`
- The working analogue:
  `src/lib/study-lenses/languages/js/evaluators/intercept/`
- Our input: `src/lib/study-lenses/languages/scm/lib/reading/`
- The event-model precedent:
  `src/lib/study-lenses/languages/js/evaluators/lib/step-instrumentation/`
- The NM document shape:
  `src/lib/study-lenses/languages/js/levels/jej/notional-machine.md`
- The read-only Aran quarry: `src/lib/embody/lib/evaluating/trace/semantics/`
- Design record this brief was written from:
  `~/.claude/plans/read-study-lenses-evaluators-for-the-squishy-iverson.md`
