# Resumption index — every open thread in this repository

The one index of where each piece of work in this repository resumes: each entry
names its thread, the file and section to resume from, and at most one line of
what the thread is. Status, next steps, owed items, counts, SHAs and dates live
in each thread's own file, which wins over this index on any conflict, except
where an entry here says which of two files supersedes the other, or records,
with its source tag, a reading the thread's own file does not carry. A session
edits this file only when it opens or closes a thread. Paths under `~/.claude/`
and `~/Library/` exist on the human's machine only.

**Paths:** `scm/…` is `src/lib/study-lenses/languages/scm/…`; `languages/…` is
`src/lib/study-lenses/languages/…`; bare Scheme module names (`reading/`,
`skimming/`) are under `scm/lib/`; `lexing/` is under `scm/lib/lib/`; `read.ts`
is `scm/lib/reading/read.ts`.

**Before opening any handoff older than October 2026:** its governance routing
(the `AGENTS.principal.md` router, the `ar-1`…`ar-5` agents, commits on `main`,
`--no-verify`) is retired and today's `AGENTS.md` binds; JavaScript work moved
under `languages/js/` and the old quarry under `src/lib/embody--deprecated/`;
many `~/.claude/plans/*.md` files those handoffs cite are gone, leaving the
in-repo file as the only record.

## The order of work

The human's order: `~/.claude/plans/scm-build/campaign.md` § "⇒ STATE: CLOSED".

## Next: the refactor

- **The refactor — the study-lenses rebuild** —
  `~/.claude/plans/pasted-content-id-bbdc-you-start-virtual-rivest.md` §
  "RESUMPTION POINT", which points on to the plan file holding the live
  resumption point; its design target is
  `~/.claude/plans/study-lenses-mental-model.md`. The language-agnostic rebuild
  of `src/lib/study-lenses/`: every programming language on one pattern, and the
  human language — of the code and of the UI — part of the core. Where each
  directory stands, and what is still dark: `study-lenses-refactor/LEDGER.md`.
  Prior record: `~/.claude/plans/scm-build/governance-revision-close.md` (what
  changed in governance and what the refactor should know);
  `~/.claude/plans/orchestrator-rewrite-handoff.md`;
  `language-agnostic-study-lenses/TRACK-A-LAUNCH.md` and
  `language-agnostic-study-lenses/ledgers/embody.md` § "Rulings recorded here
  until their end-state home exists"; placeholder
  `language-agnostic-study-lenses/ORCHESTRATOR-REWRITE.md`. Still live: deferred
  🔍 replays in `src/lib/study-lenses/orchestrate/PHASE-1-CHECKPOINT-LEDGER.md`;
  at the snippet list, `~/.claude/plans/study-lenses-mental-model.md` § "Open
  questions", questions 13 to 17 — 15 for the prior art.

## The scm build — closed

- **The scm build** — `~/.claude/plans/scm-build/campaign.md` § "⇒ STATE:
  CLOSED" and § "LOG"; its rulings in § "Rulings — SCM-R". The Scheme
  embodiment, levels, evaluators and lenses; its open items for the human are in
  § "⇒ STATE: CLOSED".
- **S-eval's next session** —
  `~/.claude/plans/system-reminder-linked-sessions-now-humble-parasol.md` §
  "RESUMPTION POINT — PARKED (2026-11-16)". Wave 6, an evaluator picker for the
  evaluators bench, in `.worktrees/scm-eval`. Where it says "the parent" or
  "after the governance revision", `campaign.md` § "⇒ STATE: CLOSED" supersedes
  ("No live session"); with no parent live, PLAN-READY goes to the human — this
  index's reading, not a ruling.
- **Inputs for Scheme lens work** — `scheme-lens-migration/bench/protos/`
  (frozen, read-only) and `computational-thinking/LISP-LENSES-BANKED.md`.
- **The per-unit plans** in `~/.claude/plans/scm-build/`, each with open items
  for the human:
  - `s-levels-plan.md` § "Ledger" — the static levels.
  - `s-embody-plan.md` § "Successor session (S-embody 2 …)" — the embodiment.
  - `s-eval-plan.md` § "RESUMPTION POINT" — the evaluators.
  - `s-lens-plan.md` § "✅ CLOSED — S-lens session 10" — the see-the-tree lens.
- **Follow-ups in the scm parent's notes folder** —
  `~/Library/Application Support/Claude/side-session-notes/local_8d8f58f2-4114-4440-92be-9d821ab0a1ff/`:
  `read-stray-dot.md`, `skim-stray-dot.md`, `skim-datum-comment.md`. Reader and
  skimming follow-ups.

## Parked

- **`aithor-contract-proposals/`** — `SEQUENCING.md` § "Wave 2 is PAUSED (human
  ruling 2026-08-26)". The JEJ generator's contract proposals, possibly
  superseded [relayed: reader].
- **`computational-thinking/`** — `TAKE-1-RULINGS.md` (read before `RESUME.md`)
  § "⛔ The work is already committed, and ungoverned" and § "⚠ Three gates are
  open, not one". The new course's theory, committed ungoverned.
- **`editor-gutter-port/`** — `LEDGER.md` § "Pass banner"; `SPEC.md` § "⛔
  Execution gate". The editor/gutter port, blocked on `orchestrate-ux/`
  [relayed: reader].
- **`generator-occupant/`** — `FLAG-ast-not-barred-by-tokens-failure.md` §
  "Where to start". An unworked flag.
- **`position-vocabulary-sweep.md`** — § "Launch prompt". A sweep never
  launched; its paths moved [relayed: reader].
- **The docs-generator prototype** (outside the repo) —
  `~/.claude/plans/prototype-a-docs-generator-expressive-balloon.md` § "⛔
  MOTHBALLED 2026-10-20: docs-generator prototype. RESUMPTION POINT".
