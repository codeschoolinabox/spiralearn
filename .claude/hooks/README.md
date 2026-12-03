# .claude/hooks — project tool hooks

> The roster below is the contract the implementation is built to.

Python tool hooks registered in [../settings.json](../settings.json), part of
the tracked configuration inventoried in [../README.md](../README.md). One
design principle: **mechanise intent-independent command shape; leave intent to
the reviewers.** Architecture and constraints: [DOCS.md](./DOCS.md).

Current occupants: **the governance-guard and the governance-advisory**. Later
tool hooks add their glossary and protocol deltas to this README — and their
sketch amendments to DOCS.md — at their own gates, under their own reviews.

## Ubiquitous language

- **tool hook** — a PreToolUse/PostToolUse script registered in settings.
  Distinct from the git hooks (husky;
  [scripts/README.md § Staged-format checker](../../scripts/README.md#staged-format-checker)),
  of which _the_ pre-commit hook is what existing governance prose calls "the
  hook".
- **matcher** — the tool-name pattern a registration binds a tool hook to (the
  governance-guard's matcher is `Bash`).
- **registration** — the settings entry that makes a tool hook live. An
  unregistered hook is inert, and a registration binds only a session whose
  project directory is this repository's root (the registration lives in this
  repository's project settings, which a session rooted elsewhere does not load
  — measured): a session rooted anywhere else, even with this repository as an
  additional working directory, runs unguarded. A registration added mid-session
  has loaded without a restart (PostToolUse and UserPromptSubmit, measured on
  Claude Code 2.1.314 in VS Code), where an earlier harness bound one only at
  session start. That is why every hook lands with a live-fire gate — after a
  restart where it does not load — fired from a session rooted here.
- **payload** — the JSON object the harness writes to a tool hook's stdin. A
  `Bash`-matched payload carries a **command**; file-tool payloads differ and
  their hooks define their own terms in their amendments.
- **command** — the raw Bash command string carried by the payload.
- **segment** — a run of tokens between shell-operator tokens (`&&`, `||`, `;`,
  `|`, `&`, `(`, `)`, `{`, `}`, newline), obtained from one whole-command lex —
  where adjacent `;()<>|&` characters fuse into one token, and a run that is not
  exactly one of these splits nothing (`|&`, an unspaced `;(`; a known
  limitation, pinned in the tests). When the whole command cannot be lexed, a
  raw-string split on those operators is the fallback, and its pieces are judged
  only by the coarse fallback.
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
- **invisible character** — a code point that changes how text displays, or
  takes no space, without being seen: the bidi controls U+061C, U+200E, U+200F,
  U+202A–U+202E and U+2066–U+2069; the zero-width U+200B–U+200D, U+2060 and
  U+FEFF; the separators U+2028 and U+2029. A U+200D inside an emoji ZWJ
  sequence (🧑‍💻) is part of the emoji and is not one; the exact rule is in
  `invisible_characters.py`'s `find_invisible`. The set and that rule have one
  owner, `invisible_characters.py`, which both hooks import.
- **decoded escape** — how invisible characters reach a file or a command: a
  backslash, `u` and four hex digits typed in a tool call's content arrives as
  the character those digits name. Of the forms probed (measured in Write
  content and in a Bash command) it is the only one that decodes: backslash-`U`
  with eight hex digits, backslash-`u` with braces, backslash-`N` with a name,
  backslash-`x` with hex or braces arrive as typed, and a doubled backslash
  arrives as two backslashes.
- **surviving form** — a way to write an invisible character that reaches the
  file or command as typed and is turned into the character later, by the
  language: bash `$'\xe2\x80\xae'` (the character's UTF-8 bytes); perl
  `\x{202E}` (with `-CS` or a UTF-8 `binmode`); JavaScript and TypeScript
  `String.fromCodePoint(0x202E)` or `'\u{202E}'`; Python `chr(0x202E)`,
  `'\U0000202E'` or `'\N{RIGHT-TO-LEFT OVERRIDE}'`; in prose and commit
  messages, its name, `U+202E`. The line both hooks print, one form per
  language, is built once, by `invisible_characters.py`'s `surviving_forms`,
  which states its exact form.
- **position** — where an invisible character sits in a file or a command: line
  (counted at line feeds only) and column (in characters), with its code point.
- **pin** — elsewhere in this repo "pin" means a _model pin_, the `model:` key
  of an agent definition
  ([the `reviewer`'s § Report](../agents/reviewer.md#report): "This review
  carries no model pin"); in this layer's tests, a row pinned as a known
  limitation or a settled call records the behavior as it stands, whether wanted
  or accepted.

**Collision criterion** (applies to every future glossary in this layer):
governance-context collisions are renamed or disambiguated (`reason`, not a
review's "verdict"; "tool hook" vs "the hook"; "pin" ×2); far-context homonyms
inside `src/**` (a `src/**` module's own token/segment/payload) are tolerated
and scoped by directory.

## Roster — the governance-guard

`governance-guard.py` (PreToolUse, matcher `Bash`). Named rules, in registration
order but for the declarative rows (items 2, 4, 5 and `hook-bypass`'s merge
row), which run together in one step after `commit-pathspec`, and items 10 to
13, each of which says where it runs; **every rule that matches contributes its
reason to the one decision** — a command tripping two rules teaches both
corrections in one round-trip:

1. **`commit-pathspec`** — denies a `git commit` that has no message flag
   (`-m`/`--message`/`-F`/`--file`, glued, `=`, or space-separated values all
   recognized); or no bare `--` pathspec (or nothing after it); or `-a`/`--all`
   (including bundled short flags — note `-ma` is `-m` with the glued value `a`,
   per git's own semantics); or `-i`/`--include` (in a short cluster before a
   value-taking short, so `-mi` is `-m "i"`, and the abbreviations git accepts,
   `--inc` and longer; `--no-include`, the negation, passes), which commits
   everything already staged as well as the named paths, a peer's staged files
   with them; or a whole-tree sweep (`-- .`, `-- ./`, `-- :/`, `-- :/*`, `-- *`,
   `-- :(top)`); or `--amend` — history rewrites are forbidden by governance,
   and covering them here keeps a fresh checkout guarded (the user-global
   destructive-git sibling also denies them where it exists; overlapping denies
   are harmless).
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
5. **`merge-no-commit`** — denies `git merge --no-commit` and the abbreviations
   git accepts (`--no-com`, `--no-comm`, `--no-commi`), at any token position
   (`--no-ff --no-commit` included; subcommand-scoped through git's global
   options; matched exact-or-`=`): it stops before the merge commit and leaves
   the merge in the index, where a pathspec commit is refused until the merge is
   finished or aborted, and finishing it skips the merge gate's checks. A merge
   here is one `git merge --no-ff` that commits
   ([the `commit` skill § Shared-worktree commit form](../skills/commit/SKILL.md#shared-worktree-commit-form)).
6. **`worktree-remove`** — denies a `git worktree remove` (`remove` the first
   non-option after `worktree`; `git -C …` included) unless it names exactly one
   target matching `.worktrees/<name>` — relative, `./`-led or absolute,
   `<name>` one segment of the branch-name charset, a trailing `/` allowed — and
   forces at most once: `-f` in any cluster, `--force` and its abbreviations
   down to `--f`, counted at every position after `remove`; twice overrides
   git's lock. An agent removes its own merged, clean worktree through
   `npm run worktree:remove -- <branch>`, which passes by construction, and
   abandons its own unmerged or dirty one with
   `git worktree unlock .worktrees/<own>` where make locked it, then
   `git worktree remove [--force] .worktrees/<own>`
   ([AGENTS.md § Git Policy](../../AGENTS.md#git-policy)); whose worktree it is
   no hook can tell. The user-global destructive-FS hook holds the same target
   pattern for `--force`.
7. **`git-stash`** — denies `git stash`, every subcommand (`list` included): a
   stash works on the index and worktree every concurrent session shares. The
   human runs it.
8. **`index-sweep`** — denies a `git add` that stages the whole tree: `-A` or
   `-u` in any short cluster, `--all`/`--update` and the abbreviations git
   accepts (`--a`, `--u`), `--no-ignore-removal`, or a whole-tree pathspec (`.`,
   `./`, `:/`, `:/*`, `*`, `:(top)` — the set `commit-pathspec` also uses;
   membership is exact, so `.gitignore` is a named file). `-n` (dry-run) is not
   itself a sweep: `git add -n src/` passes, `git add -n .` still denies.
9. **`hook-bypass`** — denies skipping the git hooks: `git commit --no-verify`
   (and `--no-veri`/`--no-verif`), `-n` in a cluster before a value-taking short
   (`-nm x` denies, `-mn` is `-m "n"`); `git merge --no-verify`, exactly, which
   skips pre-merge-commit — a declarative row of its own under this rule's name,
   its reason teaching the same merge without the flag (git rejects the prefixes
   `--no-veri`/`--no-verif` for merge as ambiguous, and `--no-verify-signatures`
   passes, as does merge's `-n`, `--no-stat`); setting `HUSKY` or
   `SKIP_GOVERNANCE_HOOKS` as a command prefix, after `env`, bare, or through
   `export`/`declare`/`typeset` (naming or reading them passes);
   `git -c core.hooksPath=…` and `--config-env`; and `git config` writing or
   unsetting `core.hooksPath` (reads pass, a trailing `2>/dev/null` included).
   Keys match case-insensitively, as git's do.
10. **`invisible-character`** — denies a command holding an invisible character
    anywhere in it: a heredoc, a commit message, a quoted string, a comment. Its
    reasons name each distinct code point once — its U+ name, how many times it
    occurs and on which lines of the command, the first ten and how many more —
    say that a decoded escape put it there, and teach its surviving forms. It is
    the one rule that reads the raw command, before segmentation (DOCS.md §
    Structural constraints), so a command that cannot be lexed is judged too; it
    runs first, outside the registration order, and its reasons lead the
    decision. Characters a command builds when it runs (`$'\xe2\x80\xae'`,
    `chr(0x202E)`) pass.
11. **`main-commit`** — denies a `git commit`, every form, run in **this
    repository** — its shared tree or any of its worktrees — on `main`: a commit
    there moves the base under every session's merge check
    ([scripts/README.md § Merge check](../../scripts/README.md#merge-check)). A
    session commits in its own agent worktree and reaches `main` only through
    the merge gate's `git merge --no-ff`, which is no `commit` and passes, as
    does `git merge --continue`; the human commits on `main` by hand, where no
    tool hook runs ([AGENTS.md § Git Policy](../../AGENTS.md#git-policy)).
    Another repository on `main` — a reviewer's sandbox, a spike — passes.
    - **The directory a commit runs in** is the payload's `cwd`, moved by each
      `cd <dir>` before it and then by its own `-C` options, each relative one
      joined to the directory before it; `~`, `~/…`, `$HOME` and `$HOME/…`
      expand from the hook's own `HOME`. A `cd` counts only where it is sure to
      have run when the commit runs: every operator from the command's start to
      the commit is `&&`, or every one is `;` (a line break is a `;`). An
      operator after the commit moves nothing: the commit still runs where it
      was typed. Every commit in the command is judged this way.
    - **It is unknown, and the rule silent**, where: the payload has no `cwd`,
      or one that is not an absolute path; `&&` and `;` are mixed before the
      commit; any other operator comes before the commit (`||`, `|`, `&`, `(`,
      `)`, `{`, `}` — a subshell's or a pipeline's `cd` does not outlive it, and
      a skipped one leaves the directory where it was); a `cd` before it has no
      argument, more than one, an option (`-`, `-P`, `--` included), a `~user`,
      or any other `$` or a backtick; a `-C` value holds a `$` or a backtick;
      `pushd` or `popd` comes before it; git's `--git-dir` or `--work-tree` is
      given, either form; a `GIT_DIR=` or `GIT_WORK_TREE=` assignment or an
      `export`, `declare` or `typeset` naming either comes before it or prefixes
      it; a runner word (`env`, `sudo`, `npx`, `nice`, `nohup`, …) or an option
      of one comes before the commit's `git` — `env -C <dir>`,
      `env --chdir=<dir>` move the directory; a shell keyword (`if`, `then`,
      `else`, `elif`, `fi`, `while`, `until`, `for`, `do`, `done`, `case`,
      `esac`, `select`, `function`, `!`) comes before the commit, whose branches
      may skip a `cd` — a heredoc's body line read as a command is the stated
      limit the guard has for every rule (DOCS.md § Structural constraints); or
      the whole command cannot be lexed, even where its pieces re-lex.
    - **What is read**: in a known directory,
      `git rev-parse --path-format=absolute --git-common-dir`, which, resolved
      to its real path (`os.path.realpath`, so `/tmp` and `/private/tmp` or a
      linked checkout compare equal), must equal the one read and resolved
      beside the hook file itself, then `git symbolic-ref -q HEAD`, which must
      print `refs/heads/main` — each without the inherited `GIT_*` variables,
      bounded at 2 s. A failed or slow call, a folder that is no repository and
      a detached HEAD are silent.

    It runs after every other rule but `commit-opener`; its reasons come before
    that rule's.

12. **`src-shell-write`** — denies a shell write onto a file under this
    repository's `src/` — the shared tree's or an agent worktree's. The Edit and
    Write tools are how a file there changes, but for the one exception at the
    end of this item, since they read the file first and the governance-advisory
    reads what they wrote. The write shapes:
    - a redirection — `>`, `>>`, `>|`, `&>` or `&>>`, an fd number before it
      included (`2>`) — whose target is such a file;
    - `sed` with in-place editing — `i`, or BSD's `I`, in a short cluster before
      its first value-taking letter, `e`, `f` or `l` (`-i`, `-Ei`, `-ni`,
      `-i.bak`, `-i ''`, `-I ''`), `--in-place`, `--in-place=<suffix>` — and an
      operand that is such a file;
    - `perl` with `i` in a short cluster before the first of its value-taking
      letters, `e E I M m x C D F`, and `d` only before `:` (`-d:Mod`,
      `-dt:Mod`; `-dti` is in-place) (`-i`, `-pi`, `-i.bak`; `-Ilib` and
      `-Mstrict` are no in-place) — `l` and `0` take only a run of digits, so
      `-li`, `-0i` and `-0777i` are in-place — and an operand that is such a
      file;
    - `tee` with an operand that is such a file;
    - `python`, `python3` or `node` with `-c` or `-e` code holding `src/` and a
      write call — a mode string holding `w`, `a`, `x` or `+` (`'w'`, `'wb'`,
      `'r+'`, `'x+'`), `b` or `t` allowed beside it, as `open(`'s second
      argument or `mode=`; `write_text`, `write_bytes`, `writeFile`,
      `writeFileSync`, `appendFile`, `appendFileSync` — read where relative
      paths are (below), so from any other directory it is silent, an absolute
      path in the code included. `src/` is a substring of the code: code that
      reads `src/` and writes elsewhere denies, a known false deny, pinned.

    An operand is a token after the command that is no option and no option's
    value. Each segment is judged alone, at the directory Locate gives it
    (DOCS.md § Execution phases); its reasons come after every per-segment
    rule's and before `main-commit`'s. It has its own fail-open boundary: an
    exception in it gives no reason and leaves every other rule's.
    - **Such a file** is a relative path whose first segment, a leading `./`
      dropped, is `src`, read where relative paths are, or, read at the hook's
      top level only, whose first three are `.worktrees`, a `<name>` and `src`;
      or an absolute path — a leading `~`, `~/`, `$HOME` or `$HOME/` expanded
      from the hook's own `HOME`, as item 11 reads them — under the `src/` of
      the hook's top level or of an agent worktree in it. **Relative paths are
      read** at the payload's `cwd`, moved by a `cd <dir>` that opens the
      segment's subshell — `( cd '<dir>' || exit 1 ; … )`, the translation
      rule's form — or that comes before it with only `&&` between, not
      necessarily next to it; a relative `<dir>` joined to the directory before
      it and `~`, `~/…`, `$HOME` and `$HOME/…` expanded from the hook's own
      `HOME`, as item 11 moves a commit; they count only where that directory is
      the hook's top level or an agent worktree's (`<top>/.worktrees/<name>`,
      `<name>` as `worktree-remove`'s pattern holds it). A
      `cd '<dir>' || exit 1 ;` with no parentheses also moves it — it is sure to
      have run when the next segment runs — for every segment after it, `;` or
      `&&` joining them, until another `cd`. A closed subshell before the
      segment, `( … )`, moves nothing, its own `cd` included, and its operators
      are not the chain's. A `cd` before the segment in any other shape — first
      in a subshell joined by `&&` (`( cd '<dir>' && … )`), after a `;` or `||`
      otherwise, in a mixed chain but for the `;` and `&&` after a
      `cd '<dir>' || exit 1 ;`, holding any other `$` or a backtick — leaves the
      directory unknown, and only absolute targets are judged. **The hook's top
      level** is the folder holding the `.claude/` that holds the hook file —
      the shared tree, for the registered hook. It, the directory and every
      absolute target compare by real path (`os.path.realpath`, so `/tmp` and
      `/private/tmp` agree). A relative target is read as typed, never
      normalized: one that climbs out of a folder with `..` and back into `src/`
      passes; a target holding any other `$` or a backtick, `${HOME}` included,
      passes. A directory anywhere else — the `cwd`, or where a `cd` moved it,
      inside `src/` or in another repository, or none (no `cwd` and no absolute
      `cd`) — judges absolute paths only.
    - **Not covered, by design**: `cp`, `mv`, `dd`, `install`, `rsync`, `ln`,
      `patch`, `git apply`, `git checkout -- src/x`, `prettier --write` and any
      other program that writes a file it is passed; deletes and renames from
      python or node; `node -p`, `--print` or `--eval`; `Path(…).open('w')` and
      other mode-first opens; `createWriteStream`; a `cd` that leaves the
      directory unknown (above); a target built by a variable, a glob or a
      command substitution; `xargs`, `find -exec`, `bash -c`; a heredoc piped
      into `python3 -` or `node`; any write in a command that cannot be lexed
      whole, a heredoc body with an odd count of apostrophes included — the rule
      is silent there, as `main-commit` is. Reads pass: `sed -n`, `cat src/x`, a
      redirection out of `src/` or onto `/dev/null`. Two false denies are
      pinned: a heredoc body line holding `>` before a `src/` path, prose
      included, and a quoted `">"`, which the lexer gives back as the operator,
      in a read such as a `grep` for `">"` over a file under `src/`.
    - **A script of one's own** — the one exception. A mechanical change to code
      under `src/` may be made by a script across five or more files. Mechanical
      means one pattern and one replacement, the same at every site, no site
      judged on its own. Code means `.ts`, `.tsx`, `.js` and `.mjs` files,
      source and tests; never a `.md` or `.mdx`, a fixture, an oracle or any
      other file. The script is written to the session's scratchpad, never the
      repository, and run from that file, which this rule does not see; in an
      agent worktree it reads and writes `<wt>/<path>`. It holds four
      conditions:
      1. for each file, each pattern's count is measured read-only first
         (`git grep -c`, which counts lines; a line holding the pattern twice is
         counted with `git grep -o`), named in the script and asserted, and any
         mismatch aborts the script before it writes any file;
      2. it writes only files it first read whole, each written back with only
         those replacements, and creates, deletes and renames none;
      3. each file it writes has no uncommitted change before it runs
         (`git diff --quiet HEAD -- <file>`); it prints the files it changed;
         `git diff --name-only HEAD -- src` after it lists those files beside
         only what it listed before it ran; and the review reads their diffs;
      4. its replacement text holds no `\u`, `\x` or `\N{` escape, since the
         governance-advisory never reads a script's writes.

      It changes how a permitted edit is made, never what may be edited: never a
      revert or a reroll's reset, which keep the edit tool
      ([AGENTS.md § Git Policy](../../AGENTS.md#git-policy)), never another
      function's files
      ([`.claude/agents/tdd-worker.md`](../agents/tdd-worker.md)), never a
      review fix beyond the lines the reviewer quoted. Nothing else changes a
      file there by shell: no heredoc piped to an interpreter, no `bash -c`,
      `xargs` or `find -exec`, whether or not this rule sees it. The static
      gate's fixers stand as
      [`phase-0` § The static gate](../skills/phase-0/SKILL.md#the-static-gate)
      gives them. Module docs and governance files are never changed by a
      script.

13. **`commit-opener`** — denies a pathspec `git commit … -- <paths>` that no
    opener precedes in the same command. **The opener** is a `git … diff` (`-C`
    and git's other global options allowed) with `--quiet` or `--exit-code`, no
    `--cached`, `--staged`, `--merge-base` or revision before its `--`, and at
    least one path after it, whose paths cover every path the commit names.
    **Cover**: the same path, or a folder holding it at a `/` boundary (`src`
    covers `src/a`, never `srcx/a`; a trailing `/` dropped, so `src/` covers it
    too); `.` covers every path; a leading `./` dropped from both; a path given
    before the opener's `--` is read as a revision, and the segment is no
    opener; each side's paths end at its first redirection (`<<`, `>`, `2>&1`,
    …), as `worktree-remove` reads its targets. **Between** the opener and the
    commit only `&&` comes — a line break straight after a `&&` is no operator
    of its own, and `&&` need not join them directly. **Before** the opener, in
    the same command, no `git add` names a path it covers, or a folder holding
    one of its paths (`git add src` before an opener of `src/a`): an opener
    after such an add finds the working tree equal to the index and proves
    nothing; the canonical form's own `git add`, after the opener and before the
    commit, is the one it guards. A path `git rm` removed is named to the opener
    too, where `diff --quiet` passes. It is the opener of
    [the `commit` skill § Shared-worktree commit form](../skills/commit/SKILL.md#shared-worktree-commit-form)
    made mechanical. A git hook cannot carry it: the pre-commit hook runs after
    the invocation's `git add`, and cannot tell whether the opener ran — after
    the add, the working tree and the index agree for the commit's paths. Only
    the opener's first half is checked; its untracked-file test (`test -z`
    around a quoted `$(git ls-files --others …)`, one token) is not. Not read:
    the directory each side runs in (`git -C a diff … && git -C b commit …`
    passes); plumbing such as `git diff-files`; `git stage` as an add; an opener
    that qualifies but proves less than it seems — `! <opener>`,
    `git diff --no-index`, a `GIT_INDEX_FILE=` prefix, or an option that narrows
    what it compares, such as a `--diff-filter`, `-w` or an `--ignore-*` — or an
    add that names its paths by a glob or `--pathspec-from-file`. A `{ …; }` or
    `||` between them denies. A commit with no `--`, or nothing after it, is
    `commit-pathspec`'s. On a whole-command lex failure it is silent, as
    `main-commit` is. Its reason prints the opener-led form, which is the
    corrected form every commit-shaped reason here prints (`commit-pathspec`'s,
    `index-sweep`'s, `hook-bypass`'s and the coarse fallback's):
    `git --no-optional-locks diff --quiet --no-ext-diff -- <paths> && test -z "$(git ls-files --others --exclude-standard -- <paths>)" && git add <paths> && git diff --staged --name-only && git commit -m "…" -- <paths>`;
    every pass case of a pathspec commit in the suite gains the opener. It reads
    the command's segments in order, as `main-commit` does, in its own fail-open
    boundary, and holds no state; it runs last, and its reasons come last.

## Roster — the governance-advisory

`governance-advisory.py` (PostToolUse, matcher `Edit|Write`). Non-blocking by
construction: it emits only `context` and `silence` — NEVER a deny. Two
independent relays share one `hookSpecificOutput.additionalContext`:

1. **Invisible characters**, after every Edit or Write, whatever the path — in
   this repository or outside it, plan and memory files included: it reads the
   written file from disk and lists the position of each invisible character in
   it, with the surviving forms to write instead. It reads only a regular file
   of at most 1 MiB that decodes as UTF-8 and holds no NUL byte; anything else
   is silence. It reports positions, never the file's text, and it reports
   characters that were in the file before the write too.
2. **Governance findings**, on an edit to a governance-corpus document: it runs
   the governance checker and relays only the edited document's findings. A
   finding that quotes the document can carry an invisible character back; relay
   1 has already named its position.

On everything else — no invisible character, non-corpus paths, checker failures
(no report produced; the checker's exit code is never consulted — exit 1 with a
report is its normal error-findings state), malformed payloads — silence, exit
0; a failure in one relay never silences the other. Sketch:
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

## Protocol

Identical **in protocol** to the user-global
`~/.claude/hooks/block-destructive-git.py` precedent (on the human's machine,
outside this repo): payload on stdin; a deny printed as the
`hookSpecificOutput.permissionDecision` JSON on stdout; always exit 0; fail open
on any exception. The governance-guard reads the payload's `tool_input.command`
and, for `main-commit` and `src-shell-write`, its `cwd` — the hooks reference's
common input field, the "Current working directory when the hook is invoked"
(relayed from the Claude Code hooks reference, § Common input fields; not
measured live); both rules read it as where the command starts, whatever moved
it there — `src-shell-write` by its real path. The test layout deliberately
differs — suites live in `tests/` per this repo's test-organization convention.
Precedence semantics live in
[../README.md § How settings compose](../README.md#how-settings-compose);
measured: repo-settings denies and user-global hook denies both fire.

## Threat model

The adversary is the agent itself running a forbidden shape by accident or
momentum — not a malicious actor; for invisible characters it is the decoded
escape, which no agent intends. Text no tool hook sees carries decoded escapes
too and is not covered: SendMessage, Agent prompts and subagent hand-backs, and
NotebookEdit, which the `Edit|Write` matcher does not match. Determined bypass
(shell wrappers like `bash -c`, `xargs`, aliasing, encoding, backticks, a QUOTED
`"$(…)"`, and git's `GIT_CONFIG_*` environment) is out of scope, as in the
precedent; closing it would be an unwinnable arms race inside a fail-open guard.
An UNQUOTED `$(…)` is covered: the lexer splits it into its own segment, judged
like any other. The `hook-bypass` rule targets typed habits only — the forms an
agent reaches for out of momentum, not every way git can be told to skip a hook.
The `main-commit` rule reads state — the payload's `cwd` and the repository's
HEAD — and `src-shell-write` reads the payload's `cwd` and where the hook file
sits; `main-commit` trades coverage for not denying a commit it cannot place: a
directory the typed text does not settle, in the shapes item 11 lists, is
silent, so a commit on `main` reached through a variable, a subshell or git's
directory options passes, by design. A shape that moves the directory and item
11 does not list could still place a commit wrongly; the threat is the agent's
momentum, whose shapes the list names.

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
