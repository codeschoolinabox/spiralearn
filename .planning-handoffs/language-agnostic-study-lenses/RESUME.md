<!-- SUPERSEDED 2026-09-16 — absorbed into TRACK-A-LAUNCH.md beside this file.
Every still-binding finding (§ 4 seams, § 5 corrections, § 7 human decisions, § 8
SICP findings, § 10 open decisions) was carried there or into the Track B brief;
the falsification gate in § 1 was CLOSED by the human on 2026-09-16 (SICP Scheme
is chosen). This file was never committed; it is kept as the record of the
2026-09-15 exploration. Deletion is the human's (the repo forbids agent-side rm). -->

# SUPERSEDED — launch from TRACK-A-LAUNCH.md

# RESUMPTION POINT — language-agnostic study-lenses + SICP Scheme

> **State at pause:** design exploration COMPLETE. **Zero commits, zero edits,
> nothing executed.**
>
> **Context-free validated over FIVE rounds, 2026-09-15; twelve must-fix
> findings applied.** Every repo-grounded claim below was verified by a fresh
> agent with no session context: all counts, every file path, every line
> citation, every quoted string, and every `[measured:]` tag re-run verbatim. ⚠
> **Two things were NOT validated** — § 8's SICP subject-matter claims (chapter
> dependency structure, §4.1 as the hub, `do` as a macro over named-`let`, the
> tail-call requirement) and § 11's fidelity sketches. Those are book and
> language knowledge, not repo facts. **Treat them as the author's reading, not
> as measurement.** § 9 quarantines the external claims that most needed it.

---

## 1. What the next session does FIRST — and why it is not Phase 0

⛔ **Phase 0 is gated shut.** `LISP-LENSES-BANKED.md` § 7 #6 records a human-set
gate: _"Run the one-snippet falsification test (tiny-Lisp vs Pyret vs
constrained-JS, real intended entrant) **before any Phase 0**."_ It has not been
run.

So the next session's job is **not** to open Phase 0. It is to:

1. **Put the falsification gate to the human**, with a SICP §1.x exercise added
   as a fourth contender beside tiny-Lisp, Pyret and constrained-JS.
2. **Propose the artifact home** (§ 6) and get it approved. This comes _before_
   the settings line, not after: kind-of-work is _"derived from the path"_
   (`AGENTS.principal.md:865`), and this is the question that settles the path.
3. **Ask for the campaign-scoped settings** — `ceremony` (the human's;
   `AGENTS.principal.md:866`: _"You never state `ceremony`"_), plus the two you
   state yourself: kind-of-work and prospective/retrospective. ⚠ **Do NOT ask
   `twin-doc` here.** It is _module_-scoped and governance puts it at step 0.2 —
   `AGENTS.principal.md:868-871`: _"asked of the human **at Phase 0 step 0.2** …
   **Outside Phase 0 nothing is asked**."_

Only after all three does Phase 0 open, in `DEV.md`'s unconditional artifact
order: **0.1 README → 0.2 the twin ask → AR-1 → 0.3 types.ts + DOCS.md sketch +
skipped tests → AR-2 → review → commit → human gate.**

⚠ **That chain is drawn at `ceremony: full`.** `DEV.md`, the sentence beginning
_"The chain above draws the gates at `ceremony: full`"_: _"Which of AR-1 and
AR-2 actually fire is set by the declared level — each `### AR-N` section's
**Skip:** line carries that caveat."_ The artifact _order_ binds
unconditionally; the gate _set_ does not, and is unknown until the ceremony ask
is answered. (Cited by quoted words, not line number: `DEV.md` moved +24 lines
in two days on a previous campaign — memory
`feedback_line_citations_decay_in_handoffs`.)

This is a **design-ahead unit** (`AGENTS.principal.md § Context Discipline`,
_"Design ahead → always fresh"_), so it belongs in a fresh session on the
strongest available tier.

## 2. Required reading, in order

1. `CLAUDE.md` → the AGENTS file your model id routes to → `DEV.md` on demand.
   **Governance chain before mission briefs.**
