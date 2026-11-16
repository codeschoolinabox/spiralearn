# Resumption index — every open thread in this repository

This is the one index of where each piece of work in this repository resumes.
Each thread's own file is its record and wins over this index on any conflict,
except where an entry here says which of two files supersedes the other. This
file holds pointers and next steps, no history. Written 2026-11-16 at
`ff0b3089`.

**How to read it.** Each entry names the file and section to resume from. Its
status, next step and owed items are relayed from that file — by a reader
subagent (`[relayed: reader]`) or re-read by the session that wrote this index
(`[relayed: <file>, re-read]`) — so re-read the file before acting. A
`[measured: …]` fact ran at `ff0b3089`: re-run its command rather than trust its
number. Paths under `~/.claude/` and `~/Library/` exist on the human's machine
only, and nothing tracks their changes: compare modification times
(`ls -lt ~/.claude/plans/`). For this folder:
`git log --oneline ff0b3089..main -- .planning-handoffs/ ':(exclude).planning-handoffs/RESUME.md'`.

**Paths:** `scm/…` is `src/lib/study-lenses/languages/scm/…`; `languages/…` is
`src/lib/study-lenses/languages/…`; bare Scheme module names (`reading/`,
`skimming/`) are under `scm/lib/`; `lexing/` is under `scm/lib/lib/`; `read.ts`
is `scm/lib/reading/read.ts`.

**Before opening any handoff older than October 2026:**

- Its governance routing is retired — the `CLAUDE.md` router to
  `AGENTS.principal.md`, the `ar-1`…`ar-5` agents, commits straight on `main`,
  `--no-verify`. Today's `AGENTS.md` binds: one worktree per session, the
  `reviewer` and `tdd-worker` agents, the git hooks [measured: `ls
  AGENTS.principal.md .claude/agents/` — no `AGENTS.principal.md`; agents
  `harness-probe`, `reviewer`, `tdd-worker`].
- Module paths moved in the 2026-09-22 refactor: JavaScript work now lives under
  `languages/js/`, the old quarry under `src/lib/embody--deprecated/` [relayed:
  reader].
- Many `~/.claude/plans/*.md` files those handoffs cite are gone; the in-repo
  file is then the only record [relayed: reader].

## The order of work

