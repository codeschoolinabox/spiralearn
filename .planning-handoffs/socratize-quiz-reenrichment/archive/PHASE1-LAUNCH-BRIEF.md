# Quiz lens — Phase 1 launch prompt

> Everything below the rule is the launch prompt. Copy it as the first message
> of a fresh session.

---

You are opening **Phase 1 of the `quiz` study lens** — Stage 5 of the
socratize-quiz-reenrichment campaign, and the last unbuilt stage in it.

**Root the session at
`/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`
— not a parent — or the `ar-1`…`ar-5` agents will not resolve. Verify in your
first minute.**

## Read, in order (point, don't restate)

1. **Governance first.** `CLAUDE.md` is a router: check your own model id
   against its qualifying list and read the ONE matching file —
   `AGENTS.principal.md` or `AGENTS.md`. Then `DEV.md` sections on demand. Read
   this before any mission brief, including this one.
2. **`src/lib/study-lenses/lenses/quiz/LOSS-LEDGER.md` — read it FIRST among the
   module's documents, and read it whole.** It is not a formality: it holds the
   excision inventory by test title, a second-pass table of structural
   constraints with their homes, the list of claims that CHANGED from the prior
   architecture, and a disclosure that its own first acceptance sweep certified
   itself while an artifact was missing.
3. **`lenses/quiz/README.md`, `DOCS.md`, `types.ts`** — the contract, the
   sketch, the domain model. `DOCS.md` is the structural target your Refactor
   step is held against.
4. **`lenses/quiz/ux/user-journeys.md` and `ux/wireframes.md`** — the user twin
   (`twin-doc: user`). The wireframes carry the undrawn arrangement questions
   your 🔍 checkpoints in wave 3 must actually answer.
5. **The prior architecture, READ-ONLY, never modified:**
   `src/lib/study-lenses--deprecated-architecture/lenses/quiz/` — `core.ts`,
   `index.tsx`, `types.ts`, `quiz.css`, and `lib/`. This is what you are
   porting.
6. **Campaign canon:** `.planning-handoffs/socratize-quiz-reenrichment/SPEC.md`
   § Quiz port and § Execution mode, and `LIBRARY-CONTRACTS.md`'s `[S5]`
   clusters — already promoted into the module's docs, so read them to check the
   promotion rather than to learn the contracts.

## What is already done, and must not be redone

**Phase 0 is committed at `3dea9800`** and approved at the human gate: the
README with its glossary, the `ux/` twin, `types.ts`, the `DOCS.md` sketch, the
loss ledger, two throwing stubs (`core.ts`, `index.tsx`), eight transported
oracle files, and two authored test files. AR-1 ran four rounds and AR-2 three.
**Do not re-open those contracts.** If you believe one is wrong, that is a
finding for the human, not an edit.

## The oracle, and the one rule that governs it

Eight files in `lenses/quiz/tests/` carry the suffix `.oracle-staged`. **That
suffix makes them invisible to vitest, tsc and eslint** — which is the entire
mechanism. Each carries a three-line header naming its source path, its blob
SHA, and its rewire class.

**Un-staging is dropping the suffix** — `git mv <file>.oracle-staged <file>` —
which is what makes the file visible to all three toolchains at once. Do it one
file per unit, never in a batch.

**A red oracle test is UNDERSTOOD, never "fixed".** These pin behaviour that was
already tested; you are re-greening them, not authoring them. When one fails,
the question is what it protects — `LOSS-LEDGER.md` and the prior architecture's
own files answer that — not how to make it pass.

⚠ **The surviving `build-quiz` assertions keep their titles but not their
bodies.** Nine optional-chain reads and nine empty-array fallbacks remain across
**seven** call sites. There are four `.every()` checks, but **three are already
guarded** by an earlier non-empty assertion in the same `it` — **exactly one is
unguarded** and goes vacuous over an empty array: the check that every admitted
question anchors to a classified element
``[measured: guards at lines 23, 29, 65; `.every()` at 35, 39, 70, 97 — only 97 is unguarded]``.
⚠ An earlier draft of this prompt said "four", escalating its own source's "at
least one"; do not go hunting for three guards that already exist. The
derivation now **throws**. `U1` owes each surviving assertion a re-read against
that contract. This is recorded in the ledger's oracle section.

