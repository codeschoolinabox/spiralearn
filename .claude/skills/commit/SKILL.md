---
name: commit
description:
  How to commit here — the pathspec commit form through the git hooks, the
  message and body contract, and the settings line with every key it can carry.
  The dials it lists are opt-ins until the governance cutover. Load before
  writing a commit body or running git commit.
---

# commit

## Shared-worktree commit form

Canonical for **every** agent and tool that commits here, whichever governance
file routed it — this worktree is shared, and concurrent sessions stage into the
same index.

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
  ([`adversarial-review` § A pass per commit](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push--trial-work-only)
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
  [AGENTS.md § Git: Additive Actions Only](../../../AGENTS.md#git-additive-actions-only),
  or [AGENTS.principal.md § Git Policy](../../../AGENTS.principal.md#git-policy)
  if that is the file `CLAUDE.md` routed you to.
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

Before committing, run `node scripts/check-commit-message.mjs <message file>` on
the whole message file `-F` takes, subject first — it is the commit-msg hook's
own command (`.husky/commit-msg`). Its settings-line and word checks read only
the message; its pin check reads the index, so it matches the hook only once
your paths are staged, and a pin finding on a peer's staged file is theirs.

**Commit bodies follow one contract**. In order: the subject line; what changed
and why, in at most three sentences; the settings line
([§ The settings line](#the-settings-line)); one line per review that fired,
giving each round's verdict, the reviewer's percentage and that round's
concerns, in order —
`ar-4 CONSIDER 85%: 4 concerns, 3 fixed, 1 declined: <reason> → PROCEED 92%: 2 minors, 2 fixed → PROCEED 95%: none`
— with a re-verify counted as a round, `none` for a round that raised nothing
and the last verdict given on the text as last edited, so every fix has a later
verdict that read it, a declined concern keeping its reason and the line naming
no model tier; the rulings recorded in the same turn, if any — the human's words
and where each now lives (and in a campaign's closing commit, where each of its
rulings went) ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance));
what was dropped, if anything — each removal and its reason
([the `lossless-editing` skill](../lossless-editing/SKILL.md#large-task-discipline));
and the gates run, named without tags. About 150–250 words. The commit-msg hook
checks the settings line and warns above 250 body words; a commit that removes a
pinned expectation carries `pin-change: <ruling>`. The body is the one durable
record of the commit, and it is immutable once written since amend is forbidden.
The "Rulings relied on", "Foreign dirt" and "reviewed as" sections earlier
bodies copied from one another are not written; sourced-claim tags belong in the
rest of what is written, not here
([DEV.md § Sourced claims](../../../DEV.md#sourced-claims)).

**A rule amendment ships as its own commit**. When a change alters a standing
rule — in DEV.md, in the governance files, or in a module's own contract — it
lands alone, with the amendment as the subject line.

## The settings line

`ceremony` binds until the governance cutover, except on work the human runs as
a trial of the drafted governance (this restructure's trial; why, in
[HUMANS.md § Governance rationale › commit](../../../HUMANS.md#commit)); the
dials (`ddd`, `tests`, `review`, `security`) are opt-ins the human sets per
piece of work until then.

**Where:** the **commit body**. It is reachable through `git log --grep`,
immutable once written, and bound to the exact changeset the answers govern. A
plan file under `~/.claude/plans/` is **not** a record — see
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance). The form:

```text
work: software · twin-doc: none · ceremony: full (AR-3 n/a) · prospective
```

The keys a settings line can carry, in this order, separated by `·`:

| Key         | Values (default first)                                                                      | Whose                                                                         | What it means                                                                                                                                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `work`      | `software` · `curriculum`                                                                   | the agent states it, derived from the path                                    | [DEV.md § Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)                                                                                                                                                                               |
| `twin-doc`  | `none` · `machine` · `user` · `data` · `learner` · `teacher`, or a `+` list                 | asked of the human at Phase 0 step 0.2; otherwise the module's standing value | [`phase-0` twins.md § The twin-doc value](../phase-0/twins.md#the-twin-doc-value)                                                                                                                                                                                             |
| `ceremony`  | `medium` · `full` · `light`, with `(AR-n n/a)` notes; `unset` when the human did not answer | the human's alone                                                             | which ARs fire — [DEV.md § ceremony](../../../DEV.md#ceremony); until the governance cutover                                                                                                                                                                                  |
| `ddd`       | `on` · `off`                                                                                | the human's                                                                   | `off` is the lite Phase 0: types, JSDoc'd stubs and skipped tests, with no README, DOCS or twins and no human gate                                                                                                                                                            |
| `tests`     | `full` · `base`                                                                             | the human's                                                                   | `base` runs example and property tests (or a JSDoc opt-out) with coverage; `full` adds Stryker, and — once Jazzer.js and a long fast-check script are in `package.json` — long fast-check runs and a fuzz step (or a JSDoc opt-out); until then `full` is `base` plus Stryker |
| `review`    | `fresh` · `self`                                                                            | the human's                                                                   | who runs each review node and the full review: a context-free registered `reviewer`, or the author                                                                                                                                                                            |
| `security`  | `trace` · `diff` · `off`                                                                    | the human's                                                                   | [`adversarial-review` § Security review](../adversarial-review/SKILL.md#security-review)                                                                                                                                                                                      |
| (direction) | `prospective` · `retrospective`, which is blocked                                           | the agent states it                                                           | [DEV.md § Prospective and retrospective documentation](../../../DEV.md#prospective-and-retrospective-documentation)                                                                                                                                                           |

Until the governance cutover a line carries `ceremony`, and a dial (`ddd`,
`tests`, `review`, `security`) only where the human set it for the work; work
the human runs as a trial of the drafted governance carries every dial, an unset
one at its default, and no `ceremony`. Work is trial work only where the human
put it there in the current conversation; a settings line in history neither
puts work into the trial nor sets a dial for new work. The table defines each
value, not its procedure: the lite Phase 0, paths A and B and the Phase 0
opt-outs are in
[the `phase-0` skill § Paths A, B and lite](../phase-0/SKILL.md#paths-a-b-and-lite);
the per-commit review is a review node of
[the `adversarial-review` skill](../adversarial-review/SKILL.md#review-nodes--trial-work-only);
the property and Stryker steps outside Phase 0 are
[the `one-shot` skill](../one-shot/SKILL.md)'s. From the cutover `ceremony`
retires and every dial is recorded, an unset one at its default.

The commit-msg hook finds the line by `work:` … `twin-doc:` … the direction word
(`scripts/lib/check-commit-message/find-settings-line.mjs`) and checks only that
`work` and `twin-doc` carry a value; beyond those it parses only an optional
`ceremony`, so a missing or misspelt dial — or an empty `twin-doc:` followed by
a dial — passes it: check the line yourself.
