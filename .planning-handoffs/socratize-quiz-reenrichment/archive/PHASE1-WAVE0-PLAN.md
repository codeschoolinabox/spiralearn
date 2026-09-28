# quiz lens — Phase 1, wave 0

> Scope: **wave 0 only** (`U0a`, `U0b`). Waves 1–5 are named in
> `~/.claude/plans/quiz-lens-phase1-launch.md` and are deliberately not planned
> here.

## RESUMPTION POINT

**State: `U0a` is at its AR-1 gate. Nothing is committed.**

Done: governance read · baselines measured · the `U0a` charter conflict verified
first-hand · two human rulings taken (R-P1-1, R-P1-2) · Plan-agent design pass
run and its corrections verified against the tree · plan approved · pre-flight
run · **0.1 written** · **0.2 asked and recorded** · amendment drafted · AR-1
dispatched.

**The one repository file written so far:**
`src/lib/study-lenses/lib/distilling/README.md` (new, uncommitted). Nothing else
in the tree is touched; `types.ts`, `DOCS.md`, the move itself and every
amendment edit are all still pending.

**The amendment draft lives outside the repo**, at
`<scratchpad>/AMENDMENT-DRAFT.md` — twelve sites across seven files, plus seven
sites deliberately **not** amended and one verb question decided. It must be
presented to the human before `U0a` commits.

### Pre-flight, run after plan approval — **this is the binding baseline**

`[measured: ./node_modules/.bin/vitest run --project unit at HEAD 81d0bb23]`

```text
Test Files  9 failed | 481 passed | 12 skipped (502)
```

⚠ **Nine, not the eight measured earlier in the same session.** The ninth is
`src/lib/study-lenses/evaluators/lib/step-instrumentation/tests/transform.test.ts`
— a peer's dirty working-tree file, foreign, and now part of the baseline. The
other eight are unchanged. This is the "baseline moves" hazard arriving on
schedule; **re-measure again before `U0b`**.

**Peer-collision gate: PASS.** All eight `orchestrate/` paths `U0a` touches were
clean `[measured: git status --porcelain per path]`. A peer is live in
`lenses/socratize/` (core.ts, index.tsx, types.ts, DOCS.md, tests/ all
untracked) and has `lenses/README.md` + `evaluators/lib/step-instrumentation/`
dirty — none of them mine, and `lenses/README.md` must be read as the **working
copy**.

### Human rulings taken since the plan was approved

- **R-P1-3 — `twin-doc: none`** for `lib/distilling/` (asked at 0.2, answered).
  No twin file is owed; the recorded answer discharges the step, and AR-1's
  complete input set is the README alone.
- **R-P1-4 — the type seam is a RE-EXPORT, not a mirror.** The leaf declares
  `UnresolvedReference` and `ParseFacts`; `language-levels/types.ts` **deletes
  its own declarations** and re-exports them from the leaf. R-P1-2 governed the
  edge _direction_, not the _names_ — and the re-export runs region → leaf,
  which the charter permits, so the leaf still ends with zero language-levels
  edge. This is byte-for-byte the mechanism that file already applies to the
  screening leaf's `Violation`/`SourceRange`, and the one its own header names:
  _"ownership of the shared parse vocabulary can move to the shared parse leaf
  without touching any level"_ [read: `language-levels/types.ts:12–15`]. ⚠
  **Consequence, measured:** each of `Comment`, `Identifier`, `Program`, `Token`
  occurs exactly twice in that file — the import and a moved declaration — so
  **the region loses its acorn import entirely** and consumes only
  leaf-published contracts. The header's edge inventory is rewritten to say so.
- **R-P1-5 — the suite SPLITS 13 / 5.** The reduction's contract tests move with
  the function; the five level-crossing seam tests **stay** in
  `orchestrate/lib/validating/tests/` as `parse-facts-seam.test.ts`, where a
  region may hold both halves of a seam. ⚠ **This corrects the approved plan**,
  whose "move the suite whole" reached its conclusion by measuring _embody_
  imports (31 leaf test files) and carrying that permission across to _levels_ —
  a separately worded, un-widened bar. **Zero `lib/` files import a language
  level today**
  `[measured: grep -rn over lib/ — the only two hits are prose comments]`, and
  this keeps it that way. No charter exception is owed.

### AR-1 — round 1 verdict **PAUSE**, fixes applied, round 2 in flight

