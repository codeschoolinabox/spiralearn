#!/usr/bin/env python3
"""Behavioral contract for governance-guard.py (types.ts is N/A by design).

Run after ANY edit to any hook in this directory: npm run test:hooks

Each DENY case is (command, expected_reason_substrings) — a string or a tuple;
every named substring must appear, pinning rule attribution, self-teaching
content, and (for tuples) cross-reason aggregation. Every case, DENY, ALLOW,
and MALFORMED, also asserts exit == 0: fail-open is part of the contract.
"""

import json
import os
import pathlib
import shlex
import shutil
import subprocess
import sys
import tempfile
import time

HOOK = str(pathlib.Path(__file__).resolve().parent.parent / "governance-guard.py")

# The commit-opener rows (README roster item 13) are written before the rule:
# True until the slice that implements it, which sets it False in the same
# change.
COMMIT_OPENER_PENDING = False
# The src-shell-write rows (README roster item 12) are written before the
# rule: True until the slice that implements it, which sets it False in the
# same change.
SRC_SHELL_WRITE_PENDING = False

# the commit skill's opener, up to its paths (README roster item 13)
OPENER = "git --no-optional-locks diff --quiet --no-ext-diff --"

def opener_paths(command):
    """The paths after the last ` -- ` of `command`, up to its first
    redirection or operator; a heredoc (`<<` and after) is cut first, so an
    odd-apostrophe body cannot fail the split."""
    tail = command.split("<<", 1)[0].rpartition(" -- ")[2]
    paths = []
    for token in shlex.split(tail):
        if set(token) & set("<>|&;"):
            break
        paths.append(token)
    return paths


def opener_led(command):
    """`command`, a pathspec `git commit … -- <paths>`, led by the opener-led
    form over the same paths: opener, untracked test, add, staged list."""
    paths = " ".join(shlex.quote(path) for path in opener_paths(command))
    return (
        f"{OPENER} {paths} && "
        f'test -z "$(git ls-files --others --exclude-standard -- {paths})" && '
        f"git add {paths} && git diff --staged --name-only && {command}"
    )


# --- commit-pathspec rule ---------------------------------------------------

DENY = [
    # no pathspec at all; the corrected form teaches the ONE-invocation
    # sequence (DEV.md § Shared-worktree git mechanics), never a separate
    # verify call
    (
        "git commit -m 'x'",
        ("pathspec", "git diff --staged --name-only && git commit"),
    ),
    # no message and no pathspec — aggregation: BOTH reasons in one decision
    ("git commit", ("-m", "pathspec")),
    # -a sweeps the shared index; separate, long, and bundled forms
    ("git commit -am 'x' -- src/", "-a"),
    ("git commit -a -m 'x' -- src/", "-a"),
    ("git commit --all -m 'x' -- src/", "-a"),
    # -a alone: aggregation across three violations
    ("git commit -a", ("-a", "-m", "pathspec")),
    # whole-tree sweep pathspecs — all three documented forms
    ("git commit -m 'x' -- .", "name the files"),
    ("git commit -m 'x' -- :/", "name the files"),
    ("git commit -m 'x' -- *", "name the files"),
    # the sweep set is shared with the index-sweep rule: its wider members
    # sweep a commit's pathspec just the same
    ("git commit -m 'x' -- ./", "name the files"),
    ("git commit -m 'x' -- ':/*'", "name the files"),
    ("git commit -m 'x' -- ':(top)'", "name the files"),
    # --amend is a history rewrite (covered here so a fresh checkout is
    # guarded); bare --amend also aggregates the message/pathspec teaching
    ("git commit --amend -m 'x' -- DEV.md", "amend"),
    ("git commit --amend --no-edit", "amend"),
    ("git commit --amend", ("amend", "-m")),
    # KNOWN LIMITATION, pinned (DOCS.md § Structural constraints,
    # flag-vs-value): a detached message equal to a long flag reads as it
    ("git commit -m --all -- a.md", "-a/--all"),
    ("git commit --message --amend -- a.md", "amend"),
    # runner prefixes and git global options must not hide the subcommand —
    # including the runners' OWN flags
    ("sudo git commit -m 'x'", "pathspec"),
    ("sudo -u root git commit -m 'x'", "pathspec"),
    ("env GIT_AUTHOR_DATE=2026-01-01 git commit -m 'x'", "pathspec"),
    ("env -i git commit -m 'x'", "pathspec"),
    ("env -u GIT_AUTHOR_DATE git commit -m 'x'", "pathspec"),
    ("nice -n 10 git commit -m 'x'", "pathspec"),
    ("nohup -- git commit -m 'x'", "pathspec"),
    ("git -C /tmp commit -m 'x'", "pathspec"),
    ("git -c user.name=x commit -m 'x'", "pathspec"),
    # shell keywords and grouping must not hide the invocation: ordinary
    # momentum syntax, not determined bypass
    ("{ git commit -m 'x'; }", "pathspec"),
    ("if true; then git commit -m 'x'; fi", "pathspec"),
    ("for f in a b; do git commit -m 'x'; done", "pathspec"),
    ("while true; do git commit -m 'x'; done", "pathspec"),
    ("time git commit -m 'x'", "pathspec"),
    ("! git commit -m 'x'", "pathspec"),
    # every segment is judged: violator first, middle, and last; every
    # operator from the documented set
    ("git commit -m 'x' && git status", "pathspec"),
    ("git status && git commit -m 'x'", "pathspec"),
    ("git status; git commit -m 'x'; echo done", "pathspec"),
    ("echo x | git commit -m 'x'", "pathspec"),
    ("git commit -m 'x' || echo failed", "pathspec"),
    ("(git commit -m 'x')", "pathspec"),
    # unquoted newline is a segment boundary
    ("git status\ngit commit -m 'x'", "pathspec"),
    # ...after a line that ends in an operator, after a blank line, and
    # before a line that opens with `(` too: the separator must not fuse
    # with a neighbouring operator into one unknown token (`&&;`, `;;`, `;(`)
    ("git status &&\ngit commit -m 'x'", "pathspec"),
    ("git status;\ngit stash", "git-stash"),
    ("git status |\ngit commit -m 'x'", "pathspec"),
    ("(git status)\ngit add -A", "index-sweep"),
    ("git status\n\ngit stash", "git-stash"),
    ("git status &&\n\ngit stash", "git-stash"),
    ("git status\n(git stash)", "git-stash"),
    # a violation split across a backslash continuation still denies
    ("git commit -a \\\n  -m 'x' -- src/", "-a"),
    # bash concatenates a continuation with NO separator:
    # git com\<newline>mit really runs git commit
    ("git com\\\nmit -m 'x'", "pathspec"),
    # one malformed neighbour must not blind the guard to a real violation
    # in a well-formed segment (per-piece re-lex)
    ("git commit -m 'x' && echo 'unterminated", "pathspec"),
    # glued -m value: message present, pathspec still missing
    ("git commit -mfoo", "pathspec"),
    # bare '--' with nothing after it
    ("git commit -m 'x' --", "pathspec"),
    # a form agents really type: `--` exists only INSIDE the quoted message
    ('git commit -m "docs: the -- pathspec rule"', "pathspec"),
    # lex failure -> coarse fallback, anchored to the segment start
    ("git commit -m 'unterminated", "quote"),
    # KNOWN LIMITATION, pinned (sketch § heredoc bodies): an UNQUOTED heredoc
    # body is judged as command content; a body line shaped like a commit
    # false-denies. Accepted — file content belongs in Write/Edit.
    ('cat <<EOF >> NOTES.md\ngit commit -m "todo"\nEOF\n', "pathspec"),
]

ALLOW = [
    # the corrected form itself
    opener_led("git commit -m 'x' -- DEV.md"),
    opener_led("git commit -m 'subject' -m 'body' -- a.md b.md"),
    opener_led("git commit --message='x' -- src/lib/a.ts"),
    opener_led("git commit --message x -- DEV.md"),
    opener_led("git commit -F msg.txt -- DEV.md"),
    opener_led("git commit --file msg.txt -- DEV.md"),
    # -ma is -m with glued value "a" per git semantics, NOT bundled -a
    opener_led("git commit -ma -- DEV.md"),
    # glued values of OTHER flags containing 'a' are not -a
    opener_led("git commit -uall -m 'x' -- file.txt"),
    opener_led("git commit -Sabc123 -m 'x' -- file.txt"),
    # mid-word '#' is literal, as in bash — commenters disabled
    opener_led("git commit -m 'x' -- notes#1.md"),
    # a well-formed, correctly-scoped commit beside a malformed neighbour
    # stays allowed (per-piece re-lex: no cross-segment contamination)
    "git commit -m 'valid' -- file.txt && echo 'unterminated",
    # silent shell grouping with no violation stays silent
    "{ git status; }",
    # THE false-deny killer (sketch § Segment): a quoted multi-line message
    # quoting forbidden commands is ONE token and never splits
    opener_led("git commit -m 'subject\n\nbody quoting git commit -m x and npx eslint --fix .' -- DEV.md"),
    # a QUOTED command substitution with a heredoc is one token — a valid
    # commit shape (verified against real shlex)
    f"{OPENER} DEV.md && git add DEV.md && "
    "git commit -m \"$(cat <<'EOF'\nsubject\nEOF\n)\" -- DEV.md",
    # backslash-newline continuation is normalized before segmentation
    opener_led("git commit -m 'x' \\\n  -- DEV.md"),
    # prose mentioning the forbidden shape is not an invocation of it
    'grep "git commit" DEV.md',
    "echo git commit -m x",
    "echo never run git commit --amend",
    # non-commit git and non-git commands are silent
    "git status",
    "git status --porcelain | head -5",
    "git diff -- DEV.md",
    "npm run lint:md",
]

# -i/--include commits everything already staged beside the named paths.
DENY_INCLUDE = [
    (
        opener_led("git commit -i -m x -- a.md"),
        ("commit-pathspec", "-i/--include", "already staged", "never by", "correct form"),
    ),
    ("git commit --include -m x -- a.md", "-i/--include"),
    # the abbreviations git accepts: --inc and longer
    ("git commit --inc -m x -- a.md", "-i/--include"),
    ("git commit --incl -m x -- a.md", "-i/--include"),
    # an i in a short cluster before a value-taking short, and after a
    # detached message value
    ("git commit -im x -- a.md", "-i/--include"),
    ("git commit -vi -m x -- a.md", "-i/--include"),
    ("git commit -m x -i -- a.md", "-i/--include"),
    ("git -C /tmp/r commit -i -m x -- a.md", "-i/--include"),
    # aggregation with the rule's other reasons
    ("git commit -i -m x", ("-i/--include", "pathspec")),
    ("git commit -i -a -m x -- a.md", ("-i/--include", "-a/--all")),
    # KNOWN LIMITATION, pinned (DOCS.md § Structural constraints,
    # flag-vs-value): a detached message equal to a long flag reads as it
    ("git commit -m --include -- a.md", "-i/--include"),
    # the reason names the peer's files and the merge rule it points at
    ("git commit -i -m x -- a.md b.md", ("a peer's", "AGENTS.md § Git Policy")),
]

