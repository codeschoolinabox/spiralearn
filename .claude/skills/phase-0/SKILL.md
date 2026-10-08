---
name: phase-0
description:
  How Phase 0 is done before any code in a module, contract or region being
  established or reshaped — the README with its glossary, the twin ask and the
  twin documents it may owe, the types, the DOCS.md sketch with its data-flow
  diagram and template, the test suite written first — triangulated, in ZOMBIES
  order — and committed skipped; the paths A and B and the lite Phase 0, the
  asks before them, the property and fuzz opt-outs, the review and the human
  gate. Load before establishing or reshaping a module, contract or region, and
  before a change to existing code.
---

# phase-0

## Phase 0: Documentation Specification (before any code)

> **⛔ Agents routinely skip this phase under time pressure or when a task feels
> small. Do not skip it. The cost of a wrong domain model or ambiguous
> vocabulary compounds across every file written after. Phase 0 is not overhead
> — it is the work. Implementation starts only after the steps below that the
> path owes are complete.**

Documentation-driven development ensures clarity BEFORE code exists. It is also
where Domain-Driven Design (DDD) thinking lives: the domain model, the
ubiquitous language, and the bounded context should all be established in
writing before a single type is defined.

**What Phase 0 governs, stated so the do-not-skip rule above is not read wider
than it is:** Phase 0 is **establishment work** — a new module, or a change that
reshapes an existing one ([§ Paths A, B and lite](#paths-a-b-and-lite) gives the
path for each): the README with the ubiquitous-language glossary inside it, the
twin wherever one is owed, and the types with the DOCS.md sketch and the test
suite. A trivial fix, a single-file edit with no public-API surface, or a
correction inside an existing contract is not Phase-0 work in the first place,
so it is not an exception to the rule and needs no waiver. The rule bites where
a module, a contract, or a region is being established or reshaped — and there
it does not bend.

**The three steps are named for the artifact each produces** so a step number
and a deliverable are the same thing **at 0.1 and 0.3**. **Step 0.2 is the
exception, and at `twin-doc: none` — the near-universal case — it produces no
file at all**; what discharges it there is the recorded answer to the twin ask
below. The step is still _named_ for its artifact, because it produces the twin
wherever one is owed. The review and the gate follow them:

```text
0.1  README          — incl. the ubiquitous-language glossary
0.2  the twin ask    — is a twin owed? the twin only where one is owed
0.3  types + DOCS.md sketch + tests
     → the review      one per kind of artifact written, at the review dial
     → resolve, commit
     → HUMAN GATE      on path A always; on path B when its step 6 says
```

**The path sets the gates.** Which review runs and whether the human gate fires
are the path's ([§ Paths A, B and lite](#paths-a-b-and-lite)); the lite path, at
`ddd: off`, writes no README, DOCS or twins and has no human gate. What binds
unconditionally is the **artifact order**: 0.1 → 0.2 → 0.3 → the gate, on every
path, for the artifacts the path writes — **even where a step's deliverable is a
recorded answer rather than a file**. The order is about sequence, not about
what each step leaves in the tree: you ask before types lock. Reading a missing
review — or a step that produced no file — as license to reorder or drop an
artifact inverts the
["Phase 0 before Phase 1" invariant](../../../AGENTS.principal.md#non-negotiable-invariants).

### 0.1. README.md — and the ubiquitous language inside it

The README is the domain model in prose: what does this module do, where does it
fit in the bounded context, what does it own, and what lies outside its
boundary? Identify inputs and outputs at the boundary — what crosses in, what it
returns, what it explicitly does NOT handle. If you cannot explain the module in
plain language without ambiguity, the design is not ready.

**The ubiquitous language is established here, inside 0.1 — it is not optional
and it is not a separate step**. Before writing the prose, identify the domain
vocabulary:

- What do the humans who use this codebase call the core concepts?
- List the key terms and their precise meanings in a short glossary. This
  becomes the naming contract: functions, types, variables, and docs must all
  use these terms consistently.
- Watch for synonyms (two words for the same thing) and homonyms (one word with
  two meanings). Resolve them here, not in code review.

```markdown
<!-- Example glossary in README or DOCS.md -->

**Tracer** — a registered strategy for recording code execution steps. **Step**
— a single recorded moment in a trace (line, expression, or call). **Trace** —
the ordered collection of steps produced by running a tracer. **Config** — the
resolved, validated options passed to a tracer. Not the same as user-provided
options (UserOptions), which may be partial.
```

> **The step numbers that changed meaning — there are two of them now.** Under
> the scheme before 2026-08-04, `0.1` meant _establish the ubiquitous language_
> and `0.2` meant _README_; `0.1` now means _README, with the glossary inside
> it_. On 2026-08-13 `0.2` changed meaning as well and also kept its number: it
> meant _the twin, or the block that discharged it_, and it now means _the ask
> that settles whether a twin is owed, and the twin wherever one is owed_. Every
> other retired step number names a step that no longer exists, and so fails
> loudly; **these two silently mean something else.** A plan or handoff written
> before 2026-08-04 that says "step 0.1" means the glossary alone. One written
> before 2026-08-13 that says "step 0.2" expects an artifact in the working tree
> at `twin-doc: none` — **there is none, and its absence is not a skipped
> step.** The discharge is the recorded answer, on the commit body's settings
> line.

### 0.2. The twin — and the twin ask that settles whether one is owed

**This is the twin ask's full statement, and it governs on conflict.** Other
sections name single facts about it where their own argument needs one —
[twins.md § The twin-doc value](./twins.md#the-twin-doc-value) for how the value
is set,
[§ Who decides](../../../DEV.md#who-decides-and-where-the-answers-are-recorded)
for its ownership category, and both `AGENTS` files plus `HUMANS.md` in one line
each. Those are pointers carrying a fact, not second statements: **where one
disagrees with this section, this section is right and the other is stale.**

The step opens by putting one question to **the human** — **the twin ask**: _are
any twin docs required?_

- **On "no", that is the entire twin ask.** No delegate is named, nothing is
  written into the README, and the step is discharged by the recorded answer
  itself.
- **On "yes", a second question asks _which model_**, offering the value set for
  this work's kind — `machine` · `user` · `data` for software work, `learner` ·
  `teacher` for curriculum work. More than one may be named, and the answer is
  then recorded as a `+` list in the canonical order
  ([twins.md § The twin-doc value](./twins.md#the-twin-doc-value)). **The kind
  is never asked**: it is derived from the path, mechanically
  ([§ Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)),
  so the right values are offered without a third question.
- **At any value other than `none`, the step produces every twin document the
  value names** — one per value in the list, not one per answer. `twin-doc`
  keeps every value it has, less the retired quantifier `both`
  ([twins.md § The twin-doc value](./twins.md#the-twin-doc-value)).

**This is an ask, not a gate.** It does not block, and it does not add a human
gate — Phase 0 has at most one, at the end: on path A always, on path B when its
step 6 says, and on the lite path none. It fires **once per Phase-0 increment,
not once per commit** — which is not the same as once per module, because Phase
0 also runs when a module, contract or region is **reshaped**, and because the
re-ask below fires again across a session boundary. **Increments that are not
Phase-0 work carry the module's standing value and ask nothing** — stated at
[§ Who decides](../../../DEV.md#who-decides-and-where-the-answers-are-recorded),
because it is a rule about the record rather than about this step.

**Silence resolves to `none`**, as an unset dial records its default
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).
If no answer has arrived by the time the increment commits, the settings line
records `twin-doc: none`; no fifth value is invented. Why that is right is
argued in
[HUMANS.md § Governance rationale › phase-0](../../../HUMANS.md#phase-0).

**Where the answer lands:** the commit body's settings line
([§ Who decides](../../../DEV.md#who-decides-and-where-the-answers-are-recorded))
— the same place the other settings values are recorded, and now the only place
this one is.

**The answer is re-asked, not remembered.** The twin ask happens among the asks
before the Phase-0 one-shot; the settings line is written when the Phase 0
commits, a few steps later. If a session ends in between, **ask again** — do not
carry the answer in a plan file, which
[§ Ruling provenance](../../../DEV.md#ruling-provenance) says is not a record at
all.

**The answer window closes when the Phase-0 one-shot starts, not at the commit**
([§ Asks before the Phase-0 one-shot](#asks-before-the-phase-0-one-shot)). An
answer that arrives before the one-shot starts is the answer. One that arrives
later is a change asked at the human gate, and on path B it makes that gate
fire. The window has to close somewhere, and it closes here for two reasons — at
any value other than `none` the step still owes a **document**, so a later
answer would produce 0.2's artifact after 0.3 and invert the order
[§ Phase 0](#phase-0-documentation-specification-before-any-code) calls
unconditional; and the review's input set is fixed by this value, so an answer
arriving after the review has run leaves the design reviewed against the wrong
contract.

**Where a twin already exists, the tree is the answer** — the tree at `HEAD`
(`git cat-file -e HEAD:<path>`), since the working tree may carry a peer's
edits. Silence resolves to `none` only where **no** twin exists. If 0.2 has
already produced one — in an earlier session, or at an earlier establishment of
the same module — the re-ask confirms it and silence leaves it standing. Without
this bound, a session boundary plus one non-answer would silently reverse a
human's explicit "yes" and leave a twin in the tree contradicting
`twin-doc: none` in the record. That is not the same-record cost accepted below,
which is about a default nobody objected to, not about an affirmative answer
being overwritten.

**The bound resolves per value, not per module.** A module can hold one twin and
owe another — a notional-machine document present, a data-model document absent
— and the sentence above, written when a module either had a twin or had none,
gives that case no answer. It resolves this way: **silence leaves standing
exactly the values whose artifacts are present** — a value the module's standing
record does not carry included, where its artifact is the file or directory its
naming row gives, since the tree, not the record, is the answer: the human's
accepted risk, cost five below — and nothing further. Whether a data twin kept
as a README section counts here is not yet ruled. A value in the record whose
**artifact** is **not** in the tree is not a silence case at all. Artifact, not
document: the naming table gives each value's form, and two of them are not a
file beside the README — a user twin is a ux directory, and a data twin below
the size threshold is a section inside the README. **A value is discharged by
the artifact its own row permits**, and a reviewer demanding a document of all
three reports a false defect on two. It is a defect, and **the Phase-0 review
reports it
([checklist 1](../adversarial-review/checklists.md#1-readme-and-twins)) — or the
[full review](../adversarial-review/SKILL.md#the-full-review)'s
documentation-sync check, where no Phase-0 review read the module**, because the
step that owed that artifact did not produce it.

**Finding the twin is a lookup, not a search.** A twin document lives in the
module directory beside `README.md` and `DOCS.md`, under the name its own row
gives it — [twins.md](./twins.md#where-twins-live-and-what-they-are-named)
carries the naming table. (That row is what to read, not a rule of thumb about
it: the machine row names the thing it models and the user row names the concern
its menu serves, so no single formula covers both.) So "does a twin exist?" is
answered by looking in one place. One row — `learner` and `teacher` — is still
deliberately unnamed; the bound holds for every named row, which is `machine`,
`data` and `user`. The enumeration here is a reading order; the canonical order
binds the recorded value, not prose.

**The accepted cost, recorded so it is not rediscovered as a defect.** Five
costs of this design were accepted by ruling, and none is re-opened by finding
it again; re-opening takes a new ruling. At `twin-doc: none` a deliberate "no"
and an unanswered ask look the same in the record; so do an ask that was put and
one never put, so the human who was or was not asked is the one observation
channel that still discriminates, which is why
[HUMANS.md § Verification rituals](../../../HUMANS.md#verification-rituals) asks
them that first; the working tree carries no artifact for the step, so the
commit body is its only record; the `## Epistemology` block's **Falsified if**
field, this repo's only falsification-condition mechanism, went with the block;
and where a twin's file or directory outlives a deliberate "no", silence at the
next re-ask adopts its value again, since the record cannot tell that "no" from
drift. The five costs, and what they ask of the human, are in
[HUMANS.md § Governance rationale › phase-0](../../../HUMANS.md#phase-0); who
ruled them, and when, is in the commits behind this paragraph
([§ Ruling provenance](../../../DEV.md#ruling-provenance) gives the lookups).

**The review reads the twin with the README.**
[Checklist 1](../adversarial-review/checklists.md#1-readme-and-twins) challenges
the README, plus the twin wherever one is owed. At `twin-doc: none` the recorded
answer discharges 0.2 and checklist 1 challenges the README alone — and that is
its **complete** input set at the default, not half of one
([§ What the review checks at Phase 0](#what-the-review-checks-at-phase-0)).

### 0.3. The types, the DOCS.md sketch, and the tests

Three artifacts, one step, because they are one contract expressed three ways:

- **The types** — the domain model expressed in TypeScript, using the 0.1
  vocabulary and answering to the README and any twin, each placed by
  [`conventions` § 2. Type Location Convention](../conventions/codebase-conventions.md#2-type-location-convention).
  Types are the contract; they lock what 0.1 described in prose. Translate the
  ubiquitous language directly into type names: `Config` in the glossary becomes
  `type Config` here — not `Options`, not `Settings`, not `Params`. Type errors
  after this step become the **TODO list for implementation**.
- **The architectural sketch in DOCS.md** — the structural target each
  function's implementation is later held against, including the Mermaid
  `## Data flow` diagram. The sketch answers one question: **what shape must a
  correct implementation take?** See [docs-sketch.md](./docs-sketch.md) for the
  format.
- **The tests — written for real, and committed skipped.** The full ZOMBIES
  suite ([§ Writing the test suite](#writing-the-test-suite)) is written now and
  committed in a skipped state; implementation un-skips a function's suite
  **whole** and writes the function against it
  ([the `one-shot` skill](../one-shot/SKILL.md#the-cluster)).

**The review challenges the sketch against the types**
([checklist 2](../adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)).
The sketch is the **single most consequential document in the workflow** — it is
what each function's implementation is held against. A first-pass agent writing
it without challenge will routinely produce a sketch that is either too abstract
(useless as a structural target) or too prescriptive (pseudocode in disguise).
That is what this review exists to catch.

**Then review, resolve, and commit.** Can you read the types, `README.md` and
`DOCS.md` together and fully predict what the implementation will do and what
shape it will take? If not, the ambiguity will surface as a bug or a structural
mess — resolve it now. Commit the Phase 0 artifacts (autonomous, announced) and,
where the path has a human gate, present them to the human. **Where it has one,
implementation does not start until the human approves.**

### Writing the test suite

These two bind wherever a test is written: here, where 0.3 writes the whole
suite, and in implementation, where a test is added red-first
([the `one-shot` skill § Updating tests](../one-shot/SKILL.md#updating-tests)).

#### Triangulation

A test suite is **triangulated** when no individual test can be passed by
returning a hardcoded value — each test constrains the implementation from a
different angle. Un-triangulated suites produce implementations with hardcoded
special cases that survive code review because all tests pass.

After writing the first test for any function, ask: _could this be passed by
`return someFixedValue`?_ If yes, write the second test to make that impossible
before implementing.

#### ZOMBIES Sequencing

**ZOMBIES** is a test-ordering heuristic that naturally produces triangulation.
Write tests in this order:

| Letter               | Scenario                                         | Why first                                               |
| -------------------- | ------------------------------------------------ | ------------------------------------------------------- |
| **Z**ero             | Null, empty, zero — degenerate inputs            | Simplest possible case; often reveals boundary handling |
| **O**ne              | Single item, simplest non-trivial input          | Forces a real (if minimal) implementation               |
| **M**any             | Multiple items                                   | Makes hardcoding structurally impossible                |
| **B**oundaries       | Edge values (min/max, empty vs. one, off-by-one) | Catches range errors                                    |
| **I**nterfaces       | Contract enforcement at module boundary          | Validates the public API                                |
| **E**xceptions       | Error paths, throws, invalid input               | Tests the failure modes in the sketch                   |
| **S**imple scenarios | Additional happy-path sanity checks              | Fills coverage after structure is proven                |

Zero → One → Many is the minimum triangulation sequence. Writing One before Many
means you can still hardcode; writing Many before One means you're testing the
general case before the degenerate case, missing the simpler failure modes.

## Paths A, B and lite

The path a piece of work takes — set by the `ddd` dial and by whether the code
is new — gives
[§ Phase 0](#phase-0-documentation-specification-before-any-code)'s gates: the
review, and the human gate where the path has one. What each artifact is and how
it is written — the README and its glossary, the twin ask, the DOCS sketch,
triangulation and ZOMBIES — comes from
[§ Phase 0](#phase-0-documentation-specification-before-any-code) above; types
follow the `conventions` skill's
[§ 2. Type Location Convention](../conventions/codebase-conventions.md#2-type-location-convention)
and test files its
[§ One test file per test type](../conventions/testing.md#one-test-file-per-test-type).
A trivial fix, a single-file edit with no public-API surface, or a correction
inside an existing contract stays outside Phase 0.

### Asks before the Phase-0 one-shot

Before writing anything, the main session — before any fan-out across modules —
puts every open question to the human in one batched ask, each with a
recommended answer where the list below gives one, so the human only has to say
what they mean:

- the dials the human has not set for this work — `ddd`, `tests`, `review`,
  `security` — each recommended at its default
  ([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)
  gives each), never a leaner setting;
- the twin ask
  ([§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)): on
  path A as § 0.2 puts it; on path B with the module's standing `twin-doc` value
  as the recommended answer;
- every ambiguity found while reading the inputs: two sources that disagree, a
  term with two meanings, an edge of the scope.

The dials are settled first; `ddd` decides the path. Silence takes a stated
default: a dial's own, and the twin ask's own
([§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed),
including its bound where a twin already exists). The twin ask's window closes
when the one-shot starts; a later answer is a change asked at the human gate,
and on path B it makes that gate fire. An ambiguity left unanswered is not
guessed away: the one-shot uses the recommended answer, the plan file lists it
as the agent's reading, and the human gate asks it again. On path B such a
reading counts as a contract change at step 6, so the gate fires; on the lite
path, which has no human gate, the one-shot waits for the answer.

### Which path

| Work                      | `ddd: on`                          | `ddd: off`                |
| ------------------------- | ---------------------------------- | ------------------------- |
| new code                  | [path A](#path-a--a-new-module)    | [lite](#the-lite-phase-0) |
| a change to existing code | [path B](#path-b--a-delta-phase-0) | [lite](#the-lite-phase-0) |

Work on docs, governance and prose alone, and moves, splits and renames, are not
Phase 0 work: the [`lossless-editing` skill](../lossless-editing/SKILL.md)
governs how they are edited.

### The static gate

On your own files, in this order: `npx prettier --write` → `npx tsc --noEmit`
(it runs project-wide) → `npx eslint` → `npx markdownlint-cli2 --no-globs` →
`npm run lint:names` (never `npx ls-lint`, which fetches an unrelated package
where the local one is missing) → `npx prettier --check`. On an existing
document, run `npx prettier --check` before `--write`: `--write` reflows a
document that has drifted, and the plan file lists such a reflow as format-only.
Deterministic checks run before anything that spends tokens.

### Fix or reroll

Every check passes to the next one or fails into a choice:

- **FIX** — the failure can be named in one sentence: fix it and re-enter the
  static gate.
- **REROLL** — the failure crosses the sketch, a fix met the same failure again,
  or green came by guessing: write the artifacts again from the inputs, not by
  patching — on path A all of them, on path B every touched one.
- **HUMAN** — the same signal across two rerolls, more than five rerolls, or a
  reviewer's PAUSE: stop and put it to the human.

### Path A — a new module

1. The asks, including the twin ask.
2. The Phase-0 one-shot: every artifact at once — the README with its glossary,
   every twin owed, the DOCS sketch, the types, and each function's stub (its
   JSDoc, its signature and its own types) with its test files, skipped.
3. The static gate, then the whole unit project run against the session's
   baseline.
4. The review (below).
5. Commit Phase 0 ([the `commit` skill](../commit/SKILL.md)).
6. The human gate: the human reads the artifacts, every opt-out reason and every
   reading the one-shot listed; changes asked send the work back to step 2.
7. Approved: a handoff ([the `handoff` skill](../handoff/SKILL.md)), itself
   reviewed at the `review` dial's setting; a fresh session implements the
   module, one fresh worker per function, by
   [the `one-shot` skill](../one-shot/SKILL.md).

### Path B — a delta Phase 0

1. The asks, including the twin ask.
2. The Phase-0 one-shot of only the artifacts the change touches, migrating each
   touched file to the `conventions` skill's type, folder and file-order rules.
   A touched function owes its test files: tests the change adds or changes are
   committed skipped; tests already live stay live.
3. The static gate; then, if anything runnable was touched — code, types or
   tests — the whole unit project run against the baseline.
4. The review (below).
5. Commit the delta.
6. If a contract changed — the types, the DOCS data-flow diagram, a structural
   constraint or an out-of-scope line of the DOCS sketch, a public signature, a
   glossary term or a line of a twin, the last two's wording alone included — or
   the one-shot listed a reading, or a twin answer came late, the human gate, as
   in path A's step 6; otherwise implementation follows, by
   [the `one-shot` skill](../one-shot/SKILL.md).

### The lite Phase 0

At `ddd: off`, on new or existing code: the Phase-0 one-shot of the TypeScript
artifacts only — the types, and each function's stub with its JSDoc, signature
and own types, with its test files as on path A or B. No README, DOCS or twins
are written. The static gate, the whole unit project run against the baseline,
the review, and the commit follow; there is no human gate, and implementation
follows by [the `one-shot` skill](../one-shot/SKILL.md).

### Test files and opt-outs at Phase 0

Each function's test files are written at Phase 0, for real
([`conventions` § One test file per test type](../conventions/testing.md#one-test-file-per-test-type)).
A function with no property worth stating — or, once `tests: full` includes the
fuzz step (that section), no input worth fuzzing — says why in its stub's JSDoc
instead, choosing a reason from the list or writing "other" and one sentence:

- `@remarks No property tests: <reason>.` — no natural invariant · I/O glue · UI
  component · lookup table · other: one sentence.
- `@remarks No fuzz harness: <reason>.` — no string, byte or structured input ·
  UI component · I/O glue · lookup table · other: one sentence.

`tests: base` never fuzzes. The review checks each reason on every path; where a
human gate follows, the human reads them too. Nothing checks them mechanically.

### What the review checks at Phase 0

The review is a review node
([the `adversarial-review` skill § Review nodes](../adversarial-review/SKILL.md#review-nodes)),
run for all Phase 0 work: at `review: fresh`, one fresh registered `reviewer`
run for each kind of artifact the one-shot wrote or touched, one checklist named
in each prompt —
[checklist 1](../adversarial-review/checklists.md#1-readme-and-twins) over the
README and any twins, built on
[the design challenge's focus areas](../adversarial-review/SKILL.md#design-challenge);
[checklist 2](../adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)
over the DOCS sketch, the types and the stubs, built on
[the architectural sketch challenge's](../adversarial-review/SKILL.md#architectural-sketch-challenge);
and [checklist 3](../adversarial-review/checklists.md#3-skipped-test-files) over
the skipped test files, built on
[the test strategy challenge's](../adversarial-review/SKILL.md#test-strategy-challenge).
On the lite path, with no README or DOCS, checklist 1 does not run and checklist
2 covers the types and stubs. The checklist 3 run — or, where none fires, the
checklist 2 run — also checks:

- every opt-out reason is one from the lists above, or an "other" sentence that
  holds for the function;
- at `tests: full`, that the property tests have teeth — no tautology, no
  property that uses the code under test as its own oracle, no generator too
  narrow to reach the cases that matter. At `tests: base` nothing checks teeth.

At `review: self` the author runs the same checks. Either way the review comes
after the deterministic checks and before the commit.