Three blockers, six IMPORTANT, four MINOR. **All three blockers verified in
place before acting**, and all three confirmed:

1. The README's glossary defined the stage envelope as
   `{ok:true,value} | {ok:false,cause}` — an exclusive-or embody's type does not
   have. `StageFailure` carries an optional `value`, the stage's **account**,
   and `AstFailure` adds `invented` [read: `embody/types.ts:80–119`; two human
   rulings]. The README now states the three-arm reality and carries a new edge
   case: **a recovered tree is not a parse and is never distilled.**
2. § Consumers named `orchestrate/lib/validating` — which has **never** called
   this function. That is the amendment's own ruling reversed inside the
   artifact the ruling was made for, one hour after making it. This campaign's
   recorded failure mode, arriving on schedule.
3. The mirror-vs-re-export question → R-P1-4 above.

Batch-fixed in the same round: `Distillation` dropped (no `X | null` alias
exists anywhere on the tier; it hid the one decision the leaf hands back),
`EscapedReference` → `UnresolvedReference`, `## Conventions` +
`## Where this leaf stops` + `## Navigation` added, the snippet-type omission
stated, the over-strong structural-typing claim deleted rather than softened,
`artefact` → `artifact`, and four glossary gaps closed — chiefly **"the
undetermined signal"**, the package's own name for this `null`, which three
transported `it` titles use and the README had not contained.

⚠ **The `distilling/` name survives, but on AR-1's reason, not mine.** My
`assembling/` counter-argument was wrong: `Assemble + freeze` is a standing
phase name in **three** sibling sketches on this very tier
`[measured: classifying/DOCS.md:101, scoping/DOCS.md:44, questioning/quizzing/DOCS.md:65]`,
so `assembling/` trades a cross-region collision for a worse in-tier one.
`distil` has **zero** prior use in the package `[measured]`. The recorded
rejection reason is replaced so it cannot be reopened.

**One place I overrode the reviewer**, flagged to it for round 2: I declined
`Pick<Facts, …>` in favour of plain `Facts`, because a `Pick` is still embody's
staging record — it narrows the charter argument rather than escaping it — and
adds a third name for the same thing.

## Context

The `quiz` study lens is Stage 5 of the socratize-quiz-reenrichment campaign and
the last unbuilt stage in it. **Phase 0 is committed at `3dea9800`** and
approved at the human gate: README + glossary, the `ux/` twin, `types.ts`, the
`DOCS.md` sketch, `LOSS-LEDGER.md`, two throwing stubs (`core.ts`, `index.tsx`),
eight transported oracle files staged invisible behind an `.oracle-staged`
suffix, and two authored test files. AR-1 ran four rounds, AR-2 three. **Those
contracts are closed** — a contract believed wrong is a finding for the human,
not an edit.

Phase 1 greens the transported oracle. Wave 0 is its gate seam: the projection
`applicability` needs must first become reachable from `lenses/`, and then the
gate itself must stop throwing. Both units are serialized — `U0a` before `U0b`
is a genuine **type edge**, since quiz's gate imports the leaf's export and its
bundle type — and nothing else in Phase 1 may start until they land.

## Human rulings recorded this session

- **R-P1-1 — Phase 1 ceremony is `medium`.** Per `DEV.md § ceremony`, `medium`
  fires **AR-1 and AR-5 only**; AR-2, AR-3 and AR-4 do not bind this phase. The
  launch brief's "AR-3 per un-skip" line for `U0b` therefore **does not apply**.
  No level removes AR-5, and its trigger includes _the last commit before a
  handoff, whichever comes first_.
- **R-P1-2 — the `U0a` seam home.** The new leaf's **subject is the
  envelope-free projection of embody's parse and scope-analysis stages** —
  level-blind — and it **declares its own reference-entry and bundle types**
  rather than importing them from `language-levels/types.ts`. Structural typing
  carries the seam. This honours the standing Phase-0 ruling that only the
  **function** moves and the types stay, and needs no widening of
  `study-lenses/lib/README.md`'s charter.

### The conflict R-P1-2 settles, verified rather than relayed

`lib/README.md` opens _"Nothing here knows the package's domain — no lifecycle
phases, **no levels**, no lenses"_, and its one recorded widening is scoped to
embody's structural fact-types [read: `lib/README.md` lines 5–17].
`assemble-parse-facts.ts:10` type-imports `UnresolvedReference` from
`language-levels/types.ts`. A leaf that left the types put would import the
language-levels region, which that charter does not permit. R-P1-2 dissolves it
by changing the leaf's **subject**, not the charter.

