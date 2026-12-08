---
name: adversarial-review
description:
  The adversarial review protocol — the review nodes, the full review and one
  checklist per kind of artifact (checklists.md), run at the review dial (step
  9's at the worker-review dial), with the five sets of focus areas the
  checklists build on and the author's pre-review sweep — and the levelled
  security review (off, the default · diff · trace) with its three threat
  models, a targeted per-commit security pass, run where the human sets the
  security dial, and a coverage check before a push. Loading it runs no review —
  spawn the registered reviewer by name.
---

# adversarial-review

## Adversarial Review Protocol

Adversarial reviews use a separate agent instance acting as devil's advocate.
The reviewer agent has READ-ONLY access to the repository — it writes only in
the sandbox its prompt names
([§ Before a review spawns](#before-a-review-spawns)) — and produces a
structured report with concerns, counter-proposals, what it could not verify,
and a verdict (PROCEED / CONSIDER / PAUSE).

Only the **human** can skip or lighten an adversarial review. The implementing
agent must never skip its own review, and never lowers a dial to avoid one — the
dials are set by the human, per piece of work
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
Each review fires at its node ([§ Review nodes](#review-nodes)) — outside Phase
0 with the checklists that section adds to a commit's own review — and every
session ends with the full review ([§ The full review](#the-full-review)), which
**no dial removes**. A review is skipped only by the human's explicit opt-out,
which is a separate mechanism from the dials and is likewise the human's alone.

> **Skip resistance rule**: If you find yourself reasoning about why _this
> particular case_ doesn't need a review, that reasoning is the signal it does.
> The urge to skip is highest when the review would be most valuable. The only
> valid skip is an explicit opt-out from the human in the current conversation.

A review is only worth the evidence behind it, so the reviewer is held to the
same sourcing standard as the agent it is reviewing:

> **Sourced-claims rule**: every repo-state claim in a reviewer's own report
> carries `[measured:]`, `[read:]`, or `[relayed:]` with its evidence
> ([§ Sourced claims](../../../DEV.md#sourced-claims)). Reviewers hold Bash —
> run the command rather than repeating what the implementing agent said. The
> dispatching agent states this requirement in the prompt; it is not assumed.

### How to Run an Adversarial Review

Spawn a separate agent instance with read-only access to the codebase, and write
access only to the sandbox its prompt names, if any. The implementing agent or
human initiates the review by providing:

1. The review, one of:
   - a review node and the one checklist it runs;
   - the checklists one reviewer runs together at a Phase-0, delta or lite node,
     on a commit outside Phase 0, or at a small path-B change's merged review;
   - the full review;
   - the security review and its level.
2. The relevant files or diff to review
3. Context about what was built/proposed and why

The reviewer agent produces a structured report. The implementing agent or human
then resolves each concern as [§ Resolution Rules](#resolution-rules) gives
before proceeding.

Tool-specific examples:

- **Claude Code**: invoke the registered `reviewer` by name, with the `review`
  dial's model — step 9's, the `worker-review` dial's — as its `model` parameter
  ([§ Review nodes](#review-nodes)) — it carries the role, constraints, and
  output format below — for every review node, the full review and every
  security review. Where the registered agent is unavailable, retry from a later
  turn first (an agent file edited in this turn reaches spawns only from the
  next); only then fall back to a general-purpose subagent with
  `.claude/agents/reviewer.md` pasted in whole, the review line naming the
  fallback — never for a security review, a pass or a review that reads a pass,
  which wait for a later turn and then go to the human.

### Agent Prompt Structure

Every adversarial review prompt follows this structure:

1. **Role**: "You are an adversarial reviewer — a senior engineer whose job is
   to find problems, challenge assumptions, and propose better alternatives."
2. **Context**: What was built/proposed and why
3. **Focus areas**: Specific to each review type (see below)
4. **Constraints**: Read-only, writing only in the sandbox the prompt names, if
   any; must produce structured output
5. **Output format**: Concerns list (numbered, with severity, each with its
   proposed fix), counter-proposals, a Not verified list (each item with why, or
   `none`), verdict with its percentage (§ Verdict Definitions)

### Verdict Definitions

- **PROCEED**: No significant issues found. Note minor observations if any.
- **CONSIDER**: Issues found that are worth thinking about but don't block
  progress. List specific concerns, each with its proposed fix.
- **PAUSE**: Significant issues found that should be resolved before continuing.
  List blocking concerns with rationale for why they block, each with its
  proposed fix.

Each verdict carries a percentage: the reviewer's confidence in the verdict it
gives, not a score of the work.

### Resolution Rules

- Human always has final authority
- **Not verified** items owe no fix round: the author relays each to the human
  in the turn's report, and supplies a missing input and re-spawns only where
  the rules below already owe a review.
- PROCEED: continue immediately
- CONSIDER: apply or decline each proposed fix, then continue (the bullet "A
  CONSIDER is a real consider" below)
- PAUSE: present concerns to human, wait for decision before continuing
- **PAUSE default for checklist 4 outside Phase 0, pre-commit**: when a review
  of a change outside Phase 0 returns PAUSE with a blocking concern from
  [checklist 4](./checklists.md#4-code), and the change is not yet committed,
  the default _proposal_ to the human is discard-and-retry, not patch-in-place —
  name the specific confusion, and re-implement once the human confirms. This
  sets the default proposal only — it changes nothing about "present concerns to
  human, wait for decision"; the human can still choose to patch instead.
- **Severity sets what a point owes** — the human's rule. A BLOCKER or IMPORTANT
  point is resolved as the bullet below gives, and re-verified by the reviewer
  instance that raised it only where that bullet owes it (the fix rounds below).
  A MINOR point is logged in the plan file, or fixed with no re-verify, the fix
  kept inside the sentences or lines the reviewer quoted — wider, and the change
  grows (below); a re-verify never re-reviews a MINOR fix, and the diff it is
  handed names each one as such. After the commit a review read — the full
  review's points included — a MINOR point is logged, not fixed. Security review
  findings keep their own path ([§ Fixes and record](#fixes-and-record)). A
  context-free check — the handoff's ([checklist 5](./checklists.md#5-handoff))
  and
  [`fanout` § 4](../fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)'s
  — is one round, the human's rule: its must-fix points, BLOCKER and IMPORTANT,
  are applied, its MINORs logged in the plan file, and nothing is re-validated.
- **A MINOR changes a meaning** — the human's rule. A reviewer raises a MINOR
  point only where its fix changes what the text means; in code, what the code
  does or a convention the `conventions` skill states
  ([`.claude/agents/reviewer.md` § Report](../../agents/reviewer.md#report)).
  Length alone is the lint's, and wording alone no review's: such a point is
  declined in a word. Checklists 6's and 1's readability items
  ([DEV.md § Prose](../../../DEV.md#prose)) are the places a review raises the
  rest of the prose rule.
- **A fix lands by the edit tool, and is seen landed.** A review's fix is
  applied with the edit tool, never `sed -i` or a script — but for a mechanical
  fix to code under `src/`, made by a script on the conditions of
  [`.claude/hooks/README.md` § Roster — the governance-guard](../../hooks/README.md#roster--the-governance-guard),
  item 12, the human's exemption. The author sees it in `git diff`, or
  `git diff --staged` once staged, before the commit.
- **A CONSIDER is a real consider** — the human's rule. At CONSIDER or PAUSE the
  reviewer gives each point a proposed fix: the exact replacement text, quoting
  the text it replaces, or a precise instruction
  ([`.claude/agents/reviewer.md` § Report](../../agents/reviewer.md#report)).
  The author applies each proposed fix as written — an instruction's edit kept
  inside the sentences or lines the reviewer quoted; wider, and the change grows
  (below) — or declines it in one line with its reason, in the plan file or the
  DONE report, leaning to decline a point about wording or style. A false claim
  — a document or a test that says what is not so — or a runtime defect is
  always fixed. Of the proposed fixes applied as written, only one for a BLOCKER
  or IMPORTANT point that changed a line of code or of a test that is not a
  comment, which `git diff` decides, is re-verified; a fix applied as written
  that changes no such line — documentation, or governance prose — gets none (a
  hook's or script's code and tests count as code), and a verdict resolved by
  declines and such fixes ends with no re-verify. A fix of the author's own in
  place of the proposed one is an edit after the verdict (below). The re-verify
  resumes the reviewer instance that raised the point (the fix rounds below),
  never a fresh instance: where that instance cannot be resumed, the point and
  its diff go to the human. A PAUSE stays the human's to decide; once the human
  chooses to patch, each fix applied is re-verified, or not, by the same test;
  declining a PAUSE's point is the human's. A fix that grows, and a REROLL,
  still get a fresh full round. A security review's findings keep their own path
  ([§ Fixes and record](#fixes-and-record)), and a context-free check's must-fix
  points are applied (the severity bullet above).
- **Fix rounds re-verify just the quoted sentences and their paragraph**. When
  fixes are re-reviewed, a fix round edits only the sentences the reviewer
  quoted, plus their paragraph, and the same reviewer re-verifies just those. A
  new full round runs only when the human asks for one or the change grows. For
  tests and code the scope is the lines the reviewer cited plus their enclosing
  function or test block. **The change grows** when the fix's diff touches
  anything outside the fix round's scope (prose or code), or when a finding
  about something missing has no quoted paragraph or cited block to land in —
  one `git diff` decides it, not the agent's judgement. The re-verify resumes
  the reviewer instance that raised the findings (`SendMessage` to its agent id
  — a deferred tool, loaded with ToolSearch `select:SendMessage`), handed the
  fix round's diff, so it re-reads with its own context; where that instance
  cannot be resumed — its agent id is lost, or the send fails — the point and
  its diff go to the human, never to a fresh instance (the bullet above). A
  discard-and-retry after such a PAUSE (the bullet above) is not a fix round; it
  gets a full round of its commit's review. A full round is always a fresh
  instance.

- **An edit to the rule text after a reviewer's verdict goes back to that
  reviewer before the commit**, but for a proposed fix applied as written,
  re-verified only where the CONSIDER bullet above owes it; a commit message,
  which no reviewer reviews, needs no re-verify — the human's exemption. A
  discard-and-retry after such a PAUSE stays a full round. Any other edit that
  answers a BLOCKER or IMPORTANT finding is a fix round whenever it is made (the
  bullet above), and is re-verified before the commit that carries it; a MINOR
  fix is not (the severity bullet above). Any other change made after a
  reviewer's last verdict and before the commit that carries it — a reflow, a
  wording of the author's own, however small — is re-verified by the instance
  whose verdict it follows, handed its own diff against the text that instance
  last read (so keep a copy at each verdict), going to the human where that
  instance cannot be resumed; where it touches anything outside what that
  instance has reviewed, the change grows and a full round runs (the bullet
  above). Either way every line the commit changes is one a reviewer has read or
  proposed, or — a MINOR fix's — one the session's full review reads with the
  rest of the SHA list.
- **A fix-only commit is re-verified where owed, not reviewed again** — the
  human's rule. A commit whose every change answers findings of a review already
  recorded — the full review's, a whole read's before a gate, or a review whose
  verdict an earlier commit carries — gets no review node of its own and none of
  the checklists [§ Review nodes](#review-nodes) adds outside Phase 0: the
  reviewer instance that raised the findings re-verifies it, as a fix round
  above, before it lands, and its review line is that re-verify's,
  `re-verify of checklist <its checklist>, fresh: <verdict> <n>%`, the checklist
  the raising review ran — `re-verify of checklist 8, fresh: …` for the full
  review's. Where its every change is a proposed fix applied as written that
  owes no re-verify (the CONSIDER bullet above), none runs, and its review line
  is the raising review's own with `, proposals applied as written` added —
  `checklist 8, fresh: CONSIDER 85%, proposals applied as written` for the full
  review's. On a commit that touches a governance document only a re-verify of
  checklist 6 or 8, run fresh, or the raising line of either with
  `, proposals applied as written`, stands in for `checklist 6, fresh`; a fix
  answering another review's findings that touches one still owes checklist 6,
  fresh. A fix that answers a security review's findings keeps its own review,
  since a security review's re-verify has no line form; and at `diff` or `trace`
  a fix-only commit that touches a governance document is re-verified, by
  proposals applied as written too, and its re-verify also reads checklist 6's
  security item over its diff, standing in for the checklist 6 review that
  carries it. A commit that changes anything a finding did not ask for is not
  fix-only, and its node runs; a fix-only commit made before the session's full
  review is read by it with the rest of the SHA list. `full review, <SHAs>: …`
  or `full review: …` alone is no review line.
- **Rounds are bounded in a review of documentation, governance or prose** — the
  human's rule. A point about the prose is taken only where it changes what an
  agent does or corrects a fact an agent or the human relies on, and any other
  is declined in a word, in the plan file; a re-verify that raises only MINOR
  points about the prose ends the review, and what it raised is logged in the
  plan file or fixed with no re-verify. A finding about code, a test, or a
  source and a sink is never a point about the prose: it is taken, or declined
  in one line with its reason where the CONSIDER bullet above allows — its
  rounds bounded by the bullet below — or goes to the human.
- **Rounds are bounded in a review of code and tests too** — the human's rule,
  on trial. A MINOR point about code or a test gets no re-verify: it is fixed
  under the node's deterministic checks, or logged — at Phase 0 in the brief of
  the worker that implements the function, to be added red-first and cited in
  its cluster
  ([the `one-shot` skill § Updating tests](../one-shot/SKILL.md#updating-tests));
  at a function's own review, step 9 of
  [the `one-shot` cluster](../one-shot/SKILL.md#the-cluster), in the worker's
  DONE report and the orchestrator's ledger, which the full review reads. A
  MINOR security point with no realistic source becomes a one-line stated limit
  in the artifact it concerns. Only an IMPORTANT or BLOCKER point whose fix
  changed code or a test is re-verified again (the CONSIDER bullet above).
- **Batch-fix review findings now.** When a review surfaces multiple concerns,
  resolve all of them in the current commit — each fixed, or its proposed fix
  applied or declined as the bullets above allow — rather than deferring one or
  asking the human to pick, unless one is out of scope — that one goes to the
  human. Deferred issues cost more than fixed ones: the context you hold now is
  worth more than the context you'd rebuild later. Each verdict still gets one
  fix round, and rounds are bounded — except where the bullets above decline a
  point, log a MINOR one, or end the rounds.
- **A fix that restores or removes a rule is searched for before it is staged.**
  Its key terms are searched for across every file of the node — every group's,
  where its review is split
  (`git grep -n -F -e "$term" -- <the node's paths, each quoted>`) — each hit is
  re-read, and the same rule is fixed wherever another file states it, or should
  and does not. Each edit the search makes is resolved as the bullets above give
  — a fix round's scope, an edit after a verdict, a change that grows — none of
  them changed by this one.
- Never skip a PAUSE verdict — it exists to protect the codebase
- **Cite the ruling you are resolving against.** A resolution that appeals to
  what the human, a review, or a prior decision settled produces the record —
  see [§ Ruling provenance](../../../DEV.md#ruling-provenance).

### Design challenge

Read by [checklist 1](./checklists.md#1-readme-and-twins) at Phase 0.

<strong>Focus areas:</strong>

- Does the ubiquitous language in the README align with the rest of the
  codebase? Any naming collisions, synonyms, or redefinitions?
- Are any domain concepts missing from the ubiquitous-language glossary? The
  bullet above asks whether the named concepts are the _right_ names; this one
  asks whether every concept the module works with is named at all. A concept
  the README uses and the glossary never names is the gap.
- Are bounded context boundaries correct — is this module doing too much or too
  little?
- Does the README design suggest a clean separation of concerns, or will it
  produce tangled implementation phases? (This is what the architectural sketch
  will need to reflect — catch the problem here, before types lock it in.)
- Are there simpler alternatives that achieve the same goal?
- What edge cases are missing from the spec?
- What decisions will be hard to change later?
- Does this follow existing patterns in the codebase, or introduce new ones
  unnecessarily?
- Are the types over- or under-specified?
- **Security**: the module the README describes, read against the trust
  boundaries and the checklist of each threat model whose paths it touches
  ([§ Threat models](#threat-models)): what untrusted input it takes in, which
  boundary that input crosses, and where it could meet a sink.

### Architectural sketch challenge

Read by [checklist 2](./checklists.md#2-docs-sketch-types-and-stubs) at Phase 0
and on a commit outside Phase 0 that changes a sketch or the types
([§ Review nodes](#review-nodes)).

Where no DOCS is owed
([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
the stubs' signatures and JSDoc stand in for the sketch and its diagram in the
areas below.

<strong>Focus areas:</strong>

- Is the sketch at the right level of abstraction — does it constrain structure
  without prescribing implementation? (No function names, variable names, or
  pseudocode should appear.)
- Are the named execution phases the right granularity? Are any phases too
  coarse (should be split) or too fine (should be merged)?
- Does each phase have a single, distinct responsibility? Are there hidden
  dependencies between phases that should be made explicit?
- Are the structural constraints complete? Are there failure modes, async
  boundaries, or edge cases not captured?
- Is the "out of scope" section correct and complete? Does it explicitly name
  things callers are responsible for?
- Does the sketch use the ubiquitous language from step 0.1, or has new
  terminology crept in?
- Is the sketch consistent with the types defined alongside it in 0.3? Do domain
  terms in the sketch map cleanly to types?
- **Data flow**: Does the sketch's Mermaid flow diagram make sense? Is data
  passed through phases that don't use it? Are any transformations redundant —
  data restructured into an equivalent shape under a different name? Is the data
  state at each phase boundary as slim as it could be? Does the diagram use the
  ubiquitous language consistently? Are domain-agnostic utilities (freeze,
  merge, clone) correctly omitted as invisible, and domain-related functions
  correctly shown as nodes?
- **Security**: the data flow the sketch draws, read against the trust
  boundaries and the checklist of each threat model whose paths the unit touches
  ([§ Threat models](#threat-models)): what crosses a boundary, what is trusted,
  and where untrusted input meets a sink. Where no DOCS is owed, with no sketch,
  the types and stubs carry the same question.
- **Presentation-component exception**: if the DOCS is a presentation-component
  module under
  [`phase-0` docs-sketch.md § Data flow diagram](../phase-0/docs-sketch.md#data-flow-diagram)'s
  presentation-component exception (a render component owning no
  downstream-consumed derivation), apply the component/prop-flow rules instead —
  confirm the diagram is genuinely wiring (props-down / callbacks-up) and that
  the module owns no derivation a downstream consumer reads (if it does, it
  belongs in a data-state diagram). Do NOT flag the orchestrator/component/
  library nodes or the prop/callback edge labels as violations: the
  node-and-identifier bans are suspended for that diagram mode.

### Test strategy challenge

Read whole by [checklist 3](./checklists.md#3-skipped-test-files) on a commit
outside Phase 0 that brings a test live ([§ Review nodes](#review-nodes)).
Wherever a function has a Phase 0 suite,
[checklist 3](./checklists.md#3-skipped-test-files) reads only its triangulation
check, beside the checks it adds.

Where no DOCS is owed
([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
the stubs' signatures and JSDoc stand in for the sketch and its diagram in the
areas below.

<strong>Focus areas:</strong>

- **Triangulation check**: Can this first test be passed by returning a
  hardcoded value? If yes, name the second test that makes hardcoding
  impossible. A test suite that doesn't triangulate produces implementations
  with hardcoded values that survive beyond the first increment.
- **ZOMBIES coverage**: Does the test sequence move from Zero/null/empty → One →
  Many → Boundaries? If the first test is a complex happy-path case, the
  ordering is wrong — start simpler.
- Are we testing behavior or implementation details?
- What edge cases are missing?
- Are we over-testing (brittle tests that break on refactor)?
- Is the test naming clear and descriptive?
- Does the test ordering follow convention (feature → happy → edge → error)?
- **Data flow coverage**: Do the tests exercise each data transition shown in
  the peer DOCS.md Mermaid flow diagram, or only end-to-end behavior? A suite
  that only covers start-to-finish can pass even when intermediate
  transformations are broken in compensating ways. Each arrow in the flow should
  have at least one test that would fail if that specific transformation were
  removed or wrong.

### Implementation audit

Read by [checklist 4](./checklists.md#4-code) wherever a function has a Phase 0
suite, and on a commit outside Phase 0 that changes code
([§ Review nodes](#review-nodes)).

Where no DOCS is owed
([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
the stubs' signatures and JSDoc stand in for the sketch and its diagram in the
areas below.

<strong>Focus areas:</strong>

- **Structural quality**: Does the implementation reflect the DOCS.md
  architectural sketch? Are the named execution phases present and distinct? Are
  concerns properly separated, or have phases been collapsed into an
  undifferentiated block to pass tests?
- **Twin-doc conformance**: where the module owes a twin
  ([`phase-0` twins.md § The twin-doc value](../phase-0/twins.md#the-twin-doc-value)),
  does this change conform to it — the identities, ownership, lifetimes and
  predictions it records? **Where the change and the twin disagree, FLAG the
  divergence; do not decide it.** A twin is an architectural contract on the
  same footing as `DOCS.md`, so which of the two is wrong is the human's call.
  Report the specific line of the twin and the specific behaviour that departs
  from it. _This check reaches inconsistency with the **written** model only_ —
  whether a change fits the model nobody wrote down is the human gate's. At
  `twin-doc: none` the bullet is n/a and the DOCS.md sketch above carries the
  structural question alone.
- **Hardcoded values**: Are there hardcoded or special-cased values that should
  have been triangulated away? If the implementation returns a fixed value for
  any non-trivial input, triangulation was incomplete.
- Is this the simplest solution? Could it be done in fewer lines?
- Are there existing utilities being ignored (check the `@utils/` import alias —
  tsconfig maps it to the shared utilities package)?
- **Loss lens (doc changes)**: diff every touched `README.md`/`DOCS.md` against
  the baseline; where the change is in
  [`lossless-editing` § Scope](../lossless-editing/SKILL.md#scope), anything
  present at baseline, absent in the result, and missing from the change's list
  of what was dropped is a finding — enumerate it BEFORE judging style
  ([§ Large-task discipline](../lossless-editing/SKILL.md#large-task-discipline));
  in an ordinary edit, which owes no list, anything still true and needed that
  went missing is.
- Does it follow the codebase's functional conventions (no this, no mutable
  closures)?
- Are there subtle bugs (off-by-one, null handling, async footguns)?
- Is error handling appropriate (validate at boundaries only)?
- Dead code: are there commented-out blocks, unreachable branches, or leftover
  TODO stubs to remove?
- Would a junior developer understand this without explanation?
- **Sandbox Checkpoints**: for user-observable features, confirm the FLAG with
  its action and observation
  ([`one-shot` § Reports](../one-shot/SKILL.md#reports)) for a function with a
  Phase 0 suite, or else a 🔍 sandbox checkpoint present and reachable (see
  [§ Sandbox Checkpoints — user-observable features](../../../DEV.md#sandbox-checkpoints--user-observable-features)).
- **Security regressions**: where this increment touches untrusted input or a
  trust boundary (parsing untrusted input, shelling out, rendering user-supplied
  content), check for injection, XSS, and the OWASP Top 10. No-op for pure
  content/markdown increments.
- **Data flow**: Sketch the actual intra-file data flow as Mermaid (ephemeral,
  not committed). Compare the file's inputs and outputs against the peer DOCS.md
  Mermaid flow diagram for contract match. Is the intra-file flow simpler or
  more complex than the sketch implied? Is anything carried further than needed?
  Are there redundant transformations the sketch didn't catch? If divergence,
  describe it in prose — the user decides whether the implementation drifted or
  the sketch needs updating.

### Pre-merge review

Read by [checklist 6](./checklists.md#6-docs-and-governance), scoped to one
commit — at a whole read, to its files — and by
[checklist 8](./checklists.md#8-the-full-review), the full review
([§ The full review](#the-full-review)).

Where no DOCS is owed
([`phase-0` § 0.3](../phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
the stubs' signatures and JSDoc stand in for the sketch and its diagram in the
areas below.

<strong>Focus areas:</strong>

- Cross-file consistency: do naming, patterns, and conventions align?
- Documentation sync: do README, DOCS.md where one is owed, types, JSDoc, and
  tests all agree — and where none is, is the README's no-DOCS line still true?
  Include Phase 0 step 0.2. At `twin-doc: none` there is no document to audit —
  the discharge is the recorded answer, so the check is that the settings line
  records the twin-doc answer. At any other value every named twin document must
  exist, describe what was built, and still name the right model; if these
  increments changed what this work owes an account of, the value is stale.
  **Judge whether the recorded answer is still _true_ of the changeset, not
  whether it was ever _wise_** — the latter is the design challenge's question,
  and re-opening it here turns the merge gate into a second design review.
- Missing test scenarios: are there untested code paths?
- Convention compliance: does the full changeset follow the `conventions` skill
  and DEV.md?
- Architecture: does this fit cleanly into the existing layer stack? Does the
  final implementation match the DOCS.md architectural sketch, or did
  implementation drift from the Phase 0 design?
- Scope: did we add anything beyond what was requested?
- Cross-increment coherence: do decisions made in increment 1 hold through
  increment N? Watch for naming drift, abstraction leakage, and inconsistencies
  that accumulate past increment-level review.
- **Loss lens (doc changes)**: across the whole changeset, diff every touched
  doc against the baseline and enumerate, for a change in
  [`lossless-editing` § Scope](../lossless-editing/SKILL.md#scope), anything
  present at baseline, absent in the result, and missing from the lists of what
  was dropped — BEFORE judging style
  ([§ Large-task discipline](../lossless-editing/SKILL.md#large-task-discipline))
  — and, for an ordinary edit, which owes no list, anything still true and
  needed that went missing. For a section re-drafted in scope, also the floor
  and word-diff commands with their output, the filler count, both cold-reader
  reports and the questions they were asked, the blind seam test, and one
  sentence picked at random read against its baseline neighbour
  ([`lossless-editing` § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary)).
- Type contract integrity: are the types still the single source of truth, each
  where
  [`conventions` § 2](../conventions/codebase-conventions.md#2-type-location-convention)
  puts it? Flag casts, `any`s, or parallel type definitions added during
  increments. No-op for pure content/markdown increments.
- Test coverage coherence: read together, do the tests form a coherent ZOMBIES
  story? Any integration-level gaps invisible in a single increment's test file?
  No-op for pure content/markdown increments.
- Security: an OWASP Top 10 pass across the changed files, scaled to the
  changeset — no-op for pure content, thorough where code touches untrusted
  input or a trust boundary.
- **Sourced claims**: across the whole changeset, a repo-state claim a later
  reader acts on — in a RESUMPTION POINT, a handoff or a review report — that is
  false, or that no `[measured:]`/`[read:]`/`[relayed:]` evidence supports — a
  bare claim among them — is a finding; a tag's or a line's form is not, the
  human's rule ([§ Sourced claims](../../../DEV.md#sourced-claims)). Run
  `npm run check:governance` yourself rather than accepting a reported count.
- Non-Negotiable Invariants: confirm every invariant in
  [§ Non-Negotiable Invariants](../../../AGENTS.md#non-negotiable-invariants)
  holds across the full changeset.

## Security review

A security review runs at the `security` level the human sets for the work,
recorded as `security: <level>` on the commit settings line, after the `review`
key and before the direction word (`prospective`); every commit records every
dial, so an unset level is the default, `off`
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
At `off` no agent security review runs unless the human asks for one: the human
sets `diff` or `trace` for a commit, a session or a deliverable, or asks for a
review on demand. It is not a review node: the `review` dial sets only its
model, and the security bullets of the focus areas stay in force beside it, in
the reviews that read them, at `security: off` too.

### Levels

| Level   | The reviewer reads                                                                                                                                                                                                                             | It reports                                                                          |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `off`   | nothing — no agent security review runs                                                                                                                                                                                                        | —                                                                                   |
| `diff`  | the session's changed lines, against the checklist of every threat model whose paths the changeset touches                                                                                                                                     | each finding as file:line and its class, with source → sink, or "source not traced" |
| `trace` | everything `diff` reads; then, for each sink the changeset touches or adds, the code from every untrusted source its threat model names to that sink, across files; and, from each source the changeset adds, forward to every sink it reaches | `diff`'s report, with file:line for every hop of a path                             |

At `trace`, a suspect line with no reachable untrusted source is not a finding;
the report names the sources it looked for.

### When it runs

Where the human has set `diff` or `trace` for the session or a deliverable, or
asks for a review: once per session, over the session's SHA list — or the
deliverable's — after the deterministic checks the session ran have passed — or
fail only where they failed at the session's baseline — and before the full
review over the same SHA list ([§ The full review](#the-full-review)). No
security reviewer spawns on a tree that is red anywhere it was green. Until one
script runs every deterministic check, the dispatcher pastes into the prompt
each command it ran with its exit code and its baseline result, and names any
check it did not run; a check that is not pasted did not run, and nothing claims
a scanner the repository does not have (Semgrep, zizmor) ran. Lint is not a gate
here: its `sonarjs` rules overlap some checklist items below, and the items
stay.

It is run by a fresh registered `reviewer`, spawned with the `review` dial's
model as every review but step 9's is ([§ Review nodes](#review-nodes)); name
the review in the prompt: "security review (diff)" or "security review (trace)".

#### A pass per commit and a coverage check before a push

At `diff` or `trace` — set by the human for the commit, its session or its
deliverable — a commit also gets a security pass of its own, at that level, by a
fresh registered `reviewer`, over the commit's staged diff, before the commit
lands, where the commit:

- touches one of these paths: `package.json`, `package-lock.json`, `.npmrc`,
  `patches/**`, `.github/**`; the build-time code `docusaurus.config.ts`,
  `src/plugins/**`, `sidebars/**` and `babel.config.js`; `scripts/**`,
  `.husky/**`, `.vscode/**`, `.claude/settings*.json`, `.claude/hooks/**` and
  `.mcp.json`; and the configs that decide what passes — `eslint.config.mjs`,
  `eslint.fix.config.mjs`, `eslint-rules/**`, `vitest.config.ts`,
  `vitest.workspace.ts`, `stryker.config.mjs`, `tsconfig*.json`,
  `.prettierrc.json`, `.prettierignore`, `.editorconfig`,
  `.markdownlint-cli2.jsonc`, `.ls-lint.yml`, `.gitignore` and any
  `.gitattributes`, which decides what a diff shows;
- touches a path git renders as binary, whose lines no grep reads;
- adds, renames or copies an agent definition or a skill, or changes a
  frontmatter key that grants or loads: in an agent definition `tools`,
  `disallowedTools`, `permissionMode`, `skills`, `mcpServers`, `memory`, `hooks`
  or `model`; in a skill `allowed-tools`, `disallowed-tools`, `hooks`, `model`,
  `context` or `agent`;
- adds a line that carries an HTML, eval, message, iframe, process or storage
  sink, or a URL or model source — in `src/**` or in the MDX under
  `spiralearn/**`, where a read of the environment, the file system or the
  network counts too; or
- adds, in `src/**`, a coverage or mutation directive (a v8, c8 or
  `node:coverage` ignore, a Stryker disable), which the pass judges as
  [checklist 4](./checklists.md#4-code)'s v8 ignore pair item whatever threat
  model its path falls under — anything else it hides is a gate weakened.

The pass is read by the commit's own review, the human's rule: the one fresh
registered `reviewer` its review node spawns ([§ Review nodes](#review-nodes)) —
a Phase-0 node's, checklist 6's — with the checklists
[§ Review nodes](#review-nodes) adds to it outside Phase 0 — or step 9's
checklist 4 — also reads the checklist of each threat model whose paths the
commit touches, at the dial's level, and the plan's ledger carries the pass's
line, `security <level> (staged), fresh: <verdict> <n>%`, beside the node's own,
naming the commit. Only a commit with no review node of its own gets a fresh
reviewer for the pass alone. Where the trigger fired on a function's commit, the
step-9 reviewer that reads its pass — the function's own, or a wave batch's
holding it — runs on the `review` dial's model, not `worker-review`'s, the
human's rule. At `off`, the default, no pass runs and none is owed, and a firing
trigger spawns nothing. Each list above gains an entry the first time such a
file appears, not in advance; the entries already listed stay.

A commit that touches a governance document — the skills and agent definitions
under `.claude/`, `.claude/README.md`, `CLAUDE.md`, `AGENTS*.md`, `DEV.md` and
`HUMANS.md` — and meets none of these gets no pass of its own, the human's rule:
its [checklist 6](./checklists.md#6-docs-and-governance) review, run by a fresh
registered `reviewer`, carries the security item, and, at `diff` or `trace`, the
session's review and the coverage check before a push still read it. The trigger
below still runs on every commit, at `off` too, since only its run shows that
none of these fires.

The trigger is a script, `npm run check:security-trigger`, whose lists are the
canonical copy of these — with entries beyond them, the symlink and submodule
reasons and the wider governance documents among them
([scripts/README.md § Security trigger](../../../scripts/README.md#security-trigger)):
it reads the staged change — inside a git hook, the hook index — or, with
`--sha <sha>`, one commit against its parent, and with `-- <path>…` only those
paths; it prints each reason and each governance document, and exits 3 when the
trigger fires, 0 when it does not and 1 when it could not finish, which is never
a clearance. The author runs it from the repository root over the commit's own
paths that are staged,
`npm run check:security-trigger -- -- <each staged path, quoted>` — a given path
with nothing staged is refused, exit 1 —; no git hook runs it, the human's rule.
A line the author reads as one of these fires the trigger too: a run that prints
no reason is not a clearance.

First in the commit's own shell invocation, before its `git add`, the opener
[the `commit` skill § Shared-worktree commit form](../commit/SKILL.md#shared-worktree-commit-form)
publishes runs over its paths, so the commit takes what is staged, which the
opener proves the working tree matches; on either failure the change goes back
to its reviews as an edit after their verdicts. The deterministic layer still
runs on every commit: the static gate a path gives it runs `npx eslint` over
code ([`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate)), and a
pass's prompt pastes that output — no hook blocks a commit on lint. The pass is
prepared as [§ Before a review spawns](#before-a-review-spawns) gives. In a
fan-out, step 9 of [the `one-shot` cluster](../one-shot/SKILL.md#the-cluster)
stages a worker's paths and routes them through the trigger and, at `diff` or
`trace`, the pass.

Where the human set a level for the session, the session's review above runs
before its full review, over the SHAs that full review reads, those with a pass
of their own included; a fix after it is covered by its own pass or by the
coverage check before a push. Each security review line, in the plan's ledger,
names what it covered: a commit's own pass names that commit; a session's review
names its SHAs one by one, or as a range only where the range holds no other
work's commits. A commit made before `9487853f` may carry its own pass line, or
be named by another body's line, in its body; that line stays its record, read
by hand, the human's rule.

Before the human is told a branch is ready to push, the author takes the base —
`git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}'`, or
`origin/main` where the branch has none — checks that
`git rev-parse --verify --quiet <base>` exits 0, and lists
`git log --format='%h %s' <base>..HEAD`. Each SHA with one settings line whose
level can be read — an older line's `ceremony:` key included, which sets no
level, the human's rule — is checked against the security review lines in the
session plans' ledgers — or, for a commit before `9487853f`, in its body — and a
security review runs over every one no line covers, at the level its own body
records, `diff` or `trace`. A SHA at `off`, the default, which a body recording
no level is read as, is listed for the human instead where the per-commit
trigger fires on it — `npm run check:security-trigger -- --sha <its full sha>`
(an abbreviated SHA is refused; `git rev-parse` gives the full one), as
[the `fanout` skill § 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)
gives — and passes unlisted where it does not. A line at a level below the one a
SHA's body records does not cover it, unless the human changed the level for
that work, a ruling cited where
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) puts it. Every
other SHA — one with no settings line, or none whose level can be read — is
listed for the human. The coverage check's verdict, and the lines of the reviews
it runs, go in the message that tells the human the branch is ready and in the
session plan's ledger. `npm run check:push-coverage` lists what this coverage
check owes from the settings lines alone, the human's rule
([scripts/README.md § Push coverage check](../../../scripts/README.md#push-coverage-check)):
each commit's status — owed, listed or unlisted — follows the rules
`scripts/lib/pre-push/judge-coverage.mjs`'s JSDoc gives, and the author runs it
by hand — no git hook runs it — and checks itself what it does not read: the
ledgers' security review lines, a pre-`9487853f` body's own line, a session's
SHA list, a ruling that changed a level; nothing beyond the opener above ties a
pass's line to the content committed.

Not yet closed — the push coverage check closes none of these (the trigger
script's own list,
[scripts/README.md § Security trigger](../../../scripts/README.md#security-trigger),
names what it does not cover): the commit is not bound to the index state its
pass read (`git ls-files -s`), and a reroll's reset leaves the failed attempt
staged; a governance file changed by a commit, or already dirty at launch, or
the gitignored `.claude/settings.local.json`, escapes a fan-out's check on the
governance files; nothing checks that a worker's commit stays inside its brief's
paths, so an edited gate config can reach the orchestrator's re-run; a review
over a SHA list reads `git show -M`, which prints a binary-rendered path as
"Binary files differ", without `--text`, `--no-ext-diff` or `--no-textconv`, and
the pass's own `--text` read has no bound on what it may print, an image or a
video included; a gate config a worker edits and leaves uncommitted reaches the
re-run too; an instruction written inside a worker's files is not yet named as
untrusted input to the reviewer; `git status` takes an optional lock on the
shared index (`--no-optional-locks` avoids it), and a function's paths sit
staged in that index through its review, where a commit with no pathspec would
take them; HUMANS.md's commands, and `.gitmodules`, are outside the trigger.

### Threat models

The reviewer applies every model whose paths the changeset touches; a path no
model names gets the developer and agent environment's.

#### The learner-facing site

Paths: `src/**` except `src/plugins/**`, `static/**`, and the pages
`spiralearn/**` renders.

- **What runs where.** GitHub Pages serves the static site Docusaurus built, at
  `https://codeschoolinabox.github.io/spiralearn/`: no server and no accounts.
  Learner-typed code runs in a Web Worker or an iframe in that learner's own
  browser — the snippetry debug runner's iframe is same-origin and unsandboxed
  (`src/lib/snippetry/debug/index.ts`). The local-LLM library downloads model
  weights from huggingface.co (`src/lib/study-lenses/lib/local-llm/catalog.ts`).
  No page imports it. Outside a deprecated tree only the program generator
  `src/lib/study-lenses/lib/coaithor/` does: its source for types alone, its
  tests also for the reply decomposition
  (`git grep -lE "from '[^']*local-llm" -- 'src/**/*.ts' 'src/**/*.tsx' 'spiralearn/**' ':(exclude,glob)src/lib/**/*deprecated*/**' ':(exclude)src/lib/study-lenses/lib/local-llm'`
  lists files under `src/lib/study-lenses/lib/coaithor/` only).
- **Assets.** The learner's browser session and the storage of the
  `codeschoolinabox.github.io` origin, which the organisation's other project
  sites share; the integrity of what the published pages show.
- **Untrusted.** Learner-typed code and text; URL parameters; messages crossing
  a Worker or iframe boundary; model weights fetched at run time and the text a
  local model generates.
- **Trust boundaries.** The Worker or iframe boundary between learner code and
  the page; every place learner, URL or model text becomes markup or code.
- **Out of scope.** A learner running hostile code against their own session; a
  compromise of GitHub Pages itself. No source reads `location.hash` or
  `location.search` to load code
  (`git grep -nE 'location\.(hash|search)' -- 'src/**'`), so no link carries
  code into another learner's browser; a change that adds one — sharing a
  snippet by URL — brings that case into scope, and a page that starts using the
  local-LLM library brings its weights and output into scope.

Checklist:

- A message across a Worker or iframe boundary: its shape validated, its origin
  or source checked, and nothing learner- or model-controlled reaching the page
  as code or markup.
- `eval`, `new Function`, `srcdoc`, a Blob URL or a same-origin unsandboxed
  iframe fed by anything but the learner's own code.
- `dangerouslySetInnerHTML`, `innerHTML` or rendering of learner, URL or model
  text.
- Prototype pollution or catastrophic-backtracking regexes on learner text or
  parsed input.
- Storage of the shared origin read back as code or markup, or written under a
  key another site could collide with.

#### Build and supply chain

Paths: `package.json`, `package-lock.json`, `.npmrc`, `patches/**`,
`.github/**`, and the code that runs at build time: `docusaurus.config.ts`,
`src/plugins/**`, `sidebars/**`, `babel.config.js`, and the MDX under
`spiralearn/**`.

- **What runs where.** npm installs dependencies on maintainers' machines, in CI
  and in the deploy workflow; `.npmrc` refuses an npm outside the `engines`
  range and fails an install whose dependency install script `allowScripts` does
  not list. The build runs Docusaurus, its plugins and every MDX file's imports
  and JSX expressions in Node. GitHub Actions run `.github/workflows/ci.yml` and
  `.github/workflows/deploy.yml`; the deploy workflow starts when CI completes,
  its build job's `if` is the guard on what gets published, and its deploy job
  holds `pages: write` and `id-token: write`. Dependabot proposes updates.
- **Assets.** The published site; the deploy job's token; maintainers' machines,
  where install scripts and the build run.
- **Untrusted.** Every npm package and its install scripts; GitHub event
  payloads a workflow reads (pull-request titles, branch names, commit
  messages); a fork's pull request. MDX content is committed straight to `main`
  by maintainers more often than it arrives by pull request, so no pull-request
  review stands between most of it and the build.
- **Trust boundaries.** Install time; the build, where MDX and plugins run as
  Node code; every `run:` step that reads event data; the deploy build job's
  `if`; the deploy job's permissions.
- **Out of scope.** A compromise of GitHub, of npm's registry, or of an action's
  repository beyond what pinning to a full SHA prevents.

Checklist:

- A new or changed dependency, install script, `patches/` file or `allowScripts`
  entry.
- `.npmrc` relaxed, or the lockfile changed without a matching `package.json`
  change.
- MDX, a plugin or the Docusaurus config that reads files, the network or the
  environment at build time.
- A workflow's `permissions:` widened; the deploy build job's `if` weakened;
  `pull_request_target` or `workflow_run` checking out untrusted code;
  `${{ github.event… }}` expanded inside `run:`.
- A `uses:` not pinned to a full SHA; a checkout without
  `persist-credentials: false`; a secret reaching a step that runs untrusted
  code.

#### The developer and agent environment

Paths: `scripts/**`, `.claude/**`, `.husky/**`, `.vscode/**`, and the files that
define the quality gates: `eslint.config.mjs`, `eslint.fix.config.mjs`,
`eslint-rules/**`, `vitest.config.ts`, `vitest.workspace.ts`,
`stryker.config.mjs`, `CLAUDE.md`, `AGENTS*.md`, `DEV.md`. A path no other model
names falls here too.

- **What runs where.** Node scripts, git hooks and Claude Code hooks run on
  maintainers' machines with their privileges; agents run shell commands through
  the Claude Code hooks; `.claude/settings.json` sets what an agent may run
  without asking; the lint and test configs and the governance files decide what
  counts as passing.
- **Assets.** Maintainers' credentials (git, GitHub, npm, SSH) and files; the
  repo's quality gates — the lint rules and test configs, the hooks that block
  bad commits, and the settings that ask before a governance edit.
- **Untrusted.** Git-controlled strings that scripts and hooks read (file paths,
  branch names, commit messages, a tool call's JSON); content an agent reads —
  files, web pages, a subagent's output — which can carry instructions.
- **Trust boundaries.** A script or hook turning a string into a shell command
  or a path; a hook's allow or deny; the settings' permission lists; the gate
  definitions.
- **Out of scope.** An agent or maintainer deliberately defeating the hooks:
  they guard against momentum, not malice (`.claude/README.md`). An agent
  steered by content it read is in scope — that content is untrusted input
  above.

Checklist:

- A child process started through a shell or from an interpolated command string
  instead of an argument array.
- A path built from git output or tool input that can leave the repository.
- A hook that fails open on a security decision — failing open is right only for
  an advisory hook.
- `.claude/settings.json` widening `allow`, dropping a `deny` or `ask` entry, or
  an `env` key that switches a check off.
- A gate weakened: a lint rule turned off or scoped down, a test or check
  excluded, a governance rule that names a check dropped.
- A secret in code, docs, fixtures or logs.

### Built-in review commands

The reviewer cannot run slash commands. The dispatcher may add, as extra inputs,
the findings of `/code-review` (never with `--fix` or `--comment`) and of
`/security-review`. `/security-review` reviews the branch against origin's
default branch, so the dispatcher runs it only when `refs/remotes/origin/HEAD`
is set and `git rev-list origin/HEAD..HEAD` lists only the session's own SHAs,
and otherwise says it was skipped and why. The dispatcher may set
`refs/remotes/origin/HEAD` for it with `git remote set-head origin main`, which
writes a local ref only. Their findings only add to the checklist's; nothing
depends on them.

### Fixes and record

Findings are fixed in commits that pass every gate the work gives such a commit
on its way in — its deterministic checks; the reviews such a commit fires: the
review node its path owes ([§ Review nodes](#review-nodes)), with the checklists
that section adds outside Phase 0, its review run on the model the `review` dial
names
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line))
— and then, before the commit that carries the fix, the re-verify by the
reviewer instance that raised the finding — a security finding's always, another
review's where [§ Resolution Rules](#resolution-rules) owes it
([§ Resolution Rules](#resolution-rules)). At step 9 that model is the
`worker-review` dial's, as [§ Review nodes](#review-nodes) gives. A human gate
its path owes after such a commit, as for a changed contract, still follows it,
and the full review then reads these fix commits with the rest of the session's
SHA list. The security review's final verdict is recorded as a line —
`security trace: PROCEED 93%` — in the session plan's ledger, its rounds beside
it; a session's review line also names the SHAs it covered
([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)).

## Review nodes

A review node is the review a piece of work gets, at one of these points:

- a Phase 0 on path A, path B or the lite path
  ([the `phase-0` skill § Paths A, B and lite](../phase-0/SKILL.md#paths-a-b-and-lite));
- a function's implementation (step 9 of
  [the `one-shot` skill's cluster](../one-shot/SKILL.md#the-cluster));
- a handoff;
- a commit of documentation, governance or prose;
- a move, split or rename;
- a whole read — after a split, or before a Phase-0 human gate over several
  nodes' documents (below);
- a commit no other node covers, a config-only one among them, whose review is
  [checklist 6](./checklists.md#6-docs-and-governance), fresh, so every commit
  has a review line in the plan's ledger;
- [§ The full review](#the-full-review) below.

A fix-only commit gets none of them: its review is its re-verify, or the raising
review's line where none is owed ([§ Resolution Rules](#resolution-rules)).
Every node runs on the registered `reviewer`, and so does the full review. The
security review stays beside them where the human sets a level, with its pass
per commit, which the node's own reviewer reads. The coverage check before a
push runs at every level
([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)).

Outside Phase 0 a commit's own review also runs, in the same spawn, the
checklists its change owes:
[checklist 2](./checklists.md#2-docs-sketch-types-and-stubs) where the commit
changes a `DOCS.md` sketch or changes the types — a `types.ts`, a file in a
`types/` folder or a type in a code file — in any way, a doc comment, a move or
a deletion included; [checklist 3](./checklists.md#3-skipped-test-files) where
it brings a test live — a trivial fix's or a correction's —, read after the
change is written, with [§ Test strategy challenge](#test-strategy-challenge)
whole; and [checklist 4](./checklists.md#4-code) over its code — not its test
files, which are checklist 3's, nor a stub's JSDoc, which is checklist 2's. A
checklist the node already runs is not run again: a Phase-0 review already runs
2 and 3 where it wrote types and tests, step 9's runs 4. They run with the
node's own review: the same fresh reviewer runs them. Each gets its inputs in
[`.claude/agents/reviewer.md` § Per review](../../agents/reviewer.md#per-review);
wherever one is absent — a `types.ts` with no sketch beside it in a module that
owes one, a deleted `types.ts`, a sketch change in a module with no `types.ts` —
or the commit spans several modules, the dispatching agent names the input in
the prompt: a reviewer left to invent its own input reviews something nobody
chose. The review line names the node's own checklist first and the added ones
after it: `checklist 6, fresh (with checklists 3 and 4): PROCEED 90%`.

A move, split or rename of a governance document owes two nodes —
[checklist 7](./checklists.md#7-transport), and, as a commit that touches a
governance document, checklist 6 fresh — and one fresh reviewer runs both: its
line names checklist 6 with the other's items in the parenthetical,
`checklist 6, fresh (with checklist 7's items): PROCEED 90%`. Such a move too
large for one reader is split by file group, one fresh reviewer per group, never
by checklist, each moved text's source and destination in one group. The first
group's reviewer also reads each row of the transport account whose source and
destination still fall in different groups, against both files; each link from
one group into another's headings; and the commit-wide items — the lister's
re-run, nothing elsewhere going false, a rule amendment alone in its commit but
for the human's exemption
[the `commit` skill](../commit/SKILL.md#messages-and-bodies) gives. The
dispatcher's prompt lists the groups, each line names its group,
`checklist 6, fresh (with checklist 7's items; AGENTS.md group): PROCEED 90%`,
and the commit's verdict is the worst of the groups' and the whole read's
(below).

A review node runs on a context-free registered `reviewer`, never in its
author's context, spawned with the `review` dial's model as its `model`
parameter — the model of the session the human launched, its current model as
the agent last knows it, passed as its alias — the full review a downgrade fires
excepted, which runs on the pre-switch alias
([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch)) — unless the
human sets another for the work, the human's rule — its prompt naming one
checklist from [checklists.md](./checklists.md). The settings line's `review`
value records the model. Step 9's node runs on the `worker-review` dial's model
instead, each round of it and a wave batch's one reviewer included — the human's
rule
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
Unset, that dial is the `review` value. Two cases stay on `review`: a small
path-B change's merged review, below, and step 9 where the per-commit security
trigger fired on the function's commit, since that reviewer reads the pass
([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)).
Where the human names batching, one fresh reviewer reads several small config or
docs commits ([checklist 6](./checklists.md#6-docs-and-governance)) — the
docs-commit batch, apart from the `batch-review` dial's wave batch below. A
model other than the session's — but for that downgrade's full review — or a
docs-commit batch applies only to the work the human names — by commit, kind or
path — in the human's own message, or quoted with its ruling id in a launch
prompt or a brief, never drafted by the agent; the agent never sorts commits by
its own sense of size
([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch)) — but for a
small path-B change's mechanical count, below. A `worker-review` value names
step 9 by kind. Where a node wrote several kinds of artifact — a Phase-0, delta
or lite node — one fresh reviewer runs together the checklists, of 1 to 3, of
every kind it wrote or touched. It is the reader across the artifacts. A large
context is split by function group, one reviewer per group, never by checklist,
each line naming its group; the whole read below follows them. Elsewhere one run
for the node, but for the file-group split of a large move of a governance
document above. In a fan-out the orchestrator spawns it, never the worker. At
`batch-review: wave` — the human's dial
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line))
— step 9's node runs once over the functions of a wave batch awaiting review
when it spawns
([`fanout` § 1](../fanout/SKILL.md#1-decompose-from-the-type-defined-dag)): one
fresh reviewer, checklist 4 named once, one block per function — its paths, its
settings line, its twins' paths, its command block, its parent SHA, its
`signal:` lines, its bundle and its trigger result — and one verdict per
function judged on its own files, a point two of them share raised on each, no
verdict for the wave batch. Each block also carries the function's `red-first:`
and `checklist 4:` parts. A re-verify goes back to that instance with that
function's diff alone, a fix that grows runs a fresh round for that function
alone, Batch-fix's "current commit" is that function's, the security pass is per
function, and each function's line is
`checklist 4, fresh (wave batch <id>): PROCEED 90%`, `<id>` the one the plan
records
([`fanout` § 1](../fanout/SKILL.md#1-decompose-from-the-type-defined-dag)). A
function of the wave batch that reaches review after that reviewer spawned gets
its own fresh reviewer, its line the plain `checklist 4, fresh: …`.

**A small path-B change gets one merged review** — the human's rule. Where a
path-B change comes to 50 source lines or fewer, its delta and step-9 nodes run
as one. The count is lines added plus lines deleted in files that are neither
tests nor docs. It sums `git show --numstat --format= <sha>` for each delta
commit and `git diff --staged --numstat` for the implementation. The plan
estimates it and its Plan-agent pass checks it. The delta commits land as they
would, after their deterministic checks. Then one fresh reviewer, on the
`review` dial's model, runs, at the worker's step 9, every checklist those two
nodes run, over the delta's SHAs and the implementation's staged paths. Where
the change has more than one function, the orchestrator holds each worker at its
step 9 until the last reports a `BLOCKED — REVIEW` it does not send back
([the `fanout` skill § 6](../fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)).
Then one fresh reviewer runs the merged review over all of them, one block per
function as at `batch-review: wave`. It gives one verdict per function, and the
delta's points go on the first function's line. Where path B's step-6 human gate
fires, nothing is merged: the delta keeps its own review before that gate, and
step 9 reviews the implementation. The reviewer re-measures the count and writes
it on its one line, which names every SHA it covered, the implementation's once
step 10 commits it:
`checklist 1–4, fresh (merged, 37 source lines; <SHAs>): PROCEED 90%`. A count
over 50 the orchestrator reports to the human as a FLAG, the worker's step 10
waiting for the answer. A code point, and a missing test the worker can add red
first and cited
([the `one-shot` skill § Updating tests](../one-shot/SKILL.md#updating-tests)),
goes back to the worker under the cluster's steps 3 to 8. A point that changes a
test, a JSDoc, the README or the DOCS goes to the orchestrator. It counts as
resolved at step 9 once it is in the orchestrator's ledger, as a fix-only commit
after DONE or a delta's reroll. One that turns the function's suite red sends
the function to a fresh worker as a REROLL, the fix named in its brief. Every
deterministic check, the static gate, both unit runs, coverage and Stryker, and
the full review run as for any change. At `diff` or `trace`, a delta commit the
trigger fires on gets its pass before it lands, from a fresh reviewer for the
pass alone
([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)),
and the merged review reads each pass's line.

It runs after the node's deterministic checks pass, and before its commit where
it has one. At every node but the full review and a whole read before a gate, it
also runs after the author's pre-review sweep and checklist
([§ Before a review spawns](#before-a-review-spawns)). A small path-B change's
merged review is the exception to running before the commit: its delta commits
land first. No reviewer spawns while a check is red where it was green at the
session's baseline. Nor does one spawn while a `signal:` line is open: one whose
failure did not occur at the baseline and still occurs on the current tree. In a
wave batch, a function with one open stays out of the review until it closes.
Its inputs are the artifacts' paths, the parent SHA, the node's `signal:` lines
and its evidence bundle — at step 9, with the worker's `red-first:` and
`checklist 4:` parts — the spike's facts list where one ran
([the `phase-0` skill § Spike](../phase-0/SKILL.md#spike)), and whatever the
checklist names. A `signal:` line names one machine-named failure — a rule id, a
test name, a mutator — with its file and line,
`signal: <check> <id> <file>:<line>`. Until a script prints them and writes the
bundle to a path, the author writes one per new failure by hand, and the bundle
— the commands the node ran with their summary lines, verbatim — is pasted in
the prompt. Verdicts are resolved per [§ Resolution Rules](#resolution-rules) —
a re-verify, where one is owed, goes back to the same instance, and a PAUSE goes
to the human — and each run is one review line in the plan's ledger (at
`batch-review: wave`, one per function), naming the commit and its checklist and
`fresh`; a run of several checklists names them as a range,
`checklist 1–3, fresh: PROCEED 90%`, a commit outside Phase 0 its added
checklists after its node's own, as above, and a run that read the commit's pass
adds the pass's line. Under its review line, each point the review raised gets
one short line of its own: "changed X", "wording", or "declined: why". A line
such as "points 1–19 applied" records nothing, and is not written.

**A cold read before a delta's review.** On a path-B delta that writes or
touches a module's README, DOCS or twin
([the `phase-0` skill § Path B](../phase-0/SKILL.md#path-b--a-delta-phase-0)),
one fresh registered `reviewer` reads those documents first. It runs
[checklist 6](./checklists.md#6-docs-and-governance) on a whole read's inputs
([`.claude/agents/reviewer.md` § Per review](../../agents/reviewer.md#per-review),
checklist 6, item 5), after the pre-review sweep and before the node's review
spawns. Where a small path-B change's merged review stands in, it runs before
the delta's commit. Its verdict is resolved as
[§ Resolution Rules](#resolution-rules) gives, a PAUSE put to the human, before
that review spawns, and that review reads the result; the cold read owes no
re-verify. Its line is
`checklist 6, fresh (cold read before the node review): PROCEED 90%`. It adds a
read and removes none: a split node's whole read below still follows.

Where more than one reviewer reads one change — a large context split by
function group, a large move of a governance document split by file group, a
full review split by range — the dispatcher merges duplicate points before the
fix round — where two proposed fixes answer one point, one is applied and the
other declined — and each BLOCKER or IMPORTANT point that owes a re-verify
([§ Resolution Rules](#resolution-rules)) is re-verified by the reviewer whose
proposed fix was applied, or else by one of the reviewers that raised it, and
after that round a further re-verify goes only to a reviewer with an open
IMPORTANT-or-above point.

**A split review is followed by one whole read.** A split is one node's
artifacts — one one-shot's, one move's, one session's SHA list — divided among
reviewers: by group or by range, as this section and
[§ The full review](#the-full-review) give, or by the commits they are staged
as. A node is split only where one reviewer could not read its artifacts whole,
never to shorten a review or to match its commits; its artifacts are staged
whole before the first group's reviewer spawns, and each group's line names its
group. After the groups' fix round, with the pre-review sweep run again over the
result, and before the first of the node's commits, one fresh registered
`reviewer` runs [checklist 6](./checklists.md#6-docs-and-governance) over the
node's whole staged result: every document, type and stub the node wrote or
touched, and the rest of each touched module's README, DOCS, twins and types,
read whole and together against the rulings the node answers, reporting every
sentence, table row and diagram left false or contradicting another, each with
both places. Its prompt names every path, the rulings, the groups with their
review lines and each rule a fix round restored or removed; its verdict is
resolved as [§ Resolution Rules](#resolution-rules) gives; the node's verdict is
the worst of the groups' and its own; and its line names the split and, once
they land, its SHAs:
`checklist 6, fresh (whole read after 3 groups; <SHAs>): PROCEED 90%`. A plan
that names a split names its whole read as a step; no session leaves it to a
later one; and a gate, a handoff or a report that cites the node's review says
which it had — one reviewer, or a split and its whole read. Where the result is
too large for one reviewer to read whole, the human says how it is read. A full
review split by range gets its whole read after the ranges' fix round, and that
one runs checklist 8 in checklist 6's place, over
[its fourth input](../../agents/reviewer.md#checklist-8-the-full-review) — the
Phase 0 spec of every modified module, whole and together at the tip — its
findings the full review's:
`checklist 8, fresh (whole read after <n> ranges): …`. Successive nodes are not
a split — a Phase 0 and its later deltas, each function's step 9, a wave batch's
functions, separate docs commits — each reads its own artifacts. But a Phase-0
human gate
([the `phase-0` skill § Paths A, B and lite](../phase-0/SKILL.md#paths-a-b-and-lite)),
whoever holds it, that puts to the human the documents or types of more than one
node — deltas put together, a delta after an ungated one, whether or not two of
them touched one file — is preceded by a whole read, unless one reviewer has
already read them all, whole and together, as they stand; gates put together
count as one. One fresh registered `reviewer` runs checklist 6 over every
document, type and stub those nodes wrote or touched, and the rest of each
touched module's README, DOCS, twins and types, whole and together at the tip,
against those nodes' rulings, prepared as
[§ Before a review spawns](#before-a-review-spawns) gives for a review over a
SHA list; its line names the gate and the SHAs it read,
`checklist 6, fresh (whole read before the gate; <SHAs>): PROCEED 90%`; its
verdict is resolved as [§ Resolution Rules](#resolution-rules) gives for a
review of commits already landed — a MINOR point logged, each other proposed fix
applied or declined, a PAUSE put to the human — what it fixes landing in one
fix-only commit before the gate is put; and the gate says which reviews its
artifacts had. No other approval is such a gate — a plan's, a 🔍 checkpoint, a
DOCS or type edit made true to its code, the merge gate, the push.

## Before a review spawns

A review is prepared and resolved this way, beside what its own section gives.
The pre-review sweep and the author's checklist come before every review node
but the full review and a whole read before a gate, and before a commit's
security pass
([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)).
A review over a session's SHA list — the full review, the session's security
review, a whole read before a gate — starts instead from the deterministic
checks its own section names, re-run on the tree it reads. For a function's
code, the cluster's steps 3 to 8 and the worker's own run of checklist 4 at step
9 are the sweep and the checklist
([the `one-shot` skill § The cluster](../one-shot/SKILL.md#the-cluster)), and a
point the worker declines is named in its DONE report. The worker's results are
in its report's `checklist 4:` part. One round per verdict applies to every
review, and the prompt to every review but a handoff's and
[the `fanout` skill § 4](../fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)'s
context-free checks, which get only what their own sections hand them
([the `handoff` skill § 3](../handoff/SKILL.md#3-validate-context-free-mandatory)).

**The pre-review sweep.** With the change's paths staged where they are in the
repository, and staged again after every fix —
`git diff --stat -- <paths, each quoted>` prints nothing and
`git diff --staged --name-only -- <paths, each quoted>` lists every one of them
when a reviewer spawns or is resumed — the author runs each item that applies to
what the change touches, and fixes what it finds, in an agent worktree each
command under
[DEV.md § Shared-worktree git mechanics](../../../DEV.md#shared-worktree-git-mechanics)'s
translation rule (`git -C '<wt>' diff …`,
`(cd '<wt>' || exit 1; npm run check:governance -- --packet -- …)`):

- the static gate its path gives it — for code,
  [`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate); for a
  document, `npx prettier --check` on each touched file (`--write`, then
  `--check` again, where it fails) and
  `npx markdownlint-cli2 --no-globs "<file>"`, or `npx eslint "<file>"` for an
  `.mdx` file;
- for a document's `.md` files that [DEV.md § Prose](../../../DEV.md#prose)
  binds, `npm run lint:prose -- <their paths>`
  ([DEV.md § Prose](../../../DEV.md#prose)), each block fixed;
- `npm run check:governance -- --packet -- <the change's paths, each quoted>` —
  the `-- <paths>` keeps a peer's changed lines out of the author's sweep
  ([scripts/README.md § Governance checker](../../../scripts/README.md#governance-checker)):
  each error fixed and each new advisory read. It judges every agent
  definition's and skill's frontmatter (one that does not parse, or whose `name`
  or `description` is not text, is an error) and every bare "§ X" citation on a
  changed line against the headings of the file it cites, and it lists each
  command a changed line publishes and each "Not yet ruled" mark on a changed
  line of HUMANS.md, for the items below. Its stale-pointer checks read the
  whole working corpus, quote-orphaned against `HEAD` — a quote its cited
  section no longer says, a link landing on a forwarding stub, a home that only
  forwards, a "below" or "above" on the wrong side, a link to the section it
  sits in: every new stale-pointer advisory fixed, or named in the plan file as
  a false positive with its reason. `--packet` adds the review packet, read
  against `HEAD` — each sentence the change moved that holds a position word or
  a link into its own document, and each claim about a section the change
  rewrote, a peer's change included: each item re-read, and the list handed to
  the reviewer as an input;
- each command the change publishes as the evidence for a claim — a count, a
  check, a listing — taken from the checker's listing and run exactly as written
  ([DEV.md § Sourced claims](../../../DEV.md#sourced-claims), its first rule for
  a published command): a `grep` under that rule's `env -i`, a `node` or `npx`
  command on the session's `PATH`; a published command that writes, deletes,
  installs, fetches or changes git state — or that writes nothing and is still
  not read-only: an option that starts another program (`git grep -O` or
  `--open-files-in-pager`, `--ext-diff`, `--textconv`), or a read of the working
  tree through a configured clean filter — is not run, and the review's prompt
  names it as read, not run;
- the commit message: its subject and its settings line carrying every dial,
  nothing else and never checked
  ([the `commit` skill § Messages and bodies](../commit/SKILL.md#messages-and-bodies)),
  the human's rule;
- the per-commit security trigger,
  `npm run check:security-trigger -- -- <the change's staged paths, each quoted>`
  ([§ A pass per commit and a coverage check before a push](#a-pass-per-commit-and-a-coverage-check-before-a-push)),
  on every commit;
- in HUMANS.md, no new reading under "Not yet ruled:" — for each mark the
  checker lists, the change added no reading under it, and every reading of the
  author's own drafting goes to the human as an ask
  ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)).

**The author's checklist.** Then the author reads its change for what no check
reaches:

- every claim is no wider than the command behind it — an "every", an "all" or a
  count covers only what the command measured;
- the rule's key terms are searched for across every tracked file
  (`git grep -n -F -e "$term"`, with no pathspec, the term held in a shell
  variable), and each hit is re-read for a sentence the change contradicts or
  makes false;
- every reading of its own is put to the human as an ask
  ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance));
- where the change is in
  [`lossless-editing` § Scope](../lossless-editing/SKILL.md#scope), the loss
  lens — the removed runs of
  `git diff --word-diff=porcelain --end-of-options <parent> -- "<file>"`
  ([its § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary),
  mechanism 3) — runs on every fix diff, not only on the first edit.

**One round per verdict.** Every point the author takes from a verdict is
applied before the re-verify, so each verdict gets one fix round, and rounds are
bounded ([§ Resolution Rules](#resolution-rules)). A finding that names a source
and a sink is never a point about the prose. The re-verify itself stays for
BLOCKER and IMPORTANT points whose fix changed code or a test: an edit after a
verdict but a MINOR fix or a proposed fix applied as written goes back to that
reviewer ([§ Resolution Rules](#resolution-rules)).

**The reviewer's sandbox.** A reviewer writes only under the root its prompt
names, `<the session's scratchpad>/sandbox/<label>/`, the label the dispatcher's
— `<review>-<n>` — and recorded with the reviewer's agent id in the plan file; a
prompt that names no root gives it none, and it writes nothing. There it may
`git init`, and runs git or node by absolute path or with `-C`. It never writes
in the repository — its files, its index or its object store, which `git add`,
`git write-tree`, `git stash` and a commit all write — but for vitest's cache
under `node_modules/.vite`, which a vitest run writes, and never `coverage/` or
Stryker's output; it never installs, and never `cd`s into the repository — but
for the translation rule's subshell, `(cd '<wt>' || exit 1; …)`, for a check in
an agent worktree, whose `cd` does not persist; its Bash starts in the folder
its session launched in, the shared tree, so a check over the shared tree's
files runs there with no `cd` [measured: a spawn's `pwd`, and the `cwd` its
transcript records]; a check that would write anywhere else is named as not
re-run. A vitest run of the git-hook checkers' tests also writes temporary
repositories under the OS temp directory, so a reviewer with no root names the
unit run as not re-run. Every measurement it reports is `[measured:]`, with its
command, its output and its sandbox path. The session's end cascade lists the
sandbox roots — its reviewers' and its workers'
([the `one-shot` skill § Updating tests](../one-shot/SKILL.md#updating-tests)) —
for the human.

**The prompt.** Beyond [§ Agent Prompt Structure](#agent-prompt-structure) and
its review's inputs, the prompt names the reviewer's sandbox root, or that it
has none, the points to check "in particular" and the evidence the author
measured, each with its command. It names the checklist the review runs and the
section of focus areas it reads — for a security review, its level and the
threat models its paths touch — beyond the reviewer's own definition's reading
list. A registered `reviewer`'s prompt names no governance file to read:
`AGENTS.md` is in its context through `CLAUDE.md`'s import, but for the
exception `AGENTS.md`'s opening paragraph states. The fallback reviewer
([§ How to Run an Adversarial Review](#how-to-run-an-adversarial-review)), or a
reviewer outside Claude Code, is told to read `AGENTS.md` unless the tool is
known to load it. The review's focus areas still apply whole, and the reviewer
re-runs every read-only command it relies on — a worker's pasted command never
as pasted, but rebuilt from its brief or the skill — naming any that would write
as not re-run (the sourced-claims rule in
[§ Adversarial Review Protocol](#adversarial-review-protocol)).

## The full review

The full review runs at the end of a session — after all its work, before its
final commit and the push prompt, or at the last commit before a handoff,
whichever comes first — over the session's SHA list (`git show -M <sha>` per
commit), after the security review where one runs; a mid-session tier downgrade
with work not yet reviewed fires it the same way
([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch) says why,
what you can and cannot detect, and what else a tier change moves). It runs with
[checklist 8](./checklists.md#8-the-full-review). It is handed what
[`.claude/agents/reviewer.md` § Checklist 8](../../agents/reviewer.md#checklist-8-the-full-review)
names, the SHA list standing for the changeset, with the orchestrator's ledger
of routed review points where a fan-out kept one, and is prepared and resolved
as [§ Before a review spawns](#before-a-review-spawns) gives for a review over a
SHA list. It is one fresh registered `reviewer`, on the `review` dial's model —
for the one a downgrade fires, at the dial's default, the pre-switch alias
([DEV.md § Sub-model dispatch](../../../DEV.md#sub-model-dispatch)); only where
the SHA list is too large for one reviewer to read whole, one fresh reviewer per
range of SHAs, the session's verdict the worst of theirs and of the whole read
that follows them ([§ Review nodes](#review-nodes)), one line per range naming
its SHAs, and their points merged and re-verified as
[§ Review nodes](#review-nodes) gives. Each of its fixes passes the gates
[§ Fixes and record](#fixes-and-record)'s first sentence names — for a fix-only
commit, the re-verify alone, its review line
`re-verify of checklist 8, fresh: <verdict> <n>%`, or, where none is owed, the
raising line with `, proposals applied as written` — the session's deterministic
checks run again over the tree it makes, and the instance that raised the
finding re-verifies it where [§ Resolution Rules](#resolution-rules) owes it,
all before it lands; the full review does not run again over its own fix commits
unless the human asks or a fix grows ([§ Resolution Rules](#resolution-rules)).

In the session that merges a branch into its base — its SHA list empty or not —
the full review is also the review of the merged state
([AGENTS.md § Git Policy](../../../AGENTS.md#git-policy)). It runs once the base
is inside the branch and `check:merge` prints ready, `<base tip>` and
`<branch tip>` the SHAs on that ready line, pasted into the prompt — never a ref
name or `HEAD`, which resolve differently in the shared tree and in `<wt>`.
Beside the SHA list — the session's own, as its plan or handoff records it, base
merge or not, checked after a base merge against
`git log --first-parent <make's printed base tip>..<branch tip>`, which also
lists a predecessor session's commits and, without `--first-parent`, the
absorbed base commits — it reads `git diff <base tip>..<branch tip>` (valid once
`git merge-base --is-ancestor <base tip> <branch tip>` holds; where it fails,
the base merge runs again first) and the base commits the branch absorbed:
`git log --oneline` and `git diff --stat` over
`<make's printed base tip>..<base tip>`, the paths both that range and the
branch's diff touch, and `git show -M` of each absorbed commit touching one of
those paths or a type or contract the branch's diff uses — the drift between a
branch and peer work already in the base is what `check:merge` alone does not
read; the paths both touch are
`comm -12 <(git diff --name-only <make's printed base tip>..<base tip> | sort) <(git diff --name-only <base tip>..<branch tip> | sort)`.
Its prompt names each path a base merge resolved, with its one sentence. A base
merge commit is read with `git show --remerge-diff <sha>`: empty for a clean
merge, and for a resolved one each resolution against its conflict, which each
path's sentence is checked against. Its points are resolved as
[§ Resolution Rules](#resolution-rules) gives, then `check:merge` runs again; a
base that moves again means a new base merge and `check:merge`, and — the
human's rule — a re-pass by the same reviewer only where the new base range and
the branch touch a common path,
`comm -12 <(git diff --name-only <last reviewed base tip>..<new base tip> | sort) <(git diff --name-only <new base tip>..<new branch tip> | sort)`
not empty: over `<last reviewed base tip>..<new base tip>` it reads what the
first pass reads over its range — `git log --oneline`, `git diff --stat`, those
common paths in the base range's diff, and `git show -M` of each absorbed commit
touching one of them or a type or contract the branch's diff uses — with the new
merge commit's `--remerge-diff`; where none is owed, the ledger carries
`full review re-pass: none owed, no common path <last reviewed base tip>..<new base tip>`.
Each reviewed base tip is recorded in the plan's ledger as the next pass's lower
bound. Its final verdict is a line — `full review: PROCEED 92%` — in the session
plan's ledger, its rounds beside it.