2. **`.planning-handoffs/computational-thinking/TAKE-1-RULINGS.md`**
   (2026-09-11) — it says _"Read this before `RESUME.md` in this directory"_
   (that file only; it never mentions the banked doc). Read it before both
   anyway: it is two days newer than the banked doc and it rules on the same
   subject. It carries the human ruling that _is_ this campaign's § 7.3:
   > _"We can drop the linear ruling, it doesn't work anymore. now I see
   > different spokes from a central computational thought."_ ⚠ That campaign
   > has **three open AR gates** (AR-1 PAUSEd twice and never re-verified; AR-2
   > never ran; AR-5 never ran) and an **ungoverned-commit** problem. Its
   > recorded gate set is the **docs-only precedent**, which `DEV.md` itself
   > calls _"a precedent, not a ruling"_. Do not inherit its posture silently.
3. **`.planning-handoffs/computational-thinking/LISP-LENSES-BANKED.md`**
   (2026-09-09) — read whole. The fork design, the je\* stance (§ 8), nine open
   questions (§ 7), the lit review. Nothing in it was decided or executed.
   Corrections in § 5 below.
4. `.planning-handoffs/computational-thinking/RESUME.md` — **superseded**, but
   only partly; TAKE-1-RULINGS says which parts survive. Read last, if at all.
5. `src/lib/study-lenses/README.md` — domain model + glossary. The framing
   sentence: _"A level is a curated slice of **JavaScript**."_ (lines 25,
   127, 371)
6. `src/lib/study-lenses/embody/types.ts` + `README.md` — six fact stages, the
   **account** vocabulary, the sync-and-pure claim.
7. `src/lib/study-lenses/language-levels/types.ts` — the `LanguageLevel` spine.
8. `src/lib/embody/language-levels/just-enough-javascript/notional-machine.md` —
   a fully-worked NM document; the target shape for a Scheme one. Read its
   **greenfield sibling** too:
   `src/lib/study-lenses/language-levels/jej/notional-machine.md` — § 8's I/O
   finding rests on that copy, not this one.

**Vocabulary used below, defined elsewhere** — je\* = "just enough ⟨language⟩"
(banked § 8) · **CDSP = Collaborative Data Science Projects (MIT Emerging
Talent, six milestones) — it EXISTS; it has not been READ.**
`TAKE-1-RULINGS.md:180` records that it was reached only through a summarising
fetch, _"which this repo's standing rule says is not a read"_, and names reading
it as a pre-requisite. Its homes are `TAKE-1-RULINGS.md:85` (the third hand-off
seam) and `take-1/kinds.svg` — **not** `take-1/README.md`, which contains zero
CDSP hits · "the fade is pull, not push" = `study-lenses/README.md:194` ·
"none-state" = ibid. glossary line 386 · Frogrammer predict-then-verify =
`AGENTS.principal.md:879 § Vibetoading and Frogramming`.

## 3. Measured state

⚠ **Measurement basis matters here.** Counts below are from `git ls-files`
(**tracked only**), excluding `/tests/`, `*.test.*`, and
`evaluators-deprecated/`. Several quoted seams live in **untracked** files —
flagged individually. Re-measure everything; these drifted 265→267 / 59→60 /
20→26 in three days.

`[measured: node scripts/repo-facts.mjs, 2026-09-15T03:37:26Z]`

```text
node v20.11.0 vs engines ">=22.11.0" — BELOW the engines minimum
tsc errors: 9   (all in src/lib/embody/language-levels/just-enough-javascript/aithor/)
markdownlint errors (repo-wide): 8123
HEAD: cb9fa145001141b73e88c26c077c416155e88b6f   ← record as the AR-5 baseline at plan approval
```

All foreign debt. None of it is this campaign's.

