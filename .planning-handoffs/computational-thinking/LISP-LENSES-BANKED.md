# Banked: Lisp/Racket + study-lenses exploration (2026-09-09)

Status: **banked discussion, nothing decided, nothing executed.** This records a
design conversation between the human and a principal session on 2026-09-09. It
feeds the language decision in [RESUME.md](./RESUME.md) § "Language: two live
options, and one superseded" — it does not reopen or supersede that section on
its own. Every ruling cited there still binds until the human rules otherwise.

Read this when: (a) the RESUME.md language decision is next worked, (b) a
complex-systems / data+systems lateral-entry course is scoped, (c) anyone
proposes multi-language support in `src/lib/study-lenses/`, or (d) anyone
proposes a new je\* language or works study-lenses' platform identity (§ 8).

---

## 1. What was asked

Four questions (the fourth a same-day late addition), refined across the
conversation:

Jargon used throughout: L|R = Lisp/Racket; NM = notional machine; JEJ = Just
Enough JavaScript (the curated JS slice, `src/lib/study-lenses/language-levels/jej/`);
je\* = the "just enough \*" family of purpose-built teaching languages
(defined in § 8); F&V = the Frogramming & Vibetoading course; HtDP = How to
Design Programs (Felleisen et al., § 6).

1. Is it meaningful/feasible to extend study-lenses infrastructure to support
   Lisp/Racket alongside JS (`embody/js/` + `embody/lisp/`, editor swapping,
   lenses filtered by language)?
2. Blinkered pedagogy: what is the right language for the
   data-shapes-processes-relationships course, given — lateral entry point for
   data+systems thinking, learners have NOT met JEJ, learners can learn other
   languages later, and the human is willing to drop the
   expression/statement-split experiment?
3. Would Lisp + lenses serve an extension toward complex-systems thinking for
   beginners?
4. (Late addition, same day) Could an L-like substrate express models of
   computation that professional languages don't surface — distributed,
   information transfer/embedding across systems — with the NM lensed from
   the head position of `(…)`? The human: "that would be a real argument for
   it in this course."

## 2. Human positions stated this session (inputs, not yet rulings)

- The two language stacks would be **two basically unrelated subsystems with a
  similar surface, both managed by the orchestrator** — copy embody/ to
  `embody/js/`, build `embody/lisp/` fully bespoke (own NM, own facts, own
  lenses; some shared exercise types, some not). No unified `Facts` type.
- **One language per course.** Extending the infrastructure to two languages
  does not force two languages into any course. No comparing-across-machines
  inside a course.
- Editor modularization is acknowledged and accepted as a cost.
- The early course draft was JEJ-shaped **because the study-lenses infra
  existed**; the human stepped back to decide pedagogically, not technically.
- The human's stated hunch: rebuilding all for L|R may be easier than finishing
  what exists for JS (hunch, not measured).
- Parens friction is exactly what lenses exist to absorb: if L|R was always
  right for the ideas but faced language-learning friction, lenses fill a
  research-defined gap (see § 6).
- Recursion AND iteration both exist in L|R, so two process-shapes against one
  machine come free, each with its own NM visualization.