ALLOW_INCLUDE = [
    # -mi is -m with the glued value "i"; -Fi reads the file named i
    opener_led("git commit -mi -- a.md"),
    opener_led("git commit -Fi -- a.md"),
    # a detached message value is prose
    opener_led('git commit -m "-i" -- a.md'),
    # the negation, and git's default --only
    opener_led("git commit --no-include -m x -- a.md"),
    opener_led("git commit -o -m x -- a.md"),
    # after `--` everything is a path
    opener_led("git commit -m x -- -i"),
    opener_led("git commit -m x -- --include"),
    # git rejects --i and --in as ambiguous with --interactive
    opener_led("git commit --in -m x -- a.md"),
    opener_led("git commit -m 'never git commit -i' -- a.md"),
]

DENY += DENY_INCLUDE
ALLOW += ALLOW_INCLUDE

# --- eslint-autofix rule ----------------------------------------------------

DENY_ESLINT = [
    # leading and trailing flag positions; the settings deny is a
    # leading-position belt only — this rule is the any-position coverage
    ("npx eslint --fix src/a.ts", ("eslint-autofix", "0e05c5ac")),
    ("npx eslint src/a.ts --fix", "0e05c5ac"),
    ("eslint --fix .", "0e05c5ac"),
    ("./node_modules/.bin/eslint --fix src/", "0e05c5ac"),
    ("npm exec eslint -- --fix src/", "0e05c5ac"),
    ("npx eslint --fix-type layout src/", "0e05c5ac"),
    ("npx eslint --fix-dry-run src/", "0e05c5ac"),
    # npx version pins are ordinary momentum syntax
    ("npx eslint@9 --fix src/", "0e05c5ac"),
    ("npx -y eslint@^9.0.0 --fix src/", "0e05c5ac"),
    # yarn/pnpm runner families
    ("pnpm exec eslint --fix src/", "0e05c5ac"),
    ("yarn eslint --fix src/", "0e05c5ac"),
    # KNOWN LIMITATION, pinned: the any-position scan cannot
    # tell a flag from a preceding flag's VALUE that happens to start with
    # --fix; accepted per the momentum threat model (real values almost
    # never start with the literal --fix)
    ("npx eslint --rulesdir --fix-stuff src/", "0e05c5ac"),
    # one command, two rules: BOTH corrections teach in one decision
    (
        "npx eslint --fix src/a.ts && git commit -m 'x'",
        ("eslint-autofix", "commit-pathspec"),
    ),
]

ALLOW_ESLINT = [
    # every basename form WITHOUT the flag stays silent
    "npx eslint src/a.ts",
    "eslint src/a.ts",
    "npm exec eslint -- src/a.ts",
    "./node_modules/.bin/eslint src/lib/a.ts",
    # basename EQUALITY, not substring: eslint_d is a different tool
    "./node_modules/.bin/eslint_d --fix src/a.ts",
    # the sanctioned autofix path carries no eslint invocation of its own
    "npm run lint:fix:study-lenses",
    "node scripts/lint-fix-study-lenses.mjs",
    # prose and quoted mentions are not invocations
    "echo npx eslint --fix",
    opener_led("git commit -m 'ban eslint --fix everywhere' -- DEV.md"),
]

DENY += DENY_ESLINT
ALLOW += ALLOW_ESLINT

# --- markdownlint-globs rule ------------------------------------------------

DENY_MDLINT = [
    # a bare file argument is silently treated as a GLOB by markdownlint-cli2
    # — the documented per-file checkpoint requires --no-globs
    ("npx markdownlint-cli2 README.md", ("markdownlint-globs", "--no-globs")),
    ("npx markdownlint-cli2 DEV.md AGENTS.md", "--no-globs"),
    ("./node_modules/.bin/markdownlint-cli2 README.md", "--no-globs"),
    ("markdownlint-cli2 .claude/README.md", "--no-globs"),
    # a filename never used elsewhere kills a hardcoded-name Fake It
    ("npx markdownlint-cli2 CONTRIBUTING.md", "--no-globs"),
    # a plain path BESIDE an intentional glob still needs --no-globs — kills
    # first-arg-only and any-glob-anywhere heuristics
    ('npx markdownlint-cli2 "**/*.md" AGENTS.md', "--no-globs"),
    # runner-family parity with the sibling rules
    ("npm exec markdownlint-cli2 -- README.md", "--no-globs"),
    ("npx markdownlint-cli2@0.21.0 README.md", "--no-globs"),
    # a flag VALUE (--config x) is not a path argument; the plain path
    # beside it still denies
    ("npx markdownlint-cli2 --config custom.jsonc README.md", "--no-globs"),
]

ALLOW_MDLINT = [
    # the corrected per-file form
    "npx markdownlint-cli2 --no-globs README.md",
    'npx markdownlint-cli2 --no-globs "DEV.md"',
    # glob-INTENDED invocations pass: metacharacters or a #-exclusion mean
    # the caller wants globbing (the documented repo-wide form)
    'npx markdownlint-cli2 "**/*.md" "#node_modules"',
    "npx markdownlint-cli2 docs/*.md",
    # no path arguments at all: nothing to misread as a glob
    "npx markdownlint-cli2 --help",
    "npm run lint:md",
    # the tool's real glob dialect includes ? and [] character classes —
    # glob-intended args pass (verified live against markdownlint-cli2)
    'npx markdownlint-cli2 "notes/[ab]doc.md"',
    'npx markdownlint-cli2 "report?.md"',
]

DENY += DENY_MDLINT
ALLOW += ALLOW_MDLINT

# --- write-flag-on-read-command rule ----------------------------------------

DENY_WRITEFLAG = [
    # --output turns a read command into an arbitrary-path write primitive
    # (proven live); any token position
    ("git diff --output=/tmp/x -- DEV.md", ("write-flag-on-read-command", "--output")),
    ("git diff -- DEV.md --output=/tmp/x", "--output"),
    ("git log --output=/tmp/x -3", "--output"),
    ("git show HEAD --output /tmp/x", "--output"),
    # git global options must not hide the subcommand from the scoping —
    # the judge->git_subcommand wiring is new at this call site
    ("git -C /tmp diff --output=/tmp/x -- DEV.md", "--output"),
    # markdownlint --fix mutates files from a checkpoint command; with
    # --no-globs present only this rule fires
    (
        "npx markdownlint-cli2 --no-globs --fix README.md",
        ("write-flag-on-read-command", "--fix"),
    ),
    # without --no-globs BOTH rules fire — cross-rule aggregation
    (
        "npx markdownlint-cli2 --fix README.md",
        ("write-flag-on-read-command", "markdownlint-globs"),
    ),
]

ALLOW_WRITEFLAG = [
    # the read commands themselves stay silent
    "git diff -- DEV.md",
    "git diff --stat -- src/",
    "git log --oneline -5",
    "git show HEAD:DEV.md",
    # --output on a NON-read git subcommand is not this rule's business —
    # as a REAL token (kills unscoped scanning; commit-pathspec stays silent
    # because -m and the pathspec are present)
    opener_led("git commit --output=/tmp/x -m 'x' -- src/lib/a.ts"),
    # a quoted mention is one token, not a flag
    opener_led("git commit -m 'add --output support' -- src/lib/a.ts"),
    # a fourth subcommand pins the {diff,log,show} ALLOWLIST reading over a
    # not-commit denylist reading
    "git branch --output=/tmp/x",
    # --output-indicator-new is a REAL, unrelated git-diff flag sharing the
    # prefix — the git row matches exact-or-equals, never prefix
    "git diff --output-indicator-new=X -- DEV.md",
    # KNOWN SETTLED CALL, pinned: -O<orderfile> REORDERS diff output, it
    # does not write a file — a naive reading of the flag name must not
    # regress this into a deny
    "git diff -O/dev/null -- DEV.md",
]

DENY += DENY_WRITEFLAG
ALLOW += ALLOW_WRITEFLAG

# --- git-stash rule ---------------------------------------------------------

DENY_STASH = [
    # any subcommand: a stash rewrites the index and worktree every session
    # shares — even `list` is the human's to run, so no form is special-cased
    ("git stash", ("git-stash", "human")),
    ("git stash list", "git-stash"),
    ("git stash push -m wip -- a.md", "git-stash"),
    ("git stash pop", "git-stash"),
    ("git stash 2>/dev/null", "git-stash"),
    # git global options must not hide the subcommand — --config-env's
    # space form included (a value option: its value is not the subcommand)
    ("git -C /tmp stash", "git-stash"),
    ("git -c k=v stash list", "git-stash"),
    ("git --config-env k=HOME stash", "git-stash"),
    # every segment, grouping, and an UNQUOTED command substitution, which
    # the lexer splits into its own segment
    ("git status && git stash", "git-stash"),
    ("(git stash)", "git-stash"),
    ("echo $(git stash list)", "git-stash"),
    # two new rules in two segments: both teach in one decision
    ("git stash && git add -A", ("git-stash", "index-sweep")),
]

ALLOW_STASH = [
    # prose and quoted mentions are not invocations
    'grep -n "git stash" DEV.md',
    "echo git stash",
    opener_led("git commit -m 'never git stash' -- DEV.md"),
    "git log --grep=stash --oneline",
    # KNOWN LIMITATION, pinned (README § Threat model): a QUOTED command
    # substitution is one token — and must stay one, or the heredoc commit
    # message form above would split — and backticks, `bash -c` and xargs
    # hide the invocation. Momentum, not malice.
    'echo "$(git stash list)"',
    "echo `git stash list`",
    'bash -c "git stash"',
    "echo x | xargs git stash",
    # KNOWN LIMITATION, pinned (DOCS.md § Structural constraints): the coarse
    # fallback judges only commit-shaped unparseable pieces
    "git stash push -m 'unterminated",
    # KNOWN LIMITATION, pinned (README § Ubiquitous language, segment): the
    # lexer fuses a run of adjacent operator characters into one token, and a
    # run that is not exactly a member of the segment set splits nothing, so
    # the invocation after it joins its neighbour's segment — `|&` and an
    # unspaced `;(` both hide what follows
    "echo x |& git stash",
    "true;(git stash)",
    # the same fusion, with no command run past it: outside a `case`, `;;` and
    # `;&` are a bash syntax error, and inside one the next pattern's `)` splits
    "true ;; git stash",
    "true ;& git stash",
    # KNOWN LIMITATION, pinned (DOCS.md § Execution phases, Normalize): the
    # continuation join is textual, so an escaped backslash before a newline
    # still joins the next line into this segment
    "echo a \\\\\ngit stash",
]

DENY += DENY_STASH
ALLOW += ALLOW_STASH

# --- index-sweep rule -------------------------------------------------------

