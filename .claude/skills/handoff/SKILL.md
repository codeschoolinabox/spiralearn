---
name: handoff
description:
  Build a resumption point from measured state and validate it context-free
  before any session handoff — and, while working, context discipline (persist
  at checkpoints, never wrap up early on your own estimate) and when to hand
  off; read it at every wave or increment-cluster close.
---

# handoff

Build a durable handoff at a clean boundary (an increment-cluster or phase edge
— never between a red test and its green implementation, never between an
implementation and its review).

## 1. Update the plan file's RESUMPTION POINT

Top of the campaign plan in `~/.claude/plans/`. It carries findings, not just
status: state at pause, the commit ledger (full SHAs + one-line summaries), user
decisions that won't be obvious from the diff, prose drafts not yet in canonical
files, review status and carry-forward notes, explicit deferrals, the open
reading-asks (those the human left unanswered and those the swap message puts,
[§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off) item 4),
untracked scratch files, and **tagged evidence for every repo-state claim it
asserts** ([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)) — a
handoff is where a stale number travels furthest, because the next agent has no
way to tell measurement from memory. Never persist running diffs, file contents
or tool transcripts — those are recoverable.

**It holds state, not history, moves forward and stays lean**, the human's rule
([DEV.md § What goes in docs vs. plans vs. handoffs](../../../DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)):
of what a block carries forward — carry-forward notes, deferrals, review points
— a handoff carries only what is still open; a closed one is dropped and named
by its ruling id, SHA or own label, never transported whole into the next block.
The rest of the list above — the ledger, the decisions, the standing rulings —
stays. A done block — a block of the RESUMPTION POINT whose items have all
closed — leaves the plan: git and the ledger keep what it did. The plan file
moves forward too: when what it keeps of closed work — the ledger, the
decisions, the standing rulings — outweighs what is still open, the next handoff
starts a new campaign plan file holding only the RESUMPTION POINT and the open
items, and the old file, given a forward pointer at its top, is read only where
the new file cites it or where a check reads its ledgers and SHA lists.

**A ruling is written into the sentences it changes**, the human's rule: where a
ruling changes the plan, or a design document the plan names, each sentence it
changes is rewritten to say what now holds — no "supersedes", "binds over" or
"as amended" note and no struck text stands in for the edit. The file is then
re-read whole for consistency, and so is every file the plan names that the
ruling touches. A session that cannot re-read a file whole spawns a fresh
subagent to make the fold — a spawn, not a handoff — and never patches. A note
marking a whole file as retired, such as the forward pointer above, is not a
patch.

## 2. Measured, never remembered

Every number in the handoff is re-measured NOW — `git log`/`git status` run
fresh, test counts from a fresh run, lint counts recounted. If the
measured-facts oracle exists, run `node scripts/repo-facts.mjs` and paste its
OUTPUT verbatim; never retype a number from memory or inherit one from an
earlier handoff. A remembered number is a claim; the handoff carries
measurements.

## 3. Validate context-free (mandatory)

