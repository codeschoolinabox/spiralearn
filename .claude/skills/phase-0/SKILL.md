---
name: phase-0
description:
  How Phase 0 is done before any code in a module, contract or region being
  established or reshaped — the README with its glossary, the twin ask and the
  twin documents it may owe, the types, the DOCS.md sketch — owed where data
  crosses the module's files — with its data-flow diagram and template, the test
  suite written first — triangulated, in ZOMBIES order — and committed skipped;
  the paths A and B and the lite Phase 0, the asks before them, the spike before
  a contract that rests on an outside tool, the vertical slices that write each
  function's rules and tests after the gate, the property, Stryker and fuzz
  opt-outs, the review and the human gate. Load before establishing or reshaping
  a module, contract or region, and before a change to existing code.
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
twin wherever one is owed, and the types with the DOCS.md sketch where one is
owed and the test suite. A trivial fix, a single-file edit with no public-API
surface, or a correction inside an existing contract is not Phase-0 work in the
first place, so it is not an exception to the rule and needs no waiver. The rule
bites where a module, a contract, or a region is being established or reshaped —
and there it does not bend.

**The three steps are named for the artifact each produces** so a step number
and a deliverable are the same thing **at 0.1 and 0.3** — 0.3 delivered in two
parts on paths A and B, its types, any sketch and stubs before the gate and each
function's rules and tests in its slice after it ([§ Slices](#slices)). **Step
0.2 is the exception, and at `twin-doc: none` — the near-universal case — it
produces no file at all**; what discharges it there is the recorded answer to
the twin ask below. The step is still _named_ for its artifact, because it
produces the twin wherever one is owed. The review and the gate follow them:

```text
0.1  README          — incl. the ubiquitous-language glossary
0.2  the twin ask    — is a twin owed? the twin only where one is owed
0.3  types + DOCS.md sketch where owed + stubs;
     tests (with each stub's rules) per slice
     → the review      one reviewer, the checklists of the kinds written, at
                       the review dial
     → resolve, commit
     → HUMAN GATE      on path A always; on path B when its step 6 says
     → each slice      its stubs' rules + tests → one reviewer → commit
```

