# .claude/hooks — project tool hooks

> Written Phase 0, before implementation: the roster below is the contract the
> implementation is built to, and the test command lands with the first rule.

Python tool hooks registered in [../settings.json](../settings.json), part of
the tracked configuration inventoried in [../README.md](../README.md). One
design principle: **mechanise intent-independent command shape; leave intent to
the reviewers.** Architecture and constraints: [DOCS.md](./DOCS.md).

Current occupants: **the governance-guard, the governance-advisory, and the
pinned-guard**. Later tool hooks add their glossary and protocol deltas to this
README — and their sketch amendments to DOCS.md — at their own gates, under
their own reviews.

## Ubiquitous language

- **tool hook** — a PreToolUse/PostToolUse script registered in settings.
  Distinct from the git hooks (husky;
  [scripts/README.md § Staged-format checker](../../scripts/README.md#staged-format-checker)
  and
  [§ Commit-message checker](../../scripts/README.md#commit-message-checker)),
  of which _the_ pre-commit hook is what existing governance prose calls "the
  hook".
- **matcher** — the tool-name pattern a registration binds a tool hook to (the
  governance-guard's matcher is `Bash`).
- **registration** — the settings entry that makes a tool hook live. An
  unregistered hook is inert, and a registration binds a session only at session
  start — which is why every hook lands with a restart-then-live-fire gate.
- **payload** — the JSON object the harness writes to a tool hook's stdin. A
  `Bash`-matched payload carries a **command**; file-tool payloads differ and
  their hooks define their own terms in their amendments.
- **command** — the raw Bash command string carried by the payload.
- **segment** — a run of tokens between shell-operator tokens (`&&`, `||`, `;`,
  `|`, `&`, `(`, `)`, newline), obtained from one whole-command lex. When the
  whole command cannot be lexed, a raw-string split on those operators is the
  fallback, and its pieces are judged only by the coarse fallback.
- **token** — one shlex-parsed word of the command.
- **invocation** — the tool a segment invokes, matched by **basename** after
  skipping shell keywords (`if`, `for`, `time`, `!`, …), the runner prefixes
  (`npx`, `npm exec`, `env`, `sudo`) AND the runners' own flags (`env -i`,
  `sudo -u root`): `eslint`, `npx eslint`, and `./node_modules/.bin/eslint` are
  all the same invocation.
- **rule** — a named declarative row (name, invocation, forbidden shape, reason,
  correction) judged against one segment. The flag-shaped rules share one
  implementation; the rest are bespoke logic (DOCS.md § Structural constraints).
- **reason** — a rule's explanation for a deny; it lands in the wire field
  `permissionDecisionReason` and always carries the corrected command.
- **decision** — a tool hook's single output: `deny | ask | context | silence`.
  The governance-guard emits only `deny` and `silence`.
- **silence** — no output, exit 0: the allow path and every failure path.
- **coarse fallback** — the pattern, anchored to the segment start, that alone
  may judge an unparseable raw piece. Never a raw substring scan.
- **fail-open** — on any internal error the hook exits 0 with no output. This is
  a deliberate, scoped inversion of the house fail-fast default: guards fail
  open because the human's workflow outranks guard coverage; `src/` code keeps
  failing loud.
- **pin** — elsewhere in this repo "pin" means a _model pin_ (DEV.md § Sub-model
  dispatch). The test-expectation `PINNED` marker is a different concept; its
  guard defines its terms in its own amendment.

**Collision criterion** (applies to every future glossary in this layer):
governance-context collisions are renamed or disambiguated (`reason`, not the AR
protocol's "verdict"; "tool hook" vs "the hook"; "pin" ×2); far-context homonyms
inside `src/**` (embody's token/segment/payload) are tolerated and scoped by
directory.

## Roster — the governance-guard

`governance-guard.py` (PreToolUse, matcher `Bash`). Named rules, in registration
order; **every rule that matches contributes its reason to the one decision** —
a command tripping two rules teaches both corrections in one round-trip:

1. **`commit-pathspec`** — denies a `git commit` that has no message flag
   (`-m`/`--message`/`-F`/`--file`, glued, `=`, or space-separated values all
   recognized); or no bare `--` pathspec (or nothing after it); or `-a`/`--all`
   (including bundled short flags — note `-ma` is `-m` with the glued value `a`,
   per git's own semantics); or a whole-tree sweep (`-- .`, `-- ./`, `-- :/`,
   `-- :/*`, `-- *`, `-- :(top)`); or `--amend` — history rewrites are forbidden
   by governance, and covering them here keeps a fresh checkout guarded (the
   user-global destructive-git sibling also denies them where it exists;
   overlapping denies are harmless).
2. **`eslint-autofix`** — denies any eslint invocation carrying any
   `--fix`-prefixed flag (`--fix`, `--fix-dry-run`, `--fix-type`, …), at any
   token position, across runner families (`npx` — version pins included —
   `npm`/`pnpm`/`yarn` exec, direct paths). The sanctioned
   `npm run lint:fix:study-lenses` passes by construction: its own command line
   carries no eslint invocation.
3. **`markdownlint-globs`** — denies a markdownlint-cli2 invocation carrying a
   plain path argument (no metacharacter of the tool's glob dialect
   `* ? [ ] { } ! # :`) without `--no-globs`; flag values (`--config x`) are not
   path arguments, and glob-intended arguments pass.
4. **`write-flag-on-read-command`** — denies `--output` on
   `git diff`/`log`/`show` (subcommand-scoped through git's global options;
   matched exact-or-`=`, never prefix — `--output-indicator-*` are unrelated
   real flags, and `-O<orderfile>` reorders, it does not write) and `--fix` on
   markdownlint-cli2, at any token position (the settings denies are
   leading-position belts only).
5. **`git-stash`** — denies `git stash`, every subcommand (`list` included): a
   stash works on the index and worktree every concurrent session shares. The
   human runs it.
6. **`index-sweep`** — denies a `git add` that stages the whole tree: `-A` or
   `-u` in any short cluster, `--all`/`--update` and the abbreviations git
   accepts (`--a`, `--u`), `--no-ignore-removal`, or a whole-tree pathspec (`.`,
   `./`, `:/`, `:/*`, `*`, `:(top)` — the set `commit-pathspec` also uses;
   membership is exact, so `.gitignore` is a named file). `-n` (dry-run) is not
   itself a sweep: `git add -n src/` passes, `git add -n .` still denies.
7. **`hook-bypass`** — denies skipping the git hooks: `git commit --no-verify`
   (and `--no-veri`/`--no-verif`), `-n` in a cluster before a value-taking short
   (`-nm x` denies, `-mn` is `-m "n"`); setting `HUSKY` or
   `SKIP_GOVERNANCE_HOOKS` as a command prefix, after `env`, bare, or through
   `export`/`declare`/`typeset` (naming or reading them passes);
   `git -c core.hooksPath=…` and `--config-env`; and `git config` writing or
   unsetting `core.hooksPath` (reads pass, a trailing `2>/dev/null` included).
   Keys match case-insensitively, as git's do.

## Roster — the governance-advisory

`governance-advisory.py` (PostToolUse, matcher `Edit|Write`). Non-blocking by
construction: it emits only `context` and `silence` — NEVER a deny. On an edit
to a governance-corpus document it runs the governance checker and relays only
the edited document's findings back to the agent via
`hookSpecificOutput.additionalContext`; on everything else — non-corpus paths,
checker failures (no report produced; the checker's exit code is never consulted
— exit 1 with a report is its normal error-findings state), malformed payloads —
silence, exit 0. Sketch:
[DOCS.md § Sketch amendment — the governance-advisory pipeline](./DOCS.md#sketch-amendment--the-governance-advisory-pipeline-posttooluse).
Tests: `tests/test-governance-advisory.py` (the same case-list harness; the
checker command is injected via `GOVERNANCE_ADVISORY_CMD` so no test shells to
the real corpus).

Glossary deltas for the file-tool payload: **`file_path`** — the edited file's
absolute path in the PostToolUse payload's `tool_input`, relativized against the
project directory before classification; **corpus document** — a file the
governance checker's classifier accepts (the checker is the authority; this hook
carries a deliberately tiny mirror); **checker / finding** — as used in
`scripts/README.md` § Ubiquitous language. Protocol delta: the advisory wire
shape is `hookSpecificOutput.hookEventName: "PostToolUse"` plus
`hookSpecificOutput.additionalContext` carrying the filtered findings — never
`permissionDecision`.

## Roster — the pinned-guard

`pinned-guard.py` (PreToolUse, matcher `Edit|Write`). Emits only `ask` and
`silence` — NEVER a deny: `ask` prevents an edit from erasing a pinned
expectation while routing the decision to the human, mechanising the ERASURE
face of DEV.md § Pinned expectations' "never invert without human sign-off"
(inversion that keeps every marker verbatim stays with reviewers — a stated
limit). Scope: `**/*.test.ts` and `**/*.test.tsx`, suffix-only — identical to
the convention's inventory scope by construction. An Edit asks when its
`old_string` carries a `// PINNED(` marker or the 3 on-disk lines directly above
any match site do (every site checked, `replace_all` or not; a failed disk read
degrades to the `old_string`-only check). A Write asks when the ON-DISK file
carries a pin line the new content drops — a multiset of exact marker-line texts
(leading/trailing whitespace normalized; undecodable bytes replaced, never
aborting), per occurrence, so duplicate-pin erasure and reworded reasons both
ask; a Write to a path absent on disk finds no pins and stays silent (the
new-file red-stub path). One ask quotes every pin involved, in file order.
Sketch:
[DOCS.md § Sketch amendment — the pinned-guard pipeline](./DOCS.md#sketch-amendment--the-pinned-guard-pipeline-pretooluse).
Tests: `tests/test-pinned-guard.py` (the same case-list harness; fixtures are
real temp files — the on-disk baseline needs no injection seam).

Glossary deltas: **pinned expectation** — a settled test assertion carrying its
ruling in a `// PINNED(<reason>)` marker, per DEV.md § Pinned expectations;
distinct from a _model pin_ (the glossary's "pin" entry). **match site** — a
position in the on-disk file where an Edit's `old_string` occurs; the 3-line
context check runs at EVERY match site. **new content** — a Write payload's
`content` field, compared against the on-disk file (the baseline). Protocol
delta: the ask wire shape is the governance-guard's PreToolUse shape with
`permissionDecision: "ask"`; `permissionDecisionReason` quotes the pins
involved.

## Protocol

Identical **in protocol** to the user-global
`~/.claude/hooks/block-destructive-git.py` precedent (on the human's machine,
outside this repo): payload on stdin; a deny printed as the
`hookSpecificOutput.permissionDecision` JSON on stdout; always exit 0; fail open
on any exception. The test layout deliberately differs — suites live in `tests/`
per this repo's test-organization convention. Precedence semantics live in
[../README.md § How settings compose](../README.md#how-settings-compose);
measured this campaign: repo-settings denies and user-global hook denies both
fire (2026-07-29 probe ledger).

## Threat model

The adversary is the agent itself running a forbidden shape by accident or
momentum — not a malicious actor. Determined bypass (shell wrappers like
`bash -c`, `xargs`, aliasing, encoding, backticks, a QUOTED `"$(…)"`, git's
`GIT_CONFIG_*` environment, and `git merge --no-verify` — merging is the
human's) is out of scope, as in the precedent; closing it would be an unwinnable
arms race inside a fail-open guard. An UNQUOTED `$(…)` is covered: the lexer
splits it into its own segment, judged like any other. The `hook-bypass` rule
targets typed habits only — the forms an agent reaches for out of momentum, not
every way git can be told to skip a hook.

## Tests

The DENY/ALLOW suites are this layer's only behavioral contract (types.ts is
deliberately N/A here — stdlib-python hooks per the precedent). **Run the suite
after any edit to any hook in this directory**:

```sh
npm run test:hooks
```

Plain python, no pytest: `(command, expected_reason_substring)` deny pairs and
allow commands piped to the hook as real payloads over a subprocess, asserting
the decision, the reason substring (rule attribution by name), and exit 0 on
every case including malformed payloads.
