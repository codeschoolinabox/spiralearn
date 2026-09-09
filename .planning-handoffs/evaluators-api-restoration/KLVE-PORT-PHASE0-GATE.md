# klve instrumentation-port — the Phase-0 → Phase-1 gate record

> **GATE PASSED 2026-09-09** (human: "lgtm. proceed!") — § I rows klve-098–123
> are RATIFIED and the Phase-0 → Phase-1 transition is APPROVED; the ruling is
> recorded in KLVE-LEDGER § Rulings of record. A fresh Phase-1 session may
> launch from this file per § The Phase-1 pointer. The render-check offer was
> not taken.

Written at the human gate, 2026-09-09, by the Phase-0 session (Fable). Phase 0
of the migration half is COMPLETE per
[KLVE-PORT-PHASE0-LAUNCH.md](./KLVE-PORT-PHASE0-LAUNCH.md); this file is the
gate presentation a fresh Phase-1 session launches from. The two asks below were
put to the human and ruled as the banner records.

## What exists (the record)

The library's Phase-0 artifacts live at
`src/lib/study-lenses/evaluators/lib/step-instrumentation/`: README.md (the
contract), the three twins (notional-machine.md · data-model.md ·
ux/user-journeys.md — the recorded twin answer `machine + user + data`,
discharged), types.ts (the locked contract), DOCS.md (the architectural sketch),
8 throw-body stubs, runtime/ + runtime/events/ doc pairs, and the suite: **126
rows across 11 files — 3 live compile probes green, 123 committed skipped** —
with the committed differential oracle (tests/fixtures/klve-differential.json,
10 entries) and its generating probe.

**The unit's SHA list is the record — never a range** (shared worktree; foreign
commits interleave):

1. `fd494108` — 0.1 + 0.2: README + the three twins + container bullet
2. `aae52cbe` — the KLVE-LEDGER Path-B sweep (§ I rows, re-points,
   re-adjudications)
3. `64c9a3ee` — three ledger titles re-pointed to the authored suite
4. `ba657c79` — 0.3: types.ts, DOCS.md, stubs, the suite committed skipped, and
   the fixture oracle
5. `f133c186` — the ar-2 fix round (ResolvedNameFilter; the ResidualOptions
   route; diagram/realm repairs; range + finish rows)
6. `0480b34f` — the ar-2 re-verify's residue cleared (five wordings)
7. `c19e66e6` — the AR-5 fix round (klve-123; the oracle into .prettierignore;
   ledger cell repairs)

Every commit body carries its measured gates and the SHA-union paragraph; the
settings line throughout:
`work: software - twin-doc: machine + user + data - ceremony: full (HR-13) - prospective`.

## The AR trail (all resolutions recorded in KLVE-LEDGER § Rulings of record)

- **ar-1** (Design Challenge): three rounds — PAUSE → PAUSE → PROCEED; every
  resolution human-ruled (the Path-B bullet's dated parentheticals in §
  Rulings).
- **ar-2** (Architectural Sketch Challenge): PAUSE (2 blockers) → human "fix
  all" → fix round `f133c186` → SAME-reviewer re-verify **CONSIDER** (both
  blockers measured closed) → residue cleared `0480b34f` (the dated ar-2
  parenthetical in § Rulings).
- **AR-5** (Pre-Merge, pre-gate): PAUSE (1 blocker, 1 important, 4 minors) →
  human "fix all!" → fix round `c19e66e6` → SAME-reviewer re-verify **PROCEED**
  — open P0 rows measured ZERO; the loss lens over the ledger closes exactly;
  all 78 discharge-cell titles verbatim-present (the dated AR-5 parenthetical in
  § Rulings).
- AR-3/AR-4 do not fire at Phase 0 (no implementation exists).

A correction of record: `ba657c79`'s body claimed "prettier clean" over two
fixture files — false as measured; the correction rides `c19e66e6`'s body
(bodies are never amended).

## What the human is asked to rule at this gate

1. **Ratify the § I ledger rows klve-098–123** (26 rows) — added under close
   condition 2b's new-row device + HR-16; each row's disposition and discharge
   are in KLVE-LEDGER § I. klve-123 (added by the AR-5 fix round) records the
   post-`await` collection-window remedy as launch ruling 4's promised
   TRACER-gated row.
2. **Approve (or decline) the Phase-0 → Phase-1 transition.** Phase 1 then
   launches as a FRESH session from this file.
3. Optional: a 🔍 render check of the module's markdown (offered per the
   standing obligation; none fired during Phase 0 — no sandbox exists yet).

## Deferrals to carry (legal, listed per the launch's own bar)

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
  review into any later governance pass (no action owed by Phase 1).

## The Phase-1 pointer (execute NOTHING before gate approval)

- **Launch**: a fresh session, strongest tier (Fable-class; ar-N inherit the
  session model — never pass a `model` param). Read chain first: the governance
  router → AGENTS.principal.md → DEV.md sections on demand; then this file; then
  [KLVE-PORT-PHASE0-LAUNCH.md](./KLVE-PORT-PHASE0-LAUNCH.md) — its § Launch
  preconditions (the two outside-root read grants + step-0 verification), § The
  sandbox cadence, § Out of scope, and § Standing (binds every step — the step-0
  repo-facts re-measure, the SHA-union continuation, announce-every-commit, the
  settings line) all still bind — and [KLVE-LEDGER.md](./KLVE-LEDGER.md) §
  Rulings of record (never re-litigate a ruling).
- **Shape**: increment 0 = the sandbox plumbing on the ENGINE, light-case,
  running UN-instrumented code BEFORE any Babel work; then one language feature
  per increment, each ending at its own 🔍 checkpoint, per the launch doc's §
  The sandbox cadence (ruling 9). Un-skip suite rows per increment under the
  suite's per-feature file grouping (ruling 9's increment order); AR-3 fires at
  each increment's first failing test, AR-4 before each merge.
- **Owed obligations for the first un-skipping increments** (recorded):
  - The `@babel/standalone` dependency + package.json edit land with the FIRST
    importing code — a shared-configuration change, human-approved when it lands
    (the ledger's deferral bullet).
  - The AR-5 counter-proposal: replace the suite's structural `as` casts with a
    typed discriminant helper in `pipeline-harness.ts` (narrow on
    `semantics`/`category`/`event`), so un-skipped rows fail in tsc when the
    union shifts (the dated AR-5 parenthetical in § Rulings names this the first
    un-skipping increment's obligation).
- **Reuse discipline**: the transport sources and per-file lineage are in the
  module README (§ Attribution, § What lives here's "transported" notes, and §
  Correspondence) — copy high-fidelity, adapt minimally, never simplify; the
  quarry, the original app, and the semantics lineage are READ-ONLY.
- **Standing traps**: tsc's baseline is 13 foreign errors (aithor/local-llm
  files only — zero belong to this unit); the strays in the launch doc's list
  are never staged; pathspec commits always; the fixture oracle regenerates ONLY
  as a deliberate act (it is in `.prettierignore` so regeneration diffs carry
  only real reference drift).

## STOP

This session ends at this gate. The human holds the ratification ask, the gate
decision, and the render-check option.
