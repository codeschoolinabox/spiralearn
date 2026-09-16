# RESUME — socratize lens, Phase 0 (MOTHBALLED 2026-09-16)

The human mothballed this workstream on 2026-09-16 for a **full cold start,
possibly months out** — not a warm handoff. That is why this document separates
the **durable record** (rulings, SHAs, contracts, AR trails, rationale) from
**dated baselines**, opens with a § For the human, and carries a § Wake-up
checklist that assumes drift rather than fearing it.

**Phase 0 is COMMITTED and AT THE HUMAN'S GATE.** Nothing computes; every
function throws. Phase 1 has not started and must not start until the human
approves Phase 0.

This is the **only** resumption pointer for this workstream. Six home-directory
plans were absorbed into it and tombstoned (§ Absorbed and tombstoned).

## The resumption prompt (paste into a fresh session, strongest tier)

```text
You are resuming the socratize lens's Phase 0 at
src/lib/study-lenses/lenses/socratize/ — the question-register campaign's
Stage 4. It was mothballed 2026-09-16 for a cold start and months may have
passed.

Root the session at
/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula
— not a parent, or ar-1..ar-5 will not resolve. Verify in your first minute.

Read, in this order, before writing anything:

1. The repo-root CLAUDE.md router — check your model id against its
   qualifying list and read whichever of AGENTS.principal.md / AGENTS.md
   matches you. Then DEV.md on demand.
2. .planning-handoffs/socratize-quiz-reenrichment/SOCRATIZE-LENS-MOTHBALL.md
   IN FULL — this file. Run its § Wake-up checklist FIRST and completely.
   Every number in it is a dated baseline, not a current fact.
3. src/lib/study-lenses/lenses/socratize/README.md, DOCS.md, types.ts and
   both ux/ documents — the Phase-0 spec, read together.

Phase 0 is complete and reviewed. Your first act is the wake-up checklist;
your second is to present the human's Phase-0 gate with re-measured numbers,
together with § Owed at resumption. Do not open Phase 1 until the human
approves.

Settings (the human's, binding — do not re-ask):
work: software · twin-doc: user · ceremony: full (AR-3 opted out by the human 2026-09-10; AR-4 deferred to Phase 1) · prospective
```

## For the human (re-orientation — you will be cold too)

**What this lens is.** A _pick an element, read a question, think it through_
surface over the frozen embodiment, for the `source` phase. The program is drawn
read-only and un-colorized; pressing a syntax element opens the Socratic
question(s) about it. **Nothing is graded** — where its sibling `quiz` asks a
question with a key behind it, this one asks a question that has no key at all.

**Where it stands.** Phase 0 is done, committed and reviewed. The documentation,
the types, the architectural sketch, the throwing stubs and both full test
suites (committed skipped) all exist. **No implementation exists** — that is
Phase 1, and it is yours to open.

**What you decided, recorded in code rather than only here.**

- **2026-09-11 (a):** `disclosure: 'all'` stays **defined-only**. AR-2 found
  three artifacts giving three answers about what v1 does with it; you ruled the
  fall-through — a card under `'all'` renders the staged ladder and **keeps**
  its reveal control — is v1's behaviour and is **pinned by tests**, rather than
  building the mode. Building it would have expired the recorded ground for not
  holding a persona document and re-opened step 0.2.
- **2026-09-16 (b):** **the lens continues ignoring language levels**, and it is
  acceptable that the socratizing library does not generate questions for every
  level on every program — **but the lens must be able to handle sparse output
  when it happens.** That ruling is what `7075ce09` implements: emptiness
  stopped being framed as a rare whitespace corner and became a first-class
  path.

**Why it stopped.** Not because anything failed. You mothballed it after the
Phase-0 gate was reached and its last blocking review was discharged.

**The one thing to know before reading further.** This campaign's recorded
failure mode is _a confident sentence written from reading rather than running_.
Its second-order form, found twice by reviewers, is _a claim generalized from
one fixture family_. Both are why § VOLATILE is separated from § DURABLE and why
§ DURABLE ends with an instrument list rather than a summary.

## When documents disagree — read this before anything else

A cold reader cannot arbitrate a contradiction, and will otherwise take
whichever document they opened first. So:

**The module's own documents win.** `README.md` + `types.ts` + `DOCS.md` + both
`ux/` documents **are** the Phase-0 spec, read together; [`SPEC.md`](./SPEC.md),
[`lens-ddd/`](./lens-ddd/socratize/) and **this file** are pointers. Where a
pointer disagrees with the spec, the spec is right and the pointer is stale —
including where this document is the pointer.

**Commit bodies are immutable and therefore accumulate known errors.** Three are
recorded at § Corrections to immutable bodies. A body's _reasoning_ is durable;
a number in it may have been superseded.

**Every number is dated.** § VOLATILE's are 2026-09-16 baselines. The module's
own measured claims carry their own `[measured: …]` dates and must be re-run
before being quoted, not because they were careless but because the engine can
move under them.

## DURABLE — the record that does not expire

### The commits

