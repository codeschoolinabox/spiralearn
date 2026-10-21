#!/usr/bin/env python3
"""Behavioral contract for governance-advisory.py (types.ts is N/A by design).

Run after ANY edit to any hook in this directory: npm run test:hooks

The advisory hook NEVER blocks: every case, FIRING, SILENT, and MALFORMED,
asserts exit == 0. FIRING cases assert the additionalContext JSON carries the
edited file's findings; SILENT cases assert empty stdout. "Checker failure"
means NO REPORT PRODUCED — the checker's exit code is never consulted, since
exit 1 WITH a report is its normal error-findings state and must be relayed.
The checker invocation is injected via GOVERNANCE_ADVISORY_CMD; non-corpus
cases use a LOUD fixture (visible content if wrongly invoked) so silence
proves the corpus gate, not a quiet crash. No test shells to the real corpus;
the mirror-agreement case compares CLASSIFIERS over a fixed path list.
"""

import atexit
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

HOOK = str(
    pathlib.Path(__file__).resolve().parent.parent / "governance-advisory.py"
)
PROJECT = pathlib.Path(HOOK).parent.parent.parent

FIXTURE_REPORT = """AGENTS.md:
  advisory [claims] line 12: something stale
.claude/README.md:
  advisory [claims] line 4: claude readme note
scripts/DOCS.md:
  advisory [links] line 6: docs sketch note
scripts/README.md:
  error [claims] line 3: other doc noise

1 error, 3 advisories"""


FIXTURE_FILES = []


def make_fixture_checker(report, exit_code=0):
    handle = tempfile.NamedTemporaryFile(
        "w", suffix=".py", delete=False, encoding="utf-8"
    )
    handle.write(
        "import sys\n"
        f"sys.stdout.write({report!r})\n"
        f"sys.exit({exit_code})\n"
    )
    handle.close()
    FIXTURE_FILES.append(handle.name)
    return f"{sys.executable} {handle.name}"


LOUD_IF_INVOKED = make_fixture_checker(
    "src/lib/x.ts:\n  error [claims] line 1: WRONGLY INVOKED\n\n1 error", 0
)


def run_hook(payload, checker_cmd):
    env = dict(os.environ)
    env["GOVERNANCE_ADVISORY_CMD"] = checker_cmd
    env["CLAUDE_PROJECT_DIR"] = str(PROJECT)
    return subprocess.run(
        [sys.executable, HOOK],
        input=payload,
        capture_output=True,
        text=True,
        env=env,
    )


def payload_for(file_path, tool_name="Edit"):
    return json.dumps(
        {
            "hook_event_name": "PostToolUse",
            "tool_name": tool_name,
            "tool_input": {"file_path": file_path},
        }
    )


failures = []


def check(name, condition, detail=""):
    if condition:
        print(f"  PASS {name}")
    else:
        failures.append(name)
        print(f"  FAIL {name} {detail}")


def context_of(result):
    body = json.loads(result.stdout.strip())
    return body["hookSpecificOutput"]["additionalContext"]


checker = make_fixture_checker(FIXTURE_REPORT)
checker_exit_one = make_fixture_checker(FIXTURE_REPORT, exit_code=1)

print("FIRING: corpus edit with findings for that file")
result = run_hook(payload_for(str(PROJECT / "AGENTS.md")), checker)
check("exit 0", result.returncode == 0, f"exit={result.returncode}")
out = result.stdout.strip()
check("emits JSON", out.startswith("{"), out[:80])
if out.startswith("{"):
    body = json.loads(out)
    context = body["hookSpecificOutput"]["additionalContext"]
    check("carries the edited file's finding", "something stale" in context)
    check("omits other documents' findings", "other doc noise" not in context)
    check(
        "names the hook event",
        body["hookSpecificOutput"]["hookEventName"] == "PostToolUse",
    )

