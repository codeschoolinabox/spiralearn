#!/usr/bin/env python3
"""Non-blocking governance advisory (PostToolUse, matcher Edit|Write).

Two relays, joined into one additionalContext (README.md § Roster — the
governance-advisory): the invisible characters in any written file, and the
governance checker's findings for a corpus document.

On an edit to a governance-corpus document, run the governance checker and
relay ONLY the edited document's findings back to the agent as
hookSpecificOutput.additionalContext. Emits only context and silence — never
a deny; exit 0 on every path. "Checker failure" means NO REPORT PRODUCED —
the checker's exit code is never consulted, because exit 1 WITH a report is
its normal error-findings state and must be relayed.

The corpus test below is a deliberately tiny mirror of
scripts/lib/check-governance/corpus.mjs — the checker is the authority, and
the suite pins mirror-vs-authority agreement; drift in either direction
degrades to silence, never a false advisory.
"""

import json
import os
import pathlib
import shlex
import stat
import subprocess
import sys

DENY = {"research-framing.md"}
DEFAULT_CHECKER = "node scripts/check-governance.mjs"
CHECKER_TIMEOUT_SECONDS = 30
MAX_BYTES = 1_048_576  # the invisible-character relay reads files up to 1 MiB
MAX_POSITIONS = 20  # positions listed before "and <k> more"


def main():
    try:
        payload = json.load(sys.stdin)
        tool_input = payload.get("tool_input") or {}
        file_path = tool_input.get("file_path")
        if not isinstance(file_path, str) or not file_path:
            return
    except Exception:
        return
    parts = []
    # Each producer has its own fail-open boundary: one failing never
    # silences the other (DOCS.md § Sketch amendment).
    try:
        written = written_path(file_path, payload.get("cwd"))
        part = invisible_findings(written) if written is not None else None
        if part:
            parts.append(part)
    except Exception:
        pass
    try:
        part = governance_findings(payload, file_path)
        if part:
            parts.append(part)
    except Exception:
        pass
    if parts:
        print(
            json.dumps(
                {
                    "hookSpecificOutput": {
                        "hookEventName": "PostToolUse",
                        "additionalContext": "\n\n".join(parts),
                    }
                }
            )
        )


def written_path(file_path, cwd):
    if os.path.isabs(file_path):
        return file_path
    if not isinstance(cwd, str) or not cwd:
        return None
    return os.path.join(cwd, file_path)


def governance_findings(payload, file_path):
    project = pathlib.Path(
        os.environ.get("CLAUDE_PROJECT_DIR") or payload.get("cwd") or "."
    ).resolve()
    try:
        relative = pathlib.Path(file_path).resolve().relative_to(project)
    except ValueError:
        return None
    rel = relative.as_posix()
    if not is_corpus_path(rel):
        return None
    report = run_checker(project)
    if report is None:
        return None
    findings = findings_for(report, rel)
    if not findings:
        return None
    return f"governance checker findings for {rel} (advisory, non-blocking):\n{findings}"


def invisible_findings(path):
    """The invisible-character relay's part for the file at `path`, or None.

    None unless every gate passes: `os.stat(path)` (symlinks followed) is a
    regular file of at most MAX_BYTES (1,048,576) bytes; a read of at most
    MAX_BYTES + 1 bytes returns at most MAX_BYTES; the bytes hold no NUL; they
    decode as strict UTF-8 (a leading byte-order mark is kept, so it is found
    as U+FEFF); and `find_invisible` finds at least one position. Any OSError
    gives None. The part, lines joined by line feeds:

        invisible characters in <path> (advisory, non-blocking) — a typed
        backslash-u escape arrives as the raw character:
          <line>:<column> <U+XXXX NAME>      (one per position, the first
                                              MAX_POSITIONS = 20)
          and <k> more                       (only when more were found)
        write each instead as:
          <surviving_forms(code_point)>      (one per distinct code point,
                                              in order of first occurrence)

    The first line is one line; <U+XXXX NAME> is `surviving_forms` up to its
    " — ". It never holds the file's text. Wired as main()'s first producer
    inside its own try, which also holds the import of invisible_characters,
    so a missing module or an exception gives no part and leaves the
    governance-findings producer running: `path` is the payload's
    `file_path`, joined to the payload's `cwd` when relative — a relative
    `file_path` with no string `cwd` gives no part; the governance-findings
    part, if any, follows it after one empty line.
    """
    import invisible_characters  # inside the producer's boundary, by design

    try:
        status = os.stat(path)
        if not stat.S_ISREG(status.st_mode) or status.st_size > MAX_BYTES:
            return None
        with open(path, "rb") as handle:
            data = handle.read(MAX_BYTES + 1)
    except OSError:
        return None
    if len(data) > MAX_BYTES or b"\0" in data:
        return None
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        return None
    positions = invisible_characters.find_invisible(text)
    if not positions:
        return None
    lines = [
        f"invisible characters in {path} (advisory, non-blocking) — a typed "
        "backslash-u escape arrives as the raw character:"
    ]
    forms = {}
    for line, column, code_point in positions:
        if code_point not in forms:
            forms[code_point] = invisible_characters.surviving_forms(code_point)
    for line, column, code_point in positions[:MAX_POSITIONS]:
        head = forms[code_point].split(" — ", 1)[0]
        lines.append(f"  {line}:{column} {head}")
    if len(positions) > MAX_POSITIONS:
        lines.append(f"  and {len(positions) - MAX_POSITIONS} more")
    lines.append("write each instead as:")
    lines.extend(f"  {form}" for form in forms.values())
    return "\n".join(lines)


def is_corpus_path(rel):
    if not rel.endswith(".md"):
        return False
    if rel in DENY:
        return False
    if "/" not in rel:
        return True
    return rel.startswith(".claude/") or rel.startswith("scripts/")


def run_checker(project):
    command = os.environ.get("GOVERNANCE_ADVISORY_CMD") or DEFAULT_CHECKER
    try:
        result = subprocess.run(
            shlex.split(command),
            capture_output=True,
            text=True,
            cwd=str(project),
            timeout=CHECKER_TIMEOUT_SECONDS,
        )
    except Exception:
        return None
    return result.stdout if result.stdout.strip() else None


def findings_for(report, rel):
    lines = []
    capturing = False
    for line in report.splitlines():
        if line == f"{rel}:":
            capturing = True
            continue
        if capturing:
            if line.startswith("  "):
                lines.append(line.strip())
            else:
                break
    return "\n".join(lines)


main()
sys.exit(0)