| SHA        | what                                                                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e9814d97` | step 0.1 (README) + step 0.2 (the `user` twin), as AR-1 first saw them — committed **at AR-1's PAUSE** on the human's instruction, so the fix rounds read as diffs rather than as authorship |
| `3744dedd` | AR-1's four fix rounds. AR-1 returned **CONSIDER**; every item closed                                                                                                                        |
| `d0be1a0b` | step 0.3 — `types.ts`, `DOCS.md`, `core.ts`, `index.tsx`, both test suites, the README amendments, the region roster. 8 files, 2585 insertions / 22 deletions                                |
| `7075ce09` | AR-5 round 1's fix round. 5 files, 264 insertions / 40 deletions                                                                                                                             |
| `7f259432` | AR-5 round 2's fix round — the re-scoping reaches the twin, and the `ForStatement` claim is corrected. 5 files, 202 insertions / 80 deletions                                                |
| `49d717dd` | AR-5 round 3's one in-changeset finding — the semicolon over-correction. 1 file                                                                                                              |
| `c9b6cedb` | **AR-1's** fix round — the picked mark's fourth case, two unrecoverable fixtures declared, and the cold-start validator's trailing-newline trap. 3 files, 126 insertions / 35 deletions      |
| `e0f586b1` | the home-directory plan archive (§ Absorbed and tombstoned) — **droppable**, and not part of the reviewed changeset                                                                          |

**This SHA list IS the changeset for any review.** A `baseline..HEAD` range is
wrong here and is overridden by
[DEV.md § Shared-worktree git mechanics](../../DEV.md#shared-worktree-git-mechanics):
peer commits interleave continuously — **58** landed between `d0be1a0b` and the
mothball five days later [measured 2026-09-16], and the number only grows. Per
commit, `git show -M <sha>` carries body, rename similarity indices and patch
together; `git show --stat -M` cannot evidence a rename.

**The commit bodies are the durable record and are immutable.** `d0be1a0b`'s
carries the settings line, AR-2's three-round verdict, how decisions D1–D7 were
settled, the loss ledger for all 22 removed README lines, the skip counts and
the verification output with its commands. `7075ce09`'s carries the AR-5
discharge, the three-way diagnosis, the human's 2026-09-16 ruling, a nine-entry
loss ledger, and **two corrections to claims in immutable bodies that could not
be amended there**. Read both before re-deriving anything.

### The ten rulings that bind, and where each is argued

Each is argued **in the module README**, which is their home. Do not
re-litigate.

1. **The gate** is
   `facts.ast.ok && facts.environment.ok && facts.tokens.ok && facts.tokens.value.inputElements !== undefined`.
   This overrides the campaign SPEC, which rules `facts.ast.ok` alone in three
   places. `facts.tokens.ok` is redundant **on purpose** — a failed tokens stage
   still publishes a **bounded** element sequence, so a gate reading the
   sequence alone would admit that prefix by its own terms and be correct only
   through an implication living in another module.
2. **Reusing `socratizingQuestioner.serves` as the gate is REFUSED.** Alignment
   is kept by a **test**, never by an import.
3. **The span-pick surface is ruled**: the program is drawn as elements over
   `facts.tokens.value.inputElements`. Not an editor, not `lib/classifying`.
4. **`questionsAt` returns innermost-first** — descending `start`, ties by
   ascending `end`, model index as the final tiebreak. ⚠ The model's own order
   is the opposite, so this is a real re-ordering.
5. **`presentRungs` sorts into ladder order**; the first rung shown is the
   lowest **present** rung, which is not always `open`.
6. **The partition carries model indices.** A contract obligation, invisible
   until it is a bug.
7. **`recommend` is omitted; `config` is present** (one knob, `disclosure`) and
   is a **factory** whose narrowing happens twice.
8. **Tab labels degrade with numbering; no cap.**
9. **`rung` never becomes a type** — `QuestionRegister` is used under the
   engine's own name and is never re-exported from `types.ts`.
10. **Registration in `built-in-lenses.ts` is Phase 2.** That file is at
    `src/lib/study-lenses/orchestrate/lib/composing/built-in-lenses.ts` and at
    the mothball reads `[parsonsLens, writemeLens]` — socratize correctly
    absent. The lens reaches a browser only by **injection** into
    `spiralearn/sandbox/orchestrate/index.mdx` — ⚠ that path is **repo-root**
    relative, not under `src/`. Injected **and** registered puts one name on the
    roster twice and `joinLensRoster` throws.

### The seven decisions step 0.3 settled (D1–D7)

Full argument in `git show -M d0be1a0b`. Headlines, because two had **no prior
recorded disposition** and a later reader will otherwise re-open them:

- **D1 — the DOM contract gained two attributes, 16 → 18.** The committed
  contract named neither the drawn element nor the picked span. Added
  `data-socratize-element="<start offset>"` and presence-only
  `data-socratize-picked`, with three clauses: the mark follows the **active
  tab** and moves on a tab press; an element is marked when it **overlaps** the
  active anchor; **the shelf never marks** (a program-level anchor spans the
  source, so a shelf card that set the mark would turn the whole program one
  colour and invert the only-signal claim).
- **D2 — reveal state is a DEPTH, not a rung**
  (`RevealedDepths = Readonly<Partial<Record<number, number>>>`). The
  rung-valued form has no correct default, because questions carrying no `open`
  rung are ordinary. `Partial` is load-bearing: `noUncheckedIndexedAccess` is
  not set, so a bare `Record` would type every lookup as `number` while the
  type's central rule is that most keys are absent. **NO PRIOR RECORDED
  DISPOSITION — settled at 0.3.**
- **D3 — `SocraticPartition` leads with `programLevel`**, on the README
  glossary's own ordering; adopted under challenge, not ruled. **NO PRIOR
  RECORDED DISPOSITION — settled at 0.3.** ⚠ Two grounds that look right were
  weighed and REJECTED: there is no true-branch-first convention in this region,
  and the DOM contract draws the panel **above** the shelf.
- **D4 — the `config` factory writes the knob unconditionally**, and its spread
  order is the **inverse** of `../spellme/`'s: the resolved knob **after** the
  unfamiliar keys, because a bad value arriving in the overrides would otherwise
  win the spread. spellme _refuses_ where this one _resolves_; pattern-matching
  it ships the bug.
- **D5 — the core is EIGHT functions and two are renamed.** `itemsAt` →
  `questionsAt` (the glossary explicitly reverses the family parent's use of
  _item_); `partitionByScope` → `partitionModel` (_scope_ here means the scope
  environment, which this function reads none of). Added `readElements` (the
  tiling had no reader in the pure layer) and `shownRungs` (the reveal control's
  presence was three conditions computed at draw time).
- **D6 — the un-colorized property IS asserted**, structurally: undifferentiated
  pieces, no extra dataset keys, and after a pick the picked mark is the only
  attribute that differs. The sibling declines it on a CodeMirror-specific
  ground that does not apply to plain DOM.
- **D7 — `facts.source.value` is no longer read**; the published tiling is the
  only coordinate system. A deliberate divergence from `../scanme/`, whose
  source-as-coordinate rule exists for the bounded arm this gate excludes — and
  whose **second** ground (one source of truth rather than two that coincide)
  this lens honours, differing only in which single source it keeps.

### The AR trail

| gate                            | rounds                          | verdict                               | where the record lives                                                                                                                                                                                                |
| ------------------------------- | ------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AR-1** (design)               | 4                               | **CONSIDER**, every item closed       | `3744dedd`'s body; each item landed in the files rather than in prose                                                                                                                                                 |
| **AR-1** (the 0.3 README delta) | 1, after **3 harness failures** | **PAUSE → discharged in `c9b6cedb`**  | AR-5 recommended it because AR-2's charter is sketch-vs-types and D1 added behavioural clauses no design gate saw. **It earned itself** — it found a design defect three AR-2 rounds and three AR-5 rounds all missed |
| **AR-2** (sketch vs types)      | 3, same reviewer resumed        | **PAUSE → CONSIDER → PROCEED**        | `d0be1a0b`'s body                                                                                                                                                                                                     |
| **AR-3**                        | —                               | **opted out by the human 2026-09-10** | the settings line                                                                                                                                                                                                     |
| **AR-4**                        | —                               | **deferred to Phase 1**               | the settings line                                                                                                                                                                                                     |
| **AR-5** (pre-merge)            | 3, same reviewer resumed        | **PAUSE → PAUSE → CONSIDER**          | `7075ce09` and `7f259432` bodies, plus § Owed                                                                                                                                                                         |

**The reviewed changeset is the seven module commits in the table above** —
every row except `e0f586b1`, which is mothball scaffolding and not reviewed
work. (Nor is the commit that landed this document, which is not in the table at
all.) ⚠ AR-5 round 3 said "the five-SHA changeset" because it reviewed before
`49d717dd` and `c9b6cedb` existed; those two ARE its own and AR-1's fix rounds.
**When you hand a reviewer a changeset under § Owed, hand it the module commits
in the table and say the range form is overridden.** AR-5 round 3 returned
**CONSIDER with nothing blocking**, and confirmed the Phase-0 spec now predicts
both the sparse and the empty program without contradicting itself — the test it
had failed the changeset on one round earlier.

**Two universals it attacked on its own initiative and could not break**, banked
here so the next session does not redo the work:

- **"No analyzer reads a function at all."** [measured 2026-09-16 over **18
  function-shaped programs** — declarations, empty bodies, arrows, function
  expressions, methods, classes, generators, `async`, nested functions,
  assignment-in-condition inside a function, `.map(function…)`. Node types
  emitted: `BinaryExpression, BlockStatement, CallExpression,
  ExpressionStatement, IfStatement, Literal, Program, VariableDeclaration,
  WhileStatement` — **never a function node**.] **True.** ⚠ The README states it
  categorically at § What a pick resolves and carries **no `[measured:]` tag**;
  this is that tag.
- **"No anchor boundary can fall strictly inside an element"** — the law the
  whole pick design rests on. [measured over **36 programs** including template
  literals, optional chaining, logical assignment, BigInt, labelled loops,
  `try/catch/finally`, `switch`, spread, destructuring, `import`/`export
  default`: **0 violations**.] **True**, and the README now cites it to the
  **published** `getData` program (0 violations across all 96 of its offsets)
  plus this sweep, rather than to the unpublished 82-character program it used
  to name.

### The claim that "the lost fixtures are unrecoverable" was itself overstated

⚠ **`c9b6cedb`'s body declares two fixtures unrecoverable and tells the reader
to treat every number sourced to either as unfalsifiable. That was too
pessimistic and `a0161e2e` corrects it.** The programs' exact text is gone;
their **role** is not. `getData` reproduces six of six of the nine-line
program's load-bearing figures, and fully supersedes the 82-character program's
— its longest identical-set run of **10** matches exactly. **Only two claims are
genuinely orphaned**: the nine-line program's whole-program totals, and its
139-offset co-anchored distribution table.

**The lesson, and it is this campaign's own pattern one level up: declaring
evidence lost is a claim, and it needs measuring exactly as much as an
optimistic one does.** The cheap question was never "can the text be recovered?"
but "does anything already published play its role?" — and ten minutes answered
yes for both.

### Corrections to immutable bodies

Commit bodies cannot be amended. Three known errors, each with its substantive
point intact:

1. **`d0be1a0b`, D1** publishes
   `grep -o "data-socratize-[a-z-]*" README.md | sort -u | wc -l -> 18`. It
   returns **19** — it matches the bare `data-socratize-*` in the README's own
   prose. Self-poisoning. **The substantive count of 18 real attributes is
   correct.** ⚠ **The command as published names no path**, so from the repo
   root it matches the repo's own `README.md`, finds nothing, and returns **`0`
   with exit status 0** — a confident wrong answer, silently. Run it from
   `src/lib/study-lenses/lenses/socratize/`, or as:

   ```bash
   grep -o "data-socratize-[a-z-]*" src/lib/study-lenses/lenses/socratize/README.md | sort -u | wc -l
   ```

2. **`3744dedd`** publishes a three-site `grep -n 'facts\.ast\.ok' SPEC.md` — ⚠
   **with no path, so from the repo root it errors rather than answering**; run
   it as
   `grep -n 'facts\.ast\.ok' .planning-handoffs/socratize-quiz-reenrichment/SPEC.md`.
   It returns **five** lines (245, 246, 311, 367, 382 — `:246` is the `quiz`
   row, _"Gate: JEJ `validate` (Q4), **not** `facts.ast.ok`"_). **The gate
   ruling really is at three sites** (245, 367, 382), so the reasoning holds. ⚠
   `7075ce09`'s body "corrects" this to four, which is also wrong.
3. **`7075ce09`** states _"no analyzer emits a question anchored to a
   `ForStatement`"_. **False** — `caution/assignment-in-condition` does. Its
   supporting tag counted analyzer **files**, an instrument that cannot test
   emission. Corrected in the README and in § Owed item 2.

⚠ **The pattern is the finding, not any of the three numbers:** three
consecutive commits shipped a wrong count inside a paragraph correcting a wrong
count. Point Phase 1's skepticism at the instruments, not at the arithmetic.

### What is on disk

All under `src/lib/study-lenses/lenses/socratize/`:

| file                                       | state                                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `README.md`                                | 0.1 + the 0.3 amendments + the fix round                                                                                       |
| `ux/user-journeys.md` · `ux/wireframes.md` | the `user` twin (step 0.2)                                                                                                     |
| `types.ts`                                 | 7 exported types                                                                                                               |
| `DOCS.md`                                  | the sketch, with its Mermaid data flow under a `###` heading at line 152 — ⚠ not `##`, so a `^## Data flow` grep finds nothing |
| `core.ts`                                  | **8 functions, every one throws**                                                                                              |
| `index.tsx`                                | throwing `SocratizeMain` + the frozen `Lens`                                                                                   |
| `tests/core.test.ts`                       | **86 `it.skip`**, 0 live                                                                                                       |
| `tests/component.test.tsx`                 | **108 `it.skip` + 3 live** (name, phase, frozen)                                                                               |