| Metric `[measured: git ls-files + grep, 2026-09-15]`            | Value                                                                                                                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| live non-test `.ts`/`.tsx`                                      | **267**                                                                                                                                                              |
| …touching `acorn`/`estree`/`eslint-scope`                       | **60** (22%)                                                                                                                                                         |
| `lib/questioning/`                                              | **53** — 20% of the package, every file JS-semantic                                                                                                                  |
| **orchestrator** files reading `facts.<field>`                  | **1** — package-wide it is **33**; see § 4 and _"The tree is HOT"_ below                                                                                             |
| `lang-javascript` sites                                         | **3** — **1 editor** (`orchestrate/editor/lib/create-editor.ts:53`), **2 lens** (`lenses/lib/snippet-free-autocomplete.ts:26`, `lenses/writeme/index.tsx:27`)        |
| `not implemented` throws                                        | **26** across 13 files — but **20 are in `lenses/{quiz,scanme,socratize}` + `orchestrate/rail`**, which this campaign classifies as JS-semantic or unportable anyway |
| lens directories                                                | **7** (`ls -d lenses/*/` returns 8; `lenses/lib/` is shared, not a lens)                                                                                             |
| deprecated **sibling** `study-lenses--deprecated-architecture/` | **410** `.ts`/`.tsx` all-files (237 non-test) — excluded from every count above                                                                                      |
| curriculum `.py` / `.scm` / `.rkt` / `.rb`                      | 22 / 0 / 0 / 0                                                                                                                                                       |

### ⚠ The tree is HOT, and the keystone is mid-move

**19 commits landed `f42ee583..cb9fa145`** from a concurrent session.
`[measured: git log --name-only --pretty=format: f42ee583..HEAD | sed 's|/[^/]*$||' | sort | uniq -c | sort -rn]`
— concentrated in **`lib/engine/worker` (13), `lib/engine` (10),
`lib/engine/tests` (6)**, plus `orchestrate/rail/tests`, `lenses/spellme`. This
is the **script-axis campaign** (memory: `project_engine_script_axis_phase0`),
and it is live in exactly the files a second-language evaluator touches.

**And the facts leaf is being relocated right now.** `git status` shows 37 dirty
entries, including:

- **untracked** `src/lib/study-lenses/lib/distilling/` (README, DOCS,
  `types.ts`, `assemble-parse-facts.ts`, tests)
- **modified** `orchestrate/derive-study.ts`, already importing
  `'../lib/distilling/assemble-parse-facts.js'`

So: at HEAD, `ParseFacts` has exactly **one** declaration —
`language-levels/types.ts:97`
`[measured: git grep -n "export type ParseFacts" HEAD]`.
(`orchestrate/lib/validating/types.ts` _imports_ it and declares a different
type, `AssembledParseFacts = ParseFacts | null` — consuming a type is not being
its home.) In the working tree it is moving to `lib/distilling/types.ts`. **Run
`git status`, not just `git log`.** The § 4 keystone is about a file being moved
out of `orchestrate/` as you read this.

## 4. The finding that frames the refactor

**There is no language axis.** `LanguageLevel` carries no `language`, `parser`,
or `grammar` field:

```ts
type LanguageLevel = {
	readonly key: string;
	readonly label: string;
	readonly validate: (facts: ParseFacts) => ReadonlyArray<Violation>;
	readonly snippetTypes: ReadonlyArray<SnippetType>; // 'script' | 'module'
	readonly docs: LevelDocs;
	readonly editorSupport: EditorSupport;
	readonly models: ModelBuilders;
};
```

`ParseFacts` is acorn-shaped; its file header calls the acorn import
_"load-bearing rather than incidental"_ — ⚠ that phrase **wraps across two
lines** (a single-line grep returns nothing; documented recurring failure mode
in this repo), and in the working tree it lives in the **untracked**
`lib/distilling/types.ts`.

Four of six fact stages are JS-parser-shaped (`tokens` = acorn `Token[]` + the
ECMA-262 clause-12 `InputElementKind` union; `ast` = acorn `Program`;
`environment` = eslint-scope; `type` = the ECMAScript parse goal). The five
lifecycle phases are doc-justified as _"a step the language specification itself
names"_ (`study-lenses/README.md:104`) — ECMA-262.

⇒ Scheme is not a level. It needs a **`Language` concept above level**, owning
the parser, phase list, evaluator, editor support, and its own level registry.

### Seams already designed for this

