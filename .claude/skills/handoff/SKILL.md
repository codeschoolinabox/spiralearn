---
name: handoff
description:
  Build a resumption point from measured state and validate it context-free
  before any session handoff — and, while working, context discipline (persist
  at checkpoints, suggest `/compact` at a clean boundary, never wrap up early on
  your own estimate), when to hand off and how a successor starts from one; read
  it at every wave or increment-cluster close, and when starting from a handoff.
---

# handoff

Build a durable handoff at a clean boundary (an increment-cluster or phase edge
— never between a red test and its green implementation, never between an
implementation and its review).

**A handoff waits for its session's reviews.**
[§ 3](#3-validate-context-free-mandatory)'s check and
[§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)'s message
come after the session's full review, where its SHA list owes one
([`adversarial-review` § The full review](../adversarial-review/SKILL.md#the-full-review)),
and after any whole read owed
([its § Review nodes](../adversarial-review/SKILL.md#review-nodes)) — their
verdicts resolved, or a PAUSE put to the human — never before them;
[§ 1](#1-update-the-plan-files-resumption-point)'s upkeep at checkpoints goes
on. The RESUMPTION POINT cites the ledger's full-review line and any whole-read
line.

## 1. Update the plan file's RESUMPTION POINT

Top of the campaign plan in `~/.claude/plans/`. It is a short pointer — about
100 lines, a guide — the human's rule: state at pause, the next step, where the
plan's approval is recorded — the human's, which the session notes in the plan
when it is given, or its parent's logged one — the open reading-asks (those the
human left unanswered and those the swap message puts,
[§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off) item 4),
the explicit deferrals and carry-forward notes still open, what exists only
outside git — untracked scratch files, prose drafts not yet in canonical files —
and, for each open step, the plan headings it needs, with **tagged evidence for
every repo-state claim it asserts**
([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)) — a handoff is where
a stale number travels furthest, because the next agent has no way to tell
measurement from memory. The findings stay in the plan's own sections, each
under its own heading, and a successor reads one only where the RESUMPTION POINT
cites it: the commit ledger (full SHAs + one-line summaries), user decisions
that won't be obvious from the diff, the standing rulings and review status.
Never persist running diffs, file contents or tool transcripts — those are
recoverable.

**A dial the human did not set stays unset in the handoff** — the human's rule.
The RESUMPTION POINT carries a dial's value only where the human set it, with
the human's words. A model dial the human left unset is written as unset, never
as the writing session's own model. It then takes its default in the next
session: the next session's model for `review` and `plan`, `review`'s value for
`worker-review`, and `sonnet` for `worker`
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).

**It holds state, not history, moves forward and stays lean**, the human's rule
([DEV.md § What goes in docs vs. plans vs. handoffs](../../../DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)):
of what a block carries forward — carry-forward notes, deferrals, review points
— a handoff carries only what is still open; a closed one is dropped and named
by its ruling id, SHA or own label, never transported whole into the next block.
The plan's own sections — the ledger, the decisions, the standing rulings —
stay. A done block — a block of the RESUMPTION POINT whose items have all closed
— leaves the plan: git and the ledger keep what it did. The plan file moves
forward too. When what it keeps of closed work — the ledger, the decisions, the
standing rulings — outweighs what is still open, the next handoff starts a new
campaign plan file. The new file holds only the RESUMPTION POINT, the open items
and the standing rulings, carried forward whole. The old file, given a forward
pointer at its top, is read only where the new file cites it or where a check
reads its ledgers and SHA lists.

**A re-drafted plan is checked for loss.** Where a section of a plan or a
handoff is rewritten rather than edited line by line, the author first saves a
copy of the file. Before the re-draft is accepted, the author runs
[`lossless-editing` § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary)'s
mechanism 3 alone over that copy:
`git diff --no-index --word-diff=porcelain -- <copy> <file>`. Each removed run
is moved, reworded or dropped, and a run is dropped only where what it said has
closed.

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
earlier handoff, but for a baseline adopted with its record as
[§ Cold-start handoffs](#cold-start-handoffs) gives. A remembered number is a
claim; the handoff carries measurements. Each baseline run made in the session's
own worktree — the unit project, `tsc`, `check:governance` — is recorded in the
plan whole, so a successor can adopt the runs made at the tip the handoff
leaves, after its last commit: its command, its pasted output, the SHA and the
worktree it ran at, what
`git -C '<wt>' --no-optional-locks status --porcelain --untracked-files=all`
printed when it ran — nothing, for a run a successor may adopt — and what
`node --version` and `shasum node_modules/.package-lock.json` printed there. A
handoff written after a commit made since its last baseline runs makes those
runs again at its tip; one that adopted its record, with no commit since, passes
that record on unchanged.

## 3. Validate context-free (mandatory)

Per the governance rule "Validate every handoff with a context-free agent"
(AGENTS.md's Non-Negotiable Invariants — cite it by that heading and name, never
by number): spawn a fresh agent with NO session context, hand it ONLY the
RESUMPTION POINT plus the launch prompt — it opens only the plan headings and
the files they cite, as the successor would, and reports anything else it had to
open as a stumble — and have it report whether it could orient and execute the
next step and exactly where it would stumble, guess, or block. The check is one
round, the human's rule: its must-fix findings are applied before the handoff is
final, its MINORs are recorded in the plan file, and nothing is re-validated.
The author holds all the context the next agent lacks and is structurally blind
to their own gaps — this step is the one that catches them, and it is the one
most often skipped because writing the handoff feels like finishing. Only the
human waives it. The check is the handoff's review node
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
   (`DEV.md § Sub-model dispatch`). Of the workers' reviews, step 9's run on the
   `worker-review` dial's model, which follows `review` unless the human sets
   it. A cheaper session tier is yours to recommend; a silent one is not.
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
judge unhelpfully cluttered, the slip that shows it named, call one), and do not
announce context estimates of your own. Durability comes from artifacts, not the
transcript.

**Persist proactively at natural checkpoints.** The plan file's **RESUMPTION
POINT** block (top of `~/.claude/plans/<plan>.md`) is the durable handoff.
Update it after each meaningful checkpoint with what
[§ 1](#1-update-the-plan-files-resumption-point) lists.

**Suggest a compaction at a clean boundary, and write down what you hold before
a heavy read** — the human's rule. At a gate or a commit, where the next step
reads a different set of files, say in one line that this is a good moment for
`/compact`; the line asks nothing and the work goes on. Before a phase that
reads many files whole, write into the plan the design you hold and have not yet
written, so a summarization at any moment loses none of it.

## Cold-start handoffs

**A cold-start is deliberate**: where
[§ Handoff agency](#handoff-agency--the-agent-owns-the-call) calls one, a fresh
session reads the durable artifacts (the governance file, DEV.md, the module
README/DOCS/types, the committed code, the plan's RESUMPTION POINT) — you choose
what survives, and the next agent reads ground truth instead of a lossy summary.
The discipline that makes this possible:

- **Boundary, not frequency** — cold-start where
  [§ Handoff agency](#handoff-agency--the-agent-owns-the-call) calls one, not
  per delta, increment or commit; re-orientation isn't free.
- **Commit to a clean boundary first** — never hand off between a red test and
  its green implementation, or between an implementation and its review.
- **The plan carries findings, not just status** — audit conclusions,
  cross-increment decisions with rationale, the current code-vs-contract gap —
  in its own sections, cited from the RESUMPTION POINT
  ([§ 1](#1-update-the-plan-files-resumption-point)). Status lives in the plan,
  never in end-state docs.
- **Validate the handoff with a context-free agent — mandatory at each
  cluster/phase boundary before a cold-start**
  ([§ 3](#3-validate-context-free-mandatory)).

After a mid-task summarization: read the plan file's RESUMPTION POINT, re-read
the relevant module docs, and resume — no check with the human
([§ Handoff agency](#handoff-agency--the-agent-owns-the-call), "No size bound").

**A successor continues; it does not start over** — the human's rules, for a
session started from a handoff.

Its plan, in plan mode, is short where the steps ahead are ones a plan the human
already approved lists: it cites each step by that plan's file, heading and
step, names where that plan's approval is recorded, and adds no step text of its
own. Such a plan owes no Plan-agent pass, the approved plan having had its own.
The human approves it, no parent standing in — by the human's own answer in that
session, or by the human's answer its parent relays. A relayed answer is quoted
in the plan in the human's exact words, naming the parent session that relays
it, and the parent logs it in its own plan; relaying is not standing in. A step
it words itself — a new one, or an approved one changed — takes a full plan,
with its Plan-agent pass
([AGENTS.md § Non-Negotiable Invariants](../../../AGENTS.md#non-negotiable-invariants)).

It adopts its predecessor's baseline, and does not run it again, for a run made
in the worktree `<wt>` it inherits — the unit project, `tsc`, `check:governance`
— where all three hold:

- `git -C '<wt>' rev-parse HEAD` prints the SHA recorded beside the run;
- `git -C '<wt>' --no-optional-locks status --porcelain --untracked-files=all`
  prints nothing;
- and the plan's record of the run ([§ 2](#2-measured-never-remembered)) is
  whole, its recorded status output empty, `node --version` and
  `shasum node_modules/.package-lock.json`, run in `<wt>`, printing now what it
  recorded.

Where any fails — a tip a commit or a base merge moved, a dirty tree, a record
missing a part, a changed install — the run is made. An adopted number is tagged
`[relayed:]`, naming the plan heading and the SHA
([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)), and its record
stays adoptable while the three hold. What this does not see — ignored build
output, a flaky or date-dependent test — is the human's accepted risk. The
measured-facts oracle still runs at session start, and every check, review and
gate a commit owes runs as its rule gives.

## Handoff agency — the agent owns the call

A cold-start handoff is not something the human must remember to request: **the
agent watches for the boundary and calls it.** You are always allowed to prepare
a handoff and request a fresh session when your context has become unhelpfully
cluttered, the slip that shows it named. Prepare the handoff, validate it
context-free ([§ 3](#3-validate-context-free-mandatory)), then say plainly:
"it's time to hand off — `/clear` (or a fresh session) and launch with this
file." An agent cannot clear its own session; making the swap two keystrokes for
the human is the agent's job
([§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)). The
fan-out already gives every worker a fresh context — this rule governs the
orchestrator's own lifetime.

**Continue through the work the approved plan covers** — the human's rule. A
session carries that work through its deltas, waves and increments: none of
those boundaries calls a handoff, and neither does the end of the work by
itself. Before the work ends, a session hands off only where a test below fires,
or where it observes a slip — a lesson repeated, a ruling dropped, a step
skipped — and names it in its swap message
([§ 4](#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)); never
on a token count ("No size bound", below).

**Reassess at each of these moments:**

- a wave or increment-cluster closes;
- a discussion/decision round changes a contract — each mid-flight
  reconciliation adds a standing ruling the context must carry from then on;
- a phase boundary coincides with a human gate — where a test below fires, the
  human is already paying attention there, so a handoff costs them least: prefer
  these points. A Phase-0 gate alone calls none: the session that wrote the
  Phase 0 runs its workers, on trial
  ([the `phase-0` skill § Path A](../phase-0/SKILL.md#path-a--a-new-module),
  step 7).

**The tests — hand off when any fires:**

- **Design ahead → always fresh.** A Phase-0/DDD unit the approved plan does not
  list, surfacing mid-execution, goes to a fresh session unconditionally: the
  author of the current shape is structurally anchored to it, and design wants
  the widest, cleanest attention — the same bias-correction the reviews apply to
  code. A delta or increment the approved plan lists is not this test's, nor is
  a mid-build delta that fires no gate
  ([the `phase-0` skill § Path B](../phase-0/SKILL.md#path-b--a-delta-phase-0),
  step 6) — the human's rule.
- **Two-to-three absorbed reconciliations → hand off at the next gate.** Held
  rulings accumulate linearly; reliability does not.
- **A learned lesson repeats as an error → hand off at the next clean
  boundary.** Same-mistake-twice is the context-past-optimum tell.

**No size bound: run on through compaction.** The human's rule: no context size,
and no budget or boundary a plan sets, is by itself a reason to hand off — only
the tests above and a context you judge unhelpfully cluttered, its slip named,
are. A session runs on through compaction, keeps its RESUMPTION POINT current at
every checkpoint so a summary loses nothing, and after a summarization resumes
as [§ Cold-start handoffs](#cold-start-handoffs) gives; every other rule still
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
