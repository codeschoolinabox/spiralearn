# Phase 0 — the `quiz` study lens

## RESUMPTION POINT

### 🔀 HANDOFF POINT — Phase 1 launches FRESH

**Measured 2026-09-11, not remembered.** Every number below was re-run in the
handoff turn; `scripts/repo-facts.mjs` output is the authority and supersedes
any claim here that disagrees with it.

| fact                                 | value                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| my commit                            | `3dea9800a66da687f26116aa34587c86bcbdea5f`                                                             |
| HEAD at handoff                      | `64742d49dbe51b2cc54fcd37308569385000933a`                                                             |
| commits by peers since mine          | **3** `[measured: git rev-list --count 3dea9800..HEAD]`                                                |
| `3dea9800` still an ancestor of HEAD | **yes** `[measured: git merge-base --is-ancestor]`                                                     |
| `lenses/quiz/` dirty since my commit | **no** — `git status --porcelain` over the module is empty                                             |
| tsc under `lenses/quiz`              | **0** (9 repo-wide, all foreign)                                                                       |
| vitest, module-scoped                | Test Files 1 passed / 1 skipped (2) · Tests 5 passed / 20 skipped (25) · no Errors line                |
| vitest, whole repo                   | Test Files **8 failed** / 480 passed / 12 skipped (500) — the same 8 foreign files as at plan approval |
| staged oracle awaiting Phase 1       | 8 files, 2,290 lines                                                                                   |
| node                                 | v20.11.0, **below** `engines >=22.11.0` — use `./node_modules/.bin/*`                                  |

⚠ **This tree moves under you.** HEAD advanced three times during Phase 0 alone.
Re-measure at session start and again at any gate; never inherit a number from
this table.

### The commit ledger

- `3dea9800` — **docs: establish the quiz lens domain model and architectural
  sketch.** The whole of Phase 0: 19 files, 5,083 insertions. Settings line
  `work: software · twin-doc: user · ceremony: medium (AR-2 also fired, above the level; AR-3/AR-4 could not) · prospective`.

- `ae06fe4b` — **docs: the ledger's wave number went stale when the wave order
  was corrected.** One file, no source. The oracle-residue note said its re-read
  was owed to "wave 2"; the wave order changed after the gate (see below), so it
  now says "first wave" and records what it used to say.

That is the entire Phase-0 ledger — two commits. Peer commits in the same window
(`3744dedd`, `26b2c761`, `64742d49`) are **not mine** and are not on any list
AR-5 will take.

### ⚠ THE WAVE ORDER APPROVED AT THE GATE WAS WRONG, and is corrected

The mandatory context-free handoff validation found it. The decomposition was
built from the **implementation** files' imports, which genuinely have no
cross-edges among the pure leaves — but the **oracles** carry edges they do not,
and the oracle is what Phase 1 must green
`[measured over tests/*.oracle-staged]`: the `anchors`, `grade-option` and
`decorations` oracles each import `../lib/build-quiz.js`, and the `mastery`
oracle imports `build-quiz` **plus both graders**. Three of five "parallel"
leaves would have gone BLOCKED on first run, and the mastery fold — listed
_before_ the derivation — in fact depends on it.

**The derivation is now the first wave, alone; the fold is last.** A second
validation pass then found `core.ts`'s `config` factory assigned to **no wave at
all** — a released lens would have shipped a throwing configuration factory.

⚠ **§ Phase 1 shape below is the OLD list and is SUPERSEDED.** It uses the same
`U1`…`U10` labels for different units.
`~/.claude/plans/quiz-lens-phase1-launch.md` is what binds.

### Carry-forward that is not visible in the diff

- **The human answered "mid" for ceremony**, transcribed as `medium` and flagged
  in the commit body. If they correct it, the body cannot be amended — the
  correction lands in the next commit body instead.
- **A peer is building the socratize lens (Stage 4) in this same tree.** Its
  Phase 0 landed at `e9814d97`, one commit before mine. Never stage anything
  under `lenses/socratize/`, `lenses/spellme/`, `evaluators/`, or
  `lib/local-llm/`.
- **`scanme-frames.tmp.cjs`** is untracked litter at the repo root, not mine,
  and the destructive-command hook blocks removing it. Leave it.
- **No 🔍 sandbox checkpoint has fired for this lens, ever.** Phase 0 declared
  none, correctly — nothing computes and nothing renders yet. The first are in
  wave 3.

### ✅ PHASE 0 COMMITTED `3dea9800` — AT THE HUMAN GATE (2026-09-11)

19 files, 5083 insertions. Approval baseline `b755d0a7`; HEAD at commit time
`e9814d97`. Settings line recorded:
`work: software · twin-doc: user · ceremony: medium (AR-2 also fired, above the level; AR-3/AR-4 could not) · prospective`
— the human answered "mid" and the expansion to `medium` was flagged for
correction before the push.

⚠ **A peer landed Stage 4's Phase 0 at `e9814d97`, one commit earlier.**
socratize and quiz Phase 0s are sibling commits. That peer's `spellme/` and
`step-instrumentation/` work stays dirty and is never mine to stage.

**Reviews:** AR-1 four rounds (PAUSE → CONSIDER ×3), AR-2 three rounds (PAUSE →
CONSIDER ×2). Every finding applied; both reviewers' own verification checks run
on the working copy and passing.

**Gates at commit:** eslint 0 · markdownlint 0 over six `.md` · prettier clean ·
tsc 9 repo-wide, **0 under `lenses/quiz`** · scoped vitest 5 passed / 20
skipped, no Errors · whole-repo vitest **the same 8 failing files as the
baseline**, 479 passed / 13 skipped against the baseline's 478 / 12 — the delta
is exactly this commit's two new test files. **Zero new failures.**

**NEXT:** the human's Phase-0 gate. On approval, Phase 1 launches **FRESH** —
and invariant 12's context-free handoff validation is owed before it starts.

---

## RESUMPTION POINT (plan-authoring state, superseded above)

**State:** plan APPROVED 2026-09-10. Step 0 complete (baselines below). Nothing
written yet — no files created under `lenses/quiz/`.