## The waves

The type-defined DAG the human approved. Serialize only where a type edge forces
it.

**Wave 0 — the gate seam. Serialized; nothing else may start.**

- `U0a` — move **only** `assemble-parse-facts.ts` out of
  `orchestrate/lib/validating/` into a new leaf under
  `src/lib/study-lenses/lib/` whose subject **is** the projection. ⚠ **The scope
  is smaller than it looks and this was measured:** the eslint zones in
  `eslint.config.mjs` bar only `<subsystem>/lib/**`, and `ParseFacts` +
  `UnresolvedReference` are declared in `language-levels/types.ts` — a subsystem
  **top-level** file — so `lenses/` can already import them. Leave the types
  where they are. The orchestrator re-imports the moved function; its test moves
  with its subject. Verify `orchestrate/derive-study.ts` is the only runtime
  call site before moving. ⚠⚠ **SETTLE THIS BEFORE YOU MOVE ANYTHING — it is a
  genuine conflict with no ruling on record, and it bites in your first hour.**
  The moved function type-imports `UnresolvedReference` from
  `language-levels/types.ts`. But `src/lib/study-lenses/lib/README.md` opens
  _"Nothing here knows the package's domain — no lifecycle phases, **no
  levels**, no lenses"_, and its one recorded widening is scoped to **embody's**
  structural fact-types only. So a new leaf that leaves the types where they are
  **imports the language-levels region**, which that charter does not permit.
  Leaving the types put and moving the function are individually right and
  jointly blocked. **Put it to the human rather than choosing: either the leaf
  tier's charter widens, or the types move after all, or the seam lives
  somewhere neither document forbids.**

  ⚠ **The amendment is owed at SIX sites or more, not two — and an earlier draft
  of this prompt said two because it greped for the old sentence's words, which
  is the exact mistake the hard constraints below forbid.** Two sites go false
  because they say assembly is _the caller's_ job: `language-levels/DOCS.md` §
  Out of scope and `language-levels/jej/README.md`. **Four more go false because
  they claim `orchestrate` OWNS the assembly** — the stronger claim, and the one
  that actually blocks the move: `orchestrate/README.md` § Derivations this
  region owns (_"assembled **here**, once"_),
  `orchestrate/lib/validating/README.md` (its opening line **and** its whole
  `## One assembly per settle` section), `orchestrate/lib/validating/DOCS.md`
  (the data-flow prose and its mermaid node), and `orchestrate/DOCS.md` (prose
  plus a mermaid edge label). **Grep before you move, do not trust this list
  either** — it was itself produced by a review, not by exhaustion. Whichever
  way the conflict above is settled, this is a two-tier trigger: draft it, do
  not land it, present it.

  ⚠ **A new leaf is not just a file.** `lib/README.md` requires every leaf to
  state its own contract in its own directory; all eight existing leaves carry a
  `README.md` and most a `DOCS.md`, and each is a bullet in the parent. So `U0a`
  also owes a README, probably a DOCS, and **an edit to `lib/README.md` itself —
  which is another tier-contract touch**. Size the unit accordingly.

  ⚠ **Two test files touch the moved function, not one.** Its own suite moves
  with it; `orchestrate/lib/validating/tests/create-memoized-validate.test.ts`
  stays put and calls it — **26 call sites, 27 occurrences including the
  import** `[measured]` — so its import needs re-pointing. And the function's
  return type `AssembledParseFacts` is declared in
  `orchestrate/lib/validating/types.ts`, which stays — decide whether the leaf
  re-declares it, returns `ParseFacts | null` bare, or something else.

