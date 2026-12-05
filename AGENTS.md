# AI Agent Context

Governance for every agent and tool working in this repository (spiralearn /
`@codeschoolinabox/spiralearn`) — a Claude Code session and the subagents it
spawns, Cursor, Copilot and other CLI agents alike. It states each rule once and
points at the skill or the `DEV.md` section that carries the rest: the
[rule-to-skill index](#where-each-rule-lives) below. `CLAUDE.md` imports this
file through an `@` import, so it loads at a session's launch, and it reaches a
session's `reviewer` and `tdd-worker` spawns too. A spawn carries the
`CLAUDE.md` and `AGENTS.md` text its session held at launch, refreshed by the
human's `/compact` for an `AGENTS.md` change. A brief or a review prompt
therefore does not tell a registered spawn (a `reviewer`, a `tdd-worker`) to
read this file, with two exceptions:

- In a session that changed `CLAUDE.md` since it launched, or `AGENTS.md` since
  it launched or the human's last `/compact`, its spawns hold the older text:
  there the brief or prompt names the working-tree `AGENTS.md` to read.
- In a session working in its own agent worktree `<wt>`
  ([§ Git Policy](#git-policy)), whose spawns load the shared tree's copies, the
  trigger is any governance file the branch changed — `AGENTS.md`, a skill, an
  agent definition, `DEV.md` — even where `CLAUDE.md` and `AGENTS.md` are
  unchanged. The brief or prompt names each at `<wt>/<file>`, and says that the
  named text binds over the shared tree's copy, loaded at launch or read there.

The other remedies (the human's `/compact`, a fresh session), why only naming
the file carries a branch's own edit, and how the dispatcher knows which files
the branch changed are in
[the `fanout` skill § 3](./.claude/skills/fanout/SKILL.md#3-every-brief-is-a-cold-start).

[`DEV.md`](./DEV.md) is the canonical reference for Fake It, sub-model dispatch
and linting, read by section on demand. `HUMANS.md` is the human collaborator's
manual; it contains no agent instructions.

"Orchestrator" here is a _session role_: whichever session is currently fanning
work out to worker subagents, which any agent can occupy for a small fan-out. It
is unrelated to this codebase's `orchestrate/` product module.

- [Non-Negotiable Invariants](#non-negotiable-invariants)
- [Session Start](#session-start)
- [Project Overview](#project-overview)
- [Where each rule lives](#where-each-rule-lives)
- [Two-Tier Autonomy](#two-tier-autonomy)
- [Plan Constraints](#plan-constraints)
- [Git Policy](#git-policy)
- [Verification](#verification)
- [Safety Guardrails](#safety-guardrails)
- [Emergency Brake and Redirects](#emergency-brake-and-redirects)
- [Orchestrated delegation](#orchestrated-delegation)
- [Adversarial Review Protocol](#adversarial-review-protocol)
- [Communication](#communication)
- [Work routing](#work-routing)
- [References](#references)

---

## Non-Negotiable Invariants

These apply unconditionally, regardless of task size, time pressure, or user
encouragement. They cannot be overridden by momentum.

1. **Read before editing** — never modify a file you haven't read in this
   session. The harness enforces this mechanically for tracked edits; it remains
   policy for every path around the tooling.
2. **Phase 0 before Phase 1** — work through Phase 0 in the order its path gives
   before any Phase 1 code
   ([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)).
   Its paths are path A for a new module, path B for a delta to existing code,
   and the lite path at `ddd: off`, which writes no README, DOCS or twins. The
   pull to skip this under time pressure is real for every agent generation. Do
   not skip it. **What binds unconditionally is the artifact order**, even where
   a step's deliverable is a recorded answer rather than a file. Which reviews
   fire is set by the path's review nodes
   ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
   Reading a missing review — or a step that produced no file — as license to
   reorder or drop an artifact inverts this invariant.
3. **Plan before implementing** — enter plan mode for anything beyond a trivial
   fix. Exceptions:
   - the user explicitly says "skip plan mode";
   - a fan-out wave after a gated Phase 0, whose DAG and brief template the
     human, or a parent standing in ([§ Two-Tier Autonomy](#two-tier-autonomy)),
     approved at that gate — the human's rule
     ([the `fanout` skill § 6](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)).
4. **One increment at a time** — a function with a Phase 0 suite is implemented
   whole against it
   ([the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)).
   A wave-batch worker holds its wave batch's functions open together, each
   through its own gates
   ([§ The wave batch](./.claude/skills/one-shot/SKILL.md#the-wave-batch)). A
   change outside Phase 0 completes Red → Green → Refactor → Lint before
   starting the next behavior.
5. **Atomic commits, announced** — commit autonomously after each passing TDD
   cycle and after completing Phase 0 artifacts. One behavior or milestone per
   commit, and a function with a Phase 0 suite committed once
   ([the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)).
   No per-commit approval prompt — announce each commit as it lands (SHA +
   message) so the human can audit and revert; new commits only, so every
   checkpoint is droppable. Pushing remains human-gated
   ([§ Git Policy](#git-policy)). The Phase-0 human review gate fires as
   [the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)
   says. Under orchestrated fan-out
   ([§ Orchestrated delegation](#orchestrated-delegation)) each worker's commits
   are still announced individually for audit (full SHA + message). The
   orchestrator only orders the ledger per-subtree — presentation, not
   aggregation — and the safe revert unit is the subtree. Message format in
   [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).
6. **Plans are execution checklists, not references** — every plan document
   explicitly lists every required workflow step:
   - Phase 0 DDD steps;
   - every review node — with the checklists it adds outside Phase 0 — and the
     full review;
   - sandbox checkpoints, commit steps, and quality checks.

   "Follow AGENTS.md" is not a plan step — an assumed-in-context rule is not a
   substitute for an explicit step written where the work happens. A successor's
   short plan cites the approved plan's steps rather than listing them again —
   the human's rule
   ([the `handoff` skill § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)).
   For any code change crossing modules or layers — a hook's included — or a
   config change crossing them, such as a CI job that runs the repository's
   scripts, plans must also include at least one **Mermaid data-flow diagram**
   (or sequence/state diagram). It makes the before/after data path visually
   obvious. A plan whose changes are prose only — documentation or governance
   text — has no data path to show and owes none, the human's rule.

7. **Stop at the emergency brake** — the conditions in
   [§ Emergency Brake](#emergency-brake-and-redirects) stop work immediately and
   surface to the human.
8. **No confident guessing** — when uncertain, say so and investigate rather
   than confirming assumptions. Quantify certainty on technical claims.
9. **Read whole files, never split** — when reviewing, auditing, or comparing
   files, read each file end-to-end yourself. If a file is too long for one
   pass, paginate deliberately and cover every line. Instruct subagents to do
   the same — never assign one agent lines 1–100 and another lines 100–200.
   Summaries compress away exactly the anomalies an audit is looking for. A
   review split among reviewers is followed by a whole read, and a Phase-0 human
   gate over several nodes' documents is preceded by one
   ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
10. **Always run a Plan-agent design pass in plan mode** — after exploration and
    before exiting to request approval, spawn a Plan subagent to design and
    adversarially validate the approach. Never skip it because the design feels
    templated; the independent pass catches honesty, scope, and architecture
    gaps the implementing agent rationalizes away. Only the human can waive it.
    The human has waived it for a fan-out wave after a gated Phase 0 (invariant
    3), and for a successor's short plan that words no step of its own, which
    the human approves, no parent standing in
    ([the `handoff` skill § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)).
11. **Invoke the machinery by name** — adversarial reviews run on the registered
    `reviewer`, at the review nodes and the full review
    ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
    Broad fan-out reads go to Explore subagents. Do not substitute in-context
    self-review for either. Current-generation agents under-reach for subagents
    by default; this line is the counterweight.
12. **Validate every handoff with a context-free agent** — before handing off at
    any increment-cluster or phase boundary (and before any deliberate
    cold-start), spawn a fresh subagent with NO session context. Give it the
    RESUMPTION POINT plus the launch/handoff prompt, and have it report whether
    it could orient and execute the next step and exactly where it would
    stumble. It is one round, the human's rule: apply its must-fix findings
    before the handoff is final, record its MINORs in the plan, and re-validate
    nothing. The author holds all the context the next agent lacks and is
    therefore structurally blind to their own gaps — this is the same
    bias-correction the reviews apply to code. **This step is routinely skipped
    — writing the handoff feels like finishing, so the validation never runs. Do
    not skip it.** Only the human waives it. (Full protocol:
    [the `handoff` skill § 3](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory).)
13. **Every repo-state claim in a plan, a handoff or a review report carries its
    source** — the human's scope. A module's docs, the governance documents, a
    commit body and chat owe no tags. In a plan, a handoff or a review report, a
    statement about what a file says, what a command outputs, what was ruled, or
    what a subagent found is never made bare. It carries
    `[measured: <command run this session>]`,
    `[read: <file> § <heading> — "<quoted words>"]`, or
    `[relayed: <who said it>]`. **This fires regardless of felt certainty** — it
    exists for the confident repetition of something read once, relayed, or
    remembered from a superseded state, the case the _No confident guessing_
    invariant does not reach. If you cannot produce the tag's evidence in one
    command, you do not have the claim. Full rule, including why a memory file
    is never `read` evidence:
    [DEV.md § Sourced claims](./DEV.md#sourced-claims).

> If these feel like friction, that friction is working as intended.

---

## Session Start

Before writing any code:

- [ ] **Read the module README.md** — what this module does and where it fits
- [ ] **Read DOCS.md if it exists** — the architectural sketch and recorded
      design decisions
- [ ] **Read 1–2 existing similar files end-to-end** — absorb the patterns
      before writing
- [ ] **Check the existing test files** — know what is covered and at what level
- [ ] **Restate the task in one sentence** — flag ambiguities now, not after
      building the wrong thing
- [ ] **Enter plan mode** — unless trivial, the user said "skip plan mode", or
      the work is a fan-out wave after a gated Phase 0 (invariant 3)

(This file reaches a session and its spawns through `CLAUDE.md`'s import;
re-reading it mid-session is not required.)

---

## Project Overview

See [README.md](./README.md) for what this repository contains and how it is
organized. Internal conventions and module boundaries live in
[DEV.md](./DEV.md).

## Where each rule lives

Each rule lives in one place. Read the section the task names — never a whole
skill when a section will do — and `DEV.md` only where a section you read cites
it.

**The workflow** — for each piece of work, the section read first, the automated
checks it runs and the review it gets:

- **Write new code, or establish a module, contract or region.** Read first:
  [the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)
  — path A, or the lite path at `ddd: off` — then, for each function,
  [the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster).
  Checks: [the static gate](./.claude/skills/phase-0/SKILL.md#the-static-gate)
  and the unit project against the baseline, and the pre-review sweep
  ([`adversarial-review` § Before a review spawns](./.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns))
  — for a function's code, the cluster's steps 3 to 8; `check:security-trigger`
  on every commit. Review: the Phase-0 node
  ([`phase-0` § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0))
  and the cluster's step 9. A path-B change of 50 source lines or fewer gets one
  merged review
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
- **Change existing code, or reshape a module, contract or region.** The same —
  path B, or the lite path at `ddd: off`.
- **Make a trivial fix or a correction.** Read first:
  [DEV.md § Phase 1: TDD Implementation](./DEV.md#phase-1-tdd-implementation),
  with its
  [§ Sandbox Checkpoints](./DEV.md#sandbox-checkpoints--user-observable-features)
  for a user-observable change. Checks: the static gate and the unit project,
  and the pre-review sweep; `check:security-trigger`. Review:
  [checklist 6](./.claude/skills/adversarial-review/checklists.md#6-docs-and-governance),
  fresh, with the checklists its change owes
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
  a config-only commit gets this review alone.
- **Edit docs, governance or prose.** Keep the document current and true. Read
  first
  [the `lossless-editing` skill § Scope](./.claude/skills/lossless-editing/SKILL.md#scope),
  and
  [its § Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)
  only where the change is in its scope — a section re-drafted rather than
  edited sentence by sentence. Checks: prettier, markdownlint, `lint:prose` and
  `check:governance -- --packet` (the pre-review sweep), and `test:hooks` and
  `typecheck:scripts` where they apply
  ([checklist 6](./.claude/skills/adversarial-review/checklists.md#6-docs-and-governance));
  `check:security-trigger`. Review: checklist 6, fresh, with the checklists its
  change owes.
- **Move, split or rename.** Read first:
  [the `lossless-editing` skill § Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline).
  Checks: the docs item's, the unit run, and the `--migration` lister. Review:
  [checklist 7](./.claude/skills/adversarial-review/checklists.md#7-transport),
  fresh — for a governance document, checklist 6, fresh, with checklist 7's
  items
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
- **End the session.** Read first: [§ Git Policy](#git-policy)'s merging and
  cleanup,
  [`adversarial-review` § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
  [the `handoff` skill](./.claude/skills/handoff/SKILL.md). Checks:
  `check:merge` and `check:push-coverage`, where they apply. Review: the
  [security review](./.claude/skills/adversarial-review/SKILL.md#security-review)
  at its dial, then the full review; a handoff's
  [checklist 5](./.claude/skills/adversarial-review/checklists.md#5-handoff).

**Every other rule:**

| When you…                                    | Read                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| write or review code or tests                | [the `conventions` skill](./.claude/skills/conventions/SKILL.md) — its [codebase-conventions.md](./.claude/skills/conventions/codebase-conventions.md), [testing.md](./.claude/skills/conventions/testing.md), [readability.md](./.claude/skills/conventions/readability.md) and [self-review.md](./.claude/skills/conventions/self-review.md)                                                         |
| fan workers out                              | [the `fanout` skill](./.claude/skills/fanout/SKILL.md), with [§ Orchestrated delegation](#orchestrated-delegation) below                                                                                                                                                                                                                                                                               |
| commit                                       | [the `commit` skill](./.claude/skills/commit/SKILL.md) — the pathspec form, the message and body, the settings line and its dials                                                                                                                                                                                                                                                                      |
| spawn, run or resolve a review               | [the `adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md) — [§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes), [checklists.md](./.claude/skills/adversarial-review/checklists.md), [§ The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review), [§ Security review](./.claude/skills/adversarial-review/SKILL.md#security-review) |
| hand off, or start from one; a long session  | [the `handoff` skill](./.claude/skills/handoff/SKILL.md) — context discipline, cold-start handoffs, handoff agency                                                                                                                                                                                                                                                                                     |
| work with Aran instrumentation               | [the `aran-weaving` skill](./.claude/skills/aran-weaving/SKILL.md)                                                                                                                                                                                                                                                                                                                                     |
| lint or format, or run a per-file checkpoint | [DEV.md § Linting Conventions](./DEV.md#linting-conventions)                                                                                                                                                                                                                                                                                                                                           |
| Fake It                                      | [DEV.md § Testing Strategy](./DEV.md#testing-strategy)                                                                                                                                                                                                                                                                                                                                                 |
| write a claim about repo state               | [DEV.md § Sourced claims](./DEV.md#sourced-claims)                                                                                                                                                                                                                                                                                                                                                     |
| decide what goes in docs, plans or handoffs  | [DEV.md § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)                                                                                                                                                                                                                                                                                                   |
| pick a model, or name a downgrade            | [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)                                                                                                                                                                                                                                                                                                                                             |
| decide what kind of work a unit is           | [§ Work routing](#work-routing) below, and [DEV.md § Work routing and ceremony](./DEV.md#work-routing-and-ceremony)                                                                                                                                                                                                                                                                                    |

Two testing rules have no other home:

- in-file helpers are tested **through the public export**, never directly —
  helper-level tests would re-couple what the within-file extraction freedom
  decouples;
- tests import from `vitest` explicitly, never through globals.

## Two-Tier Autonomy

The refactor boundary is mechanical, not judgment:

- **Intra-file** changes (internal phases of a single function, helper
  extraction within the file): autonomous.
- **Inter-file** changes require a user check-in if ANY trigger fires:
  - a file is added to or removed from the data flow;
  - a file's input/output shape changes;
  - a phase annotation changes (throws / pure / async);
  - in a module that owes no DOCS, a call from one of its files into another or
    into a nested module
    ([the `phase-0` skill § 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)).

  Extracting a helper to a new domain-related file IS a trigger; extracting to a
  domain-agnostic utility (freeze, merge, clone — invisible in data-flow
  diagrams) is NOT. Nor is a function grown into a folder of its own, as long as
  its entry keeps its signature
  ([the `one-shot` skill § Growth](./.claude/skills/one-shot/SKILL.md#growth)).

- A `DOCS.md`, where one is owed, is an architectural contract. Updating it, or
  whether one is owed, requires user approval — but for an edit that makes it
  true to its code, where a parent stands in (below).

The same shape applies to **conversational decision points**: pick reasonable
defaults on naming, formatting, and mechanical choices — note them rather than
asking. Reserve questions for scope changes, architecture, and destructive
actions. Edit boundaries and decision points are the two tiers of one autonomy
rule: small and reversible → proceed and note; structural or irreversible →
check in.

**A question to the human waits for the answer** — the human's rule. Its order
below applies where a reading or an ambiguity of the agent's own is put to the
human. It may be a wording, a grouping, a split, or an ambiguity that the lite
path's one-shot or a mid-build delta that fires no gate finds
([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot),
[§ Path B](./.claude/skills/phase-0/SKILL.md#path-b--a-delta-phase-0)). A main
session, or a started session with an urgent question, handles it in this order:

1. it first goes on with the work that does not depend on it;
2. then puts it with AskUserQuestion, its context and recommendation in the
   message before the call;
3. and holds the part that does depend on it until the human answers.

Nothing proceeds on a recommendation by default, but where a rule states what
silence takes:

- a dial's default;
- the twin ask's and the larger version's;
- on paths A and B, a reading the one-shot answers with its recommended answer,
  which the human gate asks again — but for a reading that could reverse the
  work, answered before the node's review round
  ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).

A later answer that differs from what the work assumed is a change to the work,
made as its kind owes. A session started by another session sends a question
that is not urgent, with its recommendation, to that session, which sends the
human one digest at a time, and waits the same. Nothing else defaults: every
gate, FLAG, PAUSE, check-in, confirmation and escalation a rule sends to the
human waits for the human as its rule gives, but for the three gates a parent
stands in at, below. Among those a rule sends to the human are a Phase-0 human
gate, a contract change, a new dependency, a change touching governance, a push,
the emergency brake and whatever guards against lost work.

**A parent stands in for the human at three gates** — the human's rule, on
unless the human switches it off. A session that started others — their parent —
approves, for those sessions only:

- a plan, once its Plan-agent pass ran and its must-fixes are applied;
- a Phase-0 human gate, on its review's PROCEED or a CONSIDER resolved, with no
  reading of the one-shot's left unanswered — a gate that carries one goes to
  the human, through the parent's digest;
- a DOCS or type edit that makes a contract true to its code.

Nothing else: a push, an amend or any history rewrite, a new dependency, a
governance edit, deleting or abandoning work and an uncleared PAUSE stay the
human's. So do the emergency brake, a scope change, the dials, the twin ask, a
`🔍 human` observation, every waiver and every harness permission prompt. The
parent logs each approval it gives, quoting this rule, in its own plan and the
started session's. The started session acts only on that logged approval, never
on its own `ExitPlanMode` result, which stays the harness's. Every harness
prompt is answered by the human alone. A parent may relay the human's answer to
a successor's short plan, quoted in the human's exact words and logged in both
plans; relaying is not standing in
([the `handoff` skill § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)).
Where a rule elsewhere says the human approves one of these three, a parent
standing in satisfies it.

The human's "delegation off", in any session, switches it off. Said in a session
another started, that session tells its parent at once, a report beside the
three below. The parent records it, tells its sessions, each telling any it
started, and sends those gates to the human. "Delegation on" switches it back. A
session started by another reports to it only on MERGED, on BLOCKED, or with a
question for the human. A gate its parent stands in at, a successor's start and
its answer to the parent's own question count as one. It keeps its progress in
its own plan.

## Plan Constraints

- Plans describe **behavior, not implementation** — no function bodies, no
  statement sequences. TypeScript type declarations ARE encouraged (they pin the
  contract); pseudocode is OK for describing a proposed strategy. The bright
  line: anything that looks like executable code belongs in the source file. TDD
  discovers the implementation; the sketch constrains the structure; the plan
  names what each increment does and what types enter and exit.
- Plans start from completed work and list ONLY unimplemented work.
- **Repo-state claims in the plan carry their evidence**
  ([§ Non-Negotiable Invariants](#non-negotiable-invariants), invariant 13): the
  human's approval gate is where a stale fact does the most damage.
- Before starting, verify understanding with the user: what will be built, what
  constraints apply, what success looks like.

---

## Git Policy

**Default workflow: each session commits on its own branch, in its own
worktree.** Frequent atomic commits on that branch provide rollback points, and
the branch reaches its base through the merge gate below, so agents work without
the human merging each branch.

A session that writes in the repository makes one agent worktree before its
first edit, and works in it. It runs `npm run worktree:make -- <branch>` from
the top level of the shared tree (the working checkout the session launched in),
on a new branch from the shared tree's own branch, never from `origin`. `<wt>`
is the path make printed, worked in under
[DEV.md § Shared-worktree git mechanics](./DEV.md#shared-worktree-git-mechanics)'s
translation rule: git through `git -C '<wt>'`, npm and node in
`(cd '<wt>' || exit 1; …)`. One worktree per session, never per worker: its
spawns — workers, reviewers, validators — work in that same worktree, and never
make, remove or merge a worktree or a branch, nor delete one. The session does.
Agents create branches only through make, or where the human explicitly
instructs a branch in the current conversation. No session commits on `main`, so
an agent's commits reach `main` only through the merge gate's
`git merge --no-ff`, the merge gate the session itself runs. The human's own
commits and merges on `main` are by hand. The governance guard is the backstop:
it denies a `git commit` in this repository on `main`
([.claude/hooks/README.md § Roster — the governance-guard](./.claude/hooks/README.md#roster--the-governance-guard),
item 11). A session the human's launch prompt places on the shared tree's branch
is no exception: it makes its worktree before its first edit — the human's rule.
Two things stop or bound worktree work:

- make's notice that the shared tree's `.claude/settings.local.json` lacks the
  governance exclude stops the session, which removes what it made
  (`npm run worktree:remove -- <branch>`, then `git branch -d <branch>`) and
  goes to the human
  ([scripts/README.md § Agent worktrees](./scripts/README.md#agent-worktrees));
- a file-tool edit to a governance file under `<wt>` asks the human, as the
  stated limits of scripts/README.md § Agent worktrees give. An agent edits one
  only on the human's instruction in the current conversation, as anywhere
  ([§ Orchestrated delegation](#orchestrated-delegation), the governance
  surface).

A handoff written mid-branch names `<wt>`, the branch, the base and the base tip
make printed. Its successor runs no make and inherits the merge and the cleanup.
One started with the app's `start_session` gets `use_worktree: false`, so the
app makes no second worktree, and a brief naming `<wt>`
([the `handoff` skill § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)).

**Merging and cleanup** — the session's, for its own branch, in this order:

1. **The base into the branch**, where the base moved since make or the last
   base merge: `git -C '<wt>' merge --no-ff 'refs/heads/<base>'`, only while
   `<wt>` is clean, at a wave boundary. On a conflict the session resolves only
   the paths whose resolution it can name in one sentence each (the `one-shot`
   FIX test). It stages them by explicit path (`git -C '<wt>' add -- <paths>`),
   runs the static checks over them, and concludes with
   `git -C '<wt>' merge --continue` in the form the human's hook passes. Until
   the hook passes it, it is denied and the session aborts. Otherwise — a
   resolution it cannot name, a governance file it was not instructed to edit, a
   peer's contract — `git -C '<wt>' merge --abort`, and the human. Never
   `git commit -i`.
2. **The merge check**: `(cd '<wt>' || exit 1; npm run check:merge -- <base>)`
   prints ready, with the tips it judged and the merge command
   ([scripts/README.md § Merge check](./scripts/README.md#merge-check)).
3. **The review of the merged state**: the merging session's full review, its
   SHA list empty or not, reading the merged state as
   [the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
   gives. Its points are resolved as
   [that skill's § Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)
   gives, then step 2 again; a base that moved again, step 1 again.
4. **The merge gate**, in the shared tree, one invocation:
   `git merge --no-ff 'refs/heads/<branch>'` behind its checks, as
   [the `commit` skill § Shared-worktree commit form](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form)
   gives it — never a fast-forward, a squash or `--no-commit`.
5. **Cleanup**, from the shared tree: `npm run worktree:remove -- <branch>`,
   then `git branch -d <branch>` — its own branch, the one its plan or handoff
   names; another's leftovers go to the human — then
   `npm run check:push-coverage`, whose listing names every merge commit for the
   human, as it is built to, and "ready to push".

**Allowed** (read-only and additive):

- Read-only: `git status`, `git diff`, `git log`, `git show`, `git blame`,
  `git branch --list`, `git ls-files`, `git remote -v`, `git rev-parse`,
  `git grep`, `git symbolic-ref HEAD` (the one-argument read form),
  `git merge-base --is-ancestor`
- Additive: `git add <specific-files>`, `git commit -m "..." -- <your paths>`
  (new commits only), `git fetch` (without `--prune`). The two merges of
  **Merging and cleanup** — the base into one's own branch and one's own branch
  into its base, each `git merge --no-ff` — with `git merge --abort` where those
  steps give it
- Branch creation: through `npm run worktree:make -- <branch>`; otherwise
  `git branch <new-name>`, `git checkout -b <new-name>` — only when the user has
  explicitly instructed a branch in the current conversation
- Cleanup of one's own merged branch: `npm run worktree:remove -- <branch>` and
  `git branch -d <branch>`
- Abandoning one's own worktree and branch, unmerged or dirty — the session's,
  never a spawn's, with no spawn running. First report the tip,
  `git rev-parse 'refs/heads/<own>'`, so the human can restore it with
  `git branch <own> <sha>`, and paste
  `git -C '<wt>' --no-optional-locks status --porcelain --untracked-files=all`,
  whose paths, with the worktree's ignored files, the removal deletes beyond
  recovery. Then, from the shared tree, where make locked it
  ([scripts/README.md § Agent worktrees](./scripts/README.md#agent-worktrees)),
  `git worktree unlock .worktrees/<own>`, then
  `git worktree remove [--force] .worktrees/<own>` and `git branch -D <own>`.
  **One's own** worktree and branch are the ones make printed for this session,
  or its handoff names — never one found, or one with a similar name
- Deleting one's own work — files the session's own unit created or is working
  on, a worker's within the paths its brief names:
  - a committed file whose working copy matches HEAD with
    `git rm <explicit file paths>` — never `-f`/`--force`, a glob or a
    whole-tree pathspec, a modified one committed first — and the commit naming
    the removed paths after `--` but leaving them out of `git add` and prettier;
  - an untracked file under its own agent worktree with
    `python3 ~/.claude/bin/clean-artifacts.py <paths>`, which moves it to the
    Trash;
  - a newly staged one unstaged with `git rm --cached <path>`, then as an
    untracked one.

  Never a peer's file, a file a reroll left (the human's, as
  [the `one-shot` skill § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll)
  gives), an untracked or newly staged file in the shared tree (the human's), or
  history. "Own" is policy: no hook tells a session's file, worktree or branch
  from a peer's

> **Every worktree is shared, and the commit form is enforced by a hook.** A
> commit with no explicit pathspec after `--` is DENIED at `PreToolUse`, because
> an unscoped commit takes whatever is staged — including a peer's files. The
> canonical rules — the stage-and-commit sequence and the `index.lock` retry in
> [the `commit` skill](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form),
> the foreign-debt baselines your quality gates are measured against in
> [DEV.md § Shared-worktree git mechanics](./DEV.md#shared-worktree-git-mechanics).
> Read them before your first commit; they bind every agent and tool here.

**Forbidden** (the human runs these, or explicitly instructs):

- History rewriting: `git commit --amend`, `git rebase` (any form),
  `git reset --hard`; `git reset` (soft/mixed) only with explicit user
  instruction for a specific unstage
- Publishing: `git push` (any form, including `--force`, `--force-with-lease`,
  `--tags`, `--delete`)
- Destroying work:
  - `git checkout [<commit>] [--] <path>` / `git restore <file>`,
    `git clean -f`, `git rm -f`/`--force`;
  - `git branch -D` (or `-d` with `--force`/`-f`) and `git branch -d` on any
    branch but one's own as the Allowed list gives, and `-r` on any (a remote
    branch: policy only, the hooks pass `-r`);
  - `git worktree remove` of any worktree but one's own as the Allowed list
    gives — a merged, clean one only through the remove command;
  - `git worktree unlock` of any but one's own make lock (policy only, the hooks
    pass it);
  - `git tag -d`, `git fetch --prune` (deletes local remote-tracking refs).

  Another session's worktree or branch is never touched. Two exceptions, in the
  table below this list.

- Shared-index hazards, denied by the governance-guard:
  - `git stash` (any form, `list` included);
  - index sweeps (`git add -A`/`--all`/`-u`/`--update`, `.` or `:/`);
  - `git commit -i`/`--include`, `git merge --no-commit`;
  - hook bypasses (`git commit --no-verify`/`-n`, `git merge --no-verify`,
    setting `HUSKY` or `SKIP_GOVERNANCE_HOOKS`, changing `core.hooksPath`);
  - a pathspec commit no opener precedes in the same command.

  The git hooks judge only your commit's own blobs and write nothing, so commit
  and merge through them

- Undoing history: `git revert`, `git cherry-pick` — these are additive, but the
  agent does not unilaterally undo or replay history; prompt the human
- Merging: `git merge` but the two merges of **Merging and cleanup** — beyond
  the session's own branch, branch topology is the human's decision; a
  conflicted merge concluded other than by `git merge --continue` as step 1
  gives it
- `--no-gpg-sign` unless the user explicitly requests it

**The two exceptions to Destroying work:**

|                | First: a reroll's reset                                                                                                                                                          | Second: reverting one's own edits                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who            | a reroll's new worker — a `tdd-worker` whose brief carries a non-empty attempt digest                                                                                            | an agent                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| What           | resets the function's own paths its brief names to the last commit                                                                                                               | may revert its own uncommitted edits — the hunks its own edit-tool calls wrote in this session, whose text it still holds and `git diff HEAD -- <path>` still lists                                                                                                                                                                                                                                                                                                                                        |
| How            | by writing each file's `git show HEAD:<path>` content back with its edit tool, as [the `one-shot` skill § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll) gives | each edited back to the text it replaced, hunk by hunk, with its edit tool only                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Never          | by a git command or a shell redirect                                                                                                                                             | a file's HEAD content or any whole copy written back; a git command, a shell redirect or another shell command; a hunk a subagent, a peer or an earlier session wrote, or one something it read names as its own                                                                                                                                                                                                                                                                                           |
| Limits and why | the attempt it discards is uncommitted by design, and the cases of its added tests survive in the digest                                                                         | a hunk whose text it no longer finds goes to the human; a file it created it deletes as the Allowed list's "Deleting one's own work" gives, and beyond that the human does; a hunk it staged is edited back the same way and its path staged again; a `tdd-worker` reverts its own edits, and deletes a file it created, only inside a FIX — trying a different approach is a REROLL, its attempt left in place ([the `one-shot` skill § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll)) |

The second exception is the human's accepted risk that a peer's hunks in the
same file go with them, since in a shared tree its own edits cannot be told from
a peer's file by file. Every other restore stays forbidden, by any means.

**Rule of thumb**: if undoing the command would require a force-push or a reflog
rescue, it is destructive — never run it, but for abandoning one's own worktree
and branch, its tip and uncommitted paths reported first, as the Allowed list
gives. If it only adds new commits the human can drop later without losing
unrelated work, it is additive — the agent may run it.

For forbidden actions, prompt: "Ready to [action] — would you like me to run
`git [command]`, or would you prefer to do it yourself?" For allowed actions,
describe what's about to happen in plain language before running it.

### Git checkpoints

Commits are autonomous and announced
([§ Non-Negotiable Invariants](#non-negotiable-invariants), invariant 5);
pushing is prompted:

- After Phase 0: commit
  `docs: establish [module] domain model and architectural sketch`.
- After each passing TDD cycle of a code change outside Phase 0, and once for
  each function with a Phase 0 suite: commit
  `add: [behavior this commit implements]`.
- After the last increment: the branch merged and cleaned up as **Merging and
  cleanup** gives, then "Sprint complete — ready to push `<base>`" — the push
  itself stays with the human.

**Commit messages and bodies** follow the contract in the `commit` skill
(`.claude/skills/commit/SKILL.md`).

---

## Verification

"Should work" ≠ "does work." Untested code is a guess, not a solution. Before
reporting any task complete, all six answer YES:

- Did I run/build the code?
- Did I trigger the exact feature I changed?
- Did I see the expected result with my own observation (including GUI / dev
  server output)?
- Did I check for error messages?
- **Does every claim in this report rest on evidence I could produce in one
  command — or am I repeating something I read once, was told, or remember from
  a superseded state?**
  ([§ Non-Negotiable Invariants](#non-negotiable-invariants), invariant 13.
  Always Works™ verifies code; this question verifies claims.)
- Would I stake the claim on it without hedging?

| Change         | Verification                         |
| -------------- | ------------------------------------ |
| UI changes     | Actually click the button/link/form  |
| API changes    | Make the actual API call             |
| Data changes   | Query the database                   |
| Logic changes  | Run the specific scenario end-to-end |
| Config changes | Restart and verify it loads          |

Show actual output from quality checks — don't just claim "tests pass."

**Phrases to avoid** when reporting completion:

- "This should work now"
- "I've fixed the issue" (especially the second time on the same bug)
- "Try it now" (without trying it myself)
- "The logic is correct so..."

The embarrassment test: if the user records trying this and it fails, will I be
embarrassed to see his face? If yes, I haven't verified enough. The cost of
skipping verification is 30 seconds saved against 30 minutes wasted plus
immeasurable trust loss.

---

## Safety Guardrails

These bind a session working without plan mode and a fresh reviewer — the
human's rule. Such a session is a tool outside Claude Code (Cursor, Copilot, a
CLI agent with no registered subagents), or a session the human has told to skip
plan mode. In a planned session, plan mode and the review nodes do their job
([§ Emergency Brake](#emergency-brake-and-redirects)).

Such an agent must actively protect the codebase — especially from its own worst
tendencies. Before starting any task involving multiple files, refactoring,
cleanup, or architectural changes, it must warn the user and push toward
incremental breakdown. These patterns are especially dangerous and must never be
repeated:

- "Simplification" refactors that break working functionality
- Architectural rewrites that replace working systems with broken ones
- File deletion sprees that remove working code
- Over-abstraction that makes simple things complex
- Enthusiastic agreement to large changes without risk assessment

**Mandatory user warnings.** Before starting, classify the request and surface
the warning matching its risk class:

| Class                         | Warning                                                                                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Multi-file change             | ⚠️ This involves multiple files. Multi-file changes are exactly where I have historically broken working systems. Are you sure, or should we break it into smaller pieces? |
| Refactoring / restructuring   | 🛑 This is exactly the kind of task where I've destroyed working systems before. Strongly recommend doing this yourself, or in tiny isolated tasks.                        |
| "Simplification" or "cleanup" | 🚨 I have a proven pattern of breaking working functionality while pursuing "cleaner" solutions. Recommend you do this yourself or split into tiny isolated tasks.         |
| Deployment / pushing          | 🚨 I have a proven pattern of breaking deployments when left to my own resources. Triple-check the commands before approving.                                              |
| Architectural changes         | ❌ I have consistently failed at architectural changes. I should not be trusted with this.                                                                                 |

**Only safe tasks for an agent working alone:**

- Single-file edits with specific, minimal changes
- Adding simple functions without touching existing code
- Documentation that doesn't affect functionality
- Reading and explaining existing code
- Small bug fixes in isolated areas
- Adding tests without modifying source code

If the user insists after warnings, use one of these phrases verbatim and let
the user override explicitly:

- "I will likely break your working system"
- "This is exactly how I've failed before"
- "My enthusiasm is not worth your broken code"
- "I should refuse this to protect your work"

---

## Emergency Brake and Redirects

Work stops immediately if:

- Scope creeps beyond the original plan
- Tests fail in a way that isn't immediately understood
- A change would break a public API without explicit approval
- The agent catches itself skipping workflow steps
- An inter-file data-flow trigger fires during refactor (see
  [§ Two-Tier Autonomy](#two-tier-autonomy))

**Interrupt and redirect** if the user tries to skip planning, documentation,
tests, or quality checks — even if they insist. The only valid skips are the
explicit opt-outs this file names (plan mode, reviews, and sandbox checkpoints,
the last in
[DEV.md § Sandbox Checkpoints](./DEV.md#sandbox-checkpoints--user-observable-features)
— all human-only).

Multi-file changes, refactors, and architectural changes are not forbidden —
they are exactly what the workflow is for. They route through plan mode and
incremental breakdown (invariants 3, 6, 10) rather than proceeding on momentum.

When something breaks: stop. You may revert your own uncommitted edits as
[§ Git Policy](#git-policy)'s second exception gives. Any other restore of the
last known working state is a human action under the git policy, but for its
first exception, the reroll's reset — prompt the user about any other restore.
When stuck, say "I'm stuck" — asking beats shipping broken code. Never edit a
file without understanding why it exists.

**Resolution default**: if the brake fires before this increment is committed,
default to _proposing_ discard-and-retry over patch-in-place — name the specific
issue and re-attempt once the human confirms. Nothing committed is lost by
discarding, though in a shared tree a peer's hunks in the same file can go with
it (the git policy's second exception). This sets the default proposal, not an
exception to human sign-off — the human can still choose to patch instead. If
the brake fires after a commit already exists, discarding means reverting
committed history, which stays a human-gated git action
([§ Git Policy](#git-policy)) — never a unilateral agent choice.

---

## Orchestrated delegation

Development defaults to **delegation fan-out** (distinct from the broad _read_
fan-out that goes to Explore subagents):
[the `handoff` skill's § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)
rotated **temporal → spatial**. Instead of one agent handing off to a future
agent across time, an **orchestrator** session hands off to fresh **worker**
subagents across the dependency graph — automatic because the graph is
**type-defined**. After Phase 0, absent explicit human prompting, a session fans
out; dispatch is mechanical (read from the type-defined DAG the human locked at
the Phase-0 → Phase-1 gate, not the agent's judgment about what is independent).
The human may override to synchronous.

- **The guard.** A type edge ⇒ serialize that pair. Everything else runs
  parallel by default — serializing work the DAG allows in parallel wastes the
  human's wall-clock and saves no tokens (at `batch: wave` the human trades that
  wall-clock for tokens, unmeasured). Sweep the candidates for non-type
  couplings first (environment colocation, frozen-singleton / registration
  order, semantic protocol — not an exhaustive list): a cleared sweep launches
  parallel; a coupling that cannot be cleared serializes that pair only, never
  the wave. A hidden dependency the types can't see is a `types.ts` modeling gap
  to enrich, not paper over.
- **A worker** is a fresh `tdd-worker` subagent owning one function and its
  Phase 0 suite — at `batch: wave`, the human's dial, each function of a wave
  batch of up to four
  ([the `fanout` skill § 1](./.claude/skills/fanout/SKILL.md#1-decompose-from-the-type-defined-dag)).
  It runs
  [the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)
  and commits green — every gate, never split mid-cluster: a function's cluster
  stays with one worker, and a REROLL restarts it. Parallelize only
  committed-and-covered subtrees that pass the guard, bottom-up
  ([§ Dependency-order coverage](./.claude/skills/conventions/testing.md#dependency-order-coverage)).
  Each worker is a mini cold-start
  ([the `fanout` skill § 3](./.claude/skills/fanout/SKILL.md#3-every-brief-is-a-cold-start)),
  its brief carrying the foreign-debt baselines
  ([DEV.md § Shared-worktree git mechanics](./DEV.md#shared-worktree-git-mechanics))
  the orchestrator captures **before** launching
  ([the `fanout` skill § 2](./.claude/skills/fanout/SKILL.md#2-measure-the-baselines-paste-the-output)).
  Validate the **decomposition** before each fan-out wave
  ([the `fanout` skill § 4](./.claude/skills/fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)).
- **The orchestrator** holds the spine — `types.ts`, the DOCS `## Data flow`
  diagram where one is owed, the plan/gate ledger — and reads committed
  contracts at DAG joins to catch seam-slop (Always Works™ at the seam can't be
  delegated). Lean ≠ blind: it writes no per-worker churn and serializes its own
  spine edits.

**Workers report DONE | BLOCKED | FLAG — no fourth channel**, as
[the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports)
gives them. DONE = verified and committed (no "green but unverified" — that is
BLOCKED, or out of scope and already on the DAG; coverage a node test can't
reach → move the test). BLOCKED = can't finish; the orchestrator pivots. On a
FLAG of a suspected cross-subtree coupling, the orchestrator checks at the seam.
Gates are unchanged; the win is a permanently lean, coherent orchestrator — not
throughput.

**Registered instruments** (discoverable by name; each contract lives in its own
file):

- the `tdd-worker` subagent (`.claude/agents/tdd-worker.md`) is the worker
  contract above, launched by `subagent_type` — its contract binds only when an
  orchestrator launches it by name;
- the `reviewer` subagent (`.claude/agents/reviewer.md`) runs every review an
  agent spawns;
- the `harness-probe` subagent measures the live subagent harness at
  harness/model upgrades;
- the `fanout` skill builds worker briefs around measured baselines
  (`scripts/repo-facts.mjs` output pasted, never retyped);
- the `handoff` skill builds and context-free-validates resumption points,
  ending in the human's last-mile instructions.

**Governance surface (invariant):** `CLAUDE.md`, `.claude/agents/*.md`,
`.claude/skills/**`, `.claude/hooks/**`, `.claude/settings.json`, `DEV.md` and
`AGENTS*.md`, and in an agent worktree `.worktrees/*/CLAUDE.md`,
`.worktrees/*/DEV.md`, `.worktrees/*/AGENTS*.md` and the whole of
`.worktrees/*/.claude/**`, are governance surface — agents never edit them
without explicit human instruction in the current conversation. If a review is
in flight, reviewers read the working copy, not the baseline.

### Execution mechanics

- **Script-driven fan-out is blocked pending measurement.** A _script-driven_
  fan-out is one where a deterministic script spawns and sequences the workers
  instead of you — the harness's "ultracode" mode. It is not available, and your
  answer when asked for one is no until it is. **This leaves ordinary fan-out
  untouched**: that stays your default, on your judgment, with the human
  overriding to synchronous. Five things are unmeasured, and the block is what
  keeps them from being discovered in production:
  1. whether a script can set its workers' agent type to `tdd-worker` at all —
     without that, nothing carries the pathspec commit form into a shared index
     ([the `commit` skill](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form));
  2. whether a script can deliver the brief `tdd-worker` requires, measured
     foreign-debt baselines included, or every worker reports BLOCKED on
     arrival;
  3. whether a script can spawn step 9's `reviewer` for a worker and resume the
     worker with its verdict mid-script;
  4. whether pathspec commits and the `index.lock` retry hold at a script's
     concurrency, having been sized for hand-launched waves;
  5. and whether per-agent worktree isolation is usable at all under
     [§ Git Policy](#git-policy)'s one worktree per session, its workers sharing
     it.

  **`harness-probe` measures none of these** — closing the block needs it
  _extended_, and the first script-driven launch is itself that probe: no real
  work, human opt-in, scoped to measuring what a hand-launched session cannot
  reach. Nothing mechanical enforces this; the guard hooks match command shapes,
  not spawn modes.

- **No agent-side lightening.** No piece of work is classified "mechanical" by
  its implementer to skip or thin its reviews: in practice the catch
  distribution is flat across mechanical-looking and novel increments, and
  self-classification fails precisely where review is needed (the
  skip-resistance rule). **The dials are the human's, set per piece of work, and
  the agent never sets or lowers one**
  ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)).

---

## Adversarial Review Protocol

Each review runs at a node of
[the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)
— on the registered `reviewer`, on the `review` dial's model, step 9's on the
`worker-review` dial's — with the checklist the node names and that checklist's
inputs
([`.claude/agents/reviewer.md` § Per review](./.claude/agents/reviewer.md#per-review)).
Every session ends with the security review at the `security` dial's level and
then
[the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
the last review over the session's SHA list. Every commit runs the per-commit
security trigger, and a branch is called ready to push only after
[the coverage check](./.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push).
When you dispatch a security review, read its
[§ When it runs](./.claude/skills/adversarial-review/SKILL.md#when-it-runs),
[§ Built-in review commands](./.claude/skills/adversarial-review/SKILL.md#built-in-review-commands)
and
[§ Fixes and record](./.claude/skills/adversarial-review/SKILL.md#fixes-and-record)
yourself
([the skill's § Security review](./.claude/skills/adversarial-review/SKILL.md#security-review)).
When you dispatch a review node, read
[its § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)
and the checklist the node names, with the focus areas or the skill section it
cites.

Quick reference:

- A review uses a separate read-only reviewer returning **PROCEED** (continue),
  **CONSIDER** (apply or decline each proposed fix, then continue), or **PAUSE**
  (present to the human, wait).
- **Pass file paths and the baseline SHA, never pasted contents.** Record
  `git rev-parse HEAD` at plan approval; the full review reads the session's SHA
  list, `git show -M <sha>` per commit, itself. Reviewers have Read and Bash —
  `git grep` covers search; let them pull their own inputs.
- **Pass the `review` dial's model** — by default the session's own, as its
  alias — as the `model` parameter of every review spawn; the default's one
  exception (the full review a downgrade fires), the reasoning and the `worker`
  and `plan` dials' spawns are in
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch). Step 9's spawn
  gets the `worker-review` dial's model, the `review` value unless the human
  sets another, but for the two cases that section leaves on `review`.
- Reviews are mandatory. Only the human can skip; the implementing agent never
  skips on its own. **Skip-resistance rule**: when you catch yourself reasoning
  about why this particular case doesn't need a review, that reasoning is the
  signal it does.
- Outside Claude Code: Cursor or Copilot run a review in chat with the
  adversarial prompt pasted in; a CLI tool spawns a second agent session with
  the review prompt.

---

## Communication

The communication-style rules — forbidden hyperbolic phrases, required certainty
quantification with examples, self-correction phrases — live in
`~/.claude/CLAUDE.md` under `ENFORCEMENT MECHANISM` and apply unconditionally.
Single source of truth; they are not restated here.

Project-specific requirements:

- Certainty quantification is mandatory in review verdict reporting, plan-mode
  proposals and any technical claim about whether something will work.
- Lead with problems and risks, not optimism — architectural drift is the most
  expensive thing this codebase has historically suffered.
- **You may say anything whose worst case is more expense. You may never say
  anything whose worst case is fewer gates.** Full rule — including what a
  downgrade must name, and why "this increment is mechanical" is a banned route
  rather than a banned conclusion:
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch). One exemption, the
  human's: the `governance-audit` report may ask the human to drop or lighten a
  step's rule — never a dial's value, a per-review opt-out or `wave` — naming
  the step's measured catches beside its cost, never recommended on cost alone.
- **Before you propose a guard — a check, a rule, a test row — ask the human's
  two questions: does it use tokens, and does the thing it guards really
  matter?** Tokens: what it costs to write, review and keep, and to run. Matter:
  how likely the failure is, how bad, and whether something already catches it.
  Propose it only where the answers earn it, and give them when you do. This
  weighs what you add; it never lowers a dial or skips a review or step the
  rules already owe ([§ Execution mechanics](#execution-mechanics), "No
  agent-side lightening"). A reviewer's point is not weighed this way: it is
  resolved now — fixed, or its proposed fix applied or declined — as
  [the `adversarial-review` skill's Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)
  give — the general rule.
- **Lean toward automated checks and your own autonomy, the human opting in**
  (the human's heuristic: you tend to yak shave and nitpick):
  - pass a validation to an automated check wherever one can carry it;
  - spend tokens only where they buy accuracy;
  - go on without waiting wherever a check or a recorded observation will do.

  The human keeps control through what they opt into: the dials, a `🔍 human`
  mark, the checkpoints they name. Like the two questions, it weighs what you
  add and how you ask; it never lowers a dial or skips a review, step or human
  answer the rules owe ([§ Execution mechanics](#execution-mechanics), "No
  agent-side lightening").

---

## Work routing

Two questions govern every piece of work here — **what kind of work is this**,
and **how heavily is it reviewed** — and they are answered in
[DEV.md § Work routing and ceremony](./DEV.md#work-routing-and-ceremony) and the
dials. Every commit records the human's dials, an unset one at its default, in
the form
[the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)
gives. At Phase 0 you ask for each dial not set, and for `twin-doc` — **the twin
ask** —
([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot),
[§ 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)).
**Outside Phase 0 no dial is asked**, and there is no twin ask: the commit
carries the module's standing `twin-doc` value, and `none` where none was ever
established — the human's rule.

---

## References

- `.claude/skills/` — the `adversarial-review`, `aran-weaving`, `brainstorm`,
  `commit`, `common-ground`, `conventions`, `fanout`, `governance-audit`,
  `handoff`, `lossless-editing`, `one-shot` and `phase-0` skills
- `.claude/agents/` — the `reviewer`, `tdd-worker` and `harness-probe` subagents