Plus one peer-file edit: `src/lib/study-lenses/lenses/README.md` § The roster.

**The core's eight functions** (signatures pin the contract). ⚠ They are **not
named exports** — `core.ts` has exactly one `export`, a default `socratizeCore`
object, and the suites reach them as `socratizeCore.<name>`:

```ts
function applicability(facts: Facts): boolean;
function config(overrides?: Partial<LensConfig>): LensConfig;
function readModel(embodiment: Embodiment): SocraticModel;
function readElements(facts: Facts): ReadonlyArray<InputElement>;
function partitionModel(model: SocraticModel): SocraticPartition;
function questionsAt(
	elementScoped: ReadonlyArray<PositionedQuestion>,
	offset: number,
): ReadonlyArray<PositionedQuestion>;
function presentRungs(question: CodeQuestion): ReadonlyArray<QuestionRegister>;
function shownRungs(
	rungs: ReadonlyArray<QuestionRegister>,
	depth?: number,
): ShownRungs;
```

⚠ **Both engine entries are DEFAULT exports**: `analyzeMicroDecisions` from
`.../lib/questioning/socratizing/analyze-micro-decisions.js`, and `embody` from
`src/lib/study-lenses/embody/index.js` — **the greenfield one, not
`src/lib/embody/`**. Named-import either and nothing resolves.

⚠ **Both of those paths end `.js` and both files are `.ts` on disk.** That is
the repo's import convention, and esbuild rewrites the extension — the probe
works. But an `ls` of either emphasised path returns nothing, and a cold reader
can mistake that for the tree having moved. It has not.

### Standing constraints that outlive every baseline