- The substrate should also be judged on the OTHER models of computation it
  can host (distributed, information transfer/embedding across systems), with
  the NM possibly dispatched from the head position of `(…)` — proposed as
  the potential "real argument" for L|R in this course. (Assessment in § 4;
  the session's synthesis was: NM per level, head symbol as the LENS gate.)

## 3. Feasibility findings (session's Explore survey of `src/lib/study-lenses/`)

All findings below are [relayed: Explore subagent survey, 2026-09-09]; paths
were spot-checked but not all re-measured. Re-verify before executing anything.

- The package is **JS as the domain model**, not JS-first-with-a-seam: acorn
  types sit directly on the published `Facts` contract
  (`src/lib/study-lenses/embody/types.ts`), dozens of non-test files reference
  acorn (57/252 per the survey; 61/282 on the validator's re-count the same
  day — point-in-time counts, re-measure before use), and the five-phase
  lifecycle (`source→tokens→ast→environment→
  evaluation`) is hardcoded and doc-justified as ECMA-262's own shape.
- **The fork design (two subsystems) dodges the keystone cost.** The
  orchestrator reads `Facts` internals in exactly one place [measured:
  `grep -rn "facts\." src/lib/study-lenses/orchestrate --include='*.ts'
  --include='*.tsx' | grep -v tests/`, 2026-09-09]:
  `orchestrate/lib/validating/assemble-parse-facts.ts` — and that is the
  JS-level validation path, which belongs inside `embody/js/` anyway. A thin
  per-language contract (deriveEmbodiment, phase list + labels, editor
  support, lens roster) plus a `language` prop is sufficient; facts stay opaque
  to the orchestrator and typed per-family for lenses.
- Region-isolation lint (`STUDY_LENSES_SUBSYSTEMS`, `eslint.config.mjs`) can
  enforce the js/lisp boundary.
- Reusable as-is: `lib/engine/` (language-blind worker sandbox by explicit
  design), `parsons` (reads `facts.source` only). Unportable: `spellme` /
  `scanme` (the exercise IS the ECMA-262 scanner). JS-only above the engine:
  `run/`, `intercept/`, `loop-guard/`, `step-instrumentation/`.
- Editor: CodeMirror 6, JS-coupled in three places — `javascript()` hardcoded
  in `orchestrate/editor/lib/create-editor.ts` and `lenses/writeme/index.tsx`;
  `lenses/lib/snippet-free-autocomplete.ts` imports `localCompletionSource`
  from `@codemirror/lang-javascript`. No Lisp/Scheme CM mode installed
  (`@codemirror/legacy-modes` ships a scheme StreamLanguage; nothing
  Racket-grade exists off the shelf).
- Docs layer: the remark plugin already gates on fence language
  (`src/plugins/study-lenses/remark-study-lenses.ts`), but
  `code-block-to-jsx.ts` claims "the orchestrator's embody pipeline
  auto-detects language" — **false today**; embody unconditionally calls
  acorn. Latent stale doc claim, worth fixing regardless.
- Two recorded positions a language tag collides with: the package README's
  "kind contracts carry no level fields" ruling, and two explicit
  multi-language non-goals (`lenses/writeme/DOCS.md` § Out of scope;
  `evaluators/lib/step-instrumentation/README.md` § What does not cross — the
  klve `langs` routing was deliberately dropped). Extending either is the
  human's ruling to make.
- Costs the fork does NOT remove, in order: (1) the Lisp NM itself — design
  work, not code (substitution vs environment model decides the facts
  vocabulary and lens catalogue); (2) the `embody/` → `embody/js/` move —
  repo-wide import churn under migration/loss-ledger discipline, plus two JS
  assumptions that must move off the orchestrator contract (`type:
  'script'|'module'` prop; hardcoded phase order driving rail/phases-panel);
  (3) editor modularization; (4) permanent double maintenance under full
  ceremony.
- An owned interpreter makes the Lisp side cheaper than the JS side ever was:
  you ARE the engine, so NM events are emitted natively — no
  acorn/eslint-scope/Babel-instrumentation analogue needed. This specifically
  weakens RESUME.md Option A's "three instrumentation stacks" cost objection
  for an owned tiny Lisp (it was priced against instrumenting full Racket).

## 4. Pedagogical assessment (session's position, for the human to weigh)

For the foundational course **as currently designed**, Lisp fails on the
course's own theory (two notations against ONE machine;
`spiralearn/data-shapes-processes-relationships/take-1/README.md`'s "hold the
machine fixed" scope; `take-1/machines.svg`'s "THE EXPERIMENT'S REAL HOME").
But the human is considering dropping that split (§ 2), which changes the
question.

With the split dropped, single-notation L|R, lateral entry, no JEJ prior:

- **Recommendation reached in-session: bespoke tiny Lisp ("just enough
  Lisp")** — one grammar production, so syntax objectives collapse and the
  space goes to shape/process/relationship thoughts; substitution-model NM ("a
  process is a shape being rewritten until it is a value" — essentially the
  course thesis, operationalized); `quote` makes shape-vs-process a
  one-character grammatical distinction; DrRacket's algebraic stepper is the
  existence proof that this NM is teachable. (The one-grammar-many-machines
  and three-kinds→three-machines bullets below STRENGTHEN these grounds —
  they don't replace them.)
- **Recursion + iteration (human's point, § 2)**: both live in L|R (recursion;
  `do`/named-let/`for` forms), giving two process-shapes over one machine in
  one notation — arguably a better fit for the course than the JS
  notation-contrast, since the contrast is between PROCESSES, the course's own
  subject. Substitution view fits recursion; environment/state view fits
  iteration; and tail-call = iteration-on-the-machine is itself a first-class
  NM lesson (the substitution trace that stops growing).
- **One grammar, many machines — the substrate argument (question 4).** The
  s-expression commits to almost nothing; the evaluator supplies the model of
  computation, and the Lisp lineage has repeatedly hosted machines mainstream
  languages can't surface: actors/distribution (Scheme was born from Steele &
  Sussman trying to express Hewitt's actor model; Termite Scheme; LFE),
  relations/constraints (miniKanren; Sussman & Radul's propagator model —
  computation as information accumulating and flowing between cells, nearly
  verbatim "information transfer/embedding across systems"), nondeterminism
  (SICP's `amb`), streams, probabilistic computation (Church), register
  machines. SICP chs. 3–5 are the existence proof of one grammar traversing a
  SEQUENCE of machines by swapping the evaluator — the spiral's shape, done
  with lenses instead of prose. (Citations: § 6, one-grammar cluster — all
  from memory, unfetched.)
- **The sharpest form of that argument for THIS course: three kinds, three
  machines.** The thesis's three kinds of data thoughts — shape, relational,
  procedural — but mainstream languages give beginners a machine only for the
  PROCEDURAL kind. A propagator/constraint evaluator is the computational
  model OF relationships: relational thoughts become runnable and their
  predictions checkable, which is what the course demands of every notation
  it teaches (spreadsheets are the informal proof that non-programmers can
  operate relational computation). The real argument is not "Lisp can express
  more models" but "the course's own kinds each need a machine, and only a
  je\* family can afford one per kind."
- **Head-position NM dispatch — two designs, one synthesis.** Per-level NM
  (the `#lang`/SICP way: one machine per je\* level, whole-program) preserves
  the course's own "hold the machine fixed" epistemology — the learner always
  knows which machine they are predicting. Per-form dispatch (head symbol
  selects the model mid-program, as Lisp special forms do) blurs exactly that
  prediction target. Synthesis adopted in discussion: **NM per level; the
  head symbol gates the LENS** — which fact family and visualization attach
  to a form (`(send …)` → channel-event lenses, `(define …)` → binding
  lenses) while the machine stays fixed. Model-MIXING then becomes a later,
  deliberate lesson: the `(send …)` boundary where the substitution world
  meets the message world is the information-transfer exhibit, taught as a
  seam rather than breathed as ambient semantics.
- **What the shared grammar does and does not amortize.** Amortized across
  machines: the reader, editor support, source↔tree entwining, lens plumbing.
  NOT amortized: each NM is its own facts vocabulary, stepper, and lens
  family — a campaign each; which machines earn a course must come from the
  concept objectives (the three kinds), not from what is fun to implement.
  The uniquely ownable instrument: a REPLAYABLE scheduler — stepping
  deterministically through message interleavings is the only humane way to
  teach distributed nondeterminism, and it is buildable only because the
  evaluator is owned.
- **The honest weakness for a DATA course**: the world's shape notation is
  JSON/tables and its relational notation is infix; prefix distances
  relational thoughts from school algebra, and the CDSP seam (Collaborative
  Data Science Projects — a follow-on course named only in `take-1/README.md`'s
  seams table and `take-1/kinds.svg`; no directory exists) lands in
  table-world. Mitigations: Bootstrap showed the prefix↔algebra
  correspondence is scaffoldable and claims transfer TO algebra (§ 6); and
  bespoke means first-class table/record LITERALS beside the one compound
  production (strictly, literals are added productions — "near-one-production"
  is the honest form of the grammar claim).
- What was replaced by dropping the split should be named in the course
  design: the thought-vs-expression separability device. Lisp's cheap
  substitutes: quote duality, and the stepper's rewrite trace as a de-facto
  second surface for the same program.
- **Gate before any Phase 0**: the one-snippet falsification test, same
  instrument RESUME.md already uses for Option B — one real program written in
  tiny-Lisp, Pyret, and constrained-JS (plus NetLogo-as-reference if the
  snippet is a systems rule), shown to an actual intended entrant. (§ 7 item 6
  names the same three contenders.)

For a **complex-systems course**: micro-rule lenses + macro simulation is the
coherent shape (lenses at the agent-rule level are embody-shaped; the
system-level bottlenecks — 500 agents per tick, scheduler order, aggregate
views — need a NEW lens family: tick-stepper, per-agent trace, population
diff). Racket's `big-bang` shape (state → tick-handler → render) is the
beginner idiom to steal even in a bespoke language. Complex systems fits the
repo's structure as a seam-target peer course (like the named-but-nonexistent
CDSP), not as an extension of the prerequisite.

## 5. Pyret / DCIC — what to learn, and whether this reinvents their wheel

**A Data-Centric Introduction to Computing** (Fisler, Krishnamurthi, Lerner,
Politz — <https://dcic-world.org/>) and Bootstrap:Data Science are the closest
existing wheel: tables as the first compound datatype, data before general
programming, Scheme semantics under friendlier syntax, browser-native,
deliberate Pyret→Python notation-transfer late in the course.

**Not the same wheel.** DCIC is a CS1: it teaches program DESIGN over data.
The data-thoughts course is a pre-CS1: falsifiable thoughts about data,
prediction against an instrumented machine, notation-relativity as subject
matter. As the session characterized it — DCIC's full text UNFETCHED, so this
is a claim about what the book lacks made without reading it, verify before
leaning on it — DCIC has no notional-machine/prediction-observation spine, no
lens instrumentation, no notation-relativity thesis, no systems/emergence
content. The overlap is the subject matter's front door (shapes of data), not
the course's epistemic core.

**Steal these five things:**

1. **Tables-first** as shape pedagogy — shapes learners recognize as data.
2. **The design recipe's shape→process doctrine** — HtDP's "the structure of
   the program follows the structure of the data" is the shape/process seam
   operationalized; their templates are a ready-made bridge between the two
   question-kinds.
3. **Examples-before-body** (Pyret's `where:` blocks) — falsifiable
   predictions as a first-class, checked part of writing any process. This is
   the course's prediction loop already embedded in a language's workflow.
4. **The deliberate late notation-switch** (Pyret→Python chapter design) —
   working evidence for the "learners can learn a new language later"
   assumption, and a model for this track's own seams.
5. **Graduated language levels** as enforcement (HtDP BSL/ISL lineage;
   Felleisen et al., JFP 2004) — the mechanism study-lenses' language-levels
   already believes in, invented in this tradition.

Required pre-design reading before any Phase 0 on the course: DCIC's opening
table chapters + Bootstrap:Data Science's unit structure.

## 6. Lit review (banked per the human's request)

Verification status: titles/venues verified by web search 2026-09-09 — EXCEPT
the one-grammar cluster at the end, which is unsearched; paper CONTENTS
unfetched throughout except where the repo already read them. Same discipline as
`computational-thinking--to-merge/README.md`'s unfetched-citations flag.

**Syntax is a measurable novice barrier:**

- Stefik & Siebert (2013), "An Empirical Investigation into Programming
  Language Syntax," ACM TOCE. <https://dl.acm.org/doi/10.1145/2534973> —
  already cited (unfetched) in `computational-thinking--to-merge/
  computational-languages.md`: syntax choices measurably matter; C-style rates
  poorly with novices.

**Blocks lower the barrier (the field's dominant answer):**

- Weintrop & Wilensky (2017), "Comparing Block-Based and Text-Based
  Programming in High School Computer Science Classrooms," ACM TOCE 18(1).
  <https://terpconnect.umd.edu/~weintrop/papers/Weintrop_Wilensky_TOCE_2017.pdf>
  — isomorphic environments, five weeks, same teacher; blocks condition showed
  greater gains and interest.
- Weintrop (2019), transition from blocks/text intro environments to
  professional languages, Computers & Education.
  <https://www.sciencedirect.com/science/article/abs/pii/S036013151930199X> —
  the blocks ceiling/transition problem.
- Horn & Wilensky, NetTango — block-based front-end to NetLogo built by
  NetLogo's own lab because textual NetLogo was too high a barrier for young
  learners (revealed preference, not a quotable admission).
  <https://ccl.netlogo.org/2012/aera_2012_nettango_2.pdf>; elementary-school
  study: <https://www.researchgate.net/publication/221238462_Modeling_on_the_table_Agent-based_modeling_in_elementary_school_with_NetTango>

**The Racket-lineage evidence base:**

- Schanzer, Fisler, Krishnamurthi, Felleisen (SIGCSE 2015), "Transferring
  Skills at Solving Word Problems from Computing to Algebra Through
  Bootstrap." <https://www.cs.unm.edu/~learningcomputing/readings/15_schanzer.pdf>
- Schanzer, Fisler, Krishnamurthi (SIGCSE 2018), "Assessing Bootstrap:Algebra
  Students on Scaffolded and Unscaffolded Word Problems."
  <https://dl.acm.org/doi/10.1145/3159450.3159498> — 3× the students,
  confirmed improvement including unscaffolded problems.
- Felleisen, Findler, Flatt, Krishnamurthi (2004), "The Structure and
  Interpretation of the Computer Science Curriculum," J. Functional
  Programming.
  <https://www.cambridge.org/core/journals/journal-of-functional-programming/article/structure-and-interpretation-of-the-computer-science-curriculum/49C3FE2372A32C9B27BD60767F8CB05C>
  — the case for design recipes + enforced language levels over SICP.
- Fisler, Krishnamurthi, Lerner, Politz, "A Data-Centric Introduction to
  Computing." <https://dcic-world.org/>

**One grammar, many machines (ALL from session memory, UNFETCHED and
unsearched — verify titles before citing onward):**

- Sussman & Steele (1975), "Scheme: An Interpreter for Extended Lambda
  Calculus" — Scheme's origin in trying to express Hewitt's actor model; the
  actors≡closures discovery.
- Abelson & Sussman, SICP chs. 3–5 — streams, the `amb` nondeterministic
  evaluator, the metacircular evaluator, register machines: one notation
  traversing a sequence of computational models.
- Radul & Sussman (~2009), "The Art of the Propagator" — computation as
  information accumulating in cells and flowing through a network; the
  candidate machine for the RELATIONAL kind.
- Byrd/Friedman et al., miniKanren — relational/logic programming embedded in
  Scheme.
- Goodman, Mansinghka, Roy, Bonawitz, Tenenbaum (~2008), Church — a
  probabilistic Scheme; the NM is sampling.
- Germain et al., Termite Scheme — Erlang-style distributed actors on Gambit;
  LFE (Lisp-Flavored Erlang) — actors in s-expressions.

**The gap this positions lenses in:** syntax friction blocks concept access
(Stefik); the field's answer is modality-swap to blocks (Weintrop/Wilensky,
NetTango), which lowers entry but caps out and complicates the return to text
(Weintrop 2019). The unoccupied third position: keep the real notation,
scaffold comprehension through it — which is what study-lenses is. If L|R is
the right notation for the ideas and its liability is learnability friction,
lenses are the missing instrument the blocks literature gestures at, not a
workaround.

## 7. Open questions for the human (nothing here is decided)

1. Does dropping the expression/statement split stand? If so, what replaces
   the thought-vs-expression separability device (quote duality + stepper
   trace proposed)?
2. Reopen RESUME.md's language section with the two new inputs: (a) an owned
   tiny-Lisp interpreter escapes Option A's three-stacks cost pricing; (b) the
   recursion/iteration contrast may serve the course better than the notation
   contrast.
3. Substitution model vs environment model (or HtDP's sequenced both) for the
   tiny Lisp's NM — this decides the facts vocabulary and lens catalogue.
4. Tables/records as first-class literals in the tiny Lisp: in or out?
5. The lens `lang` tag vs the "kind contracts carry no level fields" ruling —
   extend or re-rule.
6. Run the one-snippet falsification test (tiny-Lisp vs Pyret vs
   constrained-JS, real intended entrant) before any Phase 0.
7. Complex-systems course: confirm it is a peer/seam course, not an extension
   of data-shapes-processes-relationships.
8. Which machines earn a course: does the three-kinds→three-machines mapping
   (shape → data literals/levels, procedural → substitution/state evaluator,
   relational → propagator/constraint evaluator) become the track's spine, or
   does the relational machine wait for a later course?
9. Ratify or reject the § 4 synthesis: NM fixed per je\* level, head symbol
   gates the lens (never the machine); per-form model dispatch stays out.

## 8. Coda — the je\* future-stance (human's stated position, 2026-09-09)

Recorded as the human's stated stance in discussion, not a ratified repo
ruling. It reframes what the whole track and study-lenses are for.

**The stance.** Learning a programming language is learning to shape and
express computational thoughts; writing large codebases will be LLM-delegated;
a language's NM matters more than its syntax. Therefore intro courses should
NOT teach warty professional languages (JS, Python) — they should teach
**je\* languages**: purpose-built, SL-supported, each capped at its conceptual
learning objective with no need to grow beyond it.

**Why the old counterargument fails now** (agreed in discussion): pedagogical
languages historically lost to professional ones on economics — employability
pressure and the cost of building teaching environments. LLM delegation
dissolves the first (the new professional skill is data thinking +
frogramming/vibetoading, not syntax fluency); LLMs + owned interpreters
collapse the second (building a je\* language plus lenses is now cheap). The
constraint that made warty languages the intro default is removed by the same
technology the stance assumes. Every mature discipline teaches with
instruments designed for teaching; industrial-tool-first intro CS was the
anomaly.

**Sequence resolution of the audit problem** (human's ruling-in-discussion):
delegation increases the need to READ professional languages, but that is a
LATER course, taken after learners understand the NM↔language relationship.
Terminal shape of the track: je\* languages first → lenses over unconstrained
professional code last — possibly never writing it unaided.

**NM fragmentation** (a family of je\* languages = a family of NMs, and
misconceptions travel between models): accepted as a DESIGN OBLIGATION, not a
defeater — the spiral is designed as an explicit NM progression with bridging
instruments (the two-notations-one-machine experiment is such a bridge — IF
it survives open question 1, or wherever in the track it is rehomed).

**Designed syntax removes misconceptions by construction.** The human's
illustration (explicitly a THROWAWAY example, not a proposal — do not
over-index on it): something like `<-` for assignment instead of the
overloaded `=`, buying back time for concepts. The general check it
illustrates: any de-warting choice should first ask which existing lessons
lean on the wart — e.g., `take-1/README.md`'s anchor `x = x + 1` is a lesson
whose engine IS the `=` wart — and a removed wart can still be taught as a
staged, lens-rendered exhibit rather than the learner's daily syntax.

**Decision rule (agreed):** CARVE a je\* language out of a professional one
(JEJ) when the professional NM is itself the learning objective — F&V
qualifies (its subject is the JS-ish machine and the dev/user split). BUILD
FRESH when the thought is the objective and the host's warts are overhead —
the data-thoughts and systems courses qualify.

**The SL reframe (human: "the bigger vision I always dreamt towards"):**
study-lenses' identity shifts from "a JavaScript study environment" to **an NM
instrumentation platform that ships with languages** — plural in MACHINES, not
just surface grammars (§ 4's one-grammar-many-machines argument) — which is
what the § 3 fork architecture is designed to deliver (designed only; nothing
is built). A je\* language is itself "a lens made
of grammar"; the stack recurses: SL lenses → grammars → conceptions of
computation → data reflecting the world (that last layer is where the
reality-check seam lands).