DENY_SWEEP = [
    # whole-tree pathspecs — the set shared with commit-pathspec
    ("git add .", ("index-sweep", "name the files")),
    ("git add ./", "index-sweep"),
    ("git add -- .", "index-sweep"),
    ("git add :/", "index-sweep"),
    ("git add ':/*'", "index-sweep"),
    ("git add '*'", "index-sweep"),
    ("git add ':(top)'", "index-sweep"),
    # -A in any short cluster (git add has no value-taking short option)
    ("git add -A", "index-sweep"),
    ("git add -Av", "index-sweep"),
    ("git add -vA", "index-sweep"),
    ("git add -fA src/", "index-sweep"),
    ("git add -nA", "index-sweep"),
    ("git add -A -- src/", "index-sweep"),
    # the long forms and the abbreviations git accepts
    ("git add --all", "index-sweep"),
    ("git add --a", "index-sweep"),
    ("git add --no-ignore-removal", "index-sweep"),
    ("git add --all --dry-run", "index-sweep"),
    # -u / --update stage every tracked change
    ("git add -u", "index-sweep"),
    ("git add --update", "index-sweep"),
    ("git add --up", "index-sweep"),
    ("git add --u", "index-sweep"),
    # -u in a cluster, either order — the same scan as -A
    ("git add -vu", "index-sweep"),
    ("git add -fu src/", "index-sweep"),
    ("git add -uv", "index-sweep"),
    # every segment is judged
    ("git add a.md && git add .", "index-sweep"),
    # KNOWN SETTLED CALL, pinned: the guard cannot know the working
    # directory, so a sweep in another repo denies too — name the files
    ("git -C /tmp/r add .", "index-sweep"),
]

ALLOW_SWEEP = [
    # sweep membership is exact: dot-files and ./-relative paths are named
    "git add .gitignore",
    "git add .planning-handoffs/x.md",
    "git add ./scripts/x.mjs",
    "git add src/",
    # -n is dry-run for add; -N is intent-to-add; --no-all is the opposite
    # of a sweep
    "git add -n src/",
    "git add -N new.ts",
    "git add --no-all src/",
    "git add -p src/a.ts",
    # a quoted glob of named files is not the whole tree
    "git add -- '*.md'",
    # redirections are not pathspecs
    "git add a.md 2>&1 | tail -1",
    # the corrected one-invocation form itself
    opener_led("git add a.md b.md && git diff --staged --name-only && git commit -m 'x' -- a.md b.md"),
]

DENY += DENY_SWEEP
ALLOW += ALLOW_SWEEP

# --- hook-bypass rule -------------------------------------------------------

DENY_BYPASS = [
    # --no-verify skips pre-commit AND commit-msg; the unique abbreviations
    # git accepts (--no-ver is ambiguous with --no-verbose: git rejects it)
    ("git commit -m 'x' --no-verify -- DEV.md", ("hook-bypass", "human")),
    ("git commit --no-verify -m x -- a.md", "hook-bypass"),
    ("git commit --no-veri -m x -- a.md", "hook-bypass"),
    ("git commit --no-verif -m x -- a.md", "hook-bypass"),
    # -n alone and in a cluster BEFORE a value-taking short
    ("git commit -n -m x -- a.md", "hook-bypass"),
    ("git commit -nm x -- a.md", "hook-bypass"),
    ("git commit -vn -m x -- a.md", "hook-bypass"),
    # -n after a detached message value is a flag again; -u and -S take only
    # a GLUED optional value, so the next token is still a flag
    ("git commit -m x -n -- a.md", "hook-bypass"),
    ("git commit -u -n -m x -- a.md", "hook-bypass"),
    ("git commit -S -n -m x -- a.md", "hook-bypass"),
    # setting a bypass variable: command prefix, after env, bare, exported
    ("HUSKY=0 git commit -m x -- a.md", "hook-bypass"),
    ("SKIP_GOVERNANCE_HOOKS=1 git commit -m x -- a.md", "hook-bypass"),
    ("env HUSKY=0 git commit -m x -- a.md", "hook-bypass"),
    ("HUSKY=0", "hook-bypass"),
    ("export HUSKY=0; git commit -m x -- a.md", "hook-bypass"),
    ("export A=1 SKIP_GOVERNANCE_HOOKS=1", "hook-bypass"),
    ("declare -x HUSKY=0", "hook-bypass"),
    ("declare HUSKY=0", "hook-bypass"),
    ("typeset SKIP_GOVERNANCE_HOOKS=1", "hook-bypass"),
    # KNOWN SETTLED CALL, pinned: any assignment denies, whatever command
    # follows — husky reads HUSKY at every git hook
    ("HUSKY=0 npm ci", "hook-bypass"),
    # core.hooksPath overridden for one command — key case-insensitive, as
    # git's own config keys are
    ("git -c core.hooksPath=/dev/null commit -m x -- a.md", "hook-bypass"),
    ("git -c CORE.HOOKSPATH=x commit -m x -- a.md", "hook-bypass"),
    ("git --config-env=core.hooksPath=HOME commit -m x -- a.md", "hook-bypass"),
    ("git --config-env core.hooksPath=HOME commit -m x -- a.md", "hook-bypass"),
    # core.hooksPath written or removed
    ("git config core.hooksPath /dev/null", "hook-bypass"),
    ("git config --local core.hooksPath x", "hook-bypass"),
    ("git config --global core.hooksPath x", "hook-bypass"),
    ("git config --unset core.hooksPath", "hook-bypass"),
    ("git config set core.hooksPath x", "hook-bypass"),
    ("git config unset core.hooksPath", "hook-bypass"),
    ("git config --unset-all core.hooksPath", "hook-bypass"),
    ("git config --add core.hooksPath x", "hook-bypass"),
    ("git config --replace-all core.hooksPath x", "hook-bypass"),
    ("git config CORE.HOOKSPATH x", "hook-bypass"),
    # a write keeps its value when a redirection follows it
    ("git config core.hooksPath x 2>/dev/null", "hook-bypass"),
    ("git config core.hooksPath x 2>&1", "hook-bypass"),
    # two rules, one decision
    ("HUSKY=0 git commit --no-verify -m x", ("hook-bypass", "pathspec")),
]

ALLOW_BYPASS = [
    # -mn is -m with the glued value "n"; -uno is -u with the value "no"
    opener_led("git commit -mn -- a.md"),
    opener_led("git commit -uno -m x -- a.md"),
    # a DETACHED value of a required-value flag is not a cluster: messages
    # that start with '-' are prose
    opener_led('git commit -m "- rename foo" -- a.md'),
    opener_led('git commit -m x -m "-nothing" -- a.md'),
    opener_led('git commit --message "-n" -- a.md'),
    opener_led('git commit -m "-am" -- a.md'),
    # -u's value is optional and glued only: a detached -u leaves -m a flag
    opener_led("git commit -u -m x -- a.md"),
    # the flags that re-enable hooks, and --no-* flags that are not bypasses
    opener_led("git commit --verify -m x -- a.md"),
    opener_led("git commit --no-ver -m x -- a.md"),
    opener_led("git commit --no-verbose -m x -- a.md"),
    opener_led("git commit --no-post-rewrite -m x -- a.md"),
    # reading or naming a variable is not setting it
    "echo HUSKY=0",
    "grep -rn SKIP_GOVERNANCE_HOOKS scripts/",
    "export HUSKY",
    "unset HUSKY",
    "env | grep HUSKY",
    "env -u HUSKY git status",
    "PATH=/x:$PATH git status",
    opener_led("git commit -m 'HUSKY=0 and --no-verify are denied' -- a.md"),
    # other config keys, and every read of core.hooksPath
    opener_led("git -c user.name=x commit -m x -- a.md"),
    "git config core.hooksPath",
    "git config --get core.hooksPath",
    "git config --get-all core.hooksPath",
    "git config get core.hooksPath",
    "git config core.hooksPath 2>/dev/null || echo unset",
    "git config core.hooksPath 2>&1",
    "git config CORE.HOOKSPATH",
    "git config --list | grep -i hookspath",
    # KNOWN LIMITATION, pinned (README § Threat model): git's environment
    # config is out of scope
    "GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=x git status",
]

DENY += DENY_BYPASS
ALLOW += ALLOW_BYPASS

# --- merge-no-commit, hook-bypass's merge row and worktree-remove -----------

# the commit skill's merge gate, filled in: it must pass
MERGE_GATE = """{ test "$(git symbolic-ref HEAD)" = 'refs/heads/main' || { echo 'gate: not on the base' >&2; false; }; } &&
  { test "$(git rev-parse HEAD)" = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' || { echo 'gate: the base moved' >&2; false; }; } &&
  { test "$(git rev-parse 'refs/heads/topic')" = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' || { echo 'gate: the branch moved' >&2; false; }; } &&
  { git diff --cached --quiet || { echo 'gate: the index is not clean' >&2; false; }; } &&
  { git merge --no-ff 'refs/heads/topic' || {
      echo 'gate: git refused the merge or left it unfinished' >&2
      test -e "$(git rev-parse --git-path MERGE_HEAD)" &&
        test -z "$(git diff --cached --name-only | grep -vxF -f <(git diff --name-only 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'))" &&
        git merge --abort
      false; }; } &&
  { test "$(git rev-parse 'HEAD^{tree}')" = "$(git rev-parse 'refs/heads/topic^{tree}')" || { echo 'gate: FLAG — merged, trees differ' >&2; false; }; }"""

DENY_ROWS = [
    # --no-commit leaves the merge in the index; any position, and the
    # abbreviations git accepts (--no-com and longer)
    ("git merge --no-commit topic", ("merge-no-commit", "git merge --no-ff")),
    ("git merge --no-ff --no-commit 'refs/heads/b'", "merge-no-commit"),
    ("git merge topic --no-commit", "merge-no-commit"),
    ("git -C /x/.worktrees/b merge --no-ff --no-commit 'refs/heads/main'", "merge-no-commit"),
    ("git merge --no-com topic", "merge-no-commit"),
    ("git merge --no-comm topic", "merge-no-commit"),
    ("git merge --no-commi topic", "merge-no-commit"),
    # KNOWN LIMITATION, pinned (DOCS.md § Structural constraints,
    # flag-vs-value): a message value equal to the flag denies too
    ("git merge --no-ff -m --no-commit topic", "merge-no-commit"),
    # worktree remove: anything but exactly one agent worktree, forced at most
    # once (twice overrides a lock); the reason teaches both sanctioned forms
    ("git worktree remove /x", ("worktree-remove", "npm run worktree:remove", ".worktrees/<own>", "git worktree unlock .worktrees/<own>")),
    ("git worktree remove -f /x", "worktree-remove"),
    ("git -C /r worktree remove --force /x", "worktree-remove"),
    ("git worktree remove .", "worktree-remove"),
    ("git worktree remove ..", "worktree-remove"),
    ("git worktree remove .worktrees/..", "worktree-remove"),
    ("git worktree remove .worktrees/../x", "worktree-remove"),
    ("git worktree remove .worktrees", "worktree-remove"),
    ("git worktree remove .worktrees/a/b", "worktree-remove"),
    ("git worktree remove", "worktree-remove"),
    ("git worktree remove .worktrees/a .worktrees/b", "worktree-remove"),
    ("git worktree remove -f -f .worktrees/b", "worktree-remove"),
    ("git worktree remove -ff .worktrees/b", "worktree-remove"),
    ("git worktree remove --force --force .worktrees/b", "worktree-remove"),
    ("git worktree remove -f --forc .worktrees/b", "worktree-remove"),
    ("git worktree remove .worktrees/b -f -f", "worktree-remove"),
    # a shell variable arrives unexpanded: it fails closed
    ('git worktree remove "$wt"', "worktree-remove"),
    # merge --no-verify skips pre-merge-commit
    ("git merge --no-verify topic", ("hook-bypass", "pre-merge-commit")),
    ("git merge --no-ff --no-verify 'refs/heads/b'", "hook-bypass"),
    ("git -C /tmp merge --no-verify x", "hook-bypass"),
    # two rows, one decision
    ("git merge --no-ff --no-commit --no-verify topic", ("merge-no-commit", "hook-bypass")),
]