**The path sets the gates.** Which review runs and whether the human gate fires
are the path's ([§ Paths A, B and lite](#paths-a-b-and-lite)); the lite path, at
`ddd: off`, writes no README, DOCS or twins and has no human gate. What binds
unconditionally is the **artifact order**: 0.1 → 0.2 → 0.3 → the gate, on every
path, for the artifacts the path writes — each slice's rules and tests after the
gate and before its code — **even where a step's deliverable is a recorded
answer rather than a file**. The order is about sequence, not about what each
step leaves in the tree: you ask before types lock. Reading a missing review —
or a step that produced no file — as license to reorder or drop an artifact
inverts the
["Phase 0 before Phase 1" invariant](../../../AGENTS.md#non-negotiable-invariants).

### 0.1. README.md — and the ubiquitous language inside it

The README is the domain model in prose: what does this module do, where does it
fit in the bounded context, what does it own, and what lies outside its
boundary? Identify inputs and outputs at the boundary — what crosses in, what it
returns, what it explicitly does NOT handle. If you cannot explain the module in
plain language without ambiguity, the design is not ready.

The README, like every module document, is written to
[DEV.md § Prose](../../../DEV.md#prose). The levels contract's README is an
example of short, true prose that matches its types: find it with
`git ls-files '*contracts/levels/README.md'`.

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

### 0.2. The twin — and the twin ask that settles whether one is owed

**This is the twin ask's full statement, and it governs on conflict.** Other
sections name single facts about it where their own argument needs one —
[twins.md § The twin-doc value](./twins.md#the-twin-doc-value) for how the value
is set,
[§ Who decides](../../../DEV.md#who-decides-and-where-the-answers-are-recorded)
for its ownership category, and `AGENTS.md` plus `HUMANS.md` in one line each.
Those are pointers carrying a fact, not second statements: **where one disagrees
with this section, this section is right and the other is stale.**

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
gate — Phase 0 has at most one, after its types, any sketch and stubs: on path A
always, on path B when its step 6 says, and on the lite path and at a slice
none. It fires **once per Phase-0 increment, not once per commit** — which is
not the same as once per module, because Phase 0 also runs when a module,
contract or region is **reshaped**, and because the re-ask below fires again
across a session boundary. **Increments that are not Phase-0 work carry the
module's standing value and ask nothing** — stated at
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
— the same place the other settings values are recorded, and the only place this
one is.

**The answer is re-asked, not remembered.** The twin ask happens among the asks
before the Phase-0 one-shot; the settings line is written when the Phase 0
commits, a few steps later. If a session ends in between, **ask again** — do not
carry the answer in a plan file: the settings line in the commit body is the
answer's only record
([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)).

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
owe another — a machine-twin document present, a data-model document absent —
and the sentence above gives that case no answer. It resolves this way:
**silence leaves standing exactly the values whose artifacts are present** — a
value the module's standing record does not carry included, where its artifact
is the file or directory its naming row gives, since the tree, not the record,
is the answer: the human's accepted risk, cost five below — and nothing further.
A data twin kept as a README section counts here as present. A value in the
record whose **artifact** is **not** in the tree is not a silence case at all.
Artifact, not document: the naming table gives each value's form, and two of
them are not a file beside the README — a user twin is a ux directory, and a
data twin below the size threshold is a section inside the README. **A value is
discharged by the artifact its own row permits**, and a reviewer demanding a
document of all three reports a false defect on two. It is a defect, and **the
Phase-0 review reports it
([checklist 1](../adversarial-review/checklists.md#1-readme-and-twins)) — or the
[full review](../adversarial-review/SKILL.md#the-full-review)'s
documentation-sync check, where no Phase-0 review read the module**, because the
step that owed that artifact did not produce it.

**Finding the twin is a lookup, not a search.** A twin document lives in the
module directory beside `README.md` — and `DOCS.md` where one is owed — under
the name its own row gives it —
[twins.md](./twins.md#where-twins-live-and-what-they-are-named) carries the
naming table. (That row is what to read, not a rule of thumb about it: the
machine row names the thing it models and the user row names the concern its
menu serves, so no single formula covers both.) So "does a twin exist?" is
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
commit body is its only record; no artifact carries a falsification condition
for the step; and where a twin's file or directory outlives a deliberate "no",
silence at the next re-ask adopts its value again, since the record cannot tell
that "no" from drift. The five costs, and what they ask of the human, are in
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

Three artifacts — two where no DOCS is owed — one step, because they are one
contract expressed three ways — on paths A and B written in two parts: the
types, the sketch and each function's stub before the gate, and each function's
rules and tests in its slice after it ([§ Slices](#slices)); on the lite path,
at once:

- **The types** — the domain model expressed in TypeScript, using the 0.1
  vocabulary and answering to the README and any twin, each placed by
  [`conventions` § 2. Type Location Convention](../conventions/codebase-conventions.md#2-type-location-convention).
  Types are the contract; they lock what 0.1 described in prose. Translate the
  ubiquitous language directly into type names: `Config` in the glossary becomes
  `type Config` here — not `Options`, not `Settings`, not `Params`. Type errors
  after this step become the **TODO list for implementation**.
- **The architectural sketch in DOCS.md, where one is owed** (below) — the
  structural target each function's implementation is later held against,
  including the Mermaid `## Data flow` diagram. The sketch answers one question:
  **what shape must a correct implementation take?** See
  [docs-sketch.md](./docs-sketch.md) for the format.
- **The tests — written for real, and committed skipped.** The full ZOMBIES
  suite ([§ Writing the test suite](#writing-the-test-suite)) is written with
  each function's slice — on the lite path, now — and committed in a skipped
  state; implementation un-skips a function's suite **whole** and writes the
  function against it
  ([the `one-shot` skill](../one-shot/SKILL.md#the-cluster)).

**Where a DOCS is owed — the human's rule.** At `ddd: on` a DOCS.md is owed
where data crosses the module's files: a function in one of its source files
calls — a component: renders — a function in another of them or in a nested
module. Not counted: tests, type files and `types/`, an index that only
re-exports, domain-agnostic utilities, an imported constant or type; a grown
function's folder ([the `one-shot` skill § Growth](../one-shot/SKILL.md#growth))
is one file. It is read at path A step 2 off the DAG of slices, which lists each
function's in-module callees, and at path B step 2 off that DAG and the imports;
checklist 2 checks the reading. Where none is owed, the README's scope says so
in one line — `No DOCS.md: no data crosses this module's files.` — and that line
is how a worker, a reviewer or a dispatcher tells a DOCS not owed from one
missing. **Where no DOCS is owed — at `ddd: off` where the module has none, and
at `ddd: on` where the README says so — the stubs' signatures and JSDoc stand in
for the sketch wherever governance names the sketch or its diagram**. A DOCS a
module already has counts as owed and stays its contract.

Where no DOCS is owed, a call the trigger counts — into another of the module's
files or a nested module — added after the gate, or at `ddd: off` after the lite
Phase 0's commit, is a FLAG, since it changes what is owed.

**The review challenges the sketch against the types**
([checklist 2](../adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)).
Where one is owed, the sketch is the **single most consequential document in the
workflow** — it is what each function's implementation is held against. A
first-pass agent writing it without challenge will routinely produce a sketch
that is either too abstract (useless as a structural target) or too prescriptive
(pseudocode in disguise). That is what this review exists to catch.

**Then review, resolve, and commit.** Can you read the types, `README.md` and,
where one is owed, `DOCS.md` together and fully predict what the implementation
will do and what shape it will take — its shape at the gate, and its exact rules
once each slice's JSDoc states them? If not, the ambiguity will surface as a bug
or a structural mess — resolve it now. Commit the Phase 0 artifacts (autonomous,
announced) and, where the path has a human gate, present them to the human.
**Where it has one, implementation does not start until the human approves.**

### Writing the test suite

These two bind wherever a test is written: here, where a slice — or the lite
path's one-shot — writes a function's whole suite, and in implementation, where
a test is added red-first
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

**A Phase 0's plan is short** — on trial, the human's rule. In plan mode it
carries the scope, the path, the asks, a sketch of the DAG and the risks, with
its workflow steps named and, where the change crosses modules or layers, its
Mermaid diagram — the DAG sketch may be it
([AGENTS.md § Non-Negotiable Invariants](../../../AGENTS.md#non-negotiable-invariants),
invariant 6); not the glossary, the types or the test lists, which the Phase-0
one-shot and the slices write, their reviews read, and the human gate, where one
fires, reads of the one-shot's. The session records in its plan what the short
plan saved and anything the gate caught that a fuller plan would have.

### Asks before the Phase-0 one-shot

**The standing answers are read first.** Before an ask is put, the session reads
the standing rulings: the campaign plan's, or the session plan's where there is
no campaign plan
([the `handoff` skill § 1](../handoff/SKILL.md#1-update-the-plan-files-resumption-point)).
An ask they already answer is not put again — but for the twin ask, which
[§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed) re-asks
at each Phase-0 increment. A term the agent would coin goes to the human once
per campaign, after a search for the domain's own word
([DEV.md § Prose](../../../DEV.md#prose)). Its answer joins the standing
rulings.

Before writing anything, the main session — before any fan-out across modules —
puts every open question to the human in one batched ask, each with a
recommended answer where the list below gives one, so the human only has to say
what they mean:

- the dials the human has not set for this work — `ddd`, `tests`, `review`,
  `security`, `batch`, `batch-review`, `worker`, `plan` — each recommended at
  its default
  ([the `commit` skill § The settings line](../commit/SKILL.md#the-settings-line)
  gives each), never a leaner setting;
- the twin ask
  ([§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)): on
  path A as § 0.2 puts it; on path B with the module's standing `twin-doc` value
  as the recommended answer;
- **the larger version**: one offer beside the scoped one — the larger
  learner-facing outcome this work could reach, the simplest mechanism that gets
  there (what it adds, what it deletes), and its cost — from
  [the `brainstorm` skill](../brainstorm/SKILL.md) where it ran. Recommended
  only when it is also simpler, or its learner gain plainly outweighs its cost;
  otherwise the scoped version is the recommendation. Silence takes the scoped
  version. Work with no learner in its path (governance, tooling) takes the
  scoped version unless the human asks for an offer. The offer's answer is
  recorded in the session plan's ask/answer table and its ruling row
  ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance));
- every ambiguity found while reading the inputs: two sources that disagree, a
  term with two meanings, an edge of the scope.

The dials are settled first; `ddd` decides the path. Silence takes a stated
default: a dial's own, the twin ask's own
([§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed),
including its bound where a twin already exists), and the larger version's, the
scoped version. The twin ask's window closes when the one-shot starts; a later
answer is a change asked at the human gate, and on path B it makes that gate
fire. An ambiguity left unanswered is not guessed away: the one-shot uses the
recommended answer, the plan file lists it as the agent's reading, and the human
gate asks it again. On path B such a reading counts as a contract change at step
6, so the gate fires; on the lite path, which has no human gate, the one-shot
waits for the answer, and so does a slice ([§ Slices](#slices);
[AGENTS.md § Two-Tier Autonomy](../../../AGENTS.md#two-tier-autonomy)). One
reading is not carried to the gate: a reading whose answer could reverse the
work, because it widens or redefines a contract term or re-offers the larger
version. It is put to the human before the node's review round, and the review
waits for its answer.

### Spike

A spike measures how something outside this code behaves before a contract
states it. It is a rule, not a dial, and it runs after the asks and before the
one-shot or the slice whose contract needs it — step 1 of each path points here.

- **Required** where a contract depends on an outside tool's behaviour, or would
  otherwise state behaviour recalled rather than measured. Outside tools: git, a
  CLI, a parser library (yaml, acorn, babel), the Claude harness, the browser or
  the DOM, the file system, a file format.
- **Not required** for a pure function over this code's own types, for UI copy,
  or for docs-only work.
- **How**: [spike.md](./spike.md) — throwaway code in the session's scratchpad,
  never the repository, its questions written first, 30 to 60 minutes.
- **What survives**: a facts list in the plan file — each behaviour with its
  command, the tool's version and its output, tagged `[measured:]`; the raw
  outputs, which the tests that rest on them use verbatim; and each surprise,
  turned into a contract clause or a stated limit.
- Where the human is choosing between options, the spike also prices each
  option's attack surface before the choice.

Reviewers check the contract's claims about outside tools against the facts
list; a claim no fact measures becomes a spike question, not a review round.

### Slices

On paths A and B a feature is built in vertical slices: its contract once, then
each function — or a group of functions in dependency order — as a slice of its
own, in the order of the DAG the human approves.

- **The feature, once** — path A's step 2, or what a path-B delta touches: the
  README with its glossary, every twin owed, the DOCS sketch where
  [§ 0.3](#03-the-types-the-docsmd-sketch-and-the-tests) owes one, the types,
  and each function's stub — its signature, its own types, a one-line JSDoc and
  a body that throws. The README and any DOCS hold the purpose and the glossary,
  the data flow, the boundaries and constraints, what the user sees (commands,
  outputs, exit codes), the lists the human rules on, and the stated limits. An
  exact rule — a grammar, a format, a list of cases — is written once, in the
  JSDoc of the stub that implements it, and the README links to that stub rather
  than restating it. One reviewer reads them, checklists 1 and 2 together. The
  human gate covers them with the DAG of slices — which names, per function,
  whether its change is user-visible, with the action to take, the observation
  to expect and any `🔍 human` mark the human sets
  ([the `one-shot` skill § Reports](../one-shot/SKILL.md#reports)) — and one
  template for the worker briefs.
- **Each slice**, written by the orchestrator at the session's tier: the spike,
  where [§ Spike](#spike) requires one → each of its stubs' JSDoc, with its
  exact rules → their test files, skipped → the static gate and the unit run →
  one reviewer, checklists 2 and 3 together — for a small path-B change, the
  merged review at step 9 in its place ([§ Path B](#path-b--a-delta-phase-0),
  step 6) — → a commit → its workers, by
  [the `one-shot` skill](../one-shot/SKILL.md), each brief filled from the
  template and the slice's commit.
- **A slice has no human gate.** An ambiguity found in it waits for the human's
  answer
  ([AGENTS.md § Two-Tier Autonomy](../../../AGENTS.md#two-tier-autonomy)); a
  pointer the README gains to a stub's rule is no contract change.
- **What a slice teaches shapes the next.** Beyond a README pointer to a stub's
  rule, which the slice adds itself, a slice changes the README, the DOCS, the
  types or a stub's signature only through a path-B delta; one that changes the
  README, the DOCS or the types reaches step 6's human gate, as that step says.

### Which path

| Work                      | `ddd: on`                          | `ddd: off`                |
| ------------------------- | ---------------------------------- | ------------------------- |
| new code                  | [path A](#path-a--a-new-module)    | [lite](#the-lite-phase-0) |
| a change to existing code | [path B](#path-b--a-delta-phase-0) | [lite](#the-lite-phase-0) |

Work on docs, governance and prose alone, and moves, splits and renames, are not
Phase 0 work: an ordinary docs edit keeps the document current and true, and the
[`lossless-editing` skill](../lossless-editing/SKILL.md) governs a move, split
or rename and a re-drafted section
([its § Scope](../lossless-editing/SKILL.md#scope)).

### The static gate

On your own files, in this order: under `src/lib/study-lenses/**`,
`npm run lint:fix:study-lenses -- <files>` (the allowlisted shape fixers; never
`eslint --fix`) → `npx prettier --write` → `npx tsc --noEmit` (the root project,
`src/**` only), then `npm run typecheck:scripts` for a file under `scripts/` →
`npx eslint`. Then `npx markdownlint-cli2 --no-globs <your .md files>` →
`npm run lint:prose -- <your .md files that DEV.md § Prose binds>`
([DEV.md § Prose](../../../DEV.md#prose)) → `npm run lint:names` (never
`npx ls-lint`, which fetches an unrelated package where the local one is
missing) → `npx prettier --check`. On an existing document, run
`npx prettier --check` before `--write`: `--write` reflows a document that has
drifted, and the plan file lists such a reflow as format-only. Deterministic
checks run before anything that spends tokens.

### Fix or reroll

Every check passes to the next one or fails into a choice:

- **FIX** — the failure can be named in one sentence: fix it and re-enter the
  static gate.
- **REROLL** — the failure crosses the sketch, a fix met the same failure again,
  or green came by guessing: write the artifacts again from the inputs, not by
  patching — on path A all of them, on path B every touched one, at a slice the
  slice's.
- **HUMAN** — the same signal across two rerolls, more than five rerolls, or a
  reviewer's PAUSE: stop and put it to the human.

### Path A — a new module

1. The asks, including the twin ask; then the spike, where [§ Spike](#spike)
   requires one.
2. The Phase-0 one-shot of the feature ([§ Slices](#slices)): the README with
   its glossary, every twin owed, the DOCS sketch or the README's no-DOCS line —
   [§ 0.3](#03-the-types-the-docsmd-sketch-and-the-tests)'s trigger read here —
   the types and each function's stub (its signature, its own types, a one-line
   JSDoc and a body that throws), and the DAG of slices, listing each function's
   in-module callees, with the template of the worker briefs.
3. The static gate, then the whole unit project run against the session's
   baseline.
4. The review (below).
5. Commit Phase 0 ([the `commit` skill](../commit/SKILL.md)).
6. The human gate: the human reads the artifacts, the DAG of slices, the brief
   template and every reading the one-shot listed; changes asked send the work
   back to step 2; where
   [`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)
   owes a whole read before the gate, it runs first.
7. Approved: the same session runs the slices ([§ Slices](#slices)), one fresh
   worker per function — or per wave batch at `batch: wave` — by
   [the `one-shot` skill](../one-shot/SKILL.md) — on trial, the human's rule —
   its RESUMPTION POINT brought current at the gate
   ([the `handoff` skill § 1](../handoff/SKILL.md#1-update-the-plan-files-resumption-point)).
   It hands off only where a handoff test fires, a new Phase 0 its plan did not
   list surfacing mid-build among them, or where its context has become
   unhelpfully cluttered, the slip that shows it named
   ([the `handoff` skill § Handoff agency](../handoff/SKILL.md#handoff-agency--the-agent-owns-the-call)).

### Path B — a delta Phase 0

1. The asks, including the twin ask; then the spike, where [§ Spike](#spike)
   requires one.
2. The Phase-0 one-shot of only the artifacts the change touches, as
   [§ Slices](#slices) gives the feature — of a touched stub, its signature —
   migrating each touched file to the `conventions` skill's type, folder and
   file-order rules. A `ddd: on` module with neither a DOCS nor the README's
   no-DOCS line, or whose no-DOCS line the delta makes false, gets whichever
   [§ 0.3](#03-the-types-the-docsmd-sketch-and-the-tests)'s trigger gives, read
   off the delta's DAG and the imports; an existing DOCS stays. A touched
   function owes its rules and its test files, written in its slice after step
   6: tests the change adds or changes are committed skipped; tests already live
   stay live.
3. The static gate; then, if anything runnable was touched — code, types or
   tests — the whole unit project run against the baseline.
4. The review (below) — for a change of 50 source lines or fewer whose step-6
   gate does not fire, the merged review at step 9 in its place (step 6). Where
   the delta writes or touches a README, DOCS or twin, a cold read of those
   documents runs first, before the delta's commit where the merged review
   stands in
   ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
5. Commit the delta.
6. If a contract changed — the types, the DOCS data-flow diagram (a first DOCS
   included), a structural constraint or an out-of-scope line of the DOCS
   sketch, a public signature, a glossary term or a line of a twin, the last
   two's wording alone included — or the one-shot listed a reading, or a twin
   answer came late, or the delta came from a slice and changes the README, the
   DOCS or the types ([§ Slices](#slices)), the human gate, as in path A's step
   6; otherwise its slices follow ([§ Slices](#slices)), and implementation by
   [the `one-shot` skill](../one-shot/SKILL.md). A change of 50 source lines or
   fewer gets one merged review in place of the delta's, the slices' and step
   9's, its delta keeping its own before a step-6 gate that fires
   ([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).

### The lite Phase 0

At `ddd: off`, on new or existing code, after the asks and the spike where
[§ Spike](#spike) requires one: the Phase-0 one-shot of the TypeScript artifacts
only — the types, and each function's stub with its JSDoc, signature and own
types, with its test files, written at once and skipped — the lite path has no
slices and no gate, so the orchestrator's plan, approved in plan mode, carries
its DAG and briefs — at `batch: wave` that DAG stands for the slice a wave batch
is drawn from; on path B where no gate fires, that plan carries the DAG of
slices and the brief template instead. No README, DOCS or twins are written. The
static gate, the whole unit project run against the baseline, the review, and
the commit follow; there is no human gate, and implementation follows by
[the `one-shot` skill](../one-shot/SKILL.md).

### Test files and opt-outs at Phase 0

Each function's test files are written at Phase 0, for real — in its slice on
paths A and B
([`conventions` § One test file per test type](../conventions/testing.md#one-test-file-per-test-type)).
At `tests: full`, the default, properties and Stryker bind every TypeScript or
JavaScript function in the unit project's roots — `src/lib/`, `src/plugins/`,
`scripts/`, `eslint-rules/` (`vitest.workspace.ts`, `stryker.config.mjs`); the
Python hooks owe neither, their table-driven suites being their contract. A
function with no property worth stating, one Stryker should not run on — or,
once `tests: full` includes the fuzz step (that section), no input worth fuzzing
— says why in its stub's JSDoc instead, choosing a reason from the list or
writing "other" and one sentence; each opt-out stands alone, and each is written
at its slice or the lite one-shot, never by a worker:

- `@remarks No property tests: <reason>.` — no natural invariant · I/O glue · UI
  component · lookup table · other: one sentence.
- `@remarks No Stryker: <reason>.` — I/O glue · UI component · other: one
  sentence.
- `@remarks No fuzz harness: <reason>.` — no string, byte or structured input ·
  UI component · I/O glue · lookup table · other: one sentence.

`tests: examples` writes no property tests and runs no Stryker and no fuzz step,
so it owes none of these opt-outs. The review checks each reason on every path,
in checklist 2. Nothing checks them mechanically.

### What the review checks at Phase 0

The review is a review node
([the `adversarial-review` skill § Review nodes](../adversarial-review/SKILL.md#review-nodes)),
run for all Phase 0 work: one fresh registered `reviewer`, on the `review`
dial's model, runs together the checklists of the kinds of artifact the one-shot
or the slice wrote or touched, one prompt naming them —
[checklist 1](../adversarial-review/checklists.md#1-readme-and-twins) over the
README and any twins, built on
[the design challenge's focus areas](../adversarial-review/SKILL.md#design-challenge);
[checklist 2](../adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)
over the DOCS sketch where one is owed, the types and the stubs, built on
[the architectural sketch challenge's](../adversarial-review/SKILL.md#architectural-sketch-challenge);
and [checklist 3](../adversarial-review/checklists.md#3-skipped-test-files) over
the skipped test files, its four checks and, where a stub opts out of Stryker,
its boundaries and near-misses. At a feature that is checklists 1 and 2, at a
slice 2 and 3, and at a delta the ones it touched. A large context is split by
function group, one reviewer per group, never by checklist, and a split is
followed by its whole read
([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
On the lite path, which writes no README or DOCS, checklist 1 does not run and
checklists 2 and 3 cover the types, the stubs and the tests; where no DOCS is
owed, checklist 2 reads the types, the stubs and any README, and, at `ddd: on`,
the README's no-DOCS line against § 0.3's trigger. Checklist 2 checks every
opt-out reason where the node wrote tests — a slice or a lite node; checklist 4
checks, at `tests: full`, that the property tests have teeth, at the cluster. At
`diff` or `trace`, where the per-commit trigger fires, the same reviewer also
reads the commit's security pass
([`adversarial-review` § A pass per commit and a coverage check before a push](../adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).

On a path-B delta that writes or touches a README, DOCS or twin, a cold read of
those documents comes before this review
([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).

The review comes after the deterministic checks and before the commit — but for
a small path-B change, whose delta, slice and step-9 reviews run as one merged
review at the worker's step 9, the human's rule
([`adversarial-review` § Review nodes](../adversarial-review/SKILL.md#review-nodes)).