- **No `// PINNED(...)` markers.** `.claude/hooks/pinned-guard.py` is not
  registered in either settings file, and DEV.md's guard-down period accepts no
  new pins. **Re-check at wake-up** — if the guard is re-armed, the repetition
  property in README § The pure core is owed its marker.
- **No cspell pragmas.** cspell is retired. ⚠ The siblings carry them as
  pre-retirement residue in **source files**, not only READMEs. Do not carry
  them across; `lenses/README.md` line 1 has one and it is a peer's, so leave
  it. ⚠ **Do not trust a hand-written list of where they are** — an earlier
  revision of this line published one and it was two files short, three lines
  above the instruction never to hand-write a file list. Measure:

  ```bash
  grep -rln "cspell" src/lib/study-lenses/lenses/
  ```

  [measured 2026-09-16: **44 files**, of which `socratize/` is **none**.]

- **DEV.md § Test Data forbids shared fixtures** — _"Inline only. No shared
  fixtures."_ ⚠ AR-5 proposed a `tests/fixtures.ts`; **that proposal conflicts
  with DEV.md and was deliberately not taken.** Fixture programs are published
  in README § What a pick resolves instead.
- **Pathspec-scoped commits, always.** Stage and commit in one shell invocation,
  read `git diff --staged --name-only` to check **your own** over-staging, never
  to unstage a peer's work. `--no-verify` when peer files are staged. Never
  push, amend, branch, or `git add -A`.

### The instruments — point Phase 1's skepticism here

AR-2's closing note: _"across three rounds, every defect I found after round 1
was in the **verification**, not the design. The design held up under challenge
from the first round."_ AR-5 then showed the limit of that note — the
verification had been running the **wrong programs**. Every instrument below
exists because something got past the one before it.

- **Run `eslint` and `markdownlint-cli2` from the repo root with RELATIVE
  paths.** An absolute path bypasses config discovery in **both** and reports
  phantom MD013/MD049 and `import/order` errors that do not exist. Cost this
  campaign real time, twice.
- **Read all three vitest summary lines.** `Test Files`, `Tests` and `Errors`
  are independent: an unhandled error fails the FILE while every named test
  still reports passed. ⚠ **On a clean run only two print** — `Errors` appears
  only when there are some, so its absence is the pass, not a missing line.
- **Census a term across EVERY artifact — the `ux/` twin INCLUDED — and read the
  hits, not the counts.** A census scoped to the files you just edited is how a
  term retirement shipped two-thirds done, and a census that skipped the twin is
  how two separate AR-5 rounds found the spec contradicting itself. ⚠ **An
  earlier revision of this very line published a brace list that omitted `ux/`**
  — it diagnosed the disease and then codified it. Use `-r` over the whole
  module, never a hand-written file list:

  ```bash
  grep -rown '<term>' src/lib/study-lenses/lenses/socratize/
  ```

- **A vocabulary census cannot find an over-generalization carried by a bare
  number.** Seven review rounds and one vocabulary census all missed _"a
  semicolon resolves 3 questions"_ — the sentence contains no qualifying word to
  search for. Run the **shape** census as a second, complementary net:

  ```bash
  grep -rniE 'resolves? (one|two|three|four|five|six|seven|eight|[0-9]+)|carr(y|ies) (one|two|three|four|five|[0-9]+)' src/lib/study-lenses/lenses/socratize/
  ```

- **`prettier --check` cannot see prose defects inside JSDoc** — it does not
  re-wrap comment prose. The sweep that can:

  ```bash
  awk '/^[[:space:]]*\*/ && !/\*\// { l=$0; gsub(/[[:space:]]+$/,"",l); if (length(l)<45 && length(l)>4 && l !~ /[.):;]$/) print FILENAME":"NR": "l }' "$FILE"
  ```

- **Run the string you publish, extracted from the file after the file is
  written.** Three published `[measured:]` commands in this campaign did not
  return what their prose claimed. One of them was caught only by this rule,
  during the fix round that was correcting the other two.
- **A command that greps the corpus for a string the document itself publishes
  is self-poisoning.** `d0be1a0b`'s attribute census is the worked example: it
  claims 18 and returns 19, because it matches the README's own prose.
- **Do not generalize from one fixture family.** Seven review rounds measured
  expression statements and `if`/`else`, agreed with each other, and were wrong
  about every program containing a `for` loop.

## VOLATILE — every number below is a dated baseline, not a fact

> **Measured 2026-09-16**, this session. **Re-measure all of it at wake-up;
> quote none of it.** HEAD moved twice during one measurement run — this tree is
> continuously hot.

| fact                                                                                                                                                        | value at 2026-09-16                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| all campaign SHAs still ancestors                                                                                                                           | ✓ `e9814d97`, `3744dedd`, `d0be1a0b`, `7075ce09`, `7f259432`, `49d717dd`                                                                |
| peer commits between `d0be1a0b` and the mothball                                                                                                            | **58** [measured 2026-09-16: `git rev-list --count d0be1a0b..HEAD`] — and climbing; the point is the ORDER of magnitude, not the number |
| Node                                                                                                                                                        | **v20.11.0**, below the `>=22.11.0` engines floor — use `./node_modules/.bin/*`, never `npx`                                            |
| `acorn`                                                                                                                                                     | pinned **`8.16.0`** exact (a peer un-floated `^8.16.0` on 2026-09-14)                                                                   |
| `tsc --noEmit`                                                                                                                                              | **9 errors, all under `src/lib/embody/language-levels/just-enough-javascript/aithor/`; 0 under `lenses/socratize/`**                    |
| socratize's own two files                                                                                                                                   | `Test Files 1 passed \| 1 skipped (2)` · `Tests 3 passed \| 194 skipped (197)` — 86 core + 108 component + 3 live                       |
| lens region — ⚠ **re-measure with the command below; an earlier revision published 318/1025, taken before this workstream's own last three commits landed** | `Test Files 25 passed \| 2 skipped (27)` · `Tests 699 passed \| 331 skipped \| 8 todo (1038)`, **no failures**                          |
| socratizing engine                                                                                                                                          | `Test Files 20 passed (20)` · `Tests 370 passed (370)`                                                                                  |
| `built-in-lenses.ts`                                                                                                                                        | `[parsonsLens, writemeLens]` — socratize correctly absent                                                                               |

⚠ **A failure count seen mid-session is not a baseline.** On 2026-09-11 the lens
region showed 7, then 9, failures — all in `scanme/tests/core.test.ts`, from a
peer mid-increment in the working tree. They are gone. **Whole-repo green is not
this workstream's gate**; the module's own run is.

⚠ **`node_modules` was emptied by a peer mid-reinstall on 2026-09-14** and no
gate could run for two days. If `./node_modules/.bin/vitest` is missing at
wake-up, that is the cause and `npm install` is the fix — but check whether a
peer is mid-install before racing them.

### Dependency-surface anchors for the catch-up

Last commit touching each surface this lens consumes, as of 2026-09-16.
`git log <anchor>..HEAD -- <path>` at wake-up shows exactly what moved.

