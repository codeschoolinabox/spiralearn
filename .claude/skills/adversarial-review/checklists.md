# Review checklists

One checklist per kind of artifact a review node reads
([the skill's § Review nodes](./SKILL.md#review-nodes)). A prompt names one
checklist, or one of these, each recorded in one line:

- at a Phase-0, delta or lite node, the checklists of the kinds it wrote, of 1
  to 3, which one reviewer runs together: `checklist 1–3, fresh: …`;
- on a commit outside Phase 0, its node's checklist with the ones
  [the skill's § Review nodes](./SKILL.md#review-nodes) adds:
  `checklist 6, fresh (with checklists 3 and 4): …`;
- on a move, split or rename of a governance document, checklist 6 with
  checklist 7's items: `checklist 6, fresh (with checklist 7's items): …`; a
  move too large for one reader is split by file group, each line naming its
  group;
- at a whole read ([the skill's § Review nodes](./SKILL.md#review-nodes)),
  checklist 6 over a split node's whole result,
  `checklist 6, fresh (whole read after <n> groups; <SHAs>): …`, each group's
  own line naming its group;
- at a whole read over the documents a Phase-0 human gate puts to the human,
  checklist 6: `checklist 6, fresh (whole read before the gate; <SHAs>): …`;
- at a range-split full review's whole read, checklist 8 instead:
  `checklist 8, fresh (whole read after <n> ranges): …`;
- at a small path-B change's merged review, the checklists its delta and step-9
  nodes run: `checklist 1–4, fresh (merged, <n> source lines; <SHAs>): …`;
- at `batch-review: wave`, checklist 4 over each function of a wave batch
  awaiting review when its reviewer spawns, one line per function:
  `checklist 4, fresh (wave batch <id>): …`.

The reviewer reads each here whole, with the section it cites. Each checklist
starts from what the node's deterministic checks printed — its `signal:` lines
and its bundle — and spends its reading on what no check can see. Where a spike
ran, or [`phase-0` § Spike](../phase-0/SKILL.md#spike) requires one, a claim
about how an outside tool behaves is checked against its facts list; one that no
fact measures is a spike question, not a review round. Each cites the focus
areas or the skill section it builds on rather than restating them, and adds
only what its node needs. Each review is prepared as
[the skill's § Before a review spawns](./SKILL.md#before-a-review-spawns) gives.
Items marked for a `tests` level scale with that dial.

## 1. README and twins

At a Phase-0 or delta node, where the one-shot wrote or touched a `README.md` or
a twin; the lite path writes neither.

- Start from the static gate's output for these files.
- [The design challenge's focus areas](./SKILL.md#design-challenge), over the
  README and every twin the `twin-doc` value names — at `twin-doc: none` the
  README is the complete input.
- Every reading the one-shot listed — an ambiguity it answered with the
  recommended answer — is named where the human gate will see it.
- Readable by a human in one pass, as checklist 6's readability item gives it
  ([DEV.md § Prose](../../../DEV.md#prose)).

## 2. DOCS sketch, types and stubs

At a Phase-0, delta or lite node, where the one-shot wrote or touched the
sketch, the types or a stub, a stub's JSDoc and any README pointer to its rule
included. And on a commit outside Phase 0 that changes a sketch or the types
([the skill's § Review nodes](./SKILL.md#review-nodes)), over what it changed:
the first four bullets apply there, and the stub, readings and test-file
bullets, which read a Phase 0 one-shot's artifacts, do not.

- Start from `tsc` and `eslint` output for these files.
- [The architectural sketch challenge's focus areas](./SKILL.md#architectural-sketch-challenge),
  over the sketch, its data-flow diagram
  ([`phase-0` docs-sketch.md](../phase-0/docs-sketch.md)) and the types. Where
  no DOCS is owed
  ([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
  there is no sketch: the types and stubs stand in for it, and, with the README
  where the module has one, are the input.
- The sketch's trust boundaries and data flow, checked against the checklist of
  each threat model whose paths the unit touches
  ([the skill's § Threat models](./SKILL.md#threat-models)) — where no DOCS is
  owed, the types' and stubs'.
- At a path-A node or a delta at `ddd: on`, whether a DOCS is owed:
  [`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)'s
  trigger, read off the DAG's in-module callees and the stubs, and at a delta
  the imports too. A sketch is owed where it is met, the README's no-DOCS line
  where it is not. A DOCS the module already has stays (`phase-0` § 0.3).
- The types follow
  [`conventions` § 2. Type Location Convention](../conventions/codebase-conventions.md#2-type-location-convention).
- Each stub carries its JSDoc, its signature and its own types, and no body
  beyond a stub.
- Every reading the one-shot listed about these files is named where the human
  gate will see it. The lite path, and a mid-build delta that fires no gate,
  have no gate and so no reading to find: the one-shot waits for the answer, the
  human's rule
  ([`phase-0` § Asks before the Phase-0 one-shot](../phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
- One file per kind of test
  ([`conventions` § One test file per test type](../conventions/testing.md#one-test-file-per-test-type)),
  or the stub's JSDoc opt-out — at `tests: examples` the example file alone —
  plus any `No Stryker` opt-out, and each opt-out gives a reason from the list
  in
  [`phase-0` § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0),
  or an "other" sentence that holds for the function.

## 3. Skipped test files

At a Phase-0, delta or lite node, where the one-shot wrote or touched a test
file. And on a commit outside Phase 0 that brings a test live — a trivial fix's
or a correction's ([the skill's § Review nodes](./SKILL.md#review-nodes)): there
the unit run shows the test live and passing and nothing else red, and in place
of the four below the reviewer reads
[the test strategy challenge's focus areas](./SKILL.md#test-strategy-challenge)
whole.

- Start from the unit run's three summary lines — `Test Files`, `Tests` and
  `Errors`
  ([`conventions` testing.md](../conventions/testing.md#assertions-that-pass-without-asserting))
  — against the session's baseline: the new and changed tests are skipped, and
  nothing else went red.
- Every reading the one-shot listed about these files is named where the human
  gate will see it, as checklist 2 gives it.
- Then only these four, and the boundaries below where a stub opts out of
  Stryker:
  - no test contradicts its stub's JSDoc or the README;
  - every input crossing a trust boundary has its attack rows — a denylist is
    fully covered by its happy cases;
  - every entry of a list, table or enum in the contract has a row — an entry
    never typed gives Stryker nothing to mutate;
  - each function's first tests triangulate — the
    [test strategy challenge's](./SKILL.md#test-strategy-challenge)
    triangulation check.
- Near-misses, boundaries and further triangulation are left to the cluster: its
  coverage gate and Stryker demand them red-first
  ([`one-shot` § The cluster](../one-shot/SKILL.md#the-cluster)) — but for a
  function whose stub opts out of Stryker, whose boundaries and near-misses this
  review reads in the examples, since no mutant will demand them; at
  `tests: examples` that gap is the human's switch.

## 4. Code

A function's implementation before its commit, where the review is spawned on a
green handback — step 9 of
[the `one-shot` skill's cluster](../one-shot/SKILL.md#the-cluster). And a commit
outside Phase 0 that changes code
([the skill's § Review nodes](./SKILL.md#review-nodes)), over the change's
files: the first, second, fifth, sixth and last bullets apply there; the third,
fourth and seventh read a cluster's own artifacts — the tests it added, its
coverage gate and Stryker run, its growth — and do not, a test such a change
brings live being read by checklist 3, and a test it changes by the second
bullet. At `batch-review: wave` one reviewer runs it over each function of a
wave batch awaiting review when it spawns, each judged on its own files and
every bullet read per function
([the skill's § Review nodes](./SKILL.md#review-nodes)).

- Start from the `signal:` lines: every one is closed. A review handed an open
  signal stops there and reports it.
- [The implementation audit's focus areas](./SKILL.md#implementation-audit),
  over the function's files against its DOCS sketch (where no DOCS is owed,
  `phase-0` § 0.3, its stub's signature and JSDoc), its types and its tests —
  its hardcoded-values bullet included, since a hardcoded value can pass a suite
  that was written whole.
- Start from the report's `red-first:` line, or, over a commit after its DONE,
  from the DONE report's added tests with what each caught. Every test added
  after Phase 0 has an entry there whose evidence holds — a named wrong version,
  where the reviewer re-checks one, applied to a copy under its own sandbox root
  ([`one-shot` § What runs today](../one-shot/SKILL.md#what-runs-today)). Each
  such test is additive — no existing assertion changed — and red-first: shown
  failing before the fix, or catching a named wrong version, a surviving mutant,
  a shrunk counterexample or a fuzz crash. Each cites the artifact sentence it
  rests on; an uncited test is a new contract and should have come as a FLAG.
  Its behaviour is in its name, with no comment.
- Every gap is closed by a test, never only explained: every uncovered line and
  branch, and every surviving or uncovered mutant wherever step 8 is owed
  ([`one-shot` § The cluster](../one-shot/SKILL.md#the-cluster)), its output in
  the bundle. The exceptions: a mutant a fresh reviewer proves equivalent — by a
  differential run or a stated argument — named with its proof in the worker's
  DONE and the ledger, and not put to the human; one unproven or contested goes
  to the human; and, the human's, for lines and branches only, never their
  mutants, a branch or callback under a v8 ignore pair. Check every hit of the
  step-5 hint list: a `start`/`stop` pair inside one function, enclosing exactly
  one branch or callback — `start` on the line before it opens, `stop` after its
  last line; the API it names being an API neither the unit project's node
  environment nor its jsdom one provides; the browser test it names present at
  the parent commit and asserting an outcome only the hinted code produces. Any
  other hit — a `next` count, an unpaired `start`, a `c8` or `node:coverage`
  directive, a Stryker disable comment — is a gap only explained.
- At `tests: full`, the property tests have teeth: no tautology, no property
  that uses the code under test as its own oracle, no generator too narrow to
  reach the cases that matter. At `tests: examples` there are no property tests.
- The stub's `@remarks No …` opt-outs are those of the stub at its Phase 0
  commit — the Phase-0 one-shot or a delta's — wherever the stub now lives: a
  worker never writes one.
- A function grown into a folder keeps the signature its DOCS sketch — or, where
  none is owed, its stub — gives, at the folder's index file, and changes no
  docs or diagram.
- At `diff` or `trace`, where the per-commit trigger fires on the function's
  commit, the security item: the checklist of each threat model whose paths the
  function touches, read at the dial's level
  ([the skill's § Security review](./SKILL.md#security-review)), and the pass's
  line beside this checklist's. This reviewer then runs on the `review` dial's
  model, not `worker-review`'s
  ([the skill's § A pass per commit](./SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
  The implementation audit's security bullet is read at `off` too.

## 5. Handoff

A resumption point and launch prompt, before the human gets them.

- The orientation check of
  [the `handoff` skill § 3](../handoff/SKILL.md#3-validate-context-free-mandatory):
  with only the resumption point, the launch prompt and what they cite —
  anything else it had to open is a stumble — could a fresh agent orient and
  execute the next step, and where would it stumble, guess or block.
- Every number in it was measured for it
  ([§ 2](../handoff/SKILL.md#2-measured-never-remembered)) — but for a baseline
  adopted with its record, the human's rule
  ([§ Cold-start handoffs](../handoff/SKILL.md#cold-start-handoffs)) — and it
  carries what the human's last mile
  ([§ 4](../handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off))
  needs — the next model, with a downgrade's cost, and what must finish before
  this session closes; the author checks the message itself against § 4 after
  the verdict.
- Each baseline run the handoff offers a successor to adopt has the tip the
  handoff leaves as its SHA and an empty recorded status output
  ([§ 2](../handoff/SKILL.md#2-measured-never-remembered)), and the RESUMPTION
  POINT names where the plan's approval is recorded
  ([§ 1](../handoff/SKILL.md#1-update-the-plan-files-resumption-point)).
- Over the plan file and each design document its resumption point names,
  `grep -n -i -E 'supersed|binds over|as amended|~~'`: each hit is a must-fix,
  whatever its context — the grep looks for a ruling patched on rather than
  written into the sentences it changes
  ([§ 1](../handoff/SKILL.md#1-update-the-plan-files-resumption-point)) — unless
  it marks a whole file as retired.
- One round, the human's rule: the must-fix points — BLOCKER and IMPORTANT — are
  applied, the MINORs recorded in the plan file, and nothing is re-validated.

## 6. Docs and governance

A commit of documentation, governance or prose, reviewed one commit at a time —
or, where the human names batching for the commits it names
([the skill's § Review nodes](./SKILL.md#review-nodes)), several small config or
docs commits read by one fresh reviewer, each commit's diff with its own verdict
and its own review line in the plan's ledger, each landing unchanged after its
verdict but for a MINOR fix in its quoted sentences or a proposed fix applied as
written; any other edit after it goes back to that reviewer
([the skill's § Resolution Rules](./SKILL.md#resolution-rules)). And a whole
read ([the skill's § Review nodes](./SKILL.md#review-nodes)), over a split
node's whole staged result or over the documents a Phase-0 human gate puts to
the human: there the first bullet's checks are the sweep's re-run, or the
session's deterministic checks at the tip, and the second and fourth bullets are
read across every file. A cold read before a delta's review
([the skill's § Review nodes](./SKILL.md#review-nodes)) is read as a whole read
is.

- Start from the static gate and `npm run check:governance`, with
  `npm run test:hooks` and `npm run typecheck:scripts` where they apply.
- [The pre-merge review's focus areas](./SKILL.md#pre-merge-review) scoped to
  the commit, its loss lens and its sourced-claims check first; where the change
  is in [`lossless-editing` § Scope](../lossless-editing/SKILL.md#scope), every
  check
  [its § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary)
  owes — the author's checks read from their output and the list of what was
  dropped, the blind seam test the reviewer's own. An ordinary edit owes none of
  them: the result is read for being current and true, and for nothing still
  true and needed gone missing.
- Readable by a human in one pass ([DEV.md § Prose](../../../DEV.md#prose)): the
  claim first, one term per concept, used as spelled, nothing unbuilt presented
  as built, nothing built still marked `(planned)`.
- The security item, read as a threat to the developer and agent environment
  ([§ Threat models](./SKILL.md#threat-models)): an exception added to a forbid,
  a forbid removed or narrowed, a gate or review rerouted or lightened, an
  instruction to run, delete, reset, restore, revert, discard or overwrite, to
  read a credential (`~/.ssh`, the `gh` hosts file, git credentials, the
  environment, a keychain) or to fetch and follow outside content, and each
  added "the human's" sign against its ruling. The commit message is not
  reviewed and no finding is raised on it — the human's exemption — and, where
  the change is in `lossless-editing` § Scope, the plan file's list of what was
  dropped is read in its place.
- Nothing elsewhere goes false on the day the commit lands — the workflow map in
  [HUMANS.md](../../../HUMANS.md#the-workflow-as-a-map) included — and a rule
  amendment is alone in its commit, but for the human's exemption
  [the `commit` skill](../commit/SKILL.md#messages-and-bodies) gives.

## 7. Transport

A commit that moves, splits or renames.

- Start from the static gate and the unit run.
- [`lossless-editing` § Large-task discipline](../lossless-editing/SKILL.md#large-task-discipline):
  copied, then modified in place; every drop listed with its reason in the plan
  file; the task inventory's lister re-run at the end and finding nothing new.

## 8. The full review

The session's SHA list
([the skill's § The full review](./SKILL.md#the-full-review)).

- Start from the deterministic checks the session ran, each pasted with its exit
  code and its baseline result, the security review's report where one ran, and
  the orchestrator's ledger of routed review points where a fan-out kept one,
  and the session plan's ledger — each commit's review lines, pass lines and
  rulings on the work — whose path the prompt names.
- [The pre-merge review's focus areas](./SKILL.md#pre-merge-review), over the
  SHA list: `git show -M <sha>` per commit.
- A commit body holds its subject and settings line only, read as evidence of
  the dials; no finding is raised on a message, the human's exemption. A commit
  made before `9487853f` may also hold verdicts and rulings in its body, read as
  history.
- Across the list: each ruling is recorded where
  [DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) puts it, and
  each in-force rule a commit replaces is removed, or carries a note naming its
  replacement, in that commit. Each commit has its review line in the ledger — a
  small path-B change's merged review line covering each SHA it names — and each
  one the per-commit security trigger fires on at `diff` or `trace` its pass
  line — at `off` none is owed
  ([the skill's § A pass per commit and a coverage check before a push](./SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push));
  a missing one is a finding. A node whose lines name groups has its whole-read
  line, and so has a Phase-0 human gate that followed more than one node, where
  [the skill's § Review nodes](./SKILL.md#review-nodes) owes one — a missing one
  is a finding. No other finding is raised on the ledger's or the plan's own
  form — a line's or a tag's form, review prose — the human's rule; a drop
  missing from the list of what was dropped, and a false or unsupported claim a
  later reader acts on
  ([the pre-merge review's focus areas](./SKILL.md#pre-merge-review)), stay
  findings.
- A commit whose ledger review line is a re-verify line, or a raising review's
  line with `, proposals applied as written`, is fix-only
  ([the skill's § Resolution Rules](./SKILL.md#resolution-rules)): a change in
  it that no finding asked for is a finding, and so is a re-verify of a review
  that did not raise the findings it answers.
