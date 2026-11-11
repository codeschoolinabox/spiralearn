# Architecture — the hook layer

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes. This
> sketch covers the governance-guard; later tool hooks add their own sketch
> amendments here, reviewed at their own gates, before implementation.

## Architectural Sketch

### Execution phases

1. **Ingest** (fail-open boundary) — the payload is read and its command
   extracted; anything unreadable or absent ends in silence. Input: raw stdin
   bytes. Output: a command string, or an early silent exit.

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

6. **Judge** (pure, per segment) — input: a segment — tokens, or an unparseable
   raw piece. Rules run in registration order over the tokens; an unparseable
   segment is judged only by the coarse fallback, anchored to the segment start.
   **Every rule that matches contributes its reason**; nothing short-circuits.
   Output: the segment's reasons (possibly none).

7. **Decide** (single output) — the scan's reasons first, then all reasons from
   all segments, segments in command order and rules in registration order,
   aggregate into one decision: a deny carrying every self-teaching reason and
   corrected command, or silence. Exit 0 on every path.

### Data flow

```mermaid
flowchart TD
    A[raw stdin payload] -->|ingest| B{command extracted?}
    B -->|no, or any error| I[silence, exit zero]
    B -->|yes| K[raw command]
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
  basenames, optional git-subcommand scope, forbidden flags — or a forbidden
  token after the subcommand, `worktree-remove`'s `remove` — with a per-row
  match mode — prefix for a flag FAMILY, exact-or-`=` where an unrelated real
  flag shares the prefix — and reason) sharing one judging implementation.
  Subcommand scoping is meaningful only for git rows; the suite statically
  asserts that constraint. Six rules are bespoke logic by necessity, each a
  shape rows cannot express: `commit-pathspec` (multi-condition),
  `markdownlint-globs` (conditional on flag ABSENCE), `git-stash` (a subcommand
  with no flag), `index-sweep` (short clusters, git's abbreviations, positional
  pathspecs), `hook-bypass` (variable assignments, commit clusters, config keys
  — its `git merge --no-verify` form is a row under the same name) and
  `invisible-character` (characters, in no token shape at all). Shared helpers
  keep one reading of each git shape: `git_subcommand` (global options),
  `commit_short_flags` (clusters up to the first value-taking short) and
  `SWEEP_PATHSPECS` (commit and add). Adding a flag-shaped rule is a data edit,
  not a new predicate.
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
  tests pin this behavior explicitly.
- **Known, accepted limitation — flag-vs-value**: the any-position flag scan
  cannot tell a forbidden flag from a preceding flag's VALUE that happens to
  start with the same characters. Accepted per the momentum threat model — real
  path/glob values essentially never begin with a literal `--fix` — and pinned
  by a documented test case. A row matching a token after the subcommand denies
  an argument equal to it the same way: a path, branch or target named `remove`
  (`git worktree add -b remove …`), or `git merge -m --no-commit`; each is
  pinned too. `git commit`'s cluster scan is the exception: a required-value
  flag's detached value (`-m "- note"`, `--message "-n"`) is skipped by the
  cluster scan, so a message starting with `-` is never read as `-n` or `-a`; a
  detached value equal to a long flag (`-m --all`, `-m --include`,
  `--message --amend`) is still read as that flag — the same limitation, pinned.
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
  invocations, no stored baselines — nothing to rot.
- **Self-teaching reasons**: every reason prints the corrected command; the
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
  `--no-verify`, `git worktree remove`, `git stash` and index sweeps, so the
  repo's own guarantee is self-contained on a fresh checkout. `git branch -d -r`
  and `git symbolic-ref HEAD <ref>` are outside this hook: no row expresses
  either without denying a read (`git branch -r`, `git symbolic-ref HEAD`), and
  a rule of their own would be new machinery; the sibling passes them today.
  `git pull --no-commit` and `--no-verify` are outside both hooks;
  `git merge --squash` is the sibling's.