print("FIRING: a LATER document in the report filters by identity, not position")
result = run_hook(payload_for(str(PROJECT / "scripts" / "README.md")), checker)
check("exit 0", result.returncode == 0)
if result.stdout.strip().startswith("{"):
    context = context_of(result)
    check("carries the later document's finding", "other doc noise" in context)
    check("omits the first document's finding", "something stale" not in context)
else:
    check("emits JSON", False, result.stdout[:80])

# PINNED(AR-2+AR-3 convergent BLOCKER 2026-07-29: exit 1 WITH a report is the
# checker's NORMAL error-findings state — an implementation silencing it is
# inverted; "failure" means NO REPORT PRODUCED, the exit code is never consulted)
print("FIRING: checker exit 1 WITH a report is findings, not failure")
result = run_hook(
    payload_for(str(PROJECT / "scripts" / "README.md")), checker_exit_one
)
check("exit 0", result.returncode == 0)
check("still relays", result.stdout.strip().startswith("{"), result.stdout[:80])
if result.stdout.strip().startswith("{"):
    check(
        "carries the error finding",
        "other doc noise" in context_of(result),
    )

print("FIRING: a Write payload behaves like an Edit payload")
result = run_hook(
    payload_for(str(PROJECT / "AGENTS.md"), tool_name="Write"), checker
)
check("exit 0", result.returncode == 0)
check("emits JSON", result.stdout.strip().startswith("{"), result.stdout[:80])

print("SILENT: corpus edit with no findings for that file")
result = run_hook(payload_for(str(PROJECT / "CLAUDE.md")), checker)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "", result.stdout[:80])

print("SILENT: non-corpus edit never runs the checker (loud fixture)")
result = run_hook(
    payload_for(str(PROJECT / "src" / "lib" / "x.ts")), LOUD_IF_INVOKED
)
check("exit 0", result.returncode == 0)
check("no output proves the gate", result.stdout.strip() == "", result.stdout[:80])

print("SILENT: out-of-project path never fires (loud fixture)")
result = run_hook(payload_for("/etc/hosts"), LOUD_IF_INVOKED)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "")

print("SILENT: checker crash (nonzero, NO report) fails open")
broken = make_fixture_checker("", exit_code=9)
result = run_hook(payload_for(str(PROJECT / "AGENTS.md")), broken)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "", result.stdout[:80])

print("SILENT: unlaunchable checker fails open")
result = run_hook(
    payload_for(str(PROJECT / "AGENTS.md")), "/nonexistent/checker-binary"
)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "")

print("MALFORMED: empty stdin")
result = run_hook("", checker)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "")

print("MALFORMED: missing tool_input")
result = run_hook(
    json.dumps({"hook_event_name": "PostToolUse", "tool_name": "Edit"}), checker
)
check("exit 0", result.returncode == 0)
check("no output", result.stdout.strip() == "")

print("MALFORMED: degenerate tool_input shapes")
for shape in [{}, {"file_path": None}, {"file_path": 123}]:
    result = run_hook(
        json.dumps(
            {
                "hook_event_name": "PostToolUse",
                "tool_name": "Edit",
                "tool_input": shape,
            }
        ),
        checker,
    )
    check(f"exit 0 for {shape}", result.returncode == 0)
    check(f"no output for {shape}", result.stdout.strip() == "")

print("AGREEMENT: the in-hook corpus mirror matches the checker's classifier")
agreement_paths = [
    "AGENTS.md",
    "research-framing.md",
    ".claude/README.md",
    "scripts/DOCS.md",
    "src/lib/utils/README.md",
    "notes.txt",
]
node_script = (
    "import('./scripts/lib/check-governance/corpus.mjs').then((m) => {"
    f"const paths = {json.dumps(agreement_paths)};"
    "console.log(JSON.stringify(paths.map((p) => m.default(p))));})"
)
node_result = subprocess.run(
    ["node", "-e", node_script],
    capture_output=True,
    text=True,
    cwd=str(PROJECT),
)
authority = json.loads(node_result.stdout.strip())
for path, expected in zip(agreement_paths, authority):
    result = run_hook(payload_for(str(PROJECT / path)), checker)
    fired = result.stdout.strip() != ""
    has_findings = f"{path}:" in FIXTURE_REPORT
    check(
        f"mirror agrees on {path}",
        fired == (expected and has_findings),
        f"fired={fired} authority={expected} findings={has_findings}",
    )

