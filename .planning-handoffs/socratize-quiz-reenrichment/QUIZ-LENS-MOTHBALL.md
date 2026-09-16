# quiz lens — MOTHBALLED at wave 0, Phase 1

**Status: MOTHBALLED 2026-09-16. Cold start expected, possibly months out.**

This is the **only** resumption pointer for the `quiz` study lens. Three
home-directory plan files were absorbed into it and tombstoned; the campaign
memory points here and nowhere else. If you are reading anything else about this
workstream, check its date — it is probably one of the tombstones.

Read this whole file before touching the repository. It is structured so that
the **DURABLE** half stays true however long the tree drifts, and the
**VOLATILE** half is quarantined into one section where every number carries the
date it was measured. Nothing in the volatile section may be believed without
re-running its command.

## COLD-START PROMPT — paste this as the first message of a fresh session

Persisted here rather than left in a chat transcript, because a transcript is
not an artifact. It is deliberately short: its whole job is to route a cold
agent into this document and stop it planning from anything else.

```text
Read and follow, whole, before touching anything:
/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/.planning-handoffs/socratize-quiz-reenrichment/QUIZ-LENS-MOTHBALL.md

It is the ONLY resumption pointer for the quiz study lens, mothballed
2026-09-16 at Phase 1 wave 0. Anything else you find about this workstream —
including every file in ~/.claude/plans/ — is a tombstone. Do not plan from one.

Read your governance file first, per the repo-root CLAUDE.md router.

Then run that document's WAKE-UP CHECKLIST verbatim, in order, before believing
any number in it. Everything under VOLATILE is a dated baseline, not a fact:
this tree drifts fast and its failing-test set churns identities under a stable
count, so re-measure, and re-run any suspect test file in isolation before
calling it a new failure.

Then work its OWED list in order. Item 1 is the human's — an agent cannot run
it, and the document says why — but it does NOT block U0b; the document explains
that too. Item 2's AR-5 is already discharged; its findings are recorded and
several are owed as work before U0b commits.

Do not start U0b before reading its OWED items, chiefly the four-stage guard's
missing clause-isolating fixtures.
```

⚠ **If you are the human rather than an agent**, start at § FOR THE HUMAN below
— five paragraphs, written for someone who will also be cold.

---

## FOR THE HUMAN — re-orientation

You will be cold too. Here is the shape of it in five paragraphs.

**What the lens is.** `quiz` is a study lens: the learner sees their own
program, un-colorized, clicks (or keyboard-activates) any syntax element, and a
panel opens asking an auto-gradable question about that element. Answering moves
a two-channel "mastery" state. It is **Stage 5** of the
socratize-quiz-reenrichment campaign and the last unbuilt stage in it.

**Where it stands.** Phase 0 is done, committed and approved by you at
`3dea9800`: the README with its glossary, the `ux/` twin, `types.ts`, the
`DOCS.md` sketch, a loss ledger, two throwing stubs, and **eight transported
test files from the prior architecture** that are the port's behavioural oracle.
Phase 1 is the work of turning those stubs green. Phase 1 is divided into six
waves; **wave 0 is half done.**

**What "half done" means concretely.** Wave 0 has two units. `U0a` — moving a
shared reduction into a new library so the lens can reach it — is **committed**
at `5d58aa60`. `U0b` — the lens's actual applicability gate — is **not
started**. And `U0a` itself is **missing two file deletions** that the agent
could not perform, because the destructive-command hook refuses `rm` and
`git rm` to agents. Those two commands are in § OWED, item 1. They are the first
thing to do on waking, and they are yours.

**The one decision waiting for you.** Nothing is blocked on a decision. Five
rulings were taken during the session and all five are recorded below with their
reasoning. There is one **FLAG** — a design question the work surfaced but did
not resolve — in § OWED, item 4. It does not block anything.

**What to expect when you wake it.** This repository is shared and moves fast:
**40 commits landed from other workstreams during a single session of this one**
`[measured: git rev-list --count 81d0bb23..efd50d4d]` — a durable count between
two fixed SHAs, so it cannot rot. Assume every number in § VOLATILE is wrong,
assume peers have changed the surfaces this work consumes, and run § WAKE-UP
CHECKLIST before believing anything. The checklist is written to be run
verbatim.

---

## DURABLE — the record

None of this expires with drift.

### The commit ledger — this workstream's SHAs, complete

⚠ **The baseline SHA for any review of `U0a` is `efd50d4d`** — `5d58aa60`'s
parent `[measured: git rev-parse 5d58aa60^]`. It lives here, not in § VOLATILE:
a commit's parent cannot rot. **Do not use `ae06fe4b` as a baseline** — it is an
ancestor but not the parent.

| SHA                                        | what                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `3dea9800a66da687f26116aa34587c86bcbdea5f` | **Phase 0**, committed and approved at the human gate. 19 files, 5,083 insertions. AR-1 four rounds, AR-2 three.                                                                                                                                                                                                 |
| `ae06fe4b`                                 | docs — a stale wave number in the loss ledger, corrected after the wave order changed.                                                                                                                                                                                                                           |
| `5d58aa60150c17973ba657b7abc404a27735af0c` | **Phase 1, wave 0, `U0a`** — the parse-facts reduction becomes the shared leaf `lib/distilling/`; the level spine stops declaring its own vocabulary. 17 files, 945 insertions. Parent `efd50d4d`.                                                                                                               |
| `f1bca31e5a696b239b35ccb91840156bc4c213f4` | **The mothball** — this document, plus the three superseded plan files archived verbatim under `archive/`.                                                                                                                                                                                                       |
| `bbd694b5b70198c8b8b2d3e94fa5fa4cfc1a498f` | **AR-5 + cold-review fixes.** ⚠ **Not docs-only** — it changed four SOURCE files (`lib/distilling/{types.ts,README.md,DOCS.md}`, `language-levels/types.ts`), narrowing a false claim in each. If a dependency-surface log shows this SHA touching the constraint file, **that is this workstream, not a peer.** |

Every other commit in this window belongs to a peer and is on no list this
workstream will ever take.

⚠ **A ledger cannot name the commit that adds its own last row**, so treat the
count as a floor, not a total — it was five when written, and the commit you are
reading this in makes six. **The authoritative list is a command, not a
number:**

```bash
git log --oneline --follow -- \
  .planning-handoffs/socratize-quiz-reenrichment/QUIZ-LENS-MOTHBALL.md \
  .planning-handoffs/socratize-quiz-reenrichment/archive \
  src/lib/study-lenses/lib/distilling \
  src/lib/study-lenses/lenses/quiz
```

Two SHAs above predate those paths and will not appear in it — `3dea9800` and
`ae06fe4b`, both of which touch `lenses/quiz` and so do show. Cross-check
against the table rather than replacing it.

