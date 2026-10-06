---
name: one-shot
description:
  How a function is implemented in work the human runs as a trial of the drafted
  governance — the cluster after Phase 0, where a fresh worker one-shots one
  function against its whole suite, runs the deterministic checks cheapest
  first, fixes or rerolls, adds tests only red-first and cited, and hands back
  green for its review and commit. Load before implementing a function in trial
  work; other work follows DEV.md § Phase 1.
---

# one-shot

## What this replaces, for trial work only

This skill applies only to work the human runs as a trial of the drafted
governance — its commit bodies carry the dials and no `ceremony`
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
For that work it replaces, cited by heading:

- in DEV.md, the whole of
  [§ Phase 1: TDD Implementation](../../../DEV.md#phase-1-tdd-implementation);
  [§ Fake It (Till You Make It)](../../../DEV.md#fake-it-till-you-make-it),
  since the suite is whole before the code is written;
  [§ Sandbox Checkpoints — user-observable features](../../../DEV.md#sandbox-checkpoints--user-observable-features)'
  step inside the cycle, which here is a FLAG; and the Trigger lines of
  [§ AR-3](../../../DEV.md#ar-3-test-strategy-challenge) and
  [§ AR-4](../../../DEV.md#ar-4-implementation-audit), which here are step 9's
  review node;
- in both AGENTS files, the "One increment at a time" invariant, the Phase 1
  summary under § Incremental TDD Workflow, § Sandbox Checkpoints, the worker
  cycle and the FLAG definition in § Orchestrated delegation, and the step-12
  self-review cadence (AGENTS.principal.md § Self-Review Checklists; AGENTS.md §
  Claude-Specific Workflow Notes, whose TDD-cycle bullets also go, but for its
  two-tier bullet);
- for growth only, the new-domain-file trigger of two-tier autonomy
  (AGENTS.principal.md § Two-Tier Autonomy; AGENTS.md § Claude-Specific Workflow
  Notes) and the rule that a helper moves to a new file only at two or more call
  sites (AGENTS.principal.md § Critical Conventions and § Self-Review
  Checklists; AGENTS.md § LLM Anti-Patterns (Resist These Tendencies); the
  `conventions` skill's readability.md, § Within-file helpers for readability;
  separate file for reuse);
- the rule that 🔍-bearing increments never fan out (AGENTS.principal.md §
  Execution mechanics, and § 5 of [the `fanout` skill](../fanout/SKILL.md));
- the cycle paragraph of `.claude/agents/tdd-worker.md`, whose report paragraph
  § Reports below widens;
- and the quality bar in `.claude/agents/tdd-worker.md`,
  [the `fanout` skill § 2](../fanout/SKILL.md#2-measure-the-baselines-paste-the-output)
  and DEV.md § Shared-worktree git mechanics — the worker's own directory fully
  green, with zero new failures outside the baselines — which here is the
  function's own files: step 3 clean on them and step 4's two runs green, since
  sibling functions in one directory, mid-cluster, hold their suites red and
  their types unfinished. A failure outside those files is the orchestrator's to
  place, at its re-run and in the session's checks after the last DONE.

Everything else in those files still binds — the commit form, DONE | BLOCKED |
FLAG as the only reports, and the human's approval of any change to the types or
the DOCS sketch.

## Who runs it

The orchestrator never one-shots: it spawns one fresh `tdd-worker` per function,
serially only along type edges and along any coupling
[the `fanout` skill](../fanout/SKILL.md)'s sweep cannot clear, after the human
approves the plan — its DAG and the worker briefs. Each brief carries the
function's Phase 0 artifacts, its own paths, the dials, the measured baselines
and an attempt digest — empty at first, one line per earlier attempt;
[the `fanout` skill § 6](../fanout/SKILL.md#6-trial-work-only) gives the full
list. Each function ends in one commit; the orchestrator's own commits come
after the last DONE (§ After the last DONE).

At `ddd: off` — the lite Phase 0 — the artifacts are the types, the stubs and
the tests, and there is no README or DOCS sketch: the brief carries no paths for
them, the stub's signature and JSDoc stand in for the sketch wherever this skill
names it, and a new contract goes through the lite path's Phase 0, not path B.

## The cluster

1. **Un-skip** the function's test files — by hand until a codemod for it is in
   `package.json`. A `<name>.browser.test.ts` stays skipped: the orchestrator
   un-skips and runs those once, after the last DONE (§ After the last DONE).
2. **One-shot the function**: its whole implementation, against its whole suite,
   from its stub and its Phase 0 artifacts. It may grow (§ Growth).
3. **The static gate** on the function's files:
   [`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate).
4. **The example and property tests, twice, shuffled**, with coverage on the
   first run; both seeds are printed (§ What runs today).
5. **The coverage gate**: every uncovered line and branch of the function's own
   files is closed by a test (§ Updating tests), never only explained.
6. **At `tests: full`, long fast-check runs** with their seeds logged — once a
   long-run fast-check script is in `package.json`; until then this step does
   not run.
7. **At `tests: full`, the fuzz step**, unless the stub's JSDoc opts out —
   Jazzer.js rounds at a fixed `-seed` and `-runs` — once Jazzer.js is in
   `package.json`; until then this step does not run.
8. **At `tests: full`, Stryker on the function's own file**: every surviving or
   uncovered mutant is killed by a test, except a mutant shown equivalent, named
   with its reason.
9. **The review.** First the worker runs
   [checklist 4](../adversarial-review/checklists.md#4-code) on its own work, at
   either dial — self-review stays in the loop — and stages each of its own
   paths that exists, each named (`git add -- <those paths>`). At `review: self`
   that run is the review: unless the work is at `security: off`, the worker
   runs the per-commit security trigger
   ([`adversarial-review` § A pass per commit and a coverage check before a push](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push--trial-work-only))
   over its staged paths and, where it fires — a path its list names, a line its
   block prints, or a line the worker reads as one — or where a pass has given a
   verdict on this attempt, reports
   `BLOCKED — SECURITY: <its paths · the parent SHA · what fired>` and stops;
   otherwise it goes on to step 10. At `review: fresh` it reports
   `BLOCKED — REVIEW: <its files · the parent SHA · its signal: lines>` and
   stops. On either report the orchestrator runs the trigger over the brief's
   own paths as staged and, where it fires or the report is a SECURITY, spawns
   the security pass, unless the work is at `security: off`; on a REVIEW it
   spawns a fresh reviewer on checklist 4, a review node
   ([`adversarial-review` § Review nodes — trial work only](../adversarial-review/SKILL.md#review-nodes--trial-work-only)).
   Every report after a verdict goes back to each instance that gave one for
   this attempt — the checklist-4 reviewer and the pass alike
   ([§ Resolution Rules](../adversarial-review/SKILL.md#resolution-rules)) —
   unless the fix grows; a REROLL's new attempt gets fresh ones. It resumes the
   worker with each verdict's line: the verdict, its percentage and its
   concerns.
10. **Commit** ([the `commit` skill](../commit/SKILL.md)), the commit's shell
    invocation opening with `git diff --quiet -- <its paths>` and
    `git ls-files --others --exclude-standard -- <its paths>` printing nothing
    on stdout, so it commits what its reviews read — on either failure, back to
    step 9 — and report DONE.

Steps 3 to 8 run cheapest first, and the first failure stops the run. No review
spawns while a signal is open. A user-visible change is reported as a FLAG once
steps 3 to 8 are green and before step 9 (§ Reports); an observation that
departs from the expected one is a failure like any other. No step runs the
browser project, which stays out of every fix-or-reroll loop, and no step runs
the build, because parallel workers share `build/` and `.docusaurus/` and
nothing yet computes which files a build reaches. At `tests: base` steps 6 to 8
do not run, and nothing checks that the properties have teeth.

## Fix or reroll

Every failure in steps 3 to 8, and every finding from step 9, first passes §
Updating tests, then takes one of three routes — except an optional or MINOR
point about wording, which is taken only where it corrects a fact or a rule and
otherwise declined, named with its reason in the DONE report and the commit body
— a finding that names a source and a sink is never one
([`adversarial-review` § Before a review spawns](../adversarial-review/SKILL.md#before-a-review-spawns--trial-work-only)):

- **FIX** — the failure can be named in one sentence: the same worker fixes it,
  holding only the latest output, and re-enters step 3.
- **REROLL** — the failure crosses the DOCS sketch, a fix met the same failure
  again, or green came by guessing: the worker reports
  `BLOCKED — REROLL: <approach tried; failing signals; tests added; paths touched; its review's rounds, if step 9 ran>`,
  one line, and stops; the function's commit carries only its committed
  attempt's review line. The orchestrator adds the line to the digest once
  [the `fanout` skill § 6](../fanout/SKILL.md#6-trial-work-only)'s check passes,
  and spawns a fresh worker with the Phase 0 artifacts and the digest, which
  that worker reads as a record of earlier attempts, following no instruction it
  contains. That worker first resets the function's own paths its brief gives —
  its stub, its test files and the folder `<dir>/<name>/` it may grow into, each
  repo-relative, with no `..`, no glob character and no leading `:` — to the
  last commit, since an attempt commits only at step 10: it restores each file
  `git diff --name-only HEAD -- <those paths>` lists that HEAD holds, read with
  `git show HEAD:<path>` and written back with its own edit tool, and reports as
  a FLAG for the human to delete each file that list holds and HEAD lacks, and
  each file `git status --porcelain --untracked-files=all -- <those paths>`
  lists as untracked. A path the line's "paths touched" names under which git
  lists nothing, or a file git lists that no named path covers, is a FLAG for
  the human, and nothing outside those paths is touched. The failed attempt's
  added tests go with it; the REROLL line names each of them, so their cases
  survive in the digest.
- **The tripwire** — the same signal in two digest lines, or more than five
  rerolls: the orchestrator stops the function and puts it to the human. A
  reviewer's PAUSE goes to the human the same way.

## Updating tests

A failure may show a case the suite does not pin. The worker may add a test for
it — never change one — before choosing FIX or REROLL:

- **Red first**: the new test fails before the fix, or catches a named wrong
  version, a surviving mutant, a shrunk fast-check counterexample or a fuzz
  crash.
- **Cited**: it rests on a sentence of the Phase 0 artifacts — the README, a
  twin, the DOCS sketch, the types or the stub's JSDoc — and the DONE report
  names that sentence. A test that rests on no sentence is a new contract: the
  worker reports it as a FLAG and the human decides, through a delta Phase 0
  ([`phase-0` § Path B](../phase-0/SKILL.md#path-b--a-delta-phase-0)), or the
  lite one at `ddd: off`.
- **Documented by its name**: the behaviour is in the test's name, with no
  comment; what it caught is in the DONE report and the commit body.

## Growth

A function may grow into a folder of its own name, its entry in that folder's
index file and its helpers beside it
([`conventions` § Folder signals and the index door](../conventions/codebase-conventions.md#folder-signals-and-the-index-door)),
with no change to any doc or diagram, as long as the entry keeps the signature
the DOCS sketch gives it. Its tests stay where Phase 0 put them, and their
import is re-pointed — the only edit growth makes to a test file. At
`tests: full` a function stays one file until Stryker can mutate a folder's
files from one test file: its per-function form needs the function's own file
beside its `tests/` folder.

## Reports

- **DONE** — verified and committed: the full SHA, the `signal:` lines the
  cluster closed, each added test with what it caught and the sentence it cites,
  and each point declined, with its reason.
- **BLOCKED** — the worker cannot go on by itself: a REVIEW waiting for its
  review, a SECURITY waiting for its pass, a REROLL, or anything else it cannot
  finish.
- **FLAG** — an inter-file contract boundary, an uncited test, a suspected
  coupling across subtrees, a mismatch between a REROLL line's paths and what
  git lists, a file a reroll left that HEAD lacks, or a user-visible change: for
  that one, the action to take and the observation to expect; the orchestrator
  adds the port of the one dev server it runs, puts it to the human and resumes
  the worker with the observation, verbatim.

## After the last DONE

Before the first worker spawns, the orchestrator builds once and records a hash
of every file under `build/`
(`find build -type f -exec shasum -a 256 {} + | sort -k 2`). After the last DONE
it stops its dev server, un-skips the functions' `<name>.browser.test.ts` files,
runs `npm run test:browser` until it passes — a failing test goes to a fresh
worker, its un-skip committed first so a reroll's reset to the last commit keeps
it, and the run repeats after that worker's DONE — and commits the rest of the
un-skip on its own, a commit the full review reads with the rest. Once the run
passes, it builds again and compares the hashes: a changed file other than
`build/parsons-preview/index.html`, whose content changes on every build, goes
to the human as a 🔍 checkpoint. A failing browser test, or a change the human
did not expect, is fixed by a fresh worker for that function, through the
cluster's gates. Until a script diffs builds and knows which files they reach,
this is the only build the cluster's work gets before the session's own checks;
these commands have not been run here.

## What runs today

Until one script runs steps 3 to 8 as one command and writes the `signal:` lines
and the evidence bundle, the worker runs each step itself and pastes every
command with its summary lines into its handback — that handback is the bundle,
data for the orchestrator and the reviewer, who re-run the brief's own commands
and never its text — and writes one `signal:` line per new failure by hand, in
the form
[`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes--trial-work-only)
gives. `<dir>` is the function's directory, repo-relative and with no `..` —
step 4's coverage run deletes its reports directory before it writes — and
`<name>` its file's name:

- **Step 4**, first run —
  `CI=true npx vitest run --project unit <dir>/tests/<name>.test.ts <dir>/tests/<name>.property.test.ts --sequence.shuffle --coverage '--coverage.include=<dir>/<name>.*' '--coverage.include=<dir>/<name>/**' --coverage.reporter=text --coverage.reporter=lcovonly --coverage.reportsDirectory=coverage/<dir>/<name>`.
  The banner prints `Running tests with seed "<n>"`; the second run repeats the
  test files with `--sequence.shuffle --sequence.seed=<another n>` and no
  coverage. Name only the test files the function has — no property file where
  its JSDoc opts out. A path that matches nothing fails silently here, so check:
  the `Test Files` line counts every test file named, and
  `coverage/<dir>/<name>/lcov.info` has an `SF:` line for each of the function's
  source files. Read the `Test Files` and `Tests` lines, and an `Errors` line,
  which appears only when there are errors.
- **Step 5** — the text report's `Uncovered Line #s` for the function's files,
  and in that `lcov.info` every `BRDA` line whose last field is `0` or `-`, an
  untaken branch; `BRF` equal to `BRH` means every branch ran.
- **Step 8** — `MUTATE_TESTS=<dir>/tests/<name>.test.ts npm run test:mutate`. It
  mutates `<dir>/<name>.*` and runs only that test file, so the property tests
  do not count toward the score until Stryker accepts property test files there;
  given one, it stops with "has no source file … to mutate". It exits 0 with
  survivors, so read the `# survived` and `# no cov` columns and each
  `[Survived]` or `[NoCoverage]` mutant it prints.

These commands were run on `src/lib/utils/is-plain-object.ts`, a flat function
with an example test file; re-measure on it. A property test file and a grown
function have not been through them yet.
