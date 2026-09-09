# PHASE 1 LAUNCH — the `'script'` axis builds on its approved contract

The build handoff for the axis's Phase 1, written 2026-09-02 by the session that
ran the Fable review HR-27 owed. Repo:
`/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`

> **The owed Fable review RAN and Phase 0 is fully discharged.** Verdict: Phase
> 1 may start on the contract as it stands — no contract defect found; every
> measured claim in the Phase-0 artifacts reproduced. Its findings were ruled on
> by the human and executed at `4caba21c` (the flip-constraint header and the
> BRIEF § 12 corrections), `b6ac51c5` (the settlement-mapper handoff, a SEPARATE
> unit — not yours), and `f6ebb449` (governance, unrelated to you). Nothing
> about Phase 0 remains open.

## 0. Orient — read these first, in this order

1. Repo-root `CLAUDE.md` router → your governance file. Then
   `DEV.md § Shared-worktree git mechanics` — pathspec commits, never
   `git add -A`; the tree is shared and busy.
2. The contract you build against, end to end:
   `src/lib/study-lenses/lib/engine/` — `README.md` (§ The creation gate, §
   Public API), `types.ts`, `DOCS.md` (§ Execution phases, § Structural
   constraints), `notional-machine.md`, `worker/README.md`, `worker/DOCS.md`,
   `worker/types.ts`.
3. `.planning-handoffs/engine-script-axis/BRIEF.md` — **`## 11` before the
   body** (it supersedes the body), then **`## 12`**, which is your obligation
   list: every deferral there names the step that owes it, and several are owed
   by YOUR increments.
4. Rulings of record — cite, never re-litigate:
   `git grep -n "HR-23\|HR-24\|HR-25\|HR-26\|HR-27\|HR-28" -- .planning-handoffs/evaluators-api-restoration/LOSS-LEDGER.md`.
5. The banked suite you will un-skip (paths relative to the engine directory in
   item 2): `tests/evaluate.test.ts` (19 gate rows),
   `tests/fake-transport.test.ts` (6), and
   `tests/conformance/transport/script-execution.browser.test.ts` (17 + 1 live)
   — **read its header comment first; it now carries the flip constraint.**

HEAD will have moved since this was written; the campaign SHA ledger and the
engine's own history are what matter, not any HEAD pin.

## 1. What gated you — both gates are now OPEN (verified 2026-09-09)

- **Prerequisite 2, the classic-worker test tier, is DONE** — landed at
  `0d1dbe74` (2026-09-09). The browser vitest project spawns a classic worker
  from `testing/test-worker-entry.bundle.js`, an esbuild IIFE that
  `vitest.workspace.ts`'s `engine-classic-worker-bundle` plugin regenerates at
  every server start (gitignored, never committed). The live evidence, and the
  factory expression the `scriptRun` flip copies, is
  `tests/conformance/transport/classic-worker-tier.browser.test.ts` — note its
  `{ type: 'classic' }` WHY comment; carry that comment with the expression.
  **The flip is INCREMENT 4's** — BRIEF § 12's pin bullet owes it to "Phase 1's
  first script increment", and increment 4's 13 rows cannot go green without it;
  an earlier revision of this line said increment 6, which was wrong. The 13
  script rows can now go RED. The 25 stub-transport rows (19 + 6) never waited
  on it — the gate sits above the transport seam (HR-27 states the gate without
  a per-increment scope; this per-row scoping is this handoff's, derived from
  which rows need the tier).
- **Prerequisite 1's Phase 1 — the worker built-ins latch — is GREEN.**
  Re-verify on arrival (a non-zero sum re-blocks the axis's code commits,
  HR-23):
  `grep -c "it.skip(" src/lib/study-lenses/lib/engine/tests/latched-built-ins*.test.ts`
  — the sum read **0 and 0 on 2026-09-09** [measured then; re-measure, don't
  trust]. Its Phase-1 rulings are recorded as **HR-28** in the loss ledger — the
  highest ruling is now HR-28, and any text elsewhere implying HR-27 is the
  ceiling predates it.

## 2. The build, increment by increment (ZOMBIES order within each cluster)

Un-skip cadence: **batch-per-cluster AR-3** is RATIFIED (ledger, human ruling
2026-08-26) — one `ar-3` over a cluster's complete enumerated row set before
implementing, a FRESH round whenever rows change. `ar-4` stays per increment.

1. **The creation gate, thread-side** — the 19 `evaluate.test.ts` rows plus the
   6 fake rows (stub transport; no tier dependency). Insertion point is ruled:
   `startRun`'s pre-start short-circuit, NOT `evaluate()` — laziness is contract
   (HR-23; `DOCS.md § Execution phases` item 2 is the landmark: the gate
   precedes every run resource). Acorn at `ecmaVersion: 'latest'`, both goals,
   abstain per HR-26 (catch a no-verdict parser failure; the gate never throws
   at its caller). The gate authors `EngineHalt` with acorn's verbatim position
   and stamps `haltOrigin` — `types.ts` is the single home of that literal.
   **The exact acorn pin `^8.16.0` → `8.16.0` rides your FIRST gate commit**
   (HR-24: shared `package.json` config, human approval, in the same commit as
   the first code that depends on it, suites measured not assumed).