- **`assemble-parse-facts.ts` is the only ORCHESTRATOR file reading `facts`
  internals** — first measured 2026-09-09, re-confirmed 2026-09-15. **The word
  "orchestrator" is load-bearing and must never be dropped:** repo-wide, **33**
  live non-test files read a `facts.<stage>` field (embody, evaluators, lenses,
  `lib/questioning/`, `language-levels/jej/validate.ts`); exactly **1** of them
  is under `orchestrate/`. The keystone is that facts can stay opaque **to the
  orchestrator** — not to the package.
  `[measured: git ls-files … | xargs grep -lE 'facts\.(ast|tokens|environment|entwined|source|type)', 2026-09-15]`
  ⚠ Mid-relocation — see § 3 _"The tree is HOT"_.
- **`create-editor.ts:53` dynamically imports `@codemirror/lang-javascript`**;
  line 11 calls it _"the seam a level adapter later extends"_. One call site.
- **The SAB/Atomics pause protocol is genuinely language-blind** — and
  **load-bearing for keeping a guest language small**: a synchronous `prompt`
  means the guest needs no continuations, no CPS, no async at all. COOP/COEP
  (`same-origin` / `require-corp`) already set in
  `evaluators/run/vite.sandbox.config.ts`.

### Seams that are NOT what they look like

- ⚠ **Two sibling execution types, and the ENGINE one already ships a third
  value.** `evaluators/types.ts:81` — `ExecutionAxis = 'function' | 'module'`,
  still two-valued, with the note that a third joins _"only through its own
  design review and engine increment"_. But `lib/engine/types.ts:146` —
  `ExecutionPath = 'function' | 'module' | 'script'`, three-valued, shipped by
  the live script-axis campaign. The code already states their relationship, at
  `lib/engine/types.ts:138-145`:

  > _"Which of three paths the worker runs the code on. Deliberately NOT
  > `ExecutionAxis` — that is the evaluators region's name for its own,
  > **narrower** type… Also **not a parse goal**: a consumer may pose
  > script-goal facts on the `'function'` path, and the engine will not
  > object."_

  So: engine path ⊃ evaluator axis, and neither is the parse goal. **Any Phase 0
  hits this on day one** — a Scheme path is an `ExecutionPath` question first,
  and only then an `ExecutionAxis` one.

- **`src/lib/study-lenses/lib/engine/evaluate.ts`** (⚠ note the path — it is
  _not_ under `evaluators/`) claims language-blindness but
  `import { parse } from 'acorn'` at line 16 and pre-parses at line 215 as its
  syntax gate. That gate must become language-supplied.
- **`src/lib/embody/` is NOT dormant.** 6 real importers, all Docusaurus sandbox
  pages: `src/pages/{annotate,blanks,parsons,quiz,writeme}-preview.tsx` +
  `trace-debugging-smoke.tsx`. (Three further `study-lenses/` hits are
  provenance **comments**, not imports.) A refactor assuming this tree is dead
  breaks the sandbox-checkpoint surfaces.

### Cost concentration

`lib/questioning/` (53 files — **10** `vN-*` quiz generators plus 3
infrastructure files in `generators/`, and 16 socratizing analyzers) is the
dominant term, all JS-semantic ≫ `embody/derive-environment.ts` (833 ln,
eslint-scope) > the leaf tier `scanning`/`classifying`/`screening`/`scoping` =
**12 tracked** files (14 if you count the untracked `lib/distilling/`; § 3's
counts are tracked-only) > editor (1 site + an unbuilt gutter;
`@codemirror/lint` declared at `package.json:65`, imported nowhere). **Not
needed for an owned evaluator:** the Babel `stepperize` and acorn
`wrap-call-expressions` instrumenters. **Near-free:** `parsons`, `writeme` (read
`facts.source`). **Unportable as written:** `spellme`, `scanme` — the exercise
_is_ the ECMA-262 scanner.

**Time-sensitive:** forking is cheaper now than it will ever be again — 26
`not implemented` sites, the gutter unbuilt, `lib/questioning/` still being
written. Every increment finishing `lib/questioning/` for JS raises the fork's
permanent double-maintenance cost.

## 5. Corrections to prior art