The human's, at the scm build's close: first the governance revision, then the
refactor, then Scheme resumes, adjusted to fit the refactor [relayed:
`~/.claude/plans/scm-build/campaign.md` § "⇒ STATE: CLOSED", re-read — "the real
important work is the next refactor"].

## Repository state at `ff0b3089`

- `main` is clean and unpushed: 1253 commits ahead of a local `origin/main` ref
  at `c2ec49b9` [measured: `git rev-list --count origin/main..main`], last
  fetched 2026-10-13 [measured: `ls -la .git/FETCH_HEAD`]. The push is the
  human's, after the 65 commits owed a security review [measured: `npm run
  check:push-coverage` — "477 listed, 65 owed", exit 3] and the scm build's
  "before the push" items below.
- Branches and worktrees [measured: `git worktree list`, `git merge-base
  --is-ancestor <branch> main`, `git rev-list --count main..<branch>`]:
  - `scm-eval` at `c3d426da`, in `.worktrees/scm-eval`: kept for S-eval's
    wave 6. One commit not in `main` (a merge that changes no file); it does not
    contain `main`.
  - `scm-lens` at `87d2f5bd`, in `.worktrees/scm-lens`: fully in `main`; kept at
    the close, S-lens's scope complete.
  - `claude/0-curricula-branch-check-0f72d5` and
    `claude/scm-build-orchestrator-501bc6` at `c2ec49b9`, each with a detached
    copy under `.claude/worktrees/`: in `main`.
  - `feature/api-merge` at `58aa1111`: in `main`. `feature/loopguard-update` at
    `25aac8af`: one commit not in `main`.

## Next: the governance revision

Ready to launch, not started. The launch prompt is the fenced block in
`~/.claude/plans/scm-build/governance-revision-launch.md`: the human opens a
fresh session on the shared tree (`claude-opus-5-5`, effort high, not in plan
mode), pastes the block, then sends `/governance-audit` with no window — the
human chose, 2026-11-16, to run the audit over its default window, from
`2026-11-12T18:35:07Z` to now. The session makes its own worktree
(`gov-revision`) and edits governance only on the human's rulings. Owed to the
human: every ruling [relayed: that file, re-read]. The governance restructure's
carried checks (below) feed the audit.

Its agenda, transported from `campaign.md` § "⇒ STATE: CLOSED", "Agenda for the
governance revision" [relayed: that file, re-read]:

- **The human's trim question** (2026-11-13): how much of governance and DDD can
  be trimmed; docs need only be current and factual, not histories. The audit
  weighs decisions, not just reactions (SCM-R25, SCM-R26). SCM-R9's hold ends
  when the human invokes the audit (the scm parent's reading).
- **Judge the trials:** SCM-R35 (no plan mode for one-shot waves); SCM-R36 (a
  short Phase-0 plan); SCM-R38–R40, now global — no size bound, no merge slot,
  fewer human gates. On SCM-R38 the human said removing the ceiling "isn't on
  the agenda"; discussing whether it is worth removing, from the sessions run
  without it, is.
- **The agreed twin-read change:** drop the whole-twin read for `tdd-worker`;
  keep it for Phase-0 and slice reviewers and the orchestrator; a function whose
  JSDoc cites a twin section reads only that section.
- **The overnight delegation as a standing mechanism**, judged from
  `campaign.md` § "LOG"'s "approved by the parent on the human's overnight
  delegation" lines.
- **Recurring slips that want hooks or checks:** workers writing under `src/`
  from the shell (6 of 15); committing past a failed opener or a prettier
  warning; skipped owed re-verifies (S-eval sessions 9 and 10); relayed counts
  repeated unmeasured; `vitest/no-conditional-in-test` not run by `check:merge`
  or CI; eslint `--max-warnings 0` in the gate; Stryker `--timeoutMS` under
  load; markdownlint scoped to markdown in phase-0's gate.
- **Coordination costs:** successor churn (S-lens 5→10, S-eval 3→12, each a
  validator run and a card); the app refusing `start_session` on a peer-message
  turn; plan-mode exits needing the human's click; merges outside the protocol
  (`a86f3002`, `bc3804fd`); `permissions.ask` removed by sessions twice; the
  parent relaying a stream of one-line updates.

## Then: the refactor

Parked until the human launches it. It resumes from
`~/.claude/plans/orchestrator-rewrite-handoff.md` § "When to start — and when
not to" and § "Asks carried in" (four items from the scm build). Its § "When to
start" predates the scm build: read its trial condition as "the governance
revision is complete and the human says so" (this index's reading of the human's
order of work above); its `governance-restructure` branch is merged and gone, so
the start commit is the human's to name; re-verify every SHA in its § "What
exists" against `main`. Its prior record is
`language-agnostic-study-lenses/TRACK-A-LAUNCH.md`, with Track A's ledger
`language-agnostic-study-lenses/ledgers/embody.md` § "Rulings recorded here
until their end-state home exists"; the in-repo placeholder
`language-agnostic-study-lenses/ORCHESTRATOR-REWRITE.md` says to move the
handoff's text into the repo. Next: Phase 0, path B, on `orchestrate/` and
`contracts/lenses/`;
`src/lib/study-lenses/orchestrate/PHASE-1-CHECKPOINT-LEDGER.md` holds deferred
🔍 replays for the human. Owed to the human: its five open decisions, the start
commit and the launch. When it reaches the snippet list, remind the human of the
snippet-sources prior art (a web component):
`~/.claude/plans/study-lenses-mental-model.md` § "Open questions", item 11
[relayed: reader; the stale conditions measured: `git branch --list
governance-restructure` prints nothing].

## The scm build — closed 2026-11-16

Closed as the governance trial; Scheme resumes after the refactor. Record:
`~/.claude/plans/scm-build/campaign.md` § "⇒ STATE: CLOSED" and § "LOG"
[relayed: that file, re-read]. On `main` now: the scm embodiment (tokens, read,
expansion); six static levels; the substitution and environment evaluators, both
running the corpus; the evaluators bench; the drawings module; the see-the-tree
lens and its probe; the reader and skimming stray-dot and datum-comment fixes;
the child-process coverage provider; the vitest lint rule
`no-conditional-in-test`; the velocity governance (`faf315b0`). The rulings
SCM-R1–R40 live only in `campaign.md` § "Rulings — SCM-R"; resumed Scheme work
binds by several (SCM-R2: levels and evaluators map many-to-many), and
`HUMANS.md` cites them — whether to move the table into the repo is the human's.

- **S-eval's next session** resumes from
  `~/.claude/plans/system-reminder-linked-sessions-now-humble-parasol.md` §
  "RESUMPTION POINT — PARKED (2026-11-16)": wave 6, an evaluator picker for the
  evaluators bench (`scm/evaluators/sandbox/`), a lite Phase 0, a 🔍 sandbox
  checkpoint, then the merge. Planned, nothing built. It works in
  `.worktrees/scm-eval` on `scm-eval`, with no `worktree:make`; its § "Steps"
  run PLAN-READY and plan approval, then Git Policy step 1 (merging `main` in).
  Where the plan says "the parent" and "after the governance revision",
  `campaign.md` supersedes: no parent is live, it resumes after the refactor,
  and, with no parent live, PLAN-READY goes to the human (this index's reading).
  It has no launch prompt: the session that launches it writes one and validates
  it context-free (invariant 12), re-reading every rule it cites against the
  revised governance [relayed: reader; `campaign.md`, re-read].
- **Sessions to archive** from the sidebar, which the app refused: S-eval 9
  (`local_a60d6261…`), S-eval 10 (`local_616950e7…`), S-eval 12
  (`local_17797ca6…`, parked while its final turn was still running) [relayed:
  `campaign.md`, re-read].
- **Inputs for Scheme lens work:** `scheme-lens-migration/bench/protos/`
  (frozen, read-only) and `computational-thinking/LISP-LENSES-BANKED.md`
  [relayed: reader].
- **Open for the human, none blocking** [relayed: `campaign.md` § "⇒ STATE:
  CLOSED", re-read]:
  - 🔍 contract wordings: `LookUpResult.frameId` → `foundIn`; "wall-clock
    budget" in the `evaluation-spec.ts` JSDoc; DOCS "main never throws" (both
    evaluators).
  - The two-evaluator cancel-at-ending-event question.
  - Path-B follow-ups: hoist the shared run loop and bounds guards into
    `scm/evaluators/lib/`, with substitution's missing turn row; substitution's
    `resolveOptions` throw-escape.
  - The reader/skimming seam (`campaign.md`'s lexing-README item is already
    fixed [measured: `git grep` under `scm/lib/lib/lexing/` finds no "before
    `reading/`"]): the now-unreachable end tie-break in `read.ts` §
    mergeFailures; a committed reader↔skimCons agreement property;
    `reading/README.md` says skimming "reports eight"; adding `size: 'max'` to
    `sources()` in `skim-cons.property.test.ts`; the root-only frame fields onto
    `OpenFrame`.
  - Stale lines: `scm/lib/shapes/LOSS-LEDGER.md` "12 dropped" (now 14); a line
    in `languages/README.md` (the human's file, SCM-R24).
  - The L1 block-structure seam: substitution stops on an internal define, so L1
    `block-structure.scm` does not finish under it (by design, SCM-R2).
  - Before the push: a plain `npm install` in the shared tree (a vitest plugin
    went in with `--no-save`); `d2a72e6d`'s settings value `work: governance`;
    watching `build.test.ts`'s ratio test on the first CI run; the commits where
    the security trigger fired at `security: off`, which `check:push-coverage`
    lists.
- **The per-unit plans** in `~/.claude/plans/scm-build/` — every unit closed,
  each keeping open items for the human [relayed: reader]:
  - `s-levels-plan.md` § "Ledger": the full review's concerns 3–5 (quasiquote
    walked as code; a DOCS ladder sentence; a `types/demand.ts` wording) and a
    makeLevel/findLowestLevel agreement property.
  - `s-embody-plan.md` § "Successor session (S-embody 2 …)": carried MINORs — a
    stale eslint citation in `scm/lib/lib/README.md`, the sandbox README's
    module list, the `scan` framing, the allocations sentence.
  - `s-eval-plan.md` § "RESUMPTION POINT": the lists (w)–(dd) of session 11,
    (n)–(v) of session 10 and (a)–(m) of session 9 — readings accepted by
    default with their digest owed, docs deltas, stated limits, sensor ideas —
    and the session 2–4 closings' "Owed to the next path-B delta" and "Logged,
    not fixed".
  - `s-lens-plan.md` § "✅ CLOSED — S-lens session 10", with the "Open for the
    human" lists of its session 9 → 10 and session 8 → 9 resumption points:
    stated limits, wordings, `tree.css` polish, a DOCS import omission.
- **Follow-ups in the scm parent's notes folder**
  (`~/Library/Application Support/Claude/side-session-notes/local_8d8f58f2-4114-4440-92be-9d821ab0a1ff/`:
  `read-stray-dot.md`, `skim-stray-dot.md`, `skim-datum-comment.md`), not done,
  beyond the list above [relayed: those files, re-read]: whether the reader
  should report the dot in a frame left open at the end of input (a question for
  the human); a lexing freeze oracle. Two more still hold: `reading/tests/` has
  no property file for `read`, `is-atom` or `is-pair`, and `read.test.ts` still
  skips clusters [measured: `ls` and `grep -c "\.skip"` in
  `scm/lib/reading/tests/`].

## Parked

- **`aithor-contract-proposals/`** — parked, possibly superseded.
  `SEQUENCING.md` § "Wave 2 is PAUSED (human ruling 2026-08-26)". The pause
  waits on the local-llm Phase-0 gate, which `local-llm-lifecycle/BRIEF.md`
  records as passed on 2026-09-02, and aithor's code now lives only in the
  deprecated trees. Owed to the human: whether the thread is superseded; if not,
  re-confirming its four carried rulings [relayed: reader].
- **`computational-thinking/`** — parked. `TAKE-1-RULINGS.md` (read before
  `RESUME.md`) § "⛔ The work is already committed, and ungoverned" and § "⚠
  Three gates are open, not one". Next: the human decides the remedy for
  `c2ec49b9` — already pushed, as the local `origin/main` tip [measured: `git
  rev-parse origin/main`], so any remedy is a new commit — then the three
  reviews it names. Owed: that remedy, which gates bind prose, the twin
  filenames [relayed: reader].
- **`editor-gutter-port/`** — parked, blocked. `LEDGER.md` § "Pass banner";
  `SPEC.md` § "⛔ Execution gate". Phase 0 step 0.1 waits on `orchestrate-ux`'s
  0.2-close review (ruling R6), and orchestrate-ux is mothballed. Owed: that
  review [relayed: reader].
- **`generator-occupant/`** — an unworked flag.
  `FLAG-ast-not-barred-by-tokens-failure.md` § "Where to start": reproduce with
  `<StudyLenses snippet="const n = 0755;" />` [relayed: reader].
- **`position-vocabulary-sweep.md`** — never launched. § "Launch prompt";
  re-measure its inventory first (its paths moved). Owed: its review settings
  [relayed: reader].
- **The docs-generator prototype** (outside the repo) — mothballed.
  `~/.claude/plans/prototype-a-docs-generator-expressive-balloon.md` § "⛔
  MOTHBALLED 2026-10-20: docs-generator prototype. RESUMPTION POINT". Owed:
  seven rulings in one message, then a Phase 0 in the repo or more prototyping
  outside it [relayed: reader].
- **Campaigns only the auto-memory names** — their plan files are gone, so no
  resumption file survives, and most of their code now sits in the deprecated
  trees. Their memory entries name last steps no file records: resizable
  dividers (the human's drag checkpoint), the JEJ level (its Wave 1),
  socratizing cluster B (its Phase-0 → Phase-1 gate), the trace-debugging lens
  (its session review; its launch file sits in `src/lib/embody--deprecated/`);
  the vibetoading governance exercise and the governance dedup assessment were
  queued and never run. Whether any is still wanted is the human's [relayed:
  reader, of the memory index].

## Mothballed — each a full cold start from its own prompt

- **`orchestrate-ux/`** — `MOTHBALL.md` § "The resumption prompt (paste into a
  fresh session, strongest tier)", then § "4.1 WAKE-UP CHECKLIST". Next: R3,
  pinned or folded into R4 (the human's). Owed: that ruling, the accessible-name
  BLOCKER, 🔍 T1–T16 [relayed: reader].
- **`scanme/`** — `RESUME.md` § "THE RESUMPTION PROMPT — paste this into a fresh
  session"; 2 of 19 increments in. Next: put OWED 4 and OWED 9 to the human,
  then increment C3 [relayed: reader].
- **`socratize-quiz-reenrichment/`, the quiz lens** — `QUIZ-LENS-MOTHBALL.md` §
  "COLD-START PROMPT — paste this as the first message of a fresh session"; wave
  0 of Phase 1. Next: § OWED item 2b, then U0b. Owed: FLAG item 4 (the gate
  hard-codes jej), whether wave 5 runs [relayed: reader].
- **`socratize-quiz-reenrichment/`, the socratize lens** —
  `SOCRATIZE-LENS-MOTHBALL.md` § "The resumption prompt (paste into a fresh
  session, strongest tier)"; Phase 0 committed, at the human's gate. Next:
  present that gate with re-measured numbers [relayed: reader].
- **`spellme/`** — `RESUME-MOTHBALLED.md` § "The resumption prompt — paste this
  verbatim to restart the work"; wave 4 coded but never closed. Next: § Owed
  item 1, the due review over its SHA list, then the wave-4 close in
  `PHASE-1.md` [relayed: reader].
- **`lens-migration/`** — `MOTHBALL.md` § "THE RESUMPTION PROMPT — paste this
  into a fresh session". Next: OW-0 (verify the review verdict at `050d555f`),
  then OW-1 (a fork that is the human's), and stop [relayed: reader].
- **`evaluators-api-restoration/`** (the klve port) —
  `KLVE-PORT-PHASE1-RESUME.md` § "The resumption prompt (paste into a fresh
  session, strongest tier)"; mid increment 3. Next: § Owed item 1, the review
  over its six SHAs; then the Safari 🔍 question, which the human runs; then
  increment 4 [relayed: reader].

## Done, with items still open

- **`paren-truth/`** — `FOLLOW-ONS.md` § "F3 — a consumer for the spans
  (designed, not ported)" and § "F4 — `range` REQUIRED on published parse facts
  (standing flag L6): probably DON'T" (closing L6 is the human's) [relayed:
  reader].
- **`embody-derivation-facts/`, `embody-partial-facts/`** — closed, nothing
  owed; `embody-partial-facts/PHASE-0-RECORD.md` keeps one unbuilt follow-on, a
  CI guard for the tokenizer iteration hazard [relayed: reader].
- **`engine-script-axis/`** — done at `96a3948c`, though `PHASE1-LAUNCH.md` has
  no close record; widening `ExecutionAxis` is a later unit [relayed: reader].
- **`evaluators-gate-halt-mappers.md`** — executed. § "8. Execution record and
  CORRECTIONS (2026-09-09/10)": its "unverified" list predates the creation gate
  at `62c9f6b9`; whether the `haltOrigin: 'engine'` arms are now exercised is
  unchecked [relayed: reader].
- **`governance-campaign-final-gate.md`** — § "Do these (any order, at your
  leisure)": item 1 is done and item 2 moot; items 3, 4, 5b and 5c are the
  human's, then the file goes [relayed: reader].
- **`local-llm-lifecycle/`** — `BRIEF.md` § "THE PHASE-0 → PHASE-1 GATE: PASSED
  (human, 2026-09-02 — "proceed")": Phase 1 landed, but no close or session
  review is recorded, and the header still says "Status: OPEN" — to confirm
  [relayed: reader].
- **Child-process coverage** (outside the repo) — closed, merged at `69f08c24`;
  `~/.claude/plans/peppy-coalescing-quail.md`, top heading. Owed: whether to run
  its proposed follow-up, Stryker on the spawned entries plus the
  remove-worktree `BRDA:121` gap [relayed: reader].
- **The governance restructure** (outside the repo) — over;
  `~/.claude/plans/governance-restructure-campaign.md` § "⇒ S11o" hands on to
  the scm build. Owed, § "Open, for the human": the push, with the 65 owed
  first; testing `/governance-audit` in a fresh session — whether the slash
  trigger lists and runs it, and whether the model's skill listing omits it; for
  the next audit run, whether Explore subagents can run `jq` over more than
  three sessions, and the audit's asks 1 and 3 re-measured over a wider window
  [relayed: that file, re-read].

## Superseded or finished — nothing to resume

[relayed: reader]

- `scan-stepper/` — a tombstone; resume `scanme/`.
- `scheme-lens-migration/` — superseded by the scm build, which built the
  drawings under `scm/lenses/components/drawings/`; its `RESUME.md` is history,
  though it carries no banner saying so. Keep `bench/protos/` (an input above).
- `language-agnostic-study-lenses/RESUME.md` — superseded by `TRACK-A-LAUNCH.md`
  (its own banner); `TRACK-B-LAUNCH.md` — the SICP evaluators track, which the
  scm build built. Keep `TRACK-A-LAUNCH.md` and `ledgers/`: the refactor reads
  them.
- `study-lenses-embody-phase1.md`, `study-lenses-jej-level.md`,
  `study-lenses-phase1-entry.md` — their deliverables exist; none carries a
  closure banner.
- `study-lenses-phase0-2-keystone-contracts.md` — "WAVE COMPLETE (2026-07-15)".
- Handoffs inside retired trees — `src/lib/embody--deprecated/**/.handoff*/`,
  `src/lib/study-lenses--deprecated-architecture/lib/danger-runner/HANDOFF-io-sync-ddd-session.md`,
  `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md`
  — retired code, not threads.
- Memory-named campaigns that closed with their commits on `main`: JEJ
  code-translation, aithor M3, the evaluators W4 and migration, quizzing stage
  3, the question lenses, the JEJ generator, governance mechanisation, statement
  verification.

## Housekeeping, the human's

Leftovers of other sessions are the human's [read: AGENTS.md § Git Policy,
Merging and cleanup step 5 — "another's leftovers go to the human"], each listed
in `campaign.md` § "⇒ STATE: CLOSED", "Leftovers" [relayed: that file, re-read]
unless marked:

- `.worktrees/scm-eval/.stryker-tmp/`, 443 MB [measured: `du -sh`];
- `.worktrees/scm-lens` and `scm-lens`, fully in `main`, kept at the close
  [measured, above];
- `.claude/worktrees/*` and their `claude/…` branches; `feature/api-merge`;
  `feature/loopguard-update`, which is unmerged;
- `scm/sandbox/reader.bundle.js` (git-ignored);
- `~/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/04c9ea95-d832-44eb-8498-9b7ea99f88b4/tool-results/webfetch-1794539449051-t9045m.pdf`,
  7,416,886 bytes [measured: `ls -l`];
- strays in `~/.claude/plans/scm-build/` (`s-levels-brief-collect-demands.md`,
  `s-embody-brief-sliceB.md`, `s-lens-plan.md.tmp-note`), `/tmp/dp.bak`,
  `/tmp/tsc.20455` [relayed: reader];
- the superseded handoffs above, but those it says to keep: a handoff is deleted
  when its work completes
  ([DEV.md § What goes in docs vs. plans vs. handoffs](../DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)).