eslint permits either way — zone 2c bars only `<subsystem>/lib/**`, and
`STUDY_LENSES_SUBSYSTEMS` does not contain `lib` [read: `eslint.config.mjs`
lines 15–22, 442–474]. **The bar is charter prose, not tooling.**

⚠ The tier-charter question does **not** need re-opening for `Facts` either:
`lib/questioning/types.ts:13` already type-imports `Embodiment, Facts` from
embody `[measured: read in place]`. Precedent exists — **say so in the commit
body** or the next reader re-litigates it.

## Measured state — and why none of it is the launch baseline

| fact                         | value                                                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| HEAD at plan time            | `81d0bb2348c22de1804d290c13c6e762f6fc5e00` `[measured: git rev-parse HEAD]`                                       |
| movement during this session | **3 peer commits** — `0dfb25df`, `d36788e2`, `81d0bb23` `[measured: git log --oneline 29bd6b8c..HEAD]`            |
| `3dea9800` ancestor of HEAD  | **yes** `[measured: git merge-base --is-ancestor]`                                                                |
| tsc                          | 9 repo-wide, all under `src/lib/embody/.../aithor/`; **0** under `lenses/quiz`                                    |
| `lenses/quiz/core.test.ts`   | 22 tests — 5 passing, **17 skipped** (12 gate + 5 config) `[measured: vitest run --project unit .../lenses/quiz]` |
| node                         | v20.11.0, **below** `engines >=22.11.0`                                                                           |

**vitest baseline measured earlier this session**
`[measured: ./node_modules/.bin/vitest run --project unit, twice]`:

```text
Test Files  8 failed | 480 passed | 12 skipped (500)
```

The eight: `scripts/lib/check-tables/tests/find-table-defects.test.ts` ·
`src/lib/embody/lib/evaluating/shared/guard-loops/sandbox.test.ts` · five under
`src/lib/study-lenses--deprecated-architecture/` ·
`src/plugins/study-lenses/tests/remark-study-lenses.test.ts`.

⚠⚠ **That baseline is already stale and is NOT the gate.** HEAD moved three
commits while this plan was being written. **Step 0 of execution re-runs it**,
and the re-run — not this table — is the reference. Two runs of the identical
command also gave the same 8 files but different passed/skipped splits, so the
**file list** is the stable quantity, never the test counts.

⚠ **The launch brief's peer-red warning is false.** It said
`orchestrate/rail/tests/derive-caption.test.ts` and
`orchestrate/tests/index.test.tsx` were live-red. Neither fails, and
`orchestrate/lib/validating/` measures fully green (3 files, 49 passed / 20
skipped). **A red `orchestrate/` test after `U0a` is most likely mine, not a
peer's** — the opposite of what the brief teaches.

### Three tool corrections, measured

- **Prettier:** `--check` over a **bare directory** is clean (it globs known
  extensions and skips the eight `.oracle-staged` files);
  `--check ".../tests/*"` fails with _No parser could be inferred_ on all eight.
  The brief states this too broadly.
- **Never run `eslint` over the quiz directory** — it lints fenced blocks inside
  `README.md` and emits a spurious `parserOptions.project … README.md/1_0.ts`
  error. Pass explicit `.ts`/`.tsx` paths.
- **Read `$?` before any pipe.** `eslint … | tail` reported `exit=0` over a real
  error in this session.

⚠ `AGENTS.principal.md` § Linting's per-file table prescribes
`npx eslint <file>`, which is unrunnable under the node constraint. Use
`./node_modules/.bin/eslint` and **name the substitution in the commit body**.

---

## `U0a` — the projection leaf

Move **only** the function out of `orchestrate/lib/validating/` into a new leaf
under `src/lib/study-lenses/lib/`, so `lenses/quiz/core.ts` can reach it. eslint
zone 2c bars `lenses/**` from `<subsystem>/lib/**` and `orchestrate` is a
subsystem; `study-lenses/lib/` is not, so a leaf there is reachable.

### The name: `lib/distilling/`

`projecting/` is rejected on measurement: _project_ is the tier's **universal**
verb — `lib/scoping/README.md` ("Scoping projects; it never judges"), the moved
function's own step comments ("Project the stage values"),
`language-levels/types.ts:88` ("this region's own reprojection"). A leaf named
for what all of them do discriminates nothing.

