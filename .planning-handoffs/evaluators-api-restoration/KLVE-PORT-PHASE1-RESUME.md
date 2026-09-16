<!-- TRANSITIONAL — the klve step-instrumentation Phase-1 resumption point.
Written 2026-09-16 by the tabling session (Fable), context-free-validated
per the governance invariant "Validate every handoff with a context-free
agent". SUPERSEDES AND ABSORBS: KLVE-PORT-PHASE0-LAUNCH.md and
KLVE-PORT-PHASE0-GATE.md (both TOMBSTONED in this file's landing commit
— agent-side rm is hook-forbidden; their deletion is the human's, and
the absorption/loss accounting is in that commit's body) and the global
plan file `~/.claude/plans/planning-handoffs-evaluators-api-restor-
playful-ocean.md` (tombstoned to a pointer at this file). Deleted when
the migration completes; the ledgers are the durable record. -->
<!-- cspell:ignore klve stepperize undescribe undescribes vitest -->

# RESUME — klve step-instrumentation, Phase 1 (MOTHBALLED 2026-09-16)

The human MOTHBALLED this workstream on 2026-09-16, mid-increment-3 🔍 — set
aside for a FULL COLD START, possibly months out, not a warm handoff. Phase 1 is
**three increments + two spine sub-increments in**, all committed and green; the
ruled feature order has ten-ish increments to go. This file is the single
resumption point: it carries the durable record (rulings, contracts, AR trails,
design rationale — these do not age), the dated baselines (every measured number
below is an AS-OF-2026-09-16 baseline, not a claim about resumption day), the
owed items, the absorbed launch/gate material, and the next increment's pointer.
Read § For the human first if you are the human; run § The wake-up checklist
first if you are the resuming agent.

## The resumption prompt (paste into a fresh session, strongest tier)

Copy this verbatim as the new session's first message — a Fable-class model,
because the owed AR-5 and the Safari diagnosis are judgment work and `ar-5`
inherits the session model:

```text
Resume the MOTHBALLED klve step-instrumentation Phase-1 workstream.
Read, in order: the repo-root CLAUDE.md router → your governance file in
full → .planning-handoffs/evaluators-api-restoration/KLVE-PORT-PHASE1-RESUME.md
— then follow ITS read chain and run ITS § Wake-up checklist before
anything else. Months may have passed: treat every number in that file
as a dated baseline, re-measure per the checklist, and expect the
engine/dependencies/ledgers to have moved. Owed first: the session AR-5
(the RESUME § Owed item 1 carries the verbatim task description and
prompt requirements). Never re-litigate a KLVE-LEDGER ruling.
```

## For the human (10 lines of re-orientation)

This is the klve tracer-core port: a Babel transform + collector that makes a JS
program report typed semantic trace events, klve's mechanics under your
semantics tracer's config/event surface, built library-first so a later tracer
evaluator can host it on the engine without rework. Phase 0 (contracts, twins,
126-row suite) closed 2026-09-09 at your "lgtm. proceed!". Phase 1 built: the
dev sandbox on the engine (your 🔍-confirmed), the options seam, the Babel
transform's first arms (parse/with-refusal/stamps), the collector + the four
lifecycle anchors, and the first language feature (expression statements)
tracing end-to-end. You tabled it at increment 3's checkpoint because your
Safari refused the page's worker while Chromium and WebKit-2272 both pass it —
that question is parked, not answered. Nothing is pushed; AR-5 is owed.

## State at mothballing — the 2026-09-16 baseline (re-measure everything at wake-up)

The session's SHA list — **the list is the record, never a range** (shared
worktree; foreign commits interleave densely; the script-axis campaign's Phase 1
landed around ours):

1. `26b2c761dafe4d10cb398dd3c7899139c887ba47` — Inc 0: the sandbox runs
   un-instrumented code on the engine, light-case (page + driver + worker pair +
   vite config; 🔍 CONFIRMED by the human incl. one checkpoint-caught defect,
   the cyclic-summary stringify).
2. `0a0b2c1219d906bc613466a79e67de2f4e04bfd2` — Inc 1a: resolveOptions — the
   seam expands, fills, verifies, freezes (transported prepare/ pipeline +
   authored schema; 21 live seam rows).