# --- invisible characters (relay 1) ----------------------------------------
# Every hostile character is built with chr(): a typed backslash-u escape
# would put the raw character into this file (README § Ubiquitous language,
# decoded escape).

RLO = chr(0x202E)
ZWJ = chr(0x200D)
BOM = chr(0xFEFF)
LSEP = chr(0x2028)
TECHNOLOGIST = chr(0x1F9D1) + ZWJ + chr(0x1F4BB)
SCRATCH = pathlib.Path(tempfile.mkdtemp(prefix="advisory-invisible-"))
TEMP_DIRS = [SCRATCH]
atexit.register(lambda: clean_up())  # registered before any case can raise


def write_scratch(name, content):
    path = SCRATCH / name
    if isinstance(content, bytes):
        path.write_bytes(content)
    else:
        path.write_text(content, encoding="utf-8", newline="")
    return path


def run_with(
    payload, checker_cmd=LOUD_IF_INVOKED, project=PROJECT, hook=HOOK, cwd=None
):
    """Run the hook; a hang becomes a failed case, never a crashed suite."""
    env = dict(os.environ)
    env["GOVERNANCE_ADVISORY_CMD"] = checker_cmd
    env["CLAUDE_PROJECT_DIR"] = str(project)
    try:
        return subprocess.run(
            [sys.executable, str(hook)],
            input=payload,
            capture_output=True,
            text=True,
            env=env,
            timeout=20,
            check=False,
            cwd=cwd,
        )
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess([], returncode=-1, stdout="TIMEOUT")


def part_of(result):
    """The additionalContext, or "" when the hook printed no JSON."""
    try:
        return context_of(result)
    except (ValueError, KeyError):
        return ""


def write_bytes_exactly(name, size):
    """A file of exactly `size` bytes holding one U+202E first."""
    head = RLO.encode("utf-8")
    return write_scratch(name, head + b"x" * (size - len(head)))


def payload_at(file_path, cwd=None, tool_name="Write"):
    body = {
        "hook_event_name": "PostToolUse",
        "tool_name": tool_name,
        "tool_input": {"file_path": file_path},
    }
    if cwd is not None:
        body["cwd"] = cwd
    return json.dumps(body)


def expect_silent(name, result):
    check(f"{name}: exit 0", result.returncode == 0, f"exit={result.returncode}")
    check(f"{name}: no output", result.stdout.strip() == "", result.stdout[:80])


def case_names_position_and_forms():
    path = write_scratch("one.md", f"first line\nab{RLO}SECRETWORD\n")
    result = run_with(payload_at(str(path)))
    check("one: exit 0", result.returncode == 0)
    context = part_of(result)
    check(
        "one: header",
        context.startswith(f"invisible characters in {path} (advisory, non-blocking)"),
        context[:120],
    )
    check("one: names the decoded escape", "backslash-u escape" in context)
    check(
        "one: the header is one line",
        context.splitlines()[0].endswith("arrives as the raw character:")
        if context
        else False,
        context[:200],
    )
    check("one: position", "  2:3 U+202E RIGHT-TO-LEFT OVERRIDE" in context, context)
    check("one: forms", "write each instead as:" in context and "chr(0x202E)" in context)
    check("one: never the file's text", "SECRETWORD" not in context, context)