- `U0b` — `core.ts`'s `applicability`, un-skipping the gate rows in
  `tests/core.test.ts` **one at a time**. ⚠ **"The gate cluster" is THREE
  describes, not one — 12 rows total**: _serves a program it can ask trustworthy
  questions about_ (4), _declines what it cannot answer trustworthily_ (5), _is
  cheap to call and says nothing_ (3). At `ceremony: full` that is twelve AR-3
  runs and it is wave 0's largest single cost; size it before you start, and see
  the ceremony note for whether AR-3 binds at all.

⚠ **The wave order below was CORRECTED after the Phase-0 gate, by the
context-free handoff validation. Do not use any earlier copy of it.** The
original grouped five "pure leaves" in parallel on the grounds that their
_implementation_ files have no cross-edges. That is true and it is the wrong
graph: **the ORACLES carry edges the implementation files do not**, and the
oracle is what you must green. Measured over `tests/*.oracle-staged`:

| oracle         | imports from `../`                                                                       |
| -------------- | ---------------------------------------------------------------------------------------- |
| `pending`      | `lib/pending.js`, `types.js` — clean                                                     |
| `grade-ranges` | `lib/grade-ranges.js` — clean                                                            |
| `anchors`      | `lib/anchors.js`, **`lib/build-quiz.js`**                                                |
| `grade-option` | `lib/grade-option.js`, **`lib/build-quiz.js`**                                           |
| `decorations`  | `lib/decorations.js`, **`lib/build-quiz.js`**                                            |
| `mastery`      | `core.js`, **`lib/build-quiz.js`**, **`lib/grade-option.js`**, **`lib/grade-ranges.js`** |

So the derivation is not the _last_ leaf, it is the **first**, and the mastery
fold is not before it but after all of them.

**Wave 1 — the derivation. Serialized; it unblocks everything below.**

- `U1` `lib/build-quiz.ts` — the classified stream projected **from the facts**
  (no re-parse), no gate, and a return that **throws** rather than being
  nullable. ⚠ This is the unit that owes the oracle re-read described above.

**Wave 2 — five pure leaves, in parallel.** Now genuinely independent: no shared
file, no registration order, and each oracle's only remaining `../` edge is its
own unit plus the derivation wave 1 just landed.

- `U2` `lib/pending.ts` · `U3` `lib/anchors.ts` · `U4` `lib/grade-option.ts` ·
  `U5` `lib/grade-ranges.ts` · `U6` `lib/decorations.ts`

⚠ Their implementation files also import `lib/classifying/types.js` and the
shared `@utils/freeze-in-place.js` — neither is a unit and neither serializes
anything, but the "imports only its own types and quizzing" claim an earlier
draft made was not accurate.

**Wave 3 — `core.ts` completed. Serialized on that one file.**

- `U7a` `core.ts`'s `config` factory, un-skipping `tests/core.test.ts`'s
  `describe('the configuration factory')` — **five rows**. ⚠ An earlier draft
  assigned this to no wave at all; `core.ts` ships **three** throwing stubs and
  the DAG covered only two. A released lens must not carry a throwing `config`.
- `U7b` `core.ts`'s mastery fold, including earned propagation. Its oracle
  depends on the derivation **and** on two graders, so it cannot precede them.

**Wave 4 — the component. 🔍-bearing, so it NEVER fans out** — it runs in the
orchestrating session, where checkpoint continuity lives.

- `U8a` — mount, the read-only un-colorized drawing, pick, panel, and the panel
  gesture's grading, plus `quiz.css`. 🔍: _black-on-white source at a running
  dev server; click an identifier and that element marks while a panel opens;
  answer and a verdict appears._
- `U8b` — tabs, the answer phase, staging, confirm, the two mastery channels,
  and earned credit. 🔍: _select a code-gesture tab and the program arms with no
  click in it; a stray click on whitespace does nothing; Confirm grades; a
  correct sameness gesture deepens the mark on every element sharing the group._
- `U8c` — un-skip `tests/mastery-durability.test.tsx`, the one behaviour the
  prior architecture left unpinned.