ALLOW_ROWS = [
    MERGE_GATE,
    # the base into the branch, and concluding or aborting a merge
    "git -C '/x/.worktrees/b' merge --no-ff 'refs/heads/main'",
    "git merge --abort",
    "git -C /x merge --abort",
    "git merge --continue",
    "git merge --commit topic",
    # verify-signatures is not a hook bypass; merge's -n is --no-stat
    "git merge --no-verify-signatures topic",
    "git merge --verify topic",
    "git merge -n topic",
    # --no-verify is matched exactly, and --no-commit's abbreviations stop at
    # --no-com: git rejects --no-veri and --no-co as ambiguous, so they never merge
    "git merge --no-veri topic",
    "git merge --no-co topic",
    "git merge-base --is-ancestor a b",
    # one agent worktree, forced at most once, any spelling and position
    "git worktree remove .worktrees/b",
    "git worktree remove --force .worktrees/b",
    "git worktree remove -f ./.worktrees/scm-lens/",
    "git worktree remove .worktrees/b --force",
    "git worktree remove --f .worktrees/b",
    "git worktree remove -- .worktrees/b",
    "git -C /r worktree remove --force /r/.worktrees/b",
    "git worktree remove '/Users/me/repo/.worktrees/scm-lens'",
    # a redirection is not a target: the fd digit and the file go with it
    "git worktree remove .worktrees/b 2>&1",
    "git worktree remove --force .worktrees/b 2>/dev/null",
    "git worktree remove --force .worktrees/b > /dev/null",
    # `remove` must be the verb: a branch named remove is not one
    "git worktree add -b remove /tmp/x",
    # the other worktree verbs, and the sanctioned remove command
    "git worktree list",
    "git worktree add .worktrees/b -b b",
    "git worktree prune",
    # the token is exactly `remove`: a branch or path that merely starts with
    # it passes
    "git worktree add .worktrees/remove-old -b remove-old",
    "npm run worktree:remove -- b",
    "node scripts/remove-worktree.mjs b",
    # prose and quoted mentions are not invocations
    opener_led("git commit -m 'git merge --no-commit and git worktree remove are denied' -- a.md"),
    'grep -n "worktree remove" AGENTS.md',
    # each row is scoped to its subcommand: the same words elsewhere pass
    "git remote remove origin",
    "git pull --no-commit origin main",
    "git pull --no-verify origin main",
]

DENY += DENY_ROWS
ALLOW += ALLOW_ROWS

# --- invisible-character rule ----------------------------------------------
# Every hostile character is built with chr(): a typed backslash-u escape
# would put the raw character into this file (README § Ubiquitous language,
# decoded escape).

RLO = chr(0x202E)
LRM = chr(0x200E)
ZWSP = chr(0x200B)
ZWJ = chr(0x200D)
BOM = chr(0xFEFF)
LSEP = chr(0x2028)
BACKSLASH = chr(0x5C)
INVISIBLE = [
    0x061C, 0x200E, 0x200F, 0x202A, 0x202B, 0x202C, 0x202D, 0x202E, 0x2066,
    0x2067, 0x2068, 0x2069, 0x200B, 0x200C, 0x200D, 0x2060, 0xFEFF, 0x2028,
    0x2029,
]  # fmt: skip
TECHNOLOGIST = chr(0x1F9D1) + ZWJ + chr(0x1F4BB)  # So, ZWJ, So
HEART_ON_FIRE = chr(0x2764) + chr(0xFE0F) + ZWJ + chr(0x1F525)  # FE0F, ZWJ
BLACK_CAT = chr(0x1F408) + ZWJ + chr(0x2B1B)  # So, ZWJ, So
HEAD_SHAKING = chr(0x1F642) + ZWJ + chr(0x2194) + chr(0xFE0F)  # So, ZWJ, Sm
TONED = chr(0x1F469) + chr(0x1F3FB) + ZWJ + chr(0x1F4BB)  # Sk, ZWJ, So

DENY_INVISIBLE = [
    # a commit message holding one: named, counted, its line, the forms
    (
        f"git commit -m 'docs: note{RLO}' -- a.md",
        (
            "[invisible-character]",
            "U+202E RIGHT-TO-LEFT OVERRIDE",
            "1 time,",
            "on command line 1 ",
            "backslash-u escape",
            f"bash $'{BACKSLASH}xe2{BACKSLASH}x80{BACKSLASH}xae'",
            f"perl {BACKSLASH}x{{202E}} (with -CS)",
            "String.fromCodePoint(0x202E)",
            "chr(0x202E)",
            "in prose, U+202E",
        ),
    ),
    # a heredoc body with an apostrophe cannot be lexed; the scan still reads it
    (f"cat > f.txt <<'EOF'\nit's {ZWSP}here\nEOF", ("U+200B", "line 2 ")),
    # two lines, one code point: counted and listed
    (f"echo a{RLO}\necho b\necho c{RLO}", ("2 times", "lines 1, 3 ")),
    # twelve lines: the first ten, then how many more
    (
        "\n".join(f"echo {i}{RLO}" for i in range(1, 13)),
        ("12 times", "lines 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 and 2 more"),
    ),
    # two code points: one reason each, both present
    (f"echo {LRM}x{RLO}", ("U+200E LEFT-TO-RIGHT MARK", "U+202E")),
    # aggregation with another rule: both reasons in one decision
    (f"git commit -m 'x{RLO}'", ("[invisible-character]", "pathspec")),
    # a command of separators only: whitespace to str.strip(), still judged
    (LSEP + LSEP, ("U+2028 LINE SEPARATOR", "2 times")),
    # a byte-order mark first
    (f"{BOM}echo hi", "U+FEFF"),
    # U+200D outside an emoji sequence: first, between letters, emoji + letter
    (f"{ZWJ}echo", "U+200D ZERO WIDTH JOINER"),
    (f"echo a{ZWJ}b", "U+200D"),
    (f"echo {chr(0x1F9D1)}{ZWJ}x", "U+200D"),
    (f"echo x{ZWJ}{chr(0x1F9D1)}", "U+200D"),
    # U+200D first or last beside an emoji: one neighbour missing, not exempt
    (f"{ZWJ}{chr(0x1F9D1)}", "U+200D"),
    (f"echo {chr(0x1F9D1)}{ZWJ}", "U+200D"),
    # two on one line: counted twice, the line listed once
    (f"echo {RLO}{RLO}", ("2 times", "on command line 1 ")),
    # scanned as typed: a continuation line keeps its own number
    (f"echo a {BACKSLASH}\n{RLO}b", "on command line 2 "),
] + [
    # every code point of the set is caught on its own
    (f"echo x{chr(code_point)}y", f"U+{code_point:04X}")
    for code_point in INVISIBLE
]

ALLOW_INVISIBLE = [
    # surviving forms: the shell or the language builds the character later
    f"printf '%s' $'{BACKSLASH}xe2{BACKSLASH}x80{BACKSLASH}xae'",
    "python3 -c 'print(chr(0x202E))'",
    f"echo $'{BACKSLASH}u202e'",
    opener_led("git commit -m 'docs: write U+202E by name' -- a.md"),
    # U+200D inside emoji ZWJ sequences
    opener_led(f"git commit -m 'docs: {TECHNOLOGIST} chapters' -- a.md"),
    f"echo {HEART_ON_FIRE}",
    f"echo {BLACK_CAT}",
    f"echo {HEAD_SHAKING}",
    f"echo {TONED}",
    # neighbours of the set are not in it
    f"echo a{chr(0x200A)}b{chr(0x2010)}c{chr(0x202F)}d{chr(0x00A0)}e",
]


def forms_line(code_point, name, utf8):
    """The exact surviving_forms line, built here so its bytes are typed as hex."""
    hexed = f"{code_point:04X}"
    escaped = "".join(f"{BACKSLASH}x{byte:02x}" for byte in utf8)
    return (
        f"U+{hexed} {name} — bash $'{escaped}', perl {BACKSLASH}x{{{hexed}}} "
        f"(with -CS), JS/TS String.fromCodePoint(0x{hexed}), Python "
        f"chr(0x{hexed}); in prose, U+{hexed}"
    )


ARABIC_MARK = forms_line(0x061C, "ARABIC LETTER MARK", bytes([0xD8, 0x9C]))
NO_BREAK = forms_line(0xFEFF, "ZERO WIDTH NO-BREAK SPACE", bytes([0xEF, 0xBB, 0xBF]))


def exact_reason(command):
    """The deny reason for `command`, compared case-sensitively below."""
    return run(payload_for(command))[2]


def check_exact_invisible():
    """Case-sensitive and order checks the lower-cased DENY loop cannot make."""
    found = []
    head, forms = ARABIC_MARK.split(" — ", 1)
    reason = exact_reason(f"echo x{chr(0x061C)}y")
    if f"holds {head} 1 time, on command line 1 —" not in reason:
        found.append(f"exact head missing: {reason!r}")
    if f"Write it instead as: {forms}." not in reason:
        found.append(f"exact forms missing (U+061C): {reason!r}")
    head, forms = NO_BREAK.split(" — ", 1)
    if f"Write it instead as: {forms}." not in exact_reason(f"{BOM}echo"):
        found.append("exact forms missing (U+FEFF)")
    # first occurrence orders the reasons, not the code point
    reason = exact_reason(f"echo {RLO}x{LRM}")
    if not 0 <= reason.find("U+202E") < reason.find("U+200E"):
        found.append(f"reasons not in order of first occurrence: {reason!r}")
    # the scan's reasons lead the decision
    if not exact_reason(f"git commit -m 'x{RLO}'").startswith("[invisible-character]"):
        found.append("the scan's reason does not lead")
    return found