3. `29bd6b8c3663911574e3aa3b3715460a19a801f3` — Inc 1b: the suite narrows events
   through one typed discriminant helper (matchesEvent/narrowEvent in
   pipeline-harness.ts + the as-cast sweep — the gate record's owed obligation,
   mutation-tested).
4. `5a4af8cf752b66b014058ef87d25c6f820de96d3` — Inc 2a: instrument parses,
   refuses `with`, mints the stamp — @babel/standalone@^8.0.5 landed WITH its
   first importing code (the ruled deferral); the vendored-d.ts decision
   SUPERSEDED (v8 ships types; DOCS § Decisions records it, human-approved).
5. `e6eef468ad657a89d776fc8c61d24509f039874b` — Inc 2b: the collector's creation
   moment mints the anchor family (latch → record → mint; anchors steps 1–4).
6. `80333212190e13fd94c271f9b28aa248925b7760` — Inc 3: expression statements
   trace end-to-end — the wrap, the register/es/c protocol, the page (🔍
   INCOMPLETE — see § The Safari question).

Suite [measured: `node ./node_modules/vitest/vitest.mjs run --project unit
src/lib/study-lenses/evaluators/lib/step-instrumentation/tests/`]: **51 passed |
102 skipped (153 rows)**; plus **3 passed** [measured: `node
./node_modules/vitest/vitest.mjs run --project browser
src/lib/study-lenses/evaluators/lib/step-instrumentation/tests/babel-interop.browser.test.ts`
— real Chromium]. `npx tsc --noEmit`: **9 errors, all in
`src/lib/embody/language-levels/just-enough-javascript/aithor/`** — zero in this
module (the launch-era 13-error baseline burned down to 9 by peer sessions' own
fixes; the local-llm errors are gone). Repo-wide `git status` at tabling: every
dirty/untracked path is FOREIGN (lens-migration, orchestrate/, spellme, engine
tests, `scanme-frames.tmp.cjs`, `src/lib/study-lenses/lib/distilling/`,
`.planning-handoffs/language-agnostic-study-lenses/`) — never stage them.

The campaign SHA union, as carried by `80333212`'s body (append every new
commit, in every body, in this continuation form): continues from 70fb20a7 and
now carries 9208e581 + c58d69fa + 98ba8181 + 8403ee74 + 863c4d9a + 55d2d64e +
8e454e1e + de5453de + 474f47a3 + fd494108 + aae52cbe + 64c9a3ee + ba657c79 +
f133c186 + 0480b34f + c19e66e6 + fd436d21 + 0210f1d6 + 26b2c761 + 0a0b2c12 +
29bd6b8c + 5a4af8cf + e6eef468 + 80333212.

## The wake-up checklist (run FIRST — months of drift are assumed, not feared)

Durable vs volatile: SHAs, rulings, contracts, AR trails, and design rationale
in this file do not age. Everything else is a dated baseline. At wake-up:

1. `node scripts/repo-facts.mjs` — paste verbatim into your plan; diff against §
   State. Expect the tsc baseline, the foreign-dirt list, and HEAD to have
   moved; only THIS MODULE's numbers are yours to defend.
2. Re-run the module suites (the two verbatim commands in § State) BEFORE
   reading any code. A red row here means the world moved under the module —
   diagnose via step 3 before touching anything.
