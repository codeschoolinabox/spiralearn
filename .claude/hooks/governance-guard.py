#!/usr/bin/env python3
"""governance-guard — PreToolUse Bash tool hook.

Denies the command shapes this repo's governance forbids but agents
demonstrably still type. Protocol, ubiquitous language, rule roster, and
threat model: README.md beside this file. Architecture: DOCS.md — nine phases
(Ingest, Scan, Normalize, Lex, Segment, Judge, Locate, Probe, Decide),
declarative rules, every matching rule contributes its reason to one decision.

Fail-open: any internal error ends in silence (exit 0, no output) — the
human's workflow outranks guard coverage. A deny exists only as the
hookSpecificOutput JSON on stdout; the exit code is always 0. Beyond the
payload, the hook reads `HOME` and its own path, the repository's common
directory and HEAD through git (main-commit), and real paths
(`os.path.realpath`: Ingest's places and src-shell-write) — each in its own
fail-open boundary.
"""

import json
import os
import re
import shlex
import subprocess
import sys

SEGMENT_OPERATORS = {"&&", "||", ";", "|", "&", "(", ")", "{", "}"}
RUNNER_WORDS = {"sudo", "env", "npx", "nice", "nohup", "yarn", "pnpm", "pnpx", "bunx"}
EXEC_RUNNERS = {"npm", "pnpm", "yarn"}  # <runner> exec/dlx TOOL ...
RUNNER_VALUE_FLAGS = {"-u", "-n", "-g"}  # sudo -u USER, nice -n N, sudo -g GRP
SHELL_KEYWORDS = {
    "if", "then", "elif", "else", "fi",
    "for", "while", "until", "do", "done",
    "case", "esac", "in", "select", "function", "time", "!",
}
GIT_VALUE_OPTIONS = {
    "-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env",
}
# git-commit short options that take a (possibly glued) value; scanning a
# cluster stops at the first of these — the rest is a value, not more flags
# (git semantics: -am == -a -m; -ma == -m "a"; -uall == -u "all", not -a)
COMMIT_VALUE_SHORTS = {"m", "F", "C", "c", "t", "u", "S"}
# of those, the ones whose value is REQUIRED — typed detached (`-m x`), the
# value is the next token; -u and -S take only a glued optional value
COMMIT_REQUIRED_VALUE_SHORTS = {"m", "F", "C", "c", "t"}
COMMIT_VALUE_LONGS = {"--message", "--file"}  # detached-value long forms
# whole-tree pathspecs, shared by the commit-pathspec and index-sweep rules;
# membership is exact, so `.gitignore` and `./scripts/x.mjs` are named files
SWEEP_PATHSPECS = {".", "./", ":/", ":/*", "*", ":(top)"}
# long options as typed -> the shortest abbreviation git accepts for each
# (git takes any unambiguous prefix; `--no-ver` is ambiguous with
# `--no-verbose` and git itself rejects it, as it does `--i` and `--in`,
# ambiguous with `--interactive`)
ABBREVIATED_LONGS = {
    "--all": "--a",
    "--update": "--u",
    "--no-verify": "--no-veri",
    "--include": "--inc",
}
ADD_SWEEP_SHORTS = {"A", "u"}  # git add has no value-taking short option
BYPASS_VARIABLES = {"SKIP_GOVERNANCE_HOOKS", "HUSKY"}
EXPORT_WORDS = {"export", "declare", "typeset"}
HOOKS_PATH_KEY = "core.hookspath"  # git config keys are case-insensitive
CONFIG_WRITE_FLAGS = {"--unset", "--unset-all", "--add", "--replace-all"}
CONFIG_WRITE_VERBS = {"set", "unset"}
CONFIG_READ_FLAGS = {"--get", "--get-all", "--get-regexp", "get", "--list", "-l"}

CORRECTED_FORM = (
    "Correct form, in ONE invocation: git --no-optional-locks diff --quiet "
    "--no-ext-diff -- <paths> && test -z \"$(git ls-files --others "
    "--exclude-standard -- <paths>)\" && git add <paths> && git diff "
    "--staged --name-only && git commit -m \"...\" -- <paths>. A pathspec "
    "commit takes WORKING-TREE content of those paths, not staged content — "
    "in this shared worktree run `git status --short -- <paths>` first and "
    "confirm every listed change is yours."
)


def normalize(command):
    """Join backslash-newline continuations, then turn every UNQUOTED newline
    into a ` ; ` separator so the lexer sees one line. The spaces keep it its
    own token: the lexer joins adjacent punctuation, so a bare `;` beside
    another operator character — a line ending in `&&`, `|`, `;` or `)`, a
    blank line, or a next line opening with `(` — would lex as one unknown
    token (`&&;`, `;;`, `;(`), and the line would join its neighbour's
    segment. A quote-state scan keeps
    newlines inside quoted strings intact — the quoted multi-line message
    stays one token. Textual, quoted content included for the continuation
    join — accepted lossiness (DOCS.md)."""
    joined = command.replace("\\\n", "")  # bash concatenates with NO separator
    out = []
    state = None  # None | "'" | '"'
    i = 0
    while i < len(joined):
        char = joined[i]
        if state is None:
            if char == "\\" and i + 1 < len(joined):
                out.append(char)
                out.append(joined[i + 1])
                i += 2
                continue
            if char in ("'", '"'):
                state = char
            elif char == "\n":
                char = " ; "
        elif state == '"':
            if char == "\\" and i + 1 < len(joined):
                out.append(char)
                out.append(joined[i + 1])
                i += 2
                continue
            if char == '"':
                state = None
        elif state == "'":
            if char == "'":
                state = None
        out.append(char)
        i += 1
    return "".join(out)


def new_lexer(command):
    """The one shlex configuration every lex here uses."""
    lexer = shlex.shlex(command, posix=True, punctuation_chars=True)
    lexer.whitespace_split = True
    lexer.commenters = ""  # bash treats mid-word '#' as literal; so do we
    return lexer


def lex_segments(command):
    """One whole-command lex; segments are runs of tokens between operator
    tokens (unquoted newlines were normalized to `;` upstream). Raises
    ValueError on unlexable input — the caller falls back to raw pieces."""
    lexer = new_lexer(command)
    segments = []
    current = []
    while True:
        token = lexer.get_token()
        if token is None:
            break
        if token in SEGMENT_OPERATORS:
            if current:
                segments.append(current)
                current = []
            continue
        current.append(token)
    if current:
        segments.append(current)
    return segments


def raw_pieces(command):
    """Lex-failure fallback: raw-string split on the operator set. Pieces are
    unparseable and may be judged only by the coarse fallback."""
    return [
        piece.strip()
        for piece in re.split(r"&&|\|\||;|\||\n|&|\(|\)", command)
        if piece.strip()
    ]


