# `embody` — the campaign's fidelity ledger

Scope: every authored artifact that moves, splits, or is reworded under
`src/lib/study-lenses/embody/` during Track A — the transport (pass 1, landed),
the shell split (pass 2, unit 1), and the JS module's docs (pass 3, unit 2).
Discipline:
[DEV.md § Documentation migration discipline](../../../DEV.md#documentation-migration-discipline)
— transport is verbatim by default; every omission, merge or reword is a row; an
empty mechanical listing never discharges a row.

Two rules taken from `.planning-handoffs/lens-migration/FIDELITY-METHOD.md` §
Columns: an empty **discharged by** cell means the row is OPEN, on any
disposition; `dropped` requires the human's sign-off. The column set and the
disposition vocabulary below are this campaign's own (the plan's), not the
lens-migration method's.

Columns: `#` · item · baseline location · quoted words · disposition ·
discharged by · gate. Dispositions (closed set): `kept verbatim` ·
`moved → <file § heading>` · `parked (U6)` · `reworded (why)` ·
`dropped (why; human sign-off)`.

## Pass 1 — the transport (commit `6a981589`)

Baseline `c9bb5bf036024be3c88efe1556d069a096005e25` (the commit before the
move); result `6a981589462cc9fb5d0e48319e211bcb02b17ed6`. Human ruling
2026-09-16 (plan mode): the JS region moves to `embody/js/` as one
semantically-null commit before Phase 0; the twins move with it.