⚠ **A review's changeset here is a SHA LIST, never `baseline..HEAD`.** `main`
has no upstream in this repo, and foreign commits land between this campaign's
own commits faster than any range survives. `git show -M <sha>` per commit.

⚠ **`5d58aa60`'s body is the primary record of `U0a`** and is far more detailed
than this section. Read it in full — `git show -M 5d58aa60` — before resuming
wave 0. It carries the complete loss ledger for the transport, the AR-1 trail,
the amendment's group/non-group split, and every ruling's reasoning.

### The five rulings taken 2026-09-11 — binding, do not relitigate

- **R-P1-1 — Phase 1 runs at `ceremony: medium`.** Per `DEV.md § ceremony`,
  `medium` fires **AR-1 and AR-5 only**; AR-2, AR-3 and AR-4 do not bind. ⚠ The
  wave table below says "AR-3 per un-skip" against `U0b`. **That line does not
  bind** — it describes what `full` would require. `ceremony` is the human's and
  is never stated or lowered by an agent; if Phase 1 resumes at a different
  level, that is a new ruling.

- **R-P1-2 — the leaf's subject.** The new library's subject is the
  **envelope-free projection of embody's parse and scope-analysis stages** —
  level-blind — and it declares its own types rather than importing
  `language-levels`'. This resolved a genuine conflict that had no ruling on
  record: the tier charter opens _"Nothing here knows the package's domain — no
  lifecycle phases, no levels, no lenses"_, and its one recorded widening is
  scoped to embody's structural fact-types, so a leaf importing
  `UnresolvedReference` from `language-levels/types.ts` would have breached it.

- **R-P1-3 — `twin-doc: none`** for the new leaf. Asked at Phase 0 step 0.2 and
  answered; the recorded answer discharges the step and no twin file is owed.

- **R-P1-4 — the type seam is a RE-EXPORT, not a mirror.** R-P1-2 governed the
  edge _direction_, not the _names_. `lib/distilling/types.ts` declares
  `ParseFacts` and `UnresolvedReference`; `language-levels/types.ts` **deleted
  its own declarations** and re-exports them from the leaf. Raised by AR-1,
  which found that same file already applies this mechanism to the screening
  leaf's `Violation` and `SourceRange` at its line 45, on the stated ground that
  _"a second declaration would be a second source"_. The edge runs region →
  leaf, which the charter permits; **no edge runs leaf → region**, which R-P1-2
  required.

- **R-P1-5 — the transported suite SPLITS 13 / 5.** The reduction's contract
  tests moved with the function; the five tests that cross into a real language
  level stayed at `orchestrate/lib/validating/tests/parse-facts-seam.test.ts`,
  where a region may hold both halves of a seam. ⚠ **This corrects the plan you
  approved**, which said "move the suite whole". That conclusion was reached by
  measuring **embody** imports and carrying the permission across to **levels**
  — a separately worded, un-widened bar.

### The constraint that nothing enforces

**`src/lib/study-lenses/lib/distilling/types.ts` must import `acorn` and nothing
else.**

Because `language-levels/types.ts` re-exports from it (R-P1-4), whatever that
file imports becomes a **type edge of the language-level spine**. An embody
import there would silently break that region's stated invariant that no type
edge runs from levels into embody — and **the repo's existing subsystem-boundary
zones do not reach this tier**: the subsystem-boundary zones bar
`<subsystem>/lib/**`, and the shared leaf tier is not under a subsystem, which
is the very reason the leaf lives there.

The natural mistake is in plain view: `nodePath` is `NodePath` in embody, and
reaching for the precise type is the obviously-right instinct. It is written
into the leaf's `types.ts` header, its `DOCS.md` § Structural constraints and §
Decisions, and the level spine's own header — four places, deliberately.

**Its check is in § WAKE-UP CHECKLIST step 6.**

### Where wave 0 stands, unit by unit

- **`U0a` — COMMITTED at `5d58aa60`, minus two deletions.** The new leaf
  `src/lib/study-lenses/lib/distilling/` exists with README, DOCS, `types.ts`,
  the function, and 13 contract tests. `orchestrate/derive-study.ts` and
  `create-memoized-validate.test.ts` both import it. The documentation
  amendment's **group 1** landed across 8 files. ⚠ **The tree carries TWO copies
  of `assembleParseFacts` at this SHA.** The new one is live; the old one at
  `orchestrate/lib/validating/assemble-parse-facts.ts` is orphaned but still
  compiles and its old 18-test suite still runs green. See § OWED item 1.

- **`U0b` — NOT STARTED.** `lenses/quiz/core.ts`'s `applicability` still throws.

### The amendment's deferred half — group 2, owed by `U0b`

`U0a` landed only the **location** claims. Three **package-wide cardinality**
claims go false only once quiz's gate becomes a _second_ consumer, which is
`U0b`'s doing, and they must land in `U0b`'s commit:

