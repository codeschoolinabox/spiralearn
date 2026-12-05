---
name: commit
description:
  How to commit here — the pathspec commit form through the git hooks, the
  message and body contract, and the settings line with every key it can carry,
  every dial on every commit. Load before writing a commit body or running git
  commit.
---

# commit

## Shared-worktree commit form

Canonical for **every** agent and tool that commits here — every worktree here
is shared: concurrent sessions stage into the shared tree's index, and a
session's workers into its own agent worktree's. In an agent worktree every
command below runs under
[DEV.md § Shared-worktree git mechanics](../../../DEV.md#shared-worktree-git-mechanics)'s
translation rule — `git -C '<wt>' add …`,
`git -C '<wt>' --no-optional-locks diff …`, `git -C '<wt>' commit … -- <paths>`,
and `(cd '<wt>' || exit 1; npx prettier --check --ignore-unknown <paths>)`, its
paths relative to `<wt>`.

- **Concurrent commits share one worktree — commit with a pathspec.** Stage and
  commit in ONE shell invocation, so a peer's `git add` cannot land between your
  add and your commit: `git add <explicit paths>` →
  `git diff --staged --name-only` → `git commit -m "…" -- <your paths>`; a path
  `git rm` removed is named to the opener and after `--`, never to `git add` or
  prettier. First in that invocation, before its `git add`, the opener runs —
  your paths staged before it, as their reviews read them:
  `git --no-optional-locks diff --quiet --no-ext-diff -- <your paths> && test -z "$(git ls-files --others --exclude-standard -- <your paths>)"`.
  `git ls-files` prints an untracked file and still exits 0, so its output's
  emptiness is what is tested. The opener proves the working tree equals the
  index and no untracked file sits in your paths; that the index is what a
  review read is not yet checked
  ([`adversarial-review` § A pass per commit](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)
  names the gap). On either failure the change goes back to its reviews as an
  edit after their verdicts. **The pathspec is the protection, not a clean
  index.** A peer staging into the same index is normal and is not yours to fix:
  never unstage their files, and never treat their presence as a reason to stop.
  Read the staged list to see what you are about to commit and to catch your own
  over-staging — it is a check on your pathspec, not a precondition on the whole
  index, because "the staged set is exclusively mine" is not something a shared
  tree can offer. On an `index.lock` collision, wait briefly and retry. **The
  pathspec protects other files, never another agent's edits to yours** — a file
  a peer has modified or staged cannot be committed by you without taking their
  work with it, so leave it and say so.
- **Commit through the git hooks, even when a peer's files are staged.** The git
  hooks check only your commit's own blobs and write nothing, so a peer's staged
  work is safe. Run `npx prettier --check --ignore-unknown <your files>` first
  and fix what the hooks report. The message body carries the settings line your
  brief gives (`-m "<subject>" -m "<settings line>"`, or `-F <body file>`), and
  nothing else ([§ Messages and bodies](#messages-and-bodies)).
  `git commit --no-verify`/`-n`, `git commit -i`/`--include`,
  `git merge --no-commit` and `--no-verify`, setting `HUSKY` or
  `SKIP_GOVERNANCE_HOOKS`, changing `core.hooksPath`, `git stash` (any form) and
  index sweeps (`git add -A`/`-u`/`.`), a pathspec commit no opener precedes,
  and a shell write onto a file under `src/` are denied by the governance-guard
  — see [AGENTS.md § Git Policy](../../../AGENTS.md#git-policy) and
  [.claude/hooks/README.md § Roster — the governance-guard](../../hooks/README.md#roster--the-governance-guard).
- **Merge through the gate, in the shared tree.** A session merges its own
  branch into its base only after
  [AGENTS.md § Git Policy](../../../AGENTS.md#git-policy)'s earlier steps —
  `check:merge` printed ready and the merging session's full review passed — in
  one invocation run in the shared tree, `<base tip>` and `<branch tip>` the
  tips `check:merge` printed:

  ```sh
  { test "$(git symbolic-ref HEAD)" = 'refs/heads/<base>' || { echo 'gate: not on the base' >&2; false; }; } &&
    { test "$(git rev-parse HEAD)" = '<base tip>' || { echo 'gate: the base moved' >&2; false; }; } &&
    { test "$(git rev-parse 'refs/heads/<branch>')" = '<branch tip>' || { echo 'gate: the branch moved' >&2; false; }; } &&
    { git diff --cached --quiet || { echo 'gate: the index is not clean' >&2; false; }; } &&
    { git merge --no-ff 'refs/heads/<branch>' || {
        echo 'gate: git refused the merge or left it unfinished' >&2
        test -e "$(git rev-parse --git-path MERGE_HEAD)" &&
          test -z "$(git diff --cached --name-only | grep -vxF -f <(git diff --name-only '<base tip>' '<branch tip>'))" &&
          git merge --abort
        false; }; } &&
    { test "$(git rev-parse 'HEAD^{tree}')" = "$(git rev-parse 'refs/heads/<branch>^{tree}')" || { echo 'gate: FLAG — merged, trees differ' >&2; false; }; }
  ```

  It runs in bash, the process substitution included. Never `--no-commit`,
  `--no-verify`, a fast-forward or a squash. Each failure names itself on
  stderr. "The base moved" goes back to the base merge, `check:merge` and the
  review of the new range where
  [the full review](../adversarial-review/SKILL.md#the-full-review) owes one.
  Any other failed check or git refusal stops it — never unstage, stash, restore
  or retry — and goes to the human, or waits for a peer's staged files to clear:
  here alone a peer's staged files are a reason to stop, the written exception
  to the first bullet's rule. git refuses the merge on its own while the shared
  tree's index differs from HEAD, while an unstaged edit overlaps the branch's
  paths, or while an untracked file sits at a path the branch adds; an unstaged
  edit elsewhere stays unstaged [measured: git 2.50.1, a scratch clone]. A merge
  left unfinished — only a pre-merge-commit refusal can leave one, since the
  base is inside the branch — is aborted in the same invocation, which narrows
  the window to that hook's run: `git merge --abort` discards a change a peer
  staged during it, its working-tree edit included [measured: git 2.50.1, a
  scratch repository]. So the abort runs only while every staged path is one of
  the branch's; a staged path outside them is a peer's, and the merge is left
  unfinished for the human instead. A peer's change to one of the branch's own
  paths during the hook cannot be told apart and is lost — a risk the human
  weighs. Then the human. A tree that differs after a committed merge is a FLAG:
  undoing it is the human's. A merged branch that changed `package.json` or the
  lockfile leaves the shared install stale: tell the human.

- **Plans, handoffs and launch briefs paraphrase this rule and are not kept in
  sync; where one differs, this section binds.**

## Messages and bodies

**A commit message is its subject and its settings line, nothing else** — the
human's rule: written once, never reviewed, checked or fixed; no agent spends
tokens on it.

- **Subject**: imperative voice, one line, the behavior or artifact — not the
  mechanical change. Prefixes: `add:` (new behavior), `docs:`
  (documentation/types/README), `fix:` (correcting broken behavior), `refactor:`
  (structural change, no behavior change).
- **Body**: the settings line ([§ The settings line](#the-settings-line)), the
  only record of the dials, and the trailer the harness asks for. No review
  lines, ruling quotes, pass lines or prose: verdicts, a piece of work's
  rulings, drops and readings go in the plan file, which the reviews read, and a
  governance rule's ruling in its HUMANS.md entry
  ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)).

**A rule amendment ships as its own commit**. When a change alters a standing
rule — in DEV.md, in the governance files, or in a module's own contract — it
lands alone, with the amendment as the subject line — but where the plan the
human approved groups several rulings from one ask batch, they land in one
commit, its subject naming the amendments, the human's exemption.

## The settings line

Every commit's settings line carries every dial — `ddd`, `tests`, `review`,
`security`, `batch`, `batch-review`, `worker`, `worker-review`, `plan` — an
unset one at its default. The dials are the human's, set per piece of work (why,
in [HUMANS.md § Governance rationale › commit](../../../HUMANS.md#commit)).

**Where:** the **commit body**. It is reachable through `git log --grep`,
immutable once written, and bound to the exact changeset the answers govern. A
plan file under `~/.claude/plans/` is **not** the dials' record. The form:

```text
work: software · twin-doc: none · ddd: on · tests: full · review: opus · security: off · batch: function · batch-review: function · worker: sonnet · worker-review: opus · plan: opus · prospective
```

The table gives the keys a settings line can carry, in this order, separated by
`·`. A line without `batch` or `batch-review` reads `function`, one without
`worker` reads `sonnet`, one without `worker-review` its `review` value, and one
without `plan` the session's model. The push coverage check's reader ends a
`twin-doc` value only at `ddd:`, `tests:`, `review:` or `security:`. So a
`batch`, `batch-review`, `worker`, `worker-review` or `plan` key written
straight after an empty `twin-doc:` would be read as its value; this order never
puts one there:

| Key             | Values (default first)                                                      | Whose                                                                         | What it means                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `work`          | `software` · `curriculum`                                                   | the agent states it, derived from the path                                    | [DEV.md § Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `twin-doc`      | `none` · `machine` · `user` · `data` · `learner` · `teacher`, or a `+` list | asked of the human at Phase 0 step 0.2; otherwise the module's standing value | [`phase-0` twins.md § The twin-doc value](../phase-0/twins.md#the-twin-doc-value)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ddd`           | `on` · `off`                                                                | the human's                                                                   | `off` is the lite Phase 0: types, JSDoc'd stubs and skipped tests, with no README, DOCS or twins and no human gate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tests`         | `full` · `examples`                                                         | the human's                                                                   | `full` runs example and property tests with coverage and Stryker, the property tests and Stryker each skipped for a unit whose stub's JSDoc opts out, and — once Jazzer.js and a long fast-check script are in `package.json` — long fast-check runs and a fuzz step (or a JSDoc opt-out); `examples` runs example tests with coverage only, the human's switch turning the rest off together ([`phase-0` § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0))                                                                                                                                                                                                            |
| `review`        | the session's model, as its alias · `opus` · `sonnet` · `fable` · `haiku`   | the human's                                                                   | the model every review runs on but step 9's, which `worker-review` sets — each review node, the full review and the security review run on a fresh registered `reviewer`, spawned with this model; by default the model of the session the human launched — its current model as the agent last knows it ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)), the full review a downgrade fires excepted, which runs on the pre-switch alias — the dial's own alias is written here and passed on every review spawn, so a cheaper session lowers its reviews; an older line's `fresh` or `self` named who ran its reviews, a fresh reviewer or the author, and is read as history |
| `security`      | `off` · `diff` · `trace`                                                    | the human's                                                                   | [`adversarial-review` § Security review](../adversarial-review/SKILL.md#security-review)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `batch`         | `function` · `wave`                                                         | the human's                                                                   | `wave` lets one fresh worker, the wave-batch worker, one-shot a wave batch — up to four functions of one wave ([`fanout` § 1](../fanout/SKILL.md#1-decompose-from-the-type-defined-dag)) — each against its own suite, through its own gates, to its own commit ([`one-shot` § The wave batch](../one-shot/SKILL.md#the-wave-batch)); the agent recommends `function` and never suggests `wave`                                                                                                                                                                                                                                                                                                                     |
| `batch-review`  | `function` · `wave`                                                         | the human's                                                                   | `wave` lets one fresh reviewer run step 9 of the cluster over a wave batch, one verdict per function ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)); recommended as `batch` is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `worker`        | `sonnet` · `opus` · `fable` · `haiku`                                       | the human's                                                                   | the model every `tdd-worker` runs on, passed as its `model` parameter where it is not `sonnet`, the pin in its definition ([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `worker-review` | the `review` dial's value · `opus` · `sonnet` · `fable` · `haiku`           | the human's                                                                   | the model step 9's review runs on ([`one-shot` § The cluster](../one-shot/SKILL.md#the-cluster)) — every round of it: a function's, a wave batch's one reviewer at `batch-review: wave` and a late function's own, a REROLL's, a fix that grows into a fresh round, a retry after a PAUSE — its re-verifies going back to that instance; a small path-B change's merged review stays on `review`, and so does step 9 where the per-commit security trigger fired on the function's commit at `diff` or `trace`, since that reviewer reads the pass ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)); unset, it is the `review` value                                            |
| `plan`          | the session's model, as its alias · `opus` · `sonnet` · `fable` · `haiku`   | the human's                                                                   | the model the Plan-agent pass, the `fanout` § 4 decomposition check and a checker a brief adds before a review run on — the handoff's context-free check is a review node, on `review` ([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch))                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| (direction)     | `prospective` · `retrospective`, which is blocked                           | the agent states it                                                           | [DEV.md § Prospective and retrospective documentation](../../../DEV.md#prospective-and-retrospective-documentation)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Merge this repository's branches without squashing: a squash would drop the
commit bodies that hold its settings lines, and the rulings older bodies hold. A
merge commit — the base merged into a branch, or a branch into its base — takes
git's own message
(`Merge branch 'refs/heads/<name>' into <the branch merged into>` [measured: git
2.50.1, both directions]) and carries no settings line, the one exception to
every commit carrying one; the push coverage check lists each for the human. A
settings line in history sets no dial for new work; a `tests: base` in an older
commit's line is a retired value, read as history — example and property tests
with coverage, no Stryker — and a `ceremony` key there is a retired key, read as
history: it named which reviews fired at that commit, by
[DEV.md § ceremony](../../../DEV.md#ceremony)'s table. The key table above
defines each value, not its procedure: the lite Phase 0, paths A and B and the
Phase 0 opt-outs are in
[the `phase-0` skill § Paths A, B and lite](../phase-0/SKILL.md#paths-a-b-and-lite);
the per-commit review is a review node of
[the `adversarial-review` skill](../adversarial-review/SKILL.md#review-nodes);
the property and Stryker steps outside Phase 0 are
[the `one-shot` skill](../one-shot/SKILL.md)'s.

No hook checks the line: write it once, from this section, and move on.
