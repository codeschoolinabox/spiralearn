---
name: adversarial-review
description:
  The adversarial review protocol and the AR-1…AR-5 focus areas that the
  registered ar-1…ar-5 reviewers read. Loading it runs no review — spawn the
  registered reviewer by name. Each AR's Trigger, Skip and Provide lines are in
  DEV.md's AR sections.
---

# adversarial-review

## Adversarial Review Protocol

Adversarial reviews use a separate agent instance acting as devil's advocate.
The reviewer agent has READ-ONLY access and produces a structured report with
concerns, counter-proposals, and a verdict (PROCEED / CONSIDER / PAUSE).

Only the **human** can skip or lighten an adversarial review. The implementing
agent must never skip its own review, and never lowers the ceremony level to
avoid one — the level is set by the human, per increment or per campaign
([§ Work routing and ceremony](../../../DEV.md#work-routing-and-ceremony)).
Which ARs fire at each level is stated there; **no level removes AR-5**. Each
AR's **Skip:** line, in DEV.md's AR sections, names the per-review opt-out,
which is a separate mechanism from the level and is likewise the human's alone.

> **Skip resistance rule**: If you find yourself reasoning about why _this
> particular case_ doesn't need an AR, that reasoning is the signal it does. The
> urge to skip is highest when the review would be most valuable. The only valid
> skip is an explicit opt-out from the human in the current conversation.

A review is only worth the evidence behind it, so the reviewer is held to the
same sourcing standard as the agent it is reviewing:

> **Sourced-claims rule**: every repo-state claim in a reviewer's own report
> carries `[measured:]`, `[read:]`, or `[relayed:]` with its evidence
> ([§ Sourced claims](../../../DEV.md#sourced-claims)). Reviewers hold Bash —
> run the command rather than repeating what the implementing agent said. The
> dispatching agent states this requirement in the prompt; it is not assumed.

### How to Run an Adversarial Review

Spawn a separate agent instance with read-only access to the codebase. The
implementing agent or human initiates the review by providing:

1. The review type (AR-1 through AR-5) and its focus areas
2. The relevant files or diff to review
3. Context about what was built/proposed and why

The reviewer agent produces a structured report. The implementing agent or human
then responds to each concern before proceeding.

Tool-specific examples:

- **Claude Code**: invoke the registered reviewer agents `ar-1` through `ar-5`
  by name — they carry the role, constraints, and output format below. Fall back
  to a general-purpose subagent with the prompt structure pasted in only where
  the registered agents are unavailable.

### Agent Prompt Structure

Every adversarial review prompt follows this structure:

1. **Role**: "You are an adversarial reviewer — a senior engineer whose job is
   to find problems, challenge assumptions, and propose better alternatives."
2. **Context**: What was built/proposed and why
3. **Focus areas**: Specific to each review type (see below)
4. **Constraints**: Read-only, must produce structured output
5. **Output format**: Concerns list (numbered, with severity),
   counter-proposals, verdict

### Verdict Definitions

- **PROCEED**: No significant issues found. Note minor observations if any.
- **CONSIDER**: Issues found that are worth thinking about but don't block
  progress. List specific concerns with suggested alternatives.
- **PAUSE**: Significant issues found that should be resolved before continuing.
  List blocking concerns with rationale for why they block.

### Resolution Rules

- Human always has final authority
- PROCEED: continue immediately
- CONSIDER: document your response to each concern, then continue
- PAUSE: present concerns to human, wait for decision before continuing
- **PAUSE default for AR-4, pre-commit**: when an AR-4 Implementation Audit
  returns PAUSE and the increment is not yet committed, the default _proposal_
  to the human is discard-and-retry, not patch-in-place — name the specific
  confusion, and re-implement once the human confirms. This sets the default
  proposal only — it changes nothing about "present concerns to human, wait for
  decision"; the human can still choose to patch instead.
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
  fix round's diff, so it re-reads with its own context; only where that
  instance cannot be resumed — its agent id is lost, or the send fails — does a
  fresh instance of the same agent run, handed the earlier instance's report and
  the diff. A discard-and-retry after an AR-4 PAUSE (the bullet above) is not a
  fix round; it gets a full AR-4. A full round is always a fresh instance.
- Never skip a PAUSE verdict — it exists to protect the codebase
- **Cite the ruling you are resolving against.** A resolution that appeals to
  what the human, an AR, or a prior decision settled produces the record — see
  [§ Ruling provenance](../../../DEV.md#ruling-provenance).

### AR-1: Design Challenge

Trigger, Skip and Provide:
[DEV.md § AR-1: Design Challenge](../../../DEV.md#ar-1-design-challenge).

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

### AR-2: Architectural Sketch Challenge

Trigger, Skip and Provide:
[DEV.md § AR-2: Architectural Sketch Challenge](../../../DEV.md#ar-2-architectural-sketch-challenge).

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
- **Presentation-component exception**: if the DOCS is a presentation-component
  module under
  [§ Directory Documentation Convention](../../../DEV.md#directory-documentation-convention)'s
  presentation-component exception (a render component owning no
  downstream-consumed derivation), apply the component/prop-flow rules instead —
  confirm the diagram is genuinely wiring (props-down / callbacks-up) and that
  the module owns no derivation a downstream consumer reads (if it does, it
  belongs in a data-state diagram). Do NOT flag the orchestrator/component/
  library nodes or the prop/callback edge labels as violations: the
  node-and-identifier bans are suspended for that diagram mode.

### AR-3: Test Strategy Challenge

Trigger, Skip and Provide:
[DEV.md § AR-3: Test Strategy Challenge](../../../DEV.md#ar-3-test-strategy-challenge).

<strong>Focus areas:</strong>

- **Triangulation check**: Can this first test be passed by returning a
  hardcoded value? If yes, name the second test that makes hardcoding
  impossible. A test suite that doesn't triangulate produces implementations
  with Fake It values that survive beyond the first increment.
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

### AR-4: Implementation Audit

Trigger, Skip and Provide:
[DEV.md § AR-4: Implementation Audit](../../../DEV.md#ar-4-implementation-audit).

<strong>Focus areas:</strong>

- **Structural quality**: Does the implementation reflect the DOCS.md
  architectural sketch? Are the named execution phases present and distinct? Are
  concerns properly separated, or have phases been collapsed into an
  undifferentiated block to pass tests?
- **Twin-doc conformance**: where the module owes a twin
  ([§ twin-doc](../../../DEV.md#twin-doc)), does this change conform to it — the
  identities, ownership, lifetimes and predictions it records? **Where the
  change and the twin disagree, FLAG the divergence; do not decide it.** A twin
  is an architectural contract on the same footing as `DOCS.md`, so which of the
  two is wrong is the human's call. Report the specific line of the twin and the
  specific behaviour that departs from it. _This check reaches inconsistency
  with the **written** model only_ — whether a change fits the model nobody
  wrote down is the human gate's. At `twin-doc: none` the bullet is n/a and the
  DOCS.md sketch above carries the structural question alone.
- **Fake It residue**: Are there hardcoded or special-cased values that should
  have been triangulated away? If the implementation returns a fixed value for
  any non-trivial input, triangulation was incomplete.
- Is this the simplest solution? Could it be done in fewer lines?
- Are there existing utilities being ignored (check the `@utils/` import alias —
  tsconfig maps it to the shared utilities package)?
- **Loss lens (doc changes)**: diff every touched `README.md`/`DOCS.md` against
  the baseline; anything present at baseline, absent in the result, and missing
  from the change's list of what was dropped is a finding — enumerate it BEFORE
  judging style
  ([§ Large-task discipline](../lossless-editing/SKILL.md#large-task-discipline)).
- Does it follow the codebase's functional conventions (no this, no mutable
  closures)?
- Are there subtle bugs (off-by-one, null handling, async footguns)?
- Is error handling appropriate (validate at boundaries only)?
- Dead code: are there commented-out blocks, unreachable branches, or leftover
  TODO stubs to remove?
- Would a junior developer understand this without explanation?
- **Sandbox Checkpoints**: for user-observable features, confirm a 🔍 sandbox
  checkpoint is present and reachable (see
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

### AR-5: Pre-Merge Review

Trigger, Skip and Provide:
[DEV.md § AR-5: Pre-Merge Review](../../../DEV.md#ar-5-pre-merge-review).

<strong>Focus areas:</strong>

- Cross-file consistency: do naming, patterns, and conventions align?
- Documentation sync: do README, DOCS.md, types, JSDoc, and tests all agree?
  Include Phase 0 step 0.2. At `twin-doc: none` there is no document to audit —
  the discharge is the recorded answer, so the check is that the commit body
  carries a settings line at all. At any other value every named twin document
  must exist, describe what was built, and still name the right model; if these
  increments changed what this work owes an account of, the value is stale.
  **Judge whether the recorded answer is still _true_ of the changeset, not
  whether it was ever _wise_** — the latter is AR-1's question, and re-opening
  it here turns the merge gate into a second design review.
- Missing test scenarios: are there untested code paths?
- Convention compliance: does the full changeset follow DEV.md conventions?
- Architecture: does this fit cleanly into the existing layer stack? Does the
  final implementation match the DOCS.md architectural sketch, or did
  implementation drift from the Phase 0 design?
- Scope: did we add anything beyond what was requested?
- Cross-increment coherence: do decisions made in increment 1 hold through
  increment N? Watch for naming drift, abstraction leakage, and inconsistencies
  that accumulate past increment-level review.
- **Loss lens (doc changes)**: across the whole changeset, diff every touched
  doc against the baseline and enumerate anything present at baseline, absent in
  the result, and missing from the lists of what was dropped — BEFORE judging
  style
  ([§ Large-task discipline](../lossless-editing/SKILL.md#large-task-discipline)).
  For a rewrite of an existing document, also the floors and their baseline
  commands, the word-diff account, the filler count, both cold-reader reports
  and the questions they were asked, the blind seam test, and one sentence
  picked at random read against its baseline neighbour
  ([`lossless-editing` § Pivot, not summary](../lossless-editing/SKILL.md#pivot-not-summary)).
- Type contract integrity: is types.ts still the single source of truth? Flag
  casts, `any`s, or parallel type definitions added during increments. No-op for
  pure content/markdown increments.
- Test coverage coherence: read together, do the tests form a coherent ZOMBIES
  story? Any integration-level gaps invisible in a single increment's test file?
  No-op for pure content/markdown increments.
- Security: an OWASP Top 10 pass across the changed files, scaled to the
  changeset — no-op for pure content, thorough where code touches untrusted
  input or a trust boundary.
- **Sourced claims**: across the whole changeset, every repo-state claim in the
  changeset's prose, plans and handoffs carries
  `[measured:]`/`[read:]`/`[relayed:]` with its evidence
  ([§ Sourced claims](../../../DEV.md#sourced-claims)). Run
  `npm run check:governance` yourself rather than accepting a reported count.
- Non-Negotiable Invariants: confirm every invariant in
  [§ Non-Negotiable Invariants](../../../AGENTS.md#non-negotiable-invariants)
  holds across the full changeset.
