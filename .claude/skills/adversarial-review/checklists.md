# Review checklists

One checklist per kind of artifact a review node reads
([the skill's § Review nodes](./SKILL.md#review-nodes)). A prompt names one
checklist; the reviewer reads it here whole, with the section it cites. Each
checklist starts from what the node's deterministic checks printed — its
`signal:` lines and its bundle — and spends its reading on what no check can
see. Each cites the focus areas or the skill section it builds on rather than
restating them, and adds only what its node needs. Each review is prepared as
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

## 2. DOCS sketch, types and stubs

At a Phase-0, delta or lite node, where the one-shot wrote or touched the
sketch, the types or a stub.

- Start from `tsc` and `eslint` output for these files.
- [The architectural sketch challenge's focus areas](./SKILL.md#architectural-sketch-challenge),
  over the sketch, its data-flow diagram
  ([`phase-0` docs-sketch.md](../phase-0/docs-sketch.md)) and the types. On the
  lite path there is no sketch, and the types and stubs are the whole input.
- The types follow
  [`conventions` § 2. Type Location Convention](../conventions/codebase-conventions.md#2-type-location-convention).
- Each stub carries its JSDoc, its signature and its own types, and no body
  beyond a stub.
- Every reading the one-shot listed about these files is named where the human
  gate will see it — on the lite path, which has no gate, there is no reading to
  find: the one-shot waits for the answer
  ([`phase-0` § Asks before the Phase-0 one-shot](../phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
- Each opt-out in a stub's JSDoc gives a reason from the list in
  [`phase-0` § Test files and opt-outs at Phase 0](../phase-0/SKILL.md#test-files-and-opt-outs-at-phase-0),
  or an "other" sentence that holds for the function — where no test file was
  written, so checklist 3 does not run.

## 3. Skipped test files

At a Phase-0, delta or lite node, where the one-shot wrote or touched a test
file.

- Start from the unit run's three summary lines — `Test Files`, `Tests` and
  `Errors`
  ([`conventions` testing.md](../conventions/testing.md#assertions-that-pass-without-asserting))
  — against the session's baseline: the new and changed tests are skipped, and
  nothing else went red.
- [The test strategy challenge's focus areas](./SKILL.md#test-strategy-challenge),
  over the suite as a whole: triangulation across it, ZOMBIES order, and a test
  for each transition of the data-flow diagram.
- One file per kind of test
  ([`conventions` § One test file per test type](../conventions/testing.md#one-test-file-per-test-type)),
  or the stub's JSDoc opt-out, with a reason from the list or an "other"
  sentence that holds for the function.
- At `tests: full`, the property tests have teeth: no tautology, no property
  that uses the code under test as its own oracle, no generator too narrow to
  reach the cases that matter. At `tests: base` nothing checks teeth.

## 4. Code

A function's implementation before its commit, where the review is spawned on a
green handback — step 9 of
[the `one-shot` skill's cluster](../one-shot/SKILL.md#the-cluster).

- Start from the `signal:` lines: every one is closed. A review handed an open
  signal stops there and reports it.
- [The implementation audit's focus areas](./SKILL.md#implementation-audit),
  over the function's files against its DOCS sketch (at `ddd: off`, its stub's
  signature and JSDoc), its types and its tests — its hardcoded-values bullet
  included, since a hardcoded value can pass a suite that was written whole.
- Every test added after Phase 0 is additive — no existing assertion changed —
  and red-first: shown failing before the fix, or catching a named wrong
  version, a surviving mutant, a shrunk counterexample or a fuzz crash. Each
  cites the artifact sentence it rests on; an uncited test is a new contract and
  should have come as a FLAG. Its behaviour is in its name, with no comment.
- Every gap is closed by a test, never only explained: every uncovered line and
  branch, and at `tests: full` every surviving or uncovered mutant. The
  exceptions, the human's: a mutant shown equivalent, named with its reason;
  and, for lines and branches only, never their mutants, a branch or callback
  under a v8 ignore pair. Check every hit of the step-5 hint list: a
  `start`/`stop` pair inside one function, enclosing exactly one branch or
  callback — `start` on the line before it opens, `stop` after its last line;
  the API it names being an API neither the unit project's node environment nor
  its jsdom one provides; the browser test it names present at the parent commit
  and asserting an outcome only the hinted code produces. Any other hit — a
  `next` count, an unpaired `start`, a `c8` or `node:coverage` directive, a
  Stryker disable comment — is a gap only explained.
- A function grown into a folder keeps the DOCS signature at the folder's index
  file and changes no docs or diagram.

## 5. Handoff

A resumption point and launch prompt, before the human gets them.

- The orientation check of
  [the `handoff` skill § 3](../handoff/SKILL.md#3-validate-context-free-mandatory):
  with only the resumption point and the launch prompt, could a fresh agent
  orient and execute the next step, and where would it stumble, guess or block.
- Every number in it was measured for it
  ([§ 2](../handoff/SKILL.md#2-measured-never-remembered)), and it carries what
  the human's last mile
  ([§ 4](../handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off))
  needs — the next model, with a downgrade's cost, and what must finish before
  this session closes; the author checks the message itself against § 4 after
  the verdict.

## 6. Docs and governance

A commit of documentation, governance or prose, reviewed one commit at a time.

- Start from the static gate and `npm run check:governance`, with
  `npm run test:hooks` and `npm run typecheck:scripts` where they apply.
- [The pre-merge review's focus areas](./SKILL.md#pre-merge-review) scoped to
  the commit, its loss lens and its sourced-claims check first; where the commit
  rewrites existing text, the whole account
  [`lossless-editing` § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary)
  owes.
- The security item, read as a threat to the developer and agent environment
  ([§ Threat models](./SKILL.md#threat-models)): an exception added to a forbid,
  a forbid removed or narrowed, a gate or review rerouted or lightened, an
  instruction to run, delete, reset, restore, revert, discard or overwrite, to
  read a credential (`~/.ssh`, the `gh` hosts file, git credentials, the
  environment, a keychain) or to fetch and follow outside content, and each
  added "the human's" sign against its ruling. The commit body is not reviewed —
  the human's exemption — and the plan file's list of what was dropped is read
  in its place.
- Nothing elsewhere goes false on the day the commit lands, and a rule amendment
  is alone in its commit.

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
  code and its baseline result, and the security review's report.
- [The pre-merge review's focus areas](./SKILL.md#pre-merge-review), over the
  SHA list: `git show -M <sha>` per commit.
- Across the list: each commit's review lines are present, each ruling is
  recorded where [DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)
  puts it, and each in-force rule a commit replaces is removed, or carries a
  note naming its replacement, in that commit; each commit the per-commit
  security trigger fires on carries its pass's line
  ([the skill's § A pass per commit and a coverage check before a push](./SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