⚠ **`component.test.tsx.oracle-staged` spans two units, and a suffix can only be
dropped once.** `U8a` un-stages it whole and **accepts that `U8b`'s assertions
are red across the unit boundary** — the deliberate exception to the
one-file-per-unit rule above, because splitting a transported 845-line oracle
would break its header's claim to be a quarry blob plus enumerated rewires.
Record the expected red set in `U8a`'s commit body, so the next reader knows
which failures are scheduled rather than new.

**Wave 5 — Phase 2. ⚠ ASK THE HUMAN WHETHER THIS SESSION RUNS IT.** Waves 0–4
are Phase 1 and are unambiguously yours. Wave 5 is Phase 2: registration is
human-gated, and AR-5 plus the push prompt close the **campaign** rather than
the phase. Do not assume either way.

- `U9` — repoint `src/pages/quiz-preview.tsx` at the greenfield lens and
  greenfield embody, and refresh its stale prose. ⚠ **No greenfield precedent
  exists** — no page under `src/pages/` imports `study-lenses/lenses/` or
  `study-lenses/embody/` today. Expect real friction; do not size it as a
  rename.
- `U10` — registration in `orchestrate/lib/composing/built-in-lenses.ts`. **A
  Phase-2 obligation and human-gated.** ⚠ A lens that is injected **and**
  registered puts one name on the roster twice and joining throws. The label
  `'answer for each element'` must survive `has-machine-vocabulary` in that
  module's own test.
- **AR-5** over the campaign's **SHA list** — never a range; `main` has no
  upstream here. Then stop at the push prompt.

## Hard constraints

- **The prior architecture is READ-ONLY.** Copy from it; never modify it.
- **This tree is shared and it moves under you.** HEAD advanced three times
  during Phase 0 alone. Re-measure every baseline at session start and again at
  each gate. Stage explicit paths; scope reviews with `-- <your-paths>`. **Never
  `git add -A`.** Never push, amend, branch, or rebase.
- **Peers are working in adjacent modules right now, and the list below is stale
  the moment it is written.** ⚠ **Do not trust it — run
  `node scripts/repo-facts.mjs` and treat every `M` and `??` it reports as
  foreign until proven otherwise**, which is exactly the heading it files them
  under. At handoff the live ones were `lenses/spellme/`, `evaluators/`,
  `lib/local-llm/` and **`orchestrate/`** (see the baseline note above);
  `lenses/socratize/` had just been **committed** and was clean, so the sibling
  stage is done rather than in flight. `scanme-frames.tmp.cjs` at the repo root
  is untracked litter, not yours, and the destructive-command hook blocks
  removing it — leave it.
- **Node is v20.11.0, below `engines >=22.11.0`.** vitest runs anyway; use
  `./node_modules/.bin/*`.
- **cspell is RETIRED.** Do not add a `cspell:` pragma to any file, and do not
  treat its absence as breakage.
- **_armed_ is reserved for the program; a tab is _selected_.** The two invert
  in the default case, which is why the reservation exists — see `README.md` §
  Glossary. Honour it in code, comments and commit bodies.
- **Every scripted edit asserts that it fired.** ⚠ This campaign's one recurring
  defect was documents describing content they did not carry: a diagram that
  lived only in a plan file, then a replace that silently matched nothing over a
  reflowed paragraph and reported success. Asserting caught two further silent
  no-ops immediately. When a _word_ is reserved or a _rule_ changes, grep the
  whole module for the rule's other statements — not for the old sentence's
  words.

## Ceremony and gates

The human set **`ceremony: medium`** for Phase 0 (answered as "mid"). **Ask them
for Phase 1's level; do not inherit it and never state it yourself.** At
`medium` the gates are AR-1 and AR-5; no level removes AR-5. ⚠ **AR-3 and AR-4
are not live until the human sets the level** — an earlier draft said they
"become live regardless", which contradicted the instruction to ask in the same
sentence. `U0b` says "AR-3 per un-skip" because that is what `full` would
require; **if the human holds Phase 1 at `medium`, that line does not bind.**
Settle the level before wave 0, not during it.

