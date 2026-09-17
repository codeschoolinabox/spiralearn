# `embody` — the campaign's fidelity ledger

**Status** is computed, never narrated: it is the row-states line in the
driver's record under [§ Verification](#verification), and the record is valid
only when the acceptance test stated there — a fresh run of the driver diffed
against the record — prints nothing; no result under that heading is written by
hand. The file is named for the region whose transport opened it; its scope is
the whole campaign — units 3–6 add sections here rather than opening
`ledgers/<unit>.md`.

## What this ledger is

The single ledger of the Track A campaign. It records every authored artifact
that moves, splits, is reworded, or is left dangling because of work under
`src/lib/study-lenses/embody/` — the transport (landed), the shell's own
documents (unit 1), the JS module's documents (unit 2) — and the records about
that work (commit bodies, the brief, foreign handoffs) where they need
correcting or enumerating. Units 3–6 add sections here rather than opening their
own file. **Where the brief and this ledger differ on a row's fact or on a
recorded ruling, this ledger governs; design content is the brief's until a
ruling moves it, and nothing here proposes a design.** That sentence lives here
and nowhere else; the brief points at this section and does not restate it.
Discipline:
[DEV.md § Documentation migration discipline](../../../DEV.md#documentation-migration-discipline)
— transport is verbatim by default; every omission, merge or reword is a row; an
empty mechanical listing never discharges a row (that discipline says "the
ledger"; the per-row form here is a deliberate narrowing).

**Home.** That discipline names the commit body or the plan as the ledger's
home; this one lives in the campaign directory instead, on the precedent of
`.planning-handoffs/lens-migration/ledgers/`, because a plan file is not a
record ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)) and a
commit body cannot be revised. It was not cut from that directory's
`_TEMPLATE.md`: the pass banners and the walked-and-found machinery there are
lens-migration's; the column, disposition and closer sets below are this
campaign's own.