def check_guard_without_module():
    """A copy of the guard with no invisible_characters beside it fails open
    for the scan alone: exit 0, the other rules still deny."""
    import shutil
    import tempfile

    found = []
    alone = pathlib.Path(tempfile.mkdtemp(prefix="guard-alone-"))
    try:
        shutil.copy(HOOK, alone / "governance-guard.py")
        proc = subprocess.run(
            [sys.executable, str(alone / "governance-guard.py")],
            input=payload_for(f"git commit -m 'x{RLO}'"),
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            found.append(f"without the module: exit {proc.returncode}")
        if "pathspec" not in proc.stdout or "invisible-character" in proc.stdout:
            found.append(f"without the module: {proc.stdout!r}")
    finally:
        shutil.rmtree(alone, ignore_errors=True)
    return found


# --- main-commit rule -------------------------------------------------------
#
# WHY a copy of the hook inside a throwaway repository: the rule denies only
# in the repository the hook file itself lives in, so each case runs the copy
# beside the fixture's own `.claude/hooks/`, never the real repository. WHY the
# temp root as made, not resolved: on macOS it sits under a symbolic link
# (`/var` → `/private/var`), so the payload's paths are not the real paths
# `git rev-parse --path-format=absolute` prints (measured 2026-11-13, git
# 2.50.1: it prints `/private/var/…` from either form); the rows pin that the
# rule compares the real paths, whichever side resolves them.

MESSAGE = "-m x -- a.md"


def _git_env():
    return {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}


def _git(cwd, *args):
    subprocess.run(
        ["git", "-c", "user.name=t", "-c", "user.email=t@t",
         "-c", "commit.gpgsign=false", *args],
        cwd=cwd, env=_git_env(), check=True, capture_output=True, text=True,
    )


def _hook_into(folder):
    hooks = os.path.join(folder, ".claude", "hooks")
    os.makedirs(hooks)
    shutil.copy(HOOK, hooks)
    shutil.copy(pathlib.Path(HOOK).parent / "invisible_characters.py", hooks)
    return os.path.join(hooks, "governance-guard.py")


def _repo(path):
    os.makedirs(path)
    _git(path, "init", "--quiet", "-b", "main")
    with open(os.path.join(path, "a.md"), "w") as handle:
        handle.write("a\n")
    _git(path, "add", "a.md")
    _git(path, "commit", "--quiet", "-m", "base")


def main_commit_fixture(root):
    """shared: this repository, on main, the hook inside; wt: its worktree on
    topic/main, a copy of the hook inside too; inner: its worktree under
    shared/.worktrees/, on branch inner; det: its worktree, detached; other:
    another repository on main; plain: a folder that is no repository; sub: a
    folder inside shared."""
    paths = {name: os.path.join(root, name) for name in
             ("shared", "wt", "det", "other", "plain")}
    _repo(paths["shared"])
    paths["hook"] = _hook_into(paths["shared"])
    _git(paths["shared"], "worktree", "add", "--quiet", "-b", "topic/main",
         paths["wt"])
    paths["wt_hook"] = _hook_into(paths["wt"])
    paths["inner"] = os.path.join(paths["shared"], ".worktrees", "inner")
    _git(paths["shared"], "worktree", "add", "--quiet", "-b", "inner",
         paths["inner"])
    _git(paths["shared"], "worktree", "add", "--quiet", "--detach", paths["det"])
    _repo(paths["other"])
    os.makedirs(paths["plain"])
    paths["nested"] = os.path.join(paths["shared"], "nested")
    _repo(paths["nested"])
    paths["sub"] = os.path.join(paths["shared"], "sub")
    os.makedirs(paths["sub"])
    return paths


def run_copy(hook, command, cwd, env=None, process_cwd=None):
    """The copied hook on one payload; `cwd` is the payload's, `...` none.
    Returns (exit code, decision, reason)."""
    payload = {"tool_name": "Bash", "tool_input": {"command": command}}
    if cwd is not ...:
        payload["cwd"] = cwd
    proc = subprocess.run(
        [sys.executable, hook], input=json.dumps(payload), capture_output=True,
        text=True, check=False, env=env, cwd=process_cwd,
    )
    decision, reason = None, ""
    if proc.stdout.strip():
        out = json.loads(proc.stdout)["hookSpecificOutput"]
        decision = out.get("permissionDecision")
        reason = out.get("permissionDecisionReason", "")
    return proc.returncode, decision, reason


# Each shape that leaves the directory unknown, written with `{d}` where it
# names a directory: run once moving to the shared tree from a folder that is
# no repository, once moving to the topic worktree from the shared tree — both
# silent. The first catches a rule that counts the move; the second one that
# ignores it but keeps the payload's cwd as known.
UNKNOWN_SHAPES = [
    'cd "$X" && cd {d} && {c}',
    "cd {d}`true` && {c}",
    "(cd {d}; true); {c}",
    "(cd {d} && {c})",
    "cd {d} || exit 1; {c}",
    "cd {d} && true; {c}",
    "true; cd {d} && {c}",
    "cd {d} | cat; {c}",
    "cd {d} & {c}",
    "{{ cd {d}; }}; {c}",
    "if true; then cd {d}; fi; {c}",
    "if true; then cd {d}; else true; fi; {c}",
    "while false; do true; done; cd {d}; {c}",
    "for f in a; do cd {d}; done; {c}",
    "case x in x) cd {d};; esac; {c}",
    "pushd {d}; {c}",
    "cd -P {d} && {c}",
    "cd -L {d} && {c}",
    "cd -- {d} && {c}",
    "cd {d} {d} && {c}",
    "env --chdir={d} {c}",
    "env -C{d} {c}",
    "env -C {d} {c}",
]


def main_commit_cases(p, root):
    """(command, payload cwd, expect main-commit?) — `...` for no cwd."""
    s, wt, plain, other = p["shared"], p["wt"], p["plain"], p["other"]
    commit = f"git commit {MESSAGE}"
    bare = commit[4:]  # "commit -m x -- a.md", after a git option
    rows = [
        # denied: this repository on main, however the directory is reached
        (commit, s, True),
        (commit, os.path.realpath(s), True),
        (commit, p["sub"], True),
        (f"cd {s} && {commit}", plain, True),
        (f"cd '{s}' && {commit}", plain, True),
        (f"cd {s}; {commit}", wt, True),
        (f"cd {s}\n{commit}", plain, True),
        (f"cd {root} && cd shared && {commit}", plain, True),
        (f"cd shared && {commit}", root, True),
        (f"git -C {s} {bare}", plain, True),
        (f"git -C '{s}' {bare}", plain, True),
        (f"git -C {s} {bare}", wt, True),
        (f"git -C shared {bare}", root, True),
        (f"git -C {root} -C shared {bare}", plain, True),
        (f"cd {root} && git -C shared {bare}", plain, True),
        (f"git -c user.name=x {bare}", s, True),
        (f"time {commit}", s, True),
        ("git commit --amend --no-edit", s, True),
        # an operator after the commit moves nothing: it runs where typed
        (f"{commit} &", s, True),
        (f"{commit} || echo failed", s, True),
        (f"{commit} | cat", s, True),
        (f"{commit} && true", s, True),
        (f"{commit} && cd {wt}", s, True),
        # every commit is judged: the second one lands on main
        (f"cd {wt} && {commit} && cd {s} && {commit}", plain, True),
        # allowed: another branch, another repository, no commit
        (commit, wt, False),
        (commit, p["inner"], False),
        (commit, p["det"], False),
        (commit, other, False),
        (commit, plain, False),
        (f"git -C {wt} {bare}", s, False),
        (f"cd {wt} && {commit}", s, False),
        ("git merge --no-ff 'refs/heads/topic/main'", s, False),
        ("git merge --continue", s, False),
        ("git status", s, False),
        (f"echo {commit}", s, False),
        # silent: no cwd, or one the rule cannot use
        (commit, ..., False),
        (commit, 123, False),
        (commit, None, False),
        (commit, "", False),
        # relative: resolved against the hook process's directory (shared),
        # "sub" and "." would both land on main — the rule must not resolve
        (commit, "sub", False),
        (commit, ".", False),
        # a separate repository on main nested inside the shared tree: a
        # path-prefix reading of "this repository" would deny it
        (commit, p["nested"], False),
        (commit, os.path.join(root, "nope"), False),
        # silent: a directory the typed text does not settle — the shapes that
        # move it are UNKNOWN_SHAPES, run both ways below
        (f'git -C "$X" {bare}', s, False),
        (f"git -C `pwd` {bare}", s, False),
        (f"cd && {commit}", s, False),
        (f"cd - && {commit}", s, False),
        (f"cd ~nobody && {commit}", s, False),
        (f"popd; {commit}", s, False),
        (f"! {commit}", s, False),
        (f"if true; then {commit}; fi", s, False),
        (f"sudo {commit}", s, False),
        (f"nice -n 10 {commit}", s, False),
        (f"nohup {commit}", s, False),
        (f"npx {commit}", s, False),
        (f"export GIT_DIR={wt}/.git; {commit}", s, False),
        (f"export GIT_DIR; {commit}", s, False),
        (f"declare GIT_DIR={wt}/.git; {commit}", s, False),
        (f"typeset GIT_WORK_TREE={wt}; {commit}", s, False),
        (f"export GIT_WORK_TREE={wt}; {commit}", s, False),
        (f"GIT_DIR={wt}/.git; {commit}", s, False),
        (f"GIT_DIR={wt}/.git {commit}", s, False),
        (f"GIT_WORK_TREE={wt} {commit}", s, False),
        (f"git --git-dir={wt}/.git {bare}", s, False),
        (f"git --git-dir {wt}/.git {bare}", s, False),
        (f"git --work-tree {wt} {bare}", s, False),
        (f"git --work-tree={wt} {bare}", s, False),
        # step-9 review: an empty cd argument is unknown; a keyword-like word
        # in argument position is no keyword
        (f'cd "" && {commit}', s, False),
        (f"echo if && cd {s} && {commit}", plain, True),
        # a whole-command lex failure: every commit unknown, even where its
        # piece re-lexes
        (f"{commit} && echo 'unterminated", s, False),
        ("git commit -m 'x -- a.md", s, False),
    ]
    for shape in UNKNOWN_SHAPES:
        rows.append((shape.format(d=s, c=commit), plain, False))
        rows.append((shape.format(d=wt, c=commit), s, False))
    return rows


def _slow_git(root, name, pattern):
    """A git that sleeps when its directory or arguments hold `pattern`,
    logging that it did, and runs the real git otherwise."""
    folder = os.path.join(root, name)
    os.makedirs(folder)
    marker = os.path.join(root, f"{name}.hit")
    with open(os.path.join(folder, "git"), "w") as handle:
        handle.write(
            "#!/bin/sh\n"
            f'case "$(pwd -P) $*" in *{pattern}*) echo hit >> "{marker}"; '
            "sleep 10;; esac\n"
            f'exec "{shutil.which("git")}" "$@"\n')
    os.chmod(os.path.join(folder, "git"), 0o755)
    return folder, marker


def check_main_commit():
    """Every main-commit case, a worktree's own hook, the HOME expansion,
    the inherited git environment, ordering and the time bound."""
    found = []
    root = tempfile.mkdtemp(prefix="guard-main-")
    try:
        p = main_commit_fixture(root)
        for command, cwd, denied in main_commit_cases(p, root):
            # the hook process runs in the shared tree: a rule that fell back
            # to its own directory would deny the no-cwd and relative rows
            code, decision, reason = run_copy(
                p["hook"], command, cwd, process_cwd=p["shared"])
            if code != 0:
                found.append(f"main-commit exit!=0 ({code}): {command!r} @ {cwd!r}")
            if ("[main-commit]" in reason) != denied:
                found.append(
                    f"main-commit {'missing' if denied else 'wrong'}: "
                    f"{command!r} @ {cwd!r} -> {reason!r}")
            if denied and decision != "deny":
                found.append(f"main-commit decision {decision!r}: {command!r}")
        # any of its worktrees: the topic worktree's own copy of the hook
        # denies a commit on main in the shared tree
        _, decision, reason = run_copy(p["wt_hook"], f"git commit {MESSAGE}", p["shared"])
        if "[main-commit]" not in reason or decision != "deny":
            found.append(f"main-commit from a worktree's hook: {reason!r}")
        home = {**os.environ, "HOME": root}
        for command, denied in (
            (f"cd ~/shared && git commit {MESSAGE}", True),
            (f"cd $HOME/shared && git commit {MESSAGE}", True),
            (f"cd ~ && cd shared && git commit {MESSAGE}", True),
            (f"cd $HOME && cd shared && git commit {MESSAGE}", True),
            (f"cd ${{HOME}}/shared && git commit {MESSAGE}", False),
            (f"cd ~nobody/shared && git commit {MESSAGE}", False),
            # README item 11: a -C value holding any `$` is unknown; `~` expands
            # (step-9 review: contract divergence, and the untested choices)
            (f"git -C ~/shared commit {MESSAGE}", True),
            (f"git -C $HOME/shared commit {MESSAGE}", False),
            (f"git -C ${{HOME}}/shared commit {MESSAGE}", False),
            (f"git -C ~nobody/shared commit {MESSAGE}", False),
        ):
            code, decision, reason = run_copy(p["hook"], command, p["plain"], env=home)
            if (code != 0 or ("[main-commit]" in reason) != denied
                    or (denied and decision != "deny")):
                found.append(f"main-commit HOME expansion: {command!r} -> {reason!r}")
        # an inherited GIT_DIR never reaches the probe: the shared tree's
        # commit is still judged as main
        inherited = {**os.environ,
                     "GIT_DIR": os.path.join(p["shared"], ".git", "worktrees", "wt")}
        _, decision, reason = run_copy(p["hook"], f"git commit {MESSAGE}",
                                       p["shared"], env=inherited)
        if "[main-commit]" not in reason or decision != "deny":
            found.append(f"main-commit with an inherited GIT_DIR: {reason!r}")
        # the reason teaches the worktree and the gate, and comes last
        _, _, reason = run_copy(p["hook"], f"git commit {MESSAGE}", p["shared"])
        for taught in ("worktree:make", "git merge --no-ff", "AGENTS.md"):
            if taught not in reason:
                found.append(f"main-commit reason lacks {taught!r}: {reason!r}")
        _, _, reason = run_copy(p["hook"], "git commit --amend --no-edit", p["shared"])
        if not 0 <= reason.rfind("[commit-pathspec]") < reason.find("[main-commit]"):
            found.append(f"main-commit reason not last: {reason!r}")
        # a git that hangs, on the hook's own call or on the target's: silent
        # within the bound, and another rule's reason survives
        for name, pattern in (("slow-own", "/.claude/hooks"),
                              ("slow-target", "/shared/sub")):
            folder, marker = _slow_git(root, name, pattern)
            started = time.monotonic()
            code, _, reason = run_copy(
                p["hook"], "git commit -m x", p["sub"],
                env={**os.environ, "PATH": f"{folder}:{os.environ.get('PATH', '')}"})
            elapsed = time.monotonic() - started
            if (code != 0 or "[main-commit]" in reason
                    or "[commit-pathspec]" not in reason or elapsed > 6
                    or not os.path.exists(marker)):
                found.append(
                    f"main-commit {name}: exit {code}, {elapsed:.1f}s, "
                    f"ran={os.path.exists(marker)}, {reason!r}")
    finally:
        shutil.rmtree(root, ignore_errors=True)
    return found


# --- commit-opener rule; src-shell-write (pending) --------------------------
#
# src-shell-write's rows are written before its rule, behind its flag at the
# top of this file. commit-opener denies every pathspec `git commit … --
# <paths>` with no opener before it, so every ALLOW row above holding one is
# written in the opener-led form, which `opener_led` builds, and CORRECTED_FORM
# prints it in every reason (README roster item 13). A bare commit pinned both
# ways goes in ALLOW_PATHSPEC_COMMITS_NEED_OPENER: it denies bare and passes
# led.

COMMIT = "git commit -m x -- a.md"

ALLOW_PATHSPEC_COMMITS_NEED_OPENER = []


def commit_opener_cases():
    """(deny, allow): deny rows are (command, reason substrings), every
    substring present; allow rows are (command, other), the commit-opener
    reason absent and — `other` None — the whole decision silent, or `other`
    the reason of the rule that owns the shape."""
    deny = [
        # no opener at all; the reason prints the opener-led form
        (COMMIT, ("[commit-opener]", OPENER, "test -z", "git add")),
        ("git add a.md && git diff --staged --name-only && " + COMMIT, "[commit-opener]"),
        # an opener after the add of its paths proves nothing: the working
        # tree equals the index there
        (f"git add a.md && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        (f"git add src/a.ts && {OPENER} src && git commit -m x -- src/a.ts", "[commit-opener]"),
        # before the opener anywhere in the command, `&&` or not
        (f"git add a.md && true && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        (f"git add a.md; {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        # an add of a folder holding one of the opener's paths, `-C`, `./`, `--`
        (f"git add src && {OPENER} src/a.ts && git commit -m x -- src/a.ts", "[commit-opener]"),
        (f"git -C /w add a.md && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        (f"git add ./a.md && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        (f"git add -- a.md && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
        # `&` and a subshell between are no `&&`
        ("git diff --quiet -- a.md & " + COMMIT, "[commit-opener]"),
        ("( git diff --quiet -- a.md ) && " + COMMIT, "[commit-opener]"),
        # the opener's paths must cover the commit's, at a `/` boundary
        ("git diff --quiet -- srcx && git commit -m x -- src/a", "[commit-opener]"),
        ("git diff --quiet -- src/a && git commit -m x -- src/ab", "[commit-opener]"),
        ("git diff --quiet -- src/a && git commit -m x -- src", "[commit-opener]"),
        ("git diff --quiet -- a.md && git commit -m x -- a.md b.md", "[commit-opener]"),
        # no opener: the staged side, a revision, no --quiet/--exit-code, no
        # path after `--`, plumbing
        ("git diff --cached --quiet -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff --staged --quiet -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff --quiet HEAD -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff --quiet --merge-base main -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff --stat -- a.md && " + COMMIT, "[commit-opener]"),
        ("git diff --quiet && " + COMMIT, "[commit-opener]"),
        ("git diff --quiet -- && " + COMMIT, "[commit-opener]"),
        ("git diff --quiet a.md && " + COMMIT, "[commit-opener]"),
        ("git diff-files --quiet -- a.md && " + COMMIT, "[commit-opener]"),
        # only `&&` between: `;`, `||`, `|`, a line break, a group
        ("git diff --quiet -- a.md; " + COMMIT, "[commit-opener]"),
        ("git diff --quiet -- a.md || " + COMMIT, "[commit-opener]"),
        ("git diff --quiet -- a.md | " + COMMIT, "[commit-opener]"),
        ("git diff --quiet -- a.md\n" + COMMIT, "[commit-opener]"),
        ("git diff --quiet -- a.md && true; " + COMMIT, "[commit-opener]"),
        ("{ git diff --quiet -- a.md; } && " + COMMIT, "[commit-opener]"),
        # an opener after the commit opens nothing
        (COMMIT + " && git diff --quiet -- a.md", "[commit-opener]"),
        # every pathspec commit is judged: the second one has none of its own
        (opener_led(COMMIT) + " && git commit -m y -- b.md", "[commit-opener]"),
        (f"git -C /w {COMMIT[4:]}", "[commit-opener]"),
        # a blank line after `&&` is more than one line break: it denies
        (f"{OPENER} a.md &&\n\n{COMMIT}", "[commit-opener]"),
        # an add naming the opener's path after `--` counts
        (f"git add a.md -- b.md && {OPENER} a.md && {COMMIT}", "[commit-opener]"),
    ]
    allow = [
        # the opener-led form: one line, several paths, a redirection after
        (opener_led(COMMIT), None),
        (opener_led("git commit -m x -- a.md b/c.md"), None),
        (opener_led(COMMIT + " 2>&1") + " | tail -3", None),
        # a line break straight after `&&` is no operator of its own
        (
            f"{OPENER} a.md &&\n"
            '  test -z "$(git ls-files --others --exclude-standard -- a.md)" &&\n'
            "  git add a.md &&\n"
            "  git diff --staged --name-only &&\n"
            f"  {COMMIT}",
            None,
        ),
        # the translation rule: `git -C '<wt>'` on each
        (
            "git -C '/w' --no-optional-locks diff --quiet --no-ext-diff -- a.md && "
            "test -z \"$(git -C '/w' ls-files --others --exclude-standard -- a.md)\" && "
            "git -C '/w' add a.md && git -C '/w' diff --staged --name-only && "
            "git -C '/w' commit -m x -- a.md",
            None,
        ),
        # a heredoc message: the commit's paths end at `<<`
        (
            f"{OPENER} a.md && git add a.md && "
            "git commit -F - -- a.md <<'EOF'\nsubject\n\nbody\nEOF",
            None,
        ),
        # only the opener's first half is checked; --exit-code opens too; git
        # global options before `diff`
        ("git diff --quiet -- a.md && " + COMMIT, None),
        ("git diff --exit-code -- a.md && " + COMMIT, None),
        ("git --no-optional-locks -c core.quotepath=off diff --quiet -- a.md && " + COMMIT, None),
        # `&&` need not join the opener and the commit directly
        (f"{OPENER} a.md && true && {COMMIT}", None),
        # cover: a folder at a `/` boundary, a trailing `/` dropped, `./`
        # dropped from both, `.`
        (f"{OPENER} src && git add src/a.ts && git commit -m x -- src/a.ts", None),
        (f"{OPENER} src/ && git commit -m x -- src/a.ts", None),
        (f"{OPENER} ./src && git commit -m x -- ./src/a.ts src/b.ts", None),
        (f"{OPENER} . && git add a.md && git commit -m x -- a.md b/c.md", None),
        # a path `git rm` removed is named to the opener and the commit
        (f"git rm -q a.md && {OPENER} a.md b.md && git add b.md && git commit -m x -- a.md b.md", None),
        (f"{OPENER} a.md && git rm -q a.md && {COMMIT}", None),
        # an add before the opener of a path it does not cover
        (f"git add other.md && {OPENER} a.md && {COMMIT}", None),
        (f"git add srcx && {OPENER} src/a.ts && git commit -m x -- src/a.ts", None),
        # prose is no add; the opener's paths end at its redirection
        (f"echo git add a.md && {OPENER} a.md && {COMMIT}", None),
        ("git diff --quiet -- a.md 2>/dev/null && " + COMMIT, None),
        # KNOWN LIMITATION, pinned: the directory each side runs in is not read
        (f"git -C /a diff --quiet -- a.md && git -C /b {COMMIT[4:]}", None),
        # a commit with no `--`, or nothing after it, is commit-pathspec's
        ("git commit -m x", "[commit-pathspec]"),
        ("git commit -m x --", "[commit-pathspec]"),
        # a whole-command lex failure: silent
        ("git commit -F - -- a.md <<'EOF'\nsubject: it's done\nEOF", None),
        (COMMIT + " && echo 'unterminated", None),
        # prose is not a commit
        ("echo " + COMMIT, None),
        (f'grep -n "{COMMIT}" DEV.md', None),
    ]
    for command in ALLOW_PATHSPEC_COMMITS_NEED_OPENER:
        deny.append((command, "[commit-opener]"))
        allow.append((opener_led(command), None))
    return deny, allow


def check_commit_opener():
    """Every commit-opener case, the corrected form every reason prints, and
    the rule's reasons last."""
    found = []
    deny, allow = commit_opener_cases()
    for command, expected in deny:
        substrings = (expected,) if isinstance(expected, str) else expected
        code, decision, reason = run(payload_for(command))
        if code != 0:
            found.append(f"commit-opener exit!=0 ({code}): {command!r}")
        if decision != "deny":
            found.append(f"commit-opener expected deny, got {decision!r}: {command!r}")
            continue
        for substring in substrings:
            if substring not in reason:
                found.append(f"commit-opener reason missing {substring!r}: {command!r} -> {reason!r}")
    for command, other in allow:
        code, decision, reason = run(payload_for(command))
        if code != 0:
            found.append(f"commit-opener exit!=0 ({code}): {command!r}")
        if "[commit-opener]" in reason:
            found.append(f"commit-opener wrong: {command!r} -> {reason!r}")
        if other is None and decision is not None:
            found.append(f"commit-opener expected silence, got {reason!r}: {command!r}")
        if other is not None and other not in reason:
            found.append(f"commit-opener: {other!r} missing: {command!r} -> {reason!r}")
    # the corrected form every CORRECTED_FORM reason prints opens with the opener
    for command in ("git commit -m x", "git commit -a -m x -- a.md", "git add -A",
                    "HUSKY=0 " + COMMIT, "git commit -m 'unterminated",
                    "git commit -i -m x -- a.md", "git commit -- a.md",
                    "git commit -m x -- ."):
        reason = run(payload_for(command))[2]
        if OPENER not in reason:
            found.append(f"corrected form lacks the opener: {command!r} -> {reason!r}")
    # its reasons come last: after a per-segment rule's, and after main-commit's
    reason = run(payload_for("git stash && " + COMMIT))[2]
    if not 0 <= reason.find("[git-stash]") < reason.find("[commit-opener]"):
        found.append(f"commit-opener reason not after git-stash's: {reason!r}")
    root = tempfile.mkdtemp(prefix="guard-opener-")
    try:
        p = main_commit_fixture(root)
        _, _, reason = run_copy(p["hook"], COMMIT, p["shared"])
    finally:
        shutil.rmtree(root, ignore_errors=True)
    if not 0 <= reason.find("[main-commit]") < reason.find("[commit-opener]"):
        found.append(f"commit-opener reason not after main-commit's: {reason!r}")
    return found


def check_commit_opener_pending():
    """While the rows are pending the rule must not exist: a hook that
    already denies means the flag was left set."""
    if "[commit-opener]" in run(payload_for(COMMIT))[2]:
        return ["the commit-opener rule denies: set COMMIT_OPENER_PENDING = False"]
    return []


# src-shell-write runs a copy of the hook inside a throwaway shared tree: the
# rule reads relative paths only at the hook's top level — the folder holding
# the `.claude/` that holds the hook file — or an agent worktree in it, so each
# case runs the copy at `<root>/top/.claude/hooks/`, never the real repository.
# No git is needed: the top level and `.worktrees/<name>` are folders. HOME is
# `<root>`, so `~/top` is the top level.

# the write shapes, `{t}` the target
SRC_WRITES = [
    "sed -i '' s/a/b/ {t}",
    "sed -Ei 's/a/b/' {t}",
    "sed -i.bak s/a/b/ {t}",
    "sed -i -e s/a/b/ {t}",
    "sed -ni p {t}",
    "sed --in-place s/a/b/ {t}",
    "sed --in-place=.bak s/a/b/ {t}",
    "sed -I '' s/a/b/ {t}",
    "perl -pi -e 's/a/b/' {t}",
    "perl -i.bak -pe 's/a/b/' {t}",
    "perl -i -pe 's/a/b/' {t}",
    # `l` and `0` take only digits: the `i` after them is in-place
    "perl -li -pe 's/a/b/' {t}",
    "perl -0i -pe 's/a/b/' {t}",
    "perl -0777i -pe 's/a/b/' {t}",
    # `d` takes a value only where a `:` follows, directly or after `t`
    "perl -di -pe 's/a/b/' {t}",
    "perl -dti -pe 's/a/b/' {t}",
    "tee {t}",
    "echo x | tee -a {t}",
    "echo x > {t}",
    "echo x >{t}",
    "echo x >> {t}",
    "echo x >| {t}",
    "echo x &> {t}",
    "echo x &>> {t}",
    "echo x 2> {t}",
    "true && echo x > {t}",
]
# code that holds `src/` and a write call, read where relative paths are
CODE_WRITES = [
    "python3 -c \"open('{t}','w').write('')\"",
    "python -c \"open('{t}', 'a').write('')\"",
    "python3 -c \"open('{t}', mode='wb')\"",
    "python3 -c \"open('{t}', 'x+')\"",
    "python3 -c \"open('{t}','r+')\"",
    "python3 -c \"open('{t}','wt')\"",
    "python3 -c \"import pathlib; pathlib.Path('{t}').write_text('')\"",
    "python3 -c \"import pathlib; pathlib.Path('{t}').write_bytes(b'')\"",
    "node -e \"require('fs').writeFileSync('{t}','')\"",
    "node -e \"require('fs').appendFileSync('{t}','')\"",
    "node -e \"require('fs').writeFile('{t}','',()=>0)\"",
    "node -e \"require('fs').appendFile('{t}','',()=>0)\"",
]


def src_shell_write_fixture(root):
    """top: the shared tree, a copy of the hook inside; wt: its agent worktree
    `.worktrees/x`; other: a folder elsewhere, a `src/` of its own."""
    p = {"top": os.path.join(root, "top"), "other": os.path.join(root, "other")}
    p["wt"] = os.path.join(p["top"], ".worktrees", "x")
    for folder in (os.path.join(p["top"], "src"), os.path.join(p["wt"], "src"),
                   os.path.join(p["wt"], "sub"), os.path.join(p["other"], "src")):
        os.makedirs(folder)
    p["hook"] = _hook_into(p["top"])
    return p


def src_shell_write_cases(root):
    """(command, payload cwd, expect src-shell-write?) — `...` for no cwd."""
    top, other = os.path.join(root, "top"), os.path.join(root, "other")
    wt = os.path.join(top, ".worktrees", "x")
    real_top = os.path.realpath(top)
    rel = "src/x.ts"
    rows = []
    # relative targets, at the top level and at an agent worktree
    for cwd in (top, wt):
        for shape in SRC_WRITES + CODE_WRITES:
            rows.append((shape.format(t=rel), cwd, True))
    # the top level by its real path; `./` dropped
    for cwd, target in ((real_top, rel), (top, "./src/x.ts"), (wt, "./src/a/b.ts")):
        rows.append((f"echo x > {target}", cwd, True))
        rows.append((f"sed -i '' s/a/b/ {target}", cwd, True))
    # absolute targets, from anywhere and from no cwd
    for target in (f"{top}/src/x.ts", f"{wt}/src/x.ts", f"{real_top}/src/x.ts",
                   f"{real_top}/.worktrees/x/src/a/b.ts"):
        for shape in SRC_WRITES:
            rows.append((shape.format(t=f"'{target}'"), other, True))
        rows.append((f"echo x > '{target}'", ..., True))
    # `~` and `$HOME` expand from the hook's own HOME
    rows += [
        ("echo x > ~/top/src/x.ts", other, True),
        ("sed -i '' s/a/b/ ~/top/.worktrees/x/src/x.ts", other, True),
        ("tee $HOME/top/src/x.ts", other, True),
        ("echo x >> $HOME/top/.worktrees/x/src/x.ts", other, True),
        # any other `$` or a backtick passes, `${HOME}` included
        ("echo x > ${HOME}/top/src/x.ts", other, False),
        ("echo x > $DIR/src/x.ts", top, False),
        ("echo x > `pwd`/src/x.ts", top, False),
    ]
    # the translation rule's subshell, and a `cd` before by `&&` alone
    rows += [
        (f"( cd '{wt}' || exit 1 ; sed -i '' s/a/b/ {rel} )", top, True),
        (f"( cd '{wt}' || exit 1 ; sed -i '' s/a/b/ {rel} )", other, True),
        (f"(cd '{wt}' || exit 1; echo x > {rel})", other, True),
        (f"cd '{wt}' && echo x > {rel}", top, True),
        (f"cd '{wt}' && echo x > {rel}", other, True),
        (f"cd '{top}' && true && echo x > {rel}", other, True),
        # the `cd` moves out of the top level: relative targets pass
        (f"cd '{other}' && echo x > {rel}", top, False),
        (f"( cd '{other}' || exit 1 ; echo x > {rel} )", top, False),
        # a relative `cd` joins the directory before it; `~` expands
        ("cd .worktrees/x && echo x > src/x.ts", top, True),
        ("cd ../.worktrees/x && echo x > src/x.ts", os.path.join(top, "src"), True),
        ("cd .. && echo x > src/x.ts", os.path.join(top, "src"), True),
        ("cd ~/top/.worktrees/x && echo x > src/x.ts", other, True),
        ("cd ~/top && sed -i '' s/a/b/ src/x.ts", other, True),
        ("cd $HOME/top && echo x > src/x.ts", other, True),
        ("cd ${HOME}/top && echo x > src/x.ts", other, False),
        ("cd .worktrees && cd x && echo x > src/x.ts", top, True),
        # `cd '<dir>' || exit 1 ;` with no parentheses moves it too
        (f"cd '{wt}' || exit 1; echo x > {rel}", other, True),
        # ...for every later segment, until another `cd` moves it
        (f"cd '{wt}' || exit 1; true && echo x > {rel}", other, True),
        (f"cd '{wt}' || exit 1; cd '{other}' && echo x > {rel}", top, False),
        # a subshell's `cd` does not outlive it
        (f"( cd '{other}' || exit 1 ; true ) && echo x > {rel}", top, True),
        (f"( cd '{wt}' || exit 1 ; true ) && echo x > {rel}", other, False),
        # a `cd` in any other shape leaves the directory unknown: absolute
        # targets only
        (f"cd '{wt}'; echo x > {rel}", other, False),
        (f"cd '{wt}' || echo x > {rel}", other, False),
        # a bare `cd '<dir>' || exit 1 ;` is sure to have run only where
        # nothing before it can skip it
        (f"true || cd '{top}' || exit 1; echo x > {rel}", other, False),
        (f"true | cd '{top}' || exit 1; echo x > {rel}", other, False),
        (f"cd '{other}'; echo x > {rel}", top, False),
        (f'cd "$X" && echo x > {rel}', top, False),
        # a worktree's src/ named from the top level only: `.worktrees`, a
        # name, `src`
        ("echo x > .worktrees/x/src/x.ts", top, True),
        ("sed -i '' s/a/b/ ./.worktrees/x/src/x.ts", top, True),
        ("echo x > .worktrees/x/other/y", top, False),
        ("echo x > .worktrees/x/src/x.ts", wt, False),
        # python or node code is read only where relative paths are: from any
        # other directory it is silent, an absolute path in the code included
        (f"python3 -c \"open('{top}/src/x.ts','w')\"", other, False),
        (f"node -e \"require('fs').writeFileSync('{top}/src/x.ts','')\"", other, False),
    ]
    # relative targets from a cwd that is neither top level: inside src/,
    # elsewhere, under `.worktrees/` but no worktree, inside a worktree, none,
    # or not an absolute path (the hook process runs at the top level)
    for cwd in (os.path.join(top, "src"), other, os.path.join(top, ".worktrees"),
                os.path.join(wt, "sub"), ..., ".", "src", None):
        rows.append((f"echo x > {rel}", cwd, False))
        rows.append((f"sed -i '' s/a/b/ {rel}", cwd, False))
        rows.append((CODE_WRITES[0].format(t=rel), cwd, False))
    # reads, other targets and what is not covered, at the top level
    for command in (
        f"sed -n p {rel}",
        f"sed 's/a/b/' {rel}",
        f"sed -e 's/i/I/' {rel}",
        f"sed -ei {rel}",
        f"sed -fi {rel}",
        f"perl -Ilib -ne 'print' {rel}",
        f"perl -Mstrict -ne 'print' {rel}",
        f"perl -ne 'print' {rel}",
        f"perl -e 'print 1' {rel}",
        # perl's value-taking letters before the `i`: it is their value
        f"perl -Ci -ne 'print' {rel}",
        f"perl -xi {rel}",
        f"perl -Fi -ane 'print' {rel}",
        f"perl -Ei {rel}",
        f"perl -mi -e 1 {rel}",
        f"perl -Di -e 1 {rel}",
        f"perl -d:Fooi {rel}",
        # sed's `l` takes a value: the `i` after it is that value
        f"sed -li {rel}",
        f"cat {rel} > /tmp/y",
        f"grep -n x {rel} > /tmp/y",
        f"tee /tmp/y < {rel}",
        "echo x 2>/dev/null",
        "echo x > /dev/null",
        "echo x 2>&1",
        "sed -i '' s/a/b/ /tmp/x.ts",
        "echo x > srcx/a.ts",
        "echo x > lib/src/a.ts",
        "echo x > ../top/src/x.ts",
        f"echo x > '{other}/src/x.ts'",
        f"cp a {rel}",
        f"mv a {rel}",
        f"python3 -c \"print(open('{rel}').read())\"",
        f"python3 -c \"open('{rel}', 'r')\"",
        f"python3 -c \"open('{rel}')\"",
        f"python3 -c \"open('{rel}', 'rb')\"",
        "python3 -c \"open('/tmp/y','w')\"",
        f"node -e \"require('fs').readFileSync('{rel}')\"",
        # a whole-command lex failure: silent, a heredoc body with an
        # apostrophe included
        f"echo x > {rel} && echo 'unterminated",
        f"cat > {rel} <<'EOF'\nit's\nEOF",
    ):
        rows.append((command, top, False))
    rows.append(("echo x > ../src/x.ts", os.path.join(top, "src"), False))
    # KNOWN FALSE DENIES, pinned: a heredoc body line holding `>` before a
    # `src/` path; a quoted `">"`, which the lexer gives back as the operator;
    # code that reads `src/` and writes elsewhere
    rows += [
        (f"git commit -F - -- a.md <<'EOF'\nsubject\n\na > {rel}\nEOF", top, True),
        (f'grep ">" {rel}', top, True),
        (f"python3 -c \"open('{rel}').read(); open('/tmp/y', 'w')\"", top, True),
    ]
    return rows


def check_src_shell_write():
    """Every src-shell-write case, and its reasons' place in the decision."""
    found = []
    root = tempfile.mkdtemp(prefix="guard-src-")
    try:
        p = src_shell_write_fixture(root)
        env = {**os.environ, "HOME": root}
        cases = src_shell_write_cases(root)
        print(f"src-shell-write cases: {len(cases)}")
        for command, cwd, denied in cases:
            code, decision, reason = run_copy(
                p["hook"], command, cwd, env=env, process_cwd=p["top"])
            if code != 0:
                found.append(f"src-shell-write exit!=0 ({code}): {command!r} @ {cwd!r}")
            if ("[src-shell-write]" in reason) != denied:
                found.append(
                    f"src-shell-write {'missing' if denied else 'wrong'}: "
                    f"{command!r} @ {cwd!r} -> {reason!r}")
            if denied and decision != "deny":
                found.append(f"src-shell-write decision {decision!r}: {command!r}")
        # after every per-segment rule's reasons, before commit-opener's
        _, _, reason = run_copy(p["hook"], "echo x > src/x.ts && git stash",
                                p["top"], env=env)
        if not 0 <= reason.find("[git-stash]") < reason.find("[src-shell-write]"):
            found.append(f"src-shell-write reason not after git-stash's: {reason!r}")
        if not COMMIT_OPENER_PENDING:
            _, _, reason = run_copy(p["hook"], f"echo x > src/x.ts && {COMMIT}",
                                    p["top"], env=env)
            if not 0 <= reason.find("[src-shell-write]") < reason.find("[commit-opener]"):
                found.append(f"src-shell-write reason not before commit-opener's: {reason!r}")
    finally:
        shutil.rmtree(root, ignore_errors=True)
    return found


def check_src_shell_write_pending():
    """While the rows are pending the rule must not exist: a hook that
    already denies means the flag was left set."""
    root = tempfile.mkdtemp(prefix="guard-src-")
    try:
        p = src_shell_write_fixture(root)
        _, _, reason = run_copy(p["hook"], "echo x > src/x.ts", p["top"])
    finally:
        shutil.rmtree(root, ignore_errors=True)
    if "[src-shell-write]" in reason:
        return ["the src-shell-write rule denies: set SRC_SHELL_WRITE_PENDING = False"]
    return []


DENY += DENY_INVISIBLE
ALLOW += ALLOW_INVISIBLE

# --- protocol: fail-open on malformed or degenerate payloads ----------------

MALFORMED = [
    "",  # empty stdin
    "not json at all",
    json.dumps({"tool_name": "Bash"}),  # no tool_input
    json.dumps({"tool_name": "Bash", "tool_input": {}}),  # no command
    json.dumps({"tool_name": "Read", "tool_input": {"file_path": "/x"}}),
    # command-level Zero: present but degenerate
    json.dumps({"tool_name": "Bash", "tool_input": {"command": ""}}),
    json.dumps({"tool_name": "Bash", "tool_input": {"command": "   "}}),
    json.dumps({"tool_name": "Bash", "tool_input": {"command": None}}),
    json.dumps({"tool_name": "Bash", "tool_input": {"command": 123}}),
]


def run(payload_text):
    proc = subprocess.run(
        [sys.executable, HOOK],
        input=payload_text,
        capture_output=True,
        text=True,
        check=False,
    )
    decision = None
    reason = ""
    if proc.stdout.strip():
        out = json.loads(proc.stdout)["hookSpecificOutput"]
        decision = out.get("permissionDecision")
        reason = out.get("permissionDecisionReason", "")
    return proc.returncode, decision, reason


def payload_for(command):
    return json.dumps({"tool_name": "Bash", "tool_input": {"command": command}})


failures = []

# static row-consistency check: subcommand scoping is only meaningful for git
# rows (the judge's scoping branch is git-specific by design); a runtime
# assert would violate fail-open, so the constraint lives here
sys.path.insert(0, str(pathlib.Path(HOOK).parent))
import importlib.util as _ilu

_spec = _ilu.spec_from_file_location("governance_guard", HOOK)
_gg = _ilu.module_from_spec(_spec)
_spec.loader.exec_module(_gg)
for _row in _gg.FLAG_ROWS:
    if _row["subcommands"] is not None and _row["invocations"] != {"git"}:
        failures.append(
            f"row {_row['name']!r}: subcommands set on non-git invocations "
            f"{_row['invocations']!r} — silently a no-op in the judge"
        )

for command, expected in DENY:
    substrings = (expected,) if isinstance(expected, str) else expected
    code, decision, reason = run(payload_for(command))
    if code != 0:
        failures.append(f"DENY exit!=0 ({code}): {command!r}")
    if decision != "deny":
        failures.append(f"expected deny, got {decision!r}: {command!r}")
    else:
        for substring in substrings:
            if substring.lower() not in reason.lower():
                failures.append(
                    f"reason missing {substring!r}: {command!r} -> {reason!r}"
                )

for command in ALLOW:
    code, decision, _ = run(payload_for(command))
    if code != 0:
        failures.append(f"ALLOW exit!=0 ({code}): {command!r}")
    if decision is not None:
        failures.append(f"expected silence, got {decision!r}: {command!r}")

failures.extend(check_exact_invisible())
failures.extend(check_guard_without_module())
failures.extend(check_main_commit())
if COMMIT_OPENER_PENDING:
    print("commit-opener cases: pending (README roster item 13, before the rule)")
    failures.extend(check_commit_opener_pending())
else:
    failures.extend(check_commit_opener())
if SRC_SHELL_WRITE_PENDING:
    print("src-shell-write cases: pending (README roster item 12, before the rule)")
    failures.extend(check_src_shell_write_pending())
else:
    failures.extend(check_src_shell_write())

for payload_text in MALFORMED:
    code, decision, _ = run(payload_text)
    if code != 0:
        failures.append(f"MALFORMED exit!=0 ({code}): {payload_text!r}")
    if decision is not None:
        failures.append(f"expected silence on malformed payload: {payload_text!r}")

print(
    f"deny cases: {len(DENY)}  allow cases: {len(ALLOW)}  "
    f"malformed cases: {len(MALFORMED)}"
)
if failures:
    print(f"FAILURES ({len(failures)}):")
    for failure in failures:
        print(f"  - {failure}")
    sys.exit(1)
print("ALL PASS")
