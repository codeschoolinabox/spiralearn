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
read this file — except in a session that changed `CLAUDE.md` since it launched,
or `AGENTS.md` since it launched or the human's last `/compact`, whose spawns
hold the older text: there the brief or prompt names the working-tree
`AGENTS.md` to read; in a session working in its own agent worktree `<wt>`
([§ Git Policy](#git-policy)), it names `<wt>/AGENTS.md`, or `<wt>/<file>` for a
governance file the branch changed — a skill, an agent definition, `DEV.md` —
and says that the named text binds over the shared tree's copy, loaded at launch
or read there. The other remedies (the human's `/compact`, a fresh session), why
only naming the file carries a branch's own edit, and how the dispatcher knows
whether the session changed either file are in
[the `fanout` skill § 3](./.claude/skills/fanout/SKILL.md#3-every-brief-is-a-cold-start).
[`DEV.md`](./DEV.md) is the canonical reference for Fake It, sub-model dispatch
and linting, read by section on demand. `HUMANS.md` is the human collaborator's
manual; it contains no agent instructions.

"Orchestrator" here is a _session role_: whichever session is currently fanning
work out to worker subagents, which any agent can occupy for a small fan-out,
and unrelated to this codebase's `orchestrate/` product module.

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
   — path A for a new module, path B for a delta to existing code, the lite path
   at `ddd: off`, which writes no README, DOCS or twins — before any Phase 1
   code
   ([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)).
   The pull to skip this under time pressure is real for every agent generation.
   Do not skip it. **What binds unconditionally is the artifact order**, even
   where a step's deliverable is a recorded answer rather than a file; which
   reviews fire is set by the path's review nodes
   ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
   Reading a missing review — or a step that produced no file — as license to
   reorder or drop an artifact inverts this invariant.
3. **Plan before implementing** — enter plan mode for anything beyond a trivial
   fix. Exception: user explicitly says "skip plan mode."
4. **One increment at a time** — a function with a Phase 0 suite is implemented
   whole against it
   ([the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)),
   and a wave-batch worker holds its wave batch's functions open together, each
   through its own gates
   ([§ The wave batch](./.claude/skills/one-shot/SKILL.md#the-wave-batch)); a
   change outside Phase 0 completes Red → Green → Refactor → Lint before
   starting the next behavior.
5. **Atomic commits, announced** — commit autonomously after each passing TDD
   cycle and after completing Phase 0 artifacts; one behavior or milestone per
   commit, and a function with a Phase 0 suite committed once
   ([the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)).
   No per-commit approval prompt — announce each commit as it lands (SHA +
   message) so the human can audit and revert; new commits only, so every
   checkpoint is droppable. Pushing remains human-gated
   ([§ Git Policy](#git-policy)). The Phase-0 human review gate fires as
   [the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)
   says. Under orchestrated fan-out
   ([§ Orchestrated delegation](#orchestrated-delegation)) each worker's commits
   are still announced individually for audit (full SHA + message); the
   orchestrator only orders the ledger per-subtree — presentation, not
   aggregation — and the safe revert unit is the subtree. Message format in
   [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).
6. **Plans are execution checklists, not references** — every plan document
   explicitly lists every required workflow step: Phase 0 DDD steps, every
   review node — with the checklists it adds outside Phase 0 — and the full
   review, sandbox checkpoints, commit steps, and quality checks. "Follow
   AGENTS.md" is not a plan step — an assumed-in-context rule is not a
   substitute for an explicit step written where the work happens. Plans must
   also include at least one **Mermaid data-flow diagram** (or sequence/state
   diagram) for any code change crossing modules or layers — a hook's included —
   or a config change crossing them, such as a CI job that runs the repository's
   scripts, making the before/after data path visually obvious; a plan whose
   changes are prose only — documentation or governance text — has no data path
   to show and owes none, the human's rule.
7. **Stop at the emergency brake** — the conditions in
   [§ Emergency Brake](#emergency-brake-and-redirects) stop work immediately and
   surface to the human.
8. **No confident guessing** — when uncertain, say so and investigate rather
   than confirming assumptions. Quantify certainty on technical claims.
9. **Read whole files, never split** — when reviewing, auditing, or comparing
   files, read each file end-to-end yourself; if a file is too long for one
   pass, paginate deliberately and cover every line. Instruct subagents to do
   the same — never assign one agent lines 1–100 and another lines 100–200.
   Summaries compress away exactly the anomalies an audit is looking for.
10. **Always run a Plan-agent design pass in plan mode** — after exploration and
    before exiting to request approval, spawn a Plan subagent to design and
    adversarially validate the approach. Never skip it because the design feels
    templated; the independent pass catches honesty, scope, and architecture
    gaps the implementing agent rationalizes away. Only the human can waive it.
11. **Invoke the machinery by name** — adversarial reviews run on the registered
    `reviewer`, at the review nodes and the full review
    ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
    broad fan-out reads go to Explore subagents. Do not substitute in-context
    self-review for either. Current-generation agents under-reach for subagents
    by default; this line is the counterweight.
12. **Validate every handoff with a context-free agent** — before handing off at
    any increment-cluster or phase boundary (and before any deliberate
    cold-start), spawn a fresh subagent with NO session context, give it the
    RESUMPTION POINT plus the launch/handoff prompt, and have it report whether
    it could orient and execute the next step and exactly where it would
    stumble. Apply its must-fix findings before the handoff is final. The author
    holds all the context the next agent lacks and is therefore structurally
    blind to their own gaps — this is the same bias-correction the reviews apply
    to code. **This step is routinely skipped — writing the handoff feels like
    finishing, so the validation never runs. Do not skip it.** Only the human
    waives it. (Full protocol:
    [the `handoff` skill § 3](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory).)
13. **Every repo-state claim in writing carries its source, except in commit
    bodies and chat** — a statement about what a file says, what a command
    outputs, what was ruled, or what a subagent found is never made bare. It
    carries `[measured: <command run this session>]`,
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
- [ ] **Enter plan mode** — unless trivial or the user said "skip plan mode"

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

| When you…                                                     | Read first                                                                                                                                                                                                                                                 | Automated checks                                                                                                                                                                                                                                                                                                                                                                     | Review                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| write new code, or establish a module, contract or region     | [the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite) — path A, or the lite path at `ddd: off` — then, for each function, [the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster) | [the static gate](./.claude/skills/phase-0/SKILL.md#the-static-gate) and the unit project against the baseline; the cluster's steps 3 to 8; `check:security-trigger` on every commit                                                                                                                                                                                                 | the Phase-0 node ([`phase-0` § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0)), each slice's on paths A and B, and the cluster's step 9                                                                                   |
| change existing code, or reshape a module, contract or region | the same — path B, or the lite path at `ddd: off`                                                                                                                                                                                                          | the same                                                                                                                                                                                                                                                                                                                                                                             | the same                                                                                                                                                                                                                                                                           |
| make a trivial fix or a correction                            | [DEV.md § Phase 1: TDD Implementation](./DEV.md#phase-1-tdd-implementation), with its [§ Sandbox Checkpoints](./DEV.md#sandbox-checkpoints--user-observable-features) for a user-observable change                                                         | the static gate and the unit project; `check:security-trigger`                                                                                                                                                                                                                                                                                                                       | [checklist 6](./.claude/skills/adversarial-review/checklists.md#6-docs-and-governance), fresh, with the checklists its change owes ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)); a config-only commit gets this review alone |
| edit docs, governance or prose                                | [the `lossless-editing` skill § Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)                                                                                                                                          | prettier, markdownlint and `check:governance -- --packet` (the pre-review sweep, [`adversarial-review` § Before a review spawns](./.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns)), and `test:hooks` and `typecheck:scripts` where they apply ([checklist 6](./.claude/skills/adversarial-review/checklists.md#6-docs-and-governance)); `check:security-trigger` | checklist 6, fresh, with the checklists its change owes                                                                                                                                                                                                                            |
| move, split or rename                                         | [the `lossless-editing` skill § Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline)                                                                                                                                   | the same, the unit run, and the `--migration` lister                                                                                                                                                                                                                                                                                                                                 | [checklist 7](./.claude/skills/adversarial-review/checklists.md#7-transport), fresh — for a governance document, checklist 6, fresh, with checklist 7's items ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes))                   |
| end the session                                               | [§ Git Policy](#git-policy)'s merging and cleanup, [`adversarial-review` § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review), [the `handoff` skill](./.claude/skills/handoff/SKILL.md)                                        | `check:merge` and `check:push-coverage`, where they apply                                                                                                                                                                                                                                                                                                                            | the [security review](./.claude/skills/adversarial-review/SKILL.md#security-review) at its dial, then the full review; a handoff's [checklist 5](./.claude/skills/adversarial-review/checklists.md#5-handoff)                                                                      |

**Every other rule:**

| When you…                                    | Read                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| write or review code or tests                | [the `conventions` skill](./.claude/skills/conventions/SKILL.md) — its [codebase-conventions.md](./.claude/skills/conventions/codebase-conventions.md), [testing.md](./.claude/skills/conventions/testing.md), [readability.md](./.claude/skills/conventions/readability.md) and [self-review.md](./.claude/skills/conventions/self-review.md)                                                         |
| fan workers out                              | [the `fanout` skill](./.claude/skills/fanout/SKILL.md), with [§ Orchestrated delegation](#orchestrated-delegation) below                                                                                                                                                                                                                                                                               |
| commit                                       | [the `commit` skill](./.claude/skills/commit/SKILL.md) — the pathspec form, the message and body, the settings line and its dials                                                                                                                                                                                                                                                                      |
| spawn, run or resolve a review               | [the `adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md) — [§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes), [checklists.md](./.claude/skills/adversarial-review/checklists.md), [§ The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review), [§ Security review](./.claude/skills/adversarial-review/SKILL.md#security-review) |
| hand off, or run a long session              | [the `handoff` skill](./.claude/skills/handoff/SKILL.md) — context discipline, cold-start handoffs, handoff agency                                                                                                                                                                                                                                                                                     |
| work with Aran instrumentation               | [the `aran-weaving` skill](./.claude/skills/aran-weaving/SKILL.md)                                                                                                                                                                                                                                                                                                                                     |
| lint or format, or run a per-file checkpoint | [DEV.md § Linting Conventions](./DEV.md#linting-conventions)                                                                                                                                                                                                                                                                                                                                           |
| Fake It                                      | [DEV.md § Testing Strategy](./DEV.md#testing-strategy)                                                                                                                                                                                                                                                                                                                                                 |
| write a claim about repo state               | [DEV.md § Sourced claims](./DEV.md#sourced-claims)                                                                                                                                                                                                                                                                                                                                                     |
| decide what goes in docs, plans or handoffs  | [DEV.md § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)                                                                                                                                                                                                                                                                                                   |
| pick a model, or name a downgrade            | [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)                                                                                                                                                                                                                                                                                                                                             |
| decide what kind of work a unit is           | [§ Work routing](#work-routing) below, and [DEV.md § Work routing and ceremony](./DEV.md#work-routing-and-ceremony)                                                                                                                                                                                                                                                                                    |

Two testing rules have no other home: in-file helpers are tested **through the
public export**, never directly — helper-level tests would re-couple what the
within-file extraction freedom decouples; and tests import from `vitest`
explicitly, never through globals.

## Two-Tier Autonomy

The refactor boundary is mechanical, not judgment:

- **Intra-file** changes (internal phases of a single function, helper
  extraction within the file): autonomous.
- **Inter-file** changes require a user check-in if ANY trigger fires: a file is
  added to or removed from the data flow; a file's input/output shape changes; a
  phase annotation changes (throws / pure / async); in a module that owes no
  DOCS, a call from one of its files into another or into a nested module
  ([the `phase-0` skill § 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)).
  Extracting a helper to a new domain-related file IS a trigger; extracting to a
  domain-agnostic utility (freeze, merge, clone — invisible in data-flow
  diagrams) is NOT. A function grown into a folder of its own, its helpers
  beside its entry, fires no new-domain-file trigger while the entry keeps the
  signature its DOCS — or, where none is owed, its stub — gives
  ([the `one-shot` skill § Growth](./.claude/skills/one-shot/SKILL.md#growth)).
- A `DOCS.md`, where one is owed, is an architectural contract; updating it, or
  whether one is owed, requires user approval.

The same shape applies to **conversational decision points**: pick reasonable
defaults on naming, formatting, and mechanical choices — note them rather than
asking — and reserve questions for scope changes, architecture, and destructive
actions. Edit boundaries and decision points are the two tiers of one autonomy
rule: small and reversible → proceed and note; structural or irreversible →
check in.

## Plan Constraints

- Plans describe **behavior, not implementation** — no function bodies, no
  statement sequences. TypeScript type declarations ARE encouraged (they pin the
  contract); pseudocode is OK for describing a proposed strategy. The bright
  line: anything that looks like executable code belongs in the source file. TDD
  discovers the implementation; the sketch constrains the structure; the plan
  names what each increment does and what types enter and exit.
- Plans start from completed work and list ONLY unimplemented work.
- **Repo-state claims in the plan carry their evidence** —
  `[measured:]`/`[read:]`/`[relayed:]`, per
  [DEV.md § Sourced claims](./DEV.md#sourced-claims). A plan is one of the four
  auditable surfaces, and the human's approval gate is where a stale fact does
  the most damage.
- Before starting, verify understanding with the user: what will be built, what
  constraints apply, what success looks like.

---

## Git Policy

**Default workflow: each session commits on its own branch, in its own
worktree.** Frequent atomic commits on that branch provide rollback points, and
the branch reaches its base through the merge gate below, so agents work without
the human merging each branch. A session that writes in the repository makes one
agent worktree before its first edit — `npm run worktree:make -- <branch>`, run
from the top level of the shared tree (the working checkout the session launched
in), on a new branch from the shared tree's own branch, never from `origin` —
and works in it, `<wt>` being the path make printed, under
[DEV.md § Shared-worktree git mechanics](./DEV.md#shared-worktree-git-mechanics)'s
translation rule: git through `git -C '<wt>'`, npm and node in
`(cd '<wt>' || exit 1; …)`. One worktree per session, never per worker: its
spawns — workers, reviewers, validators — work in that same worktree, and never
make, remove or merge a worktree or a branch, nor delete one; the session does.
Agents create branches only through make, or where the human explicitly
instructs a branch in the current conversation. The human's launch prompt can
place a session elsewhere — "directly on it", the shared tree's own branch, as
before — the human's rule, not an agent's exception. Two things stop or bound
worktree work: make's notice that the shared tree's
`.claude/settings.local.json` lacks the governance exclude stops the session,
which removes what it made (`npm run worktree:remove -- <branch>`, then
`git branch -d <branch>`) and goes to the human
([scripts/README.md § Agent worktrees](./scripts/README.md#agent-worktrees));
and a file-tool edit to a governance file under `<wt>` asks the human through
the `ask` rules' `.worktrees/*/` forms, while the governance-advisory's checker
findings do not reach `.worktrees/` — an agent edits one only on the human's
instruction in the current conversation, as anywhere
([§ Orchestrated delegation](#orchestrated-delegation), the governance surface).
A handoff written mid-branch names `<wt>`, the branch, the base and the base tip
make printed; its successor runs no make and inherits the merge and the cleanup.

**Merging and cleanup** — the session's, for its own branch, in this order:

1. **The base into the branch**, where the base moved since make or the last
   base merge: `git -C '<wt>' merge --no-ff 'refs/heads/<base>'`, only while
   `<wt>` is clean, at a wave boundary. On a conflict the session resolves only
   the paths whose resolution it can name in one sentence each (the `one-shot`
   FIX test), stages them by explicit path (`git -C '<wt>' add -- <paths>`),
   runs the static checks over them, and concludes with
   `git -C '<wt>' merge --continue` in the form the human's hook passes — until
   the hook passes it, it is denied and the session aborts; otherwise — a
   resolution it cannot name, a governance file it was not instructed to edit, a
   peer's contract — `git -C '<wt>' merge --abort`, and the human. Never
   `git commit -i`.
2. **The merge check**: `(cd '<wt>' || exit 1; npm run check:merge -- <base>)`
   prints ready, with the tips it judged and the merge command
   ([scripts/README.md § Merge check](./scripts/README.md#merge-check)).
3. **The review of the merged state**: the merging session's full review, its
   SHA list empty or not, reading the merged state as
   [the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
   gives; its fixes re-verified, then step 2 again; a base that moved again,
   step 1 again.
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
  (new commits only), `git fetch` (without `--prune`); the two merges of
  **Merging and cleanup** — the base into one's own branch and one's own branch
  into its base, each `git merge --no-ff` — with `git merge --abort` where those
  steps give it
- Branch creation: through `npm run worktree:make -- <branch>`; otherwise
  `git branch <new-name>`, `git checkout -b <new-name>` — only when the user has
  explicitly instructed a branch in the current conversation
- Cleanup of one's own merged branch: `npm run worktree:remove -- <branch>`
  (never a bare `git worktree remove`) and `git branch -d <branch>`

> **Every worktree is shared, and the commit form is enforced by a hook.** The
> shared tree's index is shared with peer sessions and hosts every merge into
> the base; an agent worktree's index is shared with the session's own workers.
> A commit with no explicit pathspec after `--` is DENIED at `PreToolUse`,
> because an unscoped commit takes whatever is staged — including a peer's
> files. The canonical rules — the stage-and-commit sequence and the
> `index.lock` retry in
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
- Destroying work: `git checkout [<commit>] [--] <path>` / `git restore <file>`,
  `git clean -f`, `git branch -D`, `git branch -d` on any branch but one's own
  merged one, and with `--force`/`-f` or `-r` on any (a remote branch: policy
  only, the hooks pass `-r`), `git worktree remove` other than through the
  remove command, and `--force` on it, `git tag -d`, `git fetch --prune`
  (deletes local remote-tracking refs); another session's worktree or branch is
  never touched. Two exceptions. First, a reroll's new worker — a `tdd-worker`
  whose brief carries a non-empty attempt digest — resets the function's own
  paths its brief names to the last commit by writing each file's
  `git show HEAD:<path>` content back with its edit tool, as
  [the `one-shot` skill § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll)
  gives, never by a git command or a shell redirect; the attempt it discards is
  uncommitted by design, and the cases of its added tests survive in the digest.
  A second: an agent may revert its own uncommitted edits — the hunks its own
  edit-tool calls wrote in this session, whose text it still holds and
  `git diff HEAD -- <path>` still lists, each edited back to the text it
  replaced, hunk by hunk, with its edit tool only: never a file's HEAD content
  or any whole copy written back, never a git command, a shell redirect or
  another shell command, and never a hunk a subagent, a peer or an earlier
  session wrote, or one something it read names as its own. A hunk whose text it
  no longer finds and a file it created go to the human, a hunk it staged is
  edited back the same way and its path staged again, and a `tdd-worker` reverts
  its own edits only inside a FIX — trying a different approach is a REROLL, its
  attempt left in place
  ([the `one-shot` skill § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll)).
  This is the human's accepted risk that a peer's hunks in the same file go with
  them, since in a shared tree its own edits cannot be told from a peer's file
  by file. Every other restore stays forbidden, by any means.
- Shared-index hazards, denied by the governance-guard: `git stash` (any form,
  `list` included), index sweeps (`git add -A`/`--all`/`-u`/`--update`, `.` or
  `:/`), `git commit -i`/`--include`, `git merge --no-commit`, and hook bypasses
  (`git commit --no-verify`/`-n`, `git merge --no-verify`, setting `HUSKY` or
  `SKIP_GOVERNANCE_HOOKS`, changing `core.hooksPath`) — the git hooks judge only
  your commit's own blobs and write nothing, so commit and merge through them
- Undoing history: `git revert`, `git cherry-pick` — these are additive, but the
  agent does not unilaterally undo or replay history; prompt the human
- Merging: `git merge` but the two merges of **Merging and cleanup** — beyond
  the session's own branch, branch topology is the human's decision; a
  conflicted merge concluded other than by `git merge --continue` as step 1
  gives it
- `--no-gpg-sign` unless the user explicitly requests it

**Rule of thumb**: if undoing the command would require a force-push or a reflog
rescue, it is destructive — never run it. If it only adds new commits the human
can drop later without losing unrelated work, it is additive — the agent may run
it.

For forbidden actions, prompt: "Ready to [action] — would you like me to run
`git [command]`, or would you prefer to do it yourself?" For allowed actions,
describe what's about to happen in plain language before running it.

### Git checkpoints

Commits are autonomous and announced; pushing is prompted:

- After Phase 0: commit
  `docs: establish [module] domain model and architectural sketch`, announce the
  SHA, and stop at the human gate where the path has one
  ([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)).
- After each passing TDD cycle of a code change outside Phase 0, and once for
  each function with a Phase 0 suite
  ([the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)):
  commit `add: [behavior this commit implements]` and announce the SHA.
- After the last increment: the branch merged and cleaned up as **Merging and
  cleanup** gives, then "Sprint complete — ready to push `<base>`" — the push
  itself stays with the human.

**Commit messages and bodies** follow the contract in the `commit` skill
(`.claude/skills/commit/SKILL.md`): a subject and the settings line, nothing
else, unchecked (the human's rule), and the pathspec commit form.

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

These bind a session working without plan mode and a fresh reviewer — a tool
outside Claude Code (Cursor, Copilot, a CLI agent with no registered subagents),
or a session the human has told to skip plan mode — the human's rule. In a
planned session, plan mode and the review nodes do their job: multi-file
changes, refactors and architectural changes route through plan mode and
incremental breakdown (invariants 3, 6 and 10) and are exactly what the workflow
is for ([§ Emergency Brake](#emergency-brake-and-redirects)).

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

When something breaks: stop. You may revert your own uncommitted edits — a
`tdd-worker` only inside a FIX, and for it a different approach is a REROLL, its
attempt left in place; any other restore of the last known working state is a
human action under the git policy, but for its other named exception, the
reroll's reset ([§ Git Policy](#git-policy)) — prompt the user about any other
restore. When stuck, say "I'm stuck" — asking beats shipping broken code. Never
edit a file without understanding why it exists.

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
  ([the `fanout` skill § 1](./.claude/skills/fanout/SKILL.md#1-decompose-from-the-type-defined-dag))
  — running
  [the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)
  and committing green — every gate, never split mid-cluster: a function's
  cluster stays with one worker, and a REROLL restarts it. Parallelize only
  committed-and-covered subtrees that pass the guard, bottom-up
  ([§ Dependency-order coverage](./.claude/skills/conventions/testing.md#dependency-order-coverage)).
  Each worker is a mini cold-start — its brief names the module README where it
  has one, DOCS where one is owed, and types, its cluster contract and the exact
  skill sections it reads
  ([the `fanout` skill § 3](./.claude/skills/fanout/SKILL.md#3-every-brief-is-a-cold-start))
  — this file is already in its context through the import, and is not re-read,
  but for the exception in this file's opening paragraph. Validate the
  **decomposition** before each fan-out wave
  ([the `fanout` skill § 4](./.claude/skills/fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)).
- **The orchestrator** holds the spine — `types.ts`, the DOCS `## Data flow`
  diagram where one is owed, the plan/gate ledger — and reads committed
  contracts at DAG joins to catch seam-slop (Always Works™ at the seam can't be
  delegated). Lean ≠ blind: it writes no per-worker churn and serializes its own
  spine edits.

**Workers report DONE | BLOCKED | FLAG — no fourth channel**, a wave-batch
worker one line per function. DONE = verified and committed (no "green but
unverified" — that is BLOCKED, or out of scope and already on the DAG; coverage
a node test can't reach → move the test). BLOCKED = can't finish; the
orchestrator pivots. FLAG = every case
[the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports)
lists, among them an inter-file contract boundary (the
[two-tier rule](#two-tier-autonomy), delegated; `types.ts`/DOCS changes, and
whether a DOCS is owed, still need human approval) and a suspected cross-subtree
coupling the orchestrator then checks at the seam. Gates are unchanged; the win
is a permanently lean, coherent orchestrator — not throughput.

**Registered instruments** (discoverable by name; each contract lives in its own
file): the `tdd-worker` subagent (`.claude/agents/tdd-worker.md`) is the worker
contract above, launched by `subagent_type` — until orchestrators launch it by
name, its contract covers nothing; the `reviewer` subagent
(`.claude/agents/reviewer.md`) runs every review an agent spawns; the
`harness-probe` subagent measures the live subagent harness at harness/model
upgrades; the `fanout` skill builds worker briefs around measured baselines
(`scripts/repo-facts.mjs` output pasted, never retyped); the `handoff` skill
builds and context-free-validates resumption points, ending in the human's
last-mile instructions.

**Governance surface (invariant):** `CLAUDE.md`, `.claude/agents/*.md`,
`.claude/skills/**`, `.claude/hooks/**`, `.claude/settings.json`, `DEV.md` and
`AGENTS*.md`, and in an agent worktree `.worktrees/*/CLAUDE.md`,
`.worktrees/*/DEV.md`, `.worktrees/*/AGENTS*.md` and the whole of
`.worktrees/*/.claude/**`, are governance surface — agents never edit them
without explicit human instruction in the current conversation. If a review is
in flight, reviewers read the working copy, not the baseline.

### Execution mechanics

- **The shared-worktree git mechanics are canonical in DEV.md and the `commit`
  skill, not here** —
  [DEV.md § Shared-worktree git mechanics](./DEV.md#shared-worktree-git-mechanics)
  carries the foreign-debt baselines, and
  [the `commit` skill](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form)
  the pathspec commit form and the `index.lock` retry. They bind every agent and
  tool in this repo. Fan-out adds one obligation on top: the orchestrator
  captures those baselines **before** launching and bakes the numbers into every
  worker brief, so each worker knows which failures are not its own.
- **Script-driven fan-out is blocked pending measurement.** A _script-driven_
  fan-out is one where a deterministic script spawns and sequences the workers
  instead of you — the harness's "ultracode" mode. It is not available, and your
  answer when asked for one is no until it is. **This leaves ordinary fan-out
  untouched**: that stays your default, on your judgment, with the human
  overriding to synchronous. Five things are unmeasured, and the block is what
  keeps them from being discovered in production: whether a script can set its
  workers' agent type to `tdd-worker` at all — without that, nothing carries the
  pathspec commit form into a shared index
  ([the `commit` skill](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form));
  whether a script can deliver the brief `tdd-worker` requires, measured
  foreign-debt baselines included, or every worker reports BLOCKED on arrival;
  whether a script can spawn step 9's `reviewer` for a worker and resume the
  worker with its verdict mid-script; whether pathspec commits and the
  `index.lock` retry hold at a script's concurrency, having been sized for
  hand-launched waves; and whether per-agent worktree isolation is usable at all
  under [§ Git Policy](#git-policy)'s one worktree per session, its workers
  sharing it. **`harness-probe` measures none of these today** — closing the
  block needs it _extended_, and the first script-driven launch is itself that
  probe: no real work, human opt-in, scoped to measuring what a hand-launched
  session cannot reach. Nothing mechanical enforces this; the guard hooks match
  command shapes, not spawn modes.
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
— on the registered `reviewer`, on the `review` dial's model — with the
checklist the node names and that checklist's inputs
([`.claude/agents/reviewer.md` § Per review](./.claude/agents/reviewer.md#per-review));
every session ends with the security review at the `security` dial's level and
then
[the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
the last review over the session's SHA list; every commit runs the per-commit
security trigger, and a branch is called ready to push only after
[the coverage check](./.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push).
When you dispatch a security review, read its
[§ When it runs](./.claude/skills/adversarial-review/SKILL.md#when-it-runs),
[§ Built-in review commands](./.claude/skills/adversarial-review/SKILL.md#built-in-review-commands)
and
[§ Fixes and record](./.claude/skills/adversarial-review/SKILL.md#fixes-and-record)
yourself
([the skill's § Security review](./.claude/skills/adversarial-review/SKILL.md#security-review));
when you dispatch a review node, read
[its § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)
and the checklist the node names, with the focus areas or the skill section it
cites.

Quick reference:

- A review uses a separate read-only reviewer returning **PROCEED** (continue),
  **CONSIDER** (document a response to each concern, then continue), or
  **PAUSE** (present to the human, wait).
- **Pass file paths and the baseline SHA, never pasted contents.** Record
  `git rev-parse HEAD` at plan approval; the full review reads the session's SHA
  list, `git show -M <sha>` per commit, itself. Reviewers have Read and Bash —
  `git grep` covers search; let them pull their own inputs.
- **Pass the `review` dial's model** — by default the session's own, as its
  alias (the full review a downgrade fires excepted,
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)), unless the human
  sets another, the human's rule — as the `model` parameter of every review
  spawn: the registered `reviewer` carries no model pin, so without it a review
  would inherit the spawning session's model. The `fanout` skill § 4 launch
  check and any checker a brief adds before a review get no `model` parameter
  and inherit the session's. The reasoning lives in
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch).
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
- **Repo-state claims carry `[measured:]` / `[read:]` / `[relayed:]` with their
  evidence** in writing; commit bodies carry none, and chat is not required to.
  Certainty quantification says how sure you are; the tag says what you are sure
  _from_ — and the failures this repo has actually shipped were confident, not
  uncertain. Full rule and the audit command:
  [DEV.md § Sourced claims](./DEV.md#sourced-claims).
- **You may say anything whose worst case is more expense. You may never say
  anything whose worst case is fewer gates.** Naming a session's model is a
  resource call and is yours to make; the dials are not, and none is yours to
  set
  ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)).
  Full rule — including what a downgrade must name, and why "this increment is
  mechanical" is a banned route rather than a banned conclusion:
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch).
- **Before you propose a guard — a check, a rule, a test row — ask the human's
  two questions: does it use tokens, and does the thing it guards really
  matter?** Tokens: what it costs to write, review and keep, and to run. Matter:
  how likely the failure is, how bad, and whether something already catches it.
  Propose it only where the answers earn it, and give them when you do. This
  weighs what you add; it never lowers a dial or skips a review or step the
  rules already owe ([§ Execution mechanics](#execution-mechanics), "No
  agent-side lightening"), and a reviewer's point is not weighed this way: it is
  fixed now, as
  [the `adversarial-review` skill's Batch-fix rule](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)
  gives — the general rule.
- **Lean toward automated checks and your own autonomy, the human opting in**
  (the human's heuristic: you tend to yak shave and nitpick): pass a validation
  to an automated check wherever one can carry it, spend tokens only where they
  buy accuracy, and go on without waiting wherever a check or a recorded
  observation will do — the human keeps control through what they opt into: the
  dials, a `🔍 human` mark, the checkpoints they name. Like the two questions,
  it weighs what you add and how you ask; it never lowers a dial or skips a
  review, step or human answer the rules owe
  ([§ Execution mechanics](#execution-mechanics), "No agent-side lightening").

---

## Work routing

Two questions govern every piece of work here — **what kind of work is this**,
and **how heavily is it reviewed** — and they are answered in
[DEV.md § Work routing and ceremony](./DEV.md#work-routing-and-ceremony) and the
dials. Every commit records the human's dials, an unset one at its default, in
the form
[the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)
gives; at Phase 0 you ask for each dial not set, and for `twin-doc` — **the twin
ask** —
([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot),
[§ 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)).
**Outside Phase 0 no dial is asked**, and there is no twin ask: the commit
carries the module's standing `twin-doc` value, and `none` where none was ever
established — the human's rule.

---

## References

- [DEV.md](./DEV.md) — Fake It, sub-model dispatch, linting, and the reference
  sections the index above names
- `.claude/skills/` — the `adversarial-review`, `aran-weaving`, `brainstorm`,
  `commit`, `conventions`, `fanout`, `handoff`, `lossless-editing`, `one-shot`
  and `phase-0` skills
- `.claude/agents/` — the `reviewer`, `tdd-worker` and `harness-probe` subagents
- [HUMANS.md](./HUMANS.md) — the human collaborator's manual
- `src/` directory READMEs — module-specific context
- API contracts live as JSDoc/TSDoc in source; no generated-docs pipeline is
  currently wired