| surface                                             | anchor                | why it matters here                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/study-lenses/lib/questioning/socratizing/` | `29dd64ef` 2026-09-09 | **the engine** — its output shape, its refusal arms and its analyzer catalog are what every measured number depends on                                                                                                                                                                                                                                                               |
| `src/lib/study-lenses/lib/questioning/types.ts`     | `b8205b25` 2026-08-18 | the family parent's grid types                                                                                                                                                                                                                                                                                                                                                       |
| `src/lib/study-lenses/embody/`                      | `baa7fa4c` 2026-09-10 | `Facts`, `Gateable`, and the `Tokens.inputElements` tiling guarantee the pick surface stands on                                                                                                                                                                                                                                                                                      |
| `src/lib/study-lenses/lib/scanning/`                | `191f7da9` 2026-08-19 | `InputElement` / `InputElementKind`                                                                                                                                                                                                                                                                                                                                                  |
| `src/lib/study-lenses/lenses/types.ts`              | `2e0f6321` 2026-09-01 | **the kind contract** — `Lens`, `LensProperties`, `LensConfig`                                                                                                                                                                                                                                                                                                                       |
| `src/lib/study-lenses/lenses/README.md`             | `d0be1a0b` 2026-09-11 | the region contract; this workstream last touched it                                                                                                                                                                                                                                                                                                                                 |
| `src/lib/study-lenses/lenses/quiz/`                 | `ae06fe4b` 2026-09-11 | a live citation target in six places                                                                                                                                                                                                                                                                                                                                                 |
| `src/lib/study-lenses/lenses/scanme/`               | `8bde14d1` 2026-09-16 | calibration + citation target. ⚠ An earlier revision published `1fcabb82` here, which was already two commits stale when written — both of them ancestors of this workstream's own last commit, so following it reports drift that predates the mothball. **Re-derive every anchor in this table rather than trusting a row**: `git log -1 --format='%h %ad' --date=short -- <path>` |
| `src/lib/study-lenses/lenses/spellme/`              | `efd50d4d` 2026-09-16 | the `config` factory idiom D4 diverges from                                                                                                                                                                                                                                                                                                                                          |
| `built-in-lenses.ts`                                | `2e0f6321` 2026-09-01 | Phase 2's registration target                                                                                                                                                                                                                                                                                                                                                        |
| `DEV.md` · `AGENTS.principal.md`                    | `eac27906` 2026-09-09 | governance                                                                                                                                                                                                                                                                                                                                                                           |

**Dependency-version re-checks route through committed test pins, not prose.**
`acorn` is the one that can move under this work: the engine parses with it and
every anchor offset in the measured tables is an acorn offset. The tests that
would catch a bump are `src/lib/study-lenses/embody/tests/derive-ast.test.ts`,
`derive-environment.test.ts` and `index.test.ts`. **Run those. Do not read the
version and reason about it.**

### The measured engine facts

⚠ **Every probe script this workstream wrote lived in a session scratchpad that
is emptied between sessions.** The fixture table survives in the module README
(§ What a pick resolves), which is the durable home; the facts below are the
ones that did not fit there. **Re-derive with § Operational recipes before
trusting any of them.**

- **No anchor boundary falls strictly inside an element** — the law the whole
  pick design rests on. Verified by AR-5 over **174 anchor boundaries across 10
  programs**, including templates, astral pairs, comments, arrows and try/catch:
  **0 violations**.
- **The tiling reconstitutes the source exactly** —
  `join(element.text) === facts.source.value` in **11 of 11** programs including
  hashbang, BOM, CRLF, astral pairs, templates and regex-after-`await`.
- **The bounded arm is excluded by the gate**: `tokens.ok === false` implies
  `ast.ok === false` in 5 of 5 unlexable programs — and a failed tokens stage
  _does_ still publish `inputElements`, which is why the third conjunct is
  load-bearing rather than belt-and-braces.
- **The gate and the engine do NOT agree in general**: with the tiling stripped,
  `applicability(facts)` is `false` while `analyzeMicroDecisions(embodiment).ok`
  is `true`. Ruling 2's alignment test therefore ships as **two** tests — the
  equation over fixtures _carrying_ the tiling, and a **non-alignment** row
  where the tiling is absent. The naive universal equation passes over real
  fixtures and silently under-constrains the fourth conjunct.
- **There is no source string for which `ast.ok && !environment.ok`.** The
  second refusal arm is reachable only from a hand-built facts object;
  `scanme/tests/core.test.ts` shows the idiom.
- **The six-line `getData` fixture** (also `NESTED` in the component suite): 96
  characters · 54 elements · 18 questions · **3 program-level at model indices
  `[3, 4, 5]`** — in the **middle** of the model, so a side-local position and a
  model index diverge immediately · **offset 36 resolves 8 questions, every one
  categorised `clarity`** · longest run of consecutive elements resolving the
  identical set: **10**.
- **Rung fixtures** — `while (x) { y(); }` model index 1 emits
  `['pointed','open','comparative']`, the re-ordering witness; `const x = 1;`
  model index 3 carries `['pointed']` only, the no-`open` witness. **No question
  in the catalog carries a duplicate register**, so `presentRungs`' distinct
  clause has no live witness and is testable only from an inline `CodeQuestion`
  literal.
- **Hints are rare** — 3 of 116 prompt literals. `let a = 1; let b = 2;` model
  index 0 (`let-vs-const`) carries hints on its **`pointed`** rung: the only
  live hints witness in the suites.

## The wake-up checklist — run FIRST, completely, before any edit

Months of drift are assumed. Nothing above is current until it has been re-run.

1. **Confirm the root.** `pwd` must be
   `/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`
   or `ar-1`..`ar-5` will not resolve.
2. **Confirm the commits are still ancestors.** If any is not, the branch moved
   under this work and nothing below applies:

   ```bash
   for s in e9814d97 3744dedd d0be1a0b 7075ce09 7f259432 49d717dd c9b6cedb; do git merge-base --is-ancestor $s HEAD && echo "$s ok" || echo "$s MISSING"; done
   ```

3. **Confirm the module is unchanged since `49d717dd`**, or read what changed:

   ```bash
   git log --oneline 49d717dd..HEAD -- src/lib/study-lenses/lenses/socratize/
   git diff --stat 49d717dd..HEAD -- src/lib/study-lenses/lenses/socratize/
   ```

4. **Catch up on every dependency surface**, from its anchor above:

   ```bash
   for p in src/lib/study-lenses/lib/questioning/socratizing src/lib/study-lenses/lib/questioning/types.ts src/lib/study-lenses/embody src/lib/study-lenses/lib/scanning src/lib/study-lenses/lenses/types.ts src/lib/study-lenses/lenses/README.md src/lib/study-lenses/lenses/quiz src/lib/study-lenses/lenses/scanme src/lib/study-lenses/lenses/spellme src/lib/study-lenses/orchestrate/lib/composing/built-in-lenses.ts DEV.md AGENTS.principal.md; do echo "=== $p"; git log --oneline c9b6cedb..HEAD -- "$p"; done
   ```

   **The engine is the one that can invalidate the most.** If
   `lib/questioning/socratizing/` moved, the fixture table in README § What a
   pick resolves is suspect and must be re-derived before anything cites it.

5. **Re-install and re-measure. Do not read a version and reason about it.**

   ```bash
   ls node_modules/.bin/vitest || npm install
   # the lens-region row in § VOLATILE is measured with THIS, and nothing else:
   ./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lenses/
   node --version
   ./node_modules/.bin/tsc --noEmit 2>&1 | grep -cE '^src/.*error TS'
   ./node_modules/.bin/tsc --noEmit 2>&1 | grep -cE '^src/lib/study-lenses/lenses/socratize'   # must be 0
   ./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lenses/socratize/
   ./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lib/questioning/socratizing/
   ./node_modules/.bin/vitest run --project unit src/lib/study-lenses/embody/tests/derive-ast.test.ts src/lib/study-lenses/embody/tests/derive-environment.test.ts src/lib/study-lenses/embody/tests/index.test.ts
   ```

6. **Re-check the two standing hook/tool questions**, both of which can flip:

   ```bash
   grep -c pinned-guard .claude/settings.json .claude/settings.local.json   # 0,0 = guard down
   grep -rn "cspell" package.json eslint.config.mjs                          # retired; expect nothing
   ```

7. **Re-derive the fixture table from zero** with § Operational recipes and diff
   it against README § What a pick resolves. Publishing a stale number there is
   the exact defect the fix round exists to correct.
8. **Re-test the one open external question from zero: has _comprehension_
   coverage of `for` landed in the catalog?** At mothball no **comprehension**
   analyzer covered `ForStatement`, so an ordinary `for` loop's header and
   braces resolved nothing and half the loop was inert. If that has changed, §
   Owed item 2 is discharged and the fixture table's `for` row is wrong in the
   **other** direction.

   ⚠ **Do NOT test this with `grep` over the analyzers.** That instrument cannot
   test emission, and reaching for it is exactly how this campaign published a
   false claim: `caution.ts`'s `LOOP_STATEMENTS` and `CONDITION_STATEMENTS` are
   live predicate sets, so `ForStatement` appears there and the catalog **does**
   anchor to it. **Ask the engine** with § Operational recipes' probe, using
   both programs:
   - **Control, which must still hold:** `let x = 0;` +
     `for (let i = 0; x = i; i++) { console.log(i); }` → one question at
     `nodeType: 'ForStatement'` (`caution/assignment-in-condition`).
   - **The actual test:** the `for` program **exactly as README § What a pick
     resolves publishes it** — three lines — the `for` header, an indented
     `console.log(i);`, and the closing brace — **and with its trailing
     newline**. At mothball: **zero** questions anchored to the `ForStatement`,
     and 18 of its 36 pieces resolve nothing. Coverage has landed when that
     changes.

     ⚠ **The trailing newline is load-bearing.** Without it the same program
     measures 35 pieces and 17 dead [measured 2026-09-16, both forms], and you
     will diff that against the README and report engine drift that is not
     there. Every multi-line fixture in this campaign carries one.

   ⚠ **The probe in § Operational recipes does not print `nodeType`.** Replace
   its last line with this, or item 8 cannot be run as written:

   ```js
   console.log(
   	'ForStatement-anchored:',
   	qs.filter((q) => q.nodeType === 'ForStatement').map((q) => q.id),
   );
   ```

9. **Assume nothing is running.** See § Operational recipes.

## Owed at resumption, in order

### 1. Present the human's Phase-0 gate

**Trigger: immediately after the wake-up checklist.** Phase 0 is complete and
its blocking reviews are discharged — AR-2 closed **PROCEED** at round 3, AR-5
closed **CONSIDER** at round 3 with nothing blocking the changeset. What is owed
is the presentation, with **re-measured** numbers rather than § VOLATILE's,
together with this § Owed list. **Phase 1 does not start until the human
approves.**

### 1a. DISCHARGED — the `ar-1` pass over the 0.3 README delta

⚠ **Kept in this list rather than deleted, because what it found is the reason
to re-read it.** It ran on the fourth attempt and returned **PAUSE** over one
design defect and six lesser findings, all discharged in `c9b6cedb`. The defect:
**D1's three clauses had a fourth case** — clause 3 forbade the shelf from
marking because a whole-program anchor spans the source, but an
**element-scoped** anchor can span it too, and on a short program routinely
does. On `x;` every pick marks the whole program; on `const x = 1;` five of
eight pieces do. The contract's "one signal" promise was vacuous on the fixtures
this spec cites most, and that is now stated honestly with **sandbox observation
4** carrying the judgement into Phase 1.

**The lesson for the next reviewer dispatch:** AR-2's charter does not reach
design, so design added after AR-1 has no gate unless one is asked for.

### 1b. Owed — nothing here blocks, but three things were left open by AR-1

- **Whether the third route to arrival state (c) deserves different copy.**
  "Nothing to ask about this program" is true of an empty file and arguably
  false of a well-formed function declaration. The must-not-distinguish rule
  currently forbids fixing it, so it needs re-asking rather than editing.
  **Trigger: Phase 1, when the empty state is rendered.**
- **`data-socratize-overview` is a third name for the shelf**, following neither
  the upstream-name convention nor the glossary. Renaming an attribute is a
  contract change. **Trigger: the next DOM-contract change.**
- **The fixture recipe lives in this file, which is on a pruning path.** README
  § What a pick resolves points here for the runnable form, and
  `.planning-handoffs/` is transitional scaffolding. **Trigger: before this
  directory is pruned — move the recipe into `DOCS.md` or land it under
  `tests/`.**

### 1c. NOT OWED — the history of item 1a, kept for one reason

⚠ **There is NO trigger here and nothing to run.** Item 1a is discharged; this
subsection exists only so the record of _how_ is not lost, and a cold reader who
reaches it should read it and move to item 2.

The `ar-1` dispatch **failed three times before it succeeded** — every failure
at turn one to a transient API error, twice before the reviewer read a single
file. It was recorded as owed rather than skipped, on the rule that a reviewer
dying repeatedly is a harness failure and never a verdict. The fourth attempt
returned PAUSE and found the defect in § Owed 1a.

**That is the transferable part: three dead dispatches in a row are not evidence
that a review is unnecessary.** Had it been dropped after the second, the picked
mark's fourth case would have gone into Phase 1 unrecorded.

For the record, the five questions it was asked: is D1's three-clause set
complete, or is there a fourth case a learner reaches? Does
`## What a pick resolves` belong in the README or in `DOCS.md`? Is the
out-of-level § Edge cases entry's recorded ground right, and its consequence
stated plainly? Do the README and the twin tell one story? And is the
`-element`-not-`-piece` naming clause sound or rationalizing? Its answers, in
order: **no, a fourth case exists** · right artifact, wrong home for the recipe
· **ground wrong, consequence honest** · not yet, and the gap had moved to
arrival states · name sound, stated ground unsound.