def strip_runners(tokens):
    """Skip leading shell keywords (if/for/time/{/!/...), VAR=value
    assignments, runner words (npx, npm exec, env, sudo, ...), AND the
    runners' own flags (env -i, sudo -u USER, nice -n N); the next token
    carries the invocation."""
    i = 0
    saw_runner = False
    while i < len(tokens):
        token = tokens[i]
        if token in SHELL_KEYWORDS:
            i += 1
            continue
        if (
            token in EXEC_RUNNERS
            and i + 1 < len(tokens)
            and tokens[i + 1] in ("exec", "dlx")
        ):
            saw_runner = True
            i += 2
            continue
        if token in RUNNER_WORDS:
            saw_runner = True
            i += 1
            continue
        if "=" in token and not token.startswith("-"):
            name = token.split("=", 1)[0]
            if name.isidentifier():
                i += 1
                continue
        if saw_runner and token.startswith("-"):
            i += 2 if token in RUNNER_VALUE_FLAGS else 1
            continue
        break
    return tokens[i:]


def invocation_of(tokens):
    """The tool a segment invokes, matched by basename (README glossary)."""
    stripped = strip_runners(tokens)
    if not stripped:
        return "", []
    basename = stripped[0].rsplit("/", 1)[-1]
    # npx-style package specs pin versions (eslint@9, eslint@^9.0.0) — strip
    # the trailing @spec so basename equality still matches; a LEADING @ is a
    # scope (@scope/pkg) and is not a version separator
    if "@" in basename[1:]:
        basename = basename[0] + basename[1:].split("@", 1)[0]
    return basename, stripped[1:]


def git_subcommand(args):
    """Strip git's pre-subcommand global options; return (subcommand, rest)."""
    i = 0
    while i < len(args):
        arg = args[i]
        if arg == "--":  # end-of-options: the subcommand follows
            i += 1
            continue
        if arg in GIT_VALUE_OPTIONS:
            i += 2
            continue
        if any(arg.startswith(opt + "=") for opt in GIT_VALUE_OPTIONS):
            i += 1
            continue
        if arg.startswith("-"):
            i += 1
            continue
        return arg, args[i + 1 :]
    return "", []


def abbreviates(arg, full):
    """True when `arg` is `full` or an abbreviation git accepts for it."""
    return full.startswith(arg) and arg.startswith(ABBREVIATED_LONGS[full])


def short_clusters(flags):
    """The short-option clusters among `flags` (`-am`, not `--all` or `-`)."""
    return [
        flag[1:]
        for flag in flags
        if flag.startswith("-") and not flag.startswith("--") and len(flag) > 1
    ]


def commit_short_flags(flags):
    """git-commit short flags present in the clusters: each cluster's chars
    up to AND including its first value-taking short — everything after it
    is that flag's glued value, not more flags (-nm == -n -m; -mn == -m "n").
    A required value typed detached is the NEXT token, never a cluster:
    `-m "- note"` is a message, not -n."""
    found = set()
    value_next = False
    for flag in flags:
        if value_next:
            value_next = False
            continue
        if flag in COMMIT_VALUE_LONGS:
            value_next = True
            continue
        if not short_clusters([flag]):
            continue
        for position, char in enumerate(flag[1:]):
            found.add(char)
            if char in COMMIT_VALUE_SHORTS:
                last = position == len(flag) - 2
                value_next = last and char in COMMIT_REQUIRED_VALUE_SHORTS
                break
    return found


def git_invocation(tokens):
    """(subcommand, rest, global options) of a git segment, or None."""
    basename, args = invocation_of(tokens)
    if basename != "git":
        return None
    subcommand, rest = git_subcommand(args)
    global_options = args[: len(args) - len(rest) - 1] if subcommand else args
    return subcommand, rest, global_options