| Claim in `LISP-LENSES-BANKED.md` § 3                                         | Status 2026-09-15                                         |
| ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| "orchestrator reads `Facts` internals in exactly one place"                  | ✅ CONFIRMED (but mid-move, § 3)                          |
| "acorn in 57/252 (or 61/282)"                                                | ⚠ SUPERSEDED → 60/267 live                                |
| "`lib/engine/` is language-blind by explicit design"                         | ❌ CORRECTED — `evaluate.ts` imports acorn and pre-parses |
| "editor JS-coupled in three places"                                          | ✅ CONFIRMED — but 1 editor + 2 lens, not 3 editor        |
| "an owned interpreter makes the Lisp side cheaper than the JS side ever was" | ✅ CONFIRMED                                              |

Also corrected from this campaign's own exploration: **"`src/lib/embody/` has
zero external importers" is FALSE** — 6 sandbox pages (§ 4).

**Hold these corrections in the campaign's own record. Do not edit
`LISP-LENSES-BANKED.md`** — it is another campaign's record, not ours, and it
documents a conversation that happened. (Not a "governance surface" claim: that
invariant enumerates exactly `CLAUDE.md`, `.claude/agents/*.md`,
`.claude/skills/**`, `.claude/hooks/**`, `.claude/settings.json`, `DEV.md`, and
`AGENTS*.md` — `AGENTS.principal.md:688-692` — and does not reach
`.planning-handoffs/`, which repo memory classifies as transitional
scaffolding.)

## 6. Artifact home — propose, then get approval

- **Campaign record: this file**, at
  `.planning-handoffs/language-agnostic-study-lenses/RESUME.md`. Add `ledgers/`
  beside it following `.planning-handoffs/lens-migration/ledgers/_TEMPLATE.md`
  when execution starts.
- Phase 0 artifacts: a new region needs a home, and it is **unapproved**. Note
  that the language-levels inversion — _"a top-level `language-levels/` peer
  consumed without embody"_ (`src/lib/embody/DOCS.md:613`, **not** the banked
  doc) — **already landed**: `src/lib/study-lenses/language-levels/` exists. So
  the question is not whether to move levels out of embody, but where a
  `Language` peer sits relative to that existing directory.

**Deliverable of Phase 0** is the standard triple for whatever region is chosen:
`README.md` (domain model + ubiquitous-language glossary inside it) → the twin
ask → `types.ts` + `DOCS.md` architectural sketch with a Mermaid `## Data flow`

- tests written-and-skipped.

## 7. Human decisions from the source conversation

⚠ **Provenance:** these are the human's choices as stated in an exploratory
conversation on 2026-09-11/12/14. That conversation is not a durable artifact.
**Re-confirm each with the human before building on it.** Where one duplicates a
recorded ruling, the recorded ruling governs.

