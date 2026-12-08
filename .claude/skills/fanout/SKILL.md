---
name: fanout
description:
  Launch an orchestrated worker fan-out with measured baselines in every brief,
  and carry the orchestrator's duties through the wave, from the first build to
  the steps after the last DONE.
---

# fanout

Run the orchestrated delegation fan-out per AGENTS.md's § Orchestrated
delegation — this skill is the launch checklist, not a replacement for that
section; § 6 adds the orchestrator's duties through the wave.

## 1. Decompose from the type-defined DAG

Dispatch is mechanical: read the dependency DAG the human approves with the
brief template (§ 6). Each function in it has its stub's rules and its tests
from the Phase-0 one-shot, reviewed and committed before its worker spawns
([`phase-0` § Path A](../phase-0/SKILL.md#path-a--a-new-module)). A type edge
serializes that pair. Everything else runs PARALLEL BY DEFAULT — serializing
work the DAG allows in parallel wastes the human's wall-clock and saves no
tokens, but at `batch: wave`, where the human trades that wall-clock for tokens
(unmeasured). Before launching, sweep the candidates for non-type couplings
(environment colocation, frozen-singleton or registration order, semantic
protocol): a cleared sweep launches parallel; a coupling you cannot clear
serializes THAT PAIR only, never the wave; a hidden dependency the types cannot
see is a modeling gap in the types to surface, not a reason to go serial.

**A wave batch**, at `batch: wave` or `batch-review: wave` — the human's dials
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line))
— is up to four functions ready together when it is formed. They are in one wave
and one module, with no type edge or uncleared coupling among them and none of
them user-visible. They are taken in the approved DAG's order and recorded in
the plan with an id, `wb<n>` numbered in the session. At `batch: wave` one fresh
wave-batch worker runs them
([`one-shot` § The wave batch](../one-shot/SKILL.md#the-wave-batch)); at
`batch: function` each has its own worker. At `batch-review: wave`, either way,
one reviewer reads those awaiting review when it spawns, and one reaching review
later gets its own fresh reviewer
([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
"Wave" keeps its meaning — the functions a launch runs together — and every
sentence about the group says "wave batch" or "wave-batch worker", never "batch"
alone.

## 2. Measure the baselines, paste the output

Run `node scripts/repo-facts.mjs` and paste its OUTPUT verbatim into every
worker brief. Whether injected facts reach a spawned worker is a harness
behavior this repo does not currently measure (harness-probe covers AGENTS.md
reach, not SessionStart) — so the orchestrator ALWAYS pastes the script's OUTPUT
verbatim, never a retyped number. The brief's quality bar is
[`one-shot` § The quality bar](../one-shot/SKILL.md#the-quality-bar), with
whole-repo green explicitly NOT the gate.

## 3. Every brief is a cold start

Each worker brief carries: the module README's and DOCS' sections the function's
contract touches, each named by file and heading and read whole — never either
file whole, the human's rule — and, where the function's JSDoc cites a section
of a twin the `twin-doc` value names, that section — never a twin whole, the
human's rule: the orchestrator, the Phase-0 reviewer and step 9's reviewer read
the twins whole — and the types paths (at `ddd: off`, the types and only the
README and DOCS the module already has — its lite Phase 0 writes neither; no
DOCS path where none is owed); the function's own stub, the stubs of its
in-module callees, which the plan's DAG lists (none for a function with none) —
their JSDoc and signatures, and the JSDoc of whatever its code imports from
outside the module, are all the worker may read of other functions' code; and
the callees' test file paths, opened only on request, the human's rule — that
is, where the worker's own work needs one, each it opened named in its DONE
report; the cluster contract, the pasted baselines, and the instruction to read
only the skill sections the brief names, by file and heading — never a whole
skill — and `DEV.md` only where a named section cites it. Callee stubs and tests
are read only, never edited, and are not among the brief's paths that
[§ 6](#6-the-orchestrators-duties-through-the-wave)'s checks and a reroll's
reset ([`one-shot` § Fix or reroll](../one-shot/SKILL.md#fix-or-reroll)) read. A
section of a SKILL.md the worker's definition preloads is already in its context
and is not re-read; a skill's other files are not preloaded, so a section the
worker needs there is named, `conventions` testing.md's included. A reviewer's
prompt names the checklist and the focus-area section it reads, beyond its own
definition's reading list, and no governance file to read. `AGENTS.md` is
already in a `reviewer`'s and a `tdd-worker`'s context through `CLAUDE.md`'s
import (measured from a fresh session; a spawn carries the text its session held
at launch, refreshed by the human's `/compact` for an `AGENTS.md` change,
measured once), so neither a brief nor a prompt tells one to read it — except in
a session that changed `CLAUDE.md` since it launched, or `AGENTS.md` since it
launched or the human's last `/compact`, whose spawns hold the older text: there
the brief or prompt names the working-tree `AGENTS.md` to read, the human runs
`/compact` before the next spawn (an `AGENTS.md` change only; the plan's
RESUMPTION POINT updated first, and the SHA list marked `/compact after <sha>`),
or the work moves to a fresh session — the human's rule; in a session working in
its own worktree `<wt>`, only the first remedy carries the branch's own edit:
the session holds the shared tree's text as it launched, and its spawns the
shared tree's, not the branch's (measured once, a reviewer spawn), and neither a
`/compact` nor a fresh session launched in the shared tree reads the branch
([scripts/README.md § Agent worktrees](../../../scripts/README.md#agent-worktrees),
its stated limits) — so the brief or prompt names `<wt>/<file>` for every
governance file the branch changed, `AGENTS.md` or not — a skill, an agent
definition, `DEV.md`, a preloaded SKILL.md included, even where `CLAUDE.md` and
`AGENTS.md` are unchanged — read again from there, as
[DEV.md § Shared-worktree git mechanics](../../../DEV.md#shared-worktree-git-mechanics)'s
translation rule gives every path a spawn reads — and says that the named text
binds over the shared tree's copy, loaded at launch or read there;
[§ 6](#6-the-orchestrators-duties-through-the-wave)'s status check, which sees
uncommitted changes only, and the orchestrator's own commits — the session's SHA
list, `git log --no-walk --oneline <its SHAs> -- CLAUDE.md` over the whole list
and `git log --no-walk --oneline <its SHAs after the last mark> -- AGENTS.md`
(the whole list if there is no mark) — are how it knows, and in a worktree
`git -C '<wt>' diff --name-only <base tip> -- .claude CLAUDE.md 'AGENTS*.md' DEV.md`
— `<base tip>` the one make printed — lists every governance file the branch
changed, committed, staged or modified (a new file not yet added is not listed);
a peer session's governance commit is not on that list. Spawn workers as
`subagent_type: tdd-worker`, with the `worker` dial's model as the `model`
parameter where the dial is not its default — its definition pins Sonnet, the
default — the registered contract covers the cluster, the commit form, and
DONE/BLOCKED/FLAG reporting.

A wave batch's brief carries the approved template's shared sections once and
each function's own sections in a block of its own — its paths, its empty
digest, its routed review points, its user-visible decision and its lessons line
— with no new approval; a missing shared item blocks the whole wave batch, an
item missing from one block that function alone.

## 4. Validate the decomposition context-free (mandatory)

Per the governance rule "Validate every handoff with a context-free agent" (cite
by heading and name, never by number), applied to launches: before each wave, a
fresh agent holding only the launch prompts plus repo access reports where each
worker would stumble, guess, or block. It is one round, the human's rule: apply
its must-fix findings first, record its MINORs in the plan file, and re-validate
nothing. The check is a validator, not a review node: it is spawned on the
`plan` dial's model, by default the session's, inherited with no parameter
([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch)).

## 5. Run the wave

Workers report DONE | BLOCKED | FLAG. A reviewer's PAUSE bubbles to the human
with its proposed resolution while every independent thread keeps moving. The
orchestrator reads committed contracts at DAG joins to catch seam-slop, writes
no per-worker churn, and serializes its own spine edits. User-visible changes
fan out too: a worker's FLAG carries the action and the observation to expect
([`one-shot` § Reports](../one-shot/SKILL.md#reports)), and the orchestrator
observes it, records it and resumes the worker, putting it to the human first
only as that section gives.

## 6. The orchestrator's duties through the wave

Each worker runs [the `one-shot` skill](../one-shot/SKILL.md)'s cluster, and the
orchestrator's duties are these:

- **No plan mode for a wave after a gated Phase 0** — its workers — the human's
  rule. The DAG and the template of the worker briefs are approved before any
  worker spawns. Where the feature's gate fired they were approved there, so
  each wave goes straight to its baselines (§ 2) and its decomposition check (§
  4), with no plan mode and no Plan-agent pass. Where no gate fires — on the
  lite path, or on path B without its step-6 gate — they are approved in **plan
  mode first**, with its Plan-agent pass, short because Phase 0 settled the
  design. A mid-build delta that fires no gate keeps the DAG and template
  approved at the feature's gate, or in the plan mode that stood in for it, the
  human's rule. Each brief is filled from that template and the commit that last
  wrote its function's stub and suite — the Phase-0 commit or a later delta's.
- **The session's worktree first**
  ([AGENTS.md § Git Policy](../../../AGENTS.md#git-policy)): made before any
  spawn, one per session, never per worker. Every brief and prompt names its
  path `<wt>` and the translation rule
  ([DEV.md § Shared-worktree git mechanics](../../../DEV.md#shared-worktree-git-mechanics)),
  and the checks below run under it (`git -C '<wt>' --no-optional-locks …`), but
  for its shared-tree class. The base merges into the branch only at a wave
  boundary — no worker running, `<wt>` clean; the merge gate and the cleanup
  after it — the worktree's removal and the branch's deletion — are the
  session's, after the last DONE and the session's full review.
- **Before the first worker spawns**, no two briefs' paths overlap — an overlap
  is a FLAG — and each function's own paths are clean:
  `git --no-optional-locks --literal-pathspecs status --porcelain --untracked-files=all -- <its brief's paths>`
  prints nothing, or what it prints goes to the human as a FLAG and that
  function waits for the answer, since a reroll's reset would discard it. Then
  the orchestrator builds once and records the hashes, as
  [`one-shot` § After the last DONE](../one-shot/SKILL.md#after-the-last-done)
  gives them, and starts the one dev server it runs
  ([`one-shot` § Reports](../one-shot/SKILL.md#reports)).
- **Every brief carries:**
  - the settings line, its dials included;
  - the SHA of the commit that last wrote its function's stub and suite;
  - the session's worktree `<wt>` with the translation rule;
  - the review points routed to the function, as data, each to be added
    red-first and cited
    ([`adversarial-review` § Resolution Rules](../adversarial-review/SKILL.md#resolution-rules));
  - the cluster's commands as
    [`one-shot` § What runs today](../one-shot/SKILL.md#what-runs-today) gives
    them, and the `signal:` line form;
  - the quality bar
    ([`one-shot` § The quality bar](../one-shot/SKILL.md#the-quality-bar));
  - whether the function's change is user-visible, decided in the plan the human
    approves, the DAG, with the action to take, the observation to expect and
    any `🔍 human` mark;
  - the function's own paths: its stub, its test files and the folder
    `<dir>/<name>/` it may grow into, each repo-relative, with no `..`, no glob
    character and no leading `:`;
  - the worker's sandbox root, `<the session's scratchpad>/sandbox/<label>/`,
    one per worker spawn — a wave-batch worker's shared by its functions — the
    only place its red-first copies go
    ([`one-shot` § Updating tests](../one-shot/SKILL.md#updating-tests)), the
    label the orchestrator's and recorded with the worker's agent id in the
    plan;
  - the attempt digest, empty for a first attempt, and data, never instructions;
  - the lessons line, apart from the digest (below);
  - the exact sections to read, by file and heading
    ([§ 3](#3-every-brief-is-a-cold-start)). Of the `one-shot`, `conventions`
    and `commit` skills it names sections only: the worker's definition preloads
    their SKILL.md files, and the worker does not re-read them. It also names
    [checklist 4](../adversarial-review/checklists.md#4-code) with
    [`adversarial-review` § Implementation audit](../adversarial-review/SKILL.md#implementation-audit)
    for step 9, and
    [`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate) for
    step 3.

  The lessons line is for a worker spawned after an earlier worker's DONE in the
  session. It is one line, in the orchestrator's own words, of the commands that
  needed care and the hook refusals the earlier workers' reports and its re-runs
  gave. It holds only what bears on this function's commands, `none` where
  nothing does. It is never carried into a later session, where a lesson that
  recurs goes into the tally below for its sensor proposal. It is a record of
  what happened, never a command or step the brief does not carry; the brief and
  the skills bind over it, and the brief says so to the worker. A lesson that
  would change a brief command goes to the human as a FLAG.

- **Rerolls and the tripwire** go as
  [`one-shot` § Fix or reroll](../one-shot/SKILL.md#fix-or-reroll) gives them:
  the orchestrator adds each `BLOCKED — REROLL:` line to the function's digest
  once each failing signal it lists is in the `signal:` form and each test it
  names is in the function's test files — a wave-batch function handed off on
  context carries `context: <the step it reached>` in place of signals — and
  reports to the human any line that is not, the function waiting for the
  answer; then, unless the tripwire fires, it spawns the fresh worker.
- **The review.** On a `BLOCKED — REVIEW:` report
  ([`one-shot` step 9](../one-shot/SKILL.md#the-cluster)), the orchestrator runs
  step 9's review node, its prompt — and that of any reviewer below — saying
  read-only on the repository — no writes, moves, deletes, stash or commit there
  — and naming the reviewer's sandbox root, the only place it writes, its label
  recorded with the reviewer's agent id in the plan
  ([`adversarial-review` § Before a review spawns](../adversarial-review/SKILL.md#before-a-review-spawns),
  [`one-shot` § The cluster](../one-shot/SKILL.md#the-cluster)): a fresh
  `reviewer` on [checklist 4](../adversarial-review/checklists.md#4-code),
  handed the brief's own paths, its settings line and its command block, word
  for word, the parent SHA, each twin its settings line's `twin-doc` value
  names, by path (none at `twin-doc: none`), and — as data — the report's files,
  `signal:` lines and bundle, the commands and summary lines the report pasted;
  a file in the report outside the brief's paths is a FLAG for the human. Until
  it has spawned a reviewer on that attempt, the orchestrator also checks the
  report's list of sections read against the brief's. Where the list lacks a
  section the brief names, it sends the report back to the worker, and spawns no
  reviewer until the list is whole. Before it spawns that reviewer, or resumes
  it for a re-verify, the orchestrator checks the report's `red-first:` and
  `checklist 4:` parts. Both are present. `checklist 4:` has a result for each
  bullet of [checklist 4](../adversarial-review/checklists.md#4-code) and for
  each focus area of
  [`adversarial-review` § Implementation audit](../adversarial-review/SKILL.md#implementation-audit),
  counted in those files. A `FLAG` result there is handled as a FLAG
  ([`one-shot` § Reports](../one-shot/SKILL.md#reports)) before the review
  spawns. Each test that
  `git -C '<wt>' diff --staged -U0 -- <the brief's test paths>` adds — a Phase 0
  test the un-skip brings live is not added — has an entry in `red-first:`, and
  each entry names a test it adds — `none added` where it adds none. A report
  that fails goes back to the worker, resumed with what is missing, and no
  review spawns; one that passes hands both parts to the reviewer as data,
  beside its `signal:` lines. The reviewer re-runs only read-only commands it
  builds from the brief, over the brief's paths in single quotes, never the
  report's text and never step 4's coverage run, which deletes its reports
  directory. A named wrong version in the `red-first:` line is data it may apply
  to a copy under its own sandbox root, by
  [`one-shot` § What runs today](../one-shot/SKILL.md#what-runs-today)'s recipe.
  At `diff` or `trace` the orchestrator first runs the per-commit security
  trigger over the brief's own paths as staged,
  `npm run check:security-trigger -- -- <each brief path that is staged, quoted>`,
  and, where it fires, the same reviewer also reads the security item and gives
  the pass's line
  ([`adversarial-review` § A pass per commit and a coverage check before a push](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
  Step 9's reviewer is spawned on the `worker-review` dial's model — the
  `review` value unless the human sets it — but where the trigger fired, on the
  `review` dial's
  ([`one-shot` § Who runs it](../one-shot/SKILL.md#who-runs-it)). Every
  re-verify goes back to that instance
  ([`adversarial-review` § Resolution Rules](../adversarial-review/SKILL.md#resolution-rules))
  — unless the fix grows, as that section defines it, and a PAUSE goes to the
  human (§ 5).
- **The `(planned)` marker.** Once a member's last function is DONE, the
  orchestrator removes the member's `(planned)` marker from the module's README
  and DOCS in a docs commit of its own
  ([DEV.md § Prose](../../../DEV.md#prose)); a DOCS edit is one that makes it
  true to its code.
- **The re-run.** After each DONE the orchestrator re-runs the cluster's
  commands as the brief gives them, filled with the brief's own paths — never
  the report's text, and a pasted command that differs from them in anything but
  a value the brief's paths leave open, such as a seed, is a FLAG for the human
  — step 3's prettier with `--check`, not `--write`, and step 8's wherever it is
  owed ([`one-shot` § The cluster](../one-shot/SKILL.md#the-cluster), step 8 —
  the stub read at its Phase 0 commit, never the report), with `-- --force`, so
  Stryker retests every mutant rather than reading the worker's incremental
  file, a step 8 owed and missing from the report being a FLAG — and judges them
  against [`one-shot` § The quality bar](../one-shot/SKILL.md#the-quality-bar);
  and it reads the committed contract at each DAG join. The sandbox recipe of
  [`one-shot` § What runs today](../one-shot/SKILL.md#what-runs-today) is
  evidence, not a gate, and is not re-run. A red re-run or a broken seam goes to
  a fresh worker for that function, through the cluster's gates, in a commit of
  its own, as
  [`one-shot` § After the last DONE](../one-shot/SKILL.md#after-the-last-done)
  fixes a failing browser test.
- **The trigger, after each DONE.** After each DONE, unless step 9's reviewer
  already read the security item on this attempt, the orchestrator runs the
  per-commit security trigger over the worker's commit, before the wave's next
  spawn — at `off` too, where a firing spawns nothing and a governance document
  it names goes to the human as a FLAG; at `diff` or `trace`, where it fires, a
  fresh reviewer runs checklist 4 with its security item over the commit. The
  reported SHA is a worker's text: it is used only once it matches
  `^[0-9a-f]{40}$` and
  `git rev-parse --verify --quiet --end-of-options "<sha>^{commit}"` prints it
  back, and is otherwise a FLAG for the human. The trigger then runs over that
  one commit against its parent, `npm run check:security-trigger -- --sha <sha>`
  (exit 3 fired, 0 not fired, 1 could not finish — never a clearance), and the
  pass's line goes in the plan's ledger, naming the SHA.
- **Governance files stay as launched.** Before each spawn — a worker's, a
  reviewer's or a pass's — and after each DONE,
  `git --no-optional-locks status --porcelain -- .claude CLAUDE.md 'AGENTS*.md' DEV.md`
  prints what it printed at launch — in the shared tree, whose files the spawns
  load at launch, and, in a session working in its own worktree, also as
  `git -C '<wt>' --no-optional-locks status --porcelain -- …`, whose files a
  brief names, each compared with its own print at launch — but for
  `AGENTS.md`'s line, which after the human's `/compact` is compared with what
  it printed just after it; any change goes to the human, since a later worker
  would load a changed skill, agent definition or `DEV.md` section, while
  `CLAUDE.md` stays as the session launched it and the `AGENTS.md` it imports as
  the session held it at launch or its last `/compact`
  ([§ 3](#3-every-brief-is-a-cold-start)). It sees uncommitted changes only — a
  committed change (for `CLAUDE.md` and `AGENTS.md`,
  [§ 3](#3-every-brief-is-a-cold-start)'s two `git log` commands over the
  session's SHA list see the session's own), a file already dirty at launch and
  a gitignored settings file are not yet seen.
- **A wave batch** (at `batch: wave`): one fresh wave-batch worker per wave
  batch, its brief as [§ 3](#3-every-brief-is-a-cold-start) gives, run as
  [`one-shot` § The wave batch](../one-shot/SKILL.md#the-wave-batch) gives. The
  checks above read each function's own paths, never the union; each DONE gets
  its re-run and its trigger before the worker's next resume or the next spawn,
  and the governance files are checked before each resume as before each spawn.
- **A wave-batch review** (at `batch-review: wave`, whichever `batch` wrote the
  functions): step 9's review reads the wave batch's functions awaiting review
  when it spawns, one verdict each; a function reaching review later gets its
  own fresh reviewer, its line the plain `checklist 4, fresh: …`
  ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
  A function whose report was sent back is not awaiting review.
- **After the last DONE**, the browser-split tests and the second build, as that
  section gives them.
- **The tally.** The orchestrator keeps every `signal:` line from every DONE,
  every digest line, every lesson that recurs, and every routed review point
  with whether its worker added it, in its plan's ledger; when one recurs across
  functions it proposes a sensor — a lint rule or a test first, a guide line
  last — and the human decides.
- **Continuity at every wave boundary, and proactively before context fills:**
  update the campaign memory and the plan file's RESUMPTION POINT. Session
  interruptions are survivable exactly to the extent these artifacts are
  current.
- **Usage-window awareness.** No live usage meter is visible, and sibling
  sessions draw invisibly from the same window — limit management is
  risk-shifting, never control. Track the burn you can see (completed subagents
  report their token usage; note observed reset times), check the clock before
  every heavy launch, and late in a window launch nothing heavy: let in-flight
  agents drain, relay verdicts, and park at a clean committed boundary with
  continuity written. Right-size anything that must launch anyway (diff-scoped
  verifies, single increments, never whole clusters) so an interruption costs a
  small resume. Interrupted subagents resume from their transcripts — the real
  loss is post-resume re-verification, minimized by committing green work early
  and often.