`assembling/` is rejected too: "assembly" is **orchestrate's pipeline step
name** (`validating/DOCS.md:14` "1. Assemble (per settle, pure)"), so naming a
lifecycle-blind leaf after a region's lifecycle step is the coupling the tier
bars — and it would leave every amended sentence ambiguous between the function
and the step.

**`distilling/`** carries the two properties that separate this leaf from its
neighbours: **many-to-one reduction** (four separately-failable stage envelopes
collapse into one flat bundle) and **all-or-nothing** (it yields the essence or
nothing — exactly the `| null` undetermined signal). Fallback if rejected:
`parse-bundle/`, noun-named like `loop-guard/`.

⚠ **The directory name does not have to match the export** — `lib/scoping/`
holds `derive-scope-usage.ts`, `lib/screening/` holds `collect-violations.ts`
`[measured]`. So **keep `assembleParseFacts` and `assemble-parse-facts.ts`**;
renaming across 27 sites would be authorship, not transport.

### What `U0a` creates

| path                                                | what                                                |
| --------------------------------------------------- | --------------------------------------------------- |
| `lib/distilling/README.md`                          | 0.1 — the contract, **with its glossary inside it** |
| `lib/distilling/types.ts`                           | 0.3 — **two** declarations plus the nullable union  |
| `lib/distilling/assemble-parse-facts.ts`            | the function, transported                           |
| `lib/distilling/DOCS.md`                            | 0.3 — the sketch, **with a Mermaid `## Data flow`** |
| `lib/distilling/tests/assemble-parse-facts.test.ts` | the existing suite, moved with its subject          |

**The types the leaf owes, and the trap.** `assemble-parse-facts.ts:12` imports
`AssembledParseFacts` from `./types.js` — _validating's_ types file, which stays
put under R-P1-2. ⚠ **That import line is textually unchanged by the move**: it
looks correct and would resolve to a file that does not exist yet. The leaf's
`types.ts` must declare the reference entry, the bundle, and the nullable union.