1. **Purpose is BOTH** a read-professional-code course **and** a Python/Ruby
   intro course. The two share ~90% of the substrate — they differ only in which
   level sits on top, which the architecture already models as the
   **`none-state`** (`study-lenses/README.md:386`). ⚠ A "just enough Python"
   intro course needs an **explicit reconciliation with the je\* stance**
   (banked § 8: _"intro courses should NOT teach warty professional
   languages"_); its own decision rule permits a CARVE when the professional NM
   is itself the objective, but that premise must be stated, not inherited.
2. **SICP Scheme is the target.** Keep the **original language**, not SICP-JS.
   Extend the book with study-lenses + comprehension-first exercises and
   generation. **Chapters 4 and 5 are RETAINED** (the conversation initially
   mis-read this as a cut; the human corrected it).
3. **Wheel with spokes, not a ladder** — rhetorics / mathematics / metamachines
   / algorithms / data modeling. ⚠ **This is already a recorded human ruling**,
   in `TAKE-1-RULINGS.md` (2026-09-11), in a campaign with three open AR gates.
   It is not this campaign's to re-decide.
4. **One `repetitions` guard max**, covering recursion and iteration together.
5. **I/O via `prompt`/`alert`/`confirm`**, in the browser, possibly extended for
   richer input types.
6. **The `import` lifecycle phase is TABLED** —
   `source → read → import → expand → evaluate`. Do not plan it; do not lose it.
   Rationale: cross-file macros are what force phase levels, and SICP does not
   need them. ⚠ The design detail _"splice datums, not text"_ (so each node
   keeps its own srcloc and no source map is needed) was reasoned in the source
   conversation and **has no durable source** — treat it as an unverified
   starting hypothesis, not a decision.

## 8. SICP-specific findings

**SICP is already a level ladder**, and its admission gates match the repo's own
rule — _"the syntax restriction derives from what the models cover"_
(`src/lib/embody/DOCS.md:623`, the legacy tree): Ch 1's level forbids `set!`
_because the substitution model does not cover it_.

**The hub of the wheel is §4.1, not Chapter 1.** Two trunk nodes — §1.1–1.2 →
§2.1–2.3, then §3.1–3.2 (environment model) — and the richest spoke set hangs
off **§4.1 the metacircular evaluator**: §4.2 (lazy), §4.3 (`amb`), §4.4
(logic), §5.4 are mutually independent. ⇒ Keeping Ch 4–5 is what makes the wheel
possible. **§2.2.4 the picture language** is the cleanest leaf spoke: needs only
§2.1–2.2, pure, output-only — highest value per unit cost of any extension.

Spoke coverage: mathematics (free) · metamachines (free) · algorithms (partial)
· rhetorics (absent — you build it) · data modeling (weakest; no tables, no
datasets — import from DCIC/Bootstrap).

**The wheel does not live in `study-lenses/`.** Levels are already a registry
(`languageLevels?: ReadonlyArray<LanguageLevel>` + `activeLanguageLevel?`), and
curricular sequencing is explicitly out of scope (_"This package renders one
stepping stone; the embedding LMS arranges the path"_). The wheel is
**Docusaurus navigation + curriculum content**. With no progress model (_"The
package never knows who the learner is"_), **do not gate spokes** — publish the
partial order as advice and let the selector's fit marks report when code has
left the machine.

**Macros mostly evaporate under SICP.** `let` is sugar for `lambda` and the book
shows the desugaring (§1.3.2) — a watch-only lens. `cons-stream` is the one
special form. No `syntax-rules`, no hygiene, no phase levels.

**Repetitions — the human's call is the faithful modelling.** Scheme has exactly
one repetition mechanism: procedure application. `do` is a macro over
named-`let` over `letrec`+lambda. Iteration **is** tail recursion, which the
standard requires not to grow the stack. Two maxes would assert two mechanisms
where there is one. But **the two-ness relocates from config to facts**: the
process shape (does the pending-operation stack grow?) is §1.2.1's distinction,
**derivable statically** (tail position) **and observable dynamically** (context
depth). Both on one program is predict-then-verify applied to the book's own
thesis.

⚠ **Guard hazard:** a _depth_ guard catches runaway recursion but **not**
runaway iteration — a Scheme tail loop runs forever without growing memory. The
single max must count **steps or time**. The JS guard does not port:
`evaluators/lib/iteration-guard/splice-iteration-guards.ts` splices per-loop
counters into loop bodies (`__$il(n, loc)` / `__$ir(n)`) with a per-loop reset;
Scheme has no loop bodies. The guard moves to **application** — one counter in
an owned evaluator, strictly better than source splicing. Open sub-question: a
global step count (simple, honest) vs per-procedure attribution (matches the JS
reset semantics, not free).

**I/O collides with the Ch 1 machine:** `prompt` is not substitutable. Three
postures — no I/O at level 1 · I/O with the boundary taught · **I/O at the edges
only** (functional core, imperative shell; recommended default).

⚠ **The I/O taxonomy is SPECIFIED in the greenfield package but NOT IMPLEMENTED
there.** `nonDeterminism`, `isDeterministic`, and the `alert`-as-_"effectful but
deterministic from the program's POV"_ ruling all appear in
**`src/lib/study-lenses/language-levels/jej/notional-machine.md`** (lines 719 /
728 / 731 / 734) — the sibling of required-reading item #8, the document § 2
calls _"the target shape for a Scheme one."_ But there are **zero occurrences in
any `.ts`/`.tsx` under `src/lib/study-lenses/`**, and `hasIo` is zero everywhere
in that tree; the implementations live only in the legacy `src/lib/embody/`.
`[measured: git grep -n "nonDeterminism\|isDeterministic\|hasIo\|effectful but deterministic" -- src/lib/study-lenses, 2026-09-15 — returns exactly those four lines, exit 0, and the pathspec does not leak into study-lenses--deprecated-architecture/]`

So this is **spec-without-code**, not absent vocabulary — better for the
campaign than the reverse. Note that `notional-machine.md:734` is the source of
the next sentence: `options.io` mocks pin a `prompt` answer _"doesn't change the
static `isDeterministic` flag"_, so interactive exercises stay reproducible and
gradeable. `options.io` **is** implemented in study-lenses.

**Input extensions ranked:** §2.2.4 picture language > choice input > table
input (the CDSP seam) > ⚠ numeric input is a **downgrade** — `prompt` returning
a _string_ is what forces parsing to be a topic.

## 9. Unverified — verify before leaning on any of these

All model knowledge; never read or fetched.

- **Felleisen, Findler, Flatt, Krishnamurthi (2004), "The Structure and
  Interpretation of the Computer Science Curriculum," JFP** — argues for design
  recipes + enforced language levels **over SICP**. It is the pivot of the whole
  SICP-vs-HtDP question and **has not been read**. The proposed synthesis —
  _"give SICP HtDP's scaffolding"_ — depends on it. **Read it in full**, not a
  summary (memory: `feedback_summarised_fetch_is_not_a_read`).
- **DCIC** (dcic-world.org) — banked § 5 already flags its text UNFETCHED and
  names its opening table chapters as required pre-design reading.
- **SICP-JS uses Source §1–§4 levels** (NUS Source Academy), derived from SICP's
  chapter machines — if true, they tell you where the gates go without
  re-deriving them.
- Pyret specifics; browser-runtime maturity (SqueakJS, `ruby.wasm`, Prism-WASM,
  Racket-on-WASM).
- **The Pyret/Scheme ~85/15 split** (features you can implement vs irreducible
  infix) is a _judgement_, not a measurement. The irreducible part is the same
  homoiconicity that buys the metacircular evaluator.

## 10. Open decisions for the human

**Process** (§ 1, and **in this order**):

1. The falsification gate: run it, or waive it?
2. The artifact home (§ 6) — **before** the settings line, because kind-of-work
   is _"derived from the path"_ (`AGENTS.principal.md:865`) and the path is what
   this question settles.
3. The settings line: `ceremony` (the human's) + kind-of-work + prospective/
   retrospective. ⚠ **`twin-doc` is NOT asked here** — it is module-scoped and
   governance puts it at Phase 0 step 0.2 (§ 1).

**Content:**

<!-- the numbering continues the record's own question list (1–3 above); deliberate -->
<!-- markdownlint-disable MD029 -->

4. Reconcile or supersede the je\* stance for a "just enough Python" intro
   course.
5. Scheme I/O posture at level 1 (three options, § 8).
6. Repetitions guard: global step count vs per-procedure attribution.
7. Does the tabled `import` phase return for a later level?
8. Banked § 7's nine questions remain open — #5 (the lens `lang` tag vs the
   _"kind contracts carry no level fields"_ ruling) is now directly
   load-bearing.

<!-- markdownlint-enable MD029 -->

## 11. Preserved: fidelity sketches for other languages

Not on the SICP critical path. Racket/Lisp breaks the phase list (no `tokens`,
`read` not `ast`, needs `expand`, sets-of-scopes is not a chain) · Python's
`tokens` and `environment` are _better_ than JS's (`symtable` makes
`UnboundLocalError` a pre-run prediction, but CPython's table means Pyodide,
which stresses sync-and-pure) · Ruby puts binding creation in the _parser_, and
`self` + default definee have no JS counterpart · **Smalltalk is the only
candidate fitting the five phases unchanged**, with `thisContext` making the
call stack an ordinary object ⇒ zero instrumentation. Re-derive from the
six-stage grid if revisited.
