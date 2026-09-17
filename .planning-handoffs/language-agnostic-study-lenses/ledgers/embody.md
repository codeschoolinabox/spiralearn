# `embody` — the campaign's fidelity ledger

Scope: every authored artifact that moves, splits, is reworded, or is left
dangling because of work under `src/lib/study-lenses/embody/` during Track A —
the transport (pass 1, landed), the shell split (pass 2, unit 1), the JS
module's docs (pass 3, unit 2) — and the records about that work (commit bodies,
this brief, foreign handoffs) where they need correcting or enumerating.
Discipline:
[DEV.md § Documentation migration discipline](../../../DEV.md#documentation-migration-discipline)
— transport is verbatim by default; every omission, merge or reword is a row; an
empty mechanical listing never discharges a row.

Two rules taken from
[FIDELITY-METHOD.md § Columns](../../lens-migration/FIDELITY-METHOD.md#columns):
an empty **discharged by** cell means the row is OPEN, on any disposition;
`dropped` requires the human's sign-off. The column set, the disposition set and
the gate set below are this campaign's own, not the lens-migration method's (its
pass-banner, walked and found machinery is that campaign's).

Columns: `#` · item · baseline location · quoted words · disposition ·
discharged by · gate.

Dispositions (closed set): `kept verbatim` · `moved → <file § heading>` ·
`parked (U6)` · `reworded (why)` · `corrected (why)` — for a record that is
wrong and immutable, corrected here · `noted (why)` — a fact about the tree that
moves no artifact · `dropped (why; human sign-off)`.

Gates (closed set): `AR-5 #n` · `U<n>` (the unit whose commit closes the row) ·
`human` · `peer` (the `lib/scheming/` session). A gate names who can close the
row; an empty _discharged by_ says it is still open.

## Pass 1 — the transport (commit `6a981589`)

Baseline `c9bb5bf036024be3c88efe1556d069a096005e25` (the commit before the
move); result `6a981589462cc9fb5d0e48319e211bcb02b17ed6`. Human ruling
2026-09-16 (plan mode): the JS region moves to `embody/js/` as one
semantically-null commit before Phase 0; the twins move with it.

| #   | item                                                                                                                                                                                                                                                                                                                                                                        | baseline location                                                     | quoted words                                                                                                 | disposition                                                                                                                                                                                                                                                                 | discharged by                                                                                                                                                   | gate    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | the whole region: 36 tracked files (13 implementers, `index.ts`, `types.ts`, `lifecycle-phase-order.ts`, `sandbox.html`, `README.md`, `DOCS.md`, `notional-machine.md`, `data-model.md`, 15 tests)                                                                                                                                                                          | `src/lib/study-lenses/embody/**` at `c9bb5bf0`                        | —                                                                                                            | `moved → src/lib/study-lenses/embody/js/**` (the whole tree, same names one directory down); 28 files byte-identical (R100)                                                                                                                                                 | `6a981589` — `git show -M --name-status --format= 6a981589 \| grep -c '^R100'` → 28                                                                             | AR-5 #1 |
| 2   | outward relative references inside 8 moved files: `README.md` (6 links), `DOCS.md` (3), `notional-machine.md` (5), `types.ts` (1 import + 2 comments), `index.ts` (1), `derive-tokens.ts` (1), `tests/derive-ast.test.ts` (1), `tests/derive-tokens-defect.test.ts` (1)                                                                                                     | the same files at `c9bb5bf0`                                          | e.g. ``[`../lib/scanning/`](../lib/scanning/README.md)``                                                     | `reworded (one ../ deeper — path only; prettier re-wrapped README.md, DOCS.md, notional-machine.md)`                                                                                                                                                                        | `6a981589` — R093 (README.md), R096 ×3, R098 ×2, R099 ×2; `git show c9bb5bf0:src/lib/study-lenses/embody/README.md \| grep -oE '\]\(\.\./[^)]*\)' \| wc -l` → 6 | AR-5 #1 |
| 3   | every reference to a moved file from outside the region: 137 files (evaluators 20, evaluators-deprecated 11, lenses 38, lib 45, orchestrate 23)                                                                                                                                                                                                                             | listed by `git show -M --name-status --format= 6a981589 \| grep '^M'` | `embody/types.js`, `embody/index.js`, `embody/lifecycle-phase-order.js`, doc links, two absolute prose paths | `reworded (path only: embody/ → embody/js/; 21 files re-wrapped by prettier — measured before the commit by running prettier --list-different over the changed .ts/.tsx/.md paths, not reproducible after it; 7 trailing commas on split import lists)`                     | `6a981589` — word-diff non-path tokens: `StageCause`, `NodePath`, `LifecyclePhaseName`, `ScopeVariable` gaining a comma                                         | AR-5 #1 |
| 4   | `6a981589`'s body, three wrong numbers (immutable)                                                                                                                                                                                                                                                                                                                          | `git show -s --format=%B 6a981589`                                    | "similarity 96–99%" · "20 markdown documents" · "4 sandbox.html pages"                                       | `corrected (measured by AR-5 #1 and re-derived: README.md is R093; 16 markdown documents among the 137 outside files — 20 counted the region's own four docs too, inside the region, of which data-model.md had no change at all; 5 sandbox.html pages, 3 live + 2 quarry)` | `e7b2ae27` (this ledger and its commit body)                                                                                                                    | AR-5 #1 |
| 5   | `src/lib/study-lenses/lib/scheming/reading/README.md` lines 328, 369, 706 and `reading/data-model.md` line 21 — links into the old root                                                                                                                                                                                                                                     | those files                                                           | ``[`../../../embody/types.ts`](../../../embody/types.ts)``                                                   | `kept verbatim` — dangling; `lib/scheming/` is isolated and untouched (standing ruling); the peer re-points them                                                                                                                                                            |                                                                                                                                                                 | peer    |
| 6   | `src/lib/study-lenses/lenses/agent-lenses.concept.md` lines 28, 35, 85, 197, 228, 231, 232, 238                                                                                                                                                                                                                                                                             | that file                                                             | `../embody/lib/evaluating/intercept/`, `../embody/language-levels/just-enough-javascript/generator/`         | `kept verbatim` — already dangling at baseline (paths the region never held; the author meant the legacy `src/lib/embody/` tree)                                                                                                                                            | enumerated here — a baseline defect, not a transport loss; whether to re-aim them at the legacy tree is the human's                                             | human   |
| 7   | `src/lib/study-lenses/lenses/debug-props/types.ts` line 10 — JSDoc prose naming the old root                                                                                                                                                                                                                                                                                | that file                                                             | "contract in ../../embody/types.ts"                                                                          | `kept verbatim` — prose, not an import; re-resolves to the shell's `types.ts` once unit 1 writes it; unit 3 (`lenses/`) decides its wording                                                                                                                                 |                                                                                                                                                                 | U3      |
| 8   | `.planning-handoffs/spellme/EMBODY-FLAGS.md` line 188 (foreign campaign) and `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` line 47 (quarry prose)                                                                                                                                                                                  | those files                                                           | relative link / prose path to the old root                                                                   | `kept verbatim` — outside the campaign's scope; reported, not edited                                                                                                                                                                                                        |                                                                                                                                                                 | human   |
| 9   | absolute references outside scope: `spiralearn/frogramming-and-vibetoading/study-lenses.md`, `spiralearn/welcome-to-frogramming/study-lenses.md` (GitHub URLs), `START-HERE-paren-truth-followups.md` lines 180, 229, 251, 289, 372 (229 and 289 are now two `check:governance` advisories), `DEV.md` line 1998                                                             | those files                                                           | `src/lib/study-lenses/embody/...`                                                                            | `kept verbatim` — out of scope (curriculum docs, a foreign handoff, governance); the human decides. Rule: dated handoffs and mothballed records elsewhere (`.planning-handoffs/**`, `src/lib/embody/**/.handoff/`) keep the path they describe and are not enumerated       |                                                                                                                                                                 | human   |
| 10  | the quarry's two `sandbox.html` pages (`evaluators-deprecated/{intercept,run}/sandbox.html`)                                                                                                                                                                                                                                                                                | those files                                                           | `import embody from '../../embody/index.ts'`                                                                 | `reworded (path only — one step past the ruling's list of 9 .ts files)`                                                                                                                                                                                                     | `6a981589`; the human may still veto                                                                                                                            | human   |
| 11  | the brief's own link at § Phase 0 (`TRACK-A-LAUNCH.md`, the `embody/js/` row)                                                                                                                                                                                                                                                                                               | `.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md` | `[embody README § Glossary](../../src/lib/study-lenses/embody/README.md#glossary--region-terms)`             | `reworded (path only → .../embody/js/README.md#...; broken by the move, unenumerated in 6a981589 — AR-5 #1 concern 1)`                                                                                                                                                      | `e7b2ae27`                                                                                                                                                      | AR-5 #2 |
| 12  | the brief's sentences now false under the transport ruling — § Phase 0 "code moves in wave 1", "Moves in wave 1", the "Unit 1's 0.1 is a split" paragraph, the twin-ask bullets, the "Gates … not yet ruled" sentence; § Refactor shape "git mv + …", "move the JS files late (wave 1)"; § Your record "`ledgers/` opens at unit 1's 0.1 split"; every `embody/<file>` path | the same file                                                         | as quoted                                                                                                    | `kept verbatim` + the dated "Rulings recorded after launch" note beside the § Decisions table names each and states that this ledger's § Pass 2 governs unit 1 (a brief is a handoff; its history stays readable)                                                           | `e7b2ae27` (first form), the commit that lands this revision (the complete list)                                                                                | AR-5 #2 |
| 13  | `src/lib/study-lenses/embody/` between the transport and unit 1: no `README.md`, no `DOCS.md`; `embody/js/README.md` is still titled `# embody` and describes the whole factory                                                                                                                                                                                             | the tree at `6a981589`                                                | "# embody" / "this region"                                                                                   | `noted (ruled, time-boxed — AR-5 #1 concern 4: unit 1 writes the shell's docs; unit 2 edits the JS docs; no worker is briefed against embody/js/README.md before unit 2 lands)`                                                                                             | unit 1's commit (shell docs) and unit 2's commit (JS docs)                                                                                                      | U1, U2  |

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

**AR-4 over transport-shaped commits — proposed, unruled** (AR-5 #1 concern 3):
the transport's `AR-4 n/a` was honest by trigger and let three wrong numbers
into an immutable body. Proposed practice for wave 1's transport-shaped commits
(the `embody()` rewire, any `git mv`): `ar-4` runs over the drafted commit body,
this ledger and the rename post-condition before the commit lands, and every
published number is derived by running the published string after the body is
written. Adopted as the plan's default; the human may confirm or strike it per
commit.

**The scaffolding gate set — open human ruling** (AR-5 #2 concern 4): the four
pre-flight commits declare
`ceremony: full (AR-1 n/a, AR-2 n/a, AR-3 n/a, AR-4 n/a)` and name AR-5 over the
SHA list as their gate. `full` is the human's; the parenthetical is the
authoring agent's reading of [DEV.md § ceremony](../../../DEV.md#ceremony)'s
docs-only precedent, thinner than that precedent (which fires AR-1 on each
documentation commit-group and AR-2 where a structural artifact is among the
changed files), and was never stated by the human. Until the human rules —
"scaffolding commits in `.planning-handoffs/` run AR-5 only, my call", or the
precedent's set — later scaffolding commits in this directory carry this
paragraph's pointer, and the human may order `ar-1` over this ledger and the
brief's note before unit 1 opens.

## Pass 2 — the split (unit 1, `embody/` shell) — OPEN

**Unit 1's scope, stated once (the brief's § Phase 0 "split" paragraph is
superseded; where the two differ, this section governs):** unit 1 writes the
shell's own `src/lib/study-lenses/embody/README.md`, `types.ts`, `DOCS.md` and
`tests/type-contracts.test.ts`, and adds rows here. It moves no JS content: the
JS docs and twins already live in `embody/js/` (pass 1) and stay physically
there until unit 2 edits them. Orchestrate-bound content is **parked for unit
6**, one row each with disposition `parked (U6)` and an empty _discharged by_:
[`embody/js/README.md` § The build](../../../src/lib/study-lenses/embody/js/README.md#the-build)
steps 3–4 (gate, attach), the glossary entries _phase accessibility_, _fit /
attachment_, _Gateable_, _Embodiment — the Facts plus the five phase payloads_;
[`embody/js/DOCS.md` § Execution phases](../../../src/lib/study-lenses/embody/js/DOCS.md#execution-phases)
phase 3 "Gate and attach", the `ROS`/`FIT` data-flow nodes, E4's lens-ref half;
the twins' study-layer sentences.

## Pass 3 — the JS module's docs (unit 2) — OPEN

Baseline pinned to `6a981589:src/lib/study-lenses/embody/js/README.md`,
`…/DOCS.md`, `…/notional-machine.md`, `…/data-model.md` (AR-5 #1 concern 4) —
never to whatever unit 1 leaves. The region's `human ruling` citations each get
a row at unit 2 (kept, moved, or parked — never dropped without the human):
`[measured: git grep -o -i "human ruling" -- src/lib/study-lenses/embody | wc -l → 57]`,
`[measured: git grep -i "human ruling" -- src/lib/study-lenses/embody | wc -l → 56]`,
`[measured: git grep -l -i "human ruling" -- src/lib/study-lenses/embody | wc -l → 10]`.

## Rulings this ledger carries until their end-state home exists

Per [DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) a ruling
rides the campaign's durable artifact until its home is written; the closing
commit body enumerates what went where. **The clock:** plan-mode rulings are
dated 2026-09-16; the pre-flight ruling is stamped 2026-09-17 in `b8458e10`'s
body (the session's UTC clock) and fell on the same local evening — the commits'
author dates are 2026-09-16 local (`git log --format=%ad --date=iso-local`).
Grep both dates.

- (human ruling 2026-09-16, plan mode) Reshaped spines keep their prior contract
  under a renamed `Legacy*` alias tagged deprecated, consumers re-pointed
  name-only in the same 0.3 commit, so every Phase-0 commit stays at the
  nine-error tsc baseline. First binds at unit 3. Intended home: the
  `@deprecated` JSDoc on each `Legacy*` alias in the spine's `types.ts` — the
  ruling expires with the alias at wave 2's close.
- (human ruling 2026-09-16, plan mode) The JS embody region is transported to
  `embody/js/` before Phase 0, twins included. Landed: `6a981589`. Home: the
  shell README states the layout in present tense at unit 1.
- (human ruling 2026-09-16, plan mode) Six Phase-0 human gates, one per unit. A
  process ruling: this ledger and the brief's note are its home for the
  campaign; the closing commit body enumerates.
- (human ruling 2026-09-16, plan mode) The read-only quarry
  `evaluators-deprecated/` receives path-only import re-points. Landed:
  `6a981589`.
- (human ruling 2026-09-17 UTC — 2026-09-16 local) Foreign dirt is
  report-and-proceed — "ignore other peer sessions and their docs. proceed".
  Recorded in `b8458e10`. A process ruling; home as above.
- (human ruling 2026-09-16) The falsification gate is closed: SICP Scheme is
  chosen. Recorded on the first Phase-0 commit body (unit 1), as the brief
  directs; intended end-state home: `embody/scm/README.md` at wave 3.

## Verification

Each command below was run after this revision was written, from the repository
root, and its output recorded beside it; re-run before relying on a number.

- `git show -M --name-status --format= 6a981589 | cut -f1 | sort | uniq -c` →
  `137 M`, `1 R093`, `3 R096`, `2 R098`, `2 R099`, `28 R100`.
- `git ls-files src/lib/study-lenses/embody | cut -d/ -f5 | sort | uniq -c` →
  `36 js`.
- `git grep -lE '(\.\./)+embody/' -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | xargs grep -lE '\.\./embody/(README|DOCS|types|index|lifecycle-phase-order|data-model|notional-machine)' | grep -v embody/js`
  → four files: `src/lib/study-lenses/lenses/debug-props/types.ts` (row 7),
  `src/lib/study-lenses/lib/questioning/quizzing/LOSS-LEDGER.md` (a four-level
  `../../../../embody/index.js` — the legacy `src/lib/embody/` tree, not this
  region: the grep does not resolve depth, so this hit is a false positive), and
  the two `lib/scheming/reading/` files (row 5). The `agent-lenses` references
  (row 6) name paths outside that file-name list and are not matched.
- `grep -oE '\]\(\.\.?/[^)#]+' .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | sed 's/^](//' | sort -u | while read -r p; do test -e ".planning-handoffs/language-agnostic-study-lenses/$p" || echo "MISSING $p"; done`
  → no output (every relative link target in the brief exists).
- `git grep -n 'study-lenses/embody/' -- START-HERE-paren-truth-followups.md | cut -d: -f2 | tr '\n' ' '`
  → `180 229 251 289 372`.
