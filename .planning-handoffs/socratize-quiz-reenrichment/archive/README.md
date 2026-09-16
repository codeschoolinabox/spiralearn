# archive — the quiz lens's superseded plan files

Three plan files that lived in `~/.claude/plans/` and drove the quiz lens's
Phase 0 and Phase 1 wave 0. They are archived here **verbatim, unedited**, and
their home-directory originals were tombstoned when this workstream was
mothballed on 2026-09-16.

⚠ **Why they are copied into the repo rather than simply deleted.** `~/.claude/`
is **not a git repository**
`[measured: git -C ~/.claude rev-parse --is-inside-work-tree → "fatal: not a git repository"]`,
so overwriting those files in place would have been **irrecoverable**, and a
tombstone promising `git show` recovery would have been a false claim.
Committing them here first is what makes each tombstone's recovery command work
— the content is now in this repository's history permanently, so each
tombstone's recovery command is true rather than aspirational.

**These are superseded. Do not plan from them.** The single live resumption
document is [`../QUIZ-LENS-MOTHBALL.md`](../QUIZ-LENS-MOTHBALL.md).

| file                     | was                                                       | why it is superseded                                                                                                                                                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PHASE0-PLAN.md`         | `~/.claude/plans/you-will-build-the-fuzzy-cosmos.md`      | Phase 0's plan and its RESUMPTION POINT. Phase 0 is **committed at `3dea9800`** and approved. ⚠ Its § "Phase 1 shape" carries an **OLD wave list in the same `U1`…`U10` namespace**, where `U1` is `lib/pending.ts` rather than `lib/build-quiz.ts`. Every `U` label in it means a different unit than the mothball doc's. |
| `PHASE1-LAUNCH-BRIEF.md` | `~/.claude/plans/quiz-lens-phase1-launch.md`              | The Phase 1 launch prompt. Its wave DAG, oracle-edge table, `.oracle-staged` rule and hard constraints were **absorbed verbatim** into the mothball doc. ⚠ Several of its measured claims were **disproved** during execution — see below.                                                                                 |
| `PHASE1-WAVE0-PLAN.md`   | `~/.claude/plans/read-and-follow-…-encapsulated-swing.md` | Wave 0's approved plan. `U0a` is committed at `5d58aa60`; the plan's own "move the suite whole" instruction was **corrected by ruling R-P1-5**.                                                                                                                                                                            |

## Claims in these files that execution disproved

Recorded here because someone reading an archived plan will otherwise re-adopt
them. All were measured during the session of 2026-09-11.

- **`PHASE1-LAUNCH-BRIEF.md` — the peer-red warning is false.** It states that
  `orchestrate/rail/tests/derive-caption.test.ts` and
  `orchestrate/tests/index.test.tsx` were live-red from a peer, and reasons that
  a red `orchestrate/` test after `U0a` is probably theirs. Neither was failing;
  `orchestrate/lib/validating/` measured fully green. The inference **inverts**.
- **`PHASE1-LAUNCH-BRIEF.md` — the prettier warning is too broad.** It says
  `prettier --check` over a directory glob errors on all eight `.oracle-staged`
  files. A **bare directory** is clean; only an explicit `*` glob fails.
- **`PHASE1-LAUNCH-BRIEF.md` — the amendment site list is incomplete.** It names
  six sites and warns "do not trust this list either". Correctly: the real set
  was 12 sites across 8 files, and two of the additions were found by AR-1
  rather than by census.
- **`PHASE1-WAVE0-PLAN.md` — "move the suite whole" is wrong.** It reached that
  by measuring **embody** imports (31 leaf test files) and carrying the
  permission across to **language levels**, a separately worded and un-widened
  charter bar. Ruling R-P1-5 split the suite 13 / 5 instead.
- **`PHASE1-WAVE0-PLAN.md` — the "branded `NodePath`" reason is wrong.**
  `NodePath` is a plain `string` alias in embody. The conclusion it supported
  (the leaf's mirrors import acorn only) holds; the stated reason does not.
- **Every baseline number in all three files is stale.** The repo-wide
  failing-file count moved 8 → 9 → 12 → 8 within a single session, with the
  _identities_ churning too.