def judge_commit_pathspec(tokens):
    """The commit-pathspec rule (README roster item 1). Returns reasons.

    Read among the flags before `--`: no message flag, `-a`/`--all` (an `a`
    in commit_short_flags), `--amend`, and `-i`/`--include` — an `i` in
    commit_short_flags, or a flag that `abbreviates` `--include` (git takes
    `--inc` and longer; `--i` and `--in` it rejects as ambiguous with
    `--interactive`; `--no-include`, the negation, passes;
    ABBREVIATED_LONGS holds `--include` → `--inc`) — each add a
    reason; so does a missing or empty pathspec, or one holding a
    SWEEP_PATHSPECS member. The `-i` reason names `-i/--include`, says the
    commit takes everything already staged, a peer's files with it, and that
    a conflicted merge concludes as AGENTS.md § Git Policy gives, never by
    `-i`, then the corrected form."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "commit":
        return []
    rest = invocation[1]

    if "--" in rest:
        split_at = rest.index("--")
        flags, pathspec = rest[:split_at], rest[split_at + 1 :]
    else:
        flags, pathspec = rest, None

    shorts = commit_short_flags(flags)
    has_amend = "--amend" in flags
    has_all = "--all" in flags or "a" in shorts
    has_include = "i" in shorts or any(
        abbreviates(flag, "--include") for flag in flags
    )
    has_message = "m" in shorts or "F" in shorts or any(
        flag in ("--message", "--file")
        or flag.startswith("--message=")
        or flag.startswith("--file=")
        for flag in flags
    )

    reasons = []
    if has_amend:
        reasons.append(
            "[commit-pathspec] --amend rewrites history and is on the "
            "Forbidden list (AGENTS git policy) — the human runs it, never "
            "the agent. Commit a NEW commit instead."
        )
    if has_all:
        reasons.append(
            "[commit-pathspec] -a/--all sweeps every tracked change in a "
            "worktree shared by concurrent sessions — a peer's staged work "
            "rides your commit. " + CORRECTED_FORM
        )
    if has_include:
        reasons.append(
            "[commit-pathspec] -i/--include commits everything already "
            "staged as well as the named paths — a peer's staged files ride "
            "your commit. A conflicted merge concludes as AGENTS.md § Git "
            "Policy gives, never by `-i`. " + CORRECTED_FORM
        )
    if not has_message:
        reasons.append(
            "[commit-pathspec] no -m/--message/-F: this commit would hang "
            "waiting on $EDITOR. " + CORRECTED_FORM
        )
    if pathspec is None or not pathspec:
        reasons.append(
            "[commit-pathspec] no explicit pathspec after `--`: in this "
            "shared worktree an unscoped commit takes whatever is staged, "
            "including a peer's files. " + CORRECTED_FORM
        )
    elif any(path in SWEEP_PATHSPECS for path in pathspec):
        reasons.append(
            "[commit-pathspec] the pathspec sweeps the whole tree — name the "
            "files. " + CORRECTED_FORM
        )
    return reasons


# declarative flag rules (DOCS.md: a row is name, invocation basenames,
# forbidden flags, reason; one judge shared by every row). `subcommands`
# scopes a git row to specific subcommands; `prefix` picks the match mode —
# True for a flag FAMILY (--fix, --fix-type, ...), False for exact-or-`=`
# (--output vs the unrelated --output-indicator-* flags). Two rows guard
# git's merge shapes, each exact-or-`=` and scoped to its subcommand:
# `merge-no-commit` — `merge` with `--no-commit` or an abbreviation git
# accepts (`--no-com`, `--no-comm`, `--no-commi`; `--no-c` and `--no-co` it
# rejects as ambiguous), its reason naming the merge gate's
# one `git merge --no-ff` that commits; and a row named `hook-bypass` —
# `merge` with `--no-verify` (git rejects `--no-veri` and `--no-verif` as
# ambiguous with `--no-verify-signatures`, which passes), its reason naming
# pre-merge-commit and the same merge without the flag.
FLAG_ROWS = [
    {
        "name": "eslint-autofix",
        "invocations": {"eslint"},
        "subcommands": None,
        "flags": ("--fix",),
        "prefix": True,
        "reason": (
            "eslint --fix is severity-blind autofix — the largest crater in "
            "this repo's history (0e05c5ac: 150 files reformatted). Use "
            "`npm run lint:fix:study-lenses` (the sanctioned, scoped, "
            "reviewed autofix) or fix by hand."
        ),
    },
    {
        "name": "write-flag-on-read-command",
        "invocations": {"git"},
        "subcommands": {"diff", "log", "show"},
        "flags": ("--output",),
        "prefix": False,
        "reason": (
            "--output writes a file from a read command — an arbitrary-path "
            "write primitive riding the read-only allowlist. Run the read "
            "without --output; use a shell redirection into the scratchpad "
            "if a file is genuinely needed."
        ),
    },
    {
        "name": "write-flag-on-read-command",
        "invocations": {"markdownlint-cli2"},
        "subcommands": None,
        "flags": ("--fix",),
        "prefix": True,
        "reason": (
            "markdownlint-cli2 --fix mutates files from a checkpoint "
            "command — checkpoints are read-only. Full sweep: "
            "`npm run lint:md`; fixes by hand."
        ),
    },
    {
        "name": "merge-no-commit",
        "invocations": {"git"},
        "subcommands": {"merge"},
        "flags": ("--no-commit", "--no-commi", "--no-comm", "--no-com"),
        "prefix": False,
        "reason": (
            "git merge --no-commit stops before the merge commit and leaves "
            "the merge in the index, where a pathspec commit is refused until "
            "the merge is finished or aborted — and finishing it skips the "
            "merge gate's checks. A merge here is one `git merge --no-ff` "
            "that commits (the commit skill § Shared-worktree commit form)."
        ),
    },
    {
        "name": "hook-bypass",
        "invocations": {"git"},
        "subcommands": {"merge"},
        "flags": ("--no-verify",),
        "prefix": False,
        "reason": (
            "git merge --no-verify skips the pre-merge-commit hook, the "
            "checks a merge commits behind. Run the same merge without the "
            "flag, through the hooks (the commit skill § Shared-worktree "
            "commit form)."
        ),
    },
]


def flag_matches(arg, flag, prefix):
    if prefix:
        return arg.startswith(flag)
    return arg == flag or arg.startswith(flag + "=")


def judge_flag_rows(tokens):
    """One judge for every declarative row: invocation basename equality,
    optional subcommand scoping, forbidden flag at ANY token position. The
    rule-name tag derives from the row — one source of truth."""
    basename, args = invocation_of(tokens)
    reasons = []
    for row in FLAG_ROWS:
        if basename not in row["invocations"]:
            continue
        scan = args
        if row["subcommands"] is not None and basename == "git":
            subcommand, rest = git_subcommand(args)
            if subcommand not in row["subcommands"]:
                continue
            scan = rest
        if any(
            flag_matches(arg, flag, row["prefix"])
            for arg in scan
            for flag in row["flags"]
        ):
            reasons.append(f"[{row['name']}] {row['reason']}")
    return reasons


GLOB_METACHARS = set("*?[]{}!#:")  # markdownlint-cli2's documented glob dialect
MDLINT_VALUE_FLAGS = {"--config"}  # flags whose next token is a value


def judge_markdownlint_globs(tokens):
    """The markdownlint-globs rule (bespoke: conditional on flag ABSENCE).
    A bare path argument is silently treated as a GLOB by markdownlint-cli2
    and merges with the config's repo-wide globs — the per-file checkpoint
    form requires --no-globs. Glob-intended args (any metacharacter of the
    tool's dialect) pass; flag values are not path arguments."""
    basename, args = invocation_of(tokens)
    if basename != "markdownlint-cli2":
        return []
    if "--no-globs" in args:
        return []
    plain_paths = []
    i = 0
    while i < len(args):
        arg = args[i]
        if arg in MDLINT_VALUE_FLAGS:
            i += 2
            continue
        if arg.startswith("-"):
            i += 1
            continue
        if not (set(arg) & GLOB_METACHARS):
            plain_paths.append(arg)
        i += 1
    if plain_paths:
        return [
            "[markdownlint-globs] a bare file argument is treated as a GLOB "
            "and merges with the repo-wide config globs — this would lint "
            "hundreds of files, not "
            + ", ".join(plain_paths)
            + ". Per-file form: `npx markdownlint-cli2 --no-globs \"<file>\"`; "
            "full sweep: `npm run lint:md`."
        ]
    return []


# an agent worktree, relative or absolute: `.worktrees/<branch name>` — the
# same pattern the user-global destructive-FS hook holds for `--force`
WORKTREE_NAME = re.compile(r"[A-Za-z0-9_][A-Za-z0-9._-]*")
AGENT_WORKTREE = re.compile(r"(?:^|/)\.worktrees/" + WORKTREE_NAME.pattern + r"/?$")


def judge_worktree_remove(tokens):
    """The worktree-remove rule (bespoke: a target and a force count).
    `remove` is the first non-option after `worktree`; the command passes
    with exactly one target matching AGENT_WORKTREE and force (`-f` in a
    cluster, `--force` or an abbreviation down to `--f`) given at most once,
    at any position after `remove`. Everything after `--` is a target;
    arguments end at a redirection (before_redirection)."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "worktree":
        return []
    rest = before_redirection(invocation[1])
    words = [arg for arg in rest if not arg.startswith("-")]
    if not words or words[0] != "remove":
        return []
    force = 0
    targets = []
    options_done = False
    for arg in rest[rest.index("remove") + 1 :]:
        if options_done or not arg.startswith("-"):
            targets.append(arg)
        elif arg == "--":
            options_done = True
        elif arg.startswith("--"):
            name = arg.split("=", 1)[0]
            force += 1 if "--force".startswith(name) and name.startswith("--f") else 0
        else:
            force += arg[1:].count("f")
    if force <= 1 and len(targets) == 1 and AGENT_WORKTREE.search(targets[0]):
        return []
    return [
        "[worktree-remove] git worktree remove here takes exactly one agent "
        "worktree, `.worktrees/<name>`, and force at most once — forced twice "
        "overrides a lock. Your own merged, clean worktree: `npm run "
        "worktree:remove -- <branch>`; your own abandoned one, its tip "
        "reported first: `git worktree unlock .worktrees/<own>` where make "
        "locked it, then `git worktree remove [--force] .worktrees/<own>` "
        "(AGENTS.md § Git Policy). Another session's worktree, or one outside "
        "`.worktrees/`, is the human's."
    ]


def judge_git_stash(tokens):
    """The git-stash rule (bespoke: a subcommand with no flag to match).
    Every subcommand, `list` included — no form is special-cased."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "stash":
        return []
    return [
        "[git-stash] `git stash` works on the index and worktree every "
        "concurrent session shares — a stash can carry a peer's staged work "
        "away, and a pop can land it in the wrong place. Stash is the "
        "human's to run, every subcommand included. Set your own work aside "
        "by committing your paths; inspect with `git status --short` or "
        "`git diff`."
    ]


def judge_index_sweep(tokens):
    """The index-sweep rule (bespoke: short clusters, git's abbreviations
    and positional pathspecs). Options are read only before `--`; every
    non-option argument, and everything after `--`, is a pathspec."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "add":
        return []
    rest = invocation[1]
    if "--" in rest:
        split_at = rest.index("--")
        before, pathspec = rest[:split_at], rest[split_at + 1 :]
    else:
        before, pathspec = rest, []
    options = [arg for arg in before if arg.startswith("-")]
    paths = [arg for arg in before if not arg.startswith("-")] + pathspec
    sweeps = (
        any(set(cluster) & ADD_SWEEP_SHORTS for cluster in short_clusters(options))
        or any(
            abbreviates(option, "--all")
            or abbreviates(option, "--update")
            or option == "--no-ignore-removal"
            for option in options
        )
        or any(path in SWEEP_PATHSPECS for path in paths)
    )
    if not sweeps:
        return []
    return [
        "[index-sweep] -A/--all, -u/--update, --no-ignore-removal or a "
        "whole-tree pathspec stages every change in a worktree shared by "
        "concurrent sessions — a peer's edits ride your next commit. Name "
        "the files. " + CORRECTED_FORM
    ]


def bypass_assignments(tokens):
    """Bypass variables being SET: assignments in the segment's runner
    prefix (`HUSKY=0 git …`, `env HUSKY=0 …`, a bare `HUSKY=0`) — read here
    because strip_runners discards them — or arguments of export/declare.
    Reading or naming a variable (`echo HUSKY=0`, `grep HUSKY`) is not."""
    prefix = tokens[: len(tokens) - len(strip_runners(tokens))]
    basename, args = invocation_of(tokens)
    candidates = prefix + (args if basename in EXPORT_WORDS else [])
    return sorted(
        {
            token.split("=", 1)[0]
            for token in candidates
            if "=" in token and token.split("=", 1)[0] in BYPASS_VARIABLES
        }
    )


def overrides_hooks_path(global_options):
    """`git -c core.hooksPath=…` or `--config-env[=]core.hooksPath=…`."""
    i = 0
    while i < len(global_options):
        option = global_options[i]
        value = None
        if option in ("-c", "--config-env") and i + 1 < len(global_options):
            value = global_options[i + 1]
            i += 1
        elif option.startswith("--config-env="):
            value = option.split("=", 1)[1]
        if value is not None and value.split("=", 1)[0].lower() == HOOKS_PATH_KEY:
            return True
        i += 1
    return False


def before_redirection(args):
    """A git segment's arguments up to its first redirection (`2>/dev/null`
    lexes as `2`, `>`, `/dev/null` — the `2` is a file descriptor, not an
    argument, so it goes too)."""
    for index, arg in enumerate(args):
        if arg and set(arg) <= set("<>&"):
            kept = args[:index]
            return kept[:-1] if kept and kept[-1].isdigit() else kept
    return args


def writes_hooks_path(config_args):
    """`git config` writing or removing core.hooksPath; every read passes.
    Arguments end at the first redirection (before_redirection)."""
    args = before_redirection(config_args)
    lowered = [arg.lower() for arg in args]
    if HOOKS_PATH_KEY not in lowered:
        return False
    positionals = [arg for arg in args if not arg.startswith("-")]
    if any(arg in CONFIG_WRITE_FLAGS for arg in args):
        return True
    if positionals and positionals[0] in CONFIG_WRITE_VERBS:
        return True
    if any(arg in CONFIG_READ_FLAGS for arg in args):
        return False
    after_key = args[lowered.index(HOOKS_PATH_KEY) + 1 :]
    return any(not arg.startswith("-") for arg in after_key)


def judge_hook_bypass(tokens):
    """The hook-bypass rule (bespoke: assignments, commit clusters and
    config keys). Targets the typed habits only (README § Threat model)."""
    found = []
    variables = bypass_assignments(tokens)
    if variables:
        found.append("setting " + " / ".join(variables))
    invocation = git_invocation(tokens)
    if invocation is not None:
        subcommand, rest, global_options = invocation
        if overrides_hooks_path(global_options):
            found.append("overriding core.hooksPath with -c/--config-env")
        if subcommand == "commit":
            flags = rest[: rest.index("--")] if "--" in rest else rest
            if "n" in commit_short_flags(flags) or any(
                abbreviates(flag, "--no-verify") for flag in flags
            ):
                found.append("git commit --no-verify/-n")
        if subcommand == "config" and writes_hooks_path(rest):
            found.append("changing core.hooksPath")
    if not found:
        return []
    return [
        "[hook-bypass] "
        + ", ".join(found)
        + " skips the git hooks — pre-commit's format check. It judges only "
        "your commit's own blobs and writes nothing, so a peer's staged work is safe: commit "
        "through it and fix what it reports. SKIP_GOVERNANCE_HOOKS=1 is "
        "the human's bypass — blocked on something you cannot fix in your "
        "own files, stop and report. Run the same commit without the "
        "bypass. " + CORRECTED_FORM
    ]


def judge_invisible(command):
    """The invisible-character rule's reasons for the raw `command`.

    One reason per distinct invisible code point that `find_invisible` finds,
    in order of first occurrence, reading:

        [invisible-character] the command holds <U+XXXX NAME> <n> time(s), on
        command line(s) <lines> — a typed backslash-u escape arrives as the
        raw character. Write it instead as: <forms>.

    <U+XXXX NAME> and <forms> are `surviving_forms(code_point)` split at its
    " — "; <n> is the code point's count, written "1 time" or "<n> times";
    <lines> are the distinct line numbers holding it, ascending, joined by
    ", " — the first ten, then " and <k> more" — after "line " for one line
    and "lines " for more. It scans the command as typed, before Normalize
    joins any continuation. Wired as decide()'s first step inside its own
    try, which also holds the import of invisible_characters, so a missing
    module or an exception gives no reasons; decide() then returns the
    scan's reasons alone for a command `str.strip()` empties, and main()
    leaves early only for a command that is not a string or is "".
    """
    import invisible_characters  # inside the scan's boundary, by design

    counts = {}
    lines = {}
    for line, _column, code_point in invisible_characters.find_invisible(command):
        counts[code_point] = counts.get(code_point, 0) + 1
        lines.setdefault(code_point, set()).add(line)
    reasons = []
    for code_point, count in counts.items():
        head, forms = invisible_characters.surviving_forms(code_point).split(" — ", 1)
        times = "1 time" if count == 1 else f"{count} times"
        reasons.append(
            f"[invisible-character] the command holds {head} {times}, on "
            f"command {listed_lines(sorted(lines[code_point]))} — a typed "
            "backslash-u escape arrives as the raw character. Write it "
            f"instead as: {forms}."
        )
    return reasons


def listed_lines(numbers):
    shown = ", ".join(str(number) for number in numbers[:10])
    more = f" and {len(numbers) - 10} more" if len(numbers) > 10 else ""
    return f"{'line' if len(numbers) == 1 else 'lines'} {shown}{more}"


# the main-commit rule (README roster item 11; DOCS.md phases 7 Locate and
# 8 Probe). Bespoke: it reads the operators between segments and the
# repository's state, which no per-segment rule sees.
UNKNOWN_KEYWORDS = {
    "if", "then", "else", "elif", "fi", "while", "until", "for", "do", "done",
    "case", "esac", "select", "function", "!",
}
DIRECTORY_VARIABLES = {"GIT_DIR", "GIT_WORK_TREE"}
CHAIN_OPERATORS = {"&&", ";"}
PROBE_TIMEOUT_SECONDS = 2
MAIN_REF = "refs/heads/main"

MAIN_COMMIT_REASON = (
    "[main-commit] a git commit on this repository's main moves the base "
    "under every session's merge check, and commits on main are the human's, "
    "by hand. Work in your own agent worktree: `npm run worktree:make -- "
    "<branch>` from the shared tree's top level, commit there, and the "
    "branch reaches main only through the merge gate's `git merge --no-ff "
    "'refs/heads/<branch>'` (AGENTS.md § Git Policy)."
)


def lex_chain(command):
    """(operators before, tokens) for each segment of the normalized command,
    the operators in order from the command's start. Raises ValueError on
    unlexable input."""
    lexer = new_lexer(command)
    chain = []
    seen = []
    before = []
    current = []
    while True:
        token = lexer.get_token()
        if token is None:
            break
        if token in SEGMENT_OPERATORS:
            if current:
                chain.append((before, current))
                current = []
            seen.append(token)
            continue
        if not current:
            before = list(seen)
        current.append(token)
    if current:
        chain.append((before, current))
    return chain


def expand_home(word, home):
    """`word` with a leading `~`, `~/…`, `$HOME` or `$HOME/…` expanded from
    `home`; None where the text does not settle it (`~user`, any other `$`,
    a backtick)."""
    prefix = None
    if word == "~" or word.startswith("~/"):
        prefix = "~"
    elif word == "$HOME" or word.startswith("$HOME/"):
        prefix = "$HOME"
    elif word.startswith("~"):
        return None
    rest = word if prefix is None else word[len(prefix):]
    if "$" in rest or "`" in rest:
        return None
    if prefix is None:
        return word
    return home + rest if home else None


def cd_directory(directory, tokens, home):
    """Where a `cd` segment leaves the shell, or None where it is unsettled."""
    args = before_redirection(tokens[1:])
    if len(args) != 1 or not args[0] or args[0].startswith("-"):
        return None
    target = expand_home(args[0], home)
    return None if target is None else os.path.join(directory, target)


def git_directory(directory, global_options, home):
    """The directory after git's own `-C` options, or None where
    `--git-dir`/`--work-tree` is given or a `-C` value is unsettled."""
    i = 0
    while i < len(global_options):
        option = global_options[i]
        if option in ("--git-dir", "--work-tree") or option.startswith(
            ("--git-dir=", "--work-tree=")
        ):
            return None
        if option == "-C":
            if i + 1 >= len(global_options):
                return None
            value = global_options[i + 1]
            # README item 11: any `$` or backtick in a -C value is unknown
            target = None if "$" in value else expand_home(value, home)
            if target is None:
                return None
            directory = os.path.join(directory, target)
            i += 2
            continue
        i += 2 if option in GIT_VALUE_OPTIONS else 1
    return directory


def assigns_directory_variable(prefix):
    return any(
        "=" in token and token.split("=", 1)[0] in DIRECTORY_VARIABLES
        for token in prefix
    )


def has_runner(prefix):
    return any(
        token in RUNNER_WORDS
        or (
            token in EXEC_RUNNERS
            and index + 1 < len(prefix)
            and prefix[index + 1] in ("exec", "dlx")
        )
        for index, token in enumerate(prefix)
    )


def commit_directory(chain, index, cwd, home):
    """The directory the commit at chain[index] runs in, or None where the
    typed text does not settle it (README roster item 11)."""
    if not isinstance(cwd, str) or not os.path.isabs(cwd):
        return None
    operators, tokens = chain[index]
    if len(set(operators)) > 1 or not set(operators) <= CHAIN_OPERATORS:
        return None
    directory = cwd
    for earlier in [segment for _, segment in chain[:index]] + [tokens]:
        stripped = strip_runners(earlier)
        prefix = earlier[: len(earlier) - len(stripped)]
        if any(token in UNKNOWN_KEYWORDS for token in prefix):
            return None
        if assigns_directory_variable(prefix):
            return None
        if earlier is tokens:
            break
        if not stripped:
            continue
        if stripped[0] in ("pushd", "popd"):
            return None
        if stripped[0] in EXPORT_WORDS and assigns_directory_variable(
            [arg if "=" in arg else arg + "=" for arg in stripped[1:]]
        ):
            return None
        if stripped[0] == "cd":
            directory = cd_directory(directory, stripped, home)
            if directory is None:
                return None
    if has_runner(prefix):
        return None
    return git_directory(directory, git_invocation(tokens)[2], home)


def run_git(directory, *args):
    """git's stdout in `directory`, or None on any failure or a slow call,
    the inherited GIT_* variables out of its environment."""
    environment = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    try:
        proc = subprocess.run(
            ["git", "-C", directory, *args],
            timeout=PROBE_TIMEOUT_SECONDS,
            capture_output=True,
            text=True,
            env=environment,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    return proc.stdout.strip() if proc.returncode == 0 else None


def real_common_dir(directory):
    printed = run_git(directory, "rev-parse", "--path-format=absolute", "--git-common-dir")
    return os.path.realpath(printed) if printed else None


def judge_main_commit(normalized, cwd):
    """The main-commit rule (README roster item 11). Locate: each `git
    commit`'s directory, or unknown. Probe: that directory's repository is
    this one — the hook file's own — and its HEAD is refs/heads/main. One
    reason however many commits qualify."""
    chain = lex_chain(normalized)
    home = os.environ.get("HOME")
    directories = []
    for index, (_, tokens) in enumerate(chain):
        invocation = git_invocation(tokens)
        if invocation is None or invocation[0] != "commit":
            continue
        directory = commit_directory(chain, index, cwd, home)
        if directory is not None and directory not in directories:
            directories.append(directory)
    if not directories:
        return []
    own = real_common_dir(os.path.dirname(os.path.abspath(__file__)))
    if own is None:
        return []
    for directory in directories:
        if (
            real_common_dir(directory) == own
            and run_git(directory, "symbolic-ref", "-q", "HEAD") == MAIN_REF
        ):
            return [MAIN_COMMIT_REASON]
    return []


# the src-shell-write rule (README roster item 12; DOCS.md phases 1, 6, 7 and
# 9). Bespoke: it reads the operators between segments, to place each
# segment's directory, and a write's target.
REDIRECTIONS_OUT = {">", ">>", ">|", "&>", "&>>"}
SED_LONG_VALUES = {"--expression", "--file", "--line-length"}
OPEN_MODE = re.compile(r"""\bopen\(\s*[^,()]+,\s*['"]([rwxabt+]+)['"]""")
KEYWORD_MODE = re.compile(r"""\bmode\s*=\s*['"]([rwxabt+]+)['"]""")
WRITE_CALL = re.compile(
    r"\b(?:write_text|write_bytes|writeFile|writeFileSync|appendFile|appendFileSync)\("
)

SRC_SHELL_WRITE_REASON = (
    "[src-shell-write] a shell write onto a file under src/ — a redirection, "
    "`sed -i`, `perl -i`, `tee`, or python or node code that writes it. Change "
    "a file there with the Edit and Write tools: they read the file first, and "
    "the governance-advisory reads what they wrote."
)


def read_places(cwd):
    """Ingest's read of the places, once: the payload's `cwd` by real path (None
    unless it is an absolute path), the hook's top level — the folder holding
    the `.claude/` that holds the hook file — by real path, and `HOME`. Its own
    fail-open boundary: any failure gives None, which silences `src-shell-write`
    alone. The one place the hook file's own path is read for that rule."""
    try:
        folder = os.path.dirname(os.path.abspath(__file__))
        while os.path.basename(folder) != ".claude":
            parent = os.path.dirname(folder)
            if parent == folder:
                return None
            folder = parent
        here = os.path.realpath(cwd) if isinstance(cwd, str) and os.path.isabs(cwd) else None
        return {
            "cwd": here,
            "top": os.path.realpath(os.path.dirname(folder)),
            "home": os.environ.get("HOME"),
        }
    except Exception:
        return None


def lex_items(command):
    """The normalized command's tokens as ("op", operator) and ("seg", tokens)
    items in order, operators kept; a `;` straight after a `&&` — a line break
    after `&&`, which normalize made a `;` — is dropped, so it reads as the
    `&&` alone, within this rule only. Raises ValueError on unlexable input."""
    lexer = new_lexer(command)
    items = []
    current = []
    while True:
        token = lexer.get_token()
        if token is None:
            break
        if token not in SEGMENT_OPERATORS:
            current.append(token)
            continue
        if current:
            items.append(("seg", current))
            current = []
        if token == ";" and items and items[-1] == ("op", "&&"):
            continue
        items.append(("op", token))
    if current:
        items.append(("seg", current))
    return items


def still_placed(directory, mode, operator):
    """The directory and mode a segment keeps after `operator`: a `cd` before
    it by `&&` alone keeps its directory only across `&&`, and a bare
    `cd '<dir>' || exit 1 ;` across `;` and `&&`; any other operator leaves it
    unknown. Where no `cd` has moved it ("start") every operator keeps it."""
    if mode == "and" and operator not in ("&&", "("):
        return None, "unknown"
    if mode == "bare" and operator not in (";", "&&", "("):
        return None, "unknown"
    return directory, mode


def cd_target(directory, tokens, home):
    """Where a `cd` segment leaves the shell, or None where it is unsettled or
    relative to an unknown directory."""
    moved = cd_directory(directory or "", tokens, home)
    return moved if moved is not None and os.path.isabs(moved) else None


def located_segments(items, places):
    """(tokens, directory) for each segment of `items`, the directory its
    relative paths are read at — the payload's `cwd` moved by a `cd` that opens
    its subshell as `( cd '<dir>' || exit 1 ; …`, comes before it by `&&`
    alone (never as a subshell's first segment: `( cd '<dir>' && …` leaves it
    unknown), or is a bare `cd '<dir>' || exit 1 ;` before it — or None where the
    typed text does not settle it (README roster item 12). A closed subshell
    moves nothing."""
    home = places["home"]
    directory, mode = places["cwd"], "start"
    stack = []
    operator = None
    located = []
    index = 0
    while index < len(items):
        kind, value = items[index]
        index += 1
        if kind == "op":
            if value == "(":
                directory, mode = still_placed(directory, mode, operator)
                stack.append((directory, mode))
            elif value == ")" and stack:
                directory, mode = stack.pop()
            operator = value
            continue
        directory, mode = still_placed(directory, mode, operator)
        located.append((value, directory))
        stripped = strip_runners(value)
        if stripped and stripped[0] in ("pushd", "popd"):
            directory, mode = None, "unknown"
        elif not stripped or stripped[0] != "cd":
            pass
        elif len(stripped) != len(value):
            directory, mode = None, "unknown"
        else:
            target = cd_target(directory, value, home)
            if items[index : index + 3] == [
                ("op", "||"), ("seg", ["exit", "1"]), ("op", ";")
            ]:
                directory, mode = (
                    (target, "bare")
                    if operator in (None, "(", ";", "&&")
                    else (None, "unknown")
                )
                index += 3
                operator = ";"
                continue
            joined = operator is None or operator == "&&" or (
                mode == "bare" and operator == ";"
            )
            directory, mode = (target, "and") if joined else (None, "unknown")
    return located


def relative_base(directory, top):
    """"top" where `directory`, by real path, is the hook's top level,
    "worktree" where it is an agent worktree in it, otherwise None."""
    if directory is None:
        return None
    real = os.path.realpath(directory)
    if real == top:
        return "top"
    parts = real[len(top) + 1 :].split("/") if real.startswith(top + "/") else []
    if len(parts) == 2 and parts[0] == ".worktrees" and WORKTREE_NAME.fullmatch(parts[1]):
        return "worktree"
    return None


def src_parts(parts, base):
    """Whether path `parts` name a file under a `src/`: the first segment is
    `src` and one follows; at the top level `.worktrees`, a name and `src`."""
    if len(parts) >= 2 and parts[0] == "src" and parts[1]:
        return True
    return (
        base == "top"
        and len(parts) >= 4
        and parts[0] == ".worktrees"
        and WORKTREE_NAME.fullmatch(parts[1]) is not None
        and parts[2] == "src"
        and bool(parts[3])
    )


def is_src_file(word, directory, places):
    """Whether `word`, a write's target, is a file under the `src/` of the
    hook's top level or of an agent worktree in it. A leading `~`, `~/`,
    `$HOME` or `$HOME/` expands from `places`' HOME; any other `$` or a
    backtick passes. An absolute path compares by real path; a relative one is
    read as typed, at `directory`."""
    target = expand_home(word, places["home"])
    if not target:
        return False
    top = places["top"]
    if os.path.isabs(target):
        real = os.path.realpath(target)
        if not real.startswith(top + "/"):
            return False
        return src_parts(real[len(top) + 1 :].split("/"), "top")
    while target.startswith("./"):
        target = target[2:]
    base = relative_base(directory, top)
    return base is not None and src_parts(target.split("/"), base)


def sed_cluster(cluster):
    """(in place, takes the next token) of a sed short cluster: `i` or `I`
    before the first value-taking letter `e`, `f` or `l`; that letter takes
    the next token where it ends the cluster, its glued rest otherwise."""
    for position, char in enumerate(cluster):
        if char in "iI":
            return True, False
        if char in "efl":
            return False, position == len(cluster) - 1
    return False, False


def perl_cluster(cluster):
    """(in place, takes the next token) of a perl short cluster: `i` before
    the first of `e E I M m x C D F`, and `d` only before `:` (directly or
    after `t`); `l` and `0` take only a run of digits."""
    position = 0
    while position < len(cluster):
        char = cluster[position]
        if char == "i":
            return True, False
        if char in "eEIMmxCDF":
            return False, char in "eEI" and position == len(cluster) - 1
        if char == "d" and cluster[position + 1 :].startswith((":", "t:")):
            return False, False
        position += 1
        if char in "l0":
            while position < len(cluster) and cluster[position].isdigit():
                position += 1
    return False, False


def plain_cluster(cluster):
    return False, False


def option_operands(args, read_cluster, long_flags=frozenset(), long_values=frozenset()):
    """(in place, operands) of a command's arguments, which end at the first
    redirection: an operand is a token that is no option and no option's
    value; everything after `--` is one."""
    in_place = False
    operands = []
    done = False
    index = 0
    while index < len(args):
        arg = args[index]
        index += 1
        if done or arg == "-" or not arg.startswith("-"):
            operands.append(arg)
        elif arg == "--":
            done = True
        elif arg.startswith("--"):
            name = arg.split("=", 1)[0]
            in_place = in_place or name in long_flags
            index += 1 if name in long_values and "=" not in arg else 0
        else:
            flag, takes_next = read_cluster(arg[1:])
            in_place = in_place or flag
            index += 1 if takes_next else 0
    return in_place, operands


def writes_code(args, flag):
    """Whether the code after `flag` (`-c` for python, `-e` for node) holds
    `src/` and a write call: a mode string holding `w`, `a`, `x` or `+` as
    `open(`'s second argument or `mode=`, or a write method's call."""
    if flag not in args or args.index(flag) + 1 >= len(args):
        return False
    code = args[args.index(flag) + 1]
    modes = OPEN_MODE.findall(code) + KEYWORD_MODE.findall(code)
    return "src/" in code and (
        any(set(mode) & set("wax+") for mode in modes) or WRITE_CALL.search(code) is not None
    )


def writes_src(tokens, directory, places):
    """Whether one segment, at `directory`, writes a file under a `src/`: a
    redirection across the whole segment; `sed` or `perl` in place, or `tee`,
    with such an operand; python or node code holding `src/` and a write call,
    read where relative paths are."""
    for index, token in enumerate(tokens[:-1]):
        if token in REDIRECTIONS_OUT and is_src_file(tokens[index + 1], directory, places):
            return True
    basename, args = invocation_of(tokens)
    args = before_redirection(args)
    if basename == "sed":
        in_place, operands = option_operands(
            args, sed_cluster, {"--in-place"}, SED_LONG_VALUES
        )
    elif basename == "perl":
        in_place, operands = option_operands(args, perl_cluster)
    elif basename == "tee":
        in_place, operands = True, option_operands(args, plain_cluster)[1]
    elif basename in ("python", "python3", "node"):
        flag = "-e" if basename == "node" else "-c"
        return relative_base(directory, places["top"]) is not None and writes_code(args, flag)
    else:
        return False
    return in_place and any(is_src_file(operand, directory, places) for operand in operands)


def judge_src_shell_write(normalized, places):
    """The src-shell-write rule (README roster item 12). Locate gives each
    segment its directory; each is judged there. One reason however many
    segments write. Silent where `places` is None. Its one filesystem read is
    `os.path.realpath` on a located directory and on an absolute target — no
    subprocess; it reads nothing from the payload, `os.environ` or `__file__`,
    which Ingest's `places` carry."""
    if places is None:
        return []
    for tokens, directory in located_segments(lex_items(normalized), places):
        if writes_src(tokens, directory, places):
            return [SRC_SHELL_WRITE_REASON]
    return []


# the commit-opener rule (README roster item 13; DOCS.md phase 7 Locate).
# Bespoke: it reads the operators between segments and path coverage.
OPENER_PROOF_FLAGS = {"--quiet", "--exit-code"}
OPENER_STAGED_FLAGS = {"--cached", "--staged", "--merge-base"}

COMMIT_OPENER_REASON = (
    "[commit-opener] a pathspec commit needs the commit skill's opener before "
    "it, joined by `&&`: a `git diff --quiet` over the commit's paths proves "
    "the working tree equals the index there, which a `git add` before the "
    "opener makes vacuous. " + CORRECTED_FORM
)


def clean_path(path):
    """A path as the cover rule reads it: a leading `./` dropped, a trailing
    `/` dropped, the whole tree as `.`."""
    while path.startswith("./"):
        path = path[2:]
    if path in ("", "."):
        return "."
    return path.rstrip("/") or "/"


def covers(folder, path):
    """`folder` is `path`, or holds it at a `/` boundary; `.` holds all."""
    folder, path = clean_path(folder), clean_path(path)
    return folder in (".", path) or path.startswith(folder + "/")


def pathspec_after_dashes(args):
    """The paths after the first bare `--` of `args`, up to the first
    redirection; none where there is no `--`."""
    if "--" not in args:
        return []
    return before_redirection(args[args.index("--") + 1 :])


def opener_paths(tokens):
    """The paths a `git diff` segment proves, or None where the segment is no
    opener: `--quiet` or `--exit-code`, no staged-side flag, no revision or
    path before its `--`, at least one path after it."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "diff":
        return None
    rest = invocation[1]
    before = rest[: rest.index("--")] if "--" in rest else rest
    paths = pathspec_after_dashes(rest)
    if (
        not paths
        or not OPENER_PROOF_FLAGS & set(before)
        or OPENER_STAGED_FLAGS & set(before)
        or any(not arg.startswith("-") for arg in before)
    ):
        return None
    return paths


def added_paths(tokens):
    """The paths a `git add` segment names: every non-option argument, and
    everything after `--`, up to the first redirection."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "add":
        return []
    rest = before_redirection(invocation[1])
    if "--" in rest:
        split_at = rest.index("--")
        return [a for a in rest[:split_at] if not a.startswith("-")] + rest[split_at + 1 :]
    return [arg for arg in rest if not arg.startswith("-")]


def commit_paths(tokens):
    """The pathspec of a `git commit … -- <paths>` segment; none for any other
    segment or a commit with no `--` or nothing after it (commit-pathspec's)."""
    invocation = git_invocation(tokens)
    if invocation is None or invocation[0] != "commit":
        return []
    return pathspec_after_dashes(invocation[1])


def judge_commit_opener(normalized):
    """The commit-opener rule (README roster item 13). Locate: for each
    pathspec commit, an opener before it with only `&&` between whose paths
    cover the commit's, and no `git add` overlapping the opener's paths
    before the opener. One reason however many commits are unopened."""
    chain = lex_chain(normalized)
    for index, (_, tokens) in enumerate(chain):
        paths = commit_paths(tokens)
        if not paths:
            continue
        if not any(
            opener_qualifies(chain, opener, index, paths) for opener in range(index)
        ):
            return [COMMIT_OPENER_REASON]
    return []


def opener_qualifies(chain, opener, commit, paths):
    """Whether the segment at `opener` opens the commit at `commit`."""
    proved = opener_paths(chain[opener][1])
    if proved is None:
        return False
    for later in range(opener + 1, commit + 1):
        gap = chain[later][0][len(chain[later - 1][0]) :]
        if gap == ["&&", ";"]:
            gap = ["&&"]  # a line break after `&&`: normalize made it a `;`
        if gap != ["&&"]:
            return False
    if not all(any(covers(p, path) for p in proved) for path in paths):
        return False
    return not any(
        covers(added, p) or covers(p, added)
        for _, earlier in chain[:opener]
        for added in added_paths(earlier)
        for p in proved
    )


COARSE_COMMIT = re.compile(
    r"^\s*(?:\w+=\S*\s+)*(?:(?:sudo|env|npx|nice|nohup)\s+)*"
    r"\S*git\s+(?:-\S+\s+)*commit\b"
)


def judge_unparseable(piece):
    """Coarse fallback — anchored to the segment start, never a substring
    scan (DOCS.md). Only commit-shaped unparseable pieces deny."""
    if COARSE_COMMIT.match(piece):
        return [
            "[commit-pathspec] this command could not be parsed (unbalanced "
            "quoting?) and looks like a git commit. Quote the message and "
            "use the explicit form. " + CORRECTED_FORM
        ]
    return []


RULES = [
    judge_commit_pathspec,
    judge_flag_rows,
    judge_markdownlint_globs,
    judge_worktree_remove,
    judge_git_stash,
    judge_index_sweep,
    judge_hook_bypass,
]


def decide(command, cwd=None, places=None):
    """Judge every segment with every rule; aggregate all reasons, then the
    src-shell-write rule's, the main-commit rule's and, last, the
    commit-opener rule's, each in its own fail-open boundary and none on the
    lex-failure path (every commit is unknown there, and no segment has a
    directory). `places` is Ingest's read of the cwd's real path, the hook's
    top level and HOME (`read_places`); None silences src-shell-write, whose
    one filesystem read is `os.path.realpath` on a located directory and on an
    absolute target. On a
    whole-command lex failure, each raw piece is RE-LEXED individually so
    one malformed segment never demotes its well-formed neighbours to the
    coarse fallback (segment-local judgment, DOCS.md). The Scan runs first,
    in its own boundary, on the command as typed."""
    try:
        reasons = judge_invisible(command)
    except Exception:
        reasons = []  # fail-open for the scan alone: the other rules still run
    if not command.strip():
        return reasons
    normalized = normalize(command)
    try:
        segments = lex_segments(normalized)
    except ValueError:
        for piece in raw_pieces(normalized):
            try:
                for segment in lex_segments(piece):
                    for rule in RULES:
                        reasons.extend(rule(segment))
            except ValueError:
                reasons.extend(judge_unparseable(piece))
        return reasons
    for segment in segments:
        for rule in RULES:
            reasons.extend(rule(segment))
    try:
        reasons.extend(judge_src_shell_write(normalized, places))
    except Exception:
        pass  # fail-open for the src-shell-write rule alone
    try:
        reasons.extend(judge_main_commit(normalized, cwd))
    except Exception:
        pass  # fail-open for the main-commit rule alone
    try:
        reasons.extend(judge_commit_opener(normalized))
    except Exception:
        pass  # fail-open for the commit-opener rule alone
    return reasons


def main():
    try:
        payload = json.load(sys.stdin)
        command = payload.get("tool_input", {}).get("command", "")
        if not isinstance(command, str) or not command:
            sys.exit(0)
        reasons = decide(command, payload.get("cwd"), read_places(payload.get("cwd")))
        if reasons:
            print(
                json.dumps(
                    {
                        "hookSpecificOutput": {
                            "hookEventName": "PreToolUse",
                            "permissionDecision": "deny",
                            "permissionDecisionReason": "\n\n".join(reasons),
                        }
                    }
                )
            )
    except Exception:
        pass  # fail-open: silence outranks a wrongly blocked human workflow
    sys.exit(0)


if __name__ == "__main__":
    main()