2. **`SetupMessage.execution` reaches the worker** — the wire change HR-23
   ruled. ⚠ **THREE construction sites, not one** (BRIEF § 12, corrected
   2026-09-02): `worker/transport.ts`, plus the direct-drive harnesses in
   `tests/bootstrap.browser.test.ts` and
   `tests/latched-built-ins.browser.test.ts` — annotate and pass at all three,
   or a bootstrap reading `setup.execution` meets `undefined` from the two test
   harnesses and nothing complains.
3. **The capability probe at setup** — the 4 probe rows run on TODAY'S
   module-worker tier (two prove refusal, two prove the probe stays quiet).
   Cheapest browser increment; proves the axis reaches setup.
4. **The script path in `bootstrap.ts`** — the 13 script rows, gated on
   prerequisite 2. `importScripts` on a blob, revoke in `finally` (same-turn:
   `worker/DOCS.md § Capture order`'s amended enumeration), the documented
   `postMessage`-style cast for `importScripts` (tsconfig serves DOM types —
   precedent and comment discipline at `bootstrap.ts`'s file header). ⚠ **THE
   FLIP ORDER**: before repointing `scriptRun` at the classic tier, give the two
   refusing probe rows their own module-worker helper or `workerFactory`
   override — the suite header and BRIEF § 12's pin bullet both carry this now;
   the override wins because `scriptRun` spreads `...overrides` last.
5. **The shared default-halt-payload author extracted into `worker/`** (BRIEF §
   12; placement ruled in the ENGINE-ROOT
   `DOCS.md § One author for the engine's own payload`) — ⚠ it costs THREE edits
   into prerequisite 1's committed suite, and that same DOCS section both
   enumerates them and carries the extraction's second-lander inheritance
   clause. (The separate `importScripts` capture-row inheritance — increment 6's
   concern — is the one recorded at `worker/README.md § Discharges`, last
   block.)
6. **Close** — `worker/README.md § Realms` capture table already lists
   `importScripts`; the latch row that pins it as an exact array must agree. **A
   built-bundle run, performed manually at least once, is a named gate at the
   Phase-1 close** (BRIEF § 12, last bullet) — its observed output rides that
   commit's body under `[measured:]`.

## 3. Review carry-forwards from the Fable review (name them in your ARs)

- The two "parser cannot reach a verdict" rows (`evaluate.test.ts` ~:581,
  `fake-transport.test.ts` ~:303) cannot distinguish "abstained" from "parsed" —
  green either way if a future runtime parses 60k nested parens. Today they DO
  exercise abstention [measured 2026-09-02: acorn 8.16.0 under node v20 and v22
  → `RangeError`, `loc undefined`]. Say so in that cluster's `ar-3` rather than
  redesigning.
- The contract is silent on `allowHashBang`; at `'latest'` a hashbang parses
  without it [measured: acorn 8.16.0]. The banked hashbang row is the tripwire
  once live. Passing the flag anyway is harmless; changing `ecmaVersion` is not
  yours to do.
- Every acorn expectation in the banked rows was re-measured 2026-09-02 and
  matches (`let x = ;` → `{line:1, column:8}`; `return`/`new.target` refused at
  the script goal; `let NaN` parses; top-level await parses at the module goal).

Handed forward by prerequisite 2 (2026-09-09, the tier unit):

- **The module-worker sweep, owed by increment 4 — six vitest-tier sites plus
  three universal-claim sites.** Six places assert the vitest browser tier
  produces module workers — `types.ts:50`, `types.ts:108`, `README.md:46`,
  `README.md:99-100`, `notional-machine.md:153`, `worker/types.ts:31-32`
  [measured 2026-09-09: grep — line numbers drift, re-locate THESE SIX by the
  phrase "vitest browser", which reproduces exactly them and nothing else].
  THREE MORE sites state the module-worker claim universally, with no tier
  qualifier and no shared locator phrase — take them by path:
  `worker/transport.ts` (the `@file` line: "spawns a module worker"),
  `worker/types.ts` (the `workerFactory` JSDoc: "Constructs the run's module
  worker", and the `Transport` doc: "spawns a module worker") [measured
  2026-09-09: grep -rni "module worker" — the first two are already
  non-universal today, since the tier's live row runs the real transport with a
  classic worker]. The REMAINING "module worker(s)" hits are safe over-match —
  the engine README glossary, engine `DOCS.md`, and `testing/DOCS.md` entries
  are already script-path- or classic-tier-aware; check before touching, but
  expect no rewrite. Since the tier landed, each swept site states a REASON that
  is no longer universally true under a CONCLUSION that still is (the `'script'`
  path does not exist). Increment 4 makes the conclusions false too and rewrites
  all nine together — a sweep is verified, not intended; do not fix them one at
  a time.
- **`worker/DOCS.md` § "Why a typed module, not an inlined script" — one
  inference to amend, folded into increment 4's doc pass beside the six-site
  sweep.** (§ Capture order's enumeration is ALREADY amended in the tree — the
  0.3 deferral was discharged — so it is not a ride vehicle; do not wait for
  one.) Its "Blob-URL workers cannot import modules" ground stays true; the
  inference that module workers are what keep the layer a single typed module is
  now partial — the classic tier carries the same typed module through a
  bundler, which is also how production webpack ships it.
- **Dynamic `import()` works in a classic worker here — measured.** The tier
  unit ran the full `evaluate()` round-trip at `execution: 'module'` inside the
  classic worker — the program was `emit(typeof globalThis.emit);`, and
  `[items, settlement.outcome]` from the handle's result read
  `[['function'], 'completed']` [measured 2026-09-09, probe row since deleted —
  re-measure by re-adding one row on the classic-tier factory at `execution:
  'module'` if you need it fresh]. Increment 4 need not treat module-in-classic
  as an unknown.
- **Observation for increment 2 (do not act early):** `worker/types.ts` declares
  `execution` on both `SetupMessage` and `ExecuteMessage`, but
  `worker/transport.ts`'s `setup` literal does not send it — the execute literal
  does. This corroborates § 12's "required field no compiler enforces" bullet
  (which already names all three construction sites) and adds the
  setup-vs-execute literal contrast at the production site.
- **The bundle-rebuild story:** the workspace plugin owns regeneration; every
  fresh `vitest run` rebuilds. Watch-mode residual: `buildStart` fires once per
  dev-server lifecycle, so a mid-watch `worker/` edit runs against the bundle
  from server start — restart the runner after worker-source edits.

## 4. Governance for the receiving session

- The axis unit is INSIDE the evaluators-api-restoration campaign: **ceremony:
  full (HR-13), cited — never restated as your own choice.** Settings line
  precedent: the `4185f9d0`/`b0525f13` bodies.
- Engine standing twin-doc: `machine` — amendments to `notional-machine.md` ride
  the increments that change machine behavior.
- `evaluators/` stays CLOSED to you: `ExecutionAxis` at `evaluators/types.ts:81`
  keeps its tsc tripwire; the widening is a later, separate unit. The
  settlement-mapper unit (`b6ac51c5`'s handoff) is also separate — do not absorb
  it.
- Commit ledger discipline: campaign SHA list, never `baseline..HEAD`; every
  commit announced; push is the human's.
- Baselines: numbers rot in days here — measure them on arrival instead of
  trusting any recorded value, under `bash -lc` (the default shell's node is
  below the engines floor):
  `npx vitest run --project unit "src/lib/study-lenses/lib/engine/"` and
  `--project browser` (read ALL THREE summary lines — Test Files, Tests, Errors
  — an Unhandled Error fails the file, not any test), and `npx tsc --noEmit` (13
  errors on 2026-09-09, all foreign: aithor + local-llm). The 42 banked skips
  are the invariant worth checking by count: `grep -c "it.skip("` → evaluate 19
  / fake-transport 6 / script-execution 17.
  `npx markdownlint-cli2 --no-globs "<changed .md>"` FROM THE REPO ROOT;
  `cspell` retired, absence is not breakage.

## 5. Model guidance (for the human launching this)

- ~~**Prerequisite 2**~~ — DONE at `0d1dbe74` (see § 1); no launch decision
  remains here.
- **Axis Phase 1** (implementation against a locked, reviewed contract): **Opus
  5 as the orchestrator is the right default.** Fable 5 is justified for
  increment 1 (the gate) if you want maximum care at the one increment with
  novel semantics (abstain handling); increments 2–3 are contract-transcription,
  while increment 4 carries the flip hazard, the six-site sweep, and the
  typed-module doc amendment. Workers under fan-out may ride Sonnet 5 for
  mechanical clusters — but note the inheritance: **`ar-5` (and `ar-2`, if a
  contract change ever triggers one) carry no model pin and inherit the
  session's tier** (`DEV.md § Sub-model dispatch`), so whichever tier runs the
  closing session is the tier that pre-merge-reviews the whole axis. If Phase 1
  runs on Opus/Sonnet, consider returning to Fable 5 for the closing AR-5 +
  built-bundle gate session.
- `ar-3`/`ar-4` carry their own frontmatter pins — never pass a `model`
  parameter when spawning ARs.