3. **Engine-drift catch-up** (the biggest mothball risk — the script-axis
   campaign was actively rewriting the engine's worker layer as we tabled):
   `git log --oneline 80333212..HEAD -- src/lib/study-lenses/lib/engine src/lib/study-lenses/evaluators/lib/step-instrumentation`
   and read every commit subject; then re-read engine README § Public API if
   anything landed. The sandbox consumes `evaluate`/bootstrap/worker semantics;
   the genuine 'script' path EXISTS since `677a18a5` and the module-worker
   claims were retired at `b064272a` — later commits may have moved more.
4. **Dependency drift**:
   `node -e "console.log(require('@babel/standalone/package.json').version)"` —
   the interop WHY in instrument.ts and the browser pin
   (`tests/babel-interop.browser.test.ts`) assert Babel-8.0.5-era facts
   (`__esModule` marked, no default). If Babel changed that shape, the PIN fails
   first and tells you — trust the pin over this file.
5. **Ledger catch-up**: KLVE-LEDGER § Rulings of record and LOSS-LEDGER §
   Rulings — any parentheticals dated after 2026-09-16 bind you and this file
   does not know them.
6. **The Safari question is stale by construction**: months of Safari releases
   landed. Re-test from zero (§ The Safari question's sequence) rather than
   resuming the old debugging; the question may have dissolved.
7. Nothing is running: no dev server, no background agents, no scratchpad —
   every operational recipe below starts from a cold shell.

## Launch a resumption session like this

- **Model**: strongest available tier (Fable-class) while the Safari question
  and the AR-5 are open — `ar-5` inherits the session model (never pass a
  `model` param; the frontmatter pins govern). Post-AR-5 feature increments can
  run a cheaper tier if the human names it, naming the ar-2/ar-5 inheritance
  cost in the same breath.
- **Read chain, in order**: the repo-root `CLAUDE.md` router → your governance
  file IN FULL → DEV.md sections on demand (§ Phase 1's 15-step cycle, §
  AR-3/AR-4/AR-5 Trigger+Provide lines, § Shared-worktree git mechanics, §
  Sandbox Checkpoints, § ceremony) → THIS FILE →
  `KLVE-LEDGER.md § Rulings of record` (never re-litigate a ruling; ruling 9 =
  the sandbox cadence, ruling 5 = instrument-time gating, the 2026-09-06 B1–B5 +
  fix-round-2 parentheticals bind the collector/anchor/site semantics) → the
  module's README.md + DOCS.md + types.ts end-to-end → `LOSS-LEDGER.md` §
  Rulings of record for HR-13 (ceremony full) and HR-16/HR-19/HR-21 grounds.
- **Outside-root read grants** (verify with one `ls` each at step 0; STOP and
  request access on failure): the quarry
  `/Users/master/Documents/0-teach-code/0-spiralearn/0-study-lenses-committee/sl-trace-js-klve/`
  and the original app
  `/Users/master/Documents/0-teach-code/0---the-big-idea/00--evancole-be/0--snippetry/dump/js_visualized_v2/`
  — both READ-ONLY (copy-never-modify; upstream issues to the human). Not needed
  for the AR-5/Safari items; needed from the loops/describe increments on
  (differential + describe transports).
- **Step 0 re-measure**: run `node scripts/repo-facts.mjs`, paste its output
  verbatim into your plan, and diff against § State above. The tree is LIVE —
  sibling sessions commit daily and their npm/vite activity is a real hazard (§
  Dev-server operations).

## Owed at resumption, in order

1. **Session AR-5** over the six-SHA list above (add any new commits) — NOT yet
   run. By DEV.md's trigger's second disjunct ("or at the last commit before a
   handoff, whichever comes first") it was DUE at the mothball; the human's
   instruction scoped the tabling to commit/prune/handoff, so the debt is
   recorded and ordered first here, not waived. It MUST run before any push. The
   task description, verbatim for the prompt: "Phase 1 of the
   step-instrumentation library (the adapted TS port of the klve tracer core
   under the adopted semantics-tracer surface, KLVE-LEDGER-governed): the
   engine-hosted dev sandbox, the options seam, the discriminant test helper,
   the minimal Babel transform (parse/with-refusal/stamps), the collector's
   creation moment + lifecycle anchors, and the statements/expressionStatement
   feature end-to-end — six commits on a live shared tree, ceremony full,
   increment 3's 🔍 tabled incomplete by the human." Provide in the prompt: the
   SHA list with the range-form override stated, the reviewer sourced-claims
   rule, the task description, and the Phase-0 spec paths incl. all three twins
   (README.md, types.ts, DOCS.md, notional-machine.md, data-model.md,
   ux/user-journeys.md). Fix-round → SAME-reviewer re-verify (SendMessage to the
   completed ar-N resumes it — the campaign's standing mechanism).
2. **The Safari question** (§ below) — resolve before or at the next 🔍.
3. **The parked human items** (§ below) — present, don't decide.

## The Safari question (Inc 3's 🔍, incomplete)

What is VERIFIED, three layers [all measured, dated]:

- The orchestrator drove the REAL page in Playwright **WebKit 2272**
  (2026-09-12): settlement `completed`, **7 step rows** (4 anchors + 3
  expressionStatement), console record streamed, zero COEP errors.
- The full pipeline passes **3/3 in real Chromium** via
  `tests/babel-interop.browser.test.ts` (re-run 2026-09-16), including the row
  asserting the interop FAILURE MODE (`typeof BabelDefault === 'undefined'`
  under Vite's client pipeline).
- The human confirmed Inc 0's 🔍 in their Safari earlier (2026-09-10/11) —
  workers under COEP worked in their browser THEN.

What is OPEN: the human's Safari (Darwin 25.4 ≈ Safari 26) refuses the worker
load under COEP at Inc 3's page — first the entry's imports, then (after the
CORP header landed) the entry itself
(`sandbox-worker-entry.ts?worker_file&type=module`), even though every response
class carries COOP+COEP+CORP [measured: curl -I on the page, the worker_file
URL, bootstrap.ts, the setup module — all three headers present]. WebKit has a
documented COEP-blocks-on-CACHE-HIT defect (bugs.webkit.org/245346, fix commit
126473bd) and same-origin-worker COEP reports Chromium/Firefox don't share; the
worker URL was byte-identical across all five dev-server generations, so a stale
cached response is the leading hypothesis. **Next diagnostic steps, in order,
none run yet**: (1) the human opens the page in a Safari PRIVATE window (fresh
cache) — if it works, Develop → Empty Caches closes it; (2) if not, the
discriminator: does run's sandbox fail identically on their Safari today? (serve
it with ITS OWN config —
`node node_modules/vite/bin/vite.js --config src/lib/study-lenses/evaluators/run/vite.sandbox.config.ts`
— then open `/evaluators/run/sandbox.html`; same worker pattern, no Babel) —
identical failure = a Safari-26 platform tightening affecting the whole
engine-sandbox family (record it; run the 🔍 in Chrome as the vehicle);
run-works = the delta is in THIS page's chain and the next probe is a two-file
minimal reproduction varying query-string/module-type/CORP. Do NOT change
configs again before one of these discriminators lands — three stacked defects
were already fixed here (missing pre-bundle; shared-cache clobbering; the
interop root cause) and each fix was real; the residual is
Safari-version-specific.

## Parked human items (present, never decide)

- **notional-machine.md's Mermaid edge** says "parse or codegen failure" — the
  `with` arm is missing from the label while the twin's own prose and DOCS'
  diagram carry all three `InstrumentFailure` reasons (flagged by Inc 2a's ar-4
  as a pre-existing twin gap).
- **vitest.workspace.ts** browser project: vitest asked for `@babel/standalone`
  and `ajv` in ITS `optimizeDeps.include` (measured warning: "Vite unexpectedly
  reloaded a test… add mentioned dependencies") — a shared-config edit,
  human-approved when it lands; until then browser rows touching the
  seam/transform may flake-reload once per cold server.
- **The script-axis landing** (their increment 4 flipped WHILE this workstream
  ran [measured: `677a18a5` "the script path runs learner code as a genuine
  Script Record via importScripts", `b064272a` "retire the universal
  module-worker claim across the engine contract"]): sandbox.html's parse-goal
  comment clause "which Vite dev cannot serve" and sandbox-driver.ts's matching
  WHY are now stale-leaning — the genuine 'script' path EXISTS engine-side;
  whether this sandbox keeps POSING script on the function path or adopts the
  genuine path (via their classic-tier bundling pattern) is a design question
  for the human/tracer era, not a silent edit.
- **`ceremony` note**: every commit body carries
  `work: software - twin-doc: machine + user + data - ceremony: full (HR-13) - prospective`;
  `80333212`'s adds "(🔍 tabled by the human)" — the checkpoint state is
  recorded, not waived.

## What is BUILT (the per-increment record, AR trails included)

- **Inc 0 — sandbox plumbing** (engine light-case; ruling 9's increment 0):
  `sandbox.html` + `vite.sandbox.config.ts` + `sandbox-driver.ts` +
  `sandbox-worker-entry.ts` + `sandbox-worker-setup.ts`. ar-4 ×4 same-agent
  rounds: PAUSE (unlatched-console recursion on the module path; String(array)
  throwing on nested symbols) → human "fix in place" → PROCEED → 🔍 redirect
  (the page speaks the MODULE's vocabulary: parse goal
  `script (posed) | module`, NO strict control — strictness rides the learner's
  directive, B4; driver passes `strict: false` always) → PROCEED → 🔍-caught
  cyclic-summary defect (shared buildReplacer now guards BOTH renderers) →
  PROCEED. Human confirmed all items.
- **Inc 1 — the seam + the helper** (two commits): the transported prepare/
  stages (`expand-shorthand.ts`, `fill-defaults.ts` — the source's
  `coerceTypes`/`removeAdditional` DROPPED as named adaptations —
  `verify-options.ts` absorbing the ajv wiring with AUTHORED wording; ajv stock
  messages match none of the ratified regexes), `options-schema.ts` (97 gate
  leaves, default:true, additionalProperties:false everywhere),
  `resolve-options.ts` (expand → fill → verify → normalize → freezeInPlace).
  types.ts gained SEAM-INTERNAL `SchemaNode` (forced by import/no-named-export).
  AR-3 CONSIDER ×9 (responses in `0a0b2c12`'s body; 11 rows added incl. the
  filled-form and frozen mutation-catchers; row-6 toEqual strengthening); AR-4
  CONSIDER ×7 (the co-gate's `end` half — the adopted schema's OWN invariant
  covers evaluation OR end; the value-less-resolve check covers the widened
  `this`/`define` legs, over-refusal documented as the safe side under
  `dependent: false` ambiguity); SAME-reviewer re-verify PROCEED (9/9 probes).
  The helper (`29bd6b8c`): `matchesEvent` (typed predicate; EventQuery values
  via a distributed FieldOf that SEES OPTIONAL fields) + `narrowEvent` (throwing
  narrower; `Narrowed<Query>` extracts on semantics/category/event/kind/subkind
  ONLY — runtime-filter keys would collapse Extract to never); five casts
  deliberately kept (fixture-JSON boundary ×~10 in differential, one VR
  interior, one structural-absence probe, as-never invalid inputs,
  thrown-as-Error).
- **Inc 2 — minimal instrument + collector/anchors** (PAUSE → "go for
  standalone" → two commits): Babel-8 parse under explicit sourceType → typed
  `InstrumentFailure` (loc PINNED: parse `{line:1,column:6}` for `'let = ;'`;
  with `{line:1,column:0}` — both measured before pinning) → seen-set-guarded
  hand-rolled `with`-walk (the shipped types' `packages.types` re-export fails
  to resolve under this tsconfig; parser/generator resolve) → generator
  round-trip → stamp mint. AR-3 PAUSE (2 blockers + 3 importants, all test-side)
  → human "fix all! proceed" → re-verify PROCEED. Collector creation: latch
  (freeze + uncurried slice/push) → per-run record → anchor family minted from
  the stamp through emit (number → stamp → freeze). DEFERRED-NAMED in-file: the
  site-counter seed-at-1 (B1's ratified family contribution), Date.now t0, and
  the three caps all land with the counting increment — a seeded-but-unread
  local cannot exist under noUnusedLocals; `counting.test.ts`'s rows are the
  tripwires.
- **Inc 3 — statements/expressionStatement** (`80333212`, the body carries the
  full record): plan → path mint → in-place sequence wraps `(ns.es(i), (EXPR))`
  / `(ns.c(i), (EXPR))` → the baked site table
  `ns.register([[nodePath, type, start, end, l0, c0, l1, c1, source], …])` as
  the first body statement (directives print ahead) → collector register/es/c
  (es: visit count once per evaluation at entry, then emit via
  `runtime/events/build-expression-statement-event.ts`; c: the gated-off touch,
  counter deferred; unregistered index = a LOUD plain Error,
  unreachable-by-construction, marker-discipline decision deferred to the
  counting increment) → identity `undescribe-steps`. AR-3 CONSIDER ×6 and AR-4
  CONSIDER ×5, all resolved (the AR-4 verified the wrap BY EXECUTION: vm
  completion values, register-first under directives AND interleaved imports,
  method-call `this`, adversarial quote/backtick text — no injection surface).
  T1-for-branchless-builders DECLINED with rationale (T1 lands when a builder
  gains logic — the standing pattern decision for the ~19 builders to come).

## The next increment (when the human resumes building)

**Declarations + binding lifecycle + scope events (script/block)** — the ruled
order's next entry (README § The sandbox cadence: plumbing → statements ✓ → THIS
→ identifiers/literals/operators → templates → calls/this/new/define → loops
(counting + caps) → functions → conditionals/try → describe depth + VR edges →
config matrix → error channel → coercion legs). Its suite targets:
`events-binding.test.ts` (7 skipped rows — TDZ declare/initialize/available
bursts, var/function/param lifecycles per the spec, the read→resolve pairing,
the assignment dual-view — NOTE: the param row needs call-entry machinery the
ruled order defers to the functions increment, and the read→resolve boundary
against the identifiers/literals increment is AR-3's to adjudicate; SOME rows
may stay skipped here too), `events-scopes.test.ts` (6 rows — block
create/enter, per-iteration for-scopes need loops so SOME rows may stay, declare
bursts — NOTE: no committed row pins the SCRIPT scope's own lifecycle; if the
increment claims script scopes, write that row per DEV.md step 5, announced),
`transform.test.ts:9` (the variables gate-off row). Known machinery: the
variableKinds PRE-WALK (a light second traversal BEFORE the instrumenting pass —
note `instrument.ts`'s seen-set comment: a pre-walk via @babel/traverse ATTACHES
parent references, which is exactly why the with-walk carries its guard) +
`runtime/scope-stack.ts` (transported per the README map) + the declare burst +
the resolve-event pairing (the split's value carrier — first ResolveEvents!).
AR-3 at the increment's first un-skip; AR-4 before each commit; grow the sandbox
(scopes toggles + whatever the steps table needs) and end at its 🔍. One
increment at a time; the 15-step DEV.md cycle per un-skip.

## Dev-server operations (hard-won, all measured this campaign)

- **Launch**:
  `node node_modules/vite/bin/vite.js --config src/lib/study-lenses/evaluators/lib/step-instrumentation/vite.sandbox.config.ts`
  then open `/evaluators/lib/step-instrumentation/sandbox.html` (port 5173
  unless siblings hold it — this campaign consistently landed on 5175). **Use
  the local binary, never bare `npx vite`**: with the transitive vite bin-link
  missing, npx silently fetched a global vite@8/rolldown that crashes under node
  v20.11 [measured 2026-09-11].
- The config's three deviations from the run/intercept byte-pattern, each with
  an in-file WHY: `optimizeDeps.include: ['@babel/standalone']`; a PRIVATE
  `cacheDir` (`node_modules/.vite-step-instrumentation`) — sibling vite
  servers + sibling `npm install`s CLOBBER the shared default cache [measured:
  the pre-bundle vanished twice mid-checkpoint]; and
  `Cross-Origin-Resource-Policy: same-origin` beside COOP/COEP (WebKit refuses
  worker loads without it; the script-axis page driver set the same header for
  the same reason — that spike was pruned 2026-09-16, its text recoverable at
  `git show 42dfb909^:.planning-handoffs/engine-script-axis/s15-drive-built-page.mjs`).
- **A sibling `npm install` mid-session is survivable but hostile**: wait for it
  (`ps aux | grep "npm install"`), never run your own concurrently, expect bin
  links and `.vite*` caches to churn, restart the dev server after.
- The WebKit page-drive probe (reusable): a ~20-line playwright script launching
  `webkit`, `goto` the page, click `#run`, read `#settlement` + `#stepsBody tr`
  count — import playwright by ABSOLUTE path
  (`<repo>/node_modules/playwright/index.mjs`); WebKit build 2272 is installed
  in `~/Library/Caches/ms-playwright/`.

## Still binding, absorbed from the Phase-0 launch (adapted where noted)

- **Standing, every step**: the tree is LIVE — your baselines are your own
  (repo-facts at step 0, diff against § State). Pathspec commits per DEV.md §
  Shared-worktree git mechanics: `git status --short -- <paths>` first, co-dirty
  = ask, stage+commit so the pathspec follows `--` with LITERAL paths (the
  commit-pathspec hook rejects variables and heredoc-fed messages — write the
  body to a file and use `git commit --no-verify -F <file> -- <literal paths>`),
  `--no-verify` with per-file checkpoints run yourself (`npx eslint <file>` for
  .ts; `npx markdownlint-cli2 --no-globs "<file>"` for .md; `prettier --check`
  before any `--write`). Announce every commit (full SHA + message). Every
  repo-state claim carries `[measured:]`/`[read:]`/`[relayed:]` — yours AND
  every reviewer prompt you dispatch. The settings line on every commit:
  `work: software - twin-doc: machine + user + data - ceremony: full (HR-13) - prospective`.
  Append the SHA union (§ State's form) to every body.
- **Out of scope (binding, unchanged)**: the tracer evaluator unit — envelope,
  spec widening, settlement mapping, enrichment, engine wiring, entwineability
  delivery, the region-root touches 1–4 (pre-authorized but deferred to that
  unit's 0.3; enumeration in KLVE-LEDGER § Rulings of record) and every
  `TRACER`-gated row; any lens work; the Aran/semantics tracer (klve-097's legs
  do not reverse its later-deep-tracer status); the deprecated region; any push
  (human-gated, and AR-5 is owed first); editing the quarry or the original
  (read-only); the banked `writing-evaluators-on-the-engine` skill (ruled NOT
  authored; only a fresh explicit human instruction reopens it). DISCHARGED
  since the launch wrote its list: the `@babel/standalone` package.json deferral
  (landed at `5a4af8cf`, human-approved) and the discriminant-helper obligation
  (landed at `29bd6b8c`).
- **Reuse discipline**: transports are high-fidelity copy-then-adapt, never
  simplified; Kelley van Evert's attribution rides every ported file's header
  (klve-072's two credits); the quarry, the original app, and the semantics
  lineage (`src/lib/embody/lib/evaluating/trace/semantics/` — prepare/ is the
  LIVE seam source, the orphaned configuring/ copy is NOT) are READ-ONLY.
- **The sandbox cadence** (ruling 9, verbatim frame): every feature increment is
  ONE language feature end-to-end — instrument it → its config toggle(s) in the
  page → its emitted data inspectable → its own 🔍 (named action, named expected
  observation) → its differential + native rows green. Panel growth per ruling 9
  (the steps table ✓ landed · the value/scopes/logs inspector — PENDING, arrives
  with declarations/describe increments · the INSTRUMENTED-SOURCE view ✓
  landed). 🔍-bearing increments never fan out. The differential rows
  (differential.test.ts, 9 skipped) start landing per-feature once their
  features exist; the committed fixture oracle
  (tests/fixtures/klve-differential.json) regenerates ONLY as a deliberate act
  (it is in .prettierignore so regeneration diffs carry only real reference
  drift).

## Deferral lists, absorbed from the gate record (unchanged, still gated)

- **TRACER-gated rows** (the tracer evaluator unit's Phase 0 inherits these):
  klve-020 (wrapper max layering) · klve-062 (RecordFunction Promise contract) ·
  klve-073 (kind envelope) · klve-074 (entwineable delivery; migration half
  LANDED) · klve-076 (halt author + envelope-side failure half) · klve-116
  (frozen ast record) · klve-117 (the maxIterations / always-splice **FLAG** —
  the unit's one raised flag; the region-sentence amendment stays ruling-gated)
  · klve-123 (post-`await` collection window).
- **P1-gated row**: klve-097 (`P1:coercion-legs`) — differential spine first,
  per ruling 6.
- **D-numbered contract deferrals**: D1–D8 in DOCS.md § Decisions (each an
  absence named in the contract).
- **Governance note**: this unit's data-model.md is the repo's SECOND data-twin
  instance — DEV.md's twin-doc revisit trigger fires; the human may fold that
  review into any later governance pass (no action owed by this workstream).

## Module map (what exists on disk vs the README's end-state map)

Everything in README § What lives here exists EXCEPT (all named there as Phase-1
landings): `expand-shorthand.ts` ✓ / `fill-defaults.ts` ✓ / `verify-options.ts`
✓ / `options-schema.ts` ✓ / `derive-capture-plan.ts` ✓ / `mint-node-path.ts` ✓
landed this campaign; still to land: `runtime/events/` beyond its first builder
(~19 more), `runtime/represent-value.ts` implementation (stub),
`runtime/describe.ts` implementation (stub), `runtime/compute-coercion.ts`,
`runtime/scope-stack.ts`, `runtime/read-cap-trip.ts` implementation (stub),
`undescribe.ts` implementation (stub). The sandbox five are landed and mapped.
`babel-standalone.d.ts` never lands (superseded, DOCS § Decisions).