| #   | item                                                                                                                                                                                                                                                                             | baseline location                                                     | quoted words                                                                                                 | disposition                                                                                                                                                                                    | discharged by                                                                                                           | gate             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 1   | the whole region: 36 tracked files (13 implementers, `index.ts`, `types.ts`, `lifecycle-phase-order.ts`, `sandbox.html`, `README.md`, `DOCS.md`, `notional-machine.md`, `data-model.md`, 15 tests)                                                                               | `src/lib/study-lenses/embody/**` at `c9bb5bf0`                        | —                                                                                                            | `moved → src/lib/study-lenses/embody/js/**`; 28 files byte-identical (R100)                                                                                                                    | `6a981589` — `git show -M --name-status --format= 6a981589 \| grep -c '^R100'` → 28                                     | AR-5 #1 CONSIDER |
| 2   | outward relative references inside 8 moved files: `README.md` (5 links), `DOCS.md` (3), `notional-machine.md` (5), `types.ts` (1 import + 2 comments), `index.ts` (1), `derive-tokens.ts` (1), `tests/derive-ast.test.ts` (1), `tests/derive-tokens-defect.test.ts` (1)          | the same files at `c9bb5bf0`                                          | e.g. ``[`../lib/scanning/`](../lib/scanning/README.md)``                                                     | `reworded (one ../ deeper — path only; prettier re-wrapped README.md, DOCS.md, notional-machine.md)`                                                                                           | `6a981589` — R093 (README.md), R096 ×3, R098 ×2, R099 ×2                                                                | AR-5 #1          |
| 3   | every reference to a moved file from outside the region: 137 files (evaluators 20, evaluators-deprecated 11, lenses 38, lib 45, orchestrate 23)                                                                                                                                  | listed by `git show -M --name-status --format= 6a981589 \| grep '^M'` | `embody/types.js`, `embody/index.js`, `embody/lifecycle-phase-order.js`, doc links, two absolute prose paths | `reworded (path only: embody/ → embody/js/; 21 files re-wrapped by prettier, 7 trailing commas on split import lists)`                                                                         | `6a981589` — word-diff non-path tokens: `StageCause`, `NodePath`, `LifecyclePhaseName`, `ScopeVariable` gaining a comma | AR-5 #1          |
| 4   | `6a981589`'s body, three wrong numbers (immutable; corrected here)                                                                                                                                                                                                               | `git show -s --format=%B 6a981589`                                    | "similarity 96–99%" · "20 markdown documents" · "4 sandbox.html pages"                                       | `reworded (why: measured by AR-5 #1 — README.md is R093; 16 markdown documents among the 137 (20 counts data-model.md, whose links did not change); 5 sandbox.html pages, 3 live + 2 quarry)`  | this ledger and the docs commit that adds it                                                                            | AR-5 #1          |
| 5   | `src/lib/study-lenses/lib/scheming/reading/README.md` lines 328, 369, 706 and `reading/data-model.md` line 21 — links into the old root                                                                                                                                          | those files                                                           | ``[`../../../embody/types.ts`](../../../embody/types.ts)``                                                   | `kept verbatim` — dangling; `lib/scheming/` is isolated and untouched (standing ruling); the peer re-points them                                                                               |                                                                                                                         | —                |
| 6   | `src/lib/study-lenses/lenses/agent-lenses.concept.md` lines 28, 35, 85, 197, 228, 231, 232, 238                                                                                                                                                                                  | that file                                                             | `../embody/lib/evaluating/intercept/`, `../embody/language-levels/just-enough-javascript/generator/`         | `kept verbatim` — already dangling at baseline (paths the region never held; the author meant the legacy `src/lib/embody/` tree)                                                               |                                                                                                                         | —                |
| 7   | `src/lib/study-lenses/lenses/debug-props/types.ts` line 10 — JSDoc prose naming the old root                                                                                                                                                                                     | that file                                                             | "contract in ../../embody/types.ts"                                                                          | `kept verbatim` — prose, not an import; re-resolves to the shell's `types.ts` once unit 1 writes it; unit 3 (`lenses/`) decides its wording                                                    |                                                                                                                         | U3               |
| 8   | `.planning-handoffs/spellme/EMBODY-FLAGS.md` line 188 (foreign campaign) and `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` line 47 (quarry prose)                                                                                       | those files                                                           | relative link / prose path to the old root                                                                   | `kept verbatim` — outside the campaign's scope; reported, not edited                                                                                                                           |                                                                                                                         | —                |
| 9   | absolute references outside scope: `spiralearn/frogramming-and-vibetoading/study-lenses.md`, `spiralearn/welcome-to-frogramming/study-lenses.md` (GitHub URLs), `START-HERE-paren-truth-followups.md` lines 229, 289 (now two `check:governance` advisories), `DEV.md` line 1998 | those files                                                           | `src/lib/study-lenses/embody/...`                                                                            | `kept verbatim` — out of scope (curriculum docs, a foreign handoff, governance); the human decides                                                                                             |                                                                                                                         | —                |
| 10  | the quarry's two `sandbox.html` pages (`evaluators-deprecated/{intercept,run}/sandbox.html`)                                                                                                                                                                                     | those files                                                           | `import embody from '../../embody/index.ts'`                                                                 | `reworded (path only — one step past the ruling's list of 9 .ts files; the human may veto)`                                                                                                    | `6a981589`                                                                                                              | AR-5 #1          |
| 11  | the brief's own link at § Phase 0 (`TRACK-A-LAUNCH.md`, the `embody/js/` row)                                                                                                                                                                                                    | `.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md` | `[embody README § Glossary](../../src/lib/study-lenses/embody/README.md#glossary--region-terms)`             | `reworded (path only → .../embody/js/README.md#...; broken by the move, unenumerated in 6a981589 — AR-5 #1 concern 1)`                                                                         | the docs commit that adds this ledger                                                                                   | AR-5 #1          |
| 12  | the brief's four sequencing sentences now false under the transport ruling (§ Phase 0 "code moves in wave 1", "Moves in wave 1"; § Refactor shape "git mv + …", "move the JS files late (wave 1)")                                                                               | the same file                                                         | as quoted                                                                                                    | `kept verbatim` + a dated rulings note added beside the § Decisions table that supersedes them (a brief is a handoff; its history stays readable)                                              | the docs commit that adds this ledger                                                                                   | AR-5 #1          |
| 13  | `src/lib/study-lenses/embody/` between the transport and unit 1: no `README.md`, no `DOCS.md`; `embody/js/README.md` is still titled `# embody` and describes the whole factory                                                                                                  | the tree at `6a981589`                                                | "# embody" / "this region"                                                                                   | `kept verbatim` — ruled, time-boxed (AR-5 #1 concern 4): unit 1 writes the shell's docs; unit 2 edits the JS docs. **No worker is briefed against `embody/js/README.md` before unit 2 lands.** | unit 1's commit (shell docs) and unit 2's commit (JS docs)                                                              | U1, U2           |

**Read-before-edit equivalence — proposed, unruled** (AR-5 #1 concern 5): the
137 outside files were rewritten by a resolver that resolved every relative
reference to its real target and rewrote only those landing in the region; every
changed line was reviewed in a dry-run log before the apply, and nullity was
proven by word-diff, `tsc` and both vitest projects at baseline. The invariant's
purpose (never edit what you have not understood — here the legacy-tree trap)
was met; its letter (read each file whole) was not. Whether "scripted path-only
rewrite + per-line dry-run review + semantic-null proof" is an accepted
equivalent is the human's ruling; until ruled, wave 1's rewire reads each file
it edits.

## Pass 2 — the split (unit 1, `embody/` shell) — OPEN

Rows are added at unit 1's 0.1. Orchestrate-bound content is **parked for unit
6**, one row each with disposition `parked (U6)` and an empty _discharged by_:
`embody/js/README.md` § The build steps 3–4 (gate, attach), the glossary entries
_phase accessibility_, _fit / attachment_, _Gateable_, _Embodiment — the Facts
plus the five phase payloads_; `embody/js/DOCS.md` phase 3 "Gate and attach",
the `ROS`/`FIT` data-flow nodes, E4's lens-ref half; the twins' study-layer
sentences. The text stays physically in the JS docs until unit 2 edits them;
unit 1 touches only the ledger and writes the shell's own `README.md`,
`types.ts`, `DOCS.md` and `tests/type-contracts.test.ts`.

## Pass 3 — the JS module's docs (unit 2) — OPEN

Baseline pinned to `6a981589:src/lib/study-lenses/embody/js/README.md`,
`…/DOCS.md`, `…/notional-machine.md`, `…/data-model.md` (AR-5 #1 concern 4) —
never to whatever unit 1 leaves. The 57 `human ruling` occurrences on 56 lines
in 10 files of the region
`[measured: git grep -o -i "human ruling" -- src/lib/study-lenses/embody | wc -l → 57; git grep -l -i … | wc -l → 10]`
each get a row at unit 2 (kept, moved, or parked — never dropped without the
human).

## Rulings this ledger carries until their end-state home exists

Per [DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) a ruling
rides the campaign's durable artifact until its home is written; the closing
commit body enumerates what went where.

- (human ruling 2026-09-16, plan mode) Reshaped spines keep their prior contract
  under a renamed `Legacy*` alias tagged deprecated, consumers re-pointed
  name-only in the same 0.3 commit, so every Phase-0 commit stays at the
  nine-error tsc baseline. First binds at unit 3. Home: the unit-3 commit body.
- (human ruling 2026-09-16, plan mode) The JS embody region is transported to
  `embody/js/` before Phase 0, twins included. Landed: `6a981589`. Home: that
  body; the shell README states the layout in present tense at unit 1.
- (human ruling 2026-09-16, plan mode) Six Phase-0 human gates, one per unit.
  Home: unit 1's commit body.
- (human ruling 2026-09-16, plan mode) The read-only quarry
  `evaluators-deprecated/` receives path-only import re-points. Landed:
  `6a981589`.
- (human ruling 2026-09-17) Foreign dirt is report-and-proceed — "ignore other
  peer sessions and their docs. proceed". Recorded in `b8458e10`.
- (human ruling 2026-09-16) The falsification gate is closed: SICP Scheme is
  chosen. Home: the first Phase-0 commit body (unit 1).

## Verification

Each command below was run after this file was written, from the repository
root, and its output recorded beside it; re-run before relying on a number.

- `git show -M --name-status --format= 6a981589 | cut -f1 | sort | uniq -c` →
  `137 M`, `28 R100`, `1 R093`, `3 R096`, `2 R098`, `2 R099`.
- `git ls-files src/lib/study-lenses/embody | cut -d/ -f5 | sort | uniq -c` →
  `36 js`.
- `git grep -lE '(\.\./)+embody/' -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | xargs grep -lE '\.\./embody/(README|DOCS|types|index|lifecycle-phase-order|data-model|notional-machine)' | grep -v embody/js`
  → four files: `src/lib/study-lenses/lenses/debug-props/types.ts` (row 7),
  `src/lib/study-lenses/lib/questioning/quizzing/LOSS-LEDGER.md` (a four-level
  `../../../../embody/index.js` — the legacy `src/lib/embody/` tree, not this
  region: the grep does not resolve depth, so this hit is a false positive), and
  the two `lib/scheming/reading/` files (row 5). The `agent-lenses` references
  (row 6) name paths outside that file-name list and are not matched.
