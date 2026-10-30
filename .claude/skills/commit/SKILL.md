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

Canonical for **every** agent and tool that commits here — this worktree is
shared, and concurrent sessions stage into the same index.

- **Concurrent commits share one worktree — commit with a pathspec.** Stage and
  commit in ONE shell invocation, so a peer's `git add` cannot land between your
  add and your commit: `git add <explicit paths>` →
  `git diff --staged --name-only` → `git commit -m "…" -- <your paths>`. First
  in that invocation, before its `git add`, the opener runs — your paths staged
  before it, as their reviews read them:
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
  hooks check only your commit's own blobs and message and write nothing, so a
  peer's staged work is safe. Run
  `npx prettier --check --ignore-unknown <your files>` first and fix what the
  hooks report. The message body carries the settings line your brief gives
  (`-m "<subject>" -m "<settings line>"`, or `-F <body file>`), plus a
  `pin-change: <ruling>` line if you remove a pinned expectation — the
  commit-msg hook blocks a body without them. `git commit --no-verify`/`-n`,
  setting `HUSKY` or `SKIP_GOVERNANCE_HOOKS`, changing `core.hooksPath`,
  `git stash` (any form) and index sweeps (`git add -A`/`-u`/`.`) are denied by
  the governance-guard — see
  [AGENTS.md § Git Policy](../../../AGENTS.md#git-policy).
- **This rule has copies, and none is kept in sync.** Launch briefs under
  `.planning-handoffs/` and `START-HERE-*.md` carry their own paraphrases and
  several still teach the retired "staged diff must be exclusively yours"
  precondition; reconcile on contact rather than trusting them
  (`git grep -niE "exclusively (yours|mine)"`); several also still teach
  `git commit --no-verify` or `git stash`, both now denied
  (`git grep -niE "git commit.*--no-verify|git stash" -- .planning-handoffs/ 'START-HERE-*.md'`;
  `git commit -n`, abbreviated flags and the bypass variables are denied too,
  and this grep finds none of them).

## Messages and bodies

**Commit messages**: imperative voice, one line, describe the behavior or
artifact — not the mechanical change. Prefixes: `add:` (new behavior), `docs:`
(documentation/types/README), `fix:` (correcting broken behavior), `refactor:`
(structural change, no behavior change).

Before committing, run
`GOVERNANCE_RULINGS_TABLE=<the campaign's ruling table> node scripts/check-commit-message.mjs <message file>`
on the whole message file `-F` takes, subject first — it is the commit-msg
hook's own command (`.husky/commit-msg`), and the same variable prefixes the
`git commit`. Its settings-line, word and ruling-label checks read only the
message; its pin check, its security trigger and so its review-line check's
`checklist 6` clause and its pass-line check read the index, so it matches the
hook only once your paths are staged, and a finding on a peer's staged file is
theirs.

**Commit bodies follow one contract, at most 250 words below the subject:** one
or two sentences of what changed and why; the settings line
([§ The settings line](#the-settings-line)); one line per review that ran, its
final verdict with the reviewer's percentage — the reviewer's confidence in the
verdict — (`checklist 6, fresh: PROCEED 92%`; a commit that only answers a
review's findings carries its re-verify's line,
`re-verify of checklist 8, fresh: PROCEED 90%`; the other forms are
[`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)'s);
a security pass's own line where the trigger fires at `diff` or `trace`
(`security diff (staged), fresh: PROCEED 90%`); `pin-change: <ruling>` where the
commit removes a pinned expectation; and each ruling the commit applies as its
id and its label quoted as its table row gives it,
`S4b-R73 "It gets checklist 6, fresh (Recommended)"`
([scripts/README.md § Ruling-label check](../../../scripts/README.md#ruling-label-check);
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)). The settings
line's `review` value records the `review` dial's model, the one every review is
spawned with; a review that ran on another — the full review a downgrade fires —
names its model in its report's `Reviewed as:` line. Drops and readings go in
the plan file, which the reviews read; interim items, the gates run and the
rounds go there or nowhere: the diff and the code are the truth, and the body
points at them. The body is immutable once written, since amend is forbidden;
sourced-claim tags belong in the rest of what is written, not here
([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)).

**No agent review judges a commit message's form, subject or body — the human's
rule; the commit-msg hook alone does.** The full review reads bodies as evidence
— verdicts and rulings — and the coverage check before a push reads their
settings and security lines. The hook checks each quoted ruling label against
the campaign's ruling table where `GOVERNANCE_RULINGS_TABLE` names it — without
it, one advisory says the labels went unchecked — and blocks a missing or second
settings line, a retired `ceremony` key, more than 250 body words, a missing
review line — a commit that touches a governance document owes
`checklist 6, fresh`, or, where it only answers a checklist 6 or 8 review's
findings, that review's re-verify run fresh — a line under a retired review
name, a removed pinned expectation with no `pin-change:` line, and, where the
security trigger fires at `diff` or `trace`, a missing pass line
([scripts/README.md § Commit-message checker](../../../scripts/README.md#commit-message-checker)).

**A rule amendment ships as its own commit**. When a change alters a standing
rule — in DEV.md, in the governance files, or in a module's own contract — it
lands alone, with the amendment as the subject line.

## The settings line

Every commit's settings line carries every dial — `ddd`, `tests`, `review`,
`security` — an unset one at its default. The dials are the human's, set per
piece of work (why, in
[HUMANS.md § Governance rationale › commit](../../../HUMANS.md#commit)).

**Where:** the **commit body**. It is reachable through `git log --grep`,
immutable once written, and bound to the exact changeset the answers govern. A
plan file under `~/.claude/plans/` is **not** a record — see
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance). The form:

```text
work: software · twin-doc: none · ddd: on · tests: full · review: opus · security: off · prospective
```

The keys a settings line can carry, in this order, separated by `·`:

| Key         | Values (default first)                                                      | Whose                                                                         | What it means                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `work`      | `software` · `curriculum`                                                   | the agent states it, derived from the path                                    | [DEV.md § Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `twin-doc`  | `none` · `machine` · `user` · `data` · `learner` · `teacher`, or a `+` list | asked of the human at Phase 0 step 0.2; otherwise the module's standing value | [`phase-0` twins.md § The twin-doc value](../phase-0/twins.md#the-twin-doc-value)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ddd`       | `on` · `off`                                                                | the human's                                                                   | `off` is the lite Phase 0: types, JSDoc'd stubs and skipped tests, with no README, DOCS or twins and no human gate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tests`     | `full` · `examples`                                                         | the human's                                                                   | `full` runs example and property tests with coverage and Stryker, the property tests and Stryker each skipped for a unit whose stub's JSDoc opts out, and — once Jazzer.js and a long fast-check script are in `package.json` — long fast-check runs and a fuzz step (or a JSDoc opt-out); `examples` runs example tests with coverage only, the human's switch turning the rest off together ([`phase-0` § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0))                                                                                                                                                                                |
| `review`    | the session's model, as its alias · `opus` · `sonnet` · `fable` · `haiku`   | the human's                                                                   | the model every review runs on — each review node, the full review and the security review run on a fresh registered `reviewer`, spawned with this model; by default the model of the session the human launched — its current model as the agent last knows it ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)), the full review a downgrade fires excepted, which runs on the model the work was written at — written here as its alias and passed explicitly on every review spawn, so a cheaper session lowers its reviews; an older line's `fresh` or `self` named who ran its reviews, a fresh reviewer or the author, and is read as history |
| `security`  | `off` · `diff` · `trace`                                                    | the human's                                                                   | [`adversarial-review` § Security review](../adversarial-review/SKILL.md#security-review)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| (direction) | `prospective` · `retrospective`, which is blocked                           | the agent states it                                                           | [DEV.md § Prospective and retrospective documentation](../../../DEV.md#prospective-and-retrospective-documentation)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

Merge this repository's branches without squashing: a squash would drop the
commit bodies that hold its rulings. A settings line in history sets no dial for
new work; a `tests: base` in an older commit's line is a retired value, read as
history — example and property tests with coverage, no Stryker — and a
`ceremony` key there is a retired key, read as history: it named which ARs fired
at that commit, by [DEV.md § ceremony](../../../DEV.md#ceremony)'s table. The
key table above defines each value, not its procedure: the lite Phase 0, paths A
and B and the Phase 0 opt-outs are in
[the `phase-0` skill § Paths A, B and lite](../phase-0/SKILL.md#paths-a-b-and-lite);
the per-commit review is a review node of
[the `adversarial-review` skill](../adversarial-review/SKILL.md#review-nodes);
the property and Stryker steps outside Phase 0 are
[the `one-shot` skill](../one-shot/SKILL.md)'s.

The commit-msg hook finds the line by `work:` … `twin-doc:` … the direction word
(`scripts/lib/check-commit-message/find-settings-line.mjs`) and checks that
`work` and `twin-doc` carry a value, that the body holds one such line, that it
carries no `ceremony` key — the retired key older lines carry — and that a
`security` key, where it has one, appears once and holds `off`, `diff` or
`trace`; beyond those it parses no dial, so a missing `security` key, or a
missing or misspelt `ddd`, `tests` or `review`, passes it: check the line
yourself.