| file                                     | the clause that goes false                                                                                                                                                                           |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orchestrate/DOCS.md:569`                | ⚠ **the clause WRAPS — grepping the published string returns nothing; grep `one place that` instead.** It reads _"…and one place that assembles the parse facts."_                                   |
| `language-levels/DOCS.md` § Out of scope | ⚠ **not** _"the caller's job"_, which stays true — it is _"**done once where validate is memoized**"_. Quiz's gate distils outside the memo.                                                         |
| `language-levels/jej/DOCS.md:188`        | ⚠ **A THIRD site carrying the same clause as `jej/README.md`** — _"done once where the answer is memoized"_, in its caller-owes bullet. Amend it with the other two.                                 |
| `language-levels/jej/README.md`          | ⚠ **NOT the same clause — grep for this one, not DOCS.md's.** Its out-of-scope bullet reads _"done once where **the answer** is memoized"_, where `DOCS.md` says _"where **validate** is memoized"_. |

**Frame it as a discharge, not a discovery:** the closed quiz contract already
priced this — _"the known cost, stated rather than optimized away, is that the
level is consulted **twice per settled program** in a session that also lints
against it"_ [read: `lenses/quiz/README.md` § The gate, and why it costs what it
costs].

⚠ **Sites deliberately NOT amended** — this is the over-amendment bound, and it
was arrived at by reading each passage in place:
`orchestrate/lib/validating/README.md`'s _"the verdict and assembly contracts"_
(`AssembledParseFacts` genuinely stays in that file) · `orchestrate/README.md`'s
_"assembled study environment"_ (different subject) · `lenses/quiz/README.md`
and `DOCS.md`'s _"the facts assemble"_ (behavioural, location-free, and closed
Phase-0 contracts) · `lib/{scoping,classifying,questioning/quizzing}/DOCS.md`'s
_"Assemble + freeze"_ (a shared phase name across the tier).

### The oracle, and the one rule that governs it

Eight files in `lenses/quiz/tests/` carry the suffix `.oracle-staged`. **That
suffix makes them invisible to vitest, tsc and eslint** — which is the entire
mechanism. Each carries a three-line header naming its source path, its blob
SHA, and its rewire class.

**Un-staging is dropping the suffix** — `git mv <file>.oracle-staged <file>` —
which is what makes the file visible to all three toolchains at once. **One file
per unit, never in a batch.**

**A red oracle test is UNDERSTOOD, never "fixed".** These pin behaviour that was
already tested; you are re-greening them, not authoring them. When one fails,
the question is what it protects — `lenses/quiz/LOSS-LEDGER.md` and the prior
architecture's own files answer that — not how to make it pass.

⚠ **`prettier` is the one tool the suffix does NOT hide from**, but only under
an explicit glob: `prettier --check "<dir>"` on a bare directory is clean (it
globs known extensions and skips them), while `prettier --check "<dir>/*"` fails
with _No parser could be inferred_ on all eight.

⚠ **The surviving `build-quiz` assertions keep their titles but not their
bodies.** Nine optional-chain reads and nine empty-array fallbacks remain across
seven call sites. There are four `.every()` checks, but **three are already
guarded** by an earlier non-empty assertion in the same `it` — **exactly one is
unguarded** and goes vacuous over an empty array: the check that every admitted
question anchors to a classified element. The derivation now **throws**, so `U1`
owes each surviving assertion a re-read against that contract.

### The wave DAG — corrected, and the correction matters

⚠ **This table supersedes every earlier copy.** The original grouped five "pure
leaves" in parallel on the grounds that their _implementation_ files have no
cross-edges. That is true and it is the wrong graph: **the ORACLES carry edges
the implementation files do not**, and the oracle is what must go green. Three
of the five "parallel" leaves would have gone BLOCKED on first run.

| oracle         | imports from `../`                                                                       |
| -------------- | ---------------------------------------------------------------------------------------- |
| `pending`      | `lib/pending.js`, `types.js` — clean                                                     |
| `grade-ranges` | `lib/grade-ranges.js` — clean                                                            |
| `anchors`      | `lib/anchors.js`, **`lib/build-quiz.js`**                                                |
| `grade-option` | `lib/grade-option.js`, **`lib/build-quiz.js`**                                           |
| `decorations`  | `lib/decorations.js`, **`lib/build-quiz.js`**                                            |
| `mastery`      | `core.js`, **`lib/build-quiz.js`**, **`lib/grade-option.js`**, **`lib/grade-ranges.js`** |

⚠ **"Clean" means clean of INTRA-MODULE edges only — the column heading
undersells it.** Four of the six oracles also runtime-import `embody/index.js`
and three import `lib/questioning/quizzing`. Those cross-region edges are the
ones most likely to have moved on a drifted tree; the blocking conclusions above
are unaffected, but check them before assuming a leaf is isolated.

So the derivation is not the _last_ leaf, it is the **first**, and the mastery
fold is not before it but after all of them.

**Wave 0 — the gate seam. Serialized; nothing else may start.**

- `U0a` — ✅ committed at `5d58aa60`, minus the two deletions.
- `U0b` — `core.ts`'s `applicability`. See § THE NEXT UNIT below.

**Wave 1 — the derivation. Serialized; it unblocks everything below.**

- `U1` `lib/build-quiz.ts` — the classified stream projected **from the facts**
  (no re-parse), no gate, and a return that **throws** rather than being
  nullable. Owes the oracle re-read described above.

**Wave 2 — five pure leaves, in parallel.** Genuinely independent: no shared
file, no registration order, and each oracle's only remaining `../` edge is its
own unit plus the derivation wave 1 landed.

- `U2` `lib/pending.ts` · `U3` `lib/anchors.ts` · `U4` `lib/grade-option.ts` ·
  `U5` `lib/grade-ranges.ts` · `U6` `lib/decorations.ts`

⚠ Their implementation files also import `lib/classifying/types.js` and the
shared `@utils/freeze-in-place.js` — neither is a unit and neither serializes
anything.

**Wave 3 — `core.ts` completed. Serialized on that one file.**

- `U7a` `core.ts`'s `config` factory — un-skip
  `describe('the configuration factory')`, **five rows**. ⚠ A released lens must
  not carry a throwing `config`.
- `U7b` `core.ts`'s mastery fold, including earned propagation. Its oracle
  depends on the derivation **and** on two graders, so it cannot precede them.

**Wave 4 — the component. 🔍-bearing, so it NEVER fans out** — it runs in the
orchestrating session, where checkpoint continuity lives.

- `U8a` — mount, the read-only un-colorized drawing, pick, panel, the panel
  gesture's grading, plus `quiz.css`. 🔍 _black-on-white source at a running dev
  server; click an identifier and that element marks while a panel opens; answer
  and a verdict appears._
- `U8b` — tabs, the answer phase, staging, confirm, the two mastery channels,
  earned credit. 🔍 _select a code-gesture tab and the program arms with no
  click in it; a stray click on whitespace does nothing; Confirm grades; a
  correct sameness gesture deepens the mark on every element sharing the group._
- `U8c` — un-skip `tests/mastery-durability.test.tsx`, the one behaviour the
  prior architecture left unpinned.

⚠ **`component.test.tsx.oracle-staged` spans two units, and a suffix can only be
dropped once.** `U8a` un-stages it whole and **accepts that `U8b`'s assertions
are red across the unit boundary** — the deliberate exception to the
one-file-per-unit rule, because splitting a transported 845-line oracle would
break its header's claim to be a quarry blob plus enumerated rewires. **Record
the expected red set in `U8a`'s commit body**, so the next reader knows which
failures are scheduled rather than new.

**Wave 5 — Phase 2. ⚠ ASK THE HUMAN WHETHER THE SESSION RUNS IT.** Waves 0–4 are
Phase 1. Wave 5 is Phase 2: registration is human-gated, and AR-5 plus the push
prompt close the **campaign** rather than the phase.

- `U9` — repoint `src/pages/quiz-preview.tsx` at the greenfield lens and
  greenfield embody, and refresh its stale prose. ⚠ **No greenfield precedent
  existed** as of 2026-09-11 — no page under `src/pages/` imported
  `study-lenses/lenses/` or `study-lenses/embody/`. Expect real friction; do not
  size it as a rename. **Re-check this before planning it.**
- `U10` — registration in `orchestrate/lib/composing/built-in-lenses.ts`. **A
  Phase-2 obligation and human-gated.** ⚠ A lens that is injected **and**
  registered puts one name on the roster twice and joining throws. The label
  `'answer for each element'` must survive `has-machine-vocabulary` in that
  module's own test.

### THE NEXT UNIT — `U0b`, specified

`lenses/quiz/core.ts`'s `applicability` throws. `tests/core.test.ts` carries
**12 skipped gate rows across three describes** — _the gate serves a program it
can ask trustworthy questions about_ (4), _the gate declines what it cannot
answer trustworthily_ (5), _the gate is cheap to call and says nothing_ (3).
Un-skip **one row at a time**, in ZOMBIES order.

⚠ **`describe('the configuration factory')`'s five rows are NOT `U0b`.** They
are wave 3's `U7a` and a different export. Leave them skipped. (The file has 17
`it.skip` rows total: 12 + 5.)

**The contract — three conditions** [read: `lenses/quiz/README.md` § The gate…;
`core.ts`'s `applicability` JSDoc; `DOCS.md` § Execution phases step 1]:

1. the facts distil — all four of `tokens`, `ast`, `entwined`, `environment`
   completed. **This is what consumes `U0a`'s leaf**, whose API is:

   ```ts
   import assembleParseFacts from '../../lib/distilling/assemble-parse-facts.js';
   // (facts: Facts) => ParseFacts | null
   ```

   ⚠ **The `| null` is why guard-first ordering is load-bearing** (below): it is
   the undetermined signal, not an error.

2. the level admits the snippet type the program is read under — `Facts.type`
   against `LanguageLevel.snippetTypes`, which for JEJ is `['module']`.
3. the level reports no finding — `LanguageLevel.validate(parseFacts)` returns
   an empty list.

Pure, synchronous, silent, and it **never throws**.

- ⚠ **Guard-first ordering is load-bearing, not style:** the _never throws_ row
  passes only if the distil-null arm precedes any level consultation.
- **No fourth condition is needed for the snippet type.** `Facts.type` is a
  `StageSuccess`, always present, so `facts.type.value` reads directly. The gate
  is genuinely three conditions.
- **Both of quiz's new runtime edges are pre-authorised** [read:
  `lenses/README.md` § Purity rule — *"language levels and evaluators are the
  only sanctioned runtime imports … shared leaf libraries are ordinary
  imports"*]. No FLAG is owed for the edges themselves.
- **Import the level's spine**, `language-levels/jej/index.js`, not past it into
  `validate.js`. `built-in-levels.ts` is `[jejLevel]`, so jej and its `?raw`
  markdown are already in the app graph; importing the spine costs nothing
  extra.

**On which level to import — this looked like a contract gap and is not.**
`lenses/README.md` § Rules every lens obeys: _"**Consultation is private.** A
lens may import a language level's validator … **no contract field names a level
or an evaluator**"_. The quiz README's silence about JEJ is **compliance**. It
identifies the level by description uniquely — _"admits modules only"_,
_"excludes functions, `var` and classes"_ — and only jej matches; `scaffold/` is
injection-only and flags `debugger` alone, so it would admit `function f() {}`
and fail the grammar-arm row. **The skipped tests already pin jej.** So `U0b`
settles it and notes it **in the JSDoc on `applicability` in `core.ts`** —
implementation prose, not contract.

⚠ **While editing that JSDoc: it still says "the facts assemble", the
pre-amendment verb.** It is on neither amendment list, because it is
implementation prose inside the very file `U0b` rewrites. **Change it to
"distil" in the same edit** — leaving it is the vocabulary split that already
had to be repaired once inside `orchestrate/DOCS.md`. **Do not touch
`lenses/quiz/README.md`**; it is a closed Phase-0 contract.

**Granularity: ONE commit for all 12 rows.** The argument is mechanical, not
aesthetic: describe 1's four rows all expect `true`, so its passing
implementation is `return true` — and **no describe-boundary split expires that
hardcode**, because its falsifier lives in describe 2. Splitting ships the _Fake
It without Make It_ anti-pattern by construction.

`U0b`'s commit must also carry **amendment group 2** (above).

### Hard constraints — these outlive any baseline

- **The prior architecture is READ-ONLY.**
  `src/lib/study-lenses--deprecated-architecture/lenses/quiz/` is what is being
  ported. Copy from it; never modify it.
- **This tree is shared and it moves under you.** Re-measure every baseline at
  session start and again at each gate. Stage explicit paths; scope reviews with
  `-- <your-paths>`. **Never `git add -A`.** Never push, amend, branch, or
  rebase.
- **Peers are live in adjacent modules.** Treat every `M` and `??` that
  `node scripts/repo-facts.mjs` reports as foreign until proven otherwise —
  which is exactly the heading it files them under.
- **cspell is RETIRED.** Do not add a `cspell:` pragma to any file, and do not
  treat its absence as breakage.
- **_armed_ is reserved for the program; a tab is _selected_.** The two invert
  in the default case, which is why the reservation exists — see `README.md` §
  Glossary. Honour it in code, comments and commit bodies.
- **Every scripted edit asserts that it fired.** This campaign's one recurring
  defect was documents describing content they did not carry: a diagram that
  lived only in a plan file, then a replace that silently matched nothing over a
  reflowed paragraph and reported success. When a _word_ is reserved or a _rule_
  changes, grep the whole module for **the rule's other statements** — not for
  the old sentence's words.

### The AR trail — what the reviews actually caught

Recorded because it is the argument for running them, and because the same
failure class recurred four times in one session.

**Phase 0** (`3dea9800`): AR-1 four rounds (PAUSE → CONSIDER ×3), AR-2 three
rounds (PAUSE → CONSIDER ×2).

**`U0a`** (`5d58aa60`): AR-1 two rounds.

- **Round 1 — PAUSE**, 3 blockers, 6 IMPORTANT, 4 MINOR. All three blockers were
  verified in place before acting, and all three confirmed.
  1. The new leaf's glossary defined embody's stage envelope as an exclusive-or
     `{ok:true,value} | {ok:false,cause}`. **False** — `StageFailure` carries an
     **optional `value`**, the stage's _account_ (partial tokens, a recovered
     tree), and `AstFailure` adds `invented`, both pinned by human rulings. The
     document would have told a future reader that a failed stage carries
     nothing.
  2. § Consumers named `orchestrate/lib/validating` — which has **never** called
     the function. That was this changeset's own ruling reversed inside the
     artifact the ruling was made for, one hour after making it.
  3. The mirror-vs-re-export question → became **R-P1-4**.
- **Round 2 — CONSIDER.** All three blockers verified discharged; **nine new
  defects in the fix round's own prose**, two of them inside sentences written
  specifically to close out round-1 findings. The worst was a false
  generalization: _"the region stops naming acorn"_ when two acorn imports
  survive in `jej/`. ⚠ Round 2 was killed mid-response by a harness error (the
  host machine slept) and was **resumed from its transcript** — not a skipped
  review.

**The lesson, stated plainly: the fix round is the dangerous round.** Every fix
round in this campaign shipped a fresh defect in its own new prose. Re-verify
with the reviewer that raised the findings, resuming it rather than spawning a
new one, and re-measure its numeric claims against a command rather than against
its report.

**One defect neither AR caught**, found by applying the amendment: ruling two
`orchestrate/DOCS.md` sites "not amended" (their cardinality claim stays true)
left them saying _"assembled"_ while two neighbours said _"distilled"_ — a
vocabulary split inside one document. AR-1 reviewed the draft, not the applied
result.

### Pointers — read these rather than any summary of them

- `git show -M 5d58aa60` — **the primary `U0a` record.**
- `src/lib/study-lenses/lenses/quiz/LOSS-LEDGER.md` — read it **first** among
  the module's documents and read it **whole**. It holds the excision inventory
  by test title, a second-pass table of structural constraints with their homes,
  the claims that CHANGED from the prior architecture, and a disclosure that its
  own first acceptance sweep certified itself while an artifact was missing.
- `src/lib/study-lenses/lenses/quiz/README.md`, `DOCS.md`, `types.ts` — the
  contract, the sketch, the domain model. `DOCS.md` is the structural target the
  Refactor step is held against.
- `src/lib/study-lenses/lenses/quiz/ux/user-journeys.md` and `ux/wireframes.md`
  — the user twin. The wireframes carry the undrawn arrangement questions the 🔍
  checkpoints in wave 4 must answer.
- `src/lib/study-lenses/lib/distilling/{README,DOCS}.md` — what `U0a` built.
- `.planning-handoffs/socratize-quiz-reenrichment/SPEC.md` § Quiz port and §
  Execution mode, and `LIBRARY-CONTRACTS.md`'s `[S5]` clusters — already
  promoted into the module's docs, so read them to **check** the promotion
  rather than to learn the contracts.
- `src/lib/study-lenses--deprecated-architecture/lenses/quiz/` — the quarry.
  READ-ONLY.

---

## VOLATILE — every number here is a dated baseline, not a fact

⚠⚠ **Believe none of this. Re-measure all of it.** It is recorded only so a
resumer can tell whether the tree drifted a little or a lot.

**All measured 2026-09-16 unless noted.**

| quantity                                                                   | value when mothballed                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ~~HEAD at the `U0a` commit~~ — **moved to § DURABLE**; a parent never rots | see the ledger                                                                                                                                                                                                                                                |
| ~~commits by peers during one session~~ — **durable; see § DURABLE**       | —                                                                                                                                                                                                                                                             |
| `3dea9800` still an ancestor of HEAD                                       | yes                                                                                                                                                                                                                                                           |
| `tsc --noEmit`                                                             | **9 errors, all under `src/lib/embody/.../aithor/`**; zero elsewhere                                                                                                                                                                                          |
| `vitest --project unit`, whole repo                                        | Test Files **8 failed** / 492 passed / 8 skipped (508)                                                                                                                                                                                                        |
| the 8 failing files                                                        | `scripts/lib/check-tables/tests/find-table-defects.test.ts` · `src/lib/embody/lib/evaluating/shared/guard-loops/sandbox.test.ts` · five under `src/lib/study-lenses--deprecated-architecture/` · `src/plugins/study-lenses/tests/remark-study-lenses.test.ts` |
| `vitest` scoped to `lenses/quiz`                                           | Test Files 1 passed / 1 skipped (2) · Tests 5 passed / **20 skipped** (25)                                                                                                                                                                                    |
| `it.skip` rows in `lenses/quiz/tests/core.test.ts`                         | **17** — 12 gate (`U0b`) + 5 config (`U7a`)                                                                                                                                                                                                                   |
| staged oracle files                                                        | **8**, suffixed `.oracle-staged`                                                                                                                                                                                                                              |
| node                                                                       | v20.11.0, **below** `engines >=22.11.0`                                                                                                                                                                                                                       |

⚠ **The repo-wide failing-file baseline moved THREE TIMES inside one session** —
8 → 9 → 12 → back to 8 — and the **identities churned, not only the count**.
Files entered and left the set as peers landed and fixed their own work. This is
the single most misleading number in this document. **Never compare against the
table above; compare against a run you made yourself in the same session.**

⚠ **And that is still not enough.** A cold reviewer running this checklist saw 8
failed and then 9 failed **within one session**, the extra being
`orchestrate/tests/index.test.tsx` — a **load-dependent timeout** that passes
3/3 in isolation (~1.5 s) and fails under full-suite load (~6.4 s). So **before
calling any file a new failure, re-run that file alone.** A count landing back
on 8 is the trap: identity churn hides under a stable number.

---

## WAKE-UP CHECKLIST — assumes total drift

Run these in order, verbatim, from the repo root
`/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula`.
Assume nothing is running and nothing is installed correctly.

```bash
# 0. Root the session. If this prints anything else, stop — the ar-N agents
#    will not resolve from a parent directory.
pwd
```

```bash
# 1. Governance FIRST, before any mission brief including this file.
#    CLAUDE.md is a router: check your own model id against its qualifying
#    list and read the ONE matching file — AGENTS.principal.md or AGENTS.md.
#    Then DEV.md sections on demand.
cat CLAUDE.md
```

```bash
# 2. Where the tree is now, and how far it drifted.
git rev-parse HEAD
git merge-base --is-ancestor 3dea9800 HEAD && echo "Phase 0 still ancestor" || echo "PHASE 0 NOT AN ANCESTOR — STOP AND INVESTIGATE"
git merge-base --is-ancestor 5d58aa60 HEAD && echo "U0a still ancestor" || echo "U0a NOT AN ANCESTOR — STOP AND INVESTIGATE"
git rev-list --count 5d58aa60..HEAD    # how many foreign commits since this work
```

```bash
# 3. Catch up on EVERY dependency surface this work consumes, from the last
#    workstream SHA. Read the subjects; anything touching these paths may have
#    moved a contract under you.
git log --oneline bbd694b5..HEAD -- \
  src/pages \
  src/lib/study-lenses/lenses/quiz \
  src/lib/study-lenses/lenses/socratize \
  src/lib/study-lenses/orchestrate \
  src/lib/study-lenses/embody \
  src/lib/study-lenses/language-levels \
  src/lib/study-lenses/lib/distilling \
  src/lib/study-lenses/lib/classifying \
  src/lib/study-lenses/lib/questioning/quizzing \
  src/lib/study-lenses/lenses/README.md \
  src/lib/study-lenses/lib/README.md \
  src/lib/study-lenses/orchestrate/lib/validating \
  eslint.config.mjs DEV.md AGENTS.principal.md AGENTS.md