### 2. Owed upstream — a statement-level analyzer for `ForStatement`

**Trigger: not this workstream's to fix**; it lives in
`lib/questioning/socratizing/analyzers/`, which this campaign must not touch.
Named so it is not rediscovered as a socratize defect. At mothball, `while` and
`if` each carried four or five whole-statement questions and an ordinary `for`
loop carried **none**, so its header and braces resolve nothing and half the
loop is inert. It is the single change that would most improve this lens's
surface on ordinary beginner code. Recorded at README § Future direction.
**Re-check with the wake-up checklist's item 8 before acting.**

⚠ **The claim is "no _comprehension_ analyzer covers `ForStatement`", not "no
analyzer anchors there".** The catalog **can** anchor to a `ForStatement` —
`caution/assignment-in-condition` does, on a defect-shaped loop. An earlier
revision of this document and of `7075ce09`'s commit body both state the
categorical version, which is **false**; the README carries the corrected one
and wins (§ When documents disagree).

### 3. Owed upstream — a per-question title in the engine

**Trigger: the first sandbox checkpoint that judges the tab strip unusable.**
`CodeQuestion` carries no phrase a learner can read, which is why the strip
degrades to numbering and why eight co-anchored questions all read `clarity`.
Recorded at README § Future direction.

### 4. Owed — retire the campaign's own superseded socratize canon

