# Architecture — the hook layer

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes. This
> sketch covers the governance-guard; later tool hooks add their own sketch
> amendments here, reviewed at their own gates, before implementation.

## Architectural Sketch

### Execution phases

1. **Ingest** (fail-open boundary) — the payload is read and its command
   extracted, with the payload's `cwd`; anything unreadable or absent ends in
   silence, but for a `cwd` that is absent or not an absolute path, which
   silences `main-commit` and leaves `src-shell-write` judging absolute targets
   only, but for relative ones after an absolute `cd` Locate places (README
   roster item 12). It also reads the places, once: the `cwd`'s real path, the
   hook's top level — the folder holding the `.claude/` that holds the hook file
   — by real path, and `HOME`; a failure reading the places leaves them unknown,
   which silences `src-shell-write` alone. Input: raw stdin bytes. Output: a
   command string, a `cwd` or none, and the places, or an early silent exit.

2. **Scan** (pure) — the raw command, before any other phase, is scanned for
   invisible characters by `invisible_characters.py`'s `find_invisible`, the one
   owner of the set (README § Ubiquitous language): one reason per distinct code
   point. The whitespace-only check moves from Ingest to just after the Scan,
   because U+2028 and U+2029 are whitespace to Python's `str.strip()`: a command
   that is only whitespace skips Normalize through Judge, and its decision is
   the scan's reasons alone. The scan has its own fail-open boundary: a failure
   to import the module or to scan gives no reasons and leaves every other rule
   running. Input: command string. Output: the scan's reasons (possibly none).

3. **Normalize** (pure) — backslash-newline continuations are joined, then every
   UNQUOTED newline becomes a `;` separator (a quote-state scan keeps newlines
   inside quoted strings intact), so the lexer sees one line and the quoted
   multi-line message stays one token. The continuation join is textual, quoted
   content included — an accepted lossiness. Input: command string. Output:
   normalized command.

4. **Lex** (pure) — the whole normalized command lexes into tokens, shell
   operators preserved as operator tokens; comment stripping is disabled (bash
   treats a mid-word `#` as literal, and so does this lex — no silent content
   loss). On lex failure the fallback is a raw-string split on the operator set,
   and **each raw piece is re-lexed individually** — one malformed segment never
   demotes its well-formed neighbours to the coarse fallback (segment-local
   judgment); only pieces that still fail to lex carry the unparseable marker.
   Input: normalized command. Output: a token stream, or re-lexed pieces plus
   marked unparseable pieces.

5. **Segment** (pure) — the token stream splits at operator tokens into segments
   (runs of tokens); unparseable raw pieces pass through as unparseable
   segments. A quoted multi-line string is one token and can never split — the
   false-deny class on commit messages that quote forbidden commands is
   structurally absent. Input: token stream or raw pieces. Output: ordered
   segments.