**Borrowed, and not borrowed, from the lens-migration method.** From
[FIDELITY-METHOD.md § Columns](../../lens-migration/FIDELITY-METHOD.md#columns)
and [§ At AR-5](../../lens-migration/FIDELITY-METHOD.md#at-ar-5) come three
rules: an empty **discharged by** means the row is OPEN, on any disposition; a
filled one that does not resolve to a landed commit or a present tree state is
OPEN too; `dropped` requires the human's sign-off. Three words are deliberately
**not** the method's: a **row** here is a transported item or a record about one
(the method's row is an affordance); a **unit** here is a Phase-0 unit (the
method's unit is the affordance); this ledger has **sections**, not passes (the
method's passes are its three audit passes; its counter-ledger pass is replaced
here by AR-5's loss lens over the SHA list plus one counter-ledger question put
to a context-free reader before unit 1 opened — asked on 2026-09-17; its answer
is rows 14–17 and the corrections to rows 3, 4, 6 and 7, recorded under
[§ Records of the reviews](#records-of-the-reviews)). `dropped` is the method's
`drop` under a different name.

**Out of scope.** Source-code changes (the transport is semantically null;
nothing but paths is enumerated). Foreign trees: dated briefs, resumption points
and mothballed records elsewhere (`.planning-handoffs/**`,
`src/lib/embody/**/.handoff/`) keep the path they describe and are not
enumerated; a live flag file is (row 8). `lib/scheming/` is never edited; a
`peer-session` row is learned by its locator, run against `HEAD`, and discharged
when that locator prints nothing.

## Vocabulary

- **unit** `U1`–`U6`: the six Phase-0 units in the brief's order — `embody/`
  shell, `embody/js/`, `lenses/`, `evaluators/`, `language-levels/`,
  `orchestrate/` ([TRACK-A-LAUNCH.md § Phase 0](../TRACK-A-LAUNCH.md#phase-0),
  "Unit order").
- **wave / worker** `W<n>:<path>`: a wave-n fan-out worker owning the directory
  `src/lib/study-lenses/<path>` — e.g. `W1:lenses/debug-props`
  ([§ Refactor shape](../TRACK-A-LAUNCH.md#refactor-shape)).
- **the shell**: `src/lib/study-lenses/embody/` itself, the language-agnostic
  envelope unit 1 writes; **the region**: the JavaScript embodiment now at
  `embody/js/` (the brief's Phase-0 table calls the shell a "reshaped region";
  that is the brief's word for a spine, not this one); **the quarry**: the
  read-only `src/lib/study-lenses/evaluators-deprecated/`.
- **the transport**: commit `6a981589` — the region's `git mv` plus path-only
  re-points, semantically null. **Transport-shaped**: any commit whose body
  claims semantic nullity or a rename post-condition, or whose staged diff
  contains a rename.
- **scaffolding commit**: a commit whose pathspec lies entirely under
  `.planning-handoffs/language-agnostic-study-lenses/` (the dependency install,
  `c9bb5bf0`, is the one exception the brief's pre-flight names). Not Phase-0
  work. A commit under `src/` is never a scaffolding commit, whatever its body
  claims: it runs the ordinary set, and a transport-shaped one owes `ar-4` as
  well (the ruling under
  [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)).
- **gate**: a stop where the human decides — the six Phase-0 gates and the DAG
  lock ([§ When you stop](../TRACK-A-LAUNCH.md#when-you-stop)). The brief's §
  Decisions table uses _gate_ for the green-tree gate (zero new failures); that
  sense is not this one.
- **back-fill**: writing a value into an existing row's `verified` cell after
  the round that earned it returns; never a change to any other cell.
- **structural artifact**:
  [DEV.md § AR-2](../../../DEV.md#ar-2-architectural-sketch-challenge)'s term;
  not redefined here.
- **block**, **driver**, **record**, **acceptance test**, **census floor**,
  **negative test**, **revision**: [§ Verification](#verification)'s words — a
  _block_ is one fenced command there; the _driver_ is the last block, which
  runs the others; the _record_ is the driver's output as it stood when the
  revision was written; the _acceptance test_ diffs a fresh run against it; the
  _census floor_ refuses a surface that parses short; a _negative test_ breaks a
  scratch copy and requires a block to fire; a _revision_ is one landed commit
  of this file.
- **locator**: the command on a row's evidence line that recomputes the row's
  fact; where it reads the tree it reads `HEAD`, except over this campaign's own
  directory, where it reads the working copy being committed.
- **a1 … a5, g1 … g4, j1, j2**: the pre-flight steps of the brief's
  [§ Pre-flight](../TRACK-A-LAUNCH.md#pre-flight).
- **residue**: a review's concerns carried to a later commit rather than fixed
  in the reviewed one.
- **OPEN** is a row state (the rules under
  [§ Columns, dispositions, closers](#columns-dispositions-closers)) and nothing
  else.
- **AR-5 #n**: the campaign's nth pre-merge round; its findings and the
  responses are in the commit body that opens "resolving AR-5 #n's findings",
  resolved to one hash by
  `git log --format=%h --grep="resolving AR-5 #n's findings" -- .planning-handoffs/language-agnostic-study-lenses`
  (#1 → `e7b2ae27`, #2 → `9b506367`, #3 → `3f1daffe`; #4 → the commit that lands
  this revision, whose body opens with that phrase).

## Columns, dispositions, closers

**Row ids** are ledger-global, append-only and stable forever: rows are never
renumbered or re-sorted; unit 1's rows continue the sequence. Commit bodies cite
them by number.

**Two surfaces per row.** The table carries five columns — `#` · item ·
disposition · closer · verified — and is for reading. Everything a check reads
lives in the fenced **evidence block** under each table, one line per field, in
the grammar `row <n> · <field>: <value>`, with the fields `baseline` (where the
item was, at which commit), `quoted` (its words, where the item is text),
`detail` (an enumeration the item cell abbreviates),
`struck (<span|callout>, <section>)` (row 12 only: one phrase per line that must
sit inside a strike-through span, or a callout, of the named section of the
brief — the struck walk checks it at that site), `discharged by` and `locator`
(the command, then `→` and its recorded output). The block is fenced so prettier
never wraps a command; no value contains the sequence `→` except before a
locator's output.

- **closer** — who can discharge the row, stable for the row's life, one token:
  `ledger` (this ledger's own commits) · `U<n>` · `W<n>:<path>` · `human` ·
  `peer-session`. A split row's parts are child rows, each with its own closer.
  A row the human may still veto stays open under closer `human` and says so in
  its disposition.
- **discharged by** — the landed commit(s) that did it, or the tree state the
  row's locator recomputes. `—` = OPEN. A commit that does not resolve (the SHA
  check under [§ Verification](#verification)) = OPEN. A commit SHA discharges
  only together with a locator: the SHA check proves the commit exists, and the
  walk proves the recorded output is still current; that the command computes
  the row's fact is the reviewer's read at the round that back-fills `verified`,
  after which the provenance check catches any edit — between a row's authoring
  and its first `verified`, a locator rewritten to a wrong command with a
  matching recorded output is invisible to every block. A tree-state discharge
  is OPEN while the locator's live output differs from its recorded output (the
  evidence walk under [§ Verification](#verification)). A locator over anything
  outside this campaign's directory reads `HEAD` (`git grep … HEAD -- <path>`),
  never the working tree: a peer's uncommitted edits discharge nothing.
- **verified** — `AR-5 #n @ <blob>`: the pre-merge round that read the row's
  discharging commit or ran the row's locator, and the first eight characters of
  this file's blob id at the commit that round reviewed
  (`git rev-parse <commit>:.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md | cut -c1-8`);
  back-filled after the round returns, riding the next commit that touches this
  ledger — never a commit of its own, and only onto rows that commit does not
  otherwise touch (a row edited and back-filled in one commit trips the
  provenance check at once); empty until then. The provenance check under
  [§ Verification](#verification) re-reads the row from that blob and reports
  any edit since. Exit condition: if AR-5 #5's back-fill does not ride the next
  commit that touches this ledger, the column and that check are cut rather than
  carried empty through six units. Editing any other cell or evidence line of a
  row clears `verified`; the next round re-earns it. A discharged row whose
  locator mismatches in the walk is OPEN whatever its cells say, and the edit
  that records the mismatch clears its `verified`.
- **Close condition.** At each AR-5, every row whose closer is `ledger`, a
  `U<n>` for a unit past its gate, or a `W<n>:<path>` for a closed wave is
  discharged; `human` and `peer-session` rows may stay open, and the AR-5 prompt
  lists them by id. At campaign close every `human` row carries a dated ruling
  in its disposition and every `peer-session` row is discharged or named in the
  closing commit body as handed over. Two rules of this section no block checks
  and AR-5 reads instead: that a row the human may still veto says so in its
  disposition, and that every `human` row carries its dated ruling at campaign
  close; `dropped` without a dated ruling is checked (the set check).

Dispositions (closed set; a value is added only by a ruling recorded in
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)):
`kept verbatim` · `moved → <target>` (a heading where one applies) ·
`re-pointed (path only …)` · `split → rows <ids>` (the parent row; each child
carries one part and one closer) · `superseded in place (why)` · `parked (U<n>)`
— stays in place, byte-identical, until `U<n>` transports it · `reworded (why)`
· `corrected (why)` — a wrong, immutable record corrected here · `noted (why)` —
a fact about the tree that moves no artifact, or a decision pending on one ·
`dropped (why; human sign-off)`.

## The transport (commit `6a981589`)

Baseline `c9bb5bf036024be3c88efe1556d069a096005e25` (the commit before the
move); result `6a981589462cc9fb5d0e48319e211bcb02b17ed6`. Human ruling
2026-09-16 (plan mode): the JS region moves to `embody/js/` as one
semantically-null commit before Phase 0; the twins move with it. Rows 14–17 came
from the counter-ledger question (2026-09-17); rows 18 and 19 are records about
this ledger's own revisions; row 20 is the restored discovery sweep's first
find; row 21 is the package README, opened by the fifth AR-1 round and widened
by the sixth; row 22 is the two JS-side carriers of the display-copy reversal,
opened by the sixth; rows 23 and 24 are row 21's split on the human's ruling of
2026-09-17.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | closer                | verified |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | -------- |
| 1   | the whole region: 36 tracked files (13 implementers, `index.ts`, `types.ts`, `lifecycle-phase-order.ts`, `sandbox.html`, `README.md`, `DOCS.md`, `notional-machine.md`, `data-model.md`, 15 tests)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `moved → src/lib/study-lenses/embody/js/**` (same names one directory down; 28 files byte-identical, R100)                                                                                                                                                                                                                                                                                                                                                                                                                              | ledger                |          |
| 2   | outward relative references inside 8 moved files (the evidence lists them)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `re-pointed (path only — one ../ deeper; prettier re-wrapped README.md, DOCS.md, notional-machine.md)`                                                                                                                                                                                                                                                                                                                                                                                                                                  | ledger                |          |
| 3   | every reference to a moved file from outside the region: 137 files (evaluators 20, evaluators-deprecated 11, lenses 38, lib 45, orchestrate 23) — imports, doc links, html script tags, `.oracle-staged` fixtures, prose paths                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `re-pointed (path only: embody/ → embody/js/; nineteen distinct targets, not the three the commit body names — rows 14 and 16 carry the two kinds it omits; 18 outside files re-wrapped by prettier, which with row 2's three make the body's 21; seven of the 18 are import lists split across lines, each gaining one trailing comma)`                                                                                                                                                                                                | ledger                |          |
| 4   | `6a981589`'s body: four wrong numbers (immutable)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `corrected (README.md is R093, not "96–99%"; 16 markdown documents re-pointed among the 137 outside files, not 20 — 20 counted the region's own four docs, of which data-model.md had no change; 5 sandbox.html pages, not 4 — 3 live, 2 quarry; seven import lists split, not "four" — four is the count of distinct identifiers that gained the comma)`                                                                                                                                                                               | ledger                |          |
| 5   | `src/lib/study-lenses/lib/scheming/reading/README.md` (three links) and `reading/data-model.md` (one) — links into the old root                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `kept verbatim` by this campaign — `lib/scheming/` is isolated and untouched (standing ruling); the peer re-pointed all four in its own commit `189785f3` (2026-09-17), which discharges the row                                                                                                                                                                                                                                                                                                                                        | peer-session          |          |
| 6   | `src/lib/study-lenses/lenses/agent-lenses.concept.md` — nine references into `embody/`: eight kept dangling (this row); the ninth, line 236, resolved into the region and was re-pointed (row 3's group)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `kept verbatim` — the eight were dangling at baseline (paths the region never held; the author meant the legacy `src/lib/embody/` tree): a baseline defect, not a transport loss; re-aiming them at the legacy tree is the human's                                                                                                                                                                                                                                                                                                      | human                 |          |
| 7   | `src/lib/study-lenses/lenses/debug-props/types.ts` line 10 — JSDoc prose naming the old root                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `kept verbatim` — a resolver miss, not a deliberate exception: five delimited prose paths were rewritten (row 16) and this undelimited one was not; which rule missed it is not reproducible (the resolver was not committed). It re-resolves to the shell's `types.ts` once unit 1 writes it; the wave-1 `debug-props` worker decides its wording                                                                                                                                                                                      | W1:lenses/debug-props |          |
| 8   | `.planning-handoffs/spellme/EMBODY-FLAGS.md` line 188 (a live flag file of a foreign campaign) and `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` lines 27 and 47 (quarry prose)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `kept verbatim` — outside the campaign's scope; enumerated because a flag file is read live, not as history; reported, not edited                                                                                                                                                                                                                                                                                                                                                                                                       | human                 |          |
| 9   | absolute references outside scope: `spiralearn/frogramming-and-vibetoading/study-lenses.md` and `spiralearn/welcome-to-frogramming/study-lenses.md` (ten lines each; GitHub URLs, so a re-point is a URL edit), `START-HERE-paren-truth-followups.md` (five lines), `DEV.md` (one line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `kept verbatim` — out of scope (curriculum docs, a foreign handoff, governance); the human decides                                                                                                                                                                                                                                                                                                                                                                                                                                      | human                 |          |
| 10  | the quarry's two `sandbox.html` pages (`evaluators-deprecated/{intercept,run}/sandbox.html`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `re-pointed (path only — one step past the ruling's list of 9 .ts files; put to the human as a veto, answered "ok" (human ruling 2026-09-17), read by the agent as the veto declined)`                                                                                                                                                                                                                                                                                                                                                  | ledger                |          |
| 11  | the brief's own link at [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) (the `embody/js/` row)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `re-pointed (path only → …/embody/js/README.md#…; broken by the move, unenumerated in 6a981589 — AR-5 #1 concern 1)`                                                                                                                                                                                                                                                                                                                                                                                                                    | ledger                |          |
| 12  | the brief's sentences falsified by the rulings recorded after launch — in [§ Pre-flight](../TRACK-A-LAUNCH.md#pre-flight), [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0), [§ Refactor shape](../TRACK-A-LAUNCH.md#refactor-shape), [§ Your record](../TRACK-A-LAUNCH.md#your-record) and [§ Decisions already made](../TRACK-A-LAUNCH.md#decisions-already-made); the evidence lists every one                                                                                                                                                                                                                                                                                                                                                                                                     | `superseded in place (each sentence is struck through where it stands, with its pointer; a code-block sentence gets a callout under its fence; one block at the top of the brief lists them by section and points here for precedence; the brief's history stays readable)`                                                                                                                                                                                                                                                             | ledger                |          |
| 13  | `src/lib/study-lenses/embody/` between the transport and unit 1: no `README.md`, no `DOCS.md`; `embody/js/README.md` is still titled `# embody` and describes the whole factory                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `noted (the human's 2026-09-16 transport ruling implies the interim; time-boxed by the agent in resolving AR-5 #1 concern 4: unit 1 writes the shell's docs, unit 2 edits the JS docs; no worker is briefed against embody/js/README.md before unit 2 lands)`                                                                                                                                                                                                                                                                           | U2                    |          |
| 14  | outside code reaches past `index.ts` and `types.ts` into six `js/` implementers — `derive-facts`, `node-at-span`, `derive-ast`, `derive-entwined`, `derive-tokens`, `ecma-version` — from 13 files: ten test files, the two live evaluator `sandbox.html` pages and one runtime module, `evaluators/intercept/enrich-event.ts`; seven of the 13 import none of the three targets the body names                                                                                                                                                                                                                                                                                                                                                                                                | `noted (a fact the transport preserved path-for-path; whether the shell's contract lets outside code import a module's implementers directly is unit 1's to decide and its README to state)`                                                                                                                                                                                                                                                                                                                                            | U1                    |          |
| 15  | `src/lib/study-lenses/lenses/spellme/README.md` lines 43 and 456 — link labels that are paths: the target moved, the visible label still names the old root and will name a different, real document once unit 1 writes the shell's README                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `kept verbatim` — a label is prose, not a path; the wave-1 `spellme` worker owns the file and decides                                                                                                                                                                                                                                                                                                                                                                                                                                   | W1:lenses/spellme     |          |
| 16  | five backticked relative prose paths — not links, not imports — in `lib/scanning/README.md` (two), `orchestrate/DOCS.md` (one), `orchestrate/ux/wireframes.md` (two)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `re-pointed (path only — the resolver rewrote every delimited prose path that resolves into the region; a kind 6a981589's body does not name)`                                                                                                                                                                                                                                                                                                                                                                                          | ledger                |          |
| 17  | seven bare `embody/<file>` prose mentions with no `../`, invisible to the resolver — five under `src/lib/study-lenses/` and two in the live flag file row 8 enumerates, `.planning-handoffs/spellme/EMBODY-FLAGS.md` 16 (`embody/derive-tokens.ts`) and 127 (`embody/derive-ast.ts`): `lib/scoping/types.ts` 39, `lib/scoping/DOCS.md` 135, `lenses/scanme/ux/wireframes.md` 104 (`embody/derive-tokens.ts` — no shell file of that name will exist), `lib/questioning/quizzing/LOSS-LEDGER.md` 28, `evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` 27 (row 8's second line)                                                                                                                                                                                                 | `kept verbatim` — prose about the JS module written before the split; each re-reads as the shell's once unit 1 exists; whether to re-aim them at `embody/js/` is the human's (four owners, one of them a mothballed loss ledger, one a foreign campaign's flag file)                                                                                                                                                                                                                                                                    | human                 |          |
| 18  | the brief's "Rulings recorded after launch" paragraph as committed at `3f1daffe` — five bullets, the list of every falsified sentence, the template deviation, j1, the clock                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `moved → this ledger's [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists) (the paragraph is a pointer now; every sentence it carried has a home — the falsified sentences are struck in place (row 12), the template deviation is in this ledger's opening section and beside the struck paragraph, "j1 no longer halts" is under j1's fence and in the foreign-dirt ruling, "b8458e10 forward-cites the two that bind later", "implementers and consumers" and "binds first at unit 1's gate" are in that section)` | ledger                |          |
| 19  | three immutable bodies name ledger locations this revision retired: `9b506367` ("pass-1 tail", the retired "Pass 2" heading), `3f1daffe` (its settings line "ledgers/embody.md, pass-1 tail" and the fragment `#pass-2--the-split-unit-1-embody-shell--open`), `e7b2ae27` ("item 3's loose grep returns four files and the ledger says which two are false positives")                                                                                                                                                                                                                                                                                                                                                                                                                         | `corrected (the three bodies' retired pointers are mapped to their successors in this row's detail line)`                                                                                                                                                                                                                                                                                                                                                                                                                               | ledger                |          |
| 20  | three docs with links into `../embody/` paths the region never held — the author meant the legacy `src/lib/embody/` tree: `lib/local-llm/DOCS.md` 301, `lib/local-llm/README.md` 18, `lib/loop-guard/README.md` 66, 67, 70, 308, 349, 351 (eight links, found by the discovery sweep under [§ Verification](#verification) when it was restored)                                                                                                                                                                                                                                                                                                                                                                                                                                               | `kept verbatim` — a baseline defect of row 6's class, not a transport loss; re-aiming them at the legacy tree is the human's                                                                                                                                                                                                                                                                                                                                                                                                            | human                 |          |
| 21  | [`src/lib/study-lenses/README.md`](../../../src/lib/study-lenses/README.md), the package's top-level contract — its 23-entry glossary (§ Glossary — the ubiquitous language, "the naming contract for the whole package"), of which the shell's fourteen terms touch eight: _snippet_, _embodiment_, _applicability_ and _Facts_ by name, and _phase accessibility_, _fact stage_ (inside _Facts_, no entry head of its own), the phase/stage split inside _lifecycle_ and _snippet type_ (which _goal_ replaces) by substitution; plus its §§ The five phases and The lifecycle is the interaction model and its opening sentence ("An interactive JavaScript study environment"), which the mission's language-agnostic target reverses at package level; no unit and no wave names the file | `split → rows 23, 24` (the human ruled on 2026-09-17 that the campaign edits the file under the migration discipline: the glossary entries are unit 1's, the JS-specific sections unit 6's)                                                                                                                                                                                                                                                                                                                                             | ledger                |          |
| 22  | the two JS-side carriers of the display-copy invariant the brief's [§ Deliberate reversals](../TRACK-A-LAUNCH.md#deliberate-reversals-of-the-prior-record) reverses: `embody/js/README.md` § The boundary and the `LifecyclePhaseName` doc comment in `embody/js/types.ts` — the reversal bullet says "reconciled in unit 1's ledger rows", but both are the JS module's documents, outside unit 1's four files                                                                                                                                                                                                                                                                                                                                                                                | `parked (U2)` — byte-identical until unit 2 edits the JS docs and types; the reversal is reconciled there, with the package README's `lifecycle` entry under row 21's owner                                                                                                                                                                                                                                                                                                                                                             | U2                    |          |
| 23  | the package glossary's entries the shell's fourteen terms touch — _snippet_, _embodiment_, _applicability_, _Facts_ by name; _phase accessibility_, _fact stage_ (inside _Facts_), the phase/stage split inside _lifecycle_, _snippet type_ (which _goal_ replaces) by substitution — in [`src/lib/study-lenses/README.md`](../../../src/lib/study-lenses/README.md) § Glossary — the ubiquitous language (23 entries)                                                                                                                                                                                                                                                                                                                                                                         | `parked (U1)` — byte-identical until unit 1 reconciles each touched entry with the shell's sense in the same commit as the shell README, under the migration discipline: verbatim by default, every reword a row quoting the entry's words (human ruling 2026-09-17)                                                                                                                                                                                                                                                                    | U1                    |          |
| 24  | the package README's JS-specific sections — [§ The five phases](../../../src/lib/study-lenses/README.md#the-five-phases) and [§ The lifecycle is the interaction model](../../../src/lib/study-lenses/README.md#the-lifecycle-is-the-interaction-model) (a Mermaid diagram and a five-row table asserting "every phase is a step the language specification itself names"), the quick-reference row for lifecycle phases, and the opening sentence "An interactive JavaScript study environment" (sixteen "JavaScript" in the file) — which the mission's language-agnostic target reverses at package level                                                                                                                                                                                   | `parked (U6)` — byte-identical until unit 6, which owns the interaction model, transports them into per-embodiment terms under the migration discipline (human ruling 2026-09-17); the five phrasings of "five phases" are the locator's count                                                                                                                                                                                                                                                                                          | U6                    |          |

```text
row 1 · baseline: src/lib/study-lenses/embody/** at c9bb5bf0
row 1 · quoted: n/a — whole-tree move
row 1 · discharged by: 6a981589
row 1 · locator: git show -M --name-status --format= 6a981589 | grep -c '^R100' → 28
row 2 · baseline: README.md (6 links), DOCS.md (3), notional-machine.md (5), types.ts (1 import + 2 comments), index.ts (1), derive-tokens.ts (1), tests/derive-ast.test.ts (1), tests/derive-tokens-defect.test.ts (1), all at c9bb5bf0
row 2 · quoted: [`../lib/scanning/`](../lib/scanning/README.md)
row 2 · discharged by: 6a981589 (R093 README.md, R096 x3, R098 x2, R099 x2)
row 2 · locator: git show c9bb5bf0:src/lib/study-lenses/embody/README.md | grep -oE '\]\(\.\./[^)]*\)' | wc -l → 6
row 3 · baseline: the 137 files git show -M --name-status --format= 6a981589 | grep '^M' lists
row 3 · quoted: embody/types.js · embody/index.js · embody/lifecycle-phase-order.js · ../embody/README.md · src/lib/study-lenses/embody/types.ts
row 3 · detail: distinct embody/js/ targets in the commit's added lines — types.js 76, index.js 58, types.ts 34, derive-facts.js 8, derive-accessibility.ts 7, README.md 7, notional-machine.md 5, index.ts 4, lifecycle-phase-order.js 2, derive-facts.ts 2, DOCS.md 1, node-at-span.js 1, ecma-version.js 1, derive-tokens.js 1, derive-tokens.ts 1, derive-entwined.js 1, derive-ast.js 1, tests/derive-ast.test.ts 1, tests/derive-tokens-defect.test.ts 1
row 3 · detail: re-wrapped by prettier: 18 outside files + 3 region files (README.md, DOCS.md, notional-machine.md — row 2) = the 21 the commit body counts; the seven split import lists are seven of the 18. The body's 21 was measured before the commit by prettier --list-different over the changed paths and is not reproducible after it; the second locator below reproduces the 18 from the diff instead
row 3 · discharged by: 6a981589
row 3 · locator: git show -M --format= 6a981589 | grep -E '^\+' | grep -oE 'embody/js/[A-Za-z0-9._/-]+' | sed -E 's/[.,;)]+$//' | sort -u | wc -l → 19
row 3 · locator: git show -M --format= 6a981589 | awk 'function flush(){for(k in d)if(d[k]!=a[k]){print f; return} for(k in a)if(d[k]!=a[k]){print f; return}} /^diff --git/{if(f!="")flush(); f=$4; delete d; delete a} /^[-+][^-+]/{s=substr($0,2); gsub(/embody\/js\//,"embody/",s); if(substr($0,1,1)=="-")d[s]++; else a[s]++} END{flush()}' | grep -vc 'embody/js/' → 18
row 3 · locator: git show -M --format= --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 6a981589 | grep -E '^\+[^+]' | grep -vE 'embody/|\.\./' | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';' → 2 +LifecyclePhaseName,;2 +NodePath,;1 +ScopeVariable,;2 +StageCause,;
row 4 · baseline: git show -s --format=%B 6a981589
row 4 · quoted: "similarity 96–99%" · "20 markdown documents" · "4 sandbox.html pages" · "seven trailing commas on four import lists"
row 4 · discharged by: this ledger's correction (a tree state): the four quoted strings still stand in the immutable body — the first locator counts them — and the four locators after it give the true values; the first three corrected at e7b2ae27, the fourth added in the revision that lands this block
row 4 · locator: git show -s --format=%B 6a981589 | grep -oE '96–99%|20 markdown documents|4 sandbox.html pages|seven trailing commas on four import lists' | wc -l → 4
row 4 · locator: git show -M --name-status --format= 6a981589 | grep -E '^R[0-9]+.*README' | cut -f1 → R093
row 4 · locator: git show -M --name-status --format= 6a981589 | grep '^M' | grep -c '\.md$' → 16
row 4 · locator: git show -M --name-status --format= 6a981589 | grep '^M' | grep -c sandbox.html → 5
row 4 · locator: git show -M --format= --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 6a981589 | grep -E '^\+[^+]' | grep -vE 'embody/|\.\./' | wc -l → 7
row 5 · baseline: src/lib/study-lenses/lib/scheming/reading/README.md and reading/data-model.md at 6a981589
row 5 · quoted: [`../../../embody/types.ts`](../../../embody/types.ts) · [`../../../embody/README.md`](../../../embody/README.md) · [`../../../embody/data-model.md`](../../../embody/data-model.md)
row 5 · discharged by: 189785f3 — the peer's commit ("docs: replace the enlivener seam with tagged atoms in reading/"); the locator prints nothing at HEAD from that commit on
row 5 · locator: git grep -nE '\.\./embody/(README|types|data-model)' HEAD -- src/lib/study-lenses/lib/scheming/reading | wc -l → 0
row 6 · baseline: src/lib/study-lenses/lenses/agent-lenses.concept.md at 6a981589
row 6 · quoted: ../embody/lib/evaluating/intercept/ · ../embody/language-levels/just-enough-javascript/generator/
row 6 · discharged by: —
row 6 · locator: git grep -nE 'embody/(lib/evaluating|language-levels)' HEAD -- src/lib/study-lenses/lenses/agent-lenses.concept.md | wc -l → 8
row 6 · locator: git grep -c 'embody/js/' HEAD -- src/lib/study-lenses/lenses/agent-lenses.concept.md | cut -d: -f3 → 1
row 7 · baseline: src/lib/study-lenses/lenses/debug-props/types.ts at 6a981589
row 7 · quoted: * contract in ../../embody/types.ts.
row 7 · discharged by: —
row 7 · locator: git grep -c 'contract in \.\./\.\./embody/types\.ts' HEAD -- src/lib/study-lenses/lenses/debug-props/types.ts | cut -d: -f3 → 1
row 8 · baseline: the two files at 6a981589
row 8 · quoted: [`embody`](../../src/lib/study-lenses/embody/README.md) · `embody/DOCS.md` · `src/lib/study-lenses/embody/` — the **greenfield** embody
row 8 · discharged by: —
row 8 · locator: git grep -nE 'study-lenses/embody/|`embody/DOCS\.md`' HEAD -- .planning-handoffs/spellme/EMBODY-FLAGS.md src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md | cut -d: -f3 | tr '\n' ' ' → 188 27 47
row 9 · baseline: the four files at 6a981589
row 9 · quoted: src/lib/study-lenses/embody/...
row 9 · discharged by: —
row 9 · locator: git grep -c 'study-lenses/embody/' HEAD -- DEV.md START-HERE-paren-truth-followups.md spiralearn/frogramming-and-vibetoading/study-lenses.md spiralearn/welcome-to-frogramming/study-lenses.md | cut -d: -f3 | tr '\n' ' ' → 1 5 10 10
row 9 · locator: git grep -n 'study-lenses/embody/' HEAD -- START-HERE-paren-truth-followups.md | cut -d: -f3 | tr '\n' ' ' → 180 229 251 289 372
row 10 · baseline: src/lib/study-lenses/evaluators-deprecated/intercept/sandbox.html and run/sandbox.html at c9bb5bf0
row 10 · quoted: import embody from '../../embody/index.ts'
row 10 · discharged by: 6a981589
row 10 · locator: git show -M --name-status --format= 6a981589 | grep '^M' | grep -c 'evaluators-deprecated/.*sandbox.html' → 2
row 11 · baseline: .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md at 6a981589
row 11 · quoted: [embody README § Glossary](../../src/lib/study-lenses/embody/README.md#glossary--region-terms)
row 11 · discharged by: e7b2ae27
row 11 · locator: grep -c 'embody/js/README.md#glossary--region-terms' .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md → 1
row 12 · baseline: the same file at b8458e10
row 12 · detail: § Pre-flight — j1's HALT (foreign-dirt ruling), a1's settings-line parenthetical and its gate reasoning (review-set ruling); § Phase 0 — "not yet ruled", "embody/ holds both", "two twins arrive at unit 1's 0.1 split", "After that split", "put to the human before unit 1's 0.1", the confirm-or-override sentence, the whole "Unit 1's 0.1 is a split" paragraph including "code moves in wave 1" and "cut from _TEMPLATE.md", "Moves in wave 1", "retired, not moved", the embody/js/ row's "its docs and twins arrive at unit 1's 0.1"; § Refactor shape — the wave-1 row's "git mv +", "move the JS files late (wave 1)", "the git mv is a rename nobody else touches"; § Your record — "ledgers/ opens at unit 1's 0.1 split"; § Decisions already made — the Fan-out row's "The Workflow tool is not used" (superseded from wave 1 on by the wave-1 ruling of 2026-09-17); § Phase 0 — "until the human rules it in-session" (the six-gates ruling landed)
row 12 · detail: first marked by the note's forms at e7b2ae27, 9b506367 and 3f1daffe; struck in place from this revision on. "retired, not moved" is glossed where it stands: the file was moved byte-identical with the region and is retired from embody/js/, where the transport placed it. The struck lines below are the row's fact — 17 span phrases across 15 spans and 4 callout phrases, each tagged with the brief section it must sit in — walked site by site by the struck walk under § Verification; the span-count locator reopens this row whenever a brief edit adds or drops a strike, and the editing session records the new count in the same commit
row 12 · struck (callout, top): Read with the ledger
row 12 · struck (callout, Pre-flight): j1's HALT is superseded
row 12 · struck (callout, Pre-flight): a1's parenthetical
row 12 · struck (span, Phase 0): not yet ruled
row 12 · struck (span, Phase 0): holds **both**
row 12 · struck (span, Phase 0): two twins arrive at unit 1's 0.1 split
row 12 · struck (span, Phase 0): After that split
row 12 · struck (span, Phase 0): put to the human **before unit 1's 0.1**
row 12 · struck (span, Phase 0): the human confirms or overrides
row 12 · struck (span, Phase 0): Unit 1's 0.1 is a split, and the ledger opens there
row 12 · struck (span, Phase 0): code moves in wave 1
row 12 · struck (span, Phase 0): cut from `.planning-handoffs/lens-migration/ledgers/_TEMPLATE.md`
row 12 · struck (span, Phase 0): Moves in wave 1
row 12 · struck (span, Phase 0): not moved
row 12 · struck (span, Phase 0): its docs and twins arrive at unit 1's 0.1
row 12 · struck (callout, Refactor shape): row's `git mv` landed before Phase 0
row 12 · struck (span, Refactor shape): move the JS files late (wave 1)
row 12 · struck (span, Refactor shape): the `git mv` is a rename nobody else touches
row 12 · struck (span, Your record): `ledgers/` opens at unit 1's 0.1 split
row 12 · struck (span, Decisions already made): The Workflow tool is not used
row 12 · struck (span, Phase 0): until the human rules it in-session
row 12 · discharged by: the brief's marks (a tree state): the block at its top, the strike-throughs and the callouts
row 12 · locator: tr '\n' ' ' < .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | sed 's/> //g' | tr -s ' ' | grep -oE '~~[^~]+~~' | wc -l → 15
row 13 · baseline: the tree at 6a981589
row 13 · quoted: # embody · this region
row 13 · discharged by: —
row 13 · locator: git show HEAD:src/lib/study-lenses/embody/js/README.md | grep -m1 '^# ' → # embody
row 13 · locator: git ls-tree --name-only HEAD src/lib/study-lenses/embody/ | tr '\n' ' ' → src/lib/study-lenses/embody/js
row 14 · baseline: the 137 files at 6a981589
row 14 · detail: the 13 files — evaluators/intercept/enrich-event.ts (runtime), evaluators/intercept/sandbox.html, evaluators/run/sandbox.html, evaluators/intercept/tests/{create-intercept-handle,enrich-event,intercept.browser,intercept,map-settlement,sandbox-flow-probe.claude-delete-if-stale.browser}.test.ts, evaluators/run/tests/{map-settlement,run.browser,run}.test.ts, lib/screening/tests/parse-settings.test.ts; the seven importing none of types/index/lifecycle-phase-order: intercept.browser, intercept, sandbox-flow-probe, run/map-settlement, run.browser, run, parse-settings
row 14 · discharged by: —
row 14 · locator: git show -M --format= 6a981589 | awk '/^diff --git/{f=$4} /^\+.*from .[.\/]+embody\/js\/(derive-facts|node-at-span|derive-ast|derive-entwined|derive-tokens|ecma-version)\.(js|ts)./{print f}' | sort -u | wc -l → 13
row 15 · baseline: src/lib/study-lenses/lenses/spellme/README.md at 6a981589
row 15 · quoted: [embody/README.md § Reading the embodiment](../../embody/js/README.md#reading-the-embodiment)
row 15 · discharged by: —
row 15 · locator: git grep -n '\[embody/README.md' HEAD -- src/lib/study-lenses/lenses/spellme/README.md | cut -d: -f3 | tr '\n' ' ' → 43 456
row 16 · baseline: src/lib/study-lenses/lib/scanning/README.md, orchestrate/DOCS.md, orchestrate/ux/wireframes.md at c9bb5bf0
row 16 · quoted: `../../embody/types.ts`'s `inputElements` remark · (`../../embody/notional-machine.md`) · `../embody/derive-accessibility.ts` —
row 16 · discharged by: 6a981589
row 16 · locator: git grep -nE '`(\.\./)+embody/js/[A-Za-z-]+\.(ts|md)`' HEAD -- src/lib/study-lenses/lib/scanning/README.md src/lib/study-lenses/orchestrate/DOCS.md src/lib/study-lenses/orchestrate/ux/wireframes.md | wc -l → 5
row 17 · baseline: the six files at 6a981589
row 17 · quoted: `embody/types.ts` · `embody/derive-tokens.ts` · `embody/DOCS.md`
row 17 · detail: lib/questioning/quizzing/LOSS-LEDGER.md line 69 quotes the quiz fixtures' former import string '../../../../embody/index.js' — prose about other files, whose own re-point the transport made (row 3: the seven .oracle-staged fixtures now import embody/js/index.js); resolved from LOSS-LEDGER.md's own location the string would name the legacy tree, from the fixtures' it named the region; the quotation is history and stays. It is why that file appears in the discovery sweep under § Verification
row 17 · discharged by: —
row 17 · locator: git grep -nE '`embody/[A-Za-z-]+\.(ts|md)`' HEAD -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md | grep -v 'embody/js/' | wc -l → 7
row 18 · baseline: git show 3f1daffe:.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | grep -n 'Rulings recorded after launch'
row 18 · detail: sentences the paragraph carried and where each lives now — "j1 no longer halts" (the brief, under j1's fence; § Rulings, foreign dirt) · "was not cut from _TEMPLATE.md" (this ledger's § What this ledger is; the brief, beside the struck paragraph) · "b8458e10 forward-cites the two that bind later" (§ Rulings, the clock paragraph) · "implementers and consumers" (§ Rulings, the Legacy* ruling) · "Binds first at unit 1's gate" (§ Rulings, the six gates) · "which answers the twin-transport question in § Phase 0's twin-ask bullets" (§ Rulings, the transport ruling)
row 18 · detail: the paragraph's other half, "Paths, classified rather than rewritten", stays in the brief, widened at this revision (AR-5 #4's residue item 5) — the second locator holds it
row 18 · discharged by: the brief's pointer paragraph and this ledger's § Rulings (a tree state)
row 18 · locator: awk '/^## Rulings/,/^## Verification/' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md | tr '\n' ' ' | tr -s ' ' | grep -o 'forward-cites the two that bind later\|implementers and consumers\|inds first at unit 1\|j1 no longer halts' | wc -l → 4
row 18 · locator: tr '\n' ' ' < .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | sed 's/> //g' | tr -s ' ' | grep -o 'j1 no longer halts\|not cut from' | wc -l → 2
row 18 · locator: tr '\n' ' ' < .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | tr -s ' ' | grep -o 'Paths, classified rather than rewritten' | wc -l → 1
row 19 · baseline: git show -s --format=%B e7b2ae27 9b506367 3f1daffe
row 19 · detail: the mapping — "pass-1 tail" is § Rulings; "§ Pass 2" and its fragment are § Unit 1; "item 3's loose grep" is retired (every locator reads HEAD; row 5's locator replaced it) and its false-positive finding rides row 17's detail line
row 19 · discharged by: this row (a tree state): the three bodies are immutable and the mapping lives here
row 19 · locator: for s in e7b2ae27 9b506367 3f1daffe; do git show -s --format=%B $s | grep -oE "pass-1 tail|§ Pass 2|item 3's loose grep|pass-2--the-split-unit-1-embody-shell--open"; done | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';' → 1 item 3's loose grep;4 pass-1 tail;1 pass-2--the-split-unit-1-embody-shell--open;4 § Pass 2;
row 20 · baseline: the three files at 6a981589
row 20 · quoted: ../../../embody/language-levels/just-enough-javascript/aithor/ · ../../../embody/lib/evaluating/
row 20 · discharged by: —
row 20 · locator: git grep -nE '(\.\./)+embody/(language-levels|lib/evaluating)' HEAD -- src/lib/study-lenses/lib/local-llm src/lib/study-lenses/lib/loop-guard | wc -l → 8
row 21 · baseline: src/lib/study-lenses/README.md at e28145f2 (the locators read HEAD, so a peer edit to the file surfaces as a walk difference)
row 21 · quoted: These terms are the naming contract for the whole package · applicability · embodiment · Facts · snippet · snippet type · lifecycle
row 21 · discharged by: the two child rows below (a tree state): the split is the discharge, on the ruling of 2026-09-17
row 21 · locator: grep -cE '^row 2[34] · discharged by: ' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md → 2
row 22 · baseline: src/lib/study-lenses/embody/js/README.md and embody/js/types.ts at 6a981589
row 22 · quoted: § The boundary · LifecyclePhaseName
row 22 · discharged by: —
row 22 · locator: git grep -c 'LifecyclePhaseName' 6a981589 -- src/lib/study-lenses/embody/js/types.ts | cut -d: -f3 → 3
row 22 · locator: git show 6a981589:src/lib/study-lenses/embody/js/README.md | grep -c '^## The boundary' → 1
row 23 · baseline: src/lib/study-lenses/README.md § Glossary — the ubiquitous language at e28145f2
row 23 · quoted: These terms are the naming contract for the whole package · applicability · embodiment · Facts · snippet · snippet type · lifecycle · phase accessibility
row 23 · discharged by: —
row 23 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show HEAD:src/lib/study-lenses/README.md) | grep -cE '^- \*\*(snippet|snippet type|embodiment|applicability|Facts|lifecycle|phase accessibility)\*\*' → 7
row 23 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show HEAD:src/lib/study-lenses/README.md) | grep -c '^- \*\*' → 23
row 24 · baseline: src/lib/study-lenses/README.md at e28145f2, §§ The five phases and The lifecycle is the interaction model, the opening sentence
row 24 · quoted: An interactive JavaScript study environment · Every phase is a step the language specification itself names · the five-step journey; the interaction model itself
row 24 · discharged by: —
row 24 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -oE 'five[- ](flat )?(phases|step)' | wc -l → 5
row 24 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -o JavaScript | wc -l → 16
row 24 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -cE '^### (The five phases|The lifecycle is the interaction model)$' → 2
```

## Unit 1 — the shell's own documents

No rows yet; the first is row 25. Unit 1's session opens this section's rows,
the parked rows included; row 23 (the package glossary's touched entries) is
already unit 1's. Baseline for the parked content:
`6a981589:src/lib/study-lenses/embody/js/{README,DOCS,notional-machine,data-model}.md`
— the same pin as unit 2's, never the working tree.

**Unit 1's scope, stated once** (the brief's
[§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) "split" paragraph is superseded and
marked so in place): unit 1 writes **only** the shell's own
`src/lib/study-lenses/embody/README.md`, `types.ts`, `DOCS.md` and
`tests/type-contracts.test.ts`, and adds rows here — and, in the same commit,
reconciles the package glossary's touched entries (row 23) under the migration
discipline the ruling of 2026-09-17 states: verbatim by default, every reword a
row quoting the entry's words, nothing compressed. It moves no JS content: the
JS docs and twins already live in `embody/js/` and stay physically there until
unit 2 edits them.

**Parked for unit 6 — and binding on unit 2.** Orchestrate-bound content gets
one row each, disposition `parked (U6)`, closer `U6`, `discharged by: —`; **unit
2 leaves every parked passage byte-identical in the `embody/js/` docs until unit
6 transports it and opens no row for it.** The passages, at the pinned baseline:

- [`embody/js/README.md` § The build](../../../src/lib/study-lenses/embody/js/README.md#the-build)
  steps 3 ("**Gate the phase-declaring lenses.**") and 4 ("**Attach what
  fits.**");
- its glossary entries _phase accessibility_, _fit / attachment_, _Gateable_,
  and _Embodiment_ — the last is a three-way split: a parent row
  `split → rows <a>, <b>, <c>` (closer `ledger`, discharged by the commit that
  opens the three) and three child rows — the term (closer `U1`), the Facts half
  (closer `U2`), the phase-payload half (closer `U6`);
- [`embody/js/DOCS.md` § Execution phases](../../../src/lib/study-lenses/embody/js/DOCS.md#execution-phases)
  phase 3 "**Gate and attach**", the `ROS`/`FIT` nodes of its `## Data flow`,
  and E4's lens-ref half in `## Embodiment decisions`;
- the twins' three study-layer sentences
  (`git grep -n 'lens' HEAD -- src/lib/study-lenses/embody/js/notional-machine.md src/lib/study-lenses/embody/js/data-model.md`):
  `notional-machine.md` "lenses choose what to teach. The contract is accuracy —
  the same contract the …" and "… lenses are gated and attached; and the whole
  structure freezes to the …"; `data-model.md` "**Held, never owned**: attached
  lens refs (their defining modules'), and …".

**Shared glossary terms in the interim.** From unit 1's commit the shell README
defines the brief's fourteen terms (the list is the brief's, quoted here; block
1 prints it from the brief) — _snippet, language, goal, embodiment, embodiment
module, phase, phase spec, accessibility, stage, stage cause, facts, opt-in_
(the brief's term; unit 1's own AR-1 may propose _applicability_, the package
glossary's word — row 21), _active embodiment, roster_ — fifteen with _freeze
exceptions_ if the agenda's second item is ruled as proposed (the JS README's
_freeze boundary_ is the JS sense). Four JS README entry heads at the pinned
baseline are the same word or a narrower sense of a shell term — _Snippet_,
_Embodiment_, _phase accessibility_, _fact stage_ — and three more shell terms
run through that README's prose in a JS sense without heading an entry: _phase_
("lifecycle", nine occurrences), _facts_ ("Facts"/"facts", the concrete
six-derivation slice, thirty-two — and a type name in the JS `types.ts`, where
the shell's _facts_ is opaque), _roster_ (eleven, every one the lens roster,
which the package README and `built-in-lenses.ts` also call a roster); block 1
under [§ Verification](#verification) prints the three counts. For those seven
the shell's sense governs the shared term from unit 1's commit until unit 2
opens one row per JS entry (`superseded in place` by the shell's definition,
`moved` into the JS module's own vocabulary, or `kept verbatim` where the JS
sense is the module's own). _language_ occurs there six times, all "language
level" or "language year" — not the shell's sense; its collision is with the
package README (row 21). The other six — _goal_, _embodiment module_, _phase
spec_, _stage cause_, _opt-in_, _active embodiment_ — occur nowhere in the JS
README at the pinned baseline (block 1 prints the counts). An entry that is both
parked (above) and colliding — _phase accessibility_, _Embodiment_ — keeps its
parked row or split; the collision is recorded on that row's detail line and
unit 2 opens no second row for it. The three-way split of _Embodiment_ (above)
is the first of unit 2's rows. The package glossary's touched entries are row
23's — unit 1's, under the same discipline; the package README's JS-specific
sections are row 24's, unit 6's.

## Unit 2 — the JS module's documents

No rows yet. Baseline pinned to
`6a981589:src/lib/study-lenses/embody/js/README.md`, `…/DOCS.md`,
`…/notional-machine.md`, `…/data-model.md` (AR-5 #1 concern 4) — never to what
unit 1 leaves. The region's `human ruling` citations get one row per file, the
file's citation count as its locator (kept, moved, or parked — never dropped
without the human): (ten files at the pinned baseline — block 1 under
[§ Verification](#verification) prints the count). Unit 1's parked rows bind
this unit (above).

## Rulings recorded here until their end-state home exists

Per [DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) a ruling
rides the campaign's durable artifact until its home is written; the closing
commit body enumerates what went where. Process rulings (gates, foreign dirt,
the review set) have no end-state document: this ledger is their home for the
campaign. Each ruling below is also cited in a commit body — `b8458e10`
forward-cites the two that bind later than the pre-flight, the `Legacy*` names
(unit 3) and the six gates (unit 1's gate). **The clock:** plan-mode rulings are
dated 2026-09-16; the first pre-flight ruling is stamped 2026-09-17 in
`b8458e10`'s body (the session's UTC clock) and fell on the same local evening —
the commits' author dates are 2026-09-16 local
(`git log --format=%ad --date=iso-local`); the rulings dated 2026-09-17 below
were given on that local date. Grep both, scoped:
`git grep -n 'human ruling 2026-09-1[67]' -- .planning-handoffs/language-agnostic-study-lenses/`.
Where a ruling below was the human's one-word assent to an agent-drafted option,
the human's word is quoted and the agent's reading of it is marked as such.

- (human ruling 2026-09-16, plan mode) Reshaped spines keep their prior contract
  under a renamed `Legacy*` alias tagged deprecated, with implementers and
  consumers re-pointed name-only in the same 0.3 commit, so every Phase-0 commit
  stays at the nine-error tsc baseline. Binds first at unit 3. Intended home:
  the `@deprecated` JSDoc on each `Legacy*` alias in the spine's `types.ts` —
  the ruling expires with the alias at wave 2's close.
- (human ruling 2026-09-16, plan mode) The JS embody region is transported to
  `embody/js/` before Phase 0, twins included — which answers the twin-transport
  question in the brief's [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) twin-ask
  bullets. Landed: `6a981589`. Home: the shell README states the layout in
  present tense at unit 1.
- (human ruling 2026-09-16, plan mode) Six Phase-0 human gates, one per unit.
  Binds first at unit 1's gate. A process ruling.
- (human ruling 2026-09-17 UTC — 2026-09-16 local) Foreign dirt is
  report-and-proceed — "ignore other peer sessions and their docs. proceed" — so
  the brief's pre-flight step j1 no longer halts. Recorded in `b8458e10`. A
  process ruling.
- (human ruling 2026-09-16) The falsification gate is closed: SICP Scheme is
  chosen. Recorded on the first Phase-0 commit body (unit 1), as the brief
  directs; intended end-state home: `embody/scm/README.md` at wave 3 (the
  brief's [§ Your record](../TRACK-A-LAUNCH.md#your-record) names the body,
  which is the timestamp, not the home).
- (human ruling 2026-09-17) **Which reviews fire on a scaffolding commit is the
  agent's call, under a standing correction** — the human's words, in order: "at
  your conservative, skeptical, careful discretion", then "no, I meant make your
  own calls on AR, but never trust your work and know you're always
  overconfident so adjust for that". **The agent's standing call under it:**
  every scaffolding commit runs `ar-1` over its documentation content and `ar-2`
  over the workflow-shaping block it rewrites, named in the prompt — this ledger
  whenever it changes — before it lands, and AR-5 runs over the campaign's SHA
  list before any handoff; AR-3 and AR-4 are n/a by
  [DEV.md § ceremony](../../../DEV.md#ceremony)'s docs-only precedent (no
  failing test, no implementation); nothing is declared n/a by the agent's own
  judgement of how novel or risky the change is — the n/a rests on a content
  fact (no failing test exists, no implementation file changes), because an
  agent told to assume its own overconfidence does not decide which review it
  may skip. The earlier `AR-1 n/a, AR-2 n/a` parenthetical was the authoring
  agent's reading, never stated by the human — the diagnosis that made this
  ruling necessary. The settings line of every scaffolding commit reads
  `ceremony: full (AR-3 n/a, AR-4 n/a)` and its body cites the verdicts. Residue
  that is MINOR only rides the next commit rather than committing alone. The
  five earlier scaffolding commits (`b8458e10`, `c9bb5bf0`, `e7b2ae27`,
  `9b506367`, `3f1daffe`) declared `AR-1 n/a, AR-2 n/a` on the authoring agent's
  reading and are not re-reviewed: the install carries no documentation content,
  and the brief and this ledger have since been reviewed under this call; AR-5
  over the campaign's SHA list reads all five as landed commits. The transport
  `6a981589` touched source and is not a scaffolding commit: its AR-1 to AR-4
  n/a were by trigger, accepted at AR-5 #1 concern 8, and AR-5 #1–#3 reviewed it
  (the AR-1 and AR-2 rounds of 2026-09-17, cited in the body of the commit that
  lands this revision). The launch brief's own design content, never reviewed by
  an AR-1, got one on 2026-09-17 — the agent's call under the same correction;
  its verdict is under [§ Records of the reviews](#records-of-the-reviews) and
  its findings are unit 1's AR-1 design agenda, the human's to rule on before
  unit 1's 0.1.
- (human ruling 2026-09-17) **AR-4 over transport-shaped commits.** The human's
  word: "ok", to the agent's question whether wave 1's transport-shaped commits
  run `ar-4` over the drafted body, the ledger and the rename post-condition
  before landing. The agent's reading of that assent: a transport-shaped commit
  is one whose body claims semantic nullity or a rename post-condition, or whose
  staged diff contains a rename (`git diff --cached -M --name-status` shows an
  `R` line); `ar-4` runs over the drafted commit body, this ledger and the
  rename post-condition before it lands; every published number is derived by
  running the published string after the body is written. The transport's own
  `AR-4 n/a` was honest by trigger and let four wrong numbers into an immutable
  body (row 4). Home: the wave-1 worker briefs and their commit bodies.
- (human ruling 2026-09-17) **Read-before-edit for scripted path-only rewrites:
  the equivalence is accepted.** The human's words: first "ok" (read by the
  agent as the default standing — a worker reads each file it edits), then,
  asked to choose in one word, "Accept the equivalence". The agent's reading:
  "scripted path-only rewrite + per-line dry-run review + semantic-null proof
  (word-diff, `tsc` and both vitest projects at baseline)" counts as
  read-before-edit for path-only rewires — the invariant's purpose (never edit
  what you have not understood — here, the legacy-tree trap, `src/lib/embody/`
  beside `src/lib/study-lenses/embody/`) was met by the dry-run review; its
  letter (read each file whole) was not; the transport's evidence stays as
  recorded
  `[relayed: the transport session — the resolver script and its dry-run log were not committed and are not reproducible; the nullity proofs in 6a981589's body are]`.
  Home: the wave-1 worker briefs.

- (human ruling 2026-09-17) **Wave 1 opens with a pause.** The human's words:
  "pause when you reach wave 1 and I'll put you in ultracode so you can start
  subsessions for the tdd work to preserve your central context". The agent's
  reading: the orchestrator stops before launching any wave-1 worker and reports
  that it has reached wave 1; the human enables ultracode; the TDD units then
  run as workflow subsessions, so the Workflow tool becomes the fan-out
  mechanism from wave 1 on and the brief's Fan-out row ("hand-launched … the
  Workflow tool is not used") is superseded from wave 1 on, not in Phase 0; the
  orchestrator's context holds the spine, the DAG and this ledger, never a
  worker's transcript. A process ruling; binds at wave 1.

- (human ruling 2026-09-17) **The package README is in scope, under the
  migration discipline.** Asked who owns
  [`src/lib/study-lenses/README.md`](../../../src/lib/study-lenses/README.md)
  (row 21), the human's words: "you can make necessary changes for this refactor
  _without losing nuance or otherwise LLMcrapifyingcompressifying what's
  there_". The agent's reading: the campaign edits that file, but only what the
  refactor requires;
  [DEV.md § Documentation migration discipline](../../../DEV.md#documentation-migration-discipline)
  governs every edit — transport is verbatim by default, every omission, merge
  or reword is a row quoting the words, and nothing is summarised, paraphrased
  for brevity or flattened in voice; the glossary entries the shell's terms
  touch are unit 1's (row 23), the JS-specific sections —
  [§ The five phases](../../../src/lib/study-lenses/README.md#the-five-phases),
  [§ The lifecycle is the interaction model](../../../src/lib/study-lenses/README.md#the-lifecycle-is-the-interaction-model),
  the opening sentence — are unit 6's (row 24), since orchestrate owns the
  interaction model. Home: rows 23 and 24 until they discharge; the closing
  commit body enumerates.

**One-shot approvals, expired on landing (kept for the record, not standing):**
(human ruling 2026-09-16, plan mode) the read-only quarry
`evaluators-deprecated/` receives path-only import re-points — landed at
`6a981589`; (human ruling 2026-09-17, "ok") the quarry's two `sandbox.html`
re-points stand, the agent's reading of "ok" to a veto offer — row 10; (human
ruling 2026-09-17, "ok") no fifth commit for AR-5 #4's residue alone — the
residue rode the commit that recorded the rulings; (human ruling 2026-09-17,
"Structural rewrite") the ledger's structural rewrite in that commit, resolving
the AR-1 and AR-2 PAUSEs over its previous shape.

## Verification

**What a session does with this section, in order:** run the acceptance test
below (it prints nothing when the record is valid); a line from blocks 2–8, or a
lower count from block 12, is a defect to fix before committing; a difference in
block 1, 9, 10 or 11 is progress to reconcile in the rows or in
[§ Losses](#losses-of-this-ledgers-own-revisions); then paste the driver's fresh
output into the record in the same commit (block 2 checks that block 10's pin is
the previous landed revision, so a stale pin is a `FLOOR:` line, not a memory).
Everything below that is reference.

Every fenced block in this section is extracted from this file and run from the
repository root, never retyped; the **driver**, the last block, does exactly
that for every block before it and prints one line per block, and its recorded
output at the end of this section is the single record — no block's result is
written down by hand. In extraction order (a new check block is inserted before
the driver, never after; block 12 names the others by that order): 1 globals
(campaign-wide values, printed) · 2 the census floor (refuses when a surface
parses as empty or short, so silence below means "checked", never "nothing
found") · 3 shape · 4 set · 5 SHA · 6 evidence walk · 7 struck walk · 8
provenance (3–8 silent by design; a line is a defect) · 9 discovery sweeps · 10
paragraph-presence scan · 11 row states (print by design) · 12 negative tests
(break scratch copies and require each check to fire) · 13 the driver. A new row
is constrained by 2–6 (and by 7 if it is row 12); a back-fill by 8. Bash fences
are this section's alone: the extractors read only between this heading and the
next, and block 2 refuses a bash fence anywhere else. The evidence walk and the
negative tests execute every locator string in this file: a reader running them
is running the ledger. Prettier cannot wrap a fence (it lengthens a fence to
four backticks where a block quotes three, which the extractors accept), so a
command that reads differently from its fence is a hand-edit. The checks live in
this file rather than in a script beside it — the agent's call, put to the human
as a trade by AR-1 #6 and left to the agent on 2026-09-17: the acceptance test's
guarantee is that what runs is what this file shows, and a second artifact would
need its own such guarantee. **The acceptance test**, run from the repository
root, prints nothing when the record is valid:
`T=$(mktemp -d); L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md; awk -v d="$T" '/^## Verification/{v=1;next} v&&/^## /{v=0} v&&/^```+bash$/{n++; g=1; next} /^```+$/{g=0} g{print > (d "/block-" n ".sh")}' "$L"; diff <(bash "$(grep -l '^# the driver$' "$T"/block-*.sh)") <(awk '/^```log$/{f=1;next} f&&/^```$/{exit} f' "$L")`.

Block 1, the globals — the transport's rename census, the region's file count,
the brief's relative links, the ten term counts over the JS README at the pinned
baseline, the brief's shell glossary as it reads today, and the measurement
[§ Unit 1](#unit-1--the-shells-own-documents) and
[§ Unit 2](#unit-2--the-js-modules-documents) cite:

```bash
printf 'renames: %s\n' "$(git show -M --name-status --format= 6a981589 | cut -f1 | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';')"
printf 'region: %s\n' "$(git ls-files src/lib/study-lenses/embody | cut -d/ -f5 | sort | uniq -c | tr -s ' ' | sed 's/^ //')"
printf 'brief links missing: %s\n' "$(grep -oE '\]\(\.\.?/[^)#]+' .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | sed 's/^](//' | sort -u | while read -r p; do test -e ".planning-handoffs/language-agnostic-study-lenses/$p" || printf '%s ' "$p"; done)"
for w in lifecycle facts roster language goal 'embodiment module' 'phase spec' 'stage cause' opt-in 'active embodiment'; do printf '%s in the JS README at 6a981589: %s\n' "$w" "$(git show 6a981589:src/lib/study-lenses/embody/js/README.md | grep -o -i -- "$w" | wc -l | tr -d ' ')"; done
printf 'the brief'"'"'s shell glossary: %s\n' "$(tr '\n' ' ' < .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | tr -s ' ' | grep -oE 'Glossary: _[^_]+_' | head -1)"
printf 'files citing human rulings under embody at 6a981589: %s\n' "$(git grep -c -i "human ruling" 6a981589 -- src/lib/study-lenses/embody | wc -l | tr -d ' ')"
```

Block 2, the census floor — a census reports, a floor refuses: each surface must
parse to at least its size at the previous landed revision (row ids are
append-only, so the counts only rise; a literal minimum carries this revision,
whose predecessor has no evidence grammar), the table ids must be exactly 1..N,
row 12 must carry its struck tags, block 10's pin must be the previous landed
revision of this file, no bash fence may sit above this section, and the
extractor must be written exactly three times (the acceptance test, block 12,
block 13); a `FLOOR:` line means a check below would have been silent for the
wrong reason:

````bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
r=$(sed 's/\\|/¦/g' "$L" | grep -cE '^\| [0-9]+ +\|')
e=$(grep -cE '^row [0-9]+ · ' "$L")
s=$(grep -cE '^row 12 · struck \((span|callout), ' "$L")
g=$(awk '/^```+text$/{f=1;next} /^```+$/{f=0} f' "$L" | grep -c .)
pr=$(git show "HEAD:$L" | sed 's/\\|/¦/g' | grep -cE '^\| [0-9]+ +\|'); pe=$(git show "HEAD:$L" | grep -cE '^row [0-9]+ · '); ps=$(git show "HEAD:$L" | grep -cE '^row 12 · struck \((span|callout), ')
[ "$r" -ge 22 ] && [ "$r" -ge "$pr" ] || echo "FLOOR: $r table rows parsed (previous revision $pr)"
[ "$e" -ge 120 ] && [ "$e" -ge "$pe" ] || echo "FLOOR: $e evidence lines parsed (previous revision $pe)"
[ "$s" -ge 21 ] && [ "$s" -ge "$ps" ] || echo "FLOOR: $s struck tags parsed (previous revision $ps)"
[ "$g" -ge 120 ] && [ "$g" -ge "$pe" ] || echo "FLOOR: $g lines inside the evidence fence"
diff <(seq 1 "$r") <(sed 's/\\|/¦/g' "$L" | awk -F'|' '/^\| [0-9]+ +\|/{n=$2; gsub(/ /,"",n); print n}' | sort -n) >/dev/null || echo "FLOOR: table ids are not exactly 1..$r"
pin=$(grep -oE 'git show "[0-9a-f]{8}:\$p"' "$L" | grep -oE '[0-9a-f]{8}')
if [ "$(git rev-parse "HEAD:$L")" = "$(git hash-object "$L")" ]; then want=$(git log -2 --format=%H -- "$L" | tail -1); else want=$(git log -1 --format=%H -- "$L"); fi
[ "$(git rev-parse "$pin")" = "$want" ] || echo "FLOOR: block 10's pin $pin is not the previous landed revision"
[ "$(awk '/^## Verification/{v=1;next} v&&/^## /{v=0} !v&&/^```+bash$/{n++} END{print n+0}' "$L")" -eq 0 ] || echo "FLOOR: a bash fence outside § Verification"
[ "$(grep -c 'awk -v d="\$T" ' "$L")" -eq 3 ] || echo "FLOOR: the extractor is not written exactly three times"
````

Block 3, the shape check — both surfaces carry the same row ids with no
duplicate, every table row has five cells, every evidence line is in the
six-field grammar, every row has exactly one `discharged by` line and at least
one locator, `struck` lines belong to row 12 only, every `discharged by` is
exactly `—` (nothing after it), names a commit, or says `a tree state`, and no
line carries a stray arrow (silent means pass):

````bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
ids() { sed 's/\\|/¦/g' "$L" | awk -F'|' '/^\| [0-9]+ +\|/{n=$2; gsub(/ /,"",n); print n}'; }
comm -3 <(ids | sort -u) <(grep -E '^row [0-9]+ · ' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | sort -u) | sed 's/^/id on one surface only: /'
ids | sort | uniq -d | sed 's/^/duplicate table id: /'
sed 's/\\|/¦/g' "$L" | awk -F'|' '/^\| [0-9]+ +\|/ && NF!=7 {print "row "$2": "NF-2" cells, not 5"}'
awk '/^```+text$/{f=1;next} /^```+$/{f=0} f' "$L" | grep -vE '^row [0-9]+ · (baseline|quoted|detail|struck \((span|callout), [^)]+\)|discharged by|locator): .+' | sed 's/^/off-grammar: /'
comm -13 <(grep -E '^row [0-9]+ · discharged by: ' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | sort -u) <(ids | sort -u) | sed 's/^/row with no discharged-by line: /'
comm -23 <(ids | sort -u) <(grep -E '^row [0-9]+ · locator: ' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | sort -u) | sed 's/^/row with no locator: /'
grep -E '^row [0-9]+ · discharged by: ' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | sort | uniq -d | sed 's/^/more than one discharged-by line: /'
grep -E '^row [0-9]+ · struck' "$L" | grep -v '^row 12 ·' | sed 's/^/struck outside row 12: /'
grep -E '^row [0-9]+ · discharged by: —' "$L" | grep -v ': —$' | sed 's/^/dash with trailing text: /'
grep -E '^row [0-9]+ · discharged by: ' "$L" | grep -vE '(: —$|[0-9a-f]{8}|a tree state)' | sed 's/^/discharged-by off-form: /'
grep -E '^row [0-9]+ · locator: ' "$L" | awk -F' → ' 'NF!=2' | sed 's/^/arrow count: /'
grep -E '^row [0-9]+ · (baseline|quoted|detail|struck|discharged by)' "$L" | grep ' → ' | sed 's/^/arrow outside a locator: /'
````

Block 4, the set check — every row's disposition opens with a declared token, a
`dropped` disposition carries a dated human ruling, its closer is in the closer
set, its verified cell is `AR-5 #n @ <blob>` or empty (silent means pass):

```bash
sed 's/\\|/¦/g' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md \
| awk -F'|' '/^\| [0-9]+ +\|/{d=$4; sub(/^ +`?/,"",d); c=$5; gsub(/^ +| +$/,"",c); v=$6; gsub(/^ +| +$/,"",v);
  if (d !~ /^(kept verbatim|moved →|re-pointed \(|split → rows|superseded in place \(|parked \(U[0-9]+\)|reworded \(|corrected \(|noted \(|dropped \()/) print "row "$2": disposition off-set";
  if (c !~ /^(ledger|U[0-9]+|W[0-9]+:[A-Za-z0-9\/-]+|human|peer-session)$/) print "row "$2": closer off-set";
  if (v !~ /^(AR-5 #[0-9]+ @ [0-9a-f]{8})?$/) print "row "$2": verified off-set";
  if (d ~ /^dropped \(/ && d !~ /human ruling 20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]/) print "row "$2": dropped without a dated ruling"}'
```

Block 5, the SHA check — every 8-hex token in a `discharged by` line is a landed
commit (silent means pass):

```bash
grep -E '^row [0-9]+ · discharged by:' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md \
| grep -oE '\b[0-9a-f]{8}\b' | sort -u \
| while read -r s; do git cat-file -e "$s^{commit}" 2>/dev/null || echo "UNRESOLVED $s"; done
```

Block 6, the evidence walk — every locator is run and its live output compared
with the recorded one. Silent means every recorded output is still current
(whether the command computes the row's fact is the reviewer's read — §
Columns); a line marked `(open)` is progress on an undischarged row — the fact
moved, the session that sees it records the new output or discharges the row; a
line marked `(discharged)` is a regression that makes that row OPEN:

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
open=$(grep -E '^row [0-9]+ · discharged by: —$' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | tr '\n' ' ')
grep -E '^row [0-9]+ · locator: ' "$L" | while IFS= read -r line; do
  n=${line#row }; n=${n%% ·*}
  cmd=${line#*· locator: }; cmd=${cmd% → *}; want=${line##* → }
  got=$(bash -c "$cmd" 2>&1 | tr '\n' ' ' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//'); want=$(printf '%s' "$want" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  [ "$got" = "$want" ] && continue
  case " $open " in *" $n "*) printf 'row %s (open): fact moved — recorded [%s] live [%s]\n' "$n" "$want" "$got";; *) printf 'row %s (discharged): FAIL — recorded [%s] live [%s]\n' "$n" "$want" "$got";; esac
done
```

Block 7, the struck walk — every `struck` phrase of row 12 sits inside a
strike-through span, or a callout, of the brief section its tag names (`top` is
the text before the first heading); a span phrase is never satisfied by a
callout. What it buys over row 12's span count: the count says a mark was added
or lost, this says which phrase and in which section. Blind spot: a second,
un-struck copy of a span phrase elsewhere in the same section trips nothing here
and leaves the span count unchanged (silent means pass; the census floor guards
against an emptied list):

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
B=.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md
sect() { awk -v s="$1" 'BEGIN{p=(s=="top")} /^## /{p=($0==("## " s))} p' "$B"; }
grep -E '^row 12 · struck \((span|callout), [^)]+\): ' "$L" | while IFS= read -r line; do
  kind=${line#*struck (}; kind=${kind%%,*}; s=${line#*, }; s=${s%%): *}; ph=${line#*): }
  if [ "$kind" = span ]; then marks=$(sect "$s" | tr '\n' ' ' | sed 's/> //g' | tr -s ' ' | grep -oE '~~[^~]+~~'); else marks=$(sect "$s" | awk '/^> /{sub(/^> /,""); printf "%s ", $0; next} {print ""}' | grep '⚠' | tr -s ' '); fi
  printf '%s\n' "$marks" | grep -qF -- "$ph" || echo "row 12: no $kind in § $s carries — $ph"
done
```

Block 8, the provenance check — a row carrying `verified` reads the same, table
line and evidence lines, as it did in the blob that round reviewed; the verified
cell is blanked on both sides so the back-fill itself is not an edit, and a blob
that does not resolve is reported as such (silent means pass; the negative tests
exercise both branches while no row carries a value, against a blob of the
scratch copy itself — control silent, edit fires):

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
sed 's/\\|/¦/g' "$L" | awk -F'|' '/^\| [0-9]+ +\|/{n=$2; gsub(/ /,"",n); v=$6; if (match(v,/AR-5 #[0-9]+ @ [0-9a-f]{8}/)) {s=substr(v,RSTART,RLENGTH); sub(/.*@ /,"",s); print n, s}}' \
| while read -r n blob; do
  git cat-file -e "$blob" 2>/dev/null || { echo "row $n: verified blob $blob does not resolve"; continue; }
  norm() { grep -E "^row $n · |^\| $n +\|" | sed -E 's/\| *(AR-5 #[0-9]+ @ [0-9a-f]{8})? *\|$/||/; s/ +/ /g'; }
  diff <(git show "$blob" | norm) <(norm < "$L") >/dev/null || echo "row $n: edited since AR-5 verified it at blob $blob"
done
```

Block 9, the discovery sweeps — one per reference class the rows enumerate:
relative `../embody/` paths under `src/lib/study-lenses/` outside `embody/js/`;
bare backticked `embody/<file>` mentions there and in the live flag file;
absolute `study-lenses/embody/` paths in those trees and in the out-of-scope
files row 9 names. Each recorded set is exactly the files the rows cover
(relative: rows 6, 7, 17, 20; bare: row 17; absolute: rows 8, 9); a file that
appears and is not in the recorded set is a row nobody has opened:

```bash
rel=$(git grep -nE '(\.\./)+embody/' HEAD -- src/lib/study-lenses | grep -v 'embody/js/' | cut -d: -f2 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
bare=$(git grep -nE '`embody/[A-Za-z-]+\.(ts|md|js)`' HEAD -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md | grep -v 'embody/js/' | cut -d: -f2 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
abs=$(git grep -n 'study-lenses/embody/' HEAD -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md DEV.md START-HERE-paren-truth-followups.md spiralearn | grep -v 'embody/js/' | cut -d: -f2 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
printf 'relative: %s\nbare: %s\nabsolute: %s\n' "$rel" "$bare" "$abs"
```

Block 10, the paragraph-presence scan — every paragraph of the brief and the
ledger at the previous landed revision of this ledger, pinned (`3f1daffe`; the
next revision re-pins to the one this commit lands as, so the record stays
reproducible after landing), whose first sixty characters no longer occur in the
working copy, flattened with the driver's own record excluded (the record quotes
this scan's lines and would otherwise satisfy it); tables, fences, headings and
list items skipped. Its output is the floor of
[§ Losses](#losses-of-this-ledgers-own-revisions): every line here is reconciled
there:

````bash
for f in ledgers/embody.md TRACK-A-LAUNCH.md; do
  p=.planning-handoffs/language-agnostic-study-lenses/$f
  cur=$(awk '/^```+log$/{f=1;next} f&&/^```+$/{f=0;next} !f' "$p" | sed 's/^> //' | tr '\n' ' ' | tr -s ' ')
  git show "3f1daffe:$p" | awk -v RS= '{sub(/^> /,""); gsub(/\n> /,"\n"); gsub(/\n/," "); gsub(/ +/," "); print}' | while IFS= read -r para; do
    case "$para" in '|'*|'```'*|'#'*|'- '*|'row '*) continue;; esac
    key=$(printf '%s' "$para" | cut -c1-60)
    printf '%s' "$cur" | grep -qF -- "$key" || printf '%s: %s\n' "$f" "$key"
  done
done
````

Block 11, row states — the status this file's opening paragraph refuses to
narrate; the last group is the close condition's failure set and must be empty
at every AR-5:

```bash
sed 's/\\|/¦/g' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md \
| awk -F' · ' '/^row [0-9]+ · discharged by: /{n=$1; sub(/^row /,"",n); open[n]=($2=="discharged by: —")}
  /^\| [0-9]+ +\|/{split($0,c,"|"); n=c[2]; gsub(/ /,"",n); v=c[6]; gsub(/^ +| +$/,"",v); ver[n]=(v!=""); k=c[5]; gsub(/^ +| +$/,"",k); closer[n]=k}
  END{for(n in open) if(n+0>mx) mx=n+0; for(n=1;n<=mx;n++){if(!(n in open)) continue; t++; if(open[n]){o++; os=os" "n; k=closer[n]; if(k=="human")h=h" "n; else if(k=="peer-session")p=p" "n; else if(k=="ledger")l=l" "n; else u=u" "n} else if(ver[n]){cv++; cs=cs" "n} else {cp++; ps=ps" "n}}
  printf "%d rows: closed+verified %d (%s ) · closed, verification pending %d (%s ) · open %d (%s ) — open by closer: human (%s ) · peer-session (%s ) · unit or wave (%s ) · ledger, overdue (%s )\n", t, cv, cs, cp, ps, o, os, h, p, u, l}'
```

Block 12, the negative tests — scratch copies of the two files, each broken one
way by the test itself (never by ambient tree state, and on whichever row is
open at the time or on a synthetic row, so discharging a row breaks no test),
and the check that must catch it, re-pointed at the copies by extraction number
(2 census, 3 shape, 4 set, 5 SHA, 6 walk, 7 struck, 8 provenance — a block
inserted before any of these renumbers the `run` calls, and the count line
self-reports the breakage); every test must fire:

````bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
B=.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md
T=$(mktemp -d); cp "$L" "$T/embody.md"; cp "$B" "$T/brief.md"
awk -v d="$T" '/^## Verification/{v=1;next} v&&/^## /{v=0} v&&/^```+bash$/{n++; g=1; next} /^```+$/{g=0} g{print > (d "/block-" n ".sh")}' "$L"
run() { sed "s#$L#$T/$2#g; s#$B#$T/brief.md#g" "$T/block-$1.sh" | bash 2>&1; }
fired=0; total=0
t() { total=$((total+1)); if [ -n "$2" ]; then fired=$((fired+1)); else echo "negative test did not fire: $1"; fi; }
cp "$T/embody.md" "$T/m1.md"; printf 'row 99 · discharged by: —\n' >> "$T/m1.md"; t "an evidence line without a table row" "$(run 3 m1.md | grep 'one surface')"
o=$(grep -m1 -E '^row [0-9]+ · discharged by: —$' "$T/embody.md" | sed -E 's/^row ([0-9]+).*/\1/')
cp "$T/embody.md" "$T/m2.md"; sed -i.bak "s/^row $o · discharged by: —\$/row $o · discharged by: — (note)/" "$T/m2.md"; t "a dash with trailing text" "$(run 3 m2.md | grep 'trailing')"
cp "$T/embody.md" "$T/m3.md"; printf '| 98  | synthetic | `noted (synthetic)` | U3x | |\nrow 98 · discharged by: —\n' >> "$T/m3.md"; t "a closer off the set" "$(run 4 m3.md | grep 'closer off-set')"
cp "$T/embody.md" "$T/m4.md"; sed -i.bak 's/^row 1 · discharged by: 6a981589$/row 1 · discharged by: deadbeef/' "$T/m4.md"; t "an unresolved commit" "$(run 5 m4.md | grep UNRESOLVED)"
cp "$T/embody.md" "$T/m5.md"; sed -i.bak "s/grep -c '^R100' → 28$/grep -c '^R100' → 27/" "$T/m5.md"; t "a regressed locator on a discharged row" "$(run 6 m5.md | grep 'discharged): FAIL')"
cp "$T/brief.md" "$T/brief.keep"; sed -i.bak 's/~~Moves in wave 1~~/Moves in wave 1/' "$T/brief.md"; t "an un-struck span phrase" "$(run 7 embody.md | grep 'no span')"; cp "$T/brief.keep" "$T/brief.md"
blob=$(git hash-object -w "$T/embody.md" | cut -c1-8); cp "$T/embody.md" "$T/m7c.md"; sed -i.bak -E "s/^(\| 1 +\|.*\| ledger +\|) +\|$/\1 AR-5 #9 @ $blob |/" "$T/m7c.md"; c=$(run 8 m7c.md); t "a verified value with no edit stays silent (control)" "$([ -z "$c" ] && echo silent)"
cp "$T/m7c.md" "$T/m7.md"; sed -i.bak 's/^row 1 · quoted: n\/a — whole-tree move$/row 1 · quoted: n\/a — edited/' "$T/m7.md"; t "an edited evidence line under a verified value" "$(run 8 m7.md | grep 'edited since')"
cp "$T/embody.md" "$T/m8.md"; sed -i.bak -E "s/^(\| 1 +\|.*\| ledger +\|) +\|$/\1 AR-5 #9 @ 00000000 |/" "$T/m8.md"; t "a verified blob that does not resolve" "$(run 8 m8.md | grep 'does not resolve')"
grep -v '^row 12 · struck ' "$T/embody.md" > "$T/m9.md"; t "row 12's struck lines deleted" "$(run 2 m9.md | grep 'FLOOR')"
sed 's/^```text$/```console/' "$T/embody.md" > "$T/m10.md"; t "the evidence fence relabelled" "$(run 2 m10.md | grep 'FLOOR')"
grep -v "^row $o · discharged by: —\$" "$T/embody.md" > "$T/m11.md"; t "a row with no discharged-by line" "$(run 3 m11.md | grep 'no discharged-by')"
grep -v "^row $o · locator: " "$T/embody.md" > "$T/m12.md"; t "an open row with no locator" "$(run 3 m12.md | grep 'no locator')"
cp "$T/embody.md" "$T/m13.md"; sed -i.bak -E 's/^\| 20  \|/| 19  |/' "$T/m13.md"; t "a duplicated table id" "$(run 3 m13.md | grep 'duplicate')"
cp "$T/embody.md" "$T/m14.md"; printf "row $o · discharged by: 6a981589\n" >> "$T/m14.md"; t "a second discharged-by line" "$(run 3 m14.md | grep 'more than one')"
cp "$T/embody.md" "$T/m15.md"; printf 'row 7 · struck (span, Phase 0): not moved\n' >> "$T/m15.md"; t "a struck line outside row 12" "$(run 3 m15.md | grep 'outside row 12')"
cp "$T/embody.md" "$T/m16.md"; printf '| 97  | synthetic | `dropped (stale)` | ledger | |\nrow 97 · discharged by: —\n' >> "$T/m16.md"; t "a dropped row without a dated ruling" "$(run 4 m16.md | grep 'dropped without')"
echo "negative tests: $fired of $total fired"
````

Block 13, the driver — extracts every block from this file and runs each one
that is not itself (it recognises itself by its first line, so a block appended
after it cannot make it recurse, and it prints a `FLOOR:` line if it is not the
last block), one line per block, multi-line output joined with `¶`; its recorded
output follows, in a `log` fence so the shape check does not read it as
evidence, and is the only record:

````bash
# the driver
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
T=$(mktemp -d); awk -v d="$T" '/^## Verification/{v=1;next} v&&/^## /{v=0} v&&/^```+bash$/{n++; g=1; next} /^```+$/{g=0} g{print > (d "/block-" n ".sh")}' "$L"
n=$(ls "$T" | wc -l | tr -d ' ')
for i in $(seq 1 "$n"); do head -1 "$T/block-$i.sh" | grep -q '^# the driver$' && continue; out=$(bash "$T/block-$i.sh" 2>&1 | awk '{printf "%s%s", (NR>1?" ¶ ":""), $0}'); printf 'block %s: %s\n' "$i" "${out:-(silent)}"; done
head -1 "$T/block-$n.sh" | grep -q '^# the driver$' || echo "FLOOR: the driver is not the last block"
````

Recorded output of the driver at this revision:

```log
block 1: renames: 137 M;1 R093;3 R096;2 R098;2 R099;28 R100; ¶ region: 36 js ¶ brief links missing:  ¶ lifecycle in the JS README at 6a981589: 9 ¶ facts in the JS README at 6a981589: 32 ¶ roster in the JS README at 6a981589: 11 ¶ language in the JS README at 6a981589: 6 ¶ goal in the JS README at 6a981589: 0 ¶ embodiment module in the JS README at 6a981589: 0 ¶ phase spec in the JS README at 6a981589: 0 ¶ stage cause in the JS README at 6a981589: 0 ¶ opt-in in the JS README at 6a981589: 0 ¶ active embodiment in the JS README at 6a981589: 0 ¶ the brief's shell glossary: Glossary: _snippet, language (the registered record; field `lang` is its id), goal, embodiment, embodiment module, phase, phase spec, accessibility, stage, stage cause, facts, opt-in, active embodiment, roster_ ¶ files citing human rulings under embody at 6a981589: 10
block 2: (silent)
block 3: (silent)
block 4: (silent)
block 5: (silent)
block 6: (silent)
block 7: (silent)
block 8: (silent)
block 9: relative: lenses/agent-lenses.concept.md lenses/debug-props/types.ts lib/local-llm/DOCS.md lib/local-llm/README.md lib/loop-guard/README.md lib/questioning/quizzing/LOSS-LEDGER.md ¶ bare: .planning-handoffs/spellme/EMBODY-FLAGS.md evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md lenses/scanme/ux/wireframes.md lib/questioning/quizzing/LOSS-LEDGER.md lib/scoping/DOCS.md lib/scoping/types.ts ¶ absolute: .planning-handoffs/spellme/EMBODY-FLAGS.md DEV.md START-HERE-paren-truth-followups.md spiralearn/frogramming-and-vibetoading/study-lenses.md spiralearn/welcome-to-frogramming/study-lenses.md evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md
block 10: ledgers/embody.md: Scope: every authored artifact that moves, splits, is reword ¶ ledgers/embody.md: Two rules taken from [FIDELITY-METHOD.md § Columns](../../l ¶ ledgers/embody.md: Columns: `#` · item · baseline location · quoted words · ¶ ledgers/embody.md: Dispositions (closed set): `kept verbatim` · `moved → <fi ¶ ledgers/embody.md: Gates (closed set): `AR-5 #n` · `U<n>` (the unit whose comm ¶ ledgers/embody.md: **Read-before-edit equivalence — proposed, unruled** (AR-5 ¶ ledgers/embody.md: **AR-4 over transport-shaped commits — proposed, unruled** ¶ ledgers/embody.md: **The scaffolding gate set — open human ruling** (AR-5 #2  ¶ ledgers/embody.md: **Unit 1's scope, stated once (the brief's [§ Phase 0](../T ¶ ledgers/embody.md: Each command below was run after this revision was written,  ¶ TRACK-A-LAUNCH.md: **Rulings recorded after launch** (2026-09-16 in plan mode a
block 11: 24 rows: closed+verified 0 ( ) · closed, verification pending 12 ( 1 2 3 4 5 10 11 12 16 18 19 21 ) · open 12 ( 6 7 8 9 13 14 15 17 20 22 23 24 ) — open by closer: human ( 6 8 9 17 20 ) · peer-session ( ) · unit or wave ( 7 13 14 15 22 23 24 ) · ledger, overdue ( )
block 12: negative tests: 17 of 17 fired
```

## Records of the reviews

Recorded here, not in a commit body, because a body is a timestamp and this file
is the home; the criterion is that these two results arrived between commits and
no body carries them, whereas every AR-5 round and every ar-1/ar-2 round over
this ledger is answered in the body of the commit that resolved it:

- **The counter-ledger question** ("name three items present in `6a981589`'s
  diff and absent from these rows"), put to a context-free reader on 2026-09-17:
  six items — (1) six `js/` implementers imported from outside, one at runtime →
  row 14, and row 3's target inventory; (2) the "21 files re-wrapped" counted
  three of row 2's files → row 3 corrected with a locator; (3) a fourth wrong
  number in `6a981589`'s body → row 4; (4) `lenses/spellme/README.md`'s two
  path-shaped link labels → row 15; (5) five delimited prose paths re-pointed
  while row 7's undelimited one was kept → row 16, and row 7 re-worded; (6)
  `agent-lenses.concept.md` line 236 re-pointed under row 6's `kept verbatim` →
  row 6 corrected. Its adjacent class (bare `embody/<file>` prose with no `../`)
  → row 17. Its verification run reproduced the rename census, the region count,
  the brief-links check, the START-HERE line grep and the sandbox count as
  `3f1daffe` published them; the loose four-file grep read the working tree and
  met the peer's then-uncommitted re-points — every locator now reads `HEAD`.
- **The launch brief's AR-1** (2026-09-17, reviewed as `opus`) → PAUSE: five
  blockers, all on agent-authored design in the brief's join contract,
  applicability signature, evaluator spec, freeze ownership and proof slice —
  none on a human ruling. They stand in the brief under
  [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) as "Unit 1's AR-1 agenda", the
  human's to rule on before unit 1's 0.1, with the package-glossary scope
  question (row 21) beside them; the campaign plan and the handoff carry the
  agent's recommendation per item.

## Losses of this ledger's own revisions

Every revision of this file is a migration of the previous one, and this section
enumerates what each dropped or changed beyond appending, one subsection per
landed revision; a session appends a subsection rather than editing an earlier
one.

### At `3f1daffe`

At `3f1daffe`: row 4 lost "measured by AR-5 #1 and re-derived" (restored, then
retired with the column that carried it); the scaffolding paragraph narrowed
"the four pre-flight commits declare … and name AR-5 over the SHA list as their
gate" to "docs and install commits declare AR-3 and AR-4 n/a", dropping
`6a981589` from the ruling's scope (the ruling below names all six); row 12's
gate moved `AR-5 #2` → `AR-5 #3` without a note; row 4's third published command
counted the region's own `sandbox.html` rename and printed 6 (corrected:
`grep '^M'` first).

### The revision after `3f1daffe`

Against `3f1daffe` ("the intermediate draft" below is the uncommitted revision
AR-1 #2 and AR-2 #2 reviewed on 2026-09-17, a state only their reports saw;
every clause about it also holds against `3f1daffe`): the `gate` column is split
into `closer` and `verified`; the `baseline location`, `quoted words` and
`discharged by` columns leave the table for the evidence block; rows 5, 6 and
9's line numbers become quoted words plus a locator (rows 7 and 8 keep line
numbers beside a locator that recomputes them); row 1's `—` becomes "n/a —
whole-tree move"; rows 2, 3, 10 and 11 move from `reworded (path only …)` to
`re-pointed`; row 12 moves from `kept verbatim` plus a note to
`superseded in place` and widens from "falsified by the transport ruling" to
"falsified by the rulings recorded after launch" (j1 and a1 join its list); row
7's closer moves `U3` → `W1:lenses/debug-props` and row 13's `U1, U2` → `U2`
(owner re-assignments: the lens's prose is its wave-1 worker's, and the interim
ends when unit 2 lands); row 6 gains its ninth reference; row 3's "21 files
re-wrapped, not reproducible" becomes 18 + 3 with a locator; row 4 gains a
fourth number; rows 1, 2, 3, 4, 10, 11 and 12 lose `verified` by the editing
rule (every one of them was edited — rows 6 and 7 never carried one; AR-5 #5
re-earns them); rows 4 and 12 are discharged by tree state rather than by a
drafted subject line (the subject-line resolver of the uncommitted intermediate
draft is gone); the closer `peer` is renamed `peer-session`; the sections are
renamed by content (the fragment `#pass-2--the-split-unit-1-embody-shell--open`
is retired and its citing sites updated); the disposition set gains
`re-pointed`, `split → rows`, `superseded in place`; the pre-assertion that AR-1
and AR-2 "fired" on this commit is gone (the body carries what ran); the
commit-group and structural-artifact definitions of the intermediate draft are
gone (the review set is per commit); the quarry re-point rulings move to the
one-shot block. In the brief, against `3f1daffe`: the four section banners of
the intermediate draft are gone in favour of one block at the top; the "Rulings
recorded after launch" paragraph becomes a pointer (row 18 enumerates what it
carried and where each sentence went); the "Unit 1's 0.1 is a split" paragraph
is struck whole rather than by its lead sentence; the twin-ask bullet's
confirm-or-override sentence, j1's HALT and "the git mv is a rename nobody else
touches" are marked; the wave-table callout moves from under
[§ Baselines at authoring](../TRACK-A-LAUNCH.md#baselines-at-authoring) (where
the intermediate draft misplaced it) to under the wave table's own fence. Also
against `3f1daffe`, enumerated after AR-2 #3 found them unenumerated: the gates
paragraph's veto rule (restored under
[§ Columns, dispositions, closers](#columns-dispositions-closers)); row 12's
former dischargers `e7b2ae27`, `9b506367`, `3f1daffe` (now in its detail line);
row 3's pre-commit measurement method (now in its detail line);
[§ Unit 2](#unit-2--the-js-modules-documents)'s occurrence (57) and line (56)
counts of `human ruling` (dropped: the per-file count is the one the rule keys
on); the read-before-edit ruling's purpose clause — "never edit what you have
not understood", the legacy-tree trap — dropped by the intermediate draft and
restored, glossed with the two paths and "by the dry-run review", in the
revision AR-1 #4 reviewed (the draft it reviewed had restored only the trap);
two verification commands — the START-HERE line grep (restored as row 9's second
locator) and the four-file `git grep -lE '(\.\./)+embody/'` with its
false-positive finding (retired: every locator reads `HEAD`; the finding rides
row 17); and the immutable bodies' pointers at retired sections (row 19). Found
by AR-1 #3 and enumerated here: row 8 gained line 27; row 9's "(GitHub URLs)"
gloss was dropped and is restored; row 10's disposition changed from "the human
may still veto, which reopens this row" to the answered veto; row 1's "(R100)"
was dropped and is restored; [§ Unit 2](#unit-2--the-js-modules-documents)'s
obligation shrank from one row per citation (57) to one row per file (10) on
AR-2 #2's over-engineering finding; the repo-wide sweep is restored under
[§ Verification](#verification) as the discovery check and found row 20. Found
by AR-2 #4: the brief's "Paths, classified rather than rewritten" paragraph is
widened to name
[§ Deliberate reversals](../TRACK-A-LAUNCH.md#deliberate-reversals-of-the-prior-record)
and the `embody/types.js` import specifier (AR-5 #4's residue item 5) and is
covered by row 18's second locator; row 12's item no longer names "today's
`embody/<file>` paths" — the classification paragraph, not row 12, carries that
rule; the three "proposed, unruled" paragraphs of `3f1daffe` (read-before-edit,
AR-4 over transport-shaped commits, the scaffolding gate set) became dated
rulings under
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists). Found by
AR-1 #4: the "scaffolding gate set — open human ruling" paragraph of `3f1daffe`,
with its two options for the human ("scaffolding commits in
`.planning-handoffs/` run AR-5 only, my call", or the precedent's set) and its
offer of `ar-1` over the ledger and the brief's note before unit 1, is gone
whole — the ruling arrived on 2026-09-17 and the options are moot; moot is still
enumerated. Found by AR-1 #5, same class: the AR-4 paragraph's "the campaign's
working default pending the human's ruling; the human may confirm or strike it
per commit" and the read-before-edit paragraph's "resolved every relative
reference to its real target and rewrote only those landing in the region" (the
resolver's method, now `[relayed: …]` in the ruling) are gone with the
paragraphs that became rulings. Found by AR-2 #5: row 9's clause "(229 and 289
are now two `check:governance` advisories)" is dropped (no reproducer — AR-2 #4
M5); row 9's rule sentence — dated briefs, resumption points and mothballed
records keep the path they describe; a live flag file is enumerated — moved to §
What this ledger is, "Out of scope"; the six-gates ruling's "this ledger and the
brief's note are its home for the campaign; the closing commit body enumerates"
was generalised into the opening paragraph of
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists) (process
rulings' home). From this revision on, no paragraph of this file outside the
driver's record and this section is edited without an entry here — the unit
sections included, since block 10 scans them. Found by AR-2 #6: row 7's
disposition was re-worded ("prose, not an import; unit 3 decides" → "a resolver
miss, not a deliberate exception", the counter-ledger's fifth item —
[§ Records of the reviews](#records-of-the-reviews)); `moved → <file § heading>`
loosened to `moved → <target>` (a heading where one applies), because whole-tree
moves have no heading; the parked entry head "_Embodiment — the Facts plus the
five phase payloads_" is shortened to "_Embodiment_" under
[§ Unit 1](#unit-1--the-shells-own-documents). Rule for this section: the
enumeration is built from `git diff` against the previous landed revision of
this file, never from memory, and the paragraph-presence scan under
[§ Verification](#verification) is its mechanical floor — every paragraph of the
committed file whose opening words no longer occur in the working copy is listed
there and reconciled here. The scan's list at this revision, reconciled: the
ledger's opening "Scope:" paragraph became
[§ What this ledger is](#what-this-ledger-is); "Two rules taken from
FIDELITY-METHOD.md" became the three-rule "Borrowed, and not borrowed"
paragraph; the "Columns:", "Dispositions (closed set):" and "Gates (closed
set):" paragraphs became
[§ Columns, dispositions, closers](#columns-dispositions-closers) (the column
split above); the three "proposed, unruled" / "open human ruling" paragraphs
became dated rulings (above); "Unit 1's scope, stated once" lost its "where the
two differ, this section governs" clause (precedence is stated once, in
[§ What this ledger is](#what-this-ledger-is)); "Each command below was run
after this revision was written" — [§ Verification](#verification)'s intro and
its hand-recorded outputs — became the driver's record; the brief's "Rulings
recorded after launch" paragraph is row 18.