**Trigger: the condition is already met, and this is inherited from the Stage-4
handoff rather than raised here.** That handoff's closing line: _"When the lens
lands with its own README/DOCS carrying the interaction contracts, the
lens-ddd/socratize copies and SPEC's Socratize sections retire per SPEC's banner
— execute that promotion or explicitly hand it forward."_ The lens now has both.
**Handed forward, not executed.** The affected files are
[`lens-ddd/socratize/`](./lens-ddd/socratize/) (three annotated byte-copies, all
stale against the lens region) and [`SPEC.md`](./SPEC.md)'s Socratize sections —
⚠ whose `applicability` ruling is **overridden** by ruling 1 in three places and
is actively misleading to a reader who finds it first. This is shared campaign
canon covering `quiz` as well, so **check with the `quiz` workstream before
pruning**.

### 5. Parked — three sandbox observations owed at Phase 1's first checkpoint

Recorded in the README's § The lens object, under its **How it reaches a
learner** bold lead-in — ⚠ not a heading, so a `§`-scoped search misses it —
with the measured expectation each tests:

1. **Pick the `0` in `d.length > 0` on the `getData` program** — offset 36.
   Expect **eight** tabs, every one labelled `clarity`. Is the strip usable, or
   eight identical doors?

   ⚠ **Use `getData`, not the "nine-line program" the README's observation
   names.** That program was never committed, and the README's § What a pick
   resolves now records that `getData` **reproduces its load-bearing findings
   exactly** — the `if`/`else` at `[21,95)`, the single character at `[36,37)`,
   offset 36 resolving eight questions with every `category` `clarity`, and the
   5/2/1 `controlFlow`/`operators`/`data` split [all measured 2026-09-16]. The
   observation is fully reproducible; only that program's whole-program totals
   and its 139-offset distribution table are orphaned, and this observation
   needs neither.

2. **Load `const x = 1;`.** Expect the program drawn, **no shelf**, no panel and
   **no** empty notice — arrival state (b), the common case on short programs.
   Does the surface read as broken?
3. **Load any program and look before pressing.** Does un-colorized code read as
   pressable, or as a screenshot?

⚠ **No 🔍 sandbox checkpoint fires in Phase 0** — nothing renders. These are
Phase 1's, and they are the content Phase 0 owed it.

### 6. Parked — the keyboard walk's population (a Phase-1 design choice)

A single-stop roving walk is the pattern and transfers from `quiz`; what does
not transfer is **which sequence it steps through** — the input elements this
lens draws, the classified tokens the sibling walks, or the questions in source
order. All three oblige the partition to carry model indices, which it does.
Recorded at `DOCS.md` § Out of scope and `ux/user-journeys.md` Journey 6.
**Present it; never decide it here.**

### 7. Parked — the ARIA floor

The DOM contract specifies `role="tablist"`, `role="tab"` and `aria-selected`
and stops there: no `role="tabpanel"`, no `aria-controls`, no id linkage, no
roving `tabindex`, no announcement when a panel opens, and **no announcement for
the picked span** — `aria-current` does not fit a multi-element selection.
Deferred, not forgotten: when an announcement lands it is contracted **with its
text**, per the rule `quiz` states for its own live region.

### 8. Parked — `disclosure: 'all'`, and the figure the ruling's ground overstates

The human ruled it stays defined-only (2026-09-11 (a)) and that ruling stands. ⚠
**One figure for whoever re-opens it**, recorded at `DOCS.md` § Decisions: the
recorded ground calls building it "a second full render path", and on this shape
it is not one — the mode is the revealed depth defaulting to the rung count, and
the existing cap and escalation flag already produce the contracted behaviour.
**A default, not a branch.** Re-opening it also re-opens the persona-document
question, which is why it is parked rather than cheap.

### 9. Phase 2, when Phase 1 is done

Registration in `built-in-lenses.ts`, and the module's own stylesheet.

## Operational recipes (assume nothing is running)

**Nothing from this workstream is running.** No dev server was ever started for
it — Phase 0 renders nothing, so no 🔍 checkpoint ever fired and no browser was
ever opened. No watcher, no background task. The only long-lived processes it
created were `ar-1`, `ar-2` and `ar-5` subagents; all have ended.

⚠ **Two dev servers WERE running at the mothball and neither is this
workstream's** — a `docusaurus start` on `:3000` and a `vite` sandbox config
that had been up since 1 September, both peers'. They were deliberately left
alone. If you find them still up at wake-up, they are still not yours.

**Every scratch and probe file this workstream wrote is gone, deliberately.**
They lived in a session scratchpad under `/private/tmp/claude-501/…/scratchpad/`
which does not survive between sessions. Their disposition:

| what                                                                      | disposition                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the fixture probes (`fixtures.mjs`, `forloop.mjs`, `c3.mjs`, `f1.mjs`, …) | **promoted** — their outputs are the fixture table in README § What a pick resolves and the facts in § The measured engine facts; the runnable form is § Operational recipes' recipe. Nothing is lost that the recipe cannot re-derive |
| the commit-message drafts (`fix-msg.txt`, `archive-msg.txt`, …)           | **promoted** — each is now a commit body, which is the immutable record                                                                                                                                                                |
| `ar1-probe*.mjs`, `probe*.ts`                                             | **not this workstream's** — written by the `ar-1` and `ar-5` reviewer subagents while they ran                                                                                                                                         |

⚠ **One untracked stray sits in the repo root and is NOT this workstream's:**
`scanme-frames.tmp.cjs`. It predates this session and belongs to the `scanme`
peer. Do not clean it up on this workstream's behalf.

**Run the engine without writing a file** — this is how every fixture number was
produced, and how to re-derive them:

