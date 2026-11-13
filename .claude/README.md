# .claude — tracked project configuration for Claude Code

This directory is governance surface: agents do not edit it without explicit
human instruction in the current conversation — the same standing rule as
creating a branch other than through the worktree command
([AGENTS.md § Git Policy](../AGENTS.md#git-policy)).

## What is tracked here

- **`settings.json`** — project-level permissions shared by every session and
  every fresh checkout. The allowlist carries only read-only verification
  commands (git reads, `tsc --noEmit`, per-file markdownlint, the scoped
  unit-test runner) — prompting on the behavior we want more of taxes it. The
  denylist blocks the write flags that can ride otherwise-read-only commands:
  `npx eslint --fix` (severity-blind autofix, crater `0e05c5ac`; the sanctioned
  scoped path is `npm run lint:fix:study-lenses`), `git diff`/`log`/`show`
  `--output=` (an arbitrary-path write primitive on read commands), and
  `markdownlint-cli2 --fix`. These denies are leading-position prefix belts —
  prefix matching cannot catch a flag in trailing position; the governance-guard
  hook covers any position. The `Bash(npx eslint:*)` allow rides in the same
  commit as that hook's registration: `--fix` at any position is guard-denied,
  and the wider eslint flag surface (`--rulesdir`, `--plugin`, custom parsers —
  all execute local JS) is accepted under the hooks' stated momentum-not-malice
  threat model. Known gap, measured 2026-07-29: the vitest allow admits
  `--update` and first-run snapshot writes; the unit project contains zero
  snapshot tests today — re-evaluate the entry if snapshot tests ever land. The
  ask list makes every file-tool edit (Edit, Write, NotebookEdit) to governance
  surface — the list in AGENTS.md's "Governance surface (invariant)" — prompt
  the human first — a foreground subagent's edit included (live-fired 2026-10-02
  [relayed: the human]); `dontAsk` and headless runs deny it instead. Where its
  paths anchor is unsettled — two readings of the docs disagree (the project
  root, the launch directory) and a subdirectory launch is not yet measured — so
  launch from the repo root. Writes through Bash or a script are not covered
  (the momentum-not-malice threat model again).
  `scripts/tests/governance-surface-ask.test.ts` pins the list to that sentence.
  The `env` key sets `ENABLE_CODE_SECURITY_REVIEW=0`, which switches off the
  security-guidance plugin's model reviews (2.0.8: at every Stop and
  SubagentStop, per commit and per push) and keeps its non-model hooks, the
  regex edit warnings among them — the human's setting. It reached the plugin
  mid-session, without a restart [measured: `grep -n "LLM review disabled"
  ~/.claude/security/log.txt` — the first SubagentStop after the change,
  2026-10-02, logs "Stop hook: LLM review disabled or no API credentials" and no
  `review_set=`; earlier fires that reached `review_set=` rule out missing
  credentials]. The levelled security review in the
  [`adversarial-review` skill](./skills/adversarial-review/SKILL.md#security-review)
  takes their place, at the `security` dial's level: `off` where the human set
  none, and at `off` no model security review beyond the focus areas' security
  bullets, in the reviews that read them, where those fire. Unlike the plugin's
  hooks, nothing mechanical checks that a levelled review ran: a pass's line is
  recorded in the session plan's ledger, and the push coverage check lists every
  commit at `diff` or `trace` for the human
  ([scripts/README.md § Push coverage check](../scripts/README.md#push-coverage-check)).
  The plugin itself is enabled in each user's own settings, not here.
- **`hooks/`** — project tool hooks: the governance-guard (PreToolUse Bash,
  deny-capable — it also denies a command holding an invisible character), the
  governance-advisory (PostToolUse Edit|Write, context-only — names the
  invisible characters in any written file, and relays the governance checker's
  findings for an edited corpus document, never blocks), and
  `hooks/invisible_characters.py`, which both import; roster, ubiquitous
  language, and protocol in [hooks/README.md](./hooks/README.md), architecture
  in [hooks/DOCS.md](./hooks/DOCS.md).
- **`agents/`** — the registered adversarial `reviewer`, invoked by name, with
  the `review` dial's model as its `model` parameter, for every review an agent
  spawns, per the
  [`adversarial-review` skill](./skills/adversarial-review/SKILL.md); the
  harness-probe (measures the live subagent harness at harness/model upgrades);
  and the tdd-worker (the orchestrated fan-out's worker contract). An agent file
  created, renamed or edited mid-session reached spawns only from a later turn:
  in this repo's probes (2026-10-05, Claude Code 2.1.289), spawns in the turn
  that made the change got "not found" or the old text, even four minutes on,
  and an old name stayed listed; spawns after the next turn began got the new
  one [relayed: S4c's probe spawns]. So spawn a new agent once the harness lists
  it, probe an edited one — an edit is not listed — from a later turn before
  relying on it, and restart the session where neither works.
- **`skills/`** — repo skills, loadable from this repo root.

`settings.local.json` is personal, per-machine state (session-accumulated
permission grants). The repo's `.gitignore` ignores it, as does the global
excludes file on the human's machine, and it is never committed.

`.claude/worktrees/` holds the Claude desktop app's repo copies, work in
progress. The repo's `.gitignore` ignores it, so the repo-wide checks that read
`.gitignore` skip it, and the governance checker does not walk it
(`scripts/lib/check-governance/excluded-tree.mjs`).

## How settings compose

Settings files merge across levels (user-global, project, project-local). Hooks
registered at every level all fire; for permissions, **any deny wins over any
allow**, regardless of level. Project-level permissions and hooks here therefore
extend — and can tighten, but never loosen — the user's global configuration.
The `env` key is the exception: a project environment variable can switch off a
check that a user-level plugin runs, as `ENABLE_CODE_SECURITY_REVIEW` does
above.

## The snapshot caveat

Propagation of `settings.json` changes is a harness property that has varied
across observations: hooks and permissions were measured to bind at session
start (2026-07-29, morning), while current Claude Code documentation states hook
changes hot-reload via a file watcher. Treat propagation as version-dependent —
after changing this file, VERIFY the change is live with a cheap probe rather
than assuming either way; a restart at the next clean boundary remains the
reliable fallback, for this session and for peers.