```

```bash
# 4. Measured repo facts. This supersedes every number in § VOLATILE.
#    NOTE: it reports node, tsc, markdownlint, HEAD and dirty files —
#    it does NOT run vitest.
node scripts/repo-facts.mjs
```

```bash
# 5. THE baseline. Run it yourself; this run — not this document — is your
#    reference for "zero NEW failures".
./node_modules/.bin/vitest run --project unit
```

```bash
# 6. The constraint no lint rule CURRENTLY enforces (see § DURABLE).
#    MUST print exactly one line: the acorn import. Anything else is a defect.
grep -n "^import" src/lib/study-lenses/lib/distilling/types.ts
```

```bash
# 7. Dependency versions are re-checked through COMMITTED TEST PINS, never
#    through prose. If acorn, eslint-scope or vitest moved, these fail loudly
#    and specifically — that is the point.
./node_modules/.bin/vitest run --project unit \
  src/lib/study-lenses/lib/distilling \
  src/lib/study-lenses/orchestrate/lib/validating \
  src/lib/study-lenses/language-levels \
  src/lib/study-lenses/lenses/quiz
node --version && node -p "require('./package.json').engines"
```

```bash
# 8. Is the workstream's own module still clean and un-drifted?
git status --porcelain -- src/lib/study-lenses/lenses/quiz/ src/lib/study-lenses/lib/distilling/
ls src/lib/study-lenses/lenses/quiz/tests/          # expect 8 *.oracle-staged
grep -c "it.skip" src/lib/study-lenses/lenses/quiz/tests/core.test.ts   # expect 17
```

```bash
# 9. Has OWED item 1 been done? If both files still exist, the move is still
#    half-landed and the deletion is the first task.
ls src/lib/study-lenses/orchestrate/lib/validating/assemble-parse-facts.ts \
   src/lib/study-lenses/orchestrate/lib/validating/tests/assemble-parse-facts.test.ts 2>&1