BACKSLASH = chr(0x5C)
LSEP_FORMS = (
    f"  U+2028 LINE SEPARATOR — bash $'{BACKSLASH}xe2{BACKSLASH}x80{BACKSLASH}xa8', "
    f"perl {BACKSLASH}x{{2028}} (with -CS), JS/TS String.fromCodePoint(0x2028), "
    "Python chr(0x2028); in prose, U+2028"
)


def case_lines_at_line_feeds_only():
    path = write_scratch("lines.md", f"a{LSEP}b{RLO}\r\nc{RLO}\rd{RLO}\n")
    context = part_of(run_with(payload_at(str(path))))
    check("lines: U+2028 does not break a line", "  1:2 U+2028" in context, context)
    check("lines: a column after U+2028", "  1:4 U+202E" in context, context)
    check("lines: CR LF counts once", "  2:2 U+202E" in context, context)
    check("lines: a lone CR breaks nothing", "  2:5 U+202E" in context, context)
    check("lines: the exact forms line", LSEP_FORMS + "\n" in context + "\n", context)
    check(
        "lines: forms in order of first occurrence",
        0 <= context.find("  U+2028 LINE") < context.find("  U+202E RIGHT"),
        context,
    )


def case_forms_follow_first_occurrence():
    path = write_scratch("order.md", f"{RLO}x{LSEP}\n")
    context = part_of(run_with(payload_at(str(path))))
    check(
        "order: U+202E's forms before U+2028's",
        0 <= context.find("  U+202E RIGHT") < context.find("  U+2028 LINE"),
        context,
    )


def case_cap_at_twenty():
    path = write_scratch("many.md", "".join(f"x{RLO}\n" for _ in range(25)))
    context = part_of(run_with(payload_at(str(path))))
    check("cap: twentieth listed", "  20:2 U+202E" in context, context[-200:])
    check("cap: twenty-first not listed", "  21:2" not in context)
    check("cap: the rest counted", "  and 5 more" in context, context[-200:])
    check("cap: forms once per code point", context.count("chr(0x202E)") == 1)
    exact = write_scratch("twenty.md", "".join(f"x{RLO}\n" for _ in range(20)))
    context = part_of(run_with(payload_at(str(exact))))
    check("cap: exactly twenty, no count line", " more" not in context, context[-200:])


def case_relative_path_joins_cwd():
    write_scratch("rel.md", f"{RLO}\n")
    context = part_of(run_with(payload_at("rel.md", cwd=str(SCRATCH))))
    check("relative: joined to cwd", "  1:1 U+202E" in context, context)
    expect_silent(
        "relative: no cwd, even run from its folder",
        run_with(payload_at("rel.md"), cwd=str(SCRATCH)),
    )


def case_byte_order_mark():
    path = write_scratch("bom.md", f"{BOM}title\n")
    context = part_of(run_with(payload_at(str(path))))
    check("bom: reported at 1:1", "  1:1 U+FEFF" in context, context)


def case_emoji_sequence_is_silent():
    expect_silent(
        "emoji",
        run_with(payload_at(str(write_scratch("emoji.md", f"{TECHNOLOGIST}\n")))),
    )


def case_gates_are_silent():
    clean = write_scratch("clean.md", "plain text\n")
    expect_silent("clean file", run_with(payload_at(str(clean))))
    at_cap = write_bytes_exactly("cap.md", 1_048_576)
    check(
        "exactly 1 MiB is read",
        "  1:1 U+202E" in part_of(run_with(payload_at(str(at_cap)))),
    )
    over = write_bytes_exactly("over.md", 1_048_577)
    expect_silent("one byte over 1 MiB", run_with(payload_at(str(over))))
    nul = write_scratch("nul.md", (RLO + "\0").encode("utf-8"))
    expect_silent("NUL byte", run_with(payload_at(str(nul))))
    bad = write_scratch("bad.md", RLO.encode("utf-8") + bytes([0xFF]))
    expect_silent("invalid UTF-8", run_with(payload_at(str(bad))))
    expect_silent("a directory", run_with(payload_at(str(SCRATCH))))
    expect_silent("missing", run_with(payload_at(str(SCRATCH / "nope.md"))))
    expect_silent("a device", run_with(payload_at("/dev/null")))
    fifo = SCRATCH / "fifo"
    os.mkfifo(fifo)
    expect_silent("a FIFO, without blocking", run_with(payload_at(str(fifo))))