**Approval SHA (AR-5's baseline):** `b755d0a76e8870e7330a6ac0577f481e79a7dc54`
`[measured: git rev-parse HEAD, 2026-09-10]`

### Foreign-debt baselines — measured at approval, 2026-09-10

- **tsc:** 9 errors repo-wide, **0 under `study-lenses/lenses/`**
  `[measured: npx tsc --noEmit 2>&1 | grep -c "error TS" → 9; … | grep -c "study-lenses/lenses/" → 0]`
- **vitest `--project unit`:**
  `Test Files 8 failed | 478 passed | 12 skipped (498)` ·
  `Tests 41 failed | 11424 passed | 330 skipped | 17 todo (11812)` · **no
  `Errors` line → 0 unhandled errors**
  `[measured: ./node_modules/.bin/vitest run --project unit]`
- **The 8 failing files are all foreign; ZERO are under
  `src/lib/study-lenses/lenses/`:**
  `scripts/lib/check-tables/tests/find-table-defects.test.ts` ·
  `src/lib/embody/lib/evaluating/shared/guard-loops/sandbox.test.ts` · four
  under `src/lib/study-lenses--deprecated-architecture/embody/…` ·
  `src/lib/study-lenses--deprecated-architecture/embody/tests/embody-trace-variable-lifecycle.test.ts`
  · `src/plugins/study-lenses/tests/remark-study-lenses.test.ts`
- Node is v20.11.0, below `engines >=22.11.0`. Use `./node_modules/.bin/*`.

### ⚠ A PEER IS BUILDING THE SOCRATIZE LENS RIGHT NOW

`src/lib/study-lenses/lenses/socratize/` is **untracked and growing** —
`README.md`, `ux/user-journeys.md`, `ux/wireframes.md`
`[measured: git status --porcelain + find, 2026-09-10]`. That is **Stage 4**,
this campaign's sibling stage, running concurrently in this shared worktree.

Three consequences that bind every step below:

1. **Never stage, commit, or edit anything under `lenses/socratize/`.** Pathspec
   every commit to `src/lib/study-lenses/lenses/quiz/` and nothing else.
2. **It is live evidence for the 0.2 twin ask** — the sibling lens is being
   built with a two-document `ux/` twin, so the peer's own 0.2 answer was
   `user`. Present that at step 2.2; it does **not** pre-answer mine.
3. **`spellme/` is also peer-dirty** (7 files) and `built-in-lenses.ts` will
   eventually take both new lenses — a registration-order collision to flag at
   Phase 1 wave 4, not now.

### FIX ROUND APPLIED — awaiting AR-1 re-verification

All four blockers, the six IMPORTANTs, the four MINORs, my own two self-found
defects, and the second transport pass are landed across five files. The human
ruled the three human-routed items **all the reviewer's way**: gate home = move
only the FUNCTION to a new projection-subject leaf (types stay in
`language-levels/types.ts`, which `lenses/` can already reach); the region
amendment is **LANDED, not deferred**; the label stays with an `element` homonym
entry added.

`src/lib/study-lenses/lenses/README.md` § Rules every lens obeys now carries the
dated whole-program-admission exception under the cheap-gates bullet. **That is
a region contract edit and it is in this changeset** — the commit body must name
it and the human has approved it.

Census run in **both** directions
``[measured 2026-09-10, flattened with `tr -s '\n'`]``: five negative controls
all **0** ("the matching field", "admission has two conditions", "Both decisions
transport", "A graded verdict is announced to nobody", `ReadonlyArray<string>`);
**eleven** positive controls all fired. markdownlint `Summary: 0 error(s)` and
prettier clean over all five files.

⚠ **Re-verification is with the reviewer that raised the findings**, per its own
request — BLOCKER 4 was a document asserting its own correctness, so a
self-declared fix would repeat the failure class.

### 🚦 AR-1 VERDICT (round 1): **PAUSE** — 4 blockers, resolved at the human gate

Ran as `claude-opus-5[1m]` (frontmatter pin took). Input set honored:
`twin-doc: user` → README + both ux documents + the ledger, plus both frozen
copies end to end. **I independently verified every load-bearing claim below;
all confirmed.** Work stops here until the human rules.

- **B1 — the gate does not compute what the README says.** Level admission is
  **two-axis**; `validate` is one. JEJ admits **only modules**
  `[measured: jej/snippet-types.ts → SNIPPET_TYPES = ['module']]`, and the
  orchestrator's own marking gates on type **before** violations
  `[measured: derive-assessments.ts:47 → !admitted.includes(currentType) → 'not-applicable-for-type']`.
  So a **script**-typed JEJ-legal program passes my gate while the level says
  not-applicable — landing exactly on the ground-truth argument the gate exists
  to protect (a script's top-level names are global and sloppy-mode).
  `Facts.type` is available to the gate, so this is an omission, not a
  constraint. **Fix: a fourth table row and one predicate.**
- **B2 — a security-class constraint died unenumerated.** The frozen DOCS'
  "Display content is rendered safely … never `dangerouslySetInnerHTML`; the
  panel renders prompt / option text / feedback as framework-escaped plain text"
  is absent from both README and ledger
  `[measured: grep -icE "escaped|dangerously|rendered safely" → README 0, ledger 0]`.
  Load-bearing because prompts are **built from the learner's own source text**,
  and § Future direction keeps a raw-span rendering path open.
- **B3 — the `categories` key's stated reason is false.** README calls the
  upstream field "the matching field". It is not: upstream is
  `Readonly<Partial<Record<Category, boolean>>>` and **deny-shaped** ("a missing
  key still passes"); mine is a flat `string[]` described as **allow-shaped**
  ("names which categories stay clickable"). Translating an allow-list upstream
  yields a **no-op filter**. The frozen source said "maps to"; the port upgraded
  it to a claim the code contradicts — so **human ruling 5 is discharged with
  bad evidence.**
- **B4 — a ledger row asserts a transport that did not happen.** The row claims
  "both decisions transport"; only one did. "Boolean predicate, not a
  type-predicate" — with its reason, that narrowing at the filter forces a
  re-widen at the panel — is gone
  `[measured: the only "predicate" hit in README is line 121, the gate sentence]`.
  **A false ledger row is worse than a missing one.**

**⚠ The methodological finding, which is the one that matters:** my essay census
grepped `^## (Why|The per-arm)`. That instrument **cannot see** the frozen DOCS'
§ Structural constraints — 146 lines under an `###`. Every unenumerated loss
found came out of that blind spot. **A second transport pass over the frozen
DOCS' four `###` sections is owed before 0.3 writes the sketch.**

Also: IMPORTANT 5 (`VerdictsByItemId` must be `Partial` —
`noUncheckedIndexedAccess` is off, and the arming derivation branches on the
`undefined` the bare `Record` hides), IMPORTANT 6 (no glossary entry for
**panel**, **the pick**, or **element** `[measured: 0 each]`), IMPORTANT 7 (the
half-open boundary rule and the non-overlap precondition both died; SPEC records
non-overlap has no test pin), IMPORTANT 8 (the shared-level-answer future
direction is **unreachable**, not merely unbuilt — the gate runs inside `embody`
at step 1, the shared answer is built at step 2), IMPORTANT 9, MINOR 11–14.

**Q4 ratified:** (a) type match exact; (b) **the path-less-reference arm
DISSOLVES** — the projection reads `byOffset[...].path`, which is required and
total, never the optional `ScopeReference.path`; (c) budget disclosure stands
with two corrections.

**Q5 answered and independently measured:** ids cannot collide with
`Object.prototype` — all generator-prefixed — but **nothing holds it**
(`QuizItemBase.id` is bare `id: string` with no doc-comment). Take the sibling's
null-prototype + `Partial<Record>` precedent lens-side.

### ⚠ THE APPROVED GATE-HOME DECISION WAS OVER-SCOPED — verified

The eslint zone bars only `from: <subsystem>/lib/**`
`[read: eslint.config.mjs:461-475]`. **`ParseFacts` and `UnresolvedReference`
are declared in `language-levels/types.ts`, a subsystem TOP-LEVEL file**
`[measured: language-levels/types.ts:97, not under language-levels/lib/]` — so
`lenses/` can import them **today**. Only `assemble-parse-facts.ts` is genuinely
barred. Moving all three, as ruled, is larger than the constraint requires — and
**both candidate homes' own documents presently disclaim the thing being moved**
(`language-levels/DOCS.md` § Out of scope: "Assembling the parse facts … is the
caller's job"; `lib/screening/types.ts`: acorn is "the leaf's whole foreign
surface"). Whichever home wins **owes a region-contract amendment**.

### Self-found findings, owed to the AR-1 fix round

Found by reading the quarry `index.tsx` end to end **after** AR-1 spawned. Both
are mine, not the reviewer's; apply them in the same batch as its findings.

1. **`ux/user-journeys.md` Journey 6 and its item 8 are FALSE as written.** They
   say a graded verdict "is announced to nobody". The quarry renders
   `<div data-quiz-verdict={status} aria-live="polite">` **carrying the feedback
   text** `[read: quarry index.tsx, the verdict region]`. So verdicts _are_
   announced. The family's recorded no-text-content live-region defect is
   `spellme`'s, not this lens's, and I generalized it wrongly. **What is
   genuinely unannounced is the mastery change** — the propagating underline has
   no live region and is the lens's actual non-visual gap. Rewrite the item to
   that, and keep the picking-requires-a-pointer finding, which stands.
2. **README § Edge cases claims something the rendering makes impossible.** It
   says that on an element whose only question is a code-gesture one, "no tab is
   armed, and the learner must select it to arm the program." In the quarry the
   whole `<aside data-quiz-panel>` renders only when an active item exists, and
   a bundle with no panel question resolves the active tab to null — **so the
   tabs are unreachable and the learner meets nothing at all**
   `[read: quarry index.tsx, the panel's render guard and defaultActiveTab]`.
   Unreachable today because the category question fires on every element, which
   is exactly why it went unnoticed. This is a real contract hole, not a wording
   slip: either the panel renders its tab list independently of an armed tab, or
   the edge case must say the element appears to carry nothing. **Route it to
   the 0.3 sketch as a named decision**, not a silent reword.

Peer-dirty at approval, none of it mine:
`evaluators/lib/step-instrumentation/README.md` · `lenses/spellme/` (7 files) ·
`lib/local-llm/tests/webllm-adapter.browser.test.ts` · plus untracked
`scanme-frames.tmp.cjs`, five `step-instrumentation/sandbox*` files, and
`lenses/socratize/`.

**Human rulings made during planning** (all bind; do not re-litigate):

1. **Scope = Phase 0 only, stopping at the human gate.** Phase 1 launches fresh.
2. **R-4a ruled: UN-COLORIZED**, matching R-4 for socratize. Recorded as
   end-state fact in the lens's own README.
3. **Gate: full JEJ `validate` inside `applicability(facts)`**, with the
   `Facts → ParseFacts` projection **promoted into `lib/screening/`**.
4. **Sandbox surface: repoint `src/pages/quiz-preview.tsx`** (Phase 1 wave 4).
5. **Ship two throwing stubs** (`core.ts`, `index.tsx`) at Phase 0.
6. **`lenses/quiz/LOSS-LEDGER.md` is a module file**, not commit-body-only.
7. **Declare `QuizLensConfig.categories?`** with its why-declared doc-comment.

---

## Context

`src/lib/study-lenses/lenses/quiz/` does not exist
`[measured: ls src/lib/study-lenses/lenses/ → DOCS.md README.md agent-lenses.concept.md debug-props lib parsons scanme spellme types.ts writeme]`.
It is **Stage 5**, the last unbuilt stage of the socratize-quiz-reenrichment
campaign, and its two dependencies have both landed: `lib/classifying/`
(Stage 1) and `lib/questioning/quizzing/` (Stage 3).

Stage 5 is a **port**, not a build. The quarry lens is complete through inc 7 at
`src/lib/study-lenses--deprecated-architecture/lenses/quiz/` — source plus
**2,458 lines of oracle across 9 test files**
`[measured: wc -l …/lenses/quiz/tests/*]`. Its Phase-0 spec survives as three
byte-frozen annotated copies at
`.planning-handoffs/socratize-quiz-reenrichment/lens-ddd/quiz/` — **1,391
lines** `[measured: wc -l]` — carrying the interaction contract, the DOM
selector contract, the phase state machine, the reset matrix, the type contract,
and ten essay-class rationale sections. Six `[S5]` contract clusters are owed to
this lens by `LIBRARY-CONTRACTS.md`, whose retirement banner reads _"Retire only
when Stages 3 AND 5 have BOTH landed"_ `[read: LIBRARY-CONTRACTS.md:1-9]`.

The intended outcome of **this** plan is only the Phase-0 contract: the README
with its glossary, the twin ask, `types.ts`, the DOCS.md sketch, the loss
ledger, and the test artifact — committed, AR-1 and AR-2 discharged, presented
at the human gate. The port itself is Phase 1.

### Why the port is not a copy-conform pass

Three greenfield contracts overturn quarry design, and each is a Phase-0
decision rather than a Phase-1 surprise:

- **Totality kills the fallback arm.** `lenses/README.md` § Totality: _"a lens
  that cannot serve the current facts is simply never offered … main may assume
  its gate held"_ `[read: src/lib/study-lenses/lenses/README.md:90-96]`. The
  quarry renders `<div data-quiz-fallback role="alert">` for unparseable and
  non-JEJ snippets and **pins it in eight `it`s** across two `describe` blocks
  in the 915-line `component.test.tsx`. Those pins die.
- **SPEC (a) overturns the re-parse.** _"Source `classified` from `facts` (drop
  the private re-parse)"_ `[read: SPEC.md § Quiz port]`. The quarry DOCS' whole
  `## Why re-parse internally` essay argues the opposite; its premise is gone.
- **The gate has no legal home in the quarry's shape.** See § The gate seam.

---

## The gate seam — the plan's largest single decision

**The wall, measured.** `eslint.config.mjs` generates
`import/no-restricted-paths` zones for every ordered pair over
`STUDY_LENSES_SUBSYSTEMS = ['embody','evaluators','language-levels','lenses','orchestrate','translations']`,
each barring `<target>/**/*` from `<from>/lib/**/*`
`[read: eslint.config.mjs:15-22, 461-475]`. So `lenses/quiz` importing
`orchestrate/lib/validating/assemble-parse-facts.ts` — the existing, tested
89-line `Facts → ParseFacts` projection — is **mechanically banned**, not merely
discouraged.

**The ruled resolution: promote into `lib/screening/`.**
`src/lib/study-lenses/lib/` is not one of those subsystems, so its leaves are
reachable from every region — and both newest lenses already reach one
`[read: scanme/types.ts:24 and spellme/types.ts:22, both '../../lib/scanning/types.js']`.
`lib/screening/` is the right leaf because it **already owns a type that
`language-levels/types.ts` re-exports rather than re-declares**:

> the screening leaf's `Violation` and `SourceRange`, which this file
> **re-exports rather than re-declares** — the violation shape is one contract
> shared by the machinery that produces violations and the levels that hand them
> on, and a second declaration would be a second source
> `[read: src/lib/study-lenses/language-levels/types.ts:26-46]`

`ParseFacts` is the validator's **input** shape as `Violation` is its output
shape; putting both in the leaf that owns `collect-violations.ts` makes one
directory the home of the screening contract. `ParseFacts` is level-blind by
content — acorn `Token[]`/`Comment[]`/`Program` plus `{name, node, nodePath}` —
and the leaf charter already permits its embody edge: _"A leaf may consume
embody's **structural fact-types** (a scope graph, an AST) **type-only** when
that structure is the leaf's own subject"_ `[read: lib/README.md:7-16]`.

**What moves (Phase 1 wave 0, NOT this phase):**

| file                                               | change                                                                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `lib/screening/types.ts`                           | gains `ParseFacts` + `UnresolvedReference` declarations                                                          |
| `lib/screening/assemble-parse-facts.ts`            | moved from `orchestrate/lib/validating/`                                                                         |
| `lib/screening/tests/assemble-parse-facts.test.ts` | moves with its subject                                                                                           |
| `language-levels/types.ts`                         | re-exports the two types instead of declaring them                                                               |
| `orchestrate/lib/validating/`                      | re-imports the assembler; keeps `create-memoized-validate.ts` and its `AssembledParseFacts = ParseFacts \| null` |
| `orchestrate/derive-study.ts`                      | the one runtime call site `[relayed: Plan agent, measured grep → 1 non-test source hit]` — verify before moving  |

**Phase 0 only DECLARES this seam** — the decision, the import path, and the
gate's contract in README/DOCS/types. Building it is wave 0.

**The carve-out this needs, recorded in both directions.** `lenses/README.md`:
_"**Gates are cheap and pure.** Applicability is synchronous and budgeted to the
Facts it reads — **no derived-model construction inside a gate.**"_
`[read: lenses/README.md:118]`. `validate` walks the whole tree
`[read: language-levels/jej/validate.ts:31 → collectViolations(facts.ast, …)]`.
The human ruling overrides the rule; the exception is written into
`lenses/quiz/DOCS.md` § Decisions with its date, grounded on: JEJ admission
**is** a whole-tree property and is not budgetable below one; and a **drafted,
unlanded** amendment to `lenses/README.md` presented at the gate (region
contracts are two-tier triggers — never landed unilaterally).

**Import target: `language-levels/jej/validate.js`, not `jej/index.js`.** The
spine imports `notional-machine.md?raw` and `reference.md?raw`
`[read: language-levels/jej/index.ts]`; `validate.ts`'s only edges are
`collect-violations`, `check-undeclared-globals`, `just-enough-js`. Sanctioned
by `lenses/README.md`: _"A lens may import a language level's validator … no
contract field names a level."_

---

## Data flow — the greenfield lens

This is the diagram `DOCS.md § Data flow` is drafted from and `ar-2` challenges.
Two things it is drawn to make visible: **the refusal has exactly one exit and
it is upstream of the mounted inputs** — no path runs from the gate into the
rendered surface; and **mastery is the only state that survives a re-pick**,
which is why it is the only cylinder.

```mermaid
flowchart TD
    Facts["the program's facts<br/>six tagged stages, frozen"]
    Assembled{"assembled parse facts,<br/>or the undetermined signal"}
    Findings["the level's findings<br/>(grammar screen ∪ vocabulary ruling)"]
    Gate{"served?<br/>facts assemble AND no finding"}
    Never(["never offered —<br/>the whole refusal channel"])

    Props["mounted inputs<br/>frozen embodiment · resolved configuration"]
    Anchors["the anchor stream<br/>one classified element per source token"]
    Items["the admitted question set<br/>(panel · single-click · exhaustive gestures)"]
    Picked["the picked anchor<br/>one half-open source span"]
    Bundle["the co-anchored bundle<br/>answer-neutral tabs, one per question"]
    Active["the active question<br/>— its gesture IS the phase"]
    Staged["the staged selection<br/>replace for a single click ·<br/>toggle for an exhaustive gesture"]
    Response["the learner's response<br/>built inside its own gesture's arm"]
    Verdict["the verdict, per question, this pick"]
    Mastery[("mastery — per group,<br/>durable across picks,<br/>dies with the mount")]
    Channels["two colour-free channels<br/>(accrual density · outstanding mark)"]
    Surface["the rendered surface —<br/>read-only, un-colourised source ·<br/>panel · verdict region"]
    Intent(["the learner picks, switches, stages, confirms"])

    Facts -->|"project the parsed values and the escape list — pure"| Assembled
    Assembled -->|"undetermined"| Never
    Assembled -->|"consult the level — pure, whole-tree, once per settle"| Findings
    Findings --> Gate
    Gate -->|"any finding"| Never
    Gate -->|"served"| Props

    Props -->|"classify every token from the facts — pure, no second reading"| Anchors
    Anchors -->|"generate over the facts and the anchor stream,<br/>admit by gesture — pure, memoised"| Items
    Props -->|"draw once, read-only, un-colourised — effect"| Surface

    Surface -->|"a click resolves to an offset"| Picked
    Picked -->|"resolve every question at that span — pure"| Bundle
    Bundle -->|"default to the first panel question,<br/>else nothing armed"| Active
    Active -->|"panel gesture: the chosen option"| Response
    Active -->|"code gesture: arm the source"| Staged
    Staged -->|"confirm — the staged spans"| Response
    Response -->|"judge against the question's own ground truth — pure, total"| Verdict
    Verdict -->|"fold per group; on correct also credit what the gesture unlocks"| Mastery
    Mastery -->|"project questions × mastery — pure"| Channels
    Channels -->|"paint every same-group element — view update"| Surface
    Verdict -->|"surface the explanation; the key is never echoed"| Surface
    Bundle --> Surface
    Picked -->|"mark the picked span; suppressed while armed"| Surface
    Staged -->|"outline the staged spans"| Surface
    Surface --> Intent
    Intent -->|"re-pick clears verdicts and staging; mastery persists"| Picked
    Intent -->|"switch tab: clears staging, keeps verdicts"| Active
```

---

## Step 0 — Session setup and baselines

- **0.1** Read your governance file per the repo-root `CLAUDE.md` router (model
  id contains `fable` or `opus-5` → `AGENTS.principal.md`). Then `DEV.md` §
  Phase 0, § Work routing and ceremony, § Directory Documentation Convention, §
  Documentation migration discipline, § Sourced claims, § Shared-worktree git
  mechanics.
- **0.2** Record the plan-approval SHA: `git rev-parse HEAD`. AR-5 later takes a
  **SHA list**, never a range — `main` has no upstream here.
- **0.3** Capture foreign-debt baselines and write them into this RESUMPTION
  POINT. **Re-measure; never quote.**
  - `npx tsc --noEmit 2>&1 | grep -c "study-lenses/lenses/"`
  - `./node_modules/.bin/vitest run --project unit` — read **all three** summary
    lines (`Test Files`, `Tests`, `Errors`); an unhandled error fails a file
    while every named test reports passed.
  - `git status --porcelain` — note peer-dirty files. **A file a peer has
    modified is not yours to commit.**
  - Node is v20.11.0, below `engines >=22.11.0` — vitest runs anyway; use
    `./node_modules/.bin/*`.
- **0.4** Read end to end, no splitting (invariant 9): the three frozen copies;
  `SPEC.md` and `LIBRARY-CONTRACTS.md`; `lenses/{types.ts,README.md,DOCS.md}`;
  `lenses/scanme/{README.md,DOCS.md,types.ts,core.ts,index.tsx}`;
  `lenses/spellme/{index.tsx,core.ts}`; all nine quarry test files; the quarry
  `index.tsx`, `core.ts`, `types.ts`, its six `lib/` files, `quiz.css`.
- **0.5** Read the two precedent commit bodies whole: `git show 56625924`
  (Stage-3 port Phase 0) and `git show de2c0fc8` (scanme lens Phase 0). This
  commit is a hybrid of both shapes.
- **0.6** ⛔ **cspell is retired.** Do not add a `cspell:` pragma to any new
  file; check `29dd64ef`'s body for the sweep's boundary before deciding for
  README/DOCS/types.

---

## Step 1 — 0.1: `lenses/quiz/README.md`, with the glossary inside

- **1.1** Run the **census pass** over both frozen copies (§ The doc transport,
  below) and seed `lenses/quiz/LOSS-LEDGER.md` with candidate rows plus a header
  stating that quarry citations use **headings and test titles, never line
  numbers** (the quarry reflowed once under a sanctioned prettier sweep).
- **1.2** Author the README against the family skeleton; `scanme/README.md` (731
  lines `[measured]`) is the closest model. Sections: title + one-paragraph
  what-it-is · § Why this lens exists · § What it reads · § The lens object · §
  Configuration · § UI structure (the `data-quiz-*` / `.cm-quiz-*` contract
  block) · § Interaction contract (including the reset matrix) · § Glossary —
  lens terms · § Edge cases · § Where this lens stops · § Future direction · §
  Navigation.
- **1.3** Author the `label`. It is **required** and has no quarry analogue
  `[read: lenses/types.ts:106-114]`. One test governs it: _would a learner who
  never read this package's glossary understand it?_ Peer values for
  calibration: `'rebuild the order'`, `'write it from memory'`,
  `'drive the scanner'`, `'step through the scan'`.
- **1.4** Record **R-4a as end-state fact**, present tense, not as a deferral:
  the editor carries no `javascript()`, no `oneDark`, no `syntaxHighlighting`;
  the lens's four decoration channels carry the only visual meaning. Also carry
  forward that the property is **doc-plus-sandbox, not test-pinned**, and why —
  jsdom never runs CodeMirror's highlight paint pass, so an
  absence-of-highlight-classes assertion is false confidence. A future
  colorize-all sweep therefore meets no red test here and must consult this
  record.
- **1.5** Promote the six `[S5]` clusters from `LIBRARY-CONTRACTS.md`:

  | `[S5]` cluster                                                                 | target                                            |
  | ------------------------------------------------------------------------------ | ------------------------------------------------- |
  | Mastery — two channels, monotonic, color-free                                  | README § Glossary + DOCS § Structural constraints |
  | Earned propagation — consumer fold                                             | README § Glossary + `types.ts` `MasteryFold` doc  |
  | Answer modes: build-state ledger, never-auto-arm, reset matrix, editor posture | README § Interaction contract + § UI structure    |
  | Co-anchoring isolation                                                         | DOCS § Structural constraints                     |
  | Panel admits by MODE, never a form allowlist                                   | DOCS § Structural constraints                     |
  | The JEJ admission gate                                                         | README § The lens object + DOCS § Decisions       |
  | Range grading pinned both directions; malformed-is-a-no-op                     | README § Glossary "Verdict"                       |

- **1.6** Glossary — resolve every synonym and homonym **here, not in code
  review**. At minimum: _gate_ (applicability vs. any learner-facing sense);
  _anchor_ (token resolution vs. item resolution — two distinct pure steps);
  _group key_ vs. _item id_; **_phase_, a live two-way collision** (`Lens.phase`
  is `'source'`; `data-quiz-phase` is `"anchor|answer"`); _mode_ (answer
  gesture) vs. _form_ (generator); _cell_ (`BlockCell` vs. the dropped
  `BlockModelCell` — a pointer to `lib/questioning/README.md`, since
  `BlockModelCell` does not exist greenfield); _verdict_ (the quiz's vs.
  orchestrate's `LevelVerdict`).
- **1.7** Record the gate carve-out in § The lens object. **Draft — do not land
  — the `lenses/README.md` amendment.**
- **1.8** Checkpoint:
  `npx markdownlint-cli2 --no-globs "src/lib/study-lenses/lenses/quiz/README.md"`
  → `Summary: 0 error(s)`; `npx prettier --check` on the same.

---

## Step 2 — 0.2: the twin ask

**This is an ask put to the human. It is not pre-answered here.**

- **2.1** Put the two questions:
  1. Are any twin docs required for `lenses/quiz`?
  2. If yes — which model(s)? `machine` · `user` · `data` (software work; more
     than one may be named, recorded as a `+` list in canonical order).
- **2.2** Supply the evidence bundle so the answer is informed:
  - `lib/questioning/quizzing/ux/user-journeys.md` exists but is
    **engine-depth** and does not discharge a lens twin — it says so itself (_"a
    design model, not a mechanism"_); its Q1–Q5 are about which items exist,
    where the lens's would be pick → tab → answer → verdict → mastery.
  - Both newest lenses carry a two-document user twin
    `[measured: spellme/ux/ and scanme/ux/ each hold user-journeys.md + wireframes.md]`.
  - Quiz's **pacing** risk is the reset matrix and the never-auto-arm rule; its
    **arrangement** risk is four simultaneous decoration channels on one token
    (anchor-hit background, progress underline density, wrong overline, pending
    box outline) — the quarry DOCS itself notes a token can be _"anchor +
    target + mastered + staged at once."_
  - `data` is a live candidate: the reset matrix is already a data-model
    document in miniature, and `data` has zero instances to date. Offering it is
    not proposing it.
- **2.3** On any value other than `none`: produce **every** document the value
  names, **before** step 3.
- **2.4** On silence: record `twin-doc: none`. No file. **The absence of a file
  is not a skipped step.**
- **2.5** The answer window **closes when `ar-1` spawns.** An answer arriving
  later re-opens 0.2: produce the twin and re-run AR-1 before 0.3 closes.
- **2.6** Re-ask if a session boundary falls between this step and the commit —
  the answer is re-asked, not remembered, and a plan file is not a record.

---

## Step 3 — 🚩 AR-1 fires

- **3.1** Spawn the registered `ar-1` agent **by name**. **Pass no `model`
  parameter** — the frontmatter pin governs the roster.
- **3.2 — Provide to agent** (paths and the baseline SHA, never pasted
  contents):
  - `src/lib/study-lenses/lenses/quiz/README.md` — the artifact under challenge
  - `src/lib/study-lenses/lenses/quiz/LOSS-LEDGER.md`
  - every twin the 0.2 answer names — **at `none` there is no twin and the
    README is its complete input set, not half of one**
  - `.planning-handoffs/socratize-quiz-reenrichment/lens-ddd/quiz/` (all three)
  - `.planning-handoffs/socratize-quiz-reenrichment/{SPEC,LIBRARY-CONTRACTS}.md`
  - `src/lib/study-lenses/lenses/{types.ts,README.md,DOCS.md}` and
    `src/lib/study-lenses/embody/types.ts`
  - `src/lib/study-lenses/lenses/{scanme,spellme}/`
  - `src/lib/study-lenses/lib/questioning/quizzing/{README.md,DOCS.md,types.ts}`
    and `src/lib/study-lenses/lib/classifying/`
  - gate material: `src/lib/study-lenses/lib/screening/{types.ts,README.md}`;
    `src/lib/study-lenses/orchestrate/lib/validating/assemble-parse-facts.ts` +
    `types.ts` + `tests/assemble-parse-facts.test.ts`;
    `src/lib/study-lenses/language-levels/{types.ts,jej/validate.ts,jej/index.ts}`;
    `eslint.config.mjs`
  - the quarry (READ-ONLY):
    `src/lib/study-lenses--deprecated-architecture/lenses/quiz/`
  - the baseline SHA from 0.2
- **3.3 — Named questions to put explicitly**, because a generic design
  challenge will miss them:
  - **the screening promotion** — is `ParseFacts` genuinely level-blind enough
    to live in the leaf that owns `Violation`, or does the leaf charter's "no
    levels" bar bite despite the `Violation` precedent?
  - **the gate carve-out** — is the recorded exception to _"no derived-model
    construction inside a gate"_ adequately grounded, and does
    `lenses/README.md` owe the drafted amendment?
  - **Q4's three Stage-5 ratification items**, routed here by name in SPEC: the
    type match; the **path-less-reference arm** (`ScopeReference.path` is
    optional, `UnresolvedReference.nodePath` required); the **gate budget** —
    including that `validate` will run twice per settle for a JEJ session (once
    here, once through `createMemoizedValidate`).
  - **empty source** — `''` parses to an empty `Program` with zero violations,
    so the gate answers `true` and `main` mounts with zero anchors. Served, or
    declined? Nothing pins it.
  - **`QuizItem.id`'s key space** — confirm it cannot collide with
    `Object.prototype` names before `VerdictsByItemId` is finalized.
  - **over-stripping** — read the loss ledger against both frozen copies and
    name anything load-bearing that died unenumerated.
- **3.4** Resolve. **PROCEED** → step 4. **CONSIDER** → document a response to
  each concern and **batch-fix all of them now**. **PAUSE** → present to the
  human with the reviewer's proposed resolution and wait. Every ruling the human
  makes is written into the governed document **in the same turn** and named in
  the commit body. ⚠ A reviewer's proposed _value_ — including a correction of
  one you had right — is a hypothesis: verify the anchor before applying it.

---

## Step 4 — 0.3a: `lenses/quiz/types.ts`

Transport the nine exports from `types.COPY.ts` (231 lines), applying four
deltas. Six exports — `GroupMastery`, `MasteryFold`, `ProgressBucket`,
`MasteryDecos`, `ActiveTab`, `PendingSelection` — transport with doc-comment
reword only.

- **4.1 Import re-point:** `'../../lib/quizzing/types.js'` →
  `'../../lib/questioning/quizzing/types.js'`.
- **4.2 The `Partial` retype.** `noUncheckedIndexedAccess` is not set, so bare
  `Record` compiles — and types every miss as a hit. The campaign already ruled
  against that at Stage 3 increment A (2026-08-25): _"`Partial` so a miss types
  as `undefined`, matching the runtime under this repo's flags."_ Apply it:

  ```ts
  type MasteryState = Readonly<Partial<Record<string, GroupMastery>>>;
  type VerdictsByItemId = Readonly<Partial<Record<string, Verdict>>>;
  ```

  Record it in `types.ts` and DOCS § Decisions as a **declared port delta**
  citing that ruling. **The null-prototype half does NOT carry over** — every
  `groupKey` is namespaced (`category:` / `binding:` / `usage:` / `chain:` …),
  so the `__proto__` hazard is unreachable; say so rather than leaving it
  implied. **Cost, stated honestly:** this forces narrowing conforms in Phase
  1's ported `core.ts` `masteryFold` and `lib/decorations.ts`, and in the staged
  `mastery.test.ts` / `decorations.test.ts`. That is real ledgered work — it is
  why the decision lands now.

- **4.3 `QuizLensConfig.categories?` is declared** (ruled), with a doc-comment
  carrying the reason it is declared rather than consumed: it narrows an
  already-open contract whose upstream target
  (`QuizFilter.categories?: Readonly<Partial<Record<Category, boolean>>>`)
  exists as a typed, oracle-pinned no-op, and `LIBRARY-CONTRACTS.md` routes it
  here by name.
- **4.4 Three greenfield-forced facts the COPY does not contain:** `Lens`
  requires `label`; `LensProperties.config` is **required**, not optional, so
  the quarry's _"an absent config prop is therefore harmless"_ reasoning dies;
  `Recommendation` is `{lens, config, relevance, label}` with **no
  `blockModelCell`** — the entire `BlockCell → BlockModelCell` mapping thread is
  dead, not deferred.
- **4.5** Strip every residue class from the doc-comments — `Snippet`,
  `status.parsed`, `raw.*`, `LensModule`, `LensProps`, `applicableTo`,
  `Slice A`, `inc N`. **Each stripped clause is a ledger row.**
- **4.6** Re-home the 0..1 accrual ruling as a `(human ruling 2026-06-28)`
  parenthetical on `GroupMastery`'s doc — the document is a ruling's home.
- **4.7** Checkpoint: `npx eslint src/lib/study-lenses/lenses/quiz/types.ts` →
  exit 0.

---

## Step 5 — 0.3b: the two throwing stubs

- **5.1** `lenses/quiz/core.ts` — JSDoc'd `applicability`, `config`,
  `recommend`, `masteryFold`, each throwing `'quiz <name>: not implemented'`; an
  **unfrozen** `const quizCore = { … }` default export carrying scanme's
  comment: _"Intentionally unfrozen — `./index.tsx` freezes the composed `Lens`
  object at construction time, the consumer-facing freeze boundary."_ Copy
  `scanme/core.ts`'s shape exactly. **`applicability`'s JSDoc is the contract
  document for the gate**: the carve-out, the level-consultation seam, the
  purity requirement, and why the arm is not defensively re-checked.
- **5.2** `lenses/quiz/index.tsx` — `QuizMain` throwing, plus

  ```ts
  const quizLens = freezeInPlace({
      name: 'quiz',
      label: /* authored at 1.3 */,
      main: QuizMain,
      applicability: quizCore.applicability,
      config: quizCore.config,
      recommend: quizCore.recommend,
      phase: 'source',
  } satisfies Lens);
  ```

  No `quiz.css` import yet — that file lands in Phase 1.

- **5.3** Checkpoint: `npx eslint` on both → exit 0 each.
  `local/newspaper-order` is `error` in this tree: imports → main → consts →
  helpers.

---

## Step 6 — 0.3c: the tests

**The calibration, and it is measured.** `DEV.md` 0.3 demands "the tests,
written for real and committed skipped"; SPEC § Execution mode forbids authoring
fresh ZOMBIES for already-tested code. The campaign resolved this once already:
Stage 3's Phase-0 commit `56625924` shipped its whole oracle as
`*.test.ts.oracle-staged` files, invisible to both vitest
(`include: 'src/{lib,plugins}/**/*.test.{ts,tsx}'`) and tsc, each carrying a
three-line provenance header naming the source path, the **blob SHA**, and the
rewire class. Follow it.

- **6.1 Stage the eight oracle files.** For each: extract from the HEAD blob,
  apply **only** the enumerated rewires, prepend the provenance header with the
  blob SHA from `git rev-parse HEAD:<quarry-path>`. Where the rewire class is
  `none`, prove identity with `diff` + `sha256`.

  | staged file                          | LOC | rewire class                                                                          |
  | ------------------------------------ | --- | ------------------------------------------------------------------------------------- |
  | `pending.test.ts.oracle-staged`      | 93  | **none** — the only quarry lens test not importing embody                             |
  | `anchors.test.ts.oracle-staged`      | 232 | import re-points                                                                      |
  | `grade-option.test.ts.oracle-staged` | 65  | import re-points                                                                      |
  | `grade-ranges.test.ts.oracle-staged` | 135 | import re-points                                                                      |
  | `decorations.test.ts.oracle-staged`  | 191 | re-points + `Partial<Record>` conform                                                 |
  | `mastery.test.ts.oracle-staged`      | 598 | embody rewire + `Partial<Record>` conform                                             |
  | `build-quiz.test.ts.oracle-staged`   | 141 | embody rewire + **surgical excision** (keeps admit-by-MODE; loses two gate-null pins) |
  | `component.test.tsx.oracle-staged`   | 915 | embody rewire + **surgical excision of 8 `it`s**                                      |

  `[measured: wc -l over the quarry tests/ → 2458 total across 9 files]`

- **6.2 The excisions are one coherent group, not eight deletions.** Four quarry
  things fall together: `applicableTo(embodiment)`; the load-bearing gate copy
  inside `lib/build-quiz.ts`; the `<div data-quiz-fallback role="alert">` arm;
  and their pins. The consequence that matters: **`buildQuiz` returns
  `QuizModel`, throwing — not `QuizModel | null`.** The precedent is same-region
  and exact — scanme's `readScan`: _"Applicability guarantees the member is
  present, but that narrowing does not cross a function boundary, so the check
  is re-made as a precondition and a failure throws. A branch that *handled*
  absence would be a dead branch no test can reach"_
  `[read: lenses/scanme/DOCS.md § Structural constraints]`.

  ⚠ **A ported oracle assertion that must change is the highest-risk artifact
  class in this port.** Record every excision **three** ways, and enumerate each
  by **test title, never line number**, in the ledger **before** deleting it:
  1. `lenses/quiz/LOSS-LEDGER.md` § The gate rewire — a table with each title,
     its disposition, and the governing citation (the sibling ledger at
     `lib/questioning/quizzing/LOSS-LEDGER.md`, 183 lines `[measured]`, is the
     exact form).
  2. The staged file's third header line:
     `// rewires: embody rewire + surgical excision (see ../LOSS-LEDGER.md § The gate rewire)`.
  3. `DOCS.md` § Decisions — present tense: the gate is the whole refusal
     channel, so `main` has no unserviceable state to render and no fallback
     notice exists to test.

- **6.3 Author `tests/core.test.ts`** — the gate cluster, replacing quarry
  `core.test.ts` wholesale (`applicableTo` is gone; `label` is new). ZOMBIES
  rows, **skipped**:

  | Z         | row                                                                                                                     |
  | --------- | ----------------------------------------------------------------------------------------------------------------------- |
  | Zero      | a program that does not parse → `false`                                                                                 |
  | Zero      | empty source `''` → **whatever AR-1 settled**                                                                           |
  | One       | one JEJ-clean statement → `true`                                                                                        |
  | Many      | several JEJ-clean statements → `true`                                                                                   |
  | Boundary  | parseable, contains `function` → `false` (grammar arm)                                                                  |
  | Boundary  | parseable, contains `var` → `false` (grammar arm)                                                                       |
  | Boundary  | parseable, references a global JEJ does not admit → `false` (vocabulary arm — Q4's path-less-reference item lands here) |
  | Interface | pure and synchronous; no logging on decline                                                                             |
  | Exception | never throws — a failed stage short-circuits before `validate`                                                          |

  Plus the **envelope pins, which ship LIVE, not skipped** — `name === 'quiz'`,
  `label` present and learner-readable, `phase === 'source'`, `Object.isFrozen`.
  The family's own precedent: _"the frozen lens object's name, phase and
  frozenness are 0.3 artifacts rather than Phase-1 behaviors, so marking them
  skipped would be dishonest."_

  ⚠ **A gate fixture needs a partial `Facts`, and the obvious `as` cast does not
  compile.** scanme hit this exactly and solved it by spreading a real
  embodiment and overriding one stage, adding no cast. Do the same.

- **6.4 Author `tests/mastery-durability.test.tsx`** —
  `@vitest-environment jsdom`, **skipped**. This is the one genuinely owed test:
  _"**Mastery durable across picks** has NO pin … **Stage 5 owes it a test**"_
  `[read: LIBRARY-CONTRACTS.md § Answer modes]`. It gets its own file rather
  than living inside the 915-line staged oracle, keeping the "staged file =
  quarry blob + enumerated rewires" invariant clean. Give it a module-scope
  hazard-context header stating why it exists — that header is sanctioned; a
  WHAT comment narrating the next line is not.
- **6.5** Test conventions bind: explicit vitest imports, inline data only, no
  shared fixtures, **one assertion per `it`**, no comments beyond DEV.md's three
  sanctioned exceptions. Mark anything an AR PAUSE or human ruling settled with
  `// PINNED(<reason>)` above it.
- **6.6** Checkpoint:
  `./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lenses/quiz`
  → read **all three** summary lines; expect the live envelope pins passing,
  everything else skipped, **zero failures and zero Errors**. `npx eslint` on
  both authored test files → exit 0.

---

## Step 7 — 0.3d: `lenses/quiz/DOCS.md`

- **7.1** Author against the family's fixed skeleton, which scanme (345 lines
  `[measured]`) and spellme both follow: **Modules table** → **Architectural
  sketch** (opening with the pinned _"Written Phase 0, before implementation.
  The Refactor step is held against this document"_ blockquote) →
  `### Execution phases` → `### Data flow` → `### Structural constraints` →
  `### Out of scope` → `## Decisions` → `## Navigation`. Add
  `### Phase state machine` — the quarry's `stateDiagram-v2` is excellent and
  transports with a vocabulary pass.
- **7.2** Format constraints bind: named execution phases with inputs and
  outputs in **domain terms**; **no function names, no variable names, no
  pseudocode** — _"if it looks like code, it has crossed the line into
  implementation."_
- **7.3** `## Data flow` = the Mermaid diagram above, adjusted to whatever AR-1
  settled. Record that it is a **data-state** diagram, not a component/prop-flow
  one, on the ground that the qualifying test is ownership of derivation — this
  lens owns the anchor stream, the item set, the mastery state, and the
  decoration channels.
- **7.4** § Structural constraints carries, at minimum: no `lib/` file imports
  React; `index.tsx` is the only file importing `@codemirror/*`; **memo outputs
  are read through refs in the mount effect, never as effect deps** (_"getting
  it wrong is the classic CM-lens scar"_); per-mode dispatch is an **if-chain,
  never an object map or `switch`** (a `Record<mode, fn>` cannot narrow); all
  ranges are zero-indexed half-open `[start, end)`; pending selection is a
  **fourth, orthogonal decoration axis** rendered as a box `outline`, never
  `text-decoration`; the anchor-hit background is suppressed in answer phase.
- **7.5** § Decisions carries, at minimum: the gate carve-out with its dated
  ruling; the fallback-arm removal and `buildQuiz`'s `null → throw` change with
  the totality citation; the `Partial<Record>` retype with its 2026-08-25
  citation; classified-from-facts (SPEC (a)) replacing the re-parse essay;
  un-colorized as end-state fact (R-4a); admit-by-mode-never-by-form; the
  per-arm response-construction rule; bucketed density; the `BlockModelCell`
  pointer.
- **7.6** § Out of scope in **three labelled groups** (scanme's improvement over
  a plain list): _this module's own boundaries_ · _other modules' boundaries
  this lens must not cross_ · _what callers are responsible for_ (registration
  and its duplicate-name throw; mount stability).
- **7.7** Checkpoint: markdownlint + prettier on `DOCS.md` and `LOSS-LEDGER.md`.

---

## The doc transport, and its loss ledger

The largest single work item in Phase 0. **Budget it as authoring, not as a
copy-conform pass** — README ≈ 450–550 lines, DOCS ≈ 350–450, LOSS-LEDGER ≈
120–180. Two governing pressures pull opposite ways and both bind:

> _"Docs are re-authored, not byte-copied — quarry docs carry `Snippet.raw.*` /
> `status.parsed` residue the end-state-docs invariant forbids. Budget real doc
> work per port; **guard against over-stripping load-bearing rationale**."_
> `[read: SPEC.md § Stage-1 learnings]`
>
> _"Silent loss is a defect of the same severity as a failing test … **'Cleaner'
> is not a justification; the depth is the asset.**"_
> `[read: DEV.md § Documentation migration discipline]`

**Three passes.** DEV.md forbids discharging this mechanically — _"an empty
mechanical listing never discharges the ledger."_

1. **Census** (mechanical, candidate-generating only) — enumerate from both
   frozen copies: every `##`/`###` heading, every `**bolded term**`, every
   backticked `data-quiz-*` / `.cm-quiz-*` / type name, every Mermaid node and
   edge label. Seed as rows in `LOSS-LEDGER.md`.
2. **Disposition** — each row gets exactly one of **TRANSPORT VERBATIM** /
   **RE-AUTHOR** (with the reason the wording changed) / **DIE** (with the
   reason nothing survives) / **RE-HOME** (with the destination path). Every
   non-TRANSPORT row carries a justification sentence.
3. **Prose sweep** — read both frozen copies end to end against the drafted
   result, hunting the four classes the census cannot see: plain constraint
   sentences, table cells, code-fence bodies, and semantic weakening (`must` →
   `should`). **This is the pass that actually catches loss.**

**Essay dispositions** (the frozen DOCS carries ten essay-class sections; an
earlier count of six is wrong — reconcile before building the ledger):

| essay                                           | disposition                                                                                                                                                                                                                                                                         |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Why this module exists                          | **RE-AUTHOR** — pedagogy transports; "Slice A ships…" dies; the `ask` lens becomes `socratize` (unbuilt — link the engine, not the lens)                                                                                                                                            |
| Why re-parse internally                         | **DIE, replaced.** SPEC (a) overturns it; `ClassifyInput`'s own doc removes its premise. Replaced by a shorter, inverted _Why the classified stream comes from the facts_                                                                                                           |
| Why read-only un-colorized CM + click-to-anchor | **SPLIT** — the un-colorized half transports verbatim and is promoted to end-state fact under R-4a; "inc 2 is the risk-retirement checkpoint" dies; the span-render fallback survives twice, as § Future direction and as the _reason_ `anchors.ts` is CM-independent               |
| Why the staged `item.mode` filter               | **RE-AUTHOR** — the two decisions transport (mode-not-form; boolean-not-type-predicate); the per-increment widening narration dies to git history                                                                                                                                   |
| Why dispatch on active-tab mode                 | **TRANSPORT VERBATIM** minus its opener — the derivation argument, the heterogeneous-bundle argument and the mcq-default safety property are all contract-independent                                                                                                               |
| Why unify the code-surface substrate            | **TRANSPORT VERBATIM** minus one clause — the safety argument (a stray click must not become a `wrong` mark) is the irreplaceable part                                                                                                                                              |
| The per-arm construction note                   | **TRANSPORT VERBATIM, WHOLE.** The single most irreplaceable essay in the pair: zero contract residue, and it is the only thing standing between the lens and a `malformed` verdict in normal play. Over-stripping this is the exact failure the maintainer's ruling guards against |
| Why define mastery types in Phase 0             | **DIE, one clause RE-HOMED** — the 0..1 accrual ruling becomes a parenthetical on `GroupMastery`                                                                                                                                                                                    |
| Why bucketed progress density                   | **TRANSPORT VERBATIM** — lossless-encoding and color-vision-safety both stand                                                                                                                                                                                                       |
| Why the homonym maps only at `recommend()`      | **DIE, RE-HOMED** — `BlockModelCell` does not exist greenfield; Stage 3 already resolved this identically. Replaced by a one-line pointer                                                                                                                                           |

**Residue classes, each a ledger row:** `Snippet`/`status.parsed`/`raw.*`/
`source.code` → `Facts`; `LensModule`/`Component`/`LensProps`/`applicableTo` →
`Lens`/`main`/`LensProperties`/`applicability`; `lib/quizzing` →
`lib/questioning/quizzing`; `lib/admitting`/`isJejCompliant` → the JEJ level's
`validate`; `../blanks/` → a live sibling;
`../README.md § Three-tier classification` → **has no greenfield counterpart**,
so every "Tier 2" reference re-anchors or dies; "Slice A"/"inc N"/"the campaign
plan" → all die.

---

## Step 8 — 🚩 AR-2 fires

- **8.1** Spawn `ar-2` **by name**. No `model` parameter.
- **8.2 — Provide to agent:**
  `lenses/quiz/{DOCS.md,README.md,types.ts,LOSS-LEDGER.md}`; the eight staged
  oracle files and the two authored ones; and what the sketch is held against —
  `lenses/{types.ts,DOCS.md,README.md}`,
  `lib/questioning/quizzing/{types.ts,generate-quiz.ts,grade.ts}`,
  `lib/classifying/types.ts`, `embody/types.ts`, `lib/screening/types.ts`, and
  `lenses/scanme/DOCS.md` as the region's newest sketch.
- **8.3 — Named questions:** does the sketch's phase set map cleanly onto the
  wave decomposition below, or does a phase boundary fall inside a proposed
  unit? Is `buildQuiz`'s throw-not-null contract consistent across README, DOCS
  and the staged oracle's _surviving_ assertions? Does the data-flow diagram
  show any shape passed through a phase that does not use it? Does the Mermaid
  use the 0.1 glossary consistently, or has new terminology crept in?
- **8.4** Resolve. **Budget for rounds** — scanme's AR-2 took three (PAUSE /
  PAUSE / PROCEED) and each round moved the contract.
- **8.5** ⚠ **The failure mode this gate has already produced twice in this
  region:** a correction applied in one artifact and left standing in a
  neighbour. scanme shipped the same wrong formula in `README.md` after fixing
  it in `types.ts`, `DOCS.md` and `core.ts` — _"Third instance of one class."_
  After **every** AR-2 fix, run a **flattened stale-text census across all
  module files** (strip leading comment markers, `tr '\n' ' ' | tr -s ' '`, then
  grep each retired phrasing) **with positive controls** confirming the
  replacement landed rather than the text merely vanishing. A single-line grep
  scoped to the file you just edited can only confirm. Note `grep` here is
  **ugrep** and hides locale defects.

---

## Step 9 — Review and resolve

- **9.1** The closing gate test, run for real: **can you read `types.ts`,
  `README.md` and `DOCS.md` together and fully predict what the implementation
  will do and what shape it will take?** If three artifacts predict two
  different `buildQuiz` contracts, or two different reset matrices, resolve now.
- **9.2** Confirm the ledger discharges: every heading, bold term, backticked
  token and diagram label from both frozen copies is TRANSPORTED, RE-AUTHORED,
  RE-HOMED, or DIED-with-reason. Then run the **prose sweep** one final time.
- **9.3** Full quality gate:
  - `npx eslint <file>` on every `.ts`/`.tsx` → exit 0 each
  - `npx markdownlint-cli2 --no-globs "<file>"` on every `.md` →
    `Summary: 0 error(s)`
  - `npx prettier --check` over the module
  - `npx tsc --noEmit 2>&1 | grep "study-lenses/lenses/quiz"` → 0, against the
    0.3 baseline
  - `./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lenses/quiz`
    → all three summary lines
  - whole-repo `./node_modules/.bin/vitest run --project unit` → **zero NEW
    failures outside the baseline paths.** Whole-repo green is not the gate in
    this shared tree.
- **9.4** 🔍 **Sandbox checkpoint: NONE, declared explicitly** — _"no sandbox
  checkpoint: Phase 0 writes no implementation; nothing computes and nothing
  renders."_ The first 🔍 checkpoints are Phase-1 wave 3.

---

## Step 10 — Commit

- **10.1** Shared-worktree form — stage and commit in **one shell invocation**
  with a pathspec:
  `git add <explicit paths> && git diff --staged --name-only && git commit -m "…" -- <your paths>`.
  Read the staged list back to catch your own over-staging. On `index.lock`,
  wait briefly and retry — a peer staging into the same index is normal and not
  yours to fix. **Never unstage a peer's file, and never commit a file a peer
  has modified.**
- **10.2** If peer files are staged, `git commit --no-verify` is the right call
  (lint-staged runs over the whole staged set, not your pathspec); the per-file
  checkpoints at 9.3 are what it costs you. Expect transient stash entries from
  the hook's cycle; never clean them up.
- **10.3** Subject:
  `docs: establish the quiz lens domain model and architectural sketch`
- **10.4** Settings line, in the **commit body** — a plan file is not a record:

  ```text
  work: software · twin-doc: <the 0.2 answer, or none> · ceremony: full (AR-3/AR-4 fire per increment in Phase 1) · prospective
  ```

  I state `work: software` (derived from the path) and `prospective`. I
  **never** state `ceremony` — the value transcribes the human's declared level.
  `twin-doc` was asked at 0.2 and is recorded here, including `none` on silence.
  The AR-3/AR-4 note is not decoration: at `ceremony: full` a reader would
  otherwise read "five gates fired," and they did not and could not. Because the
  changeset ships source (the two stubs), the docs-only `n/a` precedent does
  **not** apply.

- **10.5** Body contents, every repo-state claim carrying
  `[measured:]`/`[read:]`/`[relayed:]`:
  - the artifact order honored, named
  - the twin ask: that it was put, and what came back
  - **every human ruling made this session, quoted, with the document each was
    homed in**
  - AR-1 and AR-2 verdicts round by round, with each blocker and its resolution
  - the **quarry blob SHAs** for all eight staged files and the three
    frozen-copy sources
  - a pointer to `lenses/quiz/LOSS-LEDGER.md`, not a restatement of rows
  - the screening-promotion decision and what it obligates in wave 0
  - the excised oracle assertions **by title**, with the totality citation
  - the drafted-but-unlanded `lenses/README.md` amendment, named as awaiting the
    human
  - all measured gate outputs from 9.3, and the 0.3 baselines **re-measured at
    commit time**
  - `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>` — match the ACTUAL
    session model; never copy a trailer from a prior session
- **10.6** Announce the full SHA and message in chat.

---

## Step 11 — 🚦 HUMAN GATE

**Phase 1 does not start until the human approves.**

- **11.1** Present the artifacts with the closing gate test's answer stated
  plainly.
- **11.2** Two decisions still needing ratification (the rest were ruled during
  planning): the **`lenses/README.md` amendment** — land it, or leave the
  carve-out recorded in the lens's own DOCS only; and **empty source** — served
  or declined, as AR-1 argued it.
- **11.3** Present the Phase-1 shape below, so gate approval approves a known
  decomposition.
- **11.4** ⚠ **Invariant 12, named now rather than discovered later.** Phase 1
  launches as a fresh session, so a **context-free agent must validate the
  handoff** before it starts: a fresh subagent with no session context, given
  the RESUMPTION POINT and the launch prompt, reporting whether it could orient
  and execute wave 0 and exactly where it would stumble. Apply its must-fix
  findings before the handoff is final. **scanme's AR-5 raised precisely this
  gap and it went unwritten. Do not repeat it.**
- **11.5** Flag, since both are outside this changeset:
  `src/pages/quiz-preview.tsx` still imports the quarry lens and legacy
  `src/lib/embody`, and its prose is stale ("Slice A inc 1 … arrive in later
  increments"); and `scanme-frames.tmp.cjs` is untracked litter at the repo root
  that the destructive-command hook blocks the agent from removing.

---

## Phase 1 shape — named, not executed

**Wave 0 — the gate seam (serialized; nothing else may start).**

- `U0a` — the screening promotion: `ParseFacts` + `UnresolvedReference` into
  `lib/screening/types.ts`, `assemble-parse-facts.ts` moved with its 220-line
  test, `language-levels/types.ts` re-exporting, `orchestrate/lib/validating/`
  re-importing. Verify `orchestrate/derive-study.ts` is the only runtime call
  site before moving.
- `U0b` — `core.ts` `applicability` + un-skip the gate cluster one row at a
  time, AR-3 per un-skip.

**Wave 1 — the pure leaves (parallel; type-edge guard clear).** Each imports
only `./types.js` and `lib/questioning/quizzing`; no cross-edges, no shared
file, no registration order.

- `U1` `lib/pending.ts` · `U2` `lib/anchors.ts` · `U3` `lib/grade-option.ts` ·
  `U4` `lib/grade-ranges.ts` · `U5` `lib/decorations.ts`

**Wave 2 — the derivation layer (serialized on `core.ts`).**

- `U6` `core.ts` `masteryFold` + earned propagation
- `U7` `lib/build-quiz.ts` — SPEC (a) applied: `classified` from `facts`, no
  re-parse, no gate, `QuizModel` throwing rather than nullable

**Wave 3 — the wrapper (🔍-bearing; NEVER fans out — runs in the orchestrator,
where checkpoint continuity lives).**

- `U8a` `index.tsx` mount + read-only un-colorized editor + pick + panel + mcq
  grade, `quiz.css`. 🔍: _black-on-white source at a running dev server; click
  an identifier → that token highlights and a panel opens; answer the mcq → a
  verdict appears._
- `U8b` tabs + answer phase + pending + confirm + mastery decorations + earned
  propagation. 🔍: _select a `click-token` tab → the editor arms with no editor
  click; a stray whitespace click does nothing; Confirm grades; a correct
  sameness gesture paints every same-group token._
- `U8c` un-skip `tests/mastery-durability.test.tsx`.

**Wave 4 — Phase 2.**

- `U9` repoint `src/pages/quiz-preview.tsx` at the greenfield lens + greenfield
  embody; refresh its prose. ⚠ **No greenfield precedent exists** — no page
  under `src/pages/` imports `study-lenses/lenses/` or `study-lenses/embody/`
  today. Expect real friction; do not size it as a rename.
- `U10` registration in `orchestrate/lib/composing/built-in-lenses.ts`
  (currently `[parsonsLens, writemeLens]` `[read]`) — **a Phase-2 obligation,
  human-gated**, per scanme's README: _"a lens with no working `main` cannot be
  put on a roster a learner meets … injected **and** registered puts one name on
  the roster twice and `joinLensRoster` throws."_ The new `label` must survive
  `has-machine-vocabulary` in `tests/built-in-lenses.test.ts`.
- `AR-5` over the campaign's **SHA list** (never a range), then the push prompt.

**Retirement duties owed at campaign close (not this phase):** promote the
`[S5]` clusters (done at 1.5) then **delete `LIBRARY-CONTRACTS.md`**; retire the
`lens-ddd/quiz/` frozen copies; retire SPEC.md's quiz sections.

---

## Certainty

| claim                                                                                          | %                           |
| ---------------------------------------------------------------------------------------------- | --------------------------- |
| `lenses/` → `orchestrate/lib/` is mechanically banned                                          | 100 (verified this session) |
| `lib/screening/` is reachable from both `lenses/` and `language-levels/`                       | 95                          |
| the eight `component.test.tsx` fallback pins cannot survive totality                           | 96                          |
| `.oracle-staged` is the right 0.3 test artifact for this port                                  | 90                          |
| `buildQuiz` becomes throwing-not-nullable                                                      | 88                          |
| `MasteryState` should be retyped `Partial` per the 2026-08-25 ruling                           | 85                          |
| the null-prototype half does NOT carry over                                                    | 88                          |
| the doc work is 4–6 hours of authoring, not a copy-conform pass                                | 85                          |
| Phase 0 lands in one working session **if** the twin answer is `none` and AR-2 takes ≤2 rounds | 55                          |
