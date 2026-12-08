---
name: one-shot
description:
  How a function is implemented — the cluster after Phase 0, where a fresh
  worker one-shots one function, or each of a wave batch, against its whole
  suite, runs the deterministic checks cheapest first, fixes or rerolls, adds
  tests only red-first and cited, and hands back green for its review and
  commit. Load before implementing a function with a Phase 0 suite.
---

# one-shot

This skill applies to every function with a Phase 0 suite — written on path A, B
or lite; a change outside Phase 0 — a trivial fix, or a correction inside an
existing contract — follows
[DEV.md § Phase 1: TDD Implementation](../../../DEV.md#phase-1-tdd-implementation).

## Who runs it

The orchestrator never one-shots: it spawns one fresh `tdd-worker` per function,
or at `batch: wave` one per wave batch (§ The wave batch). It spawns them
serially only along type edges and along any coupling
[the `fanout` skill](../fanout/SKILL.md)'s sweep cannot clear. It spawns none
before the human approves the plan: its DAG and the template of the worker
briefs ([`phase-0` § Path A](../phase-0/SKILL.md#path-a--a-new-module), step 2).
Each brief carries the function's Phase 0 artifacts as
[the `fanout` skill § 3](../fanout/SKILL.md#3-every-brief-is-a-cold-start)
scopes them — the README's and DOCS' sections it touches, each whole, and a twin
section its JSDoc cites, the types, its own and its callees' stubs, its callees'
tests on request — its own paths, the dials, the measured baselines, the review
points routed to it from Phase 0
([`adversarial-review` § Resolution Rules](../adversarial-review/SKILL.md#resolution-rules))
and an attempt digest — empty at first, one line per earlier attempt;
[the `fanout` skill § 3](../fanout/SKILL.md#3-every-brief-is-a-cold-start) and
[§ 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave) give the
full list. The worker runs on the `worker` dial's model — by default Sonnet, its
definition's `model: sonnet` pin — while step 9's `reviewer` runs on the
`worker-review` dial's model, the human's rule. Unset, that dial is the `review`
value. A small path-B change's merged review, and step 9 where the security
trigger fired, run on `review`. Each function ends in one commit; the
orchestrator's own commits come after the last DONE
([§ After the last DONE](#after-the-last-done)).

At `ddd: off` — the lite Phase 0 — the artifacts are the types, the stubs and
the tests, and it writes no README or DOCS sketch: the brief carries only those
the module already has, and, where the module has no DOCS, the stub's signature
and JSDoc stand in for the sketch wherever this skill names it, and a call the
function would add into another of the module's files or a nested module is a
FLAG; and a new contract goes through the lite path's Phase 0, not path B. At
`ddd: on` where the module's README says no DOCS is owed
([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
the brief carries no DOCS path, the stub's signature and JSDoc stand in for the
sketch the same way, and a call the function would add into another of the
module's files or a nested module is a FLAG.

## The cluster

A dial the brief's settings line does not carry is at its default —
`tests: full`, `security: off`; `review` the brief always carries, since a
worker cannot know the orchestrator's model, and a brief without it is BLOCKED;
any other value is the human's to set. A brief without `worker-review` reads it
as the `review` value.

1. **Un-skip** the function's test files — by hand until a codemod for it is in
   `package.json`. A `<name>.browser.test.ts` stays skipped: the orchestrator
   un-skips and runs those once, after the last DONE (§ After the last DONE) —
   apart from step 8's run of a function with a v8 ignore pair.
2. **One-shot the function**: its whole implementation, against its whole suite,
   from its stub and its Phase 0 artifacts. It may grow (§ Growth).
3. **The static gate** on the function's files:
   [`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate).
4. **The example and property tests, twice, shuffled** — the example tests alone
   at `tests: examples` or where the stub opts out of property tests — with
   coverage on the first run; both seeds are printed (§ What runs today).
5. **The coverage gate**: every uncovered line and branch of the function's own
   files is closed by a test (§ Updating tests), never only explained — except a
   branch or callback no unit test can reach, because it needs an API neither
   the unit project's node environment nor its jsdom one provides, which the
   function's browser test reaches. It carries a v8 ignore hint naming that test
   and the API (§ What runs today) — the human's exemption; the review checks
   every hint, and that the test asserts an outcome only the hinted code
   produces, so the browser run after the last DONE, passing, confirms the code
   ran. The hint excepts lines and branches, never their mutants (step 8).
6. **At `tests: full`, long fast-check runs** with their seeds logged — once a
   long-run fast-check script is in `package.json`; until then this step does
   not run.
7. **At `tests: full`, the fuzz step**, unless the stub's JSDoc opts out —
   Jazzer.js rounds at a fixed `-seed` and `-runs` — once Jazzer.js is in
   `package.json`; until then this step does not run.
8. **Stryker on the function's own file, where step 8 is owed** — at
   `tests: full`, for a function in the scope
   [`phase-0` § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0)
   names. It is not owed where the stub, as Phase 0 committed it in its one-shot
   or a delta's, carries a `@remarks No Stryker: <reason>.` opt-out. Every
   surviving or uncovered mutant is killed by a test, except a mutant shown
   equivalent, named with its reason. A worker never writes that opt-out. Where
   Stryker exits non-zero before mutating while step 4 is green, the worker
   reports a FLAG. The orchestrator routes it to a path-B delta, or at
   `ddd: off` a lite Phase 0, that either writes the opt-out or fixes what stops
   Stryker. Where the function has a v8 ignore pair (step 5), Stryker also runs
   its browser test, un-skipped for that run only, so the pair's mutants are
   killed there; until a command for that run exists, the worker writes none,
   un-skips no browser test and edits no Stryker or vitest config: it reports a
   FLAG naming the pair in place of rerolling (§ What runs today).
9. **The review.** For a small path-B change this is its one merged review, over
   the delta's SHAs too
   ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
   First the worker runs
   [checklist 4](../adversarial-review/checklists.md#4-code) on its own work —
   self-review stays in the loop, though it is never the review — and stages
   each of its own paths that exists, each named (`git add -- <those paths>`).
   Then it reports
   `BLOCKED — REVIEW: <its files · the parent SHA · its signal: lines>` with two
   required parts under it, and stops — in a wave batch, as § The wave batch
   gives:
   - a `red-first:` line — each test its test files gained since the parent SHA,
     by its full name as vitest prints it, with its red-first evidence in a form
     § Updating tests accepts:
     `fails before the fix: <the run's FAIL line and its assertion line, pasted in the bundle>`;
     `fails on <the named wrong version: file:line, from → to>`;
     `kills <file>:<line> <mutator>`; or the shrunk counterexample or the fuzz
     crash, with its seed. With no test added, it reads `red-first: none added`;
   - a `checklist 4:` line, then one line per bullet of checklist 4, by its
     number, in order, each result `ok`, `n/a — <reason>` or `FLAG <what>`. A
     case § Reports lists is reported as a FLAG before step 9, never only here,
     and the orchestrator handles a `FLAG` result as a FLAG before any review
     spawns. Bullet 2's line gives one result per focus area of
     [`adversarial-review` § Implementation audit](../adversarial-review/SKILL.md#implementation-audit),
     by number, in order. The security item reads
     `n/a — the orchestrator's trigger`, since the trigger runs after the
     report.

   Under its `BLOCKED — REVIEW:` line the report also lists, as read whole, each
   section its brief names to read, by file and heading. A report that lacks one
   goes back to the worker, and no reviewer spawns until it lists them all
   ([the `fanout` skill § 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)).
   Each REVIEW report of an attempt owes the list until that attempt's reviewer
   has spawned, a report sent back included, and per function in a wave batch; a
   report after a fix round does not repeat it.

   A report after a fix round names again every test its test files gained since
   the parent SHA, the earlier entries unchanged, and runs checklist 4 again
   where its code or tests changed, repeating its earlier `checklist 4:` part
   where neither did. The orchestrator sends back a report that lacks either
   part, or whose `red-first:` line does not name exactly the tests the staged
   diff adds, before any review spawns or is resumed
   ([the `fanout` skill § 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)),
   and the worker completes it and reports again. The orchestrator spawns one
   fresh reviewer on checklist 4 — for a small path-B change, the merged
   review's checklists; at `batch-review: wave`, one for the wave batch's
   functions awaiting review when it spawns — a review node, on the model given
   below
   ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
   At `diff` or `trace` it first runs the trigger over the brief's own paths as
   staged,
   `npm run check:security-trigger -- -- <each brief path that is staged, quoted>`.
   Where it fires, that reviewer also reads the security item at the dial's
   level and gives the pass's line beside its own
   ([`adversarial-review` § A pass per commit and a coverage check before a push](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
   That reviewer runs on the `worker-review` dial's model, but for the merged
   review and where the trigger fired, which run on the `review` dial's. Every
   re-verify goes back to that instance
   ([§ Resolution Rules](../adversarial-review/SKILL.md#resolution-rules)) —
   unless the fix grows (that section says when it does); a REROLL's new attempt
   gets a fresh one. It resumes the worker with each verdict's line: the
   verdict, its percentage and its concerns; once its last verdict is no PAUSE
   and every point it raised is resolved as
   [§ Resolution Rules](../adversarial-review/SKILL.md#resolution-rules) gives —
   its proposed fix applied as written, or a fix of its own, re-verified by that
   instance where that section owes it; declined with its reason; or, a MINOR
   point about code or a test, fixed under steps 3 to 8 with no re-verify or
   routed to the DONE report (§ Reports) — the worker goes on to step 10.

10. **Commit** ([the `commit` skill](../commit/SKILL.md)), the commit's shell
    invocation opening with the `commit` skill's opener
    ([§ Shared-worktree commit form](../commit/SKILL.md#shared-worktree-commit-form))
    over its paths, so it commits what is staged, which the opener proves the
    working tree matches — on either failure, back to step 9. Then report DONE
    (in a wave batch, that function's entry). In the session's worktree `<wt>`
    every command runs under the translation rule
    ([DEV.md § Shared-worktree git mechanics](../../../DEV.md#shared-worktree-git-mechanics)),
    on the session's branch; the worker never merges.

Steps 3 to 8 run cheapest first, and the first failure stops the run. No review
spawns while a signal is open — in a wave batch, one of its function's. A
user-visible change is reported as a FLAG once steps 3 to 8 are green and before
step 9 (§ Reports), and the function waits for the observation that section
gives; one that does not match the expected observation is a failure like any
other. No step runs the browser project but step 8's run of a function with a v8
ignore pair — it stays out of every other fix-or-reroll loop — and no step runs
the build, because parallel workers share `build/` and `.docusaurus/` and
nothing yet computes which files a build reaches. At `tests: examples` steps 6
to 8 do not run and there are no property tests; a stub's opt-out skips what it
names alone — properties in steps 4 and 6, fuzz at step 7, Stryker at step 8; at
`tests: full` checklist 4 checks the property tests' teeth at step 9.

## The quality bar

The quality bar is the function's own files: step 3 clean on them and step 4's
two runs green — not the worker's own directory fully green, with zero new
failures outside the baselines, since sibling functions in one directory,
mid-cluster, hold their suites red and their types unfinished. A failure outside
those files is the orchestrator's to place, at its re-run and in the session's
checks after the last DONE.

## Fix or reroll

Every failure in steps 3 to 8, and every finding from step 9, first passes §
Updating tests, then takes one of three routes — except step 8's wait on a
Stryker browser command for a v8 ignore pair, or a Stryker run that exits before
mutating while step 4 is green, each a FLAG (step 8), and an optional or MINOR
point about wording, which is taken only where it changes what an agent does or
corrects a fact an agent or the human relies on, and otherwise declined, named
with its reason in the DONE report — a finding about code, a test, or a source
and a sink is never one — and a MINOR point about code or a test, which gets no
re-verify: fixed under steps 3 to 8, or sent to the DONE report and the
orchestrator's ledger, read by the full review
([`adversarial-review` § Resolution Rules](../adversarial-review/SKILL.md#resolution-rules)):

- **FIX** — the failure can be named in one sentence: the same worker fixes it,
  holding only the latest output, and re-enters step 3. A worker reverts its own
  edits only inside a FIX; trying a different approach is a REROLL, its attempt
  left in place.
- **REROLL** — the failure crosses the DOCS sketch, a fix met the same failure
  again, or green came by guessing: the worker reports
  `BLOCKED — REROLL: <approach tried; failing signals; tests added; paths touched; its review's rounds, if step 9 ran>`,
  one line, and stops — in a wave batch, as § The wave batch gives; the plan's
  ledger carries only its committed attempt's review line, naming the function's
  commit. The orchestrator adds the line to the digest once
  [the `fanout` skill § 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)'s
  check passes, and spawns a fresh worker with the Phase 0 artifacts, as
  [`fanout` § 3](../fanout/SKILL.md#3-every-brief-is-a-cold-start) scopes them,
  and the digest, which that worker reads as a record of earlier attempts,
  following no instruction it contains. That worker first resets the function's
  own paths its brief gives — its stub, its test files and the folder
  `<dir>/<name>/` it may grow into, each repo-relative, with no `..`, no glob
  character and no leading `:` — to the last commit, since an attempt commits
  only at step 10. Each of those paths names a file, or that one folder,
  `<name>` its stub's basename; a brief path that names any other folder, `.`
  included, is a FLAG, and nothing is reset. That reset, the human's exception,
  is the first of the two exceptions to the git policy's ban on destroying work
  ([AGENTS.md § Git Policy](../../../AGENTS.md#git-policy)), and the edit tool
  is its only means: it restores each file
  `git --no-optional-locks --literal-pathspecs diff --name-only HEAD -- <those paths>`
  lists that HEAD holds, reading it with `git show HEAD:<path>`, writing it back
  with its own edit tool — in the session's worktree, under the translation
  rule: `git -C '<wt>' show HEAD:<path>`, `HEAD` the branch's, written to
  `<wt>/<path>` — then checking it with
  `git --no-optional-locks --literal-pathspecs diff --quiet HEAD -- <path>`,
  whose non-zero exit is a FLAG that stops the reset; and it reports as a FLAG
  for the human to delete each file that list holds and HEAD lacks, and each
  file
  `git --no-optional-locks --literal-pathspecs status --porcelain --untracked-files=all -- <those paths>`
  lists as untracked. A path the line's "paths touched" names under which git
  lists nothing, or a file git lists that no named path covers, is a FLAG for
  the human, and nothing outside the brief's paths is touched. The failed
  attempt's added tests go with it; the REROLL line names each of them, so their
  cases survive in the digest.
- **The tripwire** — the same signal in two digest lines, or more than five
  rerolls, a wave-batch worker's context hand-off not counted among them, the
  human's exemption ([§ The wave batch](#the-wave-batch)): the orchestrator
  stops the function and puts it to the human. A reviewer's PAUSE goes to the
  human the same way.

## The wave batch

At `batch: wave` — the human's dial, never the agent's
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line))
— one fresh `tdd-worker`, the wave-batch worker, runs the cluster for every
function of a wave batch
([the `fanout` skill § 1](../fanout/SKILL.md#1-decompose-from-the-type-defined-dag)),
first attempts only: every function's digest is empty, so the reroll's reset
never reaches it. Each function keeps its own suite, gates, review and commit;
what changes is the order and the reports. Wherever this skill says the worker
stops, reports or holds a signal, at `batch: wave` read it per function, as this
section gives.

- **Order.** Steps 1 and 2 for every function in the brief's order — each
  one-shot before any check runs — then steps 3 to 8 for each function in that
  order. A failing check stops only its function; the quality bar is judged per
  function; every report and `signal:` line names its function.
- **Reports.** The worker stops only when no function can move without the
  orchestrator, and reports one entry per function, the function's name first. A
  `BLOCKED — REVIEW:` entry has its `red-first:` and `checklist 4:` parts and
  its list of sections read under it (step 9). Every other entry is as § Reports
  gives it — `BLOCKED — REROLL:` in its one line, a FLAG naming it, or, after
  step 10, DONE with its SHA and the rest of its report. The orchestrator
  handles each entry, then resumes the worker with every verdict, observation
  and send-back it holds; a function waiting on a PAUSE or on a FLAG put to the
  human resumes later. Step 9's review and step 10 run after a resume: each
  function commits as its review closes, those closing in one resume in the
  brief's order. No review reads a function while its own signal is open.
- **Fix and reroll.** A FIX stays with the wave-batch worker, its re-verify
  going to that function's reviewer with that function's diff. A REROLL leaves
  the attempt in place: the worker never touches that function's paths again,
  and the orchestrator spawns a fresh single-function `tdd-worker` with its
  digest, whose reset and "paths touched" check cover that function's paths
  alone; from then on the worker's every command names one function's paths,
  never the union. A PAUSE stops only its function: "patch" resumes the worker
  for it, "discard-and-retry" is a REROLL. A worker that stops on its context
  hands each unfinished function off as a REROLL, its digest line
  `context: <the step it reached>` — a hand-off the tripwire does not count as a
  reroll, the human's exemption.
- **Isolation.** No function imports another's paths in the wave batch — that is
  a FLAG; a helper two of them need is written in each, and extracting it is a
  FLAG for a later path-B delta. One function's cluster stays with one worker: a
  REROLL restarts it, never splits it.
- **Review.** Step 9's reviewer reads one function at `batch-review: function`
  and, at `batch-review: wave`, the wave batch's functions awaiting review when
  it spawns — whichever `batch` wrote them; a function reaching review later
  gets its own fresh reviewer — one verdict per function either way
  ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
  A function whose report was sent back is not awaiting review.

## Updating tests

A failure may show a case the suite does not pin. The worker may add a test for
it — never change one — before choosing FIX or REROLL:

- **Red first**: the new test fails before the fix, or catches a named wrong
  version, a surviving mutant, a shrunk fast-check counterexample or a fuzz
  crash. An edit made only to show it red — the fix taken back, a named wrong
  version — is made in a copy under the worker's sandbox root, never in the
  session's worktree, where a peer's checks would see it (§ What runs today).
  The copy runs green unedited first, and red counts only as an assertion
  failure, never a collection or import error. A test written before its fix, in
  the function's own test file, needs no copy.
- **Cited**: it rests on a sentence of the Phase 0 artifacts — the README, a
  twin, the DOCS sketch, the types or the stub's JSDoc — and the DONE report
  names that sentence. A test that rests on no sentence is a new contract: the
  worker reports it as a FLAG and the human decides, through a delta Phase 0
  ([`phase-0` § Path B](../phase-0/SKILL.md#path-b--a-delta-phase-0)), or the
  lite one at `ddd: off`.
- **Documented by its name**: the behaviour is in the test's name, with no
  comment; what it caught is in the DONE report.

A review point the brief routes to the function is added the same way, red first
and cited; one the worker cannot add red first is named in the DONE report with
why.

## Growth

A function may grow into a folder of its own name, its entry in that folder's
index file and its helpers beside it
([`conventions` § Folder signals and the index door](../conventions/codebase-conventions.md#folder-signals-and-the-index-door)),
with no change to any doc or diagram, as long as the entry keeps the signature
the DOCS sketch — or, where none is owed, its stub — gives it. Growth is the one
exception to the rule that a helper moves to a file of its own only at two or
more call sites
([`conventions` readability.md § Within-file helpers for readability; separate file for reuse](../conventions/readability.md#within-file-helpers-for-readability-separate-file-for-reuse)):
a helper beside the entry may have one, and putting it there is not the
new-domain-file trigger of two-tier autonomy. Its tests stay where Phase 0 put
them, and their import is re-pointed — the only edit growth makes to a test
file. Where step 8 runs, a function stays one file until Stryker can mutate a
folder's files from one test file: its per-function form needs the function's
own file beside its `tests/` folder.

## Reports

Every report opens with a `Model:` line — the model id the worker ran as, or
UNDETERMINED, never guessed; a REROLL's one line is the one after it, and in a
wave batch each function's entry follows it.

- **DONE** — verified and committed: the full SHA, the `signal:` lines the
  cluster closed, each added test with what it caught and the sentence it cites,
  each point declined, with its reason, each proposed fix applied with no
  re-verify, each routed point added or not, each MINOR point about code or a
  test fixed with no re-verify or left, and each callee's test file it opened.
- **BLOCKED** — the worker cannot go on by itself: a REVIEW waiting for its
  review, with its `red-first:` and `checklist 4:` parts (§ The cluster, step
  9), a REROLL, or anything else it cannot finish. Until its attempt's reviewer
  has spawned, a REVIEW report lists, as read whole, each section the brief
  names to read, by file and heading (step 9).
- **FLAG** — an inter-file contract boundary, an uncited test, a suspected
  coupling across subtrees, a mismatch between a REROLL line's paths and what
  git lists, a file a reroll left that HEAD lacks, a v8 ignore pair whose step 8
  waits on a Stryker browser command that does not exist yet, a function Stryker
  cannot run on whose stub does not opt out (step 8), a call into another of the
  module's files or a nested module where no DOCS is owed (`phase-0` § 0.3), or
  a user-visible change, the brief's or one the worker finds: for that one, the
  action to take and the observation to expect. The orchestrator takes the
  action itself — on the one dev server it runs, where there is one — records
  the output verbatim in its plan's ledger with the commands that re-run it, and
  resumes the worker with it; an output that does not match the expected
  observation is a failure like any other, and the change is observed again
  after its fix. It puts the change to the human first, with its dev server's
  port where there is one, only in these cases, the function waiting for an
  explicit confirmation:
  - the plan the human approves marks the function or its wave `🔍 human`;
  - it cannot name the observation to expect, cannot take the action or observe
    its result, or cannot tell whether the output matches;
  - the change is one the worker found, not the plan's.

  Every recorded observation, and any only a human eye can judge — layout,
  motion, feel — goes to the human at the checkpoints the plan names, at the
  latest in the session's last message to the human; a defect found there is
  fixed in a commit of its own.

DONE | BLOCKED | FLAG are the only reports, and any change to the types or the
DOCS sketch, or to whether one is owed, needs the human's approval.

## After the last DONE

Before the first worker spawns, the orchestrator builds once and records a hash
of every file under `build/`
(`find build -type f -exec shasum -a 256 {} + | sort -k 2`). After the last DONE
it stops its dev server, un-skips the functions' `<name>.browser.test.ts` files,
runs `npm run test:browser` until it passes — a failing test goes to a fresh
worker, its un-skip committed first so a reroll's reset to the last commit keeps
it, and the run repeats after that worker's DONE — and commits the rest of the
un-skip on its own, after its own review node, checklist 3, fresh — a commit the
full review then reads with the rest. Once the run passes, it builds again and
compares the hashes: a changed file other than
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
[`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)
gives. `<dir>` is the function's directory, repo-relative and with no `..` —
step 4's coverage run deletes its reports directory before it writes — and
`<name>` its file's name:

- **Step 4**, first run —
  `CI=true npx vitest run --project unit <dir>/tests/<name>.test.ts <dir>/tests/<name>.property.test.ts --sequence.shuffle --coverage '--coverage.include=<dir>/<name>.*' '--coverage.include=<dir>/<name>/**' --coverage.reporter=text --coverage.reporter=lcovonly --coverage.reportsDirectory=coverage/<dir>/<name>`.
  The banner prints `Running tests with seed "<n>"`; the second run repeats the
  test files with `--sequence.shuffle --sequence.seed=<another n>` and no
  coverage. Name only the test files the function has — no property file where
  its JSDoc opts out or at `tests: examples`. Add
  `<dir>/tests/<name>.git.test.ts` where the function has one; it runs in the
  unit project, only Stryker's sandbox lacks git. A path that matches nothing
  fails silently here, so check: the `Test Files` line counts every test file
  named, and `coverage/<dir>/<name>/lcov.info` has an `SF:` line for each of the
  function's source files. Read the `Test Files` and `Tests` lines, and an
  `Errors` line, which appears only when there are errors.
- **Step 5** — the text report's `Uncovered Line #s` for the function's files,
  and in that `lcov.info` every `BRDA` line whose last field is `0` or `-`, an
  untaken branch; `BRF` equal to `BRH` means every branch ran or sits under a
  hint, which counts it taken. A branch or callback no unit test can reach takes
  a `start` hint on the line before the line it opens on and a `stop` hint after
  its last line, both inside one function; a hint that starts inside it leaves
  the branch untaken. The hint list — every coverage or mutation directive in
  the function's files — goes in the bundle, and the review re-runs it; any hit
  but such a pair is a gap only explained:

  ```ts
  /* v8 ignore start -- reached only by <dir>/tests/<name>.browser.test.ts: needs <API> */
  <the branch or callback>
  /* v8 ignore stop */
  ```

  ```sh
  grep -nE '[cv|]8 ignore|node:coverage|Stryker (disable|restore)' -- <the function's files>
  ```

  The pair was measured around a branch in a probe outside the repo on vitest
  and `@vitest/coverage-v8` 2.1.9, not yet on a function here; around a callback
  it is read from the provider's source, which counts a function called when its
  opening line is ignored, and not measured; until a check reads hint reasons,
  the review is the only check of them.

- **Step 8** — `MUTATE_TESTS=<dir>/tests/<name>.test.ts npm run test:mutate`. It
  mutates `<dir>/<name>.*` and runs only that test file, so the property tests
  do not count toward the score until Stryker accepts property test files there;
  given one, it stops with "has no source file … to mutate". A
  `<name>.git.test.ts` does not count either, since Stryker's sandbox has no
  `.git`. For a function with a v8 ignore pair, Stryker also runs
  `<dir>/tests/<name>.browser.test.ts` on the browser project; no command for
  that exists yet and none has been run here; until one is measured, the worker
  reports a FLAG naming the pair's file and line. It exits 0 with survivors, so
  read the `# survived` and `# no cov` columns and each `[Survived]` or
  `[NoCoverage]` mutant it prints.
- **Red first in the sandbox** (§ Updating tests) — evidence for the
  `red-first:` line, not a gate, so the orchestrator's re-run leaves it out. `S`
  is the sandbox root the brief names, set at the start of every command
  (`S='<the root>'`), since no shell variable outlives its call, and read as
  `${S:?}`, since `cd ""` succeeds. First `mkdir -p "${S:?}"`, then copy
  `cp -R '<wt>/src' '<wt>/vitest-stubs' '<wt>/vitest.workspace.ts' '<wt>/vitest.config.ts' '<wt>/tsconfig.json' '<wt>/package.json' "${S:?}/"`;
  then `mkdir "${S:?}/node_modules"` and one
  `ln -s '<wt>/node_modules/<entry>' "${S:?}/node_modules/<entry>"` per entry
  but `.vite` and `.cache`, so vite's cache stays in `S`. Each entry is a link
  into `<wt>`'s, so a wrong version goes only in `S`'s copied files, never under
  `S/node_modules`. Run
  `(cd "${S:?}" || exit 1; CI=true node '<wt>/node_modules/vitest/vitest.mjs' run --project unit <the test files step 4 names>)`:
  green, its `Test Files` and `Tests` lines matching step 4's. Then write the
  wrong version into `S`'s copy, run it again, and read the failing test and its
  assertion. It was measured on `src/lib/snippetry/debug/guard-loops/`, with a
  wrong version of `src/lib/utils/deep-freeze.ts` reached through `@utils`, and
  on a property test file, writing nothing in `<wt>`; a function outside `src/`
  and a `<name>.git.test.ts` have not been through it.

These commands were run on `src/lib/utils/is-plain-object.ts`, a flat function
with an example test file; re-measure on it. A property test file and a grown
function have not been through them yet.