```bash
cd /Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula
printf '%s\n' \
  "import embody from '$PWD/src/lib/study-lenses/embody/index.js';" \
  "import analyze from '$PWD/src/lib/study-lenses/lib/questioning/socratizing/analyze-micro-decisions.js';" \
  "const src = 'const x = 1;';" \
  "const e = embody(src); const r = analyze(e);" \
  "const qs = r.ok ? r.questions : [];" \
  "const els = e.facts.tokens.value?.inputElements ?? [];" \
  "const inner = (off) => qs.filter(q => q.nodeType !== 'Program' && q.location.start <= off && off < q.location.end);" \
  "console.log('els', els.length, 'qs', qs.length, 'dead', els.filter(el => inner(el.start).length === 0).length);" \
| ./node_modules/.bin/esbuild --bundle --format=esm --platform=node --loader:.ts=ts \
    --alias:@utils=$PWD/src/lib/utils --log-level=error --outfile=/dev/stdout \
| node --input-type=module
```

⚠ `$PWD` must be interpolated — a relative specifier does not resolve through an
stdin bundle. Both imports are **default** exports.

⚠ **The field names, because this document's prose does not use them.** A
question is a `CodeQuestion`: its anchor is `question.location` (**not**
`.anchor` — that is this document's and the README's prose word), its prompts
are `question.questions[]`, each with `.register` (the rung), `.text` and
optional `.hints`; the label the tab strip draws is `question.category`; and the
whole-program mark is `question.nodeType === 'Program'`. Guessing `.prompts` or
`.anchor` is the first thing that breaks a fresh probe.

⚠ **That recipe prints three of the fixture table's six columns.** For `floor`
and `most`, replace the last line with:

```js
const counts = els.map((el) => inner(el.start).length);
const live = counts.filter((n) => n > 0);
console.log(
	'els',
	els.length,
	'qs',
	qs.length,
	'dead',
	counts.filter((n) => n === 0).length,
	'floor',
	live.length ? Math.min(...live) : 0,
	'most',
	live.length ? Math.max(...live) : 0,
);
```

**Per-file quality checkpoints** — repo root, relative paths:

```bash
./node_modules/.bin/eslint <file.ts>
./node_modules/.bin/markdownlint-cli2 --no-globs "<file.md>"
./node_modules/.bin/prettier --check <files>
```

⚠ **Never pass a bare file argument to `markdownlint-cli2` without
`--no-globs`** — a repo hook blocks it, because a bare argument merges with the
repo-wide config globs and lints hundreds of files.

**Commit form** (one invocation, pathspec both sides):

```bash
git add <explicit paths> \
  && git diff --staged --name-only \
  && git commit --no-verify -F <message-file> -- <the same explicit paths>
```

**Spawn the reviewers by name and pass no `model` parameter** — the pins live in
the `ar-N` agent frontmatter. Pass file paths and the SHA list, never pasted
contents. A completed `ar-N` is **resumable** via `SendMessage` to its agent id,
which is how AR-2's three rounds and AR-5's second run were driven; a fresh
spawn loses the reviewer's accumulated context and re-reviews from zero.

## Absorbed and tombstoned

Six home-directory plans were this workstream's. All are absorbed here and
overwritten with tombstones carrying their own recovery command. ⚠
**Home-directory plans are not version-controlled**, so the four that carry
argument were committed to the repo verbatim at `e0f586b1` **before** being
tombstoned — the recovery commands resolve to real objects rather than promising
something that was destroyed. **Deleting the tombstones is the human's**; the
repo forbids agent-side file removal.

| tombstoned file                                 | disposition                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-4-socratize-lens-handoff.md`             | **adapted** — the campaign frame, the direct-`analyzeMicroDecisions` rule and the un-colorized promotion survive; its `twin-doc: none`, its `facts.ast.ok` gate, its `itemsAt` naming, its named-open span-pick question and its Q14 sandbox candidates are **dropped as overturned or stale**. ⚠ Its carry-forward obligation is **live** and is § Owed item 4 |
| `you-will-build-the-drifting-crown.md`          | **adapted** — the ten rulings and the AR-1 record are copied here; the pre-AR-1 plan body below its ⛔ banner is **dropped as discharged**                                                                                                                                                                                                                      |
| `you-are-opening-step-warm-horizon.md`          | **adapted** — D1–D7 survive in `d0be1a0b`'s body and above; its execution order is **dropped as discharged**, and ⚠ its Mermaid diagram is the **pre-AR-2** one and must not be copied                                                                                                                                                                          |
| `LAUNCH-socratize-0.3.md`                       | **absorbed verbatim** — its reading order, settings line and hard constraints are § The resumption prompt and § DURABLE                                                                                                                                                                                                                                         |
| `you-will-build-the-drifting-crown.md.body.tmp` | **dropped, not archived** — 425 of its 426 lines were identical to the archived drifting-crown file                                                                                                                                                                                                                                                             |
| `RESUMPTION-socratize-phase0.md`                | **dropped, not archived** — a stale extract sharing 91 of 142 lines with the same file, whose headline claim has been false since `d0be1a0b`                                                                                                                                                                                                                    |

**Not tombstoned, and pointer-only** — these live durably and are not this
workstream's alone to prune:

- [`SPEC.md`](./SPEC.md) — the campaign canon. ⚠ Its `applicability` ruling is
  **overridden** by ruling 1, in three places. See § Owed item 4.
- [`LIBRARY-CONTRACTS.md`](./LIBRARY-CONTRACTS.md) ·
  [`LOSS-LEDGER.md`](./LOSS-LEDGER.md)
- [`lens-ddd/socratize/`](./lens-ddd/socratize/) — three annotated byte-copies
  of the quarry's Phase-0 spec. ⚠ **All stale against the lens region**; history
  only. See § Owed item 4.
- [`archive-2026-09-16/`](./archive-2026-09-16/) — the four tombstoned plans,
  verbatim. **Droppable**; it exists for recoverability, not reference.
- `~/.claude/plans/you-will-build-the-fuzzy-cosmos.md` and
  `quiz-lens-phase1-launch.md` — the **`quiz` peer's**, untouched.

## Navigation

- The module:
  [`README.md`](../../src/lib/study-lenses/lenses/socratize/README.md) ·
  [`DOCS.md`](../../src/lib/study-lenses/lenses/socratize/DOCS.md) ·
  [`types.ts`](../../src/lib/study-lenses/lenses/socratize/types.ts)
- The twin:
  [`ux/user-journeys.md`](../../src/lib/study-lenses/lenses/socratize/ux/user-journeys.md)
  ·
  [`ux/wireframes.md`](../../src/lib/study-lenses/lenses/socratize/ux/wireframes.md)
- The engine:
  [`socratizing/README.md`](../../src/lib/study-lenses/lib/questioning/socratizing/README.md)
- Governance: [`DEV.md`](../../DEV.md) ·
  [`AGENTS.principal.md`](../../AGENTS.principal.md)