Per the governance rule "Validate every handoff with a context-free agent"
(AGENTS.md's Non-Negotiable Invariants — cite it by that heading and name, never
by number): spawn a fresh agent with NO session context, hand it ONLY the
RESUMPTION POINT plus the launch prompt, and have it report whether it could
orient and execute the next step and exactly where it would stumble, guess, or
block. The check is one round, the human's rule: its must-fix findings are
applied before the handoff is final, its MINORs are recorded in the plan file,
and nothing is re-validated. The author holds all the context the next agent
lacks and is structurally blind to their own gaps — this step is the one that
catches them, and it is the one most often skipped because writing the handoff
feels like finishing. Only the human waives it. The check is the handoff's
review node
([the `adversarial-review` skill's checklist 5](../adversarial-review/checklists.md#5-handoff)):
a context-free agent, as above, on the `review` dial's model.

## 4. Hand the swap to the human — an agent never hands itself off

An agent never clears its own session, chooses the next session's model, or
launches it on its own — whatever the harness allows, the handoff's last mile is
ALWAYS the human's. The skill's final deliverable is therefore a chat message
that makes the swap two keystrokes.

**The launch prompt points at the RESUMPTION POINT and never restates it** — the
human's rule: one line, "Read `<plan file path>` § RESUMPTION POINT and do its
next step", with only what the RESUMPTION POINT cannot say (the session's role,
`<wt>` where it works in one); [§ 3](#3-validate-context-free-mandatory)
validates it together with the RESUMPTION POINT. **Where the app's
`start_session` (or `hand_off_to_session`) is available, the successor may be
started with it** — the human's rule — and the prompt is then that session's
brief, not text the human pastes: `context: "fresh"`, the `background` the goal,
the plan file's path and heading and, in a session working in `<wt>`, `<wt>`
itself; no `model` parameter — the agent never chooses one, the human checks the
started session's model, and where the next phase wants another the `/clear`
route below stays; and, in a session working in `<wt>`, `use_worktree: false`,
so the app makes no second worktree — the brief names `<wt>`, and the successor
works there under the translation rule
([AGENTS.md § Git Policy](../../../AGENTS.md#git-policy)). The human still
starts it — from the card a proposal (`initiation: "own_initiative"`) shows, or
with `initiation: "user_asked"` only where the human's own message in the
current conversation asked for it. Item 1's model and gates then go on the card,
in the message beside it.

The message MUST contain all four of:

1. **Exactly what to do next, including the model.** Open a fresh session (or
   `/clear`), select the NAMED model — design phases track the strongest
   available tier; post-gate TDD's workers run on the `worker` dial's model — by
   default Sonnet, the `tdd-worker` pin — and its reviews on the `review` dial's
   model — by default the session's — while the session stays at the tier its
   own validators and reviews are to run at, not a cheaper one for the workers'
   sake; write the model's actual name, never "a strong one" — and note which
   gates the human will hold in the next phase. **If it is a downgrade, name
   what it costs in the same breath**: at the `review` dial's default every
   review in the next session — its own handoff check
   ([§ 3](#3-validate-context-free-mandatory)) included — runs on the session's
   model, so the tier you just named is its reviews' tier too unless the human
   sets the dial, and the
   [`fanout` skill § 4](../fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)'s
   context-free check and any checker a brief adds before a review run on the
   `plan` dial's model, which at its default is the session's as well
   (`DEV.md § Sub-model dispatch`). A cheaper session tier is yours to
   recommend; a silent one is not.
2. **The validated launch prompt, printed verbatim in a fenced markdown block in
   the chat**, ready to copy-paste as the new session's first message. Print the
   POST-validation version — the one the context-free agent's must-fix findings
   were applied to — never the draft, and never a "see the file" in place of the
   prompt itself. Where the successor is started with `start_session`, the
   proposal's card stands in for the block.
3. **Whether and when this session can be closed.** Either "this session can be
   closed as soon as the prompt block above is copied (or the successor's card
   is started) — nothing of value lives only here", or name exactly what must
   finish first (an in-flight background agent, an uncommitted file, an
   unwritten ledger entry). If anything important still exists ONLY in this
   session's context, it is not yet a handoff — write it into the plan file
   first, then say so.
4. **The readings still unasked.** Each reading of the agent's own that came
   after its batched ask — a review's included — put to the human as an ask with
   its recommended answer, or "none"; never left only in a list
   ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)). Each is
   also an open item of the RESUMPTION POINT
   ([§ 1](#1-update-the-plan-files-resumption-point)) until answered, asked
   again in the next batched ask.

## Context discipline

The harness summarizes the conversation automatically when context fills and
work continues across the boundary — do not wrap up early on an estimate of your
own (only the tests in
[§ Handoff agency](#handoff-agency--the-agent-owns-the-call) and a context you
judge unhelpfully cluttered call one), and do not announce context estimates of
your own. Durability comes from artifacts, not the transcript.

**Persist proactively at natural checkpoints.** The plan file's **RESUMPTION
POINT** block (top of `~/.claude/plans/<plan>.md`) is the durable handoff.
Update it after each meaningful checkpoint with what
[§ 1](#1-update-the-plan-files-resumption-point) lists.

## Cold-start handoffs

**A cold-start is deliberate**: where
[§ Handoff agency](#handoff-agency--the-agent-owns-the-call) calls one, a fresh
session reads the durable artifacts (the governance file, DEV.md, the module
README/DOCS/types, the committed code, the plan's RESUMPTION POINT) — you choose
what survives, and the next agent reads ground truth instead of a lossy summary.
The discipline that makes this possible:

- **Boundary, not frequency** — cold-start between increment clusters, not every
  commit; re-orientation isn't free.
- **Commit to a clean boundary first** — never hand off between a red test and
  its green implementation, or between an implementation and its review.
- **The RESUMPTION POINT carries findings, not just status** — audit
  conclusions, cross-increment decisions with rationale, the current
  code-vs-contract gap. Status lives in the plan, never in end-state docs.
- **Validate the handoff with a context-free agent — mandatory at each
  cluster/phase boundary before a cold-start**
  ([§ 3](#3-validate-context-free-mandatory)).

After a mid-task summarization: read the plan file's RESUMPTION POINT, re-read
the relevant module docs, and resume — no check with the human
([§ Handoff agency](#handoff-agency--the-agent-owns-the-call), "No size bound").

## Handoff agency — the agent owns the call

A cold-start handoff is not something the human must remember to request: **the
agent watches for the boundary and calls it.** You are always allowed to prepare
a handoff and request a fresh session when your context has become unhelpfully
cluttered. Prepare the handoff, validate it context-free
([§ 3](#3-validate-context-free-mandatory)), then say plainly: "it's time to
hand off — `/clear` (or a fresh session) and launch with this file." An agent
cannot clear its own session; making the swap two keystrokes for the human is
the agent's job
([§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)). The
fan-out already gives every worker a fresh context — this rule governs the
orchestrator's own lifetime.

**Reassess at each of these moments:**

- a wave or increment-cluster closes;
- a discussion/decision round changes a contract — each mid-flight
  reconciliation adds a standing ruling the context must carry from then on;
- a phase boundary coincides with a human gate — where a test below fires, the
  human is already paying attention there, so a handoff costs them least: prefer
  these points. A Phase-0 gate alone calls none: the session that wrote the
  Phase 0 runs its slices, on trial
  ([the `phase-0` skill § Path A](../phase-0/SKILL.md#path-a--a-new-module),
  step 7).

**The tests — hand off when any fires:**

- **Design ahead → always fresh.** A Phase-0/DDD unit surfacing mid-execution
  goes to a fresh session unconditionally: the author of the current shape is
  structurally anchored to it, and design wants the widest, cleanest attention —
  the same bias-correction the reviews apply to code.
- **Two-to-three absorbed reconciliations → hand off at the next gate.** Held
  rulings accumulate linearly; reliability does not.
- **A learned lesson repeats as an error → hand off at the next clean
  boundary.** Same-mistake-twice is the context-past-optimum tell.

**No size bound: run on through compaction.** The human's rule: no context size,
and no budget or boundary a plan sets, is by itself a reason to hand off — only
the tests above and a context you judge unhelpfully cluttered are. A session
runs on through compaction, keeps its RESUMPTION POINT current at every
checkpoint so a summary loses nothing, and after a summarization resumes as
[§ Cold-start handoffs](#cold-start-handoffs) gives; every other rule still
binds — [§ 3](#3-validate-context-free-mandatory)'s check at any handoff, every
review node and gate. Where the context gauge is registered
([scripts/README.md § Context gauge](../../../scripts/README.md#context-gauge)),
its notice reports a size and asks nothing.

**A handoff carries its own operating instructions**, not just state: which
model runs the next phase, with a downgrade's cost
([§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off) item 1),
which phase it opens in, which gates the human will hold, and the specific
things to watch for. A handoff replaces the orchestrator, never the workers —
same-campaign execution waves keep riding fresh worker subagents.