Gates per increment — ⚠ **prefer `./node_modules/.bin/<tool>` throughout; `npx`
has resolved an out-of-repo binary in this repo before and lied about the
result**: `eslint <file>` exit 0 · `markdownlint-cli2 --no-globs "<file>"` → 0
errors · `prettier --check` · `tsc --noEmit` with **0 under `lenses/quiz`** ·
`vitest run --project unit src/lib/study-lenses/lenses/quiz` reading **all
three** summary lines, because an unhandled error fails a file while every named
test reports passed.

⚠ **Prettier is the one tool the `.oracle-staged` suffix does NOT hide from**,
so `prettier --check` over a directory glob **errors** with "No parser could be
inferred" on all eight. Check by extension, not by glob — the repo's own
`format:check` script is safe because it globs explicit extensions.

⚠ **The whole-repo baseline is not green, it is not yours to fix, and its size
MOVES.** Measured three times inside one hour while this handoff was being
written it went **8 → 9 → 10 failing files**, because peers are committing into
this tree continuously. **Do not carry a number from this document. Measure it
yourself before your first edit and treat that run as your baseline.**

```bash
./node_modules/.bin/vitest run --project unit
```

The **foreign regions** are stable even though the count is not: `scripts/`,
`src/lib/embody/` (the legacy tree),
`src/lib/study-lenses--deprecated-architecture/`, `src/plugins/`, and — ⚠ **the
one that will mislead you** — `src/lib/study-lenses/orchestrate/`, which is
**live-red from a peer's in-flight orchestrate-ux work**. Two of its test files
were failing at handoff: `orchestrate/rail/tests/derive-caption.test.ts` and
`orchestrate/tests/index.test.tsx`.

**That matters because your very first unit edits `orchestrate/`.** A red
`orchestrate/` test after `U0a` is far more likely to be the peer's than yours —
compare against your own baseline run before concluding anything, and never
"fix" a peer's red test.

Your gate is **zero NEW failures against the baseline you measured**, plus zero
failures inside `lenses/quiz/`.

## First actions

1. Read your governance file per the router.
2. `git rev-parse HEAD` and `node scripts/repo-facts.mjs` — record both; they
   supersede every number in the plan file. ⚠ **`repo-facts.mjs` reports node,
   tsc, markdownlint, HEAD and dirty files — it does NOT run vitest**, so the
   one baseline that moved fastest is the one it cannot supersede. Run
   `./node_modules/.bin/vitest run --project unit` separately and record that
   too.
3. Read `~/.claude/plans/you-will-build-the-fuzzy-cosmos.md`'s **RESUMPTION
   POINT only**. ⚠⚠ **The rest of that file is the Phase-0 plan and THREE of its
   sections are SUPERSEDED by this prompt, none of which marks itself stale:**
   - **§ Phase 1 shape — named, not executed** carries the **OLD wave list, in
     the same `U1`…`U10` namespace**, where `U1` is `lib/pending.ts` rather than
     `lib/build-quiz.ts`. ⚠ It is titled "Phase 1 shape" and is therefore the
     first place a session opening Phase 1 will scroll to. **The wave table in
     THIS prompt binds**; every `U` label over there means a different unit.
   - **"Human rulings made during planning" ruling 3** says the projection is
     promoted into `lib/screening/`. Narrowed after measurement — `U0a` binds.
   - **§ The gate seam** carries a table that moves the types too. Same.

   ⚠ One thing there is **NOT** superseded despite sitting below a "superseded
   above" heading: § FIX ROUND APPLIED records the human's actual ruling that
   only the FUNCTION moves and the types stay. That ruling stands; what has no
   ruling is the charter conflict it creates — see `U0a`.

4. Confirm `3dea9800` is still an ancestor of HEAD and that `lenses/quiz/` is
   clean.
5. **Ask the human for Phase 1's ceremony level.**
6. Enter plan mode and plan wave 0 only. Do not plan the whole campaign.