- **Campaigns only the auto-memory names** — their entries in the auto-memory
  index,
  `~/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/memory/MEMORY.md`:
  resizable dividers, the JEJ level, socratizing cluster B, the trace-debugging
  lens, the vibetoading governance exercise, the governance dedup assessment. No
  resumption file survives.

## Mothballed — each a full cold start from its own prompt

- **`orchestrate-ux/`** — `MOTHBALL.md` § "The resumption prompt (paste into a
  fresh session, strongest tier)", then § "4.1 WAKE-UP CHECKLIST".
- **`scanme/`** — `RESUME.md` § "THE RESUMPTION PROMPT — paste this into a fresh
  session". The scanme lens.
- **`socratize-quiz-reenrichment/`, the quiz lens** — `QUIZ-LENS-MOTHBALL.md` §
  "COLD-START PROMPT — paste this as the first message of a fresh session".
- **`socratize-quiz-reenrichment/`, the socratize lens** —
  `SOCRATIZE-LENS-MOTHBALL.md` § "The resumption prompt (paste into a fresh
  session, strongest tier)".
- **`spellme/`** — `RESUME-MOTHBALLED.md` § "The resumption prompt — paste this
  verbatim to restart the work". The spellme lens.
- **`lens-migration/`** — `MOTHBALL.md` § "THE RESUMPTION PROMPT — paste this
  into a fresh session".
- **`evaluators-api-restoration/`** (the klve port) —
  `KLVE-PORT-PHASE1-RESUME.md` § "The resumption prompt (paste into a fresh
  session, strongest tier)".

## Done, with items still open

- **`paren-truth/`** — `FOLLOW-ONS.md` § "F3 — a consumer for the spans
  (designed, not ported)" and § "F4 — `range` REQUIRED on published parse facts
  (standing flag L6): probably DON'T".
- **`embody-derivation-facts/`, `embody-partial-facts/`** —
  `embody-partial-facts/PHASE-0-RECORD.md`, its unbuilt follow-on (a CI guard
  for the tokenizer iteration hazard).
- **`engine-script-axis/`** — `PHASE1-LAUNCH.md`, which has no close record.
  Done; widening `ExecutionAxis` is a later unit [relayed: reader].
- **`evaluators-gate-halt-mappers.md`** — § "8. Execution record and CORRECTIONS
  (2026-09-09/10)". Executed; whether the `haltOrigin: 'engine'` arms are now
  exercised is unchecked [relayed: reader].
- **`governance-campaign-final-gate.md`** — § "Do these (any order, at your
  leisure)". Items 3, 4, 5b and 5c are the human's; items 1 and 2 are reported
  done and moot, though the file still shows them unchecked [relayed: reader].
- **`local-llm-lifecycle/`** — `BRIEF.md` § "THE PHASE-0 → PHASE-1 GATE: PASSED
  (human, 2026-09-02 — "proceed")". Phase 1 landed, but no close is recorded and
  its header still says "Status: OPEN" — to confirm [relayed: reader].
- **Child-process coverage** (outside the repo) —
  `~/.claude/plans/peppy-coalescing-quail.md`, top heading.
- **The governance restructure** (outside the repo) —
  `~/.claude/plans/governance-restructure-campaign.md` § "⇒ S11o" and § "Open,
  for the human".

## Superseded or finished — nothing to resume

- **The governance revision** — merged into main; its rulings are in HUMANS.md §
  Governance rationale.

- `scan-stepper/` — a tombstone; resume `scanme/`.
- `scheme-lens-migration/` — superseded by the scm build; its `RESUME.md` is
  history though it carries no banner saying so. Keep `bench/protos/`.
- `language-agnostic-study-lenses/RESUME.md`, `TRACK-A-LAUNCH.md` and
  `ORCHESTRATOR-REWRITE.md` — the study-lenses rebuild replaces them
  ([§ Next: the refactor](#next-the-refactor)); `TRACK-B-LAUNCH.md` — built by
  the scm build. Keep `TRACK-A-LAUNCH.md` and `ledgers/` as prior record, never
  design input.
- `study-lenses-embody-phase1.md`, `study-lenses-jej-level.md`,
  `study-lenses-phase1-entry.md` — deliverables exist; no closure banner.
- `study-lenses-phase0-2-keystone-contracts.md` — wave complete.
- Handoffs inside retired trees — `src/lib/embody--deprecated/**/.handoff*/`,
  `src/lib/study-lenses--deprecated-architecture/lib/danger-runner/HANDOFF-io-sync-ddd-session.md`,
  `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md`
  — retired code, not threads.
- Memory-named campaigns closed on `main`: JEJ code-translation, aithor M3, the
  evaluators W4 and migration, quizzing stage 3, the question lenses, the JEJ
  generator, governance mechanisation, statement verification.

## Housekeeping, the human's

- **Leftovers of other sessions** — `campaign.md` § "⇒ STATE: CLOSED",
  "Leftovers", and its "No live session" list of sessions to archive. Not listed
  there: `.worktrees/scm-lens` and its branch `scm-lens`, kept at the close;
  strays `~/.claude/plans/scm-build/s-levels-brief-collect-demands.md`,
  `~/.claude/plans/scm-build/s-embody-brief-sliceB.md`, `/tmp/dp.bak` and
  `/tmp/tsc.20455`. The PDF is
  `~/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/04c9ea95-d832-44eb-8498-9b7ea99f88b4/tool-results/webfetch-1794539449051-t9045m.pdf`.
- **Superseded handoffs** — deleted when their work completes, but those the
  list above says to keep
  ([DEV.md § What goes in docs vs. plans vs. handoffs](../DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)).
