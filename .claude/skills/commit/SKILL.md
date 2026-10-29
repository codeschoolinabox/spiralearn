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

**Commit bodies follow one contract, at most 250 words below the subject.** In
order: the subject line; what changed and why, in at most three sentences; the
settings line ([§ The settings line](#the-settings-line)); one line per review
that fired, its final verdict only, with the reviewer's percentage — the
reviewer's confidence in the verdict — and no model unless the `review` dial
names one other than `opus`, which then stands after the run
(`checklist 6, fresh: PROCEED 92%`, `checklist 6, fresh (sonnet): PROCEED 88%`),
a reviewer that ran several checklists together naming them as a range
(`checklist <a>–<b>, fresh: PROCEED 90%`), one on a commit outside Phase 0
naming its node's checklist first and the ones it added after
(`checklist 6, fresh (with checklists 3 and 4): PROCEED 90%` —
[`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)),
a move, split or rename of a governance document its checklist 6 line with
checklist 7's items, one line per file group where the review was split
(`checklist 6, fresh (with checklist 7's items; AGENTS.md group): PROCEED 90%` —
the same section), a commit that only answers a review's findings its
re-verify's line (`re-verify of checklist 8, fresh: PROCEED 90%` —
[`adversarial-review` § Resolution Rules](../adversarial-review/SKILL.md#resolution-rules)),
and a security pass its own line (`security diff (staged), fresh: PROCEED 90%`,
which names no model: the node's own line beside it does); and a ruling the
commit applies, if any — its id and its label quoted as its table row gives it
(`S4b-R73 "It gets checklist 6, fresh (Recommended)"`), its date and a few of
the human's words, kept apart from that quote: a piece of them quoted straight
after an id is an error
([scripts/README.md § Ruling-label check](../../../scripts/README.md#ruling-label-check);
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)). Drops and
readings go in the plan file, which the reviews read; interim items, the gates
run and the rounds go there or nowhere: the diff and the code are the truth, and
the body points at them. No reviewer reviews the body's prose — the human's rule
— though the full review and the coverage check before a push still read its
settings, review and ruling lines. The commit-msg hook checks each quoted ruling
label against the campaign's ruling table where `GOVERNANCE_RULINGS_TABLE` names
it — without it, one advisory says the labels went unchecked — and blocks a
missing or second settings line, a retired `ceremony` key, more than 250 body
words, a missing review line — a commit that touches a governance document owes
`checklist 6, fresh`, or, where it only answers a checklist 6 or 8 review's
findings, that review's re-verify run fresh — a line under a retired review
name, and, where the security trigger fires at `diff` or `trace`, a missing pass
line
([scripts/README.md § Commit-message checker](../../../scripts/README.md#commit-message-checker));
a commit that removes a pinned expectation carries `pin-change: <ruling>`. The
body is the one durable record of the commit, and it is immutable once written
since amend is forbidden. The "Rulings relied on", "Foreign dirt" and "reviewed
as" sections earlier bodies copied from one another are not written;
sourced-claim tags belong in the rest of what is written, not here
([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)).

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

| Key         | Values (default first)                                                      | Whose                                                                         | What it means                                                                                                                                                                                                                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `work`      | `software` · `curriculum`                                                   | the agent states it, derived from the path                                    | [DEV.md § Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)                                                                                                                                                                                                                                                                    |
| `twin-doc`  | `none` · `machine` · `user` · `data` · `learner` · `teacher`, or a `+` list | asked of the human at Phase 0 step 0.2; otherwise the module's standing value | [`phase-0` twins.md § The twin-doc value](../phase-0/twins.md#the-twin-doc-value)                                                                                                                                                                                                                                                                                  |
| `ddd`       | `on` · `off`                                                                | the human's                                                                   | `off` is the lite Phase 0: types, JSDoc'd stubs and skipped tests, with no README, DOCS or twins and no human gate                                                                                                                                                                                                                                                 |
| `tests`     | `full` · `base`                                                             | the human's                                                                   | `base` runs example and property tests (or a JSDoc opt-out) with coverage; `full` adds Stryker, and — once Jazzer.js and a long fast-check script are in `package.json` — long fast-check runs and a fuzz step (or a JSDoc opt-out); until then `full` is `base` plus Stryker                                                                                      |
| `review`    | `opus` · `sonnet` · `fable` · `haiku`                                       | the human's                                                                   | the model every review runs on — each review node, the full review and the security review run on a fresh registered `reviewer`, spawned with this model ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)); an older line's `fresh` or `self` named who ran its reviews, a fresh reviewer or the author, and is read as history |
| `security`  | `off` · `diff` · `trace`                                                    | the human's                                                                   | [`adversarial-review` § Security review](../adversarial-review/SKILL.md#security-review)                                                                                                                                                                                                                                                                           |
| (direction) | `prospective` · `retrospective`, which is blocked                           | the agent states it                                                           | [DEV.md § Prospective and retrospective documentation](../../../DEV.md#prospective-and-retrospective-documentation)                                                                                                                                                                                                                                                |

Merge this repository's branches without squashing: a squash would drop the
commit bodies that hold its rulings. A settings line in history sets no dial for
new work, and a `ceremony` key in an older commit's line is a retired key, read
as history: it named which ARs fired at that commit, by
[DEV.md § ceremony](../../../DEV.md#ceremony)'s table. The key table above
defines each value, not its procedure: the lite Phase 0, paths A and B and the
Phase 0 opt-outs are in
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