def case_both_parts_join():
    project = pathlib.Path(tempfile.mkdtemp(prefix="advisory-project-"))
    TEMP_DIRS.append(project)
    (project / "AGENTS.md").write_text(f"x{RLO}\n", encoding="utf-8")
    result = run_with(payload_at(str(project / "AGENTS.md")), checker, project)
    context = part_of(result)
    check("both: invisible part first", context.startswith("invisible characters in"))
    check("both: then the findings", "\n\ngovernance checker findings for AGENTS.md" in context)
    check("both: the finding", "something stale" in context)


def case_one_relay_failing_keeps_the_other():
    project = pathlib.Path(tempfile.mkdtemp(prefix="advisory-project-"))
    TEMP_DIRS.append(project)
    (project / "AGENTS.md").write_text(f"x{RLO}\n", encoding="utf-8")
    broken_checker = make_fixture_checker("", exit_code=9)
    result = run_with(payload_at(str(project / "AGENTS.md")), broken_checker, project)
    check("independent: invisible part survives", "  1:2 U+202E" in part_of(result))
    # relay 1 has nothing to read (a directory); relay 2 still relays
    other = pathlib.Path(tempfile.mkdtemp(prefix="advisory-project-"))
    TEMP_DIRS.append(other)
    (other / "AGENTS.md").mkdir()
    context = part_of(run_with(payload_at(str(other / "AGENTS.md")), checker, other))
    check("independent: findings without relay 1", "something stale" in context, context)
    check("independent: no invisible part", "invisible characters" not in context)


def case_hook_without_module():
    """A copy of the advisory with no invisible_characters beside it: relay 1
    gives no part, relay 2 still relays, exit 0."""
    alone = pathlib.Path(tempfile.mkdtemp(prefix="advisory-alone-"))
    TEMP_DIRS.append(alone)
    shutil.copy(HOOK, alone / "governance-advisory.py")
    project = pathlib.Path(tempfile.mkdtemp(prefix="advisory-project-"))
    TEMP_DIRS.append(project)
    (project / "AGENTS.md").write_text(f"x{RLO}\n", encoding="utf-8")
    result = run_with(
        payload_at(str(project / "AGENTS.md")),
        checker,
        project,
        hook=alone / "governance-advisory.py",
    )
    context = part_of(result)
    check("alone: exit 0", result.returncode == 0, f"exit={result.returncode}")
    check("alone: findings relayed", "something stale" in context, context)
    check("alone: no invisible part", "invisible characters" not in context)


INVISIBLE_CASES = [
    case_names_position_and_forms,
    case_lines_at_line_feeds_only,
    case_forms_follow_first_occurrence,
    case_hook_without_module,
    case_cap_at_twenty,
    case_relative_path_joins_cwd,
    case_byte_order_mark,
    case_emoji_sequence_is_silent,
    case_gates_are_silent,
    case_both_parts_join,
    case_one_relay_failing_keeps_the_other,
]
print("INVISIBLE: relay 1 cases")
for invisible_case in INVISIBLE_CASES:
    invisible_case()

def clean_up():
    for fixture in FIXTURE_FILES:
        try:
            os.unlink(fixture)
        except OSError:
            pass
    for temp_dir in TEMP_DIRS:
        shutil.rmtree(temp_dir, ignore_errors=True)


if failures:
    print(f"\n{len(failures)} failing: {failures}")
    sys.exit(1)
print("\nall governance-advisory cases pass")