**Post-condition, to verify rather than hope:**
`language-levels/types.ts:76–102` types both mirrors in pure acorn —
`node: Identifier`, **`nodePath: string`** (not embody's branded `NodePath`)
`[measured: read in place]`. So the leaf's mirrors import **`acorn` only**, and
**the leaf ends with zero `language-levels` edge, type or runtime.** Assert that
with a grep before committing.

### Relative-depth changes — fix in the same edit, not at tsc time

| file                                 | before                                     | after                                                |
| ------------------------------------ | ------------------------------------------ | ---------------------------------------------------- |
| source                               | `../../../embody/types.js`                 | `../../embody/types.js`                              |
| source                               | `../../../language-levels/types.js`        | **deleted**                                          |
| source                               | `./types.js` (validating's)                | `./types.js` — _same text, different file_           |
| test                                 | `../../../../embody/{index,types}.js`      | `../../../embody/{index,types}.js`                   |
| test                                 | `../../../../language-levels/jej/index.js` | `../../../language-levels/jej/index.js`              |
| `orchestrate/derive-study.ts:16`     | `./lib/validating/assemble-parse-facts.js` | `../lib/distilling/assemble-parse-facts.js`          |
| `create-memoized-validate.test.ts:6` | `../assemble-parse-facts.js`               | `../../../../lib/distilling/assemble-parse-facts.js` |

⚠ `local/newspaper-order` and `import/order` are `error` under Zone 2d for all
of `src/lib/study-lenses/**/*.ts`. The import blocks change shape in four files.
**A per-file eslint run after the move and before the commit is not optional.**

### The moved test keeps its cross-region imports — transported unchanged

The test runtime-imports `embody/index.js` and `language-levels/jej/index.js`.

⚠ **I claimed no `lib/` leaf test does this. That claim was false, and it was
false because I truncated a verification grep with `head -20`.**
``[measured, untruncated: grep -rln over lib/**/*.test.ts → **31 files** runtime-import embody, including the closest structural analogue `lib/scoping/tests/derive-scope-usage.test.ts` and `lib/screening/tests/parse-settings.test.ts`]``.
The charter's "never runtime-imports a package region" is a cycle argument about
a leaf's **source**, not its suite.

Re-authoring the test against raw acorn is barred twice: _migration is
transport, not authorship_, and it is infeasible — the suite's hand-built
`Facts` take ~45 lines to fake an **empty** program, and faking
`const x = document;` means reimplementing scope analysis to test a projection
of scope analysis. The `classifying` precedent does not transfer: classifying
consumes tokens + AST, which acorn emits directly; this leaf consumes `entwined`
and `environment`, which only embody produces.

**Refinement:** record the `a real level consuming the assembly` describe in the
leaf's `DOCS.md` as a **named, reasoned exception** — the leaf is level-blind,
but its most expensive failure mode is a silent node-path dialect divergence
between two independent walks, and only a real level falsifies that. Add a
one-line pointer from `orchestrate/lib/validating/README.md` so the region that
lost the seam pin knows where it went. **No ledger row is owed — nothing is
lost.**

### `U0a` sequence

`U0a` is a **Phase-0/DDD unit** — a new bounded context — so it runs Phase 0's
artifact order inside an approved Phase 1. This session is itself fresh, which
is what the _design-ahead goes to a fresh session_ rule asks for.

0. **Pre-flight** (below) — re-measure, and gate on peer cleanliness.
1. **0.1** — `lib/distilling/README.md` with its glossary; draft the
   `lib/README.md` bullet (alphabetical: between `classifying/` and `engine/`).
2. **0.2** — the twin ask. Ask the human; record `none` if no answer comes.
3. **🚩 AR-1** — inputs: the leaf README, every twin the recorded value names,
   `lib/README.md`, the source function, `validating/README.md` + `DOCS.md`, and
   **both amendment groups drafted**. The leaf's name is settled at this gate.
4. **0.3** — `types.ts` + the `DOCS.md` sketch with its Mermaid data flow. AR-2
   does **not** fire at `medium`.
5. **The move** — write the new files, delete the old, fix the depths, re-point
   the two importers.
6. **Present both amendment groups to the human**, then land **group 1** here.
7. **Gates**, then **commit**.

## `U0b` — `applicability` in `lenses/quiz/core.ts`

`core.ts:57` throws. Un-skip the **12 gate rows** across three describes, one at
a time, in ZOMBIES order.

⚠ **`describe('the configuration factory')`'s five rows are NOT `U0b`** — they
are wave 3's `U7a` and a different export. Leave all five skipped.

**Three conditions** [read: `README.md` § The gate…; `core.ts:16–56`; `DOCS.md`
§ Execution phases step 1]: the facts project (all four of `tokens`, `ast`,
`entwined`, `environment` completed — this consumes `U0a`'s leaf); the level
admits the snippet type; the level reports no finding.

- ⚠ **Guard-first ordering is load-bearing**, not style: the _never throws_ row
  passes only if the projection-null arm precedes any level consultation.
- **No fourth condition is needed for the snippet type.** `Facts.type` is
  `StageSuccess<SnippetType>` — always present `[read: embody/types.ts:193]`, so
  `facts.type.value` reads directly. The gate is genuinely three conditions.
- Both of quiz's new runtime edges are **pre-authorised**: _"language levels and
  evaluators are the only sanctioned runtime imports … shared leaf libraries are
  ordinary imports"_ [read: `lenses/README.md` § Purity rule]. No FLAG is owed
  for the edges.
- **Import the level's spine**, `language-levels/jej/index.js`, not past it into
  `validate.js`. `built-in-levels.ts:15` is `[jejLevel]` `[measured]`, so jej
  and its `?raw` markdown are already in the app graph — importing the spine
  costs zero bytes, which removes the only argument for reaching into its
  internals.

### The `jej` gap I raised is not a gap — I had it backwards

`lenses/README.md` § Rules every lens obeys: _"**Consultation is private.** A
lens may import a language level's validator … **no contract field names a level
or an evaluator**"_ `[read in place]`. The quiz README's silence is
**compliance**. It identifies the level by description uniquely — _"admits
modules only"_, _"excludes functions, `var` and classes"_ — and only jej
matches; `scaffold/` is injection-only and flags `debugger` alone, so it would
admit `function f() {}` and fail `core.test.ts:61`. **The skipped tests already
pin jej.**

So `U0b` settles it and notes it — **in the JSDoc on `applicability` in
`core.ts`**, extending the existing "This level describes modules" clause. **Do
not touch `lenses/quiz/README.md`.**

⚠ **The real finding, which is a different one: FLAG at wave 0's close.** The
gate hard-codes one level while the host can inject others and the learner
selects among them. quiz's gate answers _"is this admissible to jej"_ regardless
of which level is selected, and nothing in the quiz contract covers level
selection. Not a blocker for `U0b`, and not `U0b`'s to fix.

### Granularity: one commit for all 12 rows

The decisive argument is mechanical. Describe 1's four rows all expect `true`,
so its passing implementation is `return true` — and **no describe-boundary
split expires that hardcode**, because its falsifier lives in describe 2.
Splitting ships the `Fake It without Make It` anti-pattern by construction.
`applicability` is one behaviour, one predicate, one entry on `quizCore`;
describe 2 negates describe 1 over the same conjunct chain and describe 3
asserts non-functional properties the same implementation already satisfies with
no extra code. At `medium` there is no per-un-skip AR whose cadence would argue
for finer commits.

## The doc amendment — **seven** files, two groups, presented together

⚠ The launch brief named six sites; my own `.md` census found more; the design
pass found **one more file I missed** and **four sites I would have
over-amended**. Grep again before editing, and grep for **the rule's other
statements**, not the old sentence's words.

**Group 1 — _location_ claims, false the instant the file moves → lands in
`U0a`:**

- `orchestrate/README.md:43` and `orchestrate/lib/README.md:10` — directory
  listings
- `orchestrate/rail/DOCS.md:117` — ⚠ **the file I missed.** Not a passing
  mention: it is one of four exhibits in § _Where this surface's projection
  lives_ arguing why rail's derivations sit in `rail/` rather than `../lib/`.
  `U0a` deletes an exhibit from a live architectural argument.
- `orchestrate/DOCS.md:125` — "the parse-facts assembly **live in** …"
- `orchestrate/README.md:230` — the "**here**" half of _"assembled here, once"_
- `orchestrate/lib/validating/README.md:3,15` and `DOCS.md:14` — location sense
  only
- **new:** the `lib/README.md` bullet

**Group 2 — _cardinality_ claims, false only once a second consumer exists →
lands in `U0b`:**

- `orchestrate/README.md:230` ("…**once**"); `orchestrate/DOCS.md:37`, `:97`
  (mermaid edge), `:569` ("**one place** that assembles")
- `orchestrate/lib/validating/README.md:3,12` (the `## One assembly per settle`
  heading), `:19`; `DOCS.md:14–19`, `:44` (mermaid edge "yes — assemble once")
- `language-levels/DOCS.md:106` and `jej/README.md:129` — ⚠ **I targeted the
  wrong clause.** _"the caller's job"_ stays **true**; what goes false is _"done
  once where validate is memoized"_ — quiz's gate assembles outside the memo.

⚠ **Splitting them is the point.** Landing the whole amendment in `U0a` would
make that commit assert a state that does not exist until `U0b` lands — and if
`U0b` slips, the docs are false in the other direction. Draft **both** groups
and present them **together before `U0a` lands**.

**`orchestrate/DOCS.md:273`** ("the validating library's assembly and memoized
validates") is a judgment call — the library still owns the _step_ while no
longer owning the _function_. Decide once, apply consistently with `:125`, and
say which way in the commit body.

**Four sites to leave alone — this is the over-amendment bound:**

| site                                                                               | why it stays true                                               |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `validating/README.md:46` — "the verdict and **assembly** contracts"               | `AssembledParseFacts` **stays** in that file under R-P1-2       |
| `orchestrate/README.md:573` — "**assembled** study environment"                    | different subject                                               |
| `lenses/quiz/README.md:88,104` · `DOCS.md:45,168,186–188` — "the facts assemble"   | behavioural and **location-free**; and closed Phase-0 contracts |
| `lib/{scoping,classifying,questioning/quizzing}/DOCS.md` — "**Assemble** + freeze" | a shared phase name across the tier                             |

**Frame `U0b`'s group as a discharge, not a discovery:** the closed quiz
contract already priced this — _"the known cost … is that the level is consulted
**twice per settled program**"_ [read: `lenses/quiz/README.md:148–152`].

## Pre-flight — run before **each** unit, not once per wave

1. `git rev-parse HEAD` and `node scripts/repo-facts.mjs`.
2. `./node_modules/.bin/vitest run --project unit` — **this run is the
   baseline**, superseding every number above.
3. **The peer-collision gate.** `U0a` touches **eight** paths inside the region
   a peer works in: `orchestrate/derive-study.ts`,
   `orchestrate/lib/validating/tests/create-memoized-validate.test.ts`,
   `orchestrate/{README,DOCS}.md`, `orchestrate/lib/README.md`,
   `orchestrate/lib/validating/{README,DOCS}.md`, `orchestrate/rail/DOCS.md`.
   `git status --short src/lib/study-lenses/orchestrate/` must be clean for all
   of them. **If any is dirty, `U0a` BLOCKS** — DEV.md: _"a file a peer has
   modified or staged cannot be committed by you without taking their work with
   it, so leave it and say so."_ And `U0a` cannot land partially: leaving
   `derive-study.ts:16` pointing at a deleted file breaks the build for every
   peer in the tree. `U0b`'s group-2 edits reach `orchestrate/` **and**
   `language-levels/` again, so the gate re-runs before `U0b`.
4. `package.json` and `package-lock.json` were dirty at plan time — **run no
   install**; `./node_modules/.bin/*` only.
5. `lenses/socratize/` has an untracked in-flight peer artefact. Never stage it.
   Leave `scanme-frames.tmp.cjs` alone.

## Gates — every increment

`./node_modules/.bin/<tool>` throughout; **never `npx`**.

- `eslint <explicit .ts/.tsx paths>` → exit 0, **`$?` read before any pipe**
- `markdownlint-cli2 --no-globs "<file>"` → `Summary: 0 error(s)`
- `prettier --check <paths or a bare directory>` — never a `*` glob over
  `lenses/quiz/tests/`
- `tsc --noEmit` → the aithor baseline only; **0** under `lenses/quiz`,
  `lib/distilling/` and everything `U0a` touched
- `vitest run --project unit src/lib/study-lenses/lenses/quiz` — read **all
  three** summary lines; an unhandled error fails a file while every named test
  reports passed

**The bar:** zero failures inside `lenses/quiz/` and `lib/distilling/`, and
**zero NEW failing files against the pre-flight baseline**. Whole-repo green is
not the gate.

## Git

Stage and commit in **one** invocation with a pathspec:
`git add <explicit paths>` → `git diff --staged --name-only` →
`git commit -m "…" -- <your paths>`. `--no-verify`, since peers' files are
staged and the hook's lint-staged runs over the whole staged set — the cost
being that the per-file checkpoints are run by hand first. **Never
`git add -A`.** Never push, amend, branch, or rebase. Retry on `index.lock`.

⚠ **Avoid `git mv`** — it is on neither the allowed nor the forbidden list and
it writes a staged deletion into a shared index. Write the new files, delete the
old, and `git add` both pathspecs inside the single stage-and-commit invocation;
git detects the rename at commit time by similarity. **Verify, don't assume:**
`git show -M <sha>` must print a similarity index — `git show --stat -M` cannot
evidence a rename, and AR-5's rename post-condition depends on it.

Settings line on both commits:

```text
work: software · twin-doc: <recorded at 0.2> · ceremony: medium · prospective
```

## Wave 0 close

`U0b` green → **🚩 AR-5** over wave 0's own **two SHAs** — never
`baseline..HEAD`; `main` has no upstream here and HEAD moved 3 commits during
planning alone, so **state the range override in the AR-5 prompt** → report,
raise the level-selection FLAG, and hand off to a fresh session for wave 1.

**No 🔍 sandbox checkpoint in wave 0** — declared explicitly: `U0a` is a pure
library move and `U0b` a pure predicate; neither has a user-visible surface. The
first checkpoints are wave 4's.

## Verification, end to end

1. `vitest run --project unit src/lib/study-lenses/lenses/quiz` — the 12 gate
   rows pass, the 5 `config` rows still skip, all three summary lines reported.
2. `vitest run --project unit src/lib/study-lenses/lib/distilling src/lib/study-lenses/orchestrate`
   — the moved suite green in its new home; `create-memoized-validate` and
   `derive-study` still green after the re-point.
3. `vitest run --project unit` — the pre-flight failing-file list, no ninth
   entry.
4. `tsc --noEmit` — the aithor baseline, nothing new.
5. `grep -rn "language-levels" src/lib/study-lenses/lib/distilling/*.ts` →
   **zero hits** (the leaf's post-condition; the test directory is excluded).
6. `git show -M <U0a sha>` — a similarity index is printed for both moved files.