6. **Judge** (pure, per segment, but for `src-shell-write`'s real paths) —
   input: a segment — tokens, or an unparseable raw piece. Rules run in
   registration order over the tokens; an unparseable segment is judged only by
   the coarse fallback, anchored to the segment start. **Every rule that matches
   contributes its reason**; nothing short-circuits. `src-shell-write` is not
   among them: it judges each segment after Locate, with the directory Locate
   gives that segment and the places, as data, in its own fail-open boundary: an
   exception in it gives no reason and leaves every other rule's. Its one
   file-system read is the real path of each located directory and absolute
   target (`os.path.realpath`, no subprocess). Output: the segment's reasons
   (possibly none).

7. **Locate** (pure but for `HOME`, read from the hook's environment) — the one
   phase that reads across segments and the operators between them: over the
   normalized command's tokens, operators kept, for each `git commit`, the
   directory it runs in — the payload's `cwd`, moved by each `cd` before it that
   always runs and always reaches it, then by its own `-C` options. A directory
   the typed text does not settle is unknown; README roster item 11 lists the
   shapes. A whole-command lex failure leaves every commit unknown, even where
   its piece re-lexes. It also gives each segment the directory its relative
   paths are read at, for `src-shell-write` — the `cwd`, moved by a
   `cd '<dir>' || exit 1 ;` that opens the segment's subshell or stands bare
   before it, or by a `cd` before it by `&&` alone that does not open a
   subshell; a `cd` before it in any other shape leaves it unknown (README
   roster item 12) — and reads, for each pathspec `git commit`, whether an
   opener covering its paths comes before it with only `&&` between, and no
   `git add` of a path the opener covers, or of a folder holding one of the
   opener's paths, before the opener (README roster item 13), in
   `commit-opener`'s own fail-open boundary, apart from Probe's; where none
   does, the `commit-opener` reason. On a whole-command lex failure both are
   silent. Input: the `cwd`, the normalized command, `HOME`. Output: each
   commit's directory, or unknown; each segment's directory, or unknown; and the
   pathspec commits, each opened or not.

8. **Probe** (I/O, its own fail-open boundary) — for each known directory, at
   most 2 s each, without the inherited `GIT_*` variables:
   `git rev-parse --path-format=absolute --git-common-dir` there, equal, both
   resolved to real paths, to the one read beside the hook itself — this
   repository, any of its worktrees — and `git symbolic-ref -q HEAD` there,
   `refs/heads/main`, give the `main-commit` reason. No `cwd`, an unknown
   directory, another repository, a failed or slow call, a detached HEAD → no
   reason. Input: directories and the hook's own path. Output: the `main-commit`
   reasons (possibly none).

9. **Decide** (single output) — the scan's reasons first, then all reasons from
   all segments, segments in command order and rules in registration order, then
   the `src-shell-write` reasons, then the Probe's reasons, then the
   `commit-opener` reasons, aggregate into one decision: a deny carrying every
   self-teaching reason and corrected command, or silence. Exit 0 on every path.

### Data flow

```mermaid
flowchart TD
    A[raw stdin payload] -->|ingest| B{command extracted?}
    B -->|no, or any error| I[silence, exit zero]
    B -->|yes| K[raw command]
    A -->|ingest| W[the payload's cwd, or none]
    A -->|ingest: real paths and HOME, once| P[the places: the cwd, the hook's top level, HOME]
    K -->|scan for invisible characters| L[the scan's reasons]
    L -->|first| H
    K -->|whitespace only| H
    K -->|otherwise| C[normalized command]
    C -->|whole-command lex| D{token stream or raw pieces}
    D -->|tokens| E[segments: runs of tokens]
    D -->|lex failure| F[unparseable segments]
    E -->|rules in registration order| G[reasons per segment]
    F -->|coarse fallback, segment-start anchored| G
    G -->|aggregate, command order| H{any reason?}
    C -->|tokens with operators| M[each commit's directory, or unknown]
    W --> M
    D -->|lex failure: every commit unknown| M
    D -->|lex failure: no segment directory| S
    D -->|lex failure: no opener read| O
    M -->|unknown, or no cwd: no reason| H
    M -->|known: common dir and HEAD read there, own fail-open| N{this repository, HEAD refs/heads/main?}
    N -->|no, or a failed or slow call: no reason| H
    N -->|yes: main-commit reason| H
    C -->|tokens with operators| S[each segment's directory, or unknown]
    P --> S
    S -->|write targets under the top level's or a worktree's src/, own fail-open| SW[src-shell-write reasons]
    P --> SW
    SW -->|after the per-segment reasons| H
    C -->|tokens with operators| O[each pathspec commit: opened or not]
    O -->|not opened: commit-opener reason, last, own fail-open| H
    H -->|yes| J[deny decision JSON on stdout]
    H -->|no| I
```

### Sketch amendment — the governance-advisory pipeline (PostToolUse)

A second, simpler pipeline shares the fail-open boundary but nothing else. It
has two producers, each inside its own fail-open boundary so that an exception
in one silences only itself; their parts join, invisible characters first, into
one `hookSpecificOutput.additionalContext` — a non-blocking advisory channel,
never a deny. Exit 0 on every path.

**Invisible characters** (first, and cheap; positions by `find_invisible`, the
module both hooks import inside their fail-open boundaries — an import failure
is that producer's failure): for any Edit/Write payload's `file_path` — a
relative one joined to the payload's `cwd`, inside the project or not — the file
on disk after the write is read only if `os.stat` shows a regular file (never a
FIFO or a device, whose read could block) of at most 1 MiB (read as at most 1
MiB plus one byte), it decodes as strict UTF-8, and it holds no NUL byte;
anything else is silence. Its text splits into lines at line feeds only —
`str.splitlines()` also breaks at U+2028 and U+2029, both invisible characters,
and would shift every later line — and each invisible character gives one
position. The part names positions and code points, never the file's text (an
echoed line would carry the character back to the agent), with a cap on the
positions listed and the count beyond it, and the surviving forms. Reading the
file rather than the payload covers an Edit's partial strings, at the accepted
cost of reporting characters already in the file.

**Governance findings**: on a PostToolUse Edit/Write payload whose `file_path`
is a governance-corpus document, the hook runs the governance checker
(`npm run check:governance`'s entry) and relays ONLY the edited document's
findings. A checker FAILURE, a non-corpus path, or a malformed payload end this
producer in silence — and **"failure" means the checker produced no report**
(spawn failure, timeout, empty or unparseable stdout); the checker's exit code
is never consulted, because exit 1 WITH a report is its normal error-findings
state and must be relayed. The corpus test is an in-script mirror of the
checker's own classifier (kept deliberately tiny; the checker remains the
authority; drift in either direction degrades to SILENCE for the drifted
documents, never a false advisory — the suite pins mirror-vs-authority agreement
over a fixed path list). Accepted limitation: findings an edit causes in a
SIBLING document are attributed to that sibling and are not relayed — the
full-corpus view belongs to running the checker itself. Accepted cost: one full
checker run per corpus edit, measured 0.6s (2026-07-29), bounded by a 30-second
ceiling — a hung checker stalls the edit round-trip at most that long, then
silence. The checker command is injected via `GOVERNANCE_ADVISORY_CMD` so the
tests never shell to the real corpus.

```mermaid
flowchart TD
    P[raw stdin payload] -->|ingest| P2{file_path?}
    P2 -->|no, or any error| S[silence, exit zero]
    P2 -->|yes| V{regular file, at most 1 MiB, UTF-8, no NUL?}
    V -->|yes| W{invisible characters?}
    W -->|yes| X[positions part]
    V -->|no| N1[no part]
    W -->|no| N1
    P2 -->|yes| Q{corpus file_path?}
    Q -->|no| N2[no part]
    Q -->|yes, run the governance checker| R2{report produced?}
    R2 -->|no| N2
    R2 -->|yes| R[checker report]
    R -->|filter to the edited document| T{findings for it?}
    T -->|yes| Y[findings part]
    T -->|no| N2
    X --> Z{any part?}
    Y --> Z
    N1 --> Z
    N2 --> Z
    Z -->|yes, parts joined| U[additionalContext JSON on stdout]
    Z -->|no| S
```

### Structural constraints

- **Fail-open, always**: exit 0 on every path; a deny exists only as JSON on
  stdout. An exception anywhere yields silence, never a block. This is a
  deliberate, scoped inversion of the house fail-fast default — the human's
  workflow outranks guard coverage; `src/` code keeps failing loud.
- **Deterministic judgment**: rules run in a fixed registration order per
  segment; segments are judged in command order; the aggregated decision is
  reproducible. Rule attribution in tests asserts each rule's named reason, and
  all-matched reporting removes any coupling between rule order and which
  correction an agent is taught.
- **Rules are declarative rows where the shape allows** (name, invocation
  basenames, optional git-subcommand scope, forbidden flags, with a per-row
  match mode — prefix for a flag FAMILY, exact-or-`=` where an unrelated real
  flag shares the prefix — and reason) sharing one judging implementation.
  Subcommand scoping is meaningful only for git rows; the suite statically
  asserts that constraint. Ten rules are bespoke logic by necessity, each a
  shape rows cannot express: `commit-pathspec` (multi-condition),
  `markdownlint-globs` (conditional on flag ABSENCE), `git-stash` (a subcommand
  with no flag), `index-sweep` (short clusters, git's abbreviations, positional
  pathspecs), `worktree-remove` (a target pattern and a force count),
  `hook-bypass` (variable assignments, commit clusters, config keys — its
  `git merge --no-verify` form is a row under the same name),
  `invisible-character` (characters, in no token shape at all), `main-commit`
  (segment order and the repository's state: Locate and Probe),
  `src-shell-write` (a write's target, judged against the payload's `cwd` and
  the hook's top level) and `commit-opener` (segment order and path coverage:
  Locate). Shared helpers keep one reading of each git shape: `git_subcommand`
  (global options), `commit_short_flags` (clusters up to the first value-taking
  short) and `SWEEP_PATHSPECS` (commit and add). Adding a flag-shaped rule is a
  data edit, not a new predicate.
- **shlex before any matching**: no rule ever scans the raw command string — a
  commit message _about_ the pathspec rule legitimately contains `--`, and a
  naive scan would pass or deny on prose. The coarse fallback fires only on lex
  failure and only anchored to the segment start. One exception, the scan phase:
  `invisible-character` alone reads the raw command, and it matches single
  characters, never words — an invisible character has no shell meaning to
  misread, and it is wrong at any position, prose included; reading before the
  lex is what lets it judge a command that cannot be lexed (a heredoc body
  holding an apostrophe, say).
- **Known, accepted limitation — heredoc bodies**: a heredoc arrives inside the
  command and its body is judged as command content; a body line shaped like a
  denied command can false-deny. Accepted: reasons are self-teaching, and file
  content belongs in the Write/Edit tools, not Bash heredocs. The first rule's
  tests pin this behavior explicitly. For `src-shell-write`, any body line
  holding `>` before a `src/` path denies, prose included; and in any segment a
  quoted `">"` lexes as the operator: both pinned.
- **Known, accepted limitation — flag-vs-value**: the any-position flag scan
  cannot tell a forbidden flag from a preceding flag's VALUE that happens to
  start with the same characters. Accepted per the momentum threat model — real
  path/glob values essentially never begin with a literal `--fix` — and pinned
  by a documented test case. So does a value equal to a row's flag:
  `git merge -m --no-commit`, pinned too. `git commit`'s cluster scan is the
  exception: a required-value flag's detached value (`-m "- note"`,
  `--message "-n"`) is skipped by the cluster scan, so a message starting with
  `-` is never read as `-n` or `-a`; a detached value equal to a long flag
  (`-m --all`, `-m --include`, `--message --amend`) is still read as that flag —
  the same limitation, pinned.
- **No hook reads test results or lint results as a gate**: the workflow
  mandates a failing test, a lint-red stub, and `any` placeholders; a guard
  firing on those fires on correct work. Quality-tool output reaches agents only
  through non-blocking advisory hooks.
- **One owner of the invisible characters**: `invisible_characters.py` exports
  `INVISIBLE_CODE_POINTS` (the set), `find_invisible` (positions, with the
  U+200D exemption) and `surviving_forms` (the line both hooks print per code
  point); neither hook carries its own copy, and each imports the module inside
  its own fail-open boundary.
- **Segment-local judgment**: no state across segments, no state across
  invocations, no stored baselines — nothing to rot. Three rules read across
  segments, through Locate: `src-shell-write` (the `cd` that moves a segment's
  directory), `commit-opener` (the opener before each pathspec commit, by `&&`
  alone) and the `main-commit` rule: Locate reads the tokens and operators in
  order (a `cd` before the commit moves it) and Probe reads the repository and
  its HEAD once per known directory — live state, never stored. For
  `main-commit`, a directory the typed text does not settle, in the shapes
  README roster item 11 lists, is unknown and silent, never guessed: the rule
  may miss a commit on `main`, and is built not to deny one elsewhere — a
  directory-moving shape the list does not name is the limit of that claim.
  Without a `cwd` in the payload it is silent, never falling back to the hook's
  own directory — the suite's payloads carry none, and the suite runs on `main`
  in CI.
- **Self-teaching reasons**: every reason teaches its correction, and each
  commit-shaped one (`commit-pathspec`, `index-sweep`, `hook-bypass`,
  `commit-opener`, the coarse fallback) prints the corrected commit, which opens
  with the `commit` skill's opener (README roster item 13); the
  `commit-pathspec` reason also carries the working-tree-vs-staged caveat (a
  pathspec commit takes working-tree content — check `git status --short` on
  your paths first).
- **One hook, many rules — by design**: one process per Bash call, one
  segmentation implementation, and denies are order-independent across hooks
  anyway. Splitting per rule would multiply processes for no isolation gain.

### Out of scope

- **Intent judgment** — whether a red test is deliberate, whether a review ran,
  whether an increment is "mechanical": reviewers own those, and how heavily
  work is reviewed is the human's call; no rule here infers intent.
- **Child processes** — hooks see the command line, never what it spawns; the
  sanctioned autofix script passes by construction because its own command line
  carries no eslint invocation.
- **Determined bypass** — shell wrappers (`bash -c`, `xargs`), aliasing,
  encoding, backticks, a QUOTED `"$(…)"` (one token — and it must stay one, or
  the heredoc commit-message form would split), git's `GIT_CONFIG_*`
  environment. An UNQUOTED `$(…)` is covered: the lexer splits it into its own
  segment. The threat model is agent momentum, not malice (README § Threat
  model); closing bypass would be an unwinnable arms race inside a fail-open
  guard. The tests pin each uncovered shape that has a typed form (quoted
  `$(…)`, backticks, `bash -c`, `xargs`, `GIT_CONFIG_*`) as a known limitation.
- **Post-lex shell semantics** — the guard judges the string the agent typed,
  never what the shell makes of it afterwards: an unquoted glob the shell would
  expand before the tool runs is judged as the glob that was typed.
  Pre-execution visibility is the hook contract; runtime expansion is the
  shell's. So an invisible character a command builds when it runs — a surviving
  form, `$'\xe2\x80\xae'`, `chr(0x202E)` — passes, as it should.
- **Text no tool hook sees** — SendMessage, Agent prompts and subagent
  hand-backs carry decoded escapes too; no hook here reads them, nor a
  NotebookEdit, which the `Edit|Write` matcher does not match.
- **Other destructive git shapes** (`push`, `reset`, `rebase`, …) — owned by the
  user-global destructive-git sibling, which is machine-local; this hook covers
  the commit shapes (including `--amend` and `-i`), `git merge --no-commit` and
  `--no-verify`, `git worktree remove` outside one `.worktrees/<name>` or forced
  twice, `git stash`, index sweeps and a `git commit` on this repository's
  `main`, so the repo's own guarantee is self-contained on a fresh checkout.
  `git cherry-pick` and `git revert` also make commits on the branch checked
  out, and are on the git policy's Forbidden list; `git am` and `git pull` are
  on neither of its lists. All four are outside both hooks. `git branch -d -r`
  and `git symbolic-ref HEAD <ref>` are outside this hook: no row expresses
  either without denying a read (`git branch -r`, `git symbolic-ref HEAD`), and
  a rule of their own would be new machinery; the sibling passes them today.
  `git pull --no-commit` and `--no-verify` are outside both hooks;
  `git merge --squash` is the sibling's.