```

**Re-test from zero, do not trust this document:** every platform/external
question this workstream touched — whether `?raw` markdown imports resolve under
vitest, whether the `.oracle-staged` suffix still hides files from all three
toolchains, whether `prettier` still tolerates a bare directory but not a `*`
glob. Each is verified by a command above or by simply running the tool; none
should be believed from prose that is months old.

---

## OWED — every item, with its trigger and its ordering

Deferred is fine. Silent is not. **In dependency order.**

### 1. THE TWO DELETIONS — ✅ DONE, `bba0632b` (2026-09-16)

**CLOSED — do not run the commands below.** The human ran the removals and they
landed at `bba0632b`, whose body carries the content-comparison evidence
(`git show -M` cannot print a similarity index here, because the add and the
delete sit in different commits), the three corrections owed to `5d58aa60`'s
loss ledger, and the post-deletion verification: zero references to the old path
outside the leaf, 44 tests green across the three affected suites, and tsc at
the aithor-only baseline.

⚠ **The tree now carries ONE copy of `assembleParseFacts`.** Checklist step 9
should find both files **absent**; finding them present means you are on a
commit older than `bba0632b`.

_The rest of this item is kept as history, because the hook it describes is not
specific to this workstream and you will meet it again._

**Why it was the human's:** the destructive-command hook refuses file removal —
both the shell form and the git form — to every agent and subagent. That is not
a permission which can be granted mid-session. ⚠ It also pattern-matches those
command shapes **inside prose**, so a commit message or document that quotes one
can itself be blocked; write around it rather than fighting it.

```bash
cd /Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula
git rm src/lib/study-lenses/orchestrate/lib/validating/assemble-parse-facts.ts \
       src/lib/study-lenses/orchestrate/lib/validating/tests/assemble-parse-facts.test.ts
```

Then commit them with a body that records: the move completed, the old suite's
18 tests superseded by 13 in the leaf plus 5 in `parse-facts-seam.test.ts`, and
that **`git show -M` on THIS commit plus `5d58aa60` together** are what evidence
the rename — neither alone does, because the add and the delete are in different
commits.

⚠ Until this lands, the tree carries two copies of `assembleParseFacts` and the
orphaned suite runs green against the orphan.

### 2. AR-5 over wave 0 — mandatory, may already be discharged

**STATUS: DISCHARGED.** It fired at the mothball boundary, 2026-09-16, over the
SHA list `5d58aa60`, and returned **CONSIDER**. Its full verdict, the two fixes
applied before mothballing, the three record corrections owed to the deletion
commit's body, and the work it left owed are all in § AR-5 OUTCOME below. ⚠ ⚠
**AR-5 ran over `5d58aa60` ONLY.** `bbd694b5` landed afterwards and changed four
source files, so the actual last-commit-before-handoff was never reviewed. Its
changes are prose inside doc comments, which is why this was accepted rather
than re-run — but a resumer dispatching AR-5 for `U0b` should put `bbd694b5` on
the SHA list.

**The items it left owed are owed BEFORE `U0b` commits** — chiefly the
four-stage guard's missing clause-isolating fixtures. **No ceremony level
removes AR-5.** Its trigger is "after all increments complete, before the final
commit and the push prompt, **or at the last commit before a handoff, whichever
comes first**".

### 2b. AR-5's owed-work items — **all agent-doable**, before `U0b` commits

**Trigger:** immediately, alongside item 2. Enumerated in § AR-5 OUTCOME under
_OWED as work_. All six belong to an agent, not the human.

⚠ **One is live RIGHT NOW:** _"if the deletion slips, put a one-line header on
the orphan"_ — checklist step 9 will show the deletion HAS slipped, so that
header is owed on arrival, not conditionally.

### 3. `U0b` — the next unit of work

**Trigger:** after item 2. ⚠ **`U0b` does NOT depend on item 1** — the orphaned
files compile, their suite runs green, and nothing `U0b` touches imports them.
An agent may start `U0b` while the human's deletions are still outstanding; ask
for them and dispatch AR-5 in parallel. Do not read item 1 as a block. Specified
in full under § THE NEXT UNIT. Carries amendment **group 2**.

### 4. FLAG for the human — a parked design question, blocking nothing

**Trigger:** raise it when `U0b` is planned; it does not block `U0b`.

Quiz's gate **hard-codes one language level** (`jej`) while the host can inject
others and the learner selects among them. The gate answers _"is this program
admissible to jej"_ regardless of which level is currently selected, and
**nothing in the quiz contract covers level selection**. This is a
contract-level question about what a lens's applicability means in a multi-level
session — not a defect in `U0b`, and not `U0b`'s to fix.

### 5. The push — never done, human-gated

**Trigger:** end of Phase 2 (wave 5), and the human runs it. ⚠ **Nothing in this
campaign has ever been pushed by an agent**, and a push from this repository is
far wider than this workstream's three commits — it would carry every peer
commit on `main` too.

### 6. Wave 5 scope question

**Trigger:** when waves 0–4 are complete. **Ask the human whether the session
runs Phase 2 at all.** Do not assume either way.

---

## AR-5 OUTCOME

> Recorded at the mothball boundary, 2026-09-16, over the SHA list `5d58aa60`.
> See § OWED item 2.

### Verdict: **CONSIDER** — ran to completion 2026-09-16

**No defect in behaviour.** The transport is faithful by content comparison; the
ruling set is coherent and correctly implemented; the type seam genuinely
removes a duplicate declaration rather than adding one; the acorn-only
constraint **holds at `5d58aa60`**; all five gates green at the standing foreign
baselines; and **nothing else in the tree reaches the old path** [measured by
the reviewer: a grep for `assemble-parse-facts` across `src/` excluding
`lib/distilling` returned exactly one hit — the orphaned test importing its own
orphaned source].

**It judged committing half-landed to be the right call** — the alternative,
holding the unit uncommitted across a months-long mothball, risks losing the
work — and confirmed the duplicate is mechanically safe to leave standing.

**What kept it off PROCEED is the prose, and four claims do not hold as
written.** Two were fixed in the tree before mothballing; three are corrections
the commit body cannot receive, because a body is immutable.

#### FIXED before mothball

- **"no lint rule can catch it" was a false universal, in four documents.** The
  supporting reason is true and narrower: the _existing_ zone globs are
  `<subsystem>/lib/**` and this tier is not under a subsystem. A
  `no-restricted-paths` zone targeting the file, or a `no-restricted-imports`
  block keyed to it, would enforce it — the machinery is already wired in
  `eslint.config.mjs`. All four sentences now say "the repo's existing
  subsystem-boundary zones do not reach this tier" and name the fix. ⚠ **This is
  the same defect class AR-1 round 2 caught inside this very changeset** — a
  true narrow observation published as a false universal — and it escaped both
  rounds.

#### CORRECTIONS OWED to the deletion commit's body

`5d58aa60`'s body cannot be amended. These are wrong in it and are corrected
here:

1. **"ABSORBED VERBATIM … four step comments … Nothing was re-authored" is false
   on both counts.** There are **three** numbered step comments, not four
   `[measured: grep -c "^\t// [0-9]\." over both copies → 3 each]`, and **two of
   the three were reworded**, neither covered by the ADAPTED list (which is
   scoped to the JSDoc verb swap):
   - `// 1.` "nothing to **assemble**, no level consulted" → "nothing to
     **distil**, and no account is read" — a different statement, not a verb
     swap.
   - `// 2.` "**Project** the stage values — the **envelope** is owned here" →
     "**Unwrap** … the **bundle** is owned here". The `@remarks` block also
     **gained** a new paragraph about the account. Nothing was lost and the
     result reads better — which is exactly the case the loss lens says to
     enumerate anyway.
2. **R-P1-5's `[measured:]` tag does not reproduce its number.** The published
   command returns **19** hits today and **9** at the parent, not "two"
   `[measured: I re-ran the published string]`. **The conclusion is true** —
   zero `lib/` files import a language level, before and after
   `[measured: grep -rnE "^import .*language-levels" over lib/ → 0]` — but the
   evidence was measured over `.ts` and published as a command that sweeps
   markdown too. This is the self-poisoning-grep hazard the repo already has a
   rule about.
3. **The AR-1 narration's "three hits before the edit, two after" has an
   unstated scope** (non-test source under `language-levels/`). Six
   `from 'acorn'` lines survive in `jej/` counting tests. The fix in the tree is
   scope-free and correct.

#### OWED as work, not record — in priority order

- **⚠ The four-stage guard is documented twice and pinned zero times.** The
  reviewer probed embody's stage flags for every fixture in the suite and found
  that **no fixture has exactly one of the four clauses failing** — every
  failing fixture has at least two. So **deleting any single clause from the
  guard leaves all 13 tests green.** This follows mechanically:
  `'"unterminated'` fails all four; `'1 +'` fails ast+entwined+environment; the
  hand-built fixture sets `entwined` and `environment` false together. Fix:
  three more hand-built `Facts` fixtures in the style already at
  **`src/lib/study-lenses/lib/distilling/tests/assemble-parse-facts.test.ts`** ⚠
  (absolute on purpose — a file of that exact basename ALSO exists at
  `orchestrate/lib/validating/tests/`, and that one is the orphan § OWED 1
  deletes; writing this work there would lose it), one each isolating `tokens`,
  `ast`, `entwined` — **and rename the existing test**, whose name says "the
  environment stage failed" while its fixture fails two. **This is the
  highest-value addition before a multi-month dormancy**, and it is inherited
  from the original suite rather than introduced by the transport.
- **Run the residual census over code as well as documents.** The published
  census was `.md`-only and structurally could not see three same-class location
  claims **inside the library it had just rewritten**:
  `orchestrate/lib/validating/types.ts:2` and `:18` ("the assembled parse
  facts", "The assembly's result") and `create-memoized-validate.ts:21` ("the
  `null` assembly") — while the amended `validating/DOCS.md` now says the
  reduction is _"never [called] from inside this library"_. A reader opening
  `types.ts` first is told the opposite. ⚠ This is the **mirror** of the error
  the body itself flags: that census was true of documents and blind to code,
  exactly as the earlier one was true of code files and blind to documents.
- **`orchestrate/generator/DOCS.md:55`** carries an unswept "assembles" residual
  (harmless, different subject) — add it to the not-amended list, since "every
  residual accounted for" is a completeness claim.
- **Consider making the acorn-only constraint executable** rather than
  prose-only, per the fix named above.
- **If the deletion slips**, put a one-line header on the orphan:
  `// SUPERSEDED by ../../../lib/distilling/assemble-parse-facts.ts; pending removal — see QUIZ-LENS-MOTHBALL.md § OWED 1`.
  The file that stayed behind _deliberately_ (`parse-facts-seam.test.ts`) got a
  header explaining itself; the file that is **dead** got nothing, and its 18
  green tests are a false coverage signal for a function nothing calls.
- Minor, batch when convenient: the DOCS sketch names **four** execution phases
  while the code carries three numbered step comments plus an unnamed `return`
  (the likely source of the "four step comments" error); the level-vocabulary
  scrub was applied to the function file but not to `types.ts`, which still says
  "each consuming level's own vocabulary ruling"; and `ScopeReference` already
  carries an optional `path`, which the docs never mention while arguing the
  `byOffset` read at length.

#### What AR-5 verified as correct — do not re-litigate

Group 2's deferral leaves **no document currently false**; the "deliberately not
amended" list is **honest, not convenient**, every entry holding on its stated
ground; the test arithmetic 13 + 5 = 18 with 18 `expect(` before and after; the
`[measured:]` tags for `eslint.config.mjs:15-22`, `lib/README.md:6-7`, the three
"Assemble + freeze" sites, `embody/types.ts:80-119`, and the acorn-occurs-twice
count are **exactly right**; all relative doc links resolve; and the refusal to
describe R-P1-4 as "fewer, safer edges" is the correct characterization.

⚠ **One invariant-2 note the reviewer raised and did not treat as a finding:** a
new module's Phase 0 surfaced mid-Phase-1 and landed in the same commit as its
implementation, with no separate Phase-0 commit and no Phase-0 → Phase-1 human
gate for that module. Mitigated by AR-1 firing **twice**, five live human
rulings, and the "implementation" being a transport of already-TDD'd code. The
consequence worth carrying: **at `medium`, AR-2 does not fire, so a brand-new
module's architectural sketch was never adversarially challenged.** That follows
from the declared ceremony level and is the human's to revisit, not an agent's.

<!-- AR-5-OUTCOME-ANCHOR -->

---

## Operational recipes — assume nothing is running

**Node is v20.11.0, below `engines >=22.11.0`.** vitest runs anyway. Use
`./node_modules/.bin/<tool>` throughout; **never `npx`**, which has resolved an
out-of-repo binary in this repo before and lied about the result.

⚠ **One exception, and it is not yours to write:** `scripts/repo-facts.mjs`
(step 4 of the checklist) shells out to `npx tsc --noEmit` internally. That is
the repo's own tool; the rule above governs commands **you** write. If its tsc
count ever disagrees with a direct `./node_modules/.bin/tsc` run, believe the
direct run.

⚠ This substitutes for `AGENTS.principal.md` § Linting's per-file table, which
prescribes `npx eslint <file>` and is unrunnable under that node constraint.
Name the substitution in any commit body that relies on it.

```bash
# Per-file gates. Pass EXPLICIT .ts/.tsx paths to eslint — running it over a
# directory lints fenced code blocks inside README.md and emits a spurious
# "parserOptions.project ... README.md/1_0.ts" parsing error.
./node_modules/.bin/eslint <explicit .ts/.tsx paths>
echo "eslint exit=$?"   # ⚠ read $? BEFORE any pipe — `| tail` reported a
                        #   false exit 0 over a real error in this campaign

./node_modules/.bin/markdownlint-cli2 --no-globs "<file.md>"
./node_modules/.bin/prettier --check <paths or a BARE directory>
./node_modules/.bin/tsc --noEmit
```

```bash
# Module-scoped tests. Read ALL THREE summary lines: an unhandled error fails
# a file while every named test still reports passed.
./node_modules/.bin/vitest run --project unit src/lib/study-lenses/lenses/quiz
```

```bash
# Committing in a shared worktree: stage and commit in ONE invocation with a
# pathspec, so a peer's `git add` cannot land between them.
git add <explicit paths>
git diff --staged --name-only          # check YOUR pathspec, not the whole index
git commit --no-verify -m "..." -- <explicit paths>
```

- **`--no-verify` is the right call when peers' files are staged**: the
  pre-commit hook's lint-staged runs over the whole staged set, not your
  pathspec, and would rewrite their work. The cost is that you run the per-file
  gates yourself first.
- On an `index.lock` collision, wait briefly and retry.
- **The pathspec protects other files, never another agent's edits to yours** —
  a file a peer has modified cannot be committed by you without taking their
  work with it. Leave it and say so.
- **Never `git add -A`.** Never push, amend, branch, rebase, or
  `git checkout --`.

**Dev server**, for wave 4's 🔍 checkpoints only — nothing before wave 4 needs
it:

```bash
npm run start          # docusaurus; the quiz preview page is src/pages/quiz-preview.tsx
```

⚠ **No 🔍 sandbox checkpoint has ever fired for this lens.** Phase 0 declared
none, correctly, and wave 0 declared none explicitly (`U0a` is a pure library
move, `U0b` a pure predicate — neither has a user-visible surface). **The first
are in wave 4**, and they never fan out to a subagent.

---

## Stray files — named, not silent

- **`scanme-frames.tmp.cjs`** at the repo root — untracked litter, **not this
  workstream's**, and the destructive-command hook blocks removing it. **Leave
  it.** Recorded here so a resumer does not adopt it.
- **Scratch files this workstream created** — an amendment draft, a plan file
  and several measurement captures — lived in the session scratchpad under
  `/private/tmp/claude-501/…`. **That directory was cleared before mothballing
  and none of its contents survive.** Nothing is lost: the amendment draft's
  group 1 is applied in the tree and enumerated in `5d58aa60`'s body, and its
  group 2 is copied verbatim into § The amendment's deferred half above. **No
  scratch file is owed or recoverable.**
- **Siblings in this handoff directory that are NOT this workstream's**, named
  so a cold reader does not adopt them: `archive-2026-09-16/` is the
  **socratize** workstream's parallel mothball archive (peer commit `e0f586b1`);
  `SPEC.md`, `LIBRARY-CONTRACTS.md`, the directory-level `LOSS-LEDGER.md` and
  `lens-ddd/` are **campaign-wide** and cover socratize as well as quiz —
  `lens-ddd/quiz/` holds the byte-frozen copies of the prior architecture's
  Phase-0 spec that `lenses/quiz/LOSS-LEDGER.md` cites as its sources. Only
  `archive/` and this document belong to the quiz mothball.
- **Three home-directory plan files** were absorbed into this document and
  tombstoned in place — replaced by a 35-line pointer, with their full originals
  committed **verbatim** to `archive/` (`~/.claude/` is not a git repository, so
  overwriting there would otherwise be irrecoverable). The loss ledger is
  `f1bca31e`'s commit body; **`archive/README.md` additionally lists six claims
  in those plans that execution DISPROVED — read it before trusting any archived
  plan.** Each tombstone carries its own `git show` recovery command.

---

## Campaign context

The `quiz` lens is **Stage 5** of the socratize-quiz-reenrichment campaign. The
sibling Stage 4 (`socratize`) was being built by a peer in the same tree during
this work — its Phase 0 landed at `e9814d97`, one commit before quiz's. ⚠ Its
`core.ts` carries the **same unimplemented-gate shape** as quiz's; if a peer has
implemented it, compare the two gates' conventions at AR-5 rather than letting
them silently diverge.

Never stage anything under `lenses/socratize/`, `lenses/spellme/`, `evaluators/`
or `lib/local-llm/` — all were live peer work at mothball time.
