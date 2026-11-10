# `embody` — the campaign's fidelity ledger

**Status** is computed, never narrated: it is the row-states line in the
driver's record under [§ Verification](#verification), and the record is valid
only when the acceptance test stated there — a fresh run of the driver diffed
against the record, and refused if any of blocks 2–8 printed a line — prints
nothing; no result under that heading is written by hand. The file is named for
the region whose transport opened it; its scope is the whole campaign — units
3–6 add sections here rather than opening `ledgers/<unit>.md`.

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
`src/lib/embody/**/.handoff/`) — and the legacy `src/lib/embody/**` tree whole
(renamed `src/lib/embody--deprecated/` by the layout transport's ninth commit,
its references re-pointed path-only, its contents untouched), five of whose live
files name `src/lib/study-lenses/embody/lib/evaluating/…` paths this region
never held, a defect of that tree's own in row 6's class (the fifth AR-5 round,
concern 8) — keep the path they describe and are not enumerated; a live flag
file is (row 8). `lib/scheming/` was never edited until the layout ruling of
2026-09-21: from the layout transport's first commit its links are re-pointed
path-only (row 75) and the shelf itself moves at the transport's seventh commit,
under `languages/scm/`, with the peers committed and on hold by the human's
word; a `peer-session` row is learned by its locator, run against `HEAD`, and
discharged when that locator prints nothing.

## Vocabulary

- **unit** `U0`–`U6`: `U0`, the package-level Phase 0 over the package
  README/DOCS and the container READMEs (the two-tier ruling of 2026-09-21,
  [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)), then
  the six Phase-0 units in the brief's order — `embody/` shell, `embody/js/`,
  `lenses/`, `evaluators/`, `language-levels/`, `orchestrate/`
  ([TRACK-A-LAUNCH.md § Phase 0](../TRACK-A-LAUNCH.md#phase-0), "Unit order").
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
- **the layout transport**: the nine path-only commits of 2026-09-21 that move
  the tree into `contracts/`, `lenses/`, `languages/<id>/`, `orchestrate/` and
  the generic `lib/` (the layout ruling in
  [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)); "the
  transport" alone still names `6a981589`. From its second commit on, the JS
  module this ledger's dated sections call `embody/js/` lives at
  `languages/js/embodiments/js/`; a dated section keeps the spelling of its day,
  a living row spells the path of the index it reads.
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
- **structural artifact**: the retired DEV.md § AR-2's term
  (`git show 483663bc^:DEV.md`, its Provide line); not redefined here.
- **block**, **driver**, **record**, **acceptance test**, **census floor**,
  **negative test**, **revision**: [§ Verification](#verification)'s words — a
  _block_ is one fenced command there; the _driver_ is the last block, which
  runs the others; the _record_ is the driver's output as it stood when the
  revision was written; the _acceptance test_ diffs a fresh run against it and
  refuses any line from blocks 2–8 that is not silent; the _census floor_
  refuses a surface that parses short; a _negative test_ breaks a scratch copy
  and requires a block to fire, grepping for a fragment of the line its check
  prints, never for a class of line — so an edit that did not apply leaves the
  block as silent as on the unedited copy and the test reports itself; a
  _control_ makes the same kind of edit legitimately and requires the block to
  stay silent, so it cannot report an unapplied edit, and every control asserts
  that its edit applied; the count line counts both; a _revision_ is one landed
  commit of this file.
- **locator**: the command on a row's evidence line that recomputes the row's
  fact; where it reads the tree it reads `HEAD`, except over this campaign's own
  directory, where it reads the working copy being committed, and except over a
  path inside the committing unit's own pathspec, where it reads the index — the
  copy being committed (`git show :<path>`, `git ls-files`) — so that the record
  stays valid on both sides of a commit that changes `src/` and this ledger
  together; a peer's unstaged edits discharge nothing either way, while a peer's
  _staged_ edit is indistinguishable from the unit's own — the shared index is
  the limit, and the mitigation is to stage and run the acceptance test in the
  same step as the commit (the index exception was added by unit 1, 2026-09-17,
  on the same ground as the campaign-directory one;
  [§ Losses](#losses-of-this-ledgers-own-revisions) enumerates). From the layout
  transport on (2026-09-21) the rule reads: a locator over a path the commit
  changes — moves or edits — reads the index; over an unchanged path it reads
  `HEAD`; where the two print the same, the record says which. At the next
  commit that touches this ledger, a _living_ fact's index locator is re-pointed
  to `HEAD:` (the exception is transient by procedure — AR-5 #6, concern 4),
  while a _commit-fact_ row — a move, a re-point census, a formatting set, a
  byte identity — is pinned to the landed SHA (`git show -M <sha>`,
  `git ls-tree <sha>`, `git grep <sha>`, `git rev-parse <sha>:<path>`) and never
  moves again, the form rows 1–4 took; living sweeps belong in block 9, which
  reads the index for the same reason. A HEAD read is any command whose output
  depends on HEAD's content of a path — `git show HEAD:`, `git grep … HEAD --`,
  `git diff … HEAD --`, `git diff --stat <sha> HEAD`, `git log` — not only the
  `HEAD:` spelling: the re-point at `67f85e3d` matched the spelling and missed
  row 22's `git diff … HEAD` (row 88). From the second commit on the check is
  block 6's second loop, the two-sided walk: every locator that reads HEAD over
  a path in the staged pathspec is run in its HEAD form and its index form, and
  the two must print the same — a locator that differs is re-pointed to the
  index; one that prints the same may stay on HEAD — over an edited path only;
  over a path the commit moves, the HEAD form is vacuous once the move lands,
  and block 6's second check prints it whatever it prints (a verified row is
  never re-pointed for an invariant value over an edited path, since the edit
  would trip block 8). A locator whose recorded output is 0 carries a presence
  witness on the same row — a sibling locator that prints a non-zero count over
  the same path — because a zero over a path that does not exist is a zero too.
  A commit command is chained to the edits that fill its body with `&&`, never a
  semicolon (row 106: the one body that landed with a placeholder).
- **a1 … a5, g1 … g4, j1, j2**: the pre-flight steps of the brief's
  [§ Pre-flight](../TRACK-A-LAUNCH.md#pre-flight).
- **residue**: a review's concerns carried to a later commit rather than fixed
  in the reviewed one.
- **OPEN** is a row state (the rules under
  [§ Columns, dispositions, closers](#columns-dispositions-closers)) and nothing
  else; blocks 4, 6 and 11 compute the first of its three sources only — a
  `discharged by` of `—` — and call that `open`.
- **AR-5 #n**: the campaign's nth pre-merge round; its findings and the
  responses are in the commit body that opens "resolving AR-5 #n's findings",
  resolved to one hash by
  `git log --format=%h --grep="resolving AR-5 #n's findings" -- .planning-handoffs/language-agnostic-study-lenses`
  (#1 → `e7b2ae27`, #2 → `9b506367`, #3 → `3f1daffe`, #4 → `71a8866e`, #5 →
  `5a7a981b`; #6 → the layout transport's first commit, whose body carries that
  phrase). From AR-5 #6 on, a round's resolving body opens with the round's
  verdict, its certainty, the SHA list it reviewed and the reviewed-as model id,
  and every number that body publishes is derived by running the published
  string after the body is written (AR-5 #5, concern 1; `5a7a981b` predates the
  opening-line rule and row 70 records it).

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
  never the working tree — or the index, over a path inside the committing
  unit's own pathspec ([§ Vocabulary](#vocabulary), _locator_): a peer's
  uncommitted edits discharge nothing.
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
  that records the mismatch clears its `verified`. A round back-fills `verified`
  only onto a discharged row: a row whose `discharged by` is `—` carries no
  value, and the set check reports one (added by unit 1's follow-up revision,
  2026-09-17, so that the check, not a reader, holds the rule).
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

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | closer                | verified           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------------------ |
| 1   | the whole region: 36 tracked files (13 implementers, `index.ts`, `types.ts`, `lifecycle-phase-order.ts`, `sandbox.html`, `README.md`, `DOCS.md`, `notional-machine.md`, `data-model.md`, 15 tests)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `moved → src/lib/study-lenses/embody/js/**` (same names one directory down; 28 files byte-identical, R100)                                                                                                                                                                                                                                                                                                                                                                                                                              | ledger                | AR-5 #5 @ 0164f743 |
| 2   | outward relative references inside 8 moved files (the evidence lists them)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `re-pointed (path only — one ../ deeper; prettier re-wrapped README.md, DOCS.md, notional-machine.md)`                                                                                                                                                                                                                                                                                                                                                                                                                                  | ledger                | AR-5 #5 @ 0164f743 |
| 3   | every reference to a moved file from outside the region: 137 files (evaluators 20, evaluators-deprecated 11, lenses 38, lib 45, orchestrate 23) — imports, doc links, html script tags, `.oracle-staged` fixtures, prose paths                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `re-pointed (path only: embody/ → embody/js/; nineteen distinct targets, not the three the commit body names — rows 14 and 16 carry the two kinds it omits; 18 outside files re-wrapped by prettier, which with row 2's three make the body's 21; seven of the 18 are import lists split across lines, each gaining one trailing comma)`                                                                                                                                                                                                | ledger                | AR-5 #5 @ 0164f743 |
| 4   | `6a981589`'s body: four wrong numbers (immutable)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `corrected (README.md is R093, not "96–99%"; 16 markdown documents re-pointed among the 137 outside files, not 20 — 20 counted the region's own four docs, of which data-model.md had no change; 5 sandbox.html pages, not 4 — 3 live, 2 quarry; seven import lists split, not "four" — four is the count of distinct identifiers that gained the comma)`                                                                                                                                                                               | ledger                | AR-5 #5 @ 0164f743 |
| 5   | `src/lib/study-lenses/lib/scheming/reading/README.md` (three links) and `reading/data-model.md` (one) — links into the old root                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `kept verbatim` by this campaign — `lib/scheming/` is isolated and untouched (standing ruling); the peer re-pointed all four in its own commit `189785f3` (2026-09-17), which discharges the row                                                                                                                                                                                                                                                                                                                                        | peer-session          | AR-5 #7 @ 1be67ce5 |
| 6   | `src/lib/study-lenses/lenses/agent-lenses.concept.md` — nine references into `embody/`: eight kept dangling (this row); the ninth, line 236, resolved into the region and was re-pointed (row 3's group)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `kept verbatim` — the eight were dangling at baseline (paths the region never held; the author meant the legacy `src/lib/embody/` tree): a baseline defect, not a transport loss; re-aiming them at the legacy tree is the human's                                                                                                                                                                                                                                                                                                      | human                 |                    |
| 7   | `src/lib/study-lenses/lenses/debug-props/types.ts` line 10 — JSDoc prose naming the old root                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `kept verbatim` — a resolver miss, not a deliberate exception: five delimited prose paths were rewritten (row 16) and this undelimited one was not; which rule missed it is not reproducible (the resolver was not committed). It re-resolves to the shell's `types.ts` once unit 1 writes it; the wave-1 `debug-props` worker decides its wording                                                                                                                                                                                      | W1:lenses/debug-props |                    |
| 8   | `.planning-handoffs/spellme/EMBODY-FLAGS.md` line 188 (a live flag file of a foreign campaign) and `src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` lines 27 and 47 (quarry prose)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `kept verbatim` — outside the campaign's scope; enumerated because a flag file is read live, not as history; reported, not edited                                                                                                                                                                                                                                                                                                                                                                                                       | human                 |                    |
| 9   | absolute references outside scope: `spiralearn/frogramming-and-vibetoading/study-lenses.md` and `spiralearn/welcome-to-frogramming/study-lenses.md` (ten lines each; GitHub URLs, so a re-point is a URL edit), `START-HERE-paren-truth-followups.md` (five lines), `DEV.md` (one line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `kept verbatim` — out of scope (curriculum docs, a foreign handoff, governance); the human decides                                                                                                                                                                                                                                                                                                                                                                                                                                      | human                 |                    |
| 10  | the quarry's two `sandbox.html` pages (`evaluators-deprecated/{intercept,run}/sandbox.html`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `re-pointed (path only — one step past the ruling's list of 9 .ts files; put to the human as a veto, answered "ok" (human ruling 2026-09-17), read by the agent as the veto declined)`                                                                                                                                                                                                                                                                                                                                                  | ledger                | AR-5 #5 @ 0164f743 |
| 11  | the brief's own link at [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) (the `embody/js/` row)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `re-pointed (path only → …/embody/js/README.md#…; broken by the move, unenumerated in 6a981589 — AR-5 #1 concern 1; → …/languages/js/embodiments/js/README.md#… at the layout transport's second commit, 2026-09-21)`                                                                                                                                                                                                                                                                                                                   | ledger                | AR-5 #7 @ 1be67ce5 |
| 12  | the brief's sentences falsified by the rulings recorded after launch — in [§ Pre-flight](../TRACK-A-LAUNCH.md#pre-flight), [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0), [§ Refactor shape](../TRACK-A-LAUNCH.md#refactor-shape), [§ Your record](../TRACK-A-LAUNCH.md#your-record) and [§ Decisions already made](../TRACK-A-LAUNCH.md#decisions-already-made); the evidence lists every one                                                                                                                                                                                                                                                                                                                                                                                                     | `superseded in place (each sentence is struck through where it stands, with its pointer; a code-block sentence gets a callout under its fence; one block at the top of the brief lists them by section and points here for precedence; the brief's history stays readable)`                                                                                                                                                                                                                                                             | ledger                | AR-5 #8 @ f8752bbf |
| 13  | `src/lib/study-lenses/embody/` between the transport and unit 1: no `README.md`, no `DOCS.md`; `embody/js/README.md` is still titled `# embody` and describes the whole factory                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `noted (the human's 2026-09-16 transport ruling implies the interim; time-boxed by the agent in resolving AR-5 #1 concern 4: unit 1 writes the shell's docs, unit 2 edits the JS docs; no worker is briefed against embody/js/README.md before unit 2 lands)`                                                                                                                                                                                                                                                                           | U2                    |                    |
| 14  | outside code reaches past `index.ts` and `types.ts` into six `js/` implementers — `derive-facts`, `node-at-span`, `derive-ast`, `derive-entwined`, `derive-tokens`, `ecma-version` — from 13 files: ten test files, the two live evaluator `sandbox.html` pages and one runtime module, `evaluators/intercept/enrich-event.ts`; seven of the 13 import none of the three targets the body names                                                                                                                                                                                                                                                                                                                                                                                                | `noted (a fact the transport preserved path-for-path; whether the shell's contract lets outside code import a module's implementers directly is unit 1's to decide and its README to state)`                                                                                                                                                                                                                                                                                                                                            | U1                    | AR-5 #8 @ f8752bbf |
| 15  | `src/lib/study-lenses/lenses/spellme/README.md` lines 43 and 456 — link labels that are paths: the target moved, the visible label still names the old root and will name a different, real document once unit 1 writes the shell's README                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `kept verbatim` — a label is prose, not a path; the wave-1 `spellme` worker owns the file and decides                                                                                                                                                                                                                                                                                                                                                                                                                                   | W1:lenses/spellme     |                    |
| 16  | five backticked relative prose paths — not links, not imports — in `lib/scanning/README.md` (two), `orchestrate/DOCS.md` (one), `orchestrate/ux/wireframes.md` (two)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `re-pointed (path only — the resolver rewrote every delimited prose path that resolves into the region; a kind 6a981589's body does not name)`                                                                                                                                                                                                                                                                                                                                                                                          | ledger                | AR-5 #8 @ f8752bbf |
| 17  | seven bare `embody/<file>` prose mentions with no `../`, invisible to the resolver — five under `src/lib/study-lenses/` and two in the live flag file row 8 enumerates, `.planning-handoffs/spellme/EMBODY-FLAGS.md` 16 (`embody/derive-tokens.ts`) and 127 (`embody/derive-ast.ts`): `lib/scoping/types.ts` 39, `lib/scoping/DOCS.md` 135, `lenses/scanme/ux/wireframes.md` 104 (`embody/derive-tokens.ts` — no shell file of that name will exist), `lib/questioning/quizzing/LOSS-LEDGER.md` 28, `evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md` 27 (row 8's second line)                                                                                                                                                                                                 | `kept verbatim` — prose about the JS module written before the split; each re-reads as the shell's once unit 1 exists; whether to re-aim them at `embody/js/` is the human's (four owners, one of them a mothballed loss ledger, one a foreign campaign's flag file) — ruled 2026-09-21 ("both yes"): re-aimed at `languages/js/embodiments/js/` by the layout transport's second commit, which discharges this row                                                                                                                     | human                 | AR-5 #7 @ 1be67ce5 |
| 18  | the brief's "Rulings recorded after launch" paragraph as committed at `3f1daffe` — five bullets, the list of every falsified sentence, the template deviation, j1, the clock                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `moved → this ledger's [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists) (the paragraph is a pointer now; every sentence it carried has a home — the falsified sentences are struck in place (row 12), the template deviation is in this ledger's opening section and beside the struck paragraph, "j1 no longer halts" is under j1's fence and in the foreign-dirt ruling, "b8458e10 forward-cites the two that bind later", "implementers and consumers" and "binds first at unit 1's gate" are in that section)` | ledger                | AR-5 #5 @ 0164f743 |
| 19  | three immutable bodies name ledger locations this revision retired: `9b506367` ("pass-1 tail", the retired "Pass 2" heading), `3f1daffe` (its settings line "ledgers/embody.md, pass-1 tail" and the fragment `#pass-2--the-split-unit-1-embody-shell--open`), `e7b2ae27` ("item 3's loose grep returns four files and the ledger says which two are false positives")                                                                                                                                                                                                                                                                                                                                                                                                                         | `corrected (the three bodies' retired pointers are mapped to their successors in this row's detail line)`                                                                                                                                                                                                                                                                                                                                                                                                                               | ledger                | AR-5 #5 @ 0164f743 |
| 20  | three docs with links into `../embody/` paths the region never held — the author meant the legacy `src/lib/embody/` tree: `lib/local-llm/DOCS.md` 301, `lib/local-llm/README.md` 18, `lib/loop-guard/README.md` 66, 67, 70, 308, 349, 351 (eight links, found by the discovery sweep under [§ Verification](#verification) when it was restored)                                                                                                                                                                                                                                                                                                                                                                                                                                               | `kept verbatim` — a baseline defect of row 6's class, not a transport loss; re-aiming them at the legacy tree is the human's — ruled 2026-09-21 ("both yes"): re-pointed into `src/lib/embody--deprecated/` by the layout transport's legacy-rename commit, which discharges this row                                                                                                                                                                                                                                                   | human                 | AR-5 #7 @ 1be67ce5 |
| 21  | [`src/lib/study-lenses/README.md`](../../../src/lib/study-lenses/README.md), the package's top-level contract — its 23-entry glossary (§ Glossary — the ubiquitous language, "the naming contract for the whole package"), of which the shell's fourteen terms touch eight: _snippet_, _embodiment_, _applicability_ and _Facts_ by name, and _phase accessibility_, _fact stage_ (inside _Facts_, no entry head of its own), the phase/stage split inside _lifecycle_ and _snippet type_ (which _goal_ replaces) by substitution; plus its §§ The five phases and The lifecycle is the interaction model and its opening sentence ("An interactive JavaScript study environment"), which the mission's language-agnostic target reverses at package level; no unit and no wave names the file | `split → rows 23, 24` (the human ruled on 2026-09-17 that the campaign edits the file under the migration discipline: the glossary entries are unit 1's, the JS-specific sections unit 6's)                                                                                                                                                                                                                                                                                                                                             | ledger                | AR-5 #5 @ 0164f743 |
| 22  | the two JS-side carriers of the display-copy invariant the brief's [§ Deliberate reversals](../TRACK-A-LAUNCH.md#deliberate-reversals-of-the-prior-record) reverses: `embody/js/README.md` § The boundary and the `LifecyclePhaseName` doc comment in `embody/js/types.ts` — the reversal bullet says "reconciled in unit 1's ledger rows", but both are the JS module's documents, outside unit 1's four files                                                                                                                                                                                                                                                                                                                                                                                | `parked (U2)` — byte-identical until unit 2 edits the JS docs and types; the reversal is reconciled there, with the package README's `lifecycle` entry under row 21's owner                                                                                                                                                                                                                                                                                                                                                             | U2                    |                    |
| 23  | the package glossary's entries the shell's fourteen terms touch — _snippet_, _embodiment_, _applicability_, _Facts_ by name; _phase accessibility_, _fact stage_ (inside _Facts_), the phase/stage split inside _lifecycle_, _snippet type_ (which _goal_ replaces) by substitution — in [`src/lib/study-lenses/README.md`](../../../src/lib/study-lenses/README.md) § Glossary — the ubiquitous language (23 entries)                                                                                                                                                                                                                                                                                                                                                                         | `parked (U1)` — byte-identical until unit 1 reconciles each touched entry with the shell's sense in the same commit as the shell README, under the migration discipline: verbatim by default, every reword a row quoting the entry's words (human ruling 2026-09-17)                                                                                                                                                                                                                                                                    | U1                    | AR-5 #8 @ f8752bbf |
| 24  | the package README's JS-specific sections — [§ The five phases](../../../src/lib/study-lenses/README.md#the-five-phases) and [§ The lifecycle is the interaction model](../../../src/lib/study-lenses/README.md#the-lifecycle-is-the-interaction-model) (a Mermaid diagram and a five-row table asserting "every phase is a step the language specification itself names"), the quick-reference row for lifecycle phases, and the opening sentence "An interactive JavaScript study environment" (sixteen "JavaScript" in the file) — which the mission's language-agnostic target reverses at package level                                                                                                                                                                                   | `parked (U6)` — byte-identical until unit 6, which owns the interaction model, transports them into per-embodiment terms under the migration discipline (human ruling 2026-09-17); the five phrasings of "five phases" are the locator's count                                                                                                                                                                                                                                                                                          | U6                    |                    |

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
row 5 · locator: git grep -nE '\.\./embody/(README|types|data-model)' HEAD -- src/lib/study-lenses/languages/scm/lib/reading | wc -l → 0
row 5 · locator: git ls-files -- src/lib/study-lenses/languages/scm/lib/reading | wc -l → 13
row 5 · detail: reading moved to languages/scm/lib/reading/ at the layout transport's seventh commit (2026-09-22); the locator reads the index over the new path, and verified is blanked for AR-5 #7 to re-earn. The two-sided walk did not name this row: a count of zero prints zero on both sides of a move — over the old path at HEAD and over a path the index no longer holds — so the walk gained its second check here (block 6): a HEAD read over a path absent from the index is printed whatever it prints. The presence witness beside the zero (13 files in the index) keeps this zero from being vacuous again; the re-point to HEAD: lands at the next ledger touch and the back-fill only in a commit after that (row 59's trap)
row 6 · baseline: src/lib/study-lenses/lenses/agent-lenses.concept.md at 6a981589
row 6 · quoted: ../embody/lib/evaluating/intercept/ · ../embody/language-levels/just-enough-javascript/generator/
row 6 · discharged by: —
row 6 · locator: git grep -nE 'embody/(lib/evaluating|language-levels)' HEAD -- src/lib/study-lenses/lenses/agent-lenses.concept.md | wc -l → 8
row 6 · locator: git grep -c 'embodiments/js/' HEAD -- src/lib/study-lenses/lenses/agent-lenses.concept.md | cut -d: -f3 → 1
row 7 · baseline: src/lib/study-lenses/lenses/debug-props/types.ts at 6a981589
row 7 · quoted: * contract in ../../embody/types.ts.
row 7 · discharged by: —
row 7 · locator: git grep -c 'contract in \.\./\.\./embody/types\.ts' HEAD -- src/lib/study-lenses/languages/js/lenses/debug-props/types.ts | cut -d: -f3 → 1
row 7 · detail: debug-props moved to languages/js/lenses/debug-props/ at the layout transport's fifth commit (2026-09-22); the JSDoc line is untouched — undelimited prose the resolver never reads — and from the new location ../../embody/types.ts resolves to nothing (before the move it happened to resolve to the shell's types.ts, which it never meant); the locator reads the index over the new path at that commit and HEAD from the seventh, where the file is untouched
row 8 · baseline: the two files at 6a981589
row 8 · quoted: [`embody`](../../src/lib/study-lenses/embody/README.md) · `embody/DOCS.md` · `src/lib/study-lenses/embody/` — the **greenfield** embody
row 8 · discharged by: —
row 8 · locator: git grep -nE 'study-lenses/embody/|`embody/DOCS\.md`' HEAD -- .planning-handoffs/spellme/EMBODY-FLAGS.md src/lib/study-lenses/evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md | cut -d: -f3 | tr '\n' ' ' → 188 27 47
row 8 · detail: the flag file is edited by the layout transport's second commit (2026-09-21) — two of row 17's bare mentions, its lines 16 and 127, re-aimed on the human's word — so the locator reads the index; the three lines row 8 names are untouched
row 9 · baseline: the four files at 6a981589
row 9 · quoted: src/lib/study-lenses/embody/...
row 9 · discharged by: —
row 9 · locator: git grep -c 'study-lenses/embody/' HEAD -- DEV.md START-HERE-paren-truth-followups.md spiralearn/frogramming-and-vibetoading/study-lenses.md spiralearn/welcome-to-frogramming/study-lenses.md | cut -d: -f3 | tr '\n' ' ' → 5 10 10
row 9 · detail: DEV.md's one mention, line 1998's `src/lib/study-lenses/embody/tests/` — a path string, not prose — is re-pointed to contracts/embody/tests/ by the layout transport's sixth commit (governance in scope, human ruling 2026-09-21), so DEV.md leaves this count (1 5 10 10 becomes 5 10 10); the curriculum's and START-HERE's mentions stay the human's, as the row says
row 9 · locator: git grep -n 'study-lenses/embody/' HEAD -- START-HERE-paren-truth-followups.md | cut -d: -f3 | tr '\n' ' ' → 180 229 251 289 372
row 10 · baseline: src/lib/study-lenses/evaluators-deprecated/intercept/sandbox.html and run/sandbox.html at c9bb5bf0
row 10 · quoted: import embody from '../../embody/index.ts'
row 10 · discharged by: 6a981589
row 10 · locator: git show -M --name-status --format= 6a981589 | grep '^M' | grep -c 'evaluators-deprecated/.*sandbox.html' → 2
row 11 · baseline: .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md at 6a981589
row 11 · quoted: [embody README § Glossary](../../src/lib/study-lenses/embody/README.md#glossary--region-terms)
row 11 · discharged by: e7b2ae27
row 11 · locator: grep -c 'languages/js/embodiments/js/README.md#glossary--region-terms' .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md → 1
row 11 · locator: grep -c 'src/lib/study-lenses/languages/js/embodiments/js/README.md' .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md → 2
row 11 · detail: the brief's two links into the module — § Deliberate reversals' link to § The boundary and the Phase-0 table's glossary link — re-pointed by hand at the layout transport's second commit (2026-09-21; the resolver skips .planning-handoffs/), row 84; verified blanked for AR-5 #7 to re-earn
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
row 12 · struck (callout, The unifying principle): superseded by the shell README
row 12 · struck (callout, The join contract): superseded by the shell
row 12 · struck (callout, Scope boundary): superseded by the layout ruling of 2026-09-21
row 12 · discharged by: the brief's marks (a tree state): the block at its top, the strike-throughs and the callouts
row 12 · locator: tr '\n' ' ' < .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | sed 's/> //g' | tr -s ' ' | grep -oE '~~[^~]+~~' | wc -l → 15
row 13 · baseline: the tree at 6a981589
row 13 · quoted: # embody · this region
row 13 · discharged by: —
row 13 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -m1 '^# ' → # embody
row 13 · detail: the second locator reads the index from unit 1's revision on — the shell's four files are in unit 1's pathspec (§ Vocabulary, locator); the interim it records ends for the shell's documents at unit 1 and for the JS README's title at unit 2
row 13 · locator: git ls-files src/lib/study-lenses/embody | wc -l → 0
row 13 · detail: the shell's four entries moved to contracts/embody/ at the layout transport's sixth commit (2026-09-22), renamed contracts/embodiments/ at U0's rename commit (2026-09-23, the human's instruction of 2026-09-22 — row 140), and src/lib/study-lenses/embody/ no longer exists; the interim this row names — a JS README titled # embody describing the whole factory — is unchanged at languages/js/embodiments/js/README.md
row 13 · detail: the module moved to languages/js/embodiments/js/ at the layout transport's second commit (2026-09-21); the shell's directory keeps its own four entries, and the module's README is still titled # embody at its new path (unit 2's edit)
row 14 · baseline: the 137 files at 6a981589
row 14 · detail: the 13 files — evaluators/intercept/enrich-event.ts (runtime), evaluators/intercept/sandbox.html, evaluators/run/sandbox.html, evaluators/intercept/tests/{create-intercept-handle,enrich-event,intercept.browser,intercept,map-settlement,sandbox-flow-probe.claude-delete-if-stale.browser}.test.ts, evaluators/run/tests/{map-settlement,run.browser,run}.test.ts, lib/screening/tests/parse-settings.test.ts; the seven importing none of types/index/lifecycle-phase-order: intercept.browser, intercept, sandbox-flow-probe, run/map-settlement, run.browser, run, parse-settings
row 14 · detail: the shell README's rule, from unit 1 — a module's public surface is its object and its own types.ts, and importing an implementer is outside the contract; the thirteen JS-era importers are tolerated as the importing regions' own risk until the wave-1 rewire re-points the tests and enrich-event.ts through the js module's surface — the tolerance is this line's, never the README's
row 14 · discharged by: the shell README's rule (a tree state)
row 14 · locator: git show -M --format= 6a981589 | awk '/^diff --git/{f=$4} /^\+.*from .[.\/]+embody\/js\/(derive-facts|node-at-span|derive-ast|derive-entwined|derive-tokens|ecma-version)\.(js|ts)./{print f}' | sort -u | wc -l → 13
row 14 · locator: git grep --cached -lE "from '[./]+(languages/js/)?embodiments/js/(derive-facts|node-at-span|derive-ast|derive-entwined|derive-tokens|ecma-version)\.(js|ts)'" -- src/lib/study-lenses | grep -v 'src/lib/study-lenses/languages/js/embodiments/js/' | wc -l → 13
row 14 · detail: re-authored at the layout transport's second commit (2026-09-21): the thirteen importers now spell the module languages/js/embodiments/js/ (../../embodiments/js/ from inside languages/js/lib/) and the shell README's links are re-pointed, so both locators read the index — the same thirteen files
row 14 · locator: git show :src/lib/study-lenses/contracts/embodiments/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'importing one is outside the contract' | wc -l → 1
row 15 · baseline: src/lib/study-lenses/lenses/spellme/README.md at 6a981589
row 15 · quoted: [embody/README.md § Reading the embodiment](../../embody/js/README.md#reading-the-embodiment)
row 15 · discharged by: —
row 15 · locator: git grep -n '\[embody/README.md' HEAD -- src/lib/study-lenses/languages/js/lenses/spellme/README.md | cut -d: -f3 | tr '\n' ' ' → 44 461
row 15 · detail: spellme moved to languages/js/lenses/spellme/ at the layout transport's fifth commit (2026-09-22); the two labels are unchanged, their lines are 44 and 461 after the re-wraps of the second and fourth commits (43 and 456 at 6a981589); the locator reads the index over the new path at that commit and HEAD from the seventh, where the file is untouched
row 16 · baseline: src/lib/study-lenses/lib/scanning/README.md, orchestrate/DOCS.md, orchestrate/ux/wireframes.md at c9bb5bf0
row 16 · quoted: `../../embody/types.ts`'s `inputElements` remark · (`../../embody/notional-machine.md`) · `../embody/derive-accessibility.ts` —
row 16 · discharged by: 6a981589
row 16 · detail: the scanning README moved to languages/js/lib/scanning/README.md in the layout transport's first commit (2026-09-21); its two prose paths gained the extra ../ the move demands and still name embody/js; the locator reads the index over all three (the commit changes the scanning README), and verified is blanked for AR-5 #7 to re-earn
row 16 · detail: at the layout transport's second commit (2026-09-21) the three prose paths spell the module's new location — ../../embodiments/js/ from the scanning README, ../languages/js/embodiments/js/ from orchestrate's two — the pattern re-authored, the count the same, still the index
row 16 · detail: at the twin's move (2026-09-23) the wireframes' path became ux/wireframes.md and its two prose paths lost one ../; the locator reads the index over the three, the count the same; verified blanked for AR-5 #8 to re-earn
row 16 · locator: git grep --cached -nE '`(\.\./)+(languages/js/)?embodiments/js/[A-Za-z-]+\.(ts|md)`' -- src/lib/study-lenses/languages/js/lib/scanning/README.md src/lib/study-lenses/orchestrate/DOCS.md src/lib/study-lenses/ux/wireframes.md | wc -l → 5
row 17 · baseline: the six files at 6a981589
row 17 · quoted: `embody/types.ts` · `embody/derive-tokens.ts` · `embody/DOCS.md`
row 17 · detail: lib/questioning/quizzing/LOSS-LEDGER.md line 69 quotes the quiz fixtures' former import string '../../../../embody/index.js' — prose about other files, whose own re-point the transport made (row 3: the seven .oracle-staged fixtures now import embody/js/index.js); resolved from LOSS-LEDGER.md's own location the string would name the legacy tree, from the fixtures' it named the region; the quotation is history and stays. It is why that file appears in block 9's relative set — row 77's quoted string, kept verbatim
row 17 · discharged by: the layout transport's second commit (a tree state; human ruling 2026-09-21, "both yes")
row 17 · locator: git grep --cached -nE '`embody/[A-Za-z-]+\.(ts|md)`' -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md | grep -v evaluators-deprecated | wc -l → 0
row 17 · locator: git grep -c 'languages/js/embodiments/js/' HEAD -- src/lib/study-lenses/languages/js/lib/scoping/types.ts src/lib/study-lenses/languages/js/lib/scoping/DOCS.md src/lib/study-lenses/languages/js/lenses/scanme/ux/wireframes.md src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md .planning-handoffs/spellme/EMBODY-FLAGS.md | cut -d: -f3 | tr '\n' ' ' → 2 1 1 1 1
row 17 · detail: re-aimed at the layout transport's second commit (2026-09-21): the four live files under src/lib/study-lenses/ — scoping/types.ts:39, scoping/DOCS.md:136, scanme/ux/wireframes.md:104, quizzing/LOSS-LEDGER.md:28 (the ruled exception to the dated-record rule, row 85) — and the flag file's lines 16 and 127 now read languages/js/embodiments/js/<file>; the quarry's dated handoff keeps its embody/DOCS.md until the human's deletion lands (block 9's bare set names it, row 8)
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
row 20 · discharged by: the layout transport's ninth commit (a tree state; human ruling 2026-09-21, "both yes")
row 20 · detail: lib/loop-guard moved to languages/js/lib/loop-guard in the layout transport's first commit (2026-09-21); its six links gained the extra ../ the move demands and still resolve into the legacy src/lib/embody tree; the locator reads the index over both (the commit edits local-llm's two docs and moves loop-guard); the item's line numbers are the baseline's — in the index the six links sit at 68, 69, 72, 311, 352 and 354 and every one resolves into the legacy tree. Human ruling 2026-09-21 ("both yes"): the links are re-pointed into src/lib/embody--deprecated/ by the transport's legacy-rename commit, which discharges this row
row 20 · locator: git grep --cached -nE '(\.\./)+embody--deprecated/(language-levels|lib/evaluating)' -- src/lib/study-lenses/lib/local-llm src/lib/study-lenses/languages/js/lib/loop-guard | wc -l → 8
row 20 · detail: re-pointed into src/lib/embody--deprecated/ at the layout transport's ninth commit (2026-09-22): the eight links resolve to the renamed legacy tree, exactly where they resolved before the rename — the human's "both yes" applied; the locator reads the index because the commit edits both files
row 20 · detail: re-pointed to HEAD at the next ledger touch (the layout transport's second commit, 2026-09-21), the standing procedure; neither file changes there
row 21 · baseline: src/lib/study-lenses/README.md at e28145f2 (the locators read HEAD, so a peer edit to the file surfaces as a walk difference)
row 21 · quoted: These terms are the naming contract for the whole package · applicability · embodiment · Facts · snippet · snippet type · lifecycle
row 21 · discharged by: the two child rows below (a tree state): the split is the discharge, on the ruling of 2026-09-17
row 21 · locator: grep -cE '^row 2[34] · discharged by: ' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md → 2
row 22 · baseline: src/lib/study-lenses/embody/js/README.md and embody/js/types.ts at 6a981589
row 22 · quoted: § The boundary · LifecyclePhaseName
row 22 · discharged by: —
row 22 · locator: [ "$(git rev-parse HEAD:src/lib/study-lenses/languages/js/embodiments/js/types.ts)" = "$(git rev-parse 6a981589:src/lib/study-lenses/embody/js/types.ts)" ] && echo identical → identical
row 22 · locator: diff <(git show 6a981589:src/lib/study-lenses/embody/js/README.md | awk '/^## /{p=($0=="## The boundary")} p') <(git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | awk '/^## /{p=($0=="## The boundary")} p') | wc -l → 0
row 22 · detail: the first form — git diff --stat 6a981589 HEAD -- <the two files> | wc -l, recorded 0 — read HEAD over two files the layout transport's first commit re-pointed (their links into lib/scanning gained languages/js/); it printed 0 while that commit was staged and 3 once it landed, a HEAD read the re-point at 67f85e3d did not recognise by its form (row 88); re-authored at the second commit as the two exact facts (ar-2's counter-proposal 2): types.ts is the same blob as at 6a981589 (R100 across the move) and § The boundary reads the same text — the README's three package-root links changed outside the section; both read the index because the commit moves the files
row 23 · baseline: src/lib/study-lenses/README.md § Glossary — the ubiquitous language at e28145f2
row 23 · quoted: These terms are the naming contract for the whole package · applicability · embodiment · Facts · snippet · snippet type · lifecycle · phase accessibility
row 23 · detail: from unit 1 on the locators read the index (the package README is in unit 1's pathspec); the old heads read 6 because snippet type is renamed goal in place (row 45); the entry count 27 = 23 + facts, language, embodiment module, active embodiment (rows 46–49)
row 23 · discharged by: rows 38–49 (a tree state)
row 23 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -cE '^- \*\*(snippet|snippet type|embodiment|applicability|Facts|lifecycle|phase accessibility)\*\*' → 6
row 23 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -c '^- \*\*' → 38
row 23 · detail: at the layout transport's authored follow-up (2026-09-22) the package README is in the pathspec, so these three locators read the index; the entry count 27 becomes 32 by row 131's five entries (text lens, machine lens, canon, projection, container directory); flipped back to HEAD: at the first DEV.md amendment, the next touch
row 23 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -cE '^- \*\*(`facts`|language|embodiment module|active embodiment|goal)\*\*' → 5
row 23 · detail: at U0's commit (2026-09-23) the package README is in the pathspec again, so the three locators read the index; the entry count 32 becomes 38 by rows 164 and 165 (study, fence, embody, shared component, shelf, up-or-across); verified cleared, AR-5 #8 re-earns it
row 24 · baseline: src/lib/study-lenses/README.md at e28145f2, §§ The five phases and The lifecycle is the interaction model, the opening sentence
row 24 · quoted: An interactive JavaScript study environment · Every phase is a step the language specification itself names · the five-step journey; the interaction model itself
row 24 · discharged by: —
row 24 · locator: git show :src/lib/study-lenses/README.md | grep -oE 'five[- ](flat )?(phases|step)' | wc -l → 5
row 24 · locator: git show :src/lib/study-lenses/README.md | grep -o JavaScript | wc -l → 29
row 24 · locator: git show :src/lib/study-lenses/README.md | grep -cE '^### (The five phases|The lifecycle is the interaction model)$' → 2
row 24 · locator: for s in 'The five phases' 'The lifecycle is the interaction model'; do diff <(git show c002c285:src/lib/study-lenses/README.md | awk -v s="$s" '$0=="### "s{f=1;print;next} f&&/^##/{exit} f') <(git show :src/lib/study-lenses/README.md | awk -v s="$s" '$0=="### "s{f=1;print;next} f&&/^##/{exit} f') | wc -l; done | tr '\n' ' ' → 0        0
row 24 · detail: at U0's commit (2026-09-23) the locators read the index; the parked sections stay byte-identical to c002c285 (the fourth locator, 0 0), and the JavaScript count rises only by U0's own new text elsewhere in the file — the layout walk, the glossary's new entries — which names the JavaScript module, shelf and leaves as examples
```

## Unit 1 — the shell's own documents

Rows 25–69 are unit 1's, opened in the session that wrote the shell's documents
(2026-09-17; rows 60–68 after AR-1's first round over the shell README, row 69
after AR-2): the passages parked for unit 6 (rows 25–29 and 34–37), the
three-way split of _Embodiment_ (rows 30–33), row 23's reconciliation of the
package glossary (rows 38–53), the questions unit 1 surfaced and parked for
later units (rows 54–58 and 61–69), and two record corrections (rows 59 and 60).
Baseline for the parked content:
`6a981589:src/lib/study-lenses/embody/js/{README,DOCS,notional-machine,data-model}.md`
— the same pin as unit 2's, never the working tree; the package README's
baseline is `e28145f2`, row 23's. The table and its evidence block follow the
prose of this section.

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
(the brief's term; the shell README heads the entry _applicability_, the package
glossary's word, with "opts in" as its verb — agenda item 6, the agent's call),
_active embodiment, roster_ — and _freeze exception_, the agenda's second item
having been ruled as proposed (2026-09-17; the JS README's _freeze boundary_ is
the JS sense). Four JS README entry heads at the pinned baseline are the same
word or a narrower sense of a shell term — _Snippet_, _Embodiment_, _phase
accessibility_, _fact stage_ — and three more shell terms run through that
README's prose in a JS sense without heading an entry: _phase_ ("lifecycle",
nine occurrences), _facts_ ("Facts"/"facts", the concrete six-derivation slice,
thirty-two — and a type name in the JS `types.ts`, where the shell's _facts_ is
opaque), _roster_ (eleven, every one the lens roster, which the package README
and `built-in-lenses.ts` also call a roster); block 1 under
[§ Verification](#verification) prints the three counts. For those seven the
shell's sense governs the shared term from unit 1's commit until unit 2 opens
one row per JS entry (`superseded in place` by the shell's definition, `moved`
into the JS module's own vocabulary, or `kept verbatim` where the JS sense is
the module's own). _language_ occurs there six times, all "language level" or
"language year" — not the shell's sense; its collision is with the package
README (row 21). The other six — _goal_, _embodiment module_, _phase spec_,
_stage cause_, _opt-in_, _active embodiment_ — occur nowhere in the JS README at
the pinned baseline (block 1 prints the counts). An entry that is both parked
(above) and colliding — _phase accessibility_, _Embodiment_ — keeps its parked
row or split; the collision is recorded on that row's detail line and unit 2
opens no second row for it. Unit 1 opened the three-way split of _Embodiment_
(above) as rows 30–33 — the parent and all three children — and unit 2
discharges its child, row 32. The package glossary's touched entries are row
23's — unit 1's, under the same discipline; the package README's JS-specific
sections are row 24's, unit 6's.

| #   | item                                                                                                                                                                                                                                                                                                                                                                  | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                           | closer       | verified           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------ |
| 25  | `embody/js/README.md` § The build, step 3 "**Gate the phase-declaring lenses.**" — the roster gate, orchestrate's from wave 2                                                                                                                                                                                                                                         | `parked (U6)` — byte-identical in the JS README until unit 6 transports it into orchestrate's documents                                                                                                                                                                                                                                                                                                                                                               | U6           |                    |
| 26  | `embody/js/README.md` § The build, step 4 "**Attach what fits.**" — attachment, orchestrate's from wave 2                                                                                                                                                                                                                                                             | `parked (U6)` — byte-identical until unit 6 transports it                                                                                                                                                                                                                                                                                                                                                                                                             | U6           |                    |
| 27  | the JS README's glossary entry _phase accessibility_ — "the derived per-phase map: accessible, or barred with the carried upstream cause"                                                                                                                                                                                                                             | `parked (U6)` — a collision with the shell's _accessibility_ (the barring edge): the shell's sense governs the shared word from unit 1 on, and unit 2 opens no second row (§ Unit 1's collision rule)                                                                                                                                                                                                                                                                 | U6           |                    |
| 28  | the JS README's glossary entry _fit / attachment_ — "a phase-declaring lens whose applicability holds over the Facts is attached, as a ref, to each phase it declares"                                                                                                                                                                                                | `parked (U6)` — the study layer's; byte-identical until unit 6                                                                                                                                                                                                                                                                                                                                                                                                        | U6           |                    |
| 29  | the JS README's glossary entry _Gateable_ — "the minimal structural view embody has of any lens"                                                                                                                                                                                                                                                                      | `parked (U6)` — the name retires with the refactor (unit 3's lens kind carries the applicability; agenda item 15); byte-identical until unit 6 transports the study layer                                                                                                                                                                                                                                                                                             | U6           |                    |
| 30  | the JS README's glossary entry _Embodiment_ — "the frozen output: the Facts plus the five phase payloads"                                                                                                                                                                                                                                                             | `split → rows 31, 32, 33` — the term, the Facts half, the phase-payload half                                                                                                                                                                                                                                                                                                                                                                                          | ledger       | AR-5 #6 @ bebfdddf |
| 31  | the term _Embodiment_, in its shell sense                                                                                                                                                                                                                                                                                                                             | `superseded in place (the shell README's entry — the barring edge and the opaque facts — governs the shared word from unit 1 on; the JS entry stays byte-identical under its split siblings)`                                                                                                                                                                                                                                                                         | U1           | AR-5 #8 @ f8752bbf |
| 32  | the Facts half — "the Facts", the JS module's value of the opaque member                                                                                                                                                                                                                                                                                              | `parked (U2)` — byte-identical until unit 2's README states it as the module's own                                                                                                                                                                                                                                                                                                                                                                                    | U2           |                    |
| 33  | the phase-payload half — "the five phase payloads", the study layer                                                                                                                                                                                                                                                                                                   | `parked (U6)` — orchestrate's, with the other study-layer passages                                                                                                                                                                                                                                                                                                                                                                                                    | U6           |                    |
| 34  | `embody/js/DOCS.md` § Execution phases, phase 3 "**Gate and attach**"                                                                                                                                                                                                                                                                                                 | `parked (U6)` — byte-identical until unit 6                                                                                                                                                                                                                                                                                                                                                                                                                           | U6           |                    |
| 35  | the `ROS` and `FIT` nodes of `embody/js/DOCS.md` § Data flow, and their edges                                                                                                                                                                                                                                                                                         | `parked (U6)` — byte-identical until unit 6 redraws the study's route in orchestrate's DOCS                                                                                                                                                                                                                                                                                                                                                                           | U6           |                    |
| 36  | E4's lens-ref half in `embody/js/DOCS.md` § Embodiment decisions — "Attached lens refs are other modules' property"                                                                                                                                                                                                                                                   | `parked (U6)` — byte-identical until unit 6; the freeze-what-you-own rule itself is the module's and stays                                                                                                                                                                                                                                                                                                                                                            | U6           |                    |
| 37  | the twins' three study-layer sentences — `embody/js/notional-machine.md` lines 34 and 52, `embody/js/data-model.md` line 63                                                                                                                                                                                                                                           | `parked (U6)` — byte-identical until unit 6; unit 2 edits the twins around them                                                                                                                                                                                                                                                                                                                                                                                       | U6           |                    |
| 38  | the package glossary's **embodiment** entry                                                                                                                                                                                                                                                                                                                           | `reworded (the shell's sense: the frozen data the active module builds — the barring edge and the opaque facts; the study layer named as the orchestrator's; "the canonical name every lens receives it under" kept)`                                                                                                                                                                                                                                                 | U1           | AR-5 #8 @ f8752bbf |
| 39  | the package glossary's **snippet** entry                                                                                                                                                                                                                                                                                                                              | `reworded ("together with its snippet type" becomes its language where one is listed and its goal where the language has one)`                                                                                                                                                                                                                                                                                                                                        | U1           | AR-5 #8 @ f8752bbf |
| 40  | the package glossary's **Facts** entry                                                                                                                                                                                                                                                                                                                                | `reworded (one leading clause names it the js module's facts and points at the lowercase entry; every word after the clause is verbatim)`                                                                                                                                                                                                                                                                                                                             | U1           | AR-5 #8 @ f8752bbf |
| 41  | the package glossary's **fact stage** definition, inside **Facts**                                                                                                                                                                                                                                                                                                    | `kept verbatim` — the JS sense; unit 2's word                                                                                                                                                                                                                                                                                                                                                                                                                         | U1           | AR-5 #8 @ f8752bbf |
| 42  | the package glossary's **lifecycle** entry                                                                                                                                                                                                                                                                                                                            | `reworded (only its last sentence — display copy now travels with the module's phase spec; the five-phase sentence and "the phase is where that stage is studied" stay byte-identical for row 24)`                                                                                                                                                                                                                                                                    | U1           | AR-5 #8 @ f8752bbf |
| 43  | the package glossary's **phase accessibility** entry                                                                                                                                                                                                                                                                                                                  | `reworded (read off the barring edge; "Distinct from a lens simply not applying" kept)`                                                                                                                                                                                                                                                                                                                                                                               | U1           | AR-5 #8 @ f8752bbf |
| 44  | the package glossary's **applicability** entry                                                                                                                                                                                                                                                                                                                        | `reworded (two clauses — "every study utility, and every embodiment module, declares", and the last sentence naming both arities)`                                                                                                                                                                                                                                                                                                                                    | U1           | AR-5 #8 @ f8752bbf |
| 45  | the package glossary's **snippet type** entry                                                                                                                                                                                                                                                                                                                         | `superseded in place (renamed goal — the language-owned axis with a module default; the JS content "whether the program is treated as a script or a module" and the host/learner sentence kept inside it, and snippet type kept in bold as the JS name)`                                                                                                                                                                                                              | U1           | AR-5 #8 @ f8752bbf |
| 46  | the package glossary's new **`facts`** entry                                                                                                                                                                                                                                                                                                                          | `noted (added — the opaque member every embodiment carries, headed as the code identifier with the two-way disambiguation from Facts)`                                                                                                                                                                                                                                                                                                                                | U1           | AR-5 #8 @ f8752bbf |
| 47  | the package glossary's new **language** entry                                                                                                                                                                                                                                                                                                                         | `noted (added — the term; the record and its table are orchestrate's; no module declares the languages it serves)`                                                                                                                                                                                                                                                                                                                                                    | U1           | AR-5 #8 @ f8752bbf |
| 48  | the package glossary's new **embodiment module** entry                                                                                                                                                                                                                                                                                                                | `noted (added — the passive object under a language directory; not a study utility)`                                                                                                                                                                                                                                                                                                                                                                                  | U1           | AR-5 #8 @ f8752bbf |
| 49  | the package glossary's new **active embodiment** entry                                                                                                                                                                                                                                                                                                                | `noted (added — the one built per settle; the none case named)`                                                                                                                                                                                                                                                                                                                                                                                                       | U1           | AR-5 #8 @ f8752bbf |
| 50  | the package glossary's **fit** entry — "the outcome of running a lens's applicability over the Facts; fitting lenses are attached"                                                                                                                                                                                                                                    | `parked (U6)` — reads against the old contract; attachment is orchestrate's                                                                                                                                                                                                                                                                                                                                                                                           | U6           |                    |
| 51  | the package glossary's **language level** entry — "a curated slice of JavaScript … the snippet types the level admits"                                                                                                                                                                                                                                                | `parked (U5)` — reads against the old contract; goals and the level's applicability are unit 5's                                                                                                                                                                                                                                                                                                                                                                      | U5           |                    |
| 52  | the package glossary's **study utility** entry — "a name, an applicability predicate, a main operation"                                                                                                                                                                                                                                                               | `parked (U3)` — reads against the old lens contract; the lenses spine is unit 3's                                                                                                                                                                                                                                                                                                                                                                                     | U3           |                    |
| 53  | the package glossary's **lens** entry — "renders a pedagogical view of the embodiment … A lens that declares no phase is panel-excluded"                                                                                                                                                                                                                              | `parked (U3)` — the phase-declaring rules are unit 3's                                                                                                                                                                                                                                                                                                                                                                                                                | U3           |                    |
| 54  | `embody/js/types.ts` — `StageCause.position?: Position`, typed as acorn's class while `to-stage-cause.ts` builds a plain line/column pair and the JS DOCS says "never the parser's own position object"                                                                                                                                                               | `noted (the type is what lies; the shell's cause carries a plain position; unit 2 re-types the JS cause)`                                                                                                                                                                                                                                                                                                                                                             | U2           |                    |
| 55  | `eslint.config.mjs`'s `STUDY_LENSES_SUBSYSTEMS` zones stop at `embody/lib/**` and do not follow the split                                                                                                                                                                                                                                                             | `noted (ruled in scope as a wave-2 increment — human ruling 2026-09-17; discharged by the layout transport's first DEV.md amendment, 2026-09-22: the array is STUDY_LENSES_REGIONS — contracts, lenses, languages/js, languages/scm, orchestrate, lib — with STUDY_LENSES_LANGUAGES and STUDY_LENSES_LIB_EXCEPTIONS beside it; the ruling's "embody/js joins the subsystems" is met by languages/js being a region of its own; the eslint set is unchanged, row 136)` | human        |                    |
| 56  | `orchestrate/derive-study.ts` — `assembleParseFacts(embodiment.facts)`, the orchestrator's one read of JS facts, feeding one bundle to every level                                                                                                                                                                                                                    | `noted (no successor under the courier model; unit 5 decides whether a level narrows and distils behind the js guard with a JS-owned memo, or the js module exposes a distilled projection — a member the ruled contract does not have)`                                                                                                                                                                                                                              | U5           |                    |
| 57  | `orchestrate/display-labels.ts` — `emptyStationReasons`, the spoken per-phase form derived from the label's middle dot                                                                                                                                                                                                                                                | `noted (the shell's phase spec publishes no spoken form; unit 6 derives one under a stated label grammar or adds an optional member — additive either way)`                                                                                                                                                                                                                                                                                                           | U6           |                    |
| 58  | the JS learner strings orchestrate authors — `noneStateLevel` "plain JavaScript", the `not-applicable-for-type` mark "modules only", the guide's "five phases", the count lines keyed 1..5 and 2..3                                                                                                                                                                   | `noted (language-owned copy from unit 6; the exact strings are human-gated — brief § Decisions, "Left to Phase 0 as constraints")`                                                                                                                                                                                                                                                                                                                                    | U6           |                    |
| 59  | `71a8866e`'s body: two wrong counts (immutable) — "13 strike-through spans" and "18 struck phrases", where the tree holds 15 spans and 21 struck lines; the same body's "17 span and 4 callout" is right                                                                                                                                                              | `corrected (the locators give the true values; the rule — a published number is derived by running the published string after the body is written — is in the AR-5 #n entry)`                                                                                                                                                                                                                                                                                         | ledger       | AR-5 #7 @ 1be67ce5 |
| 60  | `65f00109` — a peer's `lib/scheming/skimming` Phase-1 increment ("add: skimming an empty source yields an empty tree", `ceremony: light`) carries unit 1's step 0.1: the new shell README (298 lines) and the package-glossary reconciliation (+75/−25), committed with the whole index while unit 1's files were staged; the peer's `87f3a9a1` records the mechanism | `corrected (the campaign's SHA list includes 65f00109 with the note that only its two README files are the campaign's — human ruling 2026-09-17; unit 1's commit revises both on top; checkpoint droppability across that SHA is documented as broken, not repaired)`                                                                                                                                                                                                 | ledger       | AR-5 #6 @ bebfdddf |
| 61  | `orchestrate/README.md` § Glossary entry _the barring edge_ — "the boundary between the last reachable phase and the first waiting one: where the machine stopped" (human ruling 2026-08-15)                                                                                                                                                                          | `parked (U6)` — the shell's value of the same name names the first barred phase, the orchestrator's entry the boundary drawn before it; the shell README reconciles the two and unit 6 transports the entry                                                                                                                                                                                                                                                           | U6           |                    |
| 62  | `orchestrate/README.md` § Glossary entry _display labels_ — "presentation this region owns, distinct from the data names embody owns"                                                                                                                                                                                                                                 | `parked (U6)` — a carrier of the display-copy invariant the campaign reverses (copy travels with the module's phase specs from unit 1 on); byte-identical until unit 6                                                                                                                                                                                                                                                                                                | U6           |                    |
| 63  | `orchestrate/README.md` § Glossary entry _study derivation_ — "the package's study layer is `embodiment.study` (embody's per-phase payloads)"                                                                                                                                                                                                                         | `parked (U6)` — false from unit 1 on (the study is the orchestrator's assembly); byte-identical until unit 6                                                                                                                                                                                                                                                                                                                                                          | U6           |                    |
| 64  | `orchestrate/types.ts` `EmptyCount` (1..5) and `UnreachedCount` (2..3), and `rail/derive-caption.ts`'s two narrowings that throw outside those domains                                                                                                                                                                                                                | `noted (phase-count-assuming types with no successor under "the number of phases has no domain"; a two-phase module makes the unreached narrowing throw; unit 6 replaces them with the caption's cause-only exit or open counts)`                                                                                                                                                                                                                                     | U6           |                    |
| 65  | `orchestrate/derive-study.ts` — the recommendation walk reads every study phase's attached refs, "barred arms included — a phase is closed, never emptied"                                                                                                                                                                                                            | `noted (a live reader of barred-phase lens lists, contradicting the note "no live consumer reads lenses on a barred phase" the campaign plan relayed to AR-1 — corrected in unit 1's body; unit 6 decides whether its study keeps lenses on barred phases)`                                                                                                                                                                                                           | U6           |                    |
| 66  | `language-levels/types.ts` header — "no type edge runs from levels into embody" and "that invariant now rests on a constraint nothing enforces"                                                                                                                                                                                                                       | `noted (a language-bound level narrows with its module's guard — a runtime edge into the module's directory; unit 5 reconciles the header with the shell's guard rule)`                                                                                                                                                                                                                                                                                               | U5           |                    |
| 67  | the asynchronous build's consequences at the intake — a pending state per settle, a standing for a build in flight, the stale-build drop keyed by settle generation, consumers waiting on the build                                                                                                                                                                   | `noted (human ruling 2026-09-17: a build may be asynchronous; the intake's design is unit 6's, the scope growth accepted with the ruling)`                                                                                                                                                                                                                                                                                                                            | U6           |                    |
| 68  | `orchestrate/has-machine-vocabulary.ts` — the learner-copy rule, imported by two live tests (the keyed strings; the built-in lenses' labels); join-contract clause 8 applies it to every module's published copy through the conformance suite                                                                                                                        | `noted (a test-only import from the shell's suite into orchestrate, or the rule's move to a shared leaf; the wave-1 worker that lands the spec modules takes the import, a leaf move is a later increment)`                                                                                                                                                                                                                                                           | W1:embody/js |                    |
| 69  | `src/lib/study-lenses/DOCS.md` — the package sketch's Derive bullet "**Embody** — derive each lifecycle phase's accessibility from the tagged stages …, run every phase-declaring lens's applicability over the Facts, attach the fitting lenses to their phases, freeze" and its `EMB` node "frozen embodiment (facts + fit + accessibility)"                        | `parked (U6)` — the package-level derive phase and embodiment node describe the contract this unit replaces (the words row 38 records as dropped from the package glossary); byte-identical until unit 6, which owns the package-level interaction model, restates them                                                                                                                                                                                               | U6           |                    |

```text
row 25 · baseline: src/lib/study-lenses/embody/js/README.md § The build at 6a981589
row 25 · quoted: 3. **Gate the phase-declaring lenses.** Every roster lens that declares a lifecycle phase has its applicability run once over the Facts.
row 25 · discharged by: —
row 25 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^3\. \*\*Gate the phase-declaring lenses\.\*\*' → 1
row 26 · baseline: src/lib/study-lenses/embody/js/README.md § The build at 6a981589
row 26 · quoted: 4. **Attach what fits.** Fitting lenses attach to their declared phases as refs
row 26 · discharged by: —
row 26 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^4\. \*\*Attach what fits\.\*\*' → 1
row 27 · baseline: src/lib/study-lenses/embody/js/README.md § Glossary — region terms at 6a981589
row 27 · quoted: **phase accessibility** — the derived per-phase map: accessible, or barred with the carried upstream cause.
row 27 · detail: collides with the shell's accessibility (the barring edge, human ruling 2026-09-17); the shell's sense governs the shared word from unit 1 on
row 27 · discharged by: —
row 27 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^- \*\*phase accessibility\*\*' → 1
row 28 · baseline: src/lib/study-lenses/embody/js/README.md § Glossary — region terms at 6a981589
row 28 · quoted: **fit / attachment** — a phase-declaring lens whose applicability holds over the Facts is attached, as a ref, to each phase it declares.
row 28 · discharged by: —
row 28 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^- \*\*fit / attachment\*\*' → 1
row 29 · baseline: src/lib/study-lenses/embody/js/README.md § Glossary — region terms at 6a981589
row 29 · quoted: **Gateable** — the minimal structural view embody has of any lens: a name, an applicability over the Facts, and optionally declared phase(s).
row 29 · discharged by: —
row 29 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^- \*\*Gateable\*\*' → 1
row 30 · baseline: src/lib/study-lenses/embody/js/README.md § Glossary — region terms at 6a981589
row 30 · quoted: **Embodiment** — the frozen output: the Facts plus the five phase payloads.
row 30 · detail: the parent of a three-way split — the term (row 31, unit 1's), the Facts half (row 32, unit 2's), the phase-payload half (row 33, unit 6's); the JS entry stays byte-identical until its last child discharges
row 30 · discharged by: the three child rows (a tree state)
row 30 · locator: grep -cE '^row 3[123] · discharged by: ' .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md → 3
row 31 · baseline: the same entry at 6a981589 — its use of the word for the whole frozen output
row 31 · quoted: the frozen output
row 31 · discharged by: the shell README's embodiment entry (a tree state)
row 31 · locator: git show :src/lib/study-lenses/contracts/embodiments/README.md | grep -c '^- \*\*embodiment\*\*' → 1
row 32 · baseline: the same entry at 6a981589 — its Facts half
row 32 · quoted: the Facts
row 32 · discharged by: —
row 32 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^- \*\*Embodiment\*\* — the frozen output: the Facts plus the five phase payloads\.' → 1
row 33 · baseline: the same entry at 6a981589 — its phase-payload half
row 33 · quoted: plus the five phase payloads
row 33 · discharged by: —
row 33 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/README.md | grep -c '^- \*\*Embodiment\*\* — the frozen output: the Facts plus the five phase payloads\.' → 1
row 34 · baseline: src/lib/study-lenses/embody/js/DOCS.md § Execution phases at 6a981589
row 34 · quoted: 3. **Gate and attach** (sync, wrapped) — each phase-declaring lens in the roster has its applicability run exactly once over the Facts
row 34 · discharged by: —
row 34 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/DOCS.md | grep -c '^3\. \*\*Gate and attach\*\*' → 1
row 35 · baseline: src/lib/study-lenses/embody/js/DOCS.md § Data flow at 6a981589
row 35 · quoted: ROS["lens roster<br/>(passed in by the composition root)"] · FIT["per-phase fitting-lens lists"]
row 35 · discharged by: —
row 35 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/DOCS.md | grep -cE '^    (ROS|FIT)\[' → 2
row 36 · baseline: src/lib/study-lenses/embody/js/DOCS.md § Embodiment decisions, E4, at 6a981589
row 36 · quoted: Attached lens refs are other modules' property — freezing them would rewrite contracts their owners hold
row 36 · discharged by: —
row 36 · locator: git show HEAD:src/lib/study-lenses/languages/js/embodiments/js/DOCS.md | grep -c '^- \*\*E4 — Freeze-what-you-own' → 1
row 37 · baseline: src/lib/study-lenses/embody/js/notional-machine.md and data-model.md at 6a981589
row 37 · quoted: lenses choose what to teach. The contract is accuracy · lenses are gated and attached; and the whole structure freezes · **Held, never owned**: attached lens refs (their defining modules'), and
row 37 · discharged by: —
row 37 · locator: git grep -c 'lens' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/notional-machine.md src/lib/study-lenses/languages/js/embodiments/js/data-model.md | cut -d: -f3 | tr '\n' ' ' → 1 2
row 38 · baseline: src/lib/study-lenses/README.md § Glossary — the ubiquitous language at e28145f2
row 38 · quoted: the frozen study object produced when a program's source is embodied: facts + fit + accessibility. Its two fields are `facts` (the six derivations) and `study` (the **study layer** — each lifecycle phase's fit and accessibility).
row 38 · detail: dropped — "facts + fit + accessibility" and the two-fields sentence; kept — "The canonical name every lens receives it under"; the **study layer** is re-homed in the same entry as the orchestrator's, keyed by phase name
row 38 · discharged by: the entry as reworded (a tree state)
row 38 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'the frozen data the active embodiment module builds' | wc -l → 1
row 39 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 39 · quoted: together with its snippet type.
row 39 · discharged by: the entry as reworded (a tree state)
row 39 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'together with its language where one is listed and its goal where the language has one' | wc -l → 1
row 40 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 40 · quoted: **Facts** — the synchronous fact slice of the embodiment:
row 40 · detail: the leading clause reads "the `js` module's `facts`, capitalised as that module's documents spell it (the opaque member every embodiment carries is `facts`, below):" and the sentence it precedes is unchanged from "the synchronous fact slice" to the end
row 40 · discharged by: the entry as reworded (a tree state)
row 40 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'capitalised as that module.s documents spell it' | wc -l → 1
row 41 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 41 · quoted: Each is a **fact stage**: a tagged result holding either its value or a structured cause of failure. A stage's own failure renders inside the lifecycle phase that owns it.
row 41 · discharged by: the sentence in place (a tree state)
row 41 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'Each is a \*\*fact stage\*\*: a tagged result holding either its value or a structured cause of failure' | wc -l → 1
row 42 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 42 · quoted: Phase names are data; learner-facing display labels are presentation, owned by the orchestrator's UI.
row 42 · detail: the replacement reads "Phase names are data; each phase carries its own learner-facing display copy, published by the embodiment module that declares it — the orchestrator draws it and never authors it."; the five-phase sentence and "the phase is where that stage is studied" are row 24's (unit 6) and are unchanged — the second locator holds the five-phase sentence
row 42 · discharged by: the entry as reworded (a tree state)
row 42 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'each phase carries its own learner-facing display copy, published by the embodiment module that declares it' | wc -l → 1
row 42 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'the five flat phases every program moves through' | wc -l → 1
row 43 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 43 · quoted: a property of each lifecycle phase on the embodiment: a phase is **barred** when an upstream fact stage failed, and it carries that cause.
row 43 · discharged by: the entry as reworded (a tree state)
row 43 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'read off the embodiment.s \*\*barring edge\*\*' | wc -l → 1
row 44 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 44 · quoted: the gating predicate every study utility declares · For lenses the input is the Facts.
row 44 · discharged by: the entry as reworded (a tree state)
row 44 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'For an embodiment module the input is the snippet alone' | wc -l → 1
row 45 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 45 · quoted: **snippet type** — whether the program is treated as a script or a module. The host chooses the initial type; the learner can toggle it for the session.
row 45 · detail: the entry keeps its position in the list; its head is now goal; "whether the program is treated as a script or a module" and the host/learner sentence survive inside it, and "snippet type" survives in bold as the JS name
row 45 · discharged by: the entry as renamed (a tree state)
row 45 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -cE '^- \*\*(goal|snippet type)\*\*' → 1
row 45 · locator: git show HEAD:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'its \*\*snippet type\*\*' | wc -l → 1
row 46 · baseline: absent at e28145f2 — added by unit 1
row 46 · quoted: n/a — an addition
row 46 · discharged by: the entry in place (a tree state)
row 46 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*`facts`\*\*' → 1
row 47 · baseline: absent at e28145f2 — added by unit 1
row 47 · quoted: n/a — an addition
row 47 · discharged by: the entry in place (a tree state)
row 47 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*language\*\*' → 1
row 48 · baseline: absent at e28145f2 — added by unit 1
row 48 · quoted: n/a — an addition
row 48 · discharged by: the entry in place (a tree state)
row 48 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*embodiment module\*\*' → 1
row 49 · baseline: absent at e28145f2 — added by unit 1
row 49 · quoted: n/a — an addition
row 49 · discharged by: the entry in place (a tree state)
row 49 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*active embodiment\*\*' → 1
row 50 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 50 · quoted: **fit** — the outcome of running a lens's applicability over the Facts; fitting lenses are attached to their declared phases.
row 50 · discharged by: —
row 50 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*fit\*\*' → 1
row 51 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 51 · quoted: a validator over the parse facts (the tokens/ast portion of the Facts), the snippet types the level admits
row 51 · discharged by: —
row 51 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*language level\*\*' → 1
row 52 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 52 · quoted: **study utility** — anything sharing the one utility envelope: a name, an applicability predicate, a main operation
row 52 · discharged by: —
row 52 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*study utility\*\*' → 1
row 53 · baseline: src/lib/study-lenses/README.md § Glossary at e28145f2
row 53 · quoted: A lens that declares no phase is panel-excluded: it mounts only by explicit request.
row 53 · discharged by: —
row 53 · locator: git show HEAD:src/lib/study-lenses/README.md | grep -c '^- \*\*lens\*\*' → 1
row 54 · baseline: src/lib/study-lenses/embody/js/types.ts and to-stage-cause.ts at 6a981589
row 54 · quoted: readonly position?: Position;
row 54 · discharged by: —
row 54 · locator: git grep -c 'readonly position?: Position;' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/types.ts | cut -d: -f3 → 1
row 55 · baseline: eslint.config.mjs at ed5a3cbe — the STUDY_LENSES_SUBSYSTEMS array
row 55 · quoted: 'embody',
row 55 · discharged by: the layout transport's first DEV.md amendment (a tree state)
row 55 · locator: git show ed5a3cbe:eslint.config.mjs | awk '/^const STUDY_LENSES_SUBSYSTEMS/,/^\];/' | grep -cE "^[[:space:]]+'" → 6
row 55 · locator: git show 2f952636:eslint.config.mjs | awk '/^const STUDY_LENSES_REGIONS/,/^\];/' | grep -cE "^[[:space:]]+'" → 6
row 55 · locator: git show 2f952636:eslint.config.mjs | grep -cE "^const STUDY_LENSES_(REGIONS|LANGUAGES|LIB_EXCEPTIONS)" → 3
row 55 · locator: git show 2f952636:eslint.config.mjs | grep -cE "'(embody|evaluators|language-levels|translations)'," → 0
row 55 · detail: the three index reads are pinned to the amendment, 2f952636, at the boundary code commit (2026-09-23, U2's session), where components joins the array as its seventh region (row 157)
row 55 · detail: the array is renamed STUDY_LENSES_REGIONS at the amendment (2026-09-22); the wave-2 increment the 2026-09-17 ruling named is this amendment, run by the orchestrator at the transport; the ruling's text in § Rulings keeps the old name as its record
row 56 · baseline: src/lib/study-lenses/orchestrate/derive-study.ts at HEAD
row 56 · quoted: assembleParseFacts(embodiment.facts)
row 56 · discharged by: —
row 56 · locator: git grep -c 'assembleParseFacts(embodiment.facts)' HEAD -- src/lib/study-lenses/orchestrate/derive-study.ts | cut -d: -f3 → 1
row 56 · detail: from the layout transport's first DEV.md amendment (2026-09-22) this edge is a dated exception in eslint.config.mjs's STUDY_LENSES_LIB_EXCEPTIONS (languages/js: distilling, permitted to orchestrate); dropping orchestrate from that leaf's list is the increment that closes the edge, and tier 1 of the boundary rule then reports it
row 56 · locator: git show :eslint.config.mjs | grep -c "distilling: \['contracts', 'orchestrate'\]," → 1
row 57 · baseline: src/lib/study-lenses/orchestrate/display-labels.ts at HEAD
row 57 · quoted: The SPOKEN form is not the printed one: the label's `·` becomes a comma
row 57 · discharged by: —
row 57 · locator: git grep -c 'emptyStationReasons' HEAD -- src/lib/study-lenses/orchestrate/display-labels.ts | cut -d: -f3 → 2
row 58 · baseline: src/lib/study-lenses/orchestrate/display-labels.ts and guide/index.tsx at HEAD
row 58 · quoted: noneStateLevel: 'plain JavaScript' · 'not-applicable-for-type': 'modules only' · five phases
row 58 · discharged by: —
row 58 · locator: git grep -cE "'plain JavaScript'|'modules only'" HEAD -- src/lib/study-lenses/orchestrate/display-labels.ts | cut -d: -f3 → 2
row 58 · locator: git grep -c 'five phases' HEAD -- src/lib/study-lenses/orchestrate/guide/index.tsx | cut -d: -f3 → 2
row 59 · baseline: git show -s --format=%B 71a8866e
row 59 · quoted: 13 strike-through spans · 18 struck phrases
row 59 · discharged by: this correction (a tree state): the two strings stand in the immutable body — the first locator counts them — and the second and third give the true values
row 59 · locator: git show -s --format=%B 71a8866e | grep -oE '13 strike-through spans|18 struck phrases' | wc -l → 2
row 59 · detail: AR-5 #6 read this row at bebfdddf; its back-fill was withheld in the layout transport's first commit because the counts below were re-authored in the same commit (a row edited and back-filled together trips the provenance check) — they are pinned to 71a8866e, the tree the body described, so no later callout reopens this correction; AR-5 #7 re-earns it
row 59 · locator: git show 71a8866e:.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | tr '\n' ' ' | sed 's/> //g' | tr -s ' ' | grep -oE '~~[^~]+~~' | wc -l → 15
row 59 · locator: git show 71a8866e:.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md | grep -cE '^row 12 · struck \((span|callout), ' → 21
row 60 · baseline: git show --stat 65f00109 and git show -s --format=%B 87f3a9a1
row 60 · quoted: ceremony: light · src/lib/study-lenses/README.md | 75 ++-- · src/lib/study-lenses/embody/README.md | 298 +++
row 60 · detail: nothing was lost — unit 1's working copy was byte-identical to HEAD for both files when the commit was found; the two files are the only campaign content in that commit, and its body enumerates neither; AR-1's first round over the shell README measured it independently
row 60 · discharged by: this correction (a tree state): the commit is immutable, this row and unit 1's body carry the record
row 60 · locator: git show --stat --format= 65f00109 | grep -cE 'src/lib/study-lenses/(README|embody/README)\.md' → 2
row 60 · locator: git show -s --format=%B 65f00109 | grep -c 'ceremony: light' → 1
row 60 · locator: git show -s --format=%B 87f3a9a1 | grep -c 65f00109 → 4
row 61 · baseline: src/lib/study-lenses/orchestrate/README.md § Glossary at HEAD
row 61 · quoted: **the barring edge** — the boundary between the last reachable phase and the first waiting one: where the machine stopped.
row 61 · discharged by: —
row 61 · locator: git grep -c '^- \*\*the barring edge\*\*' HEAD -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f3 → 1
row 62 · baseline: src/lib/study-lenses/orchestrate/README.md § Glossary at HEAD
row 62 · quoted: **display labels** — the five phases' learner-facing labels and the
row 62 · discharged by: —
row 62 · locator: git grep -c '^- \*\*display labels\*\*' HEAD -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f3 → 1
row 63 · baseline: src/lib/study-lenses/orchestrate/README.md § Glossary at HEAD
row 63 · quoted: **study derivation** — what one derive pass produces for one settled snippet:
row 63 · discharged by: —
row 63 · locator: git grep -c '^- \*\*study derivation\*\*' HEAD -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f3 → 1
row 64 · baseline: src/lib/study-lenses/orchestrate/types.ts and rail/derive-caption.ts at HEAD
row 64 · quoted: export type EmptyCount · export type UnreachedCount · is outside the count line's domain · is outside the unreached count's domain
row 64 · discharged by: —
row 64 · locator: git grep -cE 'export type (EmptyCount|UnreachedCount)' HEAD -- src/lib/study-lenses/orchestrate/types.ts | cut -d: -f3 → 2
row 64 · locator: git grep -c 'is outside the' HEAD -- src/lib/study-lenses/orchestrate/rail/derive-caption.ts | cut -d: -f3 → 2
row 65 · baseline: src/lib/study-lenses/orchestrate/derive-study.ts at HEAD
row 65 · quoted: barred arms included, a phase is closed, never emptied
row 65 · discharged by: —
row 65 · locator: git grep -c 'barred arms included' HEAD -- src/lib/study-lenses/orchestrate/derive-study.ts | cut -d: -f3 → 1
row 66 · baseline: src/lib/study-lenses/language-levels/types.ts at HEAD
row 66 · quoted: so no type edge runs from levels into embody
row 66 · discharged by: —
row 66 · locator: git grep -c 'no type edge runs from levels into embody' HEAD -- src/lib/study-lenses/contracts/levels/types.ts | cut -d: -f3 → 1
row 66 · detail: the level spine moved to contracts/levels/ at the layout transport's sixth commit (2026-09-22); the header sentence is unchanged; the four type imports from languages/js/lib/{distilling,screening} the sentence disowns are row 114's
row 66 · detail: the four imports are the dated exception STUDY_LENSES_LIB_EXCEPTIONS carries for the level contract (languages/js: distilling and screening, permitted to contracts) from the first DEV.md amendment (2026-09-22) on — row 114
row 66 · locator: git show :eslint.config.mjs | grep -c "distilling: \['contracts', 'orchestrate'\]," → 1
row 67 · baseline: the shell README's join contract, README clause 3 — the build never throws (the brief numbers its clauses differently), at unit 1's revision
row 67 · quoted: directly or behind a promise
row 67 · detail: the locator read the index while the shell README sat in a commit's pathspec (unit 1's, then the layout transport's sixth) and reads HEAD from the seventh commit on; while it read the index an unstaged walk printed 0 against the recorded 5 — the same interim row 13's detail line describes; the recorded value is the one the published string prints once the README is staged
row 67 · discharged by: —
row 67 · locator: git show :src/lib/study-lenses/contracts/embodiments/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'behind a promise' | wc -l → 5
row 68 · baseline: src/lib/study-lenses/orchestrate/has-machine-vocabulary.ts and its two importing tests at HEAD
row 68 · quoted: Two channels of learner copy exist and one rule governs both
row 68 · detail: the import is lint-legal — eslint.config.mjs zone 2c bans only a sibling subsystem's lib/** and has-machine-vocabulary.ts sits at orchestrate's top level — but off-convention (the zone's own message names index.ts and types.ts as the intended surface), which is the honest argument for the leaf move being the cleaner option (AR-1 round 2, New-7)
row 68 · discharged by: —
row 68 · locator: git grep -c 'hasMachineVocabulary' HEAD -- src/lib/study-lenses/orchestrate/tests/display-labels.test.ts src/lib/study-lenses/orchestrate/lib/composing/tests/built-in-lenses.test.ts | cut -d: -f3 | tr '\n' ' ' → 2 2
row 69 · baseline: src/lib/study-lenses/DOCS.md at HEAD
row 69 · quoted: Embody — derive each lifecycle phase's accessibility from the tagged stages · frozen embodiment (facts + fit + accessibility)
row 69 · discharged by: —
row 69 · locator: git show HEAD:src/lib/study-lenses/DOCS.md | grep -c 'fit + accessibility' → 1
row 69 · locator: git show HEAD:src/lib/study-lenses/DOCS.md | grep -c 'Embody\*\* — derive each lifecycle phase' → 1
row 69 · detail: widened at gate #2 (human ruling 2026-09-23: "Widen, U6 owns it") to the sketch's other pre-courier passages row 173 lists; they stay byte-identical with the Derive bullet and the EMB node until U6 restates the interaction model whole
```

## Unit 2 — the JS module's documents

No rows yet. Baseline pinned to
`6a981589:src/lib/study-lenses/embody/js/README.md`, `…/DOCS.md`,
`…/notional-machine.md`, `…/data-model.md` (AR-5 #1 concern 4) — never to what
unit 1 leaves. The region's `human ruling` citations get one row per file, the
file's citation count as its locator (kept, moved, or parked — never dropped
without the human): (ten files at the pinned baseline — block 1 under
[§ Verification](#verification) prints the count). Unit 1's parked rows bind
this unit (above).

## The layout transport (2026-09-21)

Rows 70 onward are the layout transport's, opened in the session that executed
it (the U2 session, 2026-09-21): the human's layout ruling of 2026-09-20/21 —
`contracts/`, `lenses/` (text lenses),
`languages/<id>/{embodiments/<id>, lenses, evaluators, levels, lib, translations}`,
`orchestrate/` (+ `telemetry/`), generic `lib/` — executed as nine atomic
path-only commits, one per moved region, each with its own nullity proof and its
own `ar-4`, then an authored follow-up, two DEV.md amendments and AR-5 #7
([§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists) carries
the rulings by wording and date). Baseline for every row: `3beb7732`, the commit
before the first move. Each commit's rows follow its lead line; a commit-fact
row is pinned to the landed SHA by the next ledger touch, since the SHA is
unknown while the row is written ([§ Vocabulary](#vocabulary), _locator_). Every
commit runs `ar-4` (the transport-shaped ruling); a commit that rewrites a block
of [§ Verification](#verification) also runs `ar-2` over that block, by trigger,
not by the agent's judgement — the first commit (block 9), and any later one
whose ledger touch is more than locator re-points, rows and the record; the
settings line's parenthetical says which fired. The nine commits share one
method: a reference is rewritten only when its original spelling no longer
resolves _to the same target_ from the file's new location; every other
reference is left alone, so a doubled name (`languages/scm/lib/lib/lexing/`) is
never produced by resolution.

**Commit 1 — the eight JavaScript leaves of `lib/` → `languages/js/lib/`.** Also
the first ledger-touching commit after `28af8555`, so it carries AR-5 #6's
agenda (row 70, the back-fills, the re-pointed locators, block 10's pin, the
brief's callouts — [§ Losses](#losses-of-this-ledgers-own-revisions)
enumerates).

| #   | item                                                                                                                                                                                                                                                                                                                                            | disposition                                                                                                                                                                                                                                                                                                                           | closer | verified           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 70  | `5a7a981b`'s body (immutable): "rows 25–68" twice and "row 69" once where the ledger it landed holds rows 25–69, and no opening verdict line for the AR-5 #5 round it resolves                                                                                                                                                                  | `corrected (the strings stand in the immutable body — the first two locators count them; the third shows the body's first lines carry no AR-5 #5 verdict; the AR-5 #n vocabulary entry now dates the opening-line rule from AR-5 #6 on)`                                                                                              | ledger | AR-5 #7 @ 1be67ce5 |
| 71  | the eight JavaScript leaves of `lib/` — `engine`, `questioning`, `scanning`, `classifying`, `scoping`, `distilling`, `loop-guard`, `screening` — 206 tracked files                                                                                                                                                                              | `moved → src/lib/study-lenses/languages/js/lib/** (same names one level down the language axis; the layout ruling of 2026-09-21, "lib/ moving, yes", "loop-guard should go under js/lib/")`                                                                                                                                           | ledger | AR-5 #7 @ 1be67ce5 |
| 72  | every reference to a moved leaf, inside and outside it — 425 rewrites in 176 files: imports and re-exports, markdown links and reference-style definitions, html script imports, 5 of the 8 `.oracle-staged` fixtures (the other three reference only their lens's own lib/), comment path strings, and the moved files' own outward references | `re-pointed (path only — each resolved against the move map from its file's old location and re-spelled from the new one; the resolver's dry run reviewed line by line before writing; a reference whose original spelling still resolves from the new location is left alone)`                                                       | ledger | AR-5 #7 @ 1be67ce5 |
| 73  | 49 of the rewritten files crossed 80 columns and were reformatted by prettier before staging (the pass lint-staged would run; `--no-verify` skips it)                                                                                                                                                                                           | `re-pointed (path only — the formatting delta is re-wrapping and trailing commas; all 49 were prettier-clean at 3beb7732, so no foreign formatting rides the commit; DEV.md, prettier-dirty at HEAD, is not formatted — only its one path string changes)`                                                                            | ledger | AR-5 #7 @ 1be67ce5 |
| 74  | governance surface and configuration naming a moved leaf: `DEV.md:767`, `.claude/skills/aran-weaving/SKILL.md:125`, `.claude/skills/aran-weaving/references/quarry-map.md:144`, `.gitignore:34`, `vitest.workspace.ts:86,94,102`, `src/pages/engine-script-axis-gate.tsx:17,18,37`                                                              | `re-pointed (path only — on the human's instruction of 2026-09-21, "update all docs and governance and scripts to match the refactor"; the brief's scope boundary carries the callout)`                                                                                                                                               | ledger | AR-5 #7 @ 1be67ce5 |
| 75  | Track B's files naming a moved leaf: `lib/scheming/README.md:244` and `lib/scheming/reading/README.md:228,229,479,480`                                                                                                                                                                                                                          | `re-pointed (path only — the peer's files, committed and on hold by the human's word; five links with their backticked labels; nothing else in lib/scheming/ is touched)`                                                                                                                                                             | ledger | AR-5 #7 @ 1be67ce5 |
| 76  | `lib/README.md` — the shelf's inventory still lists the eight leaves as members of `lib/` (its links re-pointed, its prose untouched)                                                                                                                                                                                                           | `noted (an inventory is prose, not a path; rewritten with rows by the transport's authored follow-up commit, which also writes languages/js/lib/README.md)`                                                                                                                                                                           | ledger | AR-5 #7 @ 1be67ce5 |
| 78  | `lenses/quiz/LOSS-LEDGER.md:253` — its link to `../../lib/questioning/quizzing/LOSS-LEDGER.md`, whose target moved while the source is a dated record the resolver skips                                                                                                                                                                        | `kept verbatim — dangling by the dated-record rule from this commit until the transport's fifth, where quiz moves under languages/js/lenses/ and the link resolves again; the commit's one new dangling reference under the package`                                                                                                  | ledger | AR-5 #7 @ 1be67ce5 |
| 79  | `orchestrate/derive-study.ts` — one import statement moved by `eslint --fix` (import/order): the re-pointed specifier's new alphabetical position                                                                                                                                                                                               | `noted (semantically null — a side-effect-free type-and-value import hoisted one line; the one change that is neither a path nor prettier; a statement reorder is invisible to the word-diff proof, which is why it is a row)`                                                                                                        | ledger | AR-5 #7 @ 1be67ce5 |
| 77  | `lib/questioning/quizzing/LOSS-LEDGER.md`, moved with `questioning` — its relative-path fragments and the quoted former import string                                                                                                                                                                                                           | `kept verbatim — a dated record keeps the path it describes (this ledger's own rule); moved byte-identical at this commit; its line 28 — a bare embody/… mention, one of row 17's seven — is re-aimed at the transport's second commit under the ruling of 2026-09-21 ("both yes"), the one ruled exception to the dated-record rule` | ledger | AR-5 #7 @ 1be67ce5 |

```text
row 70 · baseline: git show -s --format=%B 5a7a981b
row 70 · quoted: rows 25–68 · row 69
row 70 · discharged by: this correction (a tree state): the strings stand in the immutable body and the AR-5 #n entry carries the rule's start
row 70 · locator: git show -s --format=%B 5a7a981b | grep -c 'rows 25–68' → 2
row 70 · locator: git show -s --format=%B 5a7a981b | grep -c 'row 69' → 1
row 70 · locator: git show -s --format=%B 5a7a981b | grep -c '^AR-5 #5 ' → 0
row 71 · baseline: src/lib/study-lenses/lib/{engine,questioning,scanning,classifying,scoping,distilling,loop-guard,screening} at 3beb7732
row 71 · quoted: n/a — whole-directory moves
row 71 · discharged by: the move (a tree state)
row 71 · locator: git ls-tree -r --name-only 67f85e3d -- src/lib/study-lenses/languages/js/lib | wc -l → 206
row 71 · locator: git ls-tree --name-only 67f85e3d -- src/lib/study-lenses/lib/ | cut -d/ -f5 | tr '\n' ' ' → README.md local-llm scheming
row 72 · baseline: the tree at 3beb7732
row 72 · quoted: from '../../lib/engine/types.js' · ](../../lib/scanning/README.md) · [loopguard]: ../../../lib/loop-guard/README.md
row 72 · detail: five self-titled links — a bare label equal to its own href, in the DOCS § Navigation lists of scanme, socratize, spellme and the quarry's intercept and run — had their href rewritten and their label left stale by the resolver's first form; hand-corrected so label mirrors href before staging (ar-4's first finding), and the resolver now rewrites such a pair in lockstep for the commits that follow
row 72 · detail: by class — 264 quoted relative paths (imports, requires, html script imports, backticked prose), 144 markdown links and reference-style definitions, 17 absolute src/lib/… strings; 25 of the 176 files are the quarry's (evaluators-deprecated/), re-pointed path-only under the ruling of 2026-09-16 until the human's deletion lands; dated records (LOSS-LEDGER.md, *.claude-delete-if-stale.md, .handoff/), the legacy tree, START-HERE-* and the curriculum's .md prose are outside the resolver's scope
row 72 · discharged by: the move (a tree state)
row 72 · locator: git grep -nE "from '[./]+/lib/(engine|questioning|scanning|classifying|scoping|distilling|loop-guard|screening)/" 67f85e3d -- src ':!src/lib/study-lenses/languages' ':!src/lib/study-lenses--deprecated-architecture' | wc -l → 0
row 72 · locator: git grep -c 'study-lenses/lib/\(engine\|questioning\|scanning\|classifying\|scoping\|distilling\|loop-guard\|screening\)' 67f85e3d -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*LOSS-LEDGER.md' | wc -l → 0
row 73 · baseline: the 49 files at 3beb7732, each prettier-clean there
row 73 · quoted: n/a — whitespace and trailing commas
row 73 · discharged by: the move (a tree state)
row 73 · detail: both sides of the word diff are recorded; the removed side is the same nine identifiers without their commas and the eight inventory links of lib/README.md whose new forms the path filter hides; a statement reorder is invisible to this proof by construction (row 79 carries the one), which is why ar-4 reads the rename census and the dry-run log as well. Two reference-style definitions in loop-guard/README.md grew past 80 columns; prettier wraps them with a tab-indented continuation that markdownlint refuses (MD010), so each carries a <!-- prettier-ignore --> line — the three non-identifier tokens in the recorded output, the commit's one non-path addition; the diff is taken against the baseline commit while this revision is staged; the next ledger touch swaps the form for `git show -M <the landed SHA>` (the standing procedure)
row 73 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 3beb7732 67f85e3d -- src .gitignore vitest.workspace.ts .claude/skills/aran-weaving DEV.md | grep -E '^[-+][^-+]' | grep -vE 'languages/js/lib|\.\./|study-lenses/' | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';' → 2 +<!-- prettier-ignore -->;1 +EngineHandle,;2 +EngineSettlement,;1 +EvaluateSpec,;1 +HaltPhase,;4 +LoopLoc,;1 +SerializeHalt,;1 +SyntaxAllowlist,;1 +ThreadLogic,;1 +Violation,;1 -EngineHandle;2 -EngineSettlement;1 -EvaluateSpec;1 -HaltPhase;4 -LoopLoc;1 -SerializeHalt;1 -SyntaxAllowlist;1 -ThreadLogic;1 -Violation;1 -[classifying/](./classifying/README.md);1 -[distilling/](./distilling/README.md);1 -[engine/](./engine/README.md);1 -[loop-guard/](./loop-guard/README.md);1 -[questioning/](./questioning/README.md);1 -[scanning/](./scanning/README.md);1 -[scoping/](./scoping/README.md);1 -[screening/](./screening/README.md);
row 74 · baseline: the six files at 3beb7732
row 74 · quoted: src/lib/study-lenses/lib/engine/ · src/lib/study-lenses/lib/questioning/README.md · '../lib/study-lenses/lib/engine/testing/test-worker-entry.ts'
row 74 · discharged by: the move (a tree state)
row 74 · locator: git grep -c 'study-lenses/lib/\(engine\|questioning\|screening\)' 67f85e3d -- DEV.md .claude/skills/aran-weaving .gitignore vitest.workspace.ts src/pages/engine-script-axis-gate.tsx | wc -l → 0
row 74 · locator: git grep -c 'languages/js/lib/' 67f85e3d -- DEV.md .claude/skills/aran-weaving/SKILL.md .claude/skills/aran-weaving/references/quarry-map.md .gitignore vitest.workspace.ts src/pages/engine-script-axis-gate.tsx | cut -d: -f3 | tr '\n' ' ' → 1 1 1 1 3 3
row 75 · baseline: src/lib/study-lenses/lib/scheming/README.md and reading/README.md at 3beb7732
row 75 · quoted: [`../questioning/README.md`](../questioning/README.md) · [`../../engine/types.ts`](../../engine/types.ts)
row 75 · discharged by: the move (a tree state)
row 75 · locator: git grep -c 'languages/js/lib/' 67f85e3d -- src/lib/study-lenses/lib/scheming | cut -d: -f3 | tr '\n' ' ' → 1 4
row 76 · baseline: src/lib/study-lenses/lib/README.md at 3beb7732
row 76 · quoted: - [`engine`](./engine/README.md)
row 76 · discharged by: the layout transport's authored follow-up (a tree state)
row 76 · locator: git grep --cached -cE '^- \[`(classifying|distilling|engine|loop-guard|questioning|scanning|scoping|screening)/`\]' -- src/lib/study-lenses/lib/README.md | wc -l → 0
row 76 · locator: git grep --cached -c 'Where the rest went' -- src/lib/study-lenses/lib/README.md | cut -d: -f2 → 1
row 76 · detail: rewritten at the authored follow-up (2026-09-22): the inventory lists the three generic leaves that remain and, under a heading of their own, where the eight JavaScript leaves and the Scheme shelf went and why; the rewrite's first draft dropped three clauses of the tier's rules and two admission arguments unenumerated and re-spelled one ruling — ar-1's finding, row 134 — and the landed text restores the clauses in place and points where the arguments moved; the language-blindness is stated as the axis's rule in languages/README.md
row 76 · detail: at the layout transport's seventh commit (2026-09-22) the inventory's scheming entry joins the eight: its link now names languages/scm/lib/README.md and its prose still calls scheming a member of lib/ — the same rewrite, by the same follow-up
row 77 · baseline: src/lib/study-lenses/lib/questioning/quizzing/LOSS-LEDGER.md at 3beb7732
row 77 · quoted: '../../../../embody/index.js'
row 77 · discharged by: the move (a tree state)
row 77 · locator: [ "$(git rev-parse 67f85e3d:src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md)" = "$(git rev-parse 3beb7732:src/lib/study-lenses/lib/questioning/quizzing/LOSS-LEDGER.md)" ] && echo identical → identical
row 78 · baseline: src/lib/study-lenses/lenses/quiz/LOSS-LEDGER.md at 3beb7732, where the link resolved
row 78 · quoted: [`../../lib/questioning/quizzing/LOSS-LEDGER.md`](../../lib/questioning/quizzing/LOSS-LEDGER.md)
row 78 · discharged by: the dated-record rule (a tree state): the line is unchanged and its target is at the new path
row 78 · locator: git show 67f85e3d:src/lib/study-lenses/lenses/quiz/LOSS-LEDGER.md | grep -c '\.\./\.\./lib/questioning/quizzing/LOSS-LEDGER\.md' → 1
row 78 · detail: resolves again from the layout transport's fifth commit (2026-09-22): quiz moved under languages/js/lenses/, and from there ../../lib/questioning/quizzing/LOSS-LEDGER.md names languages/js/lib/questioning/quizzing/LOSS-LEDGER.md, which is where the target has been since the first commit — the dangling window closed as row 78 said it would
row 78 · locator: git ls-files src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md src/lib/study-lenses/languages/js/lenses/quiz/LOSS-LEDGER.md | wc -l → 2
row 79 · baseline: src/lib/study-lenses/orchestrate/derive-study.ts at 3beb7732
row 79 · quoted: import type { Lens, Recommendation } from '../lenses/types.js';
row 79 · discharged by: the move (a tree state)
row 79 · locator: git show 67f85e3d:src/lib/study-lenses/orchestrate/derive-study.ts | grep -nE "^import (assembleParseFacts|type \{ Lens)" | cut -d: -f1 | tr '\n' ' ' → 7 8
```

**Commit 2 — `embody/js/` → `languages/js/embodiments/js/`.** The second
ledger-touching commit: commit 1's living locators re-pointed to `HEAD:` and its
commit-fact rows 71–75 and 77–79 pinned to `67f85e3d` (row 76 lives); the
module's locators (rows 13, 14, 16, 25–37, 54) and the shell README's (rows 14,
31, 67) read the index over the new paths; row 17 discharged on the human's
"both yes"; row 22 re-authored (row 88); block 9's `embody/js/` filters dropped
(`ar-2` by trigger); block 10's pin → `67f85e3d`.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | closer | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 80  | the JS module `embody/js/` — 36 tracked files (28 R100; 8 whose own outward references changed: `README.md`, `DOCS.md`, `notional-machine.md`, `types.ts`, `index.ts`, `derive-tokens.ts`, `tests/derive-ast.test.ts`, `tests/derive-tokens-defect.test.ts`)                                                                                                                                                                                                                                                                                                         | `moved → src/lib/study-lenses/languages/js/embodiments/js/** (the language's default module carries the language id — the human's embodiments/ ruling of 2026-09-21; the reader's notional-machine.md stays with the module, the ruling on the Plan-agent pass's questions)`                                                                                                                                                                                                                 | ledger | AR-5 #7 @ 1be67ce5 |
| 81  | every reference to the module, inside and outside it — 243 rewrites in 149 files: 197 quoted relative paths (imports, html script imports, 7 of the 8 `.oracle-staged` fixtures, backticked prose), 44 markdown links, 2 absolute `src/lib/…` strings; 11 of the files are the quarry's (`evaluators-deprecated/`, path-only until the human's deletion lands), 2 are Track B's (`lib/scheming/reading/README.md` 335, 379, 767 and `reading/data-model.md` 21 — four links; the peer's files, committed and on hold), 2 are the shell's own documents (three links) | `re-pointed (path only — the resolver's dry run reviewed line by line before writing; a reference whose original spelling still resolves from the new location is left alone: the module's own links into languages/js/lib/ shorten to ../../lib/…, its links to the package root and to language-levels/jej/ gain two ../)`                                                                                                                                                                 | ledger | AR-5 #7 @ 1be67ce5 |
| 82  | 30 of the rewritten files crossed 80 columns and were reformatted by prettier before staging — the brief among them (9 lines re-wrapped)                                                                                                                                                                                                                                                                                                                                                                                                                             | `re-pointed (path only — re-wrapping and trailing commas; all 30 were prettier-clean at 67f85e3d; the removed side of the word diff shows the shell's three js/ links whose new forms the path filter hides)`                                                                                                                                                                                                                                                                                | ledger | AR-5 #7 @ 1be67ce5 |
| 83  | `orchestrate/types.ts`, `orchestrate/tests/derive-study.test.ts`, `orchestrate/lib/validating/tests/{create-memoized-validate,parse-facts-seam}.test.ts` — four import statements moved by `eslint --fix` (import/order): the re-pointed specifier's new alphabetical position, after `language-levels/…`                                                                                                                                                                                                                                                            | `noted (semantically null — row 79's class: a statement reorder the word-diff proof cannot see, which is why it is a row)`                                                                                                                                                                                                                                                                                                                                                                   | ledger | AR-5 #7 @ 1be67ce5 |
| 84  | the brief's two links into the module — § Deliberate reversals (to `embody/js/README.md` § The boundary) and the Phase-0 table's `embody/js/` row (its glossary link)                                                                                                                                                                                                                                                                                                                                                                                                | `re-pointed (path only, by hand — the resolver skips .planning-handoffs/; row 11's fact, re-recorded there)`                                                                                                                                                                                                                                                                                                                                                                                 | ledger | AR-5 #7 @ 1be67ce5 |
| 85  | `languages/js/lib/questioning/quizzing/LOSS-LEDGER.md:28` — the dated record's one bare mention, re-aimed under the ruled exception row 77 names                                                                                                                                                                                                                                                                                                                                                                                                                     | `re-pointed (by hand — human ruling 2026-09-21, "both yes" — the one edit to a dated record this campaign makes; prettier re-wrapped the paragraph, a whitespace change the word diff cannot see)`                                                                                                                                                                                                                                                                                           | ledger | AR-5 #7 @ 1be67ce5 |
| 86  | the shell's documents name the module by its old relative location: `embody/README.md:6` "(`js/` holds the JavaScript one)", the `js/` labels of its links at 284 and 375, `embody/DOCS.md:7` "its directory ([`js/DOCS.md`](…) …)" — prose the resolver does not rewrite (the links behind three of them are re-pointed)                                                                                                                                                                                                                                            | `noted (a label and a sentence are prose, not paths; the shell's documents move to contracts/embody/ at the transport's sixth commit and are rewritten by U0, the package-level Phase 0)`                                                                                                                                                                                                                                                                                                    | U0     | AR-5 #8 @ f8752bbf |
| 87  | the quarry's `danger/` — the real-window evaluator, 21 tracked files at `3beb7732`: the only content the ruled deletion of `evaluators-deprecated/` loses that has no live counterpart (`intercept/` and `run/` were rewritten under `evaluators/`)                                                                                                                                                                                                                                                                                                                  | `noted (human ruling 2026-09-21: the quarry is neither moved nor integrated, its deletion stands, and the gap is danger/ alone; its port is a post-U4 unit of its own, languages/js/evaluators/danger/, whose source is git show 3beb7732:src/lib/study-lenses/evaluators-deprecated/danger/; the closer becomes U<n> when the human numbers the port unit, and the second locator flips when it lands)`                                                                                     | human  |                    |
| 88  | this ledger's revision at `67f85e3d`: row 22's locator (`git diff --stat 6a981589 HEAD -- …`) read HEAD over two files that commit re-pointed — a HEAD read by effect, not by the `HEAD:` spelling the re-point looked for — so the acceptance test, silent with the commit staged, printed one line ("row 22 (open): fact moved — recorded [0] live [3]") the moment the commit landed                                                                                                                                                                              | `corrected (row 22 re-authored with two exact-fact locators — types.ts's blob identity with 6a981589, § The boundary's text identity across the move; the locator entry in § Vocabulary defines a HEAD read by effect and lists the forms; the check that would have caught it — block 6's second loop, the two-sided walk over every HEAD read into the staged pathspec, ar-2's counter-proposal 1 — runs with every acceptance test from this revision on, its negative test in block 12)` | ledger | AR-5 #7 @ 1be67ce5 |

```text
row 80 · baseline: src/lib/study-lenses/embody/js/** at 67f85e3d
row 80 · quoted: n/a — a whole-directory move
row 80 · discharged by: the move (a tree state)
row 80 · locator: git ls-tree -r --name-only ed7f884a -- src/lib/study-lenses/languages/js/embodiments/js | wc -l → 36
row 80 · locator: git diff -M --name-status 67f85e3d ed7f884a | grep -c '^R' → 36
row 80 · locator: git diff -M --name-status 67f85e3d ed7f884a | grep -c '^R100' → 28
row 81 · baseline: the tree at 67f85e3d
row 81 · quoted: from '../../embody/js/types.js' · ](../embody/js/README.md) · src/lib/study-lenses/embody/js/types.ts
row 81 · detail: by class — 197 quoted relative paths, 44 markdown links, 2 absolute strings (evaluators/README.md:238, evaluators/types.ts:174); the module's own outward references: 8 files; dated records, the legacy tree, START-HERE-* and the curriculum's .md prose are outside the resolver's scope, and the brief's two links are row 84's
row 81 · discharged by: the move (a tree state)
row 81 · locator: git grep -nE "from '[./]+embody/js/" ed7f884a -- src ':!src/lib/study-lenses--deprecated-architecture' | wc -l → 0
row 81 · locator: git grep -c 'study-lenses/embody/js/' ed7f884a -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*LOSS-LEDGER.md' | wc -l → 0
row 81 · locator: git grep -nE '\]\([^)]*embody/js/' ed7f884a -- src | wc -l → 0
row 82 · baseline: the 30 files at 67f85e3d, each prettier-clean there
row 82 · quoted: n/a — whitespace and trailing commas
row 82 · discharged by: the move (a tree state)
row 82 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 67f85e3d ed7f884a -- src .planning-handoffs/spellme/EMBODY-FLAGS.md .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | grep -E '^[-+][^-+]' | grep -vE 'embodiments/js|embody/|\.\./|study-lenses/' | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';' → 2 +Facts,;1 +Gateable,;2 +NodePath,;1 -([`js/DOCS.md`](./js/DOCS.md);2 -Facts;1 -Gateable;2 -NodePath;2 -[`js/`](./js/README.md);
row 83 · baseline: the four files at 67f85e3d
row 83 · quoted: import embody from '../../embody/js/index.js';
row 83 · discharged by: the move (a tree state)
row 83 · locator: git diff -M -U0 67f85e3d ed7f884a -- src/lib/study-lenses/orchestrate/lib/validating/tests/create-memoized-validate.test.ts src/lib/study-lenses/orchestrate/lib/validating/tests/parse-facts-seam.test.ts src/lib/study-lenses/orchestrate/tests/derive-study.test.ts src/lib/study-lenses/orchestrate/types.ts | grep -cE '^[-+]import' → 8
row 83 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 67f85e3d ed7f884a -- src/lib/study-lenses/orchestrate/lib/validating/tests/create-memoized-validate.test.ts src/lib/study-lenses/orchestrate/lib/validating/tests/parse-facts-seam.test.ts src/lib/study-lenses/orchestrate/tests/derive-study.test.ts src/lib/study-lenses/orchestrate/types.ts | grep -E '^[-+][^-+]' | grep -vE 'embodiments/js|embody/js' | wc -l → 2
row 83 · detail: the two word-diff lines are the one hoisted statement in types.ts (import type { LanguageLevel } …, removed at its old line and added five lines up); the other three files' moved statements carry the re-pointed specifier and the path filter hides them — which is what row 79 means by invisible by construction
row 84 · baseline: .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md at 67f85e3d
row 84 · quoted: ](../../src/lib/study-lenses/embody/js/README.md#the-boundary) · ](../../src/lib/study-lenses/embody/js/README.md#glossary--region-terms)
row 84 · discharged by: the move (a tree state)
row 84 · locator: git show ed7f884a:.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | grep -c 'src/lib/study-lenses/languages/js/embodiments/js/README.md' → 2
row 84 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 67f85e3d ed7f884a -- .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | grep -E '^[-+][^-+]' | grep -vE 'embodiments/js|embody/js' | wc -l → 0
row 84 · detail: the § Deliberate reversals link's label still reads embody/js/README.md — a description inside the section the brief's own rule classifies rather than rewrites ("Paths, classified rather than rewritten", the sentence before § Deliberate reversals; row 18's detail); the href is the path and is re-pointed, the label is dated narration and stays (ar-4's one finding over this commit, kept by that rule)
row 85 · baseline: src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md at 67f85e3d
row 85 · quoted: `embody/types.ts`
row 85 · discharged by: the human's ruling of 2026-09-21 ("both yes"), applied here (a tree state)
row 85 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 67f85e3d ed7f884a -- src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md | grep -E '^[-+][^-+]' | wc -l → 2
row 85 · locator: git show ed7f884a:src/lib/study-lenses/languages/js/lib/questioning/quizzing/LOSS-LEDGER.md | grep -c 'languages/js/embodiments/js/types.ts' → 1
row 86 · baseline: src/lib/study-lenses/embody/README.md and DOCS.md at 67f85e3d
row 86 · quoted: (`js/` holds the JavaScript one) · [`js/`](../languages/js/embodiments/js/README.md) · ([`js/DOCS.md`](../languages/js/embodiments/js/DOCS.md)
row 86 · discharged by: the layout transport's authored follow-up (a tree state)
row 86 · locator: git grep --cached -c '`js/' -- src/lib/study-lenses/contracts/embodiments/README.md src/lib/study-lenses/contracts/embodiments/DOCS.md | wc -l → 0
row 86 · locator: git grep --cached -c 'languages/js/embodiments/js/' -- src/lib/study-lenses/contracts/embodiments/README.md src/lib/study-lenses/contracts/embodiments/DOCS.md | cut -d: -f2 | tr '\n' ' ' → 1 3
row 86 · detail: reworded at the authored follow-up (2026-09-22): the shell README's sentence now says a module lives under languages/<id>/embodiments/ (the JS one at languages/js/embodiments/js/), and its table row, its navigation entry and the DOCS label name the module by that path
row 87 · baseline: src/lib/study-lenses/evaluators-deprecated/danger/** at 3beb7732
row 87 · quoted: n/a — a directory the deletion removes whole
row 87 · discharged by: —
row 87 · locator: git ls-tree -r --name-only 3beb7732 -- src/lib/study-lenses/evaluators-deprecated/danger | wc -l → 21
row 87 · locator: git ls-files src/lib/study-lenses/languages/js/evaluators/danger | wc -l → 0
row 88 · baseline: git show 67f85e3d:.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
row 88 · quoted: row 22 · locator: git diff --stat 6a981589 HEAD -- src/lib/study-lenses/embody/js/README.md src/lib/study-lenses/embody/js/types.ts | wc -l (recorded 0)
row 88 · discharged by: this correction (a tree state): row 22 carries the word-diff form and the locator entry carries the rule
row 88 · locator: git show 67f85e3d:.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md | grep -c '^row 22 · locator: git diff --stat 6a981589 HEAD ' → 1
row 88 · locator: git diff --stat 6a981589 67f85e3d -- src/lib/study-lenses/embody/js/README.md src/lib/study-lenses/embody/js/types.ts | wc -l → 3
```

**Commit 3 — `evaluators/{run,intercept,lib/*}` → `languages/js/evaluators/`,
`evaluators/lib/{execution-handle,environment-refusal}` → `lib/`.** The third
ledger-touching commit: commit 2's index reads re-pointed to `HEAD:` (rows 14
and 17 keep theirs — their sweep names `src/lib/study-lenses`, which this commit
changes) and its commit-fact rows 80–85 pinned to `ed7f884a`; block 10's pin →
`ed7f884a`; no block of § Verification changes, so `ar-2` does not fire.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | disposition                                                                                                                                                                                                                                                          | closer | verified           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 89  | the five JavaScript evaluator leaves — `run` (17 files), `intercept` (27), `lib/guarded-worker-base` (6), `lib/iteration-guard` (10), `lib/step-instrumentation` (48) — 108 tracked files                                                                                                                                                                                                                                                                                                                                                                                                                        | `moved → src/lib/study-lenses/languages/js/evaluators/{run,intercept,lib/*} (same names under the language axis; the layout ruling of 2026-09-20/21: JS evaluators, engine importers all, under languages/js/)`                                                      | ledger | AR-5 #7 @ 1be67ce5 |
| 90  | the two evaluator leaves with no JavaScript in them — `lib/execution-handle` (5 files), `lib/environment-refusal` (7)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `moved → src/lib/study-lenses/lib/{execution-handle,environment-refusal} (human ruling 2026-09-21, "generic lib/": both import only the evaluator contract's types and @utils, and word nothing about JavaScript, acorn or Babel)`                                   | ledger | AR-5 #7 @ 1be67ce5 |
| 91  | every reference to a moved leaf, inside and outside it — 225 rewrites in 59 files: 145 quoted relative paths, 67 markdown links and reference-style definitions, 13 absolute `src/lib/…` strings (`.prettierignore:19`, the three `vite.sandbox.config.ts` usage lines and their `sandbox.html` twins, the intercept and run READMEs' test-directory paths); two of the quoted paths point at the quarry from the moved READMEs; `evaluators/lib/README.md`'s five inventory links; the moved leaves' links to the region root and to the kind's `notional-machine.md`, which re-point again at the sixth commit | `re-pointed (path only — the resolver's dry run reviewed line by line before writing; the spine's four files name no member by path, so none of them changes)`                                                                                                       | ledger | AR-5 #7 @ 1be67ce5 |
| 92  | 22 of the rewritten files crossed 80 columns and were reformatted by prettier before staging                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `re-pointed (path only — all 22 were prettier-clean at ed7f884a; the proof this commit adds: the removed side and the added side of the word diff hold the same non-path tokens, commas stripped — every reorder and re-wrap is a permutation)`                      | ledger | AR-5 #7 @ 1be67ce5 |
| 93  | nine files — `run/{create-run-handle,index,types}.ts`, `run/tests/run.test.ts`, `intercept/{create-intercept-handle,index,serve-ask,types}.ts`, `intercept/tests/intercept.test.ts` — the import/order errors created by the re-pointed specifiers' new alphabetical positions, fixed by `eslint --fix`, which moved multi-line import statements (56 import lines removed and added)                                                                                                                                                                                                                            | `noted (semantically null — row 79's class, but visible this time: a multi-line statement's inner lines carry no path and the path filter does not hide them, which is why row 92's token-multiset proof, not the filtered word diff, is what discharges a reorder)` | ledger | AR-5 #7 @ 1be67ce5 |
| 94  | `evaluators/lib/README.md` — the shelf's inventory still lists the five leaves as members of `evaluators/lib/` (its links re-pointed, its prose untouched); after this commit the directory holds only this file                                                                                                                                                                                                                                                                                                                                                                                                 | `noted (an inventory is prose, not a path; the file moves to languages/js/evaluators/lib/README.md at the transport's sixth commit — the shelf it describes — and is rewritten with rows by the authored follow-up, with lib/README.md and row 76)`                  | ledger | AR-5 #8 @ f8752bbf |
| 95  | configuration naming a moved leaf: `.prettierignore:19` (the step-instrumentation differential oracle, kept out of `format:check`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `re-pointed (path only — governance and configuration in scope, human ruling 2026-09-21)`                                                                                                                                                                            | ledger | AR-5 #7 @ 1be67ce5 |

```text
row 89 · baseline: src/lib/study-lenses/evaluators/{run,intercept,lib/guarded-worker-base,lib/iteration-guard,lib/step-instrumentation} at ed7f884a
row 89 · quoted: n/a — whole-directory moves
row 89 · discharged by: the move (a tree state)
row 89 · locator: git ls-tree -r --name-only 5a709980 -- src/lib/study-lenses/languages/js/evaluators | wc -l → 108
row 89 · locator: git diff -M --name-status ed7f884a 5a709980 | grep -c '^R' → 120
row 89 · locator: git diff -M --name-status ed7f884a 5a709980 | grep -c '^R100' → 63
row 89 · locator: git ls-tree -r --name-only 5a709980 -- src/lib/study-lenses/evaluators | cut -d/ -f5 | sort -u | tr '\n' ' ' → DOCS.md README.md lib notional-machine.md tests types.ts
row 90 · baseline: src/lib/study-lenses/evaluators/lib/{execution-handle,environment-refusal} at ed7f884a
row 90 · quoted: n/a — whole-directory moves
row 90 · discharged by: the move (a tree state)
row 90 · locator: git ls-tree -r --name-only 5a709980 -- src/lib/study-lenses/lib/execution-handle src/lib/study-lenses/lib/environment-refusal | wc -l → 12
row 90 · locator: git ls-tree -r --name-only 5a709980 -- src/lib/study-lenses/lib | cut -d/ -f5 | sort -u | tr '\n' ' ' → README.md environment-refusal execution-handle local-llm scheming
row 90 · locator: git grep -ciE 'javascript|acorn|babel|estree' 5a709980 -- src/lib/study-lenses/lib/execution-handle src/lib/study-lenses/lib/environment-refusal | wc -l → 0
row 91 · baseline: the tree at ed7f884a
row 91 · quoted: from '../lib/execution-handle/types.js' · ](./step-instrumentation/README.md) · src/lib/study-lenses/evaluators/run/vite.sandbox.config.ts
row 91 · discharged by: the move (a tree state)
row 91 · locator: git grep -nE "from '[./]+evaluators/(run|intercept|lib)/" 5a709980 -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | wc -l → 0
row 91 · locator: git grep -c 'study-lenses/evaluators/\(run\|intercept\|lib/\)' 5a709980 -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*LOSS-LEDGER.md' | wc -l → 0
row 91 · locator: git grep -nE '\]\([^)]*evaluators/(run|intercept|lib/(guarded|iteration|step|execution|environment))' 5a709980 -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | grep -v 'js/evaluators/' | wc -l → 0
row 92 · baseline: the 22 files at ed7f884a, each prettier-clean there
row 92 · quoted: n/a — whitespace, trailing commas and statement order
row 92 · discharged by: the move (a tree state)
row 92 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' ed7f884a 5a709980 -- src .prettierignore | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; if(c[o t]!=c[k]) n++}; print n}' → 0
row 92 · detail: the awk counts every whitespace-delimited token on each side of the word diff that contains no slash (a path token may change — it is the commit), strips a trailing comma, and prints the number of tokens whose removed and added counts differ; 0 means the non-path content is a permutation of itself. Its blind spot: a token moved from one file to another, or a word swapped for another word that also appears elsewhere in the diff with the opposite sign — neither occurs in a path-only commit, and ar-4 reads the rename census and the dry-run log as well
row 93 · baseline: the nine files at ed7f884a
row 93 · quoted: import { createExecution } from '../lib/execution-handle/create-execution.js';
row 93 · discharged by: the move (a tree state)
row 93 · locator: git diff -M -U0 ed7f884a 5a709980 -- src | awk '/^diff --git/{f=($0 ~ /(run|intercept)\/(create-run-handle|create-intercept-handle|index|serve-ask|types)\.ts$|(run|intercept)\/tests\/(run|intercept)\.test\.ts$/)} f && /^[-+]import/{n++} END{print n+0}' → 56
row 94 · baseline: src/lib/study-lenses/evaluators/lib/README.md at ed7f884a
row 94 · quoted: - [`guarded-worker-base/`](./guarded-worker-base/README.md)
row 94 · discharged by: the layout transport's authored follow-up (a tree state)
row 94 · locator: git grep --cached -cE '^- \[`(environment-refusal|execution-handle)/`\]\(\./' -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 1
row 94 · locator: git grep --cached -c 'What left this shelf' -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 0
row 94 · detail: rewritten at the authored follow-up (2026-09-22): titled by its path, listing the three JavaScript leaves as members and the two generic ones under what left, with the hoisting trigger named as the human's question of 2026-09-21
row 94 · locator: git ls-files src/lib/study-lenses/evaluators src/lib/study-lenses/languages/js/evaluators/lib/README.md | tr '\n' ' ' → src/lib/study-lenses/languages/js/evaluators/lib/README.md
row 94 · locator: git grep --cached -c 'Two members both evaluators share' -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | cut -d: -f2 → 1
row 94 · detail: re-recorded at U0's commit (2026-09-23): the two leaves came back down at f60023f8 (row 158) and the README lists them as this shelf's members (row 170); the What-left heading is gone, the third locator its presence witness; verified cleared
row 94 · detail: moved to languages/js/evaluators/lib/README.md at the layout transport's sixth commit (2026-09-22), the shelf it describes (row 108); its five inventory links now read ./<leaf>/README.md for the three JavaScript leaves and ../../../../lib/<leaf>/README.md for the two generic ones; the prose still calls all five members of one shelf — rewritten with rows by the authored follow-up
row 95 · baseline: .prettierignore at ed7f884a
row 95 · quoted: src/lib/study-lenses/evaluators/lib/step-instrumentation/tests/fixtures/klve-differential.json
row 95 · discharged by: the move (a tree state)
row 95 · locator: git grep -c 'languages/js/evaluators/lib/step-instrumentation/tests/fixtures/klve-differential.json' 5a709980 -- .prettierignore | cut -d: -f3 → 1
```

**Commit 4 — `language-levels/{jej,scaffold}` → `languages/js/levels/`.** The
fourth ledger-touching commit: commit 3's commit-fact rows 89–93 and 95 pinned
to `5a709980`, row 94's index reads re-pointed to `HEAD:` (rows 14 and 17 keep
theirs — their sweep names `src/lib/study-lenses`, which this commit changes;
rows 15 and 37 read HEAD over two files this commit re-points and print the same
on both sides, so they stay — the two-sided walk's ruling); block 10's pin →
`5a709980`; no block of § Verification changes, so `ar-2` does not fire.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | disposition                                                                                                                                                                                                                                                                                                                       | closer | verified           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 96  | the two JavaScript levels — `jej` (24 files, its `notional-machine.md` and `notional-machine.svg` with it) and `scaffold` (4) — 28 tracked files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `moved → src/lib/study-lenses/languages/js/levels/{jej,scaffold} (the layout ruling of 2026-09-20/21, "levels/ at all depths"; jej's notional machine stays jej's — the human, 2026-09-21: "the current js nm only applies to jej, so should be under js/levels/jej/" — the svg R100, the md R099 for its four re-pointed links)` | ledger | AR-5 #7 @ 1be67ce5 |
| 97  | every reference to a moved level, inside and outside it — 57 rewrites in 29 files: 31 quoted relative paths, 24 markdown links and reference-style definitions, 2 absolute `@site/src/lib/…` strings (the `require()` lines of `spiralearn/sandbox/{level-ui,orchestrate}/index.mdx`, code the site executes — ruled re-pointed 2026-09-21); by hand, `docusaurus.config.ts:170`, a glob in a comment the resolver cannot resolve; the two notional machines that cite jej's (`evaluators/notional-machine.md`, `languages/js/embodiments/js/notional-machine.md`) and the level spine's one link (`language-levels/README.md:127`, its `scaffold/` label prose, row 100) | `re-pointed (path only — the resolver's dry run reviewed line by line before writing; the spine's types.ts and DOCS.md name no level by path)`                                                                                                                                                                                    | ledger | AR-5 #7 @ 1be67ce5 |
| 98  | 13 of the rewritten files crossed 80 columns and were reformatted by prettier before staging; jej's `notional-machine.md` reference-style definition `[metaphor]:` grew past 80 columns and prettier's tab-indented continuation trips markdownlint (MD010), so it carries a `<!-- prettier-ignore -->` line — the commit's one non-path addition, row 73's class                                                                                                                                                                                                                                                                                                         | `re-pointed (path only — all 13 were prettier-clean at 5a709980; the token-multiset proof prints 3: the three tokens of the prettier-ignore line, and nothing else)`                                                                                                                                                              | ledger | AR-5 #7 @ 1be67ce5 |
| 99  | nine files — `levels/jej/{check-undeclared-globals,validate}.ts`, `levels/jej/tests/validate.test.ts`, `orchestrate/lib/composing/built-in-levels.ts`, `orchestrate/lib/composing/tests/join-level-roster.test.ts`, `orchestrate/lib/validating/tests/{create-memoized-validate,parse-facts-seam}.test.ts`, `orchestrate/tests/{derive-study.test.ts,index.test.tsx}` — import/order errors created by the re-pointed specifiers' new alphabetical positions, fixed by `eslint --fix` (26 import lines removed and added)                                                                                                                                                 | `noted (semantically null — row 93's class, discharged by row 98's token-multiset proof)`                                                                                                                                                                                                                                         | ledger | AR-5 #7 @ 1be67ce5 |
| 100 | `language-levels/README.md` — the spine's tree drawing (lines 22–23: `<key>/ … jej/ is the first`, `scaffold/`) and the `scaffold/` label of its § Navigation link still describe the levels as its own subdirectories                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `noted (a drawing and a label are prose, not paths; the spine moves to contracts/levels/ at the transport's sixth commit and is rewritten by U5, the levels contract's Phase 0 — rows 86 and 94's class)`                                                                                                                         | U5     | AR-5 #7 @ 1be67ce5 |

```text
row 96 · baseline: src/lib/study-lenses/language-levels/{jej,scaffold} at 5a709980
row 96 · quoted: n/a — whole-directory moves
row 96 · discharged by: the move (a tree state)
row 96 · locator: git ls-tree -r --name-only dc970553 -- src/lib/study-lenses/languages/js/levels | wc -l → 28
row 96 · locator: git diff -M --name-status 5a709980 dc970553 | grep -c '^R' → 28
row 96 · locator: git diff -M --name-status 5a709980 dc970553 | grep -c '^R100' → 12
row 96 · locator: git diff -M --name-status 5a709980 dc970553 -- src/lib/study-lenses/language-levels/jej/notional-machine.svg src/lib/study-lenses/languages/js/levels/jej/notional-machine.svg | cut -f1 → R100
row 96 · locator: git ls-tree -r --name-only dc970553 -- src/lib/study-lenses/language-levels | cut -d/ -f5 | sort -u | tr '\n' ' ' → DOCS.md README.md types.ts
row 97 · baseline: the tree at 5a709980
row 97 · quoted: from '../../language-levels/scaffold/index.js' · ](../language-levels/jej/notional-machine.md) · require('@site/src/lib/study-lenses/language-levels/scaffold/index.ts')
row 97 · discharged by: the move (a tree state)
row 97 · locator: git grep -nE "from '[./]+language-levels/(jej|scaffold)/" dc970553 -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | wc -l → 0
row 97 · locator: git grep -c 'study-lenses/language-levels/\(jej\|scaffold\)' dc970553 -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn/*/study-lenses.md' ':!*LOSS-LEDGER.md' | wc -l → 0
row 97 · locator: git grep -nE '\]\([^)]*language-levels/(jej|scaffold)' dc970553 -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | wc -l → 0
row 97 · locator: git grep -c 'languages/js/levels/\*/index.ts' dc970553 -- docusaurus.config.ts | cut -d: -f3 → 1
row 97 · locator: git grep -c 'languages/js/levels/scaffold/index.ts' dc970553 -- spiralearn/sandbox | cut -d: -f3 | tr '\n' ' ' → 1 1
row 97 · detail: one label hand-corrected before staging (ar-4's one finding over this commit): lenses/spellme/README.md:106 linked jej's notional machine under the label `language-levels/jej/notional-machine.md` — a path, but not byte-equal to its href, so the resolver's lockstep rule for self-titled links (row 72) did not fire; the label now mirrors the href. From this commit on, every transport commit's changed markdown is swept for a label naming a moved path against a re-pointed href before staging
row 97 · locator: git grep -c 'languages/js/levels/jej/notional-machine.md`](../../languages/js/levels/jej/notional-machine.md)' dc970553 -- src/lib/study-lenses/lenses/spellme/README.md | cut -d: -f3 → 1
row 98 · baseline: the 13 files at 5a709980, each prettier-clean there
row 98 · quoted: n/a — whitespace, trailing commas and statement order
row 98 · discharged by: the move (a tree state)
row 98 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 5a709980 dc970553 -- src docusaurus.config.ts spiralearn | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 3
row 98 · detail: the awk is row 92's with one repair — it tests whether the opposite-signed key exists before reading it, since an awk read creates the key and row 92's form would then count the phantom once more (harmless at 0, one too many for every token present on one side only); the three counted tokens are <!--, prettier-ignore and --> — the one line this commit adds that is not a path
row 99 · baseline: the nine files at 5a709980
row 99 · quoted: import type { LanguageLevel } from '../../../../language-levels/types.js';
row 99 · discharged by: the move (a tree state)
row 99 · locator: git diff -M -U0 5a709980 dc970553 -- src | awk '/^diff --git/{f=($0 ~ /levels\/jej\/(check-undeclared-globals|validate)\.ts$|levels\/jej\/tests\/validate\.test\.ts$|orchestrate\/lib\/composing\/(built-in-levels\.ts|tests\/join-level-roster\.test\.ts)$|orchestrate\/lib\/validating\/tests\/(create-memoized-validate|parse-facts-seam)\.test\.ts$|orchestrate\/tests\/(derive-study\.test\.ts|index\.test\.tsx)$/)} f && /^[-+]import/{n++} END{print n+0}' → 26
row 100 · baseline: src/lib/study-lenses/language-levels/README.md at 5a709980
row 100 · quoted: scaffold/       the injected-only exemplar level — never on the built-in roster
row 100 · discharged by: the layout transport's authored follow-up (a tree state)
row 100 · locator: git grep --cached -cE '^  (<key>|scaffold)/' -- src/lib/study-lenses/contracts/levels/README.md | wc -l → 0
row 100 · locator: git grep --cached -c 'languages/js/levels/' -- src/lib/study-lenses/contracts/levels/README.md | cut -d: -f2 → 4
row 100 · detail: reworded at the authored follow-up (2026-09-22): the drawing shows the contract's three files, and a paragraph says the levels live under languages/<id>/levels/ and are projections of the language's notional machine (the human's words of 2026-09-21), which U5's Phase 0 states in full
```

**Commit 5 — `lenses/{scanme,spellme,quiz,socratize,debug-props}` →
`languages/js/lenses/`.** The fifth ledger-touching commit: commit 4's
commit-fact rows 96–99 pinned to `dc970553`, row 100 re-pointed to `HEAD:`; rows
7, 15 and 17's second locator re-authored over the moved files as index reads
(the two-sided walk named all three: a HEAD read over a file that moves prints
nothing once the commit lands); row 78's dangling window closes; block 10's pin
→ `dc970553`; no block of § Verification changes, so `ar-2` does not fire.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | disposition                                                                                                                                                                                                                                                                                                                 | closer | verified           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 101 | the five machine lenses that read the JS embodiment — `scanme` (9 files), `spellme` (11), `quiz` (18), `socratize` (9), `debug-props` (7) — 54 tracked files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `moved → src/lib/study-lenses/languages/js/lenses/{scanme,spellme,quiz,socratize,debug-props} (the layout ruling of 2026-09-20/21: language-specific lenses under languages/<id>/lenses/; the text lenses parsons and writeme and the shared lenses/lib/ stay — the human's "text lens / machine lens" line of 2026-09-21)` | ledger | AR-5 #7 @ 1be67ce5 |
| 102 | every reference to a moved lens, inside and outside it — 261 rewrites in 52 files: 149 quoted relative paths (imports, 15 lines in 7 of the 8 quiz `.oracle-staged` fixtures, backticked prose), 110 markdown links and reference-style definitions, 2 absolute `src/lib/…` strings (`DEV.md:726` and the `require()` line of `spiralearn/sandbox/orchestrate/index.mdx`, code the site executes); the moved lenses' links to the lens spine (`../README.md`, `../types.ts`, `../DOCS.md`) and to `parsons`/`writeme` gain `../../../../lenses/`; their imports of the JS module and of `languages/js/lib/*` shorten to `../../embodiments/js/…`, `../../lib/…`; `lenses/README.md`'s five inventory links (row 105); Track B's `lenses/lib/scheme-drawings/ux/personas.md:39` (one link, the peer's file, committed and on hold) | `re-pointed (path only — the resolver's dry run reviewed line by line before writing; the lens spine's types.ts and DOCS.md name no lens by path)`                                                                                                                                                                          | ledger | AR-5 #7 @ 1be67ce5 |
| 103 | 18 of the rewritten files crossed 80 columns and were reformatted by prettier before staging; `DEV.md`, prettier-dirty at `dc970553`, is not formatted — restored from HEAD and its one path string re-pointed by hand after a first pass had formatted it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `re-pointed (path only — all 18 were prettier-clean at dc970553; the token-multiset proof prints 0)`                                                                                                                                                                                                                        | ledger | AR-5 #7 @ 1be67ce5 |
| 104 | five files — `debug-props/{core,types}.ts`, `quiz/core.ts`, `socratize/core.ts`, `spellme/core.ts` — import/order errors created by the re-pointed specifiers' new alphabetical positions, fixed by `eslint --fix` (18 import lines removed and added)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `noted (semantically null — row 93's class, discharged by row 103's token-multiset proof)`                                                                                                                                                                                                                                  | ledger | AR-5 #7 @ 1be67ce5 |
| 105 | `lenses/README.md` — the text-lens shelf's README still lists the five machine lenses as members of `lenses/` (its links re-pointed, its prose untouched)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `noted (an inventory is prose, not a path; the file moves to contracts/lenses/ at the transport's sixth commit and lenses/README.md is re-created by the authored follow-up — rows 76 and 94's class)`                                                                                                                      | ledger | AR-5 #8 @ f8752bbf |

```text
row 101 · baseline: src/lib/study-lenses/lenses/{scanme,spellme,quiz,socratize,debug-props} at dc970553
row 101 · quoted: n/a — whole-directory moves
row 101 · discharged by: the move (a tree state)
row 101 · locator: git ls-tree -r --name-only 033dbeb9 -- src/lib/study-lenses/languages/js/lenses | wc -l → 54
row 101 · locator: git diff -M --name-status dc970553 033dbeb9 | grep -c '^R' → 54
row 101 · locator: git diff -M --name-status dc970553 033dbeb9 | grep -c '^R100' → 10
row 101 · locator: git ls-tree -r --name-only 033dbeb9 -- src/lib/study-lenses/lenses | cut -d/ -f5 | sort -u | tr '\n' ' ' → DOCS.md README.md agent-lenses.concept.md lib parsons types.ts writeme
row 102 · baseline: the tree at dc970553
row 102 · quoted: from '../../lenses/spellme/index.js' · ](../lenses/quiz/README.md) · require('@site/src/lib/study-lenses/lenses/spellme/index.tsx')
row 102 · discharged by: the move (a tree state)
row 102 · locator: git grep -nE "from '[./]+lenses/(scanme|spellme|quiz|socratize|debug-props)/" 033dbeb9 -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | grep -v 'js/lenses/' | wc -l → 0
row 102 · locator: git grep -c 'study-lenses/lenses/\(scanme\|spellme\|quiz\|socratize\|debug-props\)' 033dbeb9 -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn/*/study-lenses.md' ':!*LOSS-LEDGER.md' | wc -l → 0
row 102 · locator: git grep -nE '\]\([^)]*lenses/(scanme|spellme|quiz|socratize|debug-props)' 033dbeb9 -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | grep -vE 'js/lenses/|^(033dbeb9:)?src/lib/study-lenses/languages/js/lib/[a-z-]+/README\.md:[0-9]+:.*\]\(\.\./\.\./lenses/' | wc -l → 0
row 102 · detail: the link sweep's second exclusion is for the two links from languages/js/lib/{distilling,scanning}/README.md that read ../../lenses/quiz/ and ../../lenses/spellme/ — from inside languages/js/lib/ that is languages/js/lenses/, the new home; every other spelling of lenses/<moved> is stale
row 102 · locator: git grep -c 'languages/js/lenses/spellme' 033dbeb9 -- DEV.md spiralearn/sandbox/orchestrate/index.mdx | cut -d: -f3 | tr '\n' ' ' → 1 1
row 102 · locator: git grep -c "from '../../../embodiments/js/index.js'" 033dbeb9 -- 'src/lib/study-lenses/languages/js/lenses/quiz/tests/*.oracle-staged' | wc -l → 7
row 103 · baseline: the 18 files at dc970553, each prettier-clean there
row 103 · quoted: n/a — whitespace, trailing commas and statement order
row 103 · discharged by: the move (a tree state)
row 103 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' dc970553 033dbeb9 -- src DEV.md spiralearn | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 103 · locator: git diff -U0 dc970553 033dbeb9 -- DEV.md | grep -cE '^[-+][^-+]' → 2
row 104 · baseline: the five files at dc970553
row 104 · quoted: import type { Facts } from '../../embody/js/types.js';
row 104 · discharged by: the move (a tree state)
row 104 · locator: git diff -M -U0 dc970553 033dbeb9 -- src | awk '/^diff --git/{f=($0 ~ /js\/lenses\/(debug-props\/(core|types)|quiz\/core|socratize\/core|spellme\/core)\.ts$/)} f && /^[-+]import/{n++} END{print n+0}' → 18
row 105 · baseline: src/lib/study-lenses/lenses/README.md at dc970553
row 105 · quoted: - [`scanme/`](./scanme/README.md)
row 105 · discharged by: the layout transport's authored follow-up (a tree state)
row 105 · locator: git grep -c 'languages/js/lenses/' HEAD -- src/lib/study-lenses/contracts/lenses/README.md | cut -d: -f3 → 5
row 105 · detail: moved to contracts/lenses/README.md at the layout transport's sixth commit (2026-09-22); src/lib/study-lenses/lenses/ holds parsons, writeme, lib and agent-lenses.concept.md and no README until the authored follow-up writes the text-lens shelf's
row 105 · locator: git ls-files src/lib/study-lenses/lenses | cut -d/ -f5 | sort -u | tr '\n' ' ' → README.md agent-lenses.concept.md lib parsons writeme
row 105 · locator: git grep --cached -c 'text lens' -- src/lib/study-lenses/lenses/README.md | cut -d: -f2 → 15
row 105 · detail: re-recorded at U0's commit (2026-09-23): the README, amended in place (rows 167 and 170), names the text lens more often; verified cleared
row 105 · detail: lenses/README.md re-created at the authored follow-up (2026-09-22) as the text-lens shelf's document, carrying the text/machine line verbatim; contracts/lenses/README.md keeps the contract's prose (its five links into languages/js/lenses/ and its roster paragraph are U3's)
```

**Commit 6 — the four spines → `contracts/{embody,lenses,evaluators,levels}/`,
`evaluators/lib/README.md` → `languages/js/evaluators/lib/README.md`.** The
sixth ledger-touching commit: commit 5's commit-fact rows 101–104 pinned to
`033dbeb9`; the HEAD reads over the moved spines re-authored as index reads over
their `contracts/` paths (rows 13, 14's third, 31, 66, 67, 86, 94, 100, 105 —
the two-sided walk named every one); row 9 re-recorded (DEV.md's path string
re-pointed); block 1's `region:` line prints nothing from here (the shell's
directory is gone); block 10's pin → `033dbeb9`; no check block of §
Verification changes, so `ar-2` does not fire.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | disposition                                                                                                                                                                                                                                                                                                                    | closer | verified           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------------------ |
| 106 | `033dbeb9`'s body (immutable): its Reviews sentence reads "VERDICT_AR4" where ar-4's verdict belonged — PROCEED 95%, no must-fix, one should-fix — the sentence "no block of § Verification changes" was too literal, since block 10's pin string and block 11's derived line move at every revision; the tightened form, "no check block of § Verification changes", is used from this revision on — because the edit that filled the placeholder asserted on an unmatched ledger string and the commit command ran regardless; the human's hook forbids an amend                                        | `corrected (the verdict stands here and in the review's report; the standing procedure gains one rule — the commit command is chained to the body edit with &&, never a semicolon)`                                                                                                                                            | ledger | AR-5 #7 @ 1be67ce5 |
| 107 | the four kind spines — `embody/{README.md,types.ts,DOCS.md,tests/}` (4 files), `lenses/{README.md,types.ts,DOCS.md}` (3), `evaluators/{README.md,types.ts,DOCS.md,notional-machine.md,tests/}` (5), `language-levels/{README.md,types.ts,DOCS.md}` (3) — 15 tracked files; `embody/`, `evaluators/` and `language-levels/` thereby cease to exist, `lenses/` keeps `parsons`, `writeme`, `lib` and `agent-lenses.concept.md`                                                                                                                                                                              | `moved → src/lib/study-lenses/contracts/{embody,lenses,evaluators,levels}/ (the human's "what if all contracts are under study-lenses/contracts/", 2026-09-21, and "keep contracts" over types/; the evaluator kind's notional-machine.md goes with its contract — the ruling on the Plan-agent pass's questions, 2026-09-21)` | ledger | AR-5 #7 @ 1be67ce5 |
| 108 | `evaluators/lib/README.md` — the JavaScript evaluator shelf's inventory, alone in its directory since the third commit (row 94)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `moved → src/lib/study-lenses/languages/js/evaluators/lib/README.md (row 94's disposition, executed here; its twelve references re-pointed, its prose untouched)`                                                                                                                                                              | ledger | AR-5 #7 @ 1be67ce5 |
| 109 | every reference to a moved file, inside and outside it — 350 rewrites in 116 files: 195 quoted relative paths, 154 markdown links and reference-style definitions, 1 absolute `src/lib/…` string (`DEV.md:1998`, row 9); the moved spines' own links to the package root and to `languages/js/…` gain `../`; every module's import of a kind contract (`../lenses/types.js` → `../contracts/lenses/types.js`, and likewise for evaluators and levels); `src/plugins/study-lenses/README.md:326`'s link to the lens contract's types                                                                       | `re-pointed (path only — the resolver's dry run reviewed line by line before writing)`                                                                                                                                                                                                                                         | ledger | AR-5 #7 @ 1be67ce5 |
| 110 | 50 of the rewritten files crossed 80 columns and were reformatted by prettier before staging; `DEV.md`, prettier-dirty at `033dbeb9`, is not formatted — its one path string only                                                                                                                                                                                                                                                                                                                                                                                                                         | `re-pointed (path only — all 50 were prettier-clean at 033dbeb9; the token-multiset proof prints 0)`                                                                                                                                                                                                                           | ledger | AR-5 #7 @ 1be67ce5 |
| 111 | eighteen files — `lenses/parsons/tests/core.test.ts`, `lenses/writeme/{core.ts,index.tsx}`, `orchestrate/{derive-study.ts,index.tsx,types.ts}`, `orchestrate/lib/composing/{built-in-lenses,recover-renderable-lenses,types}.ts`, `orchestrate/lib/honoring/{honor-focus-request,is-open-lens-reachable,types}.ts` and their two tests, `orchestrate/rail/derive-stations.ts` and its test, `orchestrate/tests/{derive-study.test.ts,index.test.tsx}` — import/order errors created by the re-pointed specifiers' new alphabetical positions, fixed by `eslint --fix` (44 import lines removed and added) | `noted (semantically null — row 93's class, discharged by row 110's token-multiset proof)`                                                                                                                                                                                                                                     | ledger | AR-5 #7 @ 1be67ce5 |
| 112 | `contracts/lenses/types.ts:17` imports `Facts` from `languages/js/embodiments/js/types.js` — a kind contract reaching into one language's module                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `noted (a fact the transport preserved path-for-path; U3's Phase 0 — the lens contract — retires the edge; until it does, the two-tier lint rule of the transport's first DEV.md amendment cannot encode contracts/** → contracts/**)`                                                                                         | U3     |                    |
| 113 | `contracts/evaluators/types.ts:18` imports `Facts` from `languages/js/embodiments/js/types.js`, and `contracts/evaluators/tests/type-contracts.test.ts:11` imports the JS module itself                                                                                                                                                                                                                                                                                                                                                                                                                   | `noted (row 112's class; U4's Phase 0 — the evaluator contract — retires both)`                                                                                                                                                                                                                                                | U4     |                    |
| 114 | `contracts/levels/types.ts:30,31,56,92` imports `ParseFacts` from `languages/js/lib/distilling` and `Violation` (and its kin) from `languages/js/lib/screening` — the level contract typed by one language's leaves (row 66's disowned edge, now spelled across the language axis)                                                                                                                                                                                                                                                                                                                        | `noted (row 112's class; U5's Phase 0 — the level contract — retires them, or moves the types into the contract)`                                                                                                                                                                                                              | U5     |                    |

```text
row 106 · baseline: git show -s --format=%B 033dbeb9
row 106 · quoted: Reviews: VERDICT_AR4 AR-1 n/a:
row 106 · discharged by: this correction (a tree state): the verdict stands in this row and the rule in § Vocabulary's locator entry
row 106 · locator: git show -s --format=%B 033dbeb9 | grep -c 'VERDICT_AR4' → 1
row 106 · locator: git show -s --format=%B 033dbeb9 | grep -c '^Reviews: VERDICT_AR4 AR-1 n/a' → 1
row 107 · baseline: src/lib/study-lenses/{embody,lenses,evaluators,language-levels}/{README.md,types.ts,DOCS.md,tests,notional-machine.md} at 033dbeb9
row 107 · quoted: n/a — file and directory moves
row 107 · discharged by: the move (a tree state)
row 107 · locator: git ls-tree -r --name-only 3c3f15b2 -- src/lib/study-lenses/contracts | wc -l → 15
row 107 · locator: git diff -M --name-status 033dbeb9 3c3f15b2 | grep -c '^R' → 16
row 107 · locator: git diff -M --name-status 033dbeb9 3c3f15b2 | grep -c '^R100' → 3
row 107 · locator: git ls-tree -r --name-only 3c3f15b2 -- src/lib/study-lenses/embody src/lib/study-lenses/evaluators src/lib/study-lenses/language-levels | wc -l → 0
row 107 · locator: git ls-tree -r --name-only 3c3f15b2 -- src/lib/study-lenses/contracts | cut -d/ -f5 | sort | uniq -c | tr -s ' ' | sed 's/^ //' | tr '\n' ';' → 4 embody;5 evaluators;3 lenses;3 levels;
row 108 · baseline: src/lib/study-lenses/evaluators/lib/README.md at 033dbeb9
row 108 · quoted: - [`guarded-worker-base/`](../../languages/js/evaluators/lib/guarded-worker-base/README.md)
row 108 · discharged by: the move (a tree state)
row 108 · locator: git ls-tree -r --name-only 3c3f15b2 -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 1
row 108 · locator: git diff -M --name-status 033dbeb9 3c3f15b2 -- src/lib/study-lenses/evaluators/lib/README.md src/lib/study-lenses/languages/js/evaluators/lib/README.md | cut -f1 | cut -c1 → R
row 109 · baseline: the tree at 033dbeb9
row 109 · quoted: from '../lenses/types.js' · ](../../evaluators/README.md) · src/lib/study-lenses/embody/tests/
row 109 · discharged by: the move (a tree state)
row 109 · locator: git grep -nE "from '[./]+(embody|lenses|evaluators|language-levels)/(types|index)\.(js|ts)'" 3c3f15b2 -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | grep -vE "contracts/|languages/js/|/lenses/(parsons|writeme)/" | wc -l → 0
row 109 · locator: git grep -c 'study-lenses/\(embody\|lenses\|evaluators\|language-levels\)/\(README\|DOCS\|types\|notional-machine\|tests\)' 3c3f15b2 -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*LOSS-LEDGER.md' | wc -l → 0
row 109 · locator: git grep -nE '\]\([^)]*(\.\./)+(embody|evaluators|language-levels)/(README|DOCS|types|notional-machine)' 3c3f15b2 -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | grep -v 'contracts/' | wc -l → 0
row 109 · locator: git grep -nE '\]\([^)]*(\.\./)+lenses/(README|DOCS|types)\.' 3c3f15b2 -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | grep -v 'contracts/' | wc -l → 0
row 109 · locator: git grep -c 'contracts/lenses/types.ts' 3c3f15b2 -- src/plugins/study-lenses/README.md | cut -d: -f3 → 1
row 110 · baseline: the 50 files at 033dbeb9, each prettier-clean there
row 110 · quoted: n/a — whitespace, trailing commas and statement order
row 110 · discharged by: the move (a tree state)
row 110 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 033dbeb9 3c3f15b2 -- src DEV.md | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 110 · locator: git diff -U0 033dbeb9 3c3f15b2 -- DEV.md | grep -cE '^[-+][^-+]' → 2
row 111 · baseline: the eighteen files at 033dbeb9
row 111 · quoted: import type { Lens, Recommendation } from '../lenses/types.js';
row 111 · discharged by: the move (a tree state)
row 111 · locator: git diff -M -U0 033dbeb9 3c3f15b2 -- src | awk '/^diff --git/{f=($0 ~ /lenses\/parsons\/tests\/core\.test\.ts$|lenses\/writeme\/(core\.ts|index\.tsx)$|orchestrate\/(derive-study\.ts|index\.tsx|types\.ts)$|orchestrate\/lib\/composing\/(built-in-lenses|recover-renderable-lenses|types)\.ts$|orchestrate\/lib\/honoring\/(honor-focus-request|is-open-lens-reachable|types)\.ts$|orchestrate\/lib\/honoring\/tests\/(honor-focus-request|is-open-lens-reachable)\.test\.ts$|orchestrate\/rail\/(derive-stations\.ts|tests\/derive-stations\.test\.ts)$|orchestrate\/tests\/(derive-study\.test\.ts|index\.test\.tsx)$/)} f && /^[-+]import/{n++} END{print n+0}' → 44
row 112 · baseline: src/lib/study-lenses/contracts/lenses/types.ts at the index
row 112 · quoted: } from '../../languages/js/embodiments/js/types.js';
row 112 · discharged by: —
row 112 · locator: git grep -cE "from '[./]+languages/js/" HEAD -- src/lib/study-lenses/contracts/lenses/types.ts | cut -d: -f3 → 1
row 112 · detail: the contracts tier — contracts/** imports only contracts/** — is stated in DEV.md § Module Boundaries at the first DEV.md amendment (2026-09-22) and not encoded while this row is open
row 112 · locator: git show :DEV.md | grep -c 'The third tier is stated and not yet encoded' → 1
row 113 · baseline: src/lib/study-lenses/contracts/evaluators/{types.ts,tests/type-contracts.test.ts} at the index
row 113 · quoted: import type { Facts } from '../../languages/js/embodiments/js/types.js'; · import embody from '../../../languages/js/embodiments/js/index.js';
row 113 · discharged by: —
row 113 · locator: git grep -cE "from '[./]+languages/js/" HEAD -- src/lib/study-lenses/contracts/evaluators | cut -d: -f3 | tr '\n' ' ' → 1 1
row 113 · detail: the contracts tier — contracts/** imports only contracts/** — is stated in DEV.md § Module Boundaries at the first DEV.md amendment (2026-09-22) and not encoded while this row is open
row 113 · locator: git show :DEV.md | grep -c 'The third tier is stated and not yet encoded' → 1
row 113 · detail: the Track B evaluators session's asks for U4 (00-sicping-96, 2026-09-23): contracts/evaluators/types.ts's Facts import, and three DOCS.md sentences — "Worker-authored order is authoritative", "clone-safe engine projection", "Facts never cross the worker boundary" — wave-0 asks whose window closes at U4's AR-1
row 114 · baseline: src/lib/study-lenses/contracts/levels/types.ts at the index
row 114 · quoted: import type { ParseFacts } from '../../languages/js/lib/distilling/types.js';
row 114 · discharged by: —
row 114 · locator: git grep -cE "from '[./]+languages/js/lib/(distilling|screening)/" HEAD -- src/lib/study-lenses/contracts/levels/types.ts | cut -d: -f3 → 4
row 114 · detail: from the layout transport's first DEV.md amendment (2026-09-22) these edges are a dated exception in eslint.config.mjs's STUDY_LENSES_LIB_EXCEPTIONS (languages/js: distilling and screening, permitted to contracts); U5 drops contracts from both leaves' lists when it retires the imports, and tier 1 of the boundary rule then reports them
row 114 · locator: git show :eslint.config.mjs | grep -c "distilling: \['contracts', 'orchestrate'\]," → 1
row 114 · locator: git show :eslint.config.mjs | grep -c "screening: \['contracts'\]," → 1
```

**Commit 7 — the Scheme shelf → `languages/scm/`:
`lib/scheming/{reading,skimming,lib,README.md}` → `languages/scm/lib/`,
`lib/scheming/sandbox` → `languages/scm/sandbox/`, `lenses/lib/scheme` →
`languages/scm/lib/shapes/`, `lenses/lib/scheme-drawings` →
`languages/scm/lenses/lib/drawings/`.** The seventh ledger-touching commit:
commit 6's commit-fact rows 107–111 pinned to `3c3f15b2`; its index reads over
files this commit leaves alone re-pointed to `HEAD:` (rows 7, 9, 14's third, 15,
17's second, 31, 66, 67, 86, 94, 100, 105, 112–114); row 5, a verified row over
the reading module, re-authored over its new path with verified blanked; row 76
re-pointed to the index (`lib/README.md` changes again); block 6's two-sided
walk gains a second check and block 12 its negative test (`ar-2` by trigger);
block 10's pin → `3c3f15b2`. Track B's files move under the human's word ("the
agents building scheming/ can adjust to a path change", 2026-09-21); the move
map goes to the peer sessions as a message once the commit lands (row 122).

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | disposition                                                                                                                                                                                                                                                                                                                                       | closer       | verified           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------ |
| 115 | the Scheme shelf — `lib/scheming/reading` (13 files), `skimming` (7), `lib` (7: `lexing` and its README), `README.md`, `sandbox` (3) — 31 tracked files                                                                                                                                                                                                                                                                                                                                                                                                                                  | `moved → src/lib/study-lenses/languages/scm/{lib/{reading,skimming,lib,README.md},sandbox} (the layout ruling: "the agents building scheming/ can adjust to a path change", 2026-09-21; the inner lib/ — "keep languages' top-level tidy. let's go with an inner lib/" — and the doubled languages/scm/lib/lib/lexing/, accepted by that ruling)` | ledger       | AR-5 #7 @ 1be67ce5 |
| 116 | `lenses/lib/scheme` — the shared Scheme shapes, 38 files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `moved → src/lib/study-lenses/languages/scm/lib/shapes/ (the human's choice of name, 2026-09-21)`                                                                                                                                                                                                                                                 | ledger       | AR-5 #7 @ 1be67ce5 |
| 117 | `lenses/lib/scheme-drawings` — the shared Scheme drawings and their shell, 22 files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `moved → src/lib/study-lenses/languages/scm/lenses/lib/drawings/ (the human's choice of name, 2026-09-21)`                                                                                                                                                                                                                                        | ledger       | AR-5 #7 @ 1be67ce5 |
| 118 | every reference to a moved file, inside and outside it — 145 rewrites in 48 files: 79 quoted relative paths, 62 markdown links and reference-style definitions, 4 absolute `src/lib/…` strings (`.gitignore:46,47`, `sandbox/README.md:9`, `sandbox/dev-server.mjs:10`); `sandbox/dev-server.mjs:27`'s emitted import string reads `../lib/lib/lexing/scan.js` (the doubled name); the drawings' links to the frozen bench under `.planning-handoffs/scheme-lens-migration/bench/` gain segments; `lenses/lib/README.md:53,57` and `lib/README.md:80` (inventory links, rows 121 and 76) | `re-pointed (path only — the resolver's dry run reviewed line by line before writing)`                                                                                                                                                                                                                                                            | ledger       | AR-5 #7 @ 1be67ce5 |
| 119 | 24 of the rewritten files crossed 80 columns and were reformatted by prettier before staging                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `re-pointed (path only — all 24 were prettier-clean at 3c3f15b2; the token-multiset proof prints 0; markdownlint reports six errors in the peer's shapes/{DOCS,LOSS-LEDGER,README}.md, the same six at the same lines at 3c3f15b2 — foreign, not this commit's)`                                                                                  | ledger       | AR-5 #7 @ 1be67ce5 |
| 120 | the shelf's own documents and two source comments name it by its old paths — `lib/scheming/…` and `lenses/lib/scheme/…`: two titles (`# lib/scheming`, `# lib/scheming/lib`), two tree drawings, the tier sentence "It sits under the shared lib/ tier", the ruling quotation "lenses/lib/scheme/ may import lexing/scan.js (human ruling 2026-09-18)", JSDoc in `shapes/{types,classify-leaves}.ts`, `sandbox/index.html`'s "scheming/reading/" — 17 mentions in 8 files, and the one in the html                                                                                       | `kept verbatim (prose, not paths — Track B's documents, committed and on hold by the human's word; the peer sessions rewrite them when they resume, the move map in hand)`                                                                                                                                                                        | peer-session |                    |
| 121 | `lenses/lib/README.md` — Track B's inventory of the text-lens shelf's lib: it still lists `scheme/` and `scheme-drawings/` as members (links re-pointed) and is the home of the scheme-drawings JSX-exemption ruling (its lines 53–58)                                                                                                                                                                                                                                                                                                                                                   | `kept verbatim (prose; the peer's file — the ruling stays where it was homed until Track B moves it)`                                                                                                                                                                                                                                             | peer-session |                    |
| 122 | Track B's dated handoffs under `.planning-handoffs/scheme-lens-migration/` — 18 files naming `lib/scheming/…` or `lenses/lib/scheme…` — and the peer sessions' own memory                                                                                                                                                                                                                                                                                                                                                                                                                | `noted (dated records keep the path they describe — this ledger's rule and row 9's class; the move map — the seven lines of the resolver's map — is messaged to the four peer sessions after this commit lands, never written into their RESUME.md)`                                                                                              | peer-session |                    |

```text
row 115 · baseline: src/lib/study-lenses/lib/scheming/** at 3c3f15b2
row 115 · quoted: n/a — directory and file moves
row 115 · discharged by: the move (a tree state)
row 115 · locator: git ls-tree -r --name-only 71b4853b -- src/lib/study-lenses/languages/scm/lib/reading src/lib/study-lenses/languages/scm/lib/skimming src/lib/study-lenses/languages/scm/lib/lib src/lib/study-lenses/languages/scm/lib/README.md src/lib/study-lenses/languages/scm/sandbox | wc -l → 31
row 115 · locator: git diff -M --name-status 3c3f15b2 71b4853b | grep -c '^R' → 91
row 115 · locator: git diff -M --name-status 3c3f15b2 71b4853b | grep -c '^R100' → 46
row 115 · locator: git ls-tree -r --name-only 71b4853b -- src/lib/study-lenses/lib | cut -d/ -f5 | sort -u | tr '\n' ' ' → README.md environment-refusal execution-handle local-llm
row 116 · baseline: src/lib/study-lenses/lenses/lib/scheme/** at 3c3f15b2
row 116 · quoted: n/a — a whole-directory move
row 116 · discharged by: the move (a tree state)
row 116 · locator: git ls-tree -r --name-only 71b4853b -- src/lib/study-lenses/languages/scm/lib/shapes | wc -l → 38
row 117 · baseline: src/lib/study-lenses/lenses/lib/scheme-drawings/** at 3c3f15b2
row 117 · quoted: n/a — a whole-directory move
row 117 · discharged by: the move (a tree state)
row 117 · locator: git ls-tree -r --name-only 71b4853b -- src/lib/study-lenses/languages/scm/lenses/lib/drawings | wc -l → 22
row 117 · locator: git ls-tree -r --name-only 71b4853b -- src/lib/study-lenses/lenses/lib | cut -d/ -f6 | sort -u | tr '\n' ' ' → README.md js-keywords.ts seeded-random.test.ts seeded-random.ts snippet-free-autocomplete.test.ts snippet-free-autocomplete.ts
row 118 · baseline: the tree at 3c3f15b2
row 118 · quoted: from '../../../lib/scheming/skimming/types.js' · ](../../../lib/scheming/README.md) · src/lib/study-lenses/lib/scheming/sandbox/reader.bundle.js
row 118 · discharged by: the move (a tree state)
row 118 · locator: git grep -nE "from '[./]+(lib/scheming|lenses/lib/scheme)" 71b4853b -- src ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | wc -l → 0
row 118 · locator: git grep -c 'study-lenses/\(lib/scheming\|lenses/lib/scheme\)' 71b4853b -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*LOSS-LEDGER.md' | wc -l → 0
row 118 · locator: git grep -nE '\]\([^)]*(lib/scheming|lenses/lib/scheme)' 71b4853b -- src ':!src/lib/embody' ':!src/lib/study-lenses--deprecated-architecture' | wc -l → 0
row 118 · locator: git grep -c 'languages/scm/sandbox/' 71b4853b -- .gitignore | cut -d: -f3 → 2
row 118 · locator: git grep -c "'../lib/lib/lexing/scan.js'" 71b4853b -- src/lib/study-lenses/languages/scm/sandbox/dev-server.mjs | cut -d: -f3 → 1
row 118 · detail: two labels hand-corrected before staging (ar-4's one finding over this commit): lenses/lib/README.md's inventory links to the shapes and the drawings carried labels that named the old basenames (scheme/README.md, scheme-drawings/README.md) against re-pointed hrefs — path labels not byte-equal to their hrefs, the class of row 84 — so each label now mirrors its href, row 72's remedy; the sweep before staging now matches a label on the moved directories' names, not only on the whole old path
row 118 · locator: git grep -c '\[`\.\./\.\./languages/scm/[a-z/]*README\.md`\](\.\./\.\./languages/scm/' 71b4853b -- src/lib/study-lenses/lenses/lib/README.md | cut -d: -f3 → 2
row 119 · baseline: the 24 files at 3c3f15b2, each prettier-clean there
row 119 · quoted: n/a — whitespace and trailing commas
row 119 · discharged by: the move (a tree state)
row 119 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 3c3f15b2 71b4853b -- src .gitignore | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 119 · detail: no eslint --fix this time — the moved code's specifiers kept their alphabetical order; markdownlint over the 39 changed .md files prints six errors, all in the peer's shapes/{DOCS,LOSS-LEDGER,README}.md (MD036 ×4, MD029 ×2), and the same six print for the same files at 3c3f15b2 under the repository's config [measured: git show 3c3f15b2:<old path> into a scratch tree with .markdownlint-cli2.jsonc beside it]
row 120 · baseline: the shelf's documents at 3c3f15b2
row 120 · quoted: It sits under the shared [`lib/`](../README.md) tier · # lib/scheming · **`lenses/lib/scheme/` may import `lexing/scan.js`** (human ruling 2026-09-18)
row 120 · discharged by: —
row 120 · locator: git grep --cached -c 'lib/scheming\|lenses/lib/scheme' -- src/lib/study-lenses/languages/scm ':!src/lib/study-lenses/languages/scm/README.md' ':!src/lib/study-lenses/languages/scm/lenses/README.md' ':!src/lib/study-lenses/languages/scm/lenses/lib/README.md' | awk -F: '{s+=$2} END{print s}' → 15
row 120 · detail: languages/scm/README.md and languages/scm/lenses/{,lib/}README.md, Track A's container documents (authored follow-up, 2026-09-22), name the old paths in their own account of the move (three times, none, once) and are excluded from this count, which is the peers' documents' alone
row 120 · detail: re-recorded from 17 to 15 at the twin's move (2026-09-23): the shapes session's 997b2d47 rewrote the drawings README, whose two old-path mentions are gone (git grep -c 'lib/scheming\|lenses/lib/scheme' f60023f8 -- src/lib/study-lenses/languages/scm/lenses/lib/drawings/README.md prints 2 there); the row stays open, the peers' other documents unchanged
row 120 · locator: git grep --cached -c 'scheming/reading' -- src/lib/study-lenses/languages/scm/sandbox/index.html | cut -d: -f2 → 1
row 121 · baseline: src/lib/study-lenses/lenses/lib/README.md at 3c3f15b2
row 121 · quoted: - [`scheme/`](./scheme/README.md)
row 121 · discharged by: —
row 121 · locator: git grep --cached -cE '^- `scheme(-drawings)?/` —' -- src/lib/study-lenses/lenses/lib/README.md | cut -d: -f2 → 2
row 121 · detail: at U0's commit (2026-09-23) the drawings' owners hold a whole-module move of languages/scm/lenses/lib/drawings/ to languages/scm/lenses/components/drawings/ staged in the shared index (22 renames, not landed, not U0's) and landed 997b2d47 (their READMEs say where they sit and why the exemption is moot); their stated plan splits the React from a plain-TypeScript core before their own 0.3; the JSX exemption is moot under the shelf ruling (row 156); the package README and languages/scm/ READMEs describe the tree at U0's commit, and whoever lands the move re-points them
row 122 · baseline: .planning-handoffs/scheme-lens-migration/** at 3c3f15b2
row 122 · quoted: n/a — dated records
row 122 · discharged by: —
row 122 · locator: git grep -l 'lib/scheming\|lenses/lib/scheme' HEAD -- .planning-handoffs/scheme-lens-migration | wc -l → 18
row 122 · detail: answered 2026-09-23 by the day's three Track B sessions — the move map arrived after 71b4853b and was acted on, reading/ resumed at languages/scm/lib/reading (00-sicping-f4); yes (00-sicping-0e); yes, the evaluators brief's § 20 rewritten as the authoritative map, fifteen absolute paths re-pointed, some 160 short-form region names left under the dated-record convention (00-sicping-96); the row stays open until the peers' own documents land their rewrites
```

**Commit 8 — `translations/` → `languages/js/translations/`, `telemetry/` →
`orchestrate/telemetry/`.** The eighth ledger-touching commit: commit 7's
commit-fact rows 115–119 pinned to `71b4853b`; row 5's living read and row 76's
re-pointed to `HEAD:` (their files untouched here; rows 14 and 17's first keep
the index, their sweep names `src/lib/study-lenses`); block 10's pin →
`71b4853b`; no check block of § Verification changes, so `ar-2` does not fire.
Nothing is re-pointed: the two modules are three-line README stubs with no
referrer in the tree but eslint's subsystem list, which the first DEV.md
amendment rewrites.

| #   | item                                                                                                                                               | disposition                                                                                                                                              | closer | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 123 | `translations/README.md` — the Legesher-style keyword-translation module's placeholder ("strategy, architecture and implementation TBD"), one file | `moved → src/lib/study-lenses/languages/js/translations/README.md (R100; the human: translations live under languages/<lang>/translations/, 2026-09-21)` | ledger | AR-5 #7 @ 1be67ce5 |
| 124 | `telemetry/README.md` — the use-pattern gathering module's placeholder, one file                                                                   | `moved → src/lib/study-lenses/orchestrate/telemetry/README.md (R100; "telemetry: ok" under orchestrate/, 2026-09-21)`                                    | ledger | AR-5 #7 @ 1be67ce5 |

```text
row 123 · baseline: src/lib/study-lenses/translations/README.md at 71b4853b
row 123 · quoted: n/a — a byte-identical move
row 123 · discharged by: the move (a tree state)
row 123 · locator: git diff -M --name-status 71b4853b 6c21dc3a -- src/lib/study-lenses/translations/README.md src/lib/study-lenses/languages/js/translations/README.md | cut -f1 → R100
row 123 · locator: git ls-tree -r --name-only 6c21dc3a -- src/lib/study-lenses/translations | wc -l → 0
row 123 · locator: git grep -nE 'study-lenses/(translations|telemetry)/|(\.\./)+(translations|telemetry)/' 6c21dc3a -- . ':!.planning-handoffs' ':!src/lib/study-lenses--deprecated-architecture' ':!src/lib/embody' | wc -l → 0
row 124 · baseline: src/lib/study-lenses/telemetry/README.md at 71b4853b
row 124 · quoted: n/a — a byte-identical move
row 124 · discharged by: the move (a tree state)
row 124 · locator: git diff -M --name-status 71b4853b 6c21dc3a -- src/lib/study-lenses/telemetry/README.md src/lib/study-lenses/orchestrate/telemetry/README.md | cut -f1 → R100
row 124 · locator: git ls-tree -r --name-only 6c21dc3a -- src/lib/study-lenses/telemetry | wc -l → 0
row 124 · locator: git grep -n "'orchestrate'" 6c21dc3a -- eslint.config.mjs | cut -d: -f3 → 20
row 124 · detail: telemetry was never a subsystem of eslint's list; under orchestrate/ it falls inside the orchestrate zone the list already names (its line 20), so the first DEV.md amendment has nothing to add for it
```

**Commit 9 — `src/lib/embody` → `src/lib/embody--deprecated`.** The ninth and
last path-only commit: commit 8's commit-fact rows 123–124 pinned to `6c21dc3a`;
row 20 discharged on the human's "both yes" and its locator re-authored; the
sentence in § What this ledger is that names the legacy tree gains the new name;
block 10's pin → `6c21dc3a`; no check block of § Verification changes, so `ar-2`
does not fire.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | disposition                                                                                                                                                                                                                                                                                                                                            | closer | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------------------ |
| 125 | the legacy tree `src/lib/embody/` — 356 tracked files, the pre-rewrite monolith the greenfield package was carved from                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `moved → src/lib/embody--deprecated/ (the human, 2026-09-21: "same for src/lib/embody/, which can be renamed to embody--deprecated/"; every file R100 — its references are relative and move with it — so tsc's nine foreign errors and the unit baseline's one failing file under it keep their counts at the new path)`                              | ledger | AR-5 #7 @ 1be67ce5 |
| 126 | every reference to the legacy tree outside the two deprecated trees — 49 rewrites in 25 files: the excludes that keep six legacy subtrees out of tsc and lint (`tsconfig.json:31–37`, `eslint.config.mjs:53,59–66` — re-pointed in the same commit, so the nine stay nine), the six `src/pages` imports, row 20's eight links, the aran-weaving skill's two quarry paths, `DEV-READABILITY-PATTERNS.md:141`, the package's docs and comments that cite the legacy tree (`contracts/evaluators/README.md`, `languages/js/evaluators/{run,intercept}/README.md`, `step-instrumentation` ×6, `lib/execution-handle/README.md` ×2, `quizzing/DOCS.md`, `socratizing/get-child-nodes.ts`), the quarry's `intercept/types.ts:43` | `re-pointed (path only — the resolver's dry run reviewed line by line before writing; governance and configuration in scope, human ruling 2026-09-21)`                                                                                                                                                                                                 | ledger | AR-5 #7 @ 1be67ce5 |
| 127 | the other deprecated tree, `src/lib/study-lenses--deprecated-architecture/` — 178 relative references into the legacy tree in 123 files (109 `.ts`, 13 `.tsx`, one `.md`); the plan's resolver skipped that tree by rule, and the rename broke every one, which tsc sees because ten `src/pages` files import the tree                                                                                                                                                                                                                                                                                                                                                                                                     | `re-pointed (path only, by a lexical resolver written for this commit: each ../embody/… reference is resolved against its file's directory and rewritten only when it lands under src/lib/embody/ — the tree's 203 references into its own embody/ are left alone; the rule that skips the tree stands for prose, and yields to the gate for imports)` | ledger | AR-5 #7 @ 1be67ce5 |
| 128 | 9 files outside the deprecated tree and 4 inside it crossed 80 columns and were reformatted by prettier before staging; `languages/js/lib/loop-guard/README.md`'s `[oracle]:` and `[interceptorder]:` definitions, wrapped by prettier past markdownlint's MD010, are joined under a `<!-- prettier-ignore -->` line each — the commit's two non-path additions                                                                                                                                                                                                                                                                                                                                                            | `re-pointed (path only — all 13 were prettier-clean at 6c21dc3a; the token-multiset proof prints 3, the three tokens of the two prettier-ignore lines)`                                                                                                                                                                                                | ledger | AR-5 #7 @ 1be67ce5 |
| 129 | `src/pages/blanks-preview.tsx` — two `arrow-body-style` eslint errors at lines 131 and 140, identical at `6c21dc3a` (the file's only change here is its import line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `noted (foreign: a page's own lint debt, outside the campaign; reported, not edited)`                                                                                                                                                                                                                                                                  | human  |                    |

```text
row 125 · baseline: src/lib/embody/** at 6c21dc3a
row 125 · quoted: n/a — a whole-directory rename
row 125 · discharged by: the move (a tree state)
row 125 · locator: git ls-tree -r --name-only 01188bc4 -- src/lib/embody--deprecated | wc -l → 356
row 125 · locator: git ls-tree -r --name-only 01188bc4 -- src/lib/embody | wc -l → 0
row 125 · locator: git diff -M --name-status 6c21dc3a 01188bc4 -- src/lib/embody src/lib/embody--deprecated | grep -c '^R100' → 356
row 125 · detail: the gate restated at the new path — npx tsc --noEmit prints exactly nine errors, all under src/lib/embody--deprecated/language-levels/just-enough-javascript/aithor/**, and the unit project's eight foreign failing files include src/lib/embody--deprecated/lib/evaluating/shared/guard-loops/sandbox.test.ts
row 126 · baseline: the tree at 6c21dc3a
row 126 · quoted: "src/lib/embody/lib/evaluating/trace/semantics/**" · import embody from '@site/src/lib/embody/index.js'; · [oracle]: ../../../../../embody/lib/evaluating/shared/guard-loops/guard-loops.ts
row 126 · discharged by: the move (a tree state)
row 126 · locator: git grep -n 'src/lib/embody/' 01188bc4 -- . ':!.planning-handoffs' ':!*LOSS-LEDGER.md' ':!START-HERE-paren-truth-followups.md' ':!spiralearn' ':!*.claude-delete-if-stale.md' | wc -l → 0
row 126 · locator: git grep -c 'src/lib/embody--deprecated/' 01188bc4 -- tsconfig.json eslint.config.mjs | cut -d: -f3 | tr '\n' ' ' → 8 7
row 126 · locator: git grep -c '@site/src/lib/embody--deprecated/' 01188bc4 -- src/pages | cut -d: -f3 | tr '\n' ' ' → 1 1 1 1 2 1
row 126 · locator: git grep -c 'src/lib/embody--deprecated/' 01188bc4 -- .claude/skills/aran-weaving/SKILL.md .claude/skills/aran-weaving/references/quarry-map.md DEV-READABILITY-PATTERNS.md | cut -d: -f3 | tr '\n' ' ' → 1 1 1
row 126 · detail: the mentions that stay are dated records — the quarry's PHASE-1-HANDOFF (three lines), the quizzing LOSS-LEDGER's fixture line, START-HERE-* and the curriculum's prose — by this ledger's rule and row 9
row 127 · baseline: src/lib/study-lenses--deprecated-architecture/** at 6c21dc3a
row 127 · quoted: import embody from '../../../../embody/index.js';
row 127 · discharged by: the move (a tree state)
row 127 · locator: git grep -nE "(\.\./)+embody--deprecated/" 01188bc4 -- src/lib/study-lenses--deprecated-architecture | wc -l → 178
row 127 · locator: git grep -nE "(\.\./)+embody(/|['\"])" 01188bc4 -- src/lib/study-lenses--deprecated-architecture | wc -l → 203
row 127 · locator: git grep -l 'study-lenses--deprecated-architecture' 01188bc4 -- src/pages | wc -l → 10
row 127 · detail: the 203 are the tree's references to its own embody/ subtree (sixteen files), which the lexical resolver leaves alone because they resolve under the tree, not under src/lib/embody/; without the 178 re-points tsc reported errors in that tree — the gate's nine plus dozens — because the ten src/pages files pull it into the program
row 128 · baseline: the 13 files at 6c21dc3a, each prettier-clean there
row 128 · quoted: n/a — whitespace, trailing commas and two prettier-ignore lines
row 128 · discharged by: the move (a tree state)
row 128 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 6c21dc3a 01188bc4 -- src tsconfig.json eslint.config.mjs DEV-READABILITY-PATTERNS.md .claude | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 3
row 128 · locator: git grep -c 'prettier-ignore' 01188bc4 -- src/lib/study-lenses/languages/js/lib/loop-guard/README.md | cut -d: -f3 → 4
row 129 · baseline: src/pages/blanks-preview.tsx at 6c21dc3a
row 129 · quoted: n/a — the errors are the file's own
row 129 · discharged by: —
row 129 · locator: git diff --cached -M -U0 6c21dc3a -- src/pages/blanks-preview.tsx | grep -cE '^[-+][^-+]' → 2
```

**The authored follow-up — the first documents of the new layout.** Docs-only:
eleven container READMEs written (five, then six more on ar-1's finding), two
inventory READMEs rewritten, and the prose the transport left describing the old
layout reworded — rows 76, 86, 94, 100 and 105 discharged; commit 9's
commit-fact rows 125–128 pinned to `01188bc4`; row 120's count narrowed to the
peers' documents; block 10's pin → `01188bc4`; no check block of § Verification
changes, so `ar-2` does not fire; `ar-1` runs over the READMEs (the container's
twin value is `none`, so the README is the complete input).

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | closer | verified           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------------------ |
| 130 | the eleven container READMEs — `contracts/README.md`, `lenses/README.md`, `languages/README.md`, `languages/js/README.md`, `languages/scm/README.md`, and, on ar-1's finding that six container directories still had none (`languages/js/lib/README.md` promised by row 76), `languages/js/{lib,lenses,evaluators,levels}/README.md` and `languages/scm/lenses/{,lib/}README.md` — each the record of the rulings that shaped its directory, cited by wording and date, with the directory's members and a cold-start orientation                                                                                                                                      | `noted (authored at the follow-up: U0's 0.1 written early, "detailed enough to carry context for a cold-start agent, not just stubby-stubs" — human ruling 2026-09-21; U0 amends them and does not replace them — the human on ar-1's PAUSE, 2026-09-22: "patch in place, these changes will survive U0"; the text/machine line carried verbatim in lenses/ and languages/ until U3 homes it in the lens contract)`                                                                                                                                                            | U0     | AR-5 #8 @ f8752bbf |
| 131 | the package README's § The shape of the package (a paragraph on the language axis under its regions table, the table's regions restated as roles, its examples flagged as the pre-transport layout's, the README/DOCS sentence qualified for containers), its glossary (the _embodiment module_ entry's home spelled `languages/<id>/embodiments/<module id>/`; the _lens_ entry widened to the program — embodiment or text; five new entries, _text lens_, _machine lens_, _canon_, _projection_, _container directory_; the _notional machine_ entry restated on the canon rule, its pre-transport path gone), and its § Navigation (the five top-level directories) | `superseded in place (the six-regions story and its diagram stand as roles; the layout sentence beneath them and the glossary's new entries are the transport's, each citing the ruling of 2026-09-21; the _language level_ entry still says "a curated slice of JavaScript" — row 133's, U0's to reword; U0 rewrites the section)`                                                                                                                                                                                                                                            | U0     |                    |
| 132 | the quarry `evaluators-deprecated/` is still cited by twelve live documents and comments (twenty lines) under `contracts/`, `languages/`, `lib/` and `orchestrate/` — the danger evaluator's README, the deprecated port's anatomy, provenance comments in three intercept tests                                                                                                                                                                                                                                                                                                                                                                                        | `noted (the human's deletion has not landed; while the quarry stands the citations resolve, and the follow-up leaves them as paths; when the deletion lands they become git show 3beb7732:src/lib/study-lenses/evaluators-deprecated/<file> references in the same ledger touch — rows 8, 17 and 87)`                                                                                                                                                                                                                                                                          | human  |                    |
| 133 | JavaScript-specific language inside `contracts/` — the embody contract's worked example "the JavaScript module" (README ×7, DOCS ×3, `types.ts` ×2, its test ×3), the level contract's "a curated slice of JavaScript" and its acorn types (README ×2, DOCS ×1, `types.ts` ×2), the evaluator contract's Acorn conventions and "all of JavaScript" (README ×3, `types.ts` ×2), the lens contract's import of the JS module's `Facts`                                                                                                                                                                                                                                    | `split → rows 182 183 184 185 (the embodiment contract's worked example is U2's with the other residue of its unit, human default 2026-09-22 "go! plan accepted"; the lens, evaluator and level contracts are U3's, U4's and U5's; the package glossary's language level entry is row 51's, parked for U5)`                                                                                                                                                                                                                                                                    | U0     | AR-5 #8 @ f8752bbf |
| 134 | `lib/README.md`'s rewrite against its text at `01188bc4`: "(a scope graph, an AST)", "to derive its tokens-stage input-element sequence", "This is a widening of the original 'no package region even for types' rule, scoped to structural fact-types a leaf genuinely projects", the `scheming/` admission paragraph with its 2026-09-17 sub-tier amendment, the `questioning/` admission paragraph, nine leaf descriptions — and one re-spelling, "embody's structural fact-types" → "a contract's"                                                                                                                                                                  | `split → rows (the three dropped clauses restored in place, and carried in the rule's JavaScript copy in languages/js/lib/README.md; the two admission arguments moved with their shelves — languages/scm/lib/README.md and languages/js/lib/questioning/README.md — and lib/README.md points at both; the nine descriptions moved to languages/js/lib/README.md and languages/scm/README.md; the re-spelling kept, stated in the sentence as a re-spelling of the 2026-08-18 ruling's permission — the fact-types are published by the embodiment contract — ar-1's finding)` | ledger | AR-5 #8 @ f8752bbf |
| 135 | `languages/js/evaluators/lib/guarded-worker-base/types.ts:15` imports `HaltPhase` and `SerializeHalt` from the engine, against the shelf README's carried rule that a published `types.ts` re-declares the engine shapes structurally; `step-instrumentation`'s sandbox driver and worker setup import engine types at their seam                                                                                                                                                                                                                                                                                                                                       | `noted (measured at the follow-up on ar-1's finding; the README now states the exception beside the rule; whether guarded-worker-base's types.ts is a published surface the rule binds or an engine-seam module it exempts is U4's to settle when it locks the kind's types.ts)`                                                                                                                                                                                                                                                                                               | U4     |                    |

```text
row 130 · baseline: none — new files at the authored follow-up
row 130 · quoted: n/a
row 130 · discharged by: U0's Phase 0 (a tree state)
row 130 · locator: git ls-files src/lib/study-lenses/contracts/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/languages/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/languages/scm/README.md src/lib/study-lenses/languages/js/lib/README.md src/lib/study-lenses/languages/js/lenses/README.md src/lib/study-lenses/languages/js/evaluators/README.md src/lib/study-lenses/languages/js/levels/README.md src/lib/study-lenses/languages/scm/lenses/README.md src/lib/study-lenses/languages/scm/lenses/lib/README.md | wc -l → 11
row 130 · locator: git grep --cached -l 'ruling' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/languages/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/languages/scm/README.md src/lib/study-lenses/languages/js/lib/README.md src/lib/study-lenses/languages/js/lenses/README.md src/lib/study-lenses/languages/js/evaluators/README.md src/lib/study-lenses/languages/js/levels/README.md src/lib/study-lenses/languages/scm/lenses/README.md src/lib/study-lenses/languages/scm/lenses/lib/README.md | wc -l → 11
row 130 · detail: ar-1 over the first five (PAUSE 85%) found six false or invented statements — the Scheme embodiment module attributed to Track B's Phase 0 where TRACK-B-LAUNCH.md B6 says "Do not build it early" (Track A wave 3's hollow slice, filled at wave 8), a level shape "one rung per SICP subsection" that no document states (six nested levels, six evaluators), a DEV.md inheritance clause cited in the present tense before its amendment lands, nine drawings where there are eight, the 2026-09-22 ruling's home left empty, a 2026-09-21 ruling dated 2026-09-19 — every one corrected before staging, plus its should-fixes: the edge counts stated with the scope that makes each true, the hoisting rule made one test (need) with the consumption trigger its symptom, the text-lens shelf's residue named (writeme's type import, the tests, js-keywords) and the per-language-data question left open for U3, the scm canon's absence and the shelf's test command stated, navigation sections on every container
row 130 · locator: git grep --cached -c 'The operational test' -- src/lib/study-lenses/lenses/README.md | cut -d: -f2 → 1
row 130 · locator: git ls-files src/lib/study-lenses/languages/js/embodiments/README.md | wc -l → 1
row 130 · detail: amended in place at U0's commit (2026-09-23) under DEV.md § Pivot, not summary — rows 164–172 — and joined by the twelfth, languages/js/embodiments/README.md (row 181); every ruling cited by wording and date kept
row 131 · baseline: src/lib/study-lenses/README.md at 01188bc4
row 131 · quoted: Six regions, mirroring the story above. Each region documents itself in its own README and DOCS. · the passive object under one language directory of the embody region
row 131 · discharged by: U0's Phase 0 (a tree state)
row 131 · locator: git grep --cached -c 'roles, not directories' -- src/lib/study-lenses/README.md | cut -d: -f2 → 1
row 131 · locator: git grep --cached -c 'languages/<id>/embodiments/<module id>/' -- src/lib/study-lenses/README.md | cut -d: -f2 → 1
row 131 · locator: git grep --cached -c '\](./\(contracts\|lenses\|languages\|orchestrate\|lib\)/README.md)' -- src/lib/study-lenses/README.md | cut -d: -f2 → 8
row 131 · locator: git grep --cached -cE '^- \*\*(text lens|machine lens|canon|projection|container directory)\*\*' -- src/lib/study-lenses/README.md | cut -d: -f2 → 5
row 131 · locator: git show :src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'container directory carries a' | wc -l → 1
row 131 · detail: rewritten at U0's commit (2026-09-23): the status paragraph that said U0 rewrites the section replaced by the layout — a tree of the five live top-level code directories, the user twin and the deprecated tree, one bullet per directory, a where-does-a-thing-live paragraph and the container/module sentence; the roles table and its Mermaid kept node for node; the container directory entry lists the kind directories under a language, embodiments/ among them, as DEV.md names them (row 164)
row 131 · detail: the glossary entry container directory lists contracts/, lenses/, languages/, languages/<id>/ and the lib/ shelves; DEV.md § Directory Documentation Convention (the transport's second amendment, 2026-09-22) names the kind directories under a language as well — U0 reconciles the entry (ar-4's finding at the amendment)
row 131 · detail: re-authored flattened at AR-5 #8's fix (2026-09-23): a linked citation re-wrapped the line, and a line grep cannot see a wrapped phrase; verified cleared (edited here)
row 132 · baseline: the tree at 01188bc4
row 132 · quoted: [`../../evaluators-deprecated/README.md`](../../evaluators-deprecated/README.md)
row 132 · discharged by: —
row 132 · locator: git grep --cached -l 'evaluators-deprecated' -- src/lib/study-lenses/contracts src/lib/study-lenses/languages src/lib/study-lenses/lib src/lib/study-lenses/lenses src/lib/study-lenses/orchestrate | wc -l → 18
row 132 · locator: git ls-files src/lib/study-lenses/evaluators-deprecated | wc -l → 71
row 132 · detail: at U0's commit (2026-09-23) the count rises because U0 spells the quarry by its path in five READMEs where they said "the quarry" (ar-1 round 2, F8) and the package README's tree names the directory; none is a link, all resolve while the tree stands
row 133 · baseline: src/lib/study-lenses/contracts/** at 01188bc4
row 133 · quoted: a curated slice of JavaScript packaged as data and pure functions · The JavaScript module's goals are `module` and `script`.
row 133 · discharged by: U0's Phase 0 (a tree state)
row 133 · locator: git grep --cached -ciE 'javascript|\bjs\b|acorn|eslint|babel|ecmascript|estree|\bnode\b|typescript' -- src/lib/study-lenses/contracts ':!src/lib/study-lenses/contracts/README.md' | cut -d: -f2 | tr '\n' ' ' → 3 7 3 2 3 2 1 2 2
row 133 · detail: contracts/README.md, the container document that records the ruling, names JavaScript twice to state it and is excluded from the count
row 133 · locator: git grep --cached -l "from '[./]*languages/js" -- src/lib/study-lenses/contracts | wc -l → 4
row 134 · baseline: src/lib/study-lenses/lib/README.md at 01188bc4
row 134 · quoted: scope graph, an AST) **type-only** when that structure is the leaf's own · This is a widening of the original "no
row 134 · discharged by: the authored follow-up (a tree state)
row 134 · locator: git show 01188bc4:src/lib/study-lenses/lib/README.md | grep -c 'scope graph, an AST\|tokens-stage input-element\|widening of the original' → 3
row 134 · locator: git grep --cached -c 'a scope graph, an' -- src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/lib/README.md | cut -d: -f2 | tr '\n' ' ' → 1 1
row 134 · locator: git grep --cached -c 'widening of the original' -- src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/lib/README.md | cut -d: -f2 | tr '\n' ' ' → 1 1
row 134 · locator: git grep --cached -c 'input-element sequence' -- src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/lib/README.md | cut -d: -f2 | tr '\n' ' ' → 1 1
row 134 · locator: git grep --cached -c 'every child implements' -- src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/lib/questioning/README.md | cut -d: -f2 | tr '\n' ' ' → 2 1
row 134 · locator: git grep --cached -c 'imported down into' -- src/lib/study-lenses/lib/README.md | wc -l → 0
row 134 · locator: git grep --cached -c 'down_ into' -- src/lib/study-lenses/languages/scm/lib/README.md | cut -d: -f2 → 1
row 134 · locator: git grep --cached -c 're-spelling of the same permission' -- src/lib/study-lenses/lib/README.md | wc -l → 0
row 134 · locator: git grep --cached -c 'imported by the family' -- src/lib/study-lenses/lib/README.md | cut -d: -f2 → 1
row 134 · locator: git grep --cached -c 'broader than the tree' -- src/lib/study-lenses/lib/README.md | cut -d: -f2 → 1
row 134 · detail: re-recorded at U0's commit (2026-09-23): "imported down into" became "imported by" (the package glossary's up-or-across spends down on the forbidden direction — ar-1 round 3, F9) and the re-spelling sentence now says the fact-types are the JavaScript module's Facts, which the contract carries opaquely, so "a contract's" is broader than the tree (ar-1 round 4, N4); the two new locators are the replacements' witnesses; verified cleared
row 135 · baseline: src/lib/study-lenses/languages/js/evaluators/lib at 01188bc4
row 135 · quoted: import type { HaltPhase, SerializeHalt } from '../../../lib/engine/types.js';
row 135 · discharged by: —
row 135 · locator: git grep --cached -l 'lib/engine/types.js' -- src/lib/study-lenses/languages/js/evaluators/lib | wc -l → 5
row 135 · locator: git grep --cached -c 'the measured exception' -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | cut -d: -f2 → 1
```

**The first DEV.md amendment — the boundary rule's two tiers.** Governance and
its encoding, in one commit (DEV.md § Atomic Commits: a rule amendment is its
own commit): `eslint.config.mjs`'s `STUDY_LENSES_SUBSYSTEMS` becomes
`STUDY_LENSES_REGIONS` over the layout's regions, tier 1 (no region reaches into
a sibling's `lib/`) carries dated exceptions for the two JavaScript leaves
`orchestrate/` and the level contract still consume, tier 2 (a language never
imports another) is two zones over `STUDY_LENSES_LANGUAGES`, and the contracts
tier is stated in DEV.md § Module Boundaries and not encoded — rows 55
discharged, 56, 66, 112–114 detailed, 136–137 opened; row 23 back to `HEAD:`;
block 10's pin → `ed5a3cbe`; no check block of § Verification changes, so `ar-2`
does not fire; `ar-4` runs over the config diff, the DEV.md diff, the lint set
and the negative tests.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | closer | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 136 | the boundary rule's two tiers — `STUDY_LENSES_REGIONS` (six: contracts, lenses, languages/js, languages/scm, orchestrate, lib), `STUDY_LENSES_LANGUAGES` (two) and `STUDY_LENSES_LIB_EXCEPTIONS` (languages/js: distilling permitted to contracts and orchestrate, screening to contracts — keyed by leaf and consumer on ar-4's finding that a leaf-only key exempted lenses/ and lib/ too), the zones anchored to the config file's directory by an explicit basePath, generating 25 zones (23 sibling-lib, 2 language-isolation, 2 carrying an exception, 5 over a lib/ contracts/ does not hold); DEV.md § Module Boundaries restated for them, the contracts tier stated and not encoded                                                      | `noted (measured at the amendment: eslint over src/lib/study-lenses' code files reports the same 181 messages before and after, none of them import/no-restricted-paths; nineteen stdin negative tests through a scratch harness that imports the zone object live — twelve expected violations fire, seven expected exceptions and public-surface imports do not; pinned to 2f952636 at the transport's second DEV.md amendment, 2026-09-22)`                                                                                                                                                                                                                                                                                                                                                                                                                                                              | ledger | AR-5 #8 @ f8752bbf |
| 137 | the boundary zones have no test in the repository: `eslint-rules/` tests its two local rules (newspaper-order, no-iterable-spread) and nothing exercises Zone 2c's generated zones — the amendment's fourteen negative tests ran through a session-scratch harness                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `split → rows 194 (the permanent zone test is code, and U0 writes none — it rides the code commit after U0's gate with the shelf test and the eslint components/ line, row 157; the human's default of 2026-09-22, "go! plan accepted")`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | U0     |                    |
| 138 | DEV.md § Directory Documentation Convention as it read at `2f952636`: "Every source directory under `src/` has both a `README.md` and a `DOCS.md`", the rules bullet "Every directory has a `README.md` AND a `DOCS.md`", the `machine` row's one-line answer, and the 2026-09-01 twin measurement (ten files; jej without a `types.ts`)                                                                                                                                                                                                                                                                                                                                                                                                           | `superseded in place (the layout transport's second DEV.md amendment, 2026-09-22: module directories carry README + DOCS, container directories a README alone — the ruling's wording, the glossary entry as the definition, the eleven READMEs as the reference shape; the machine row and a new paragraph carry the canon/lens/projection rule with the inheritance clause; the twin measurement re-measured — twelve files, eleven in the package beside README, DOCS and types.ts, the jej deviation gone; on ar-4's findings a README-only directory ahead of its code is named a module in Phase 0, not a container, the glossary entry is said to state the same rule rather than to be the definition, the inheritance inference is marked as the agent's reading, and § Phase 0's "End-state docs … per source directory" bullet is qualified; pinned to the landed SHA at the next ledger touch)` | ledger | AR-5 #8 @ f8752bbf |
| 139 | directories under `src/lib/study-lenses/` outside the convention as amended: eight leaf `lib/` directories inside modules with neither README nor DOCS (`languages/js/lib/questioning/quizzing/{context,generators,keying,resolving}`, `languages/js/lib/questioning/socratizing/analyzers`, `lenses/parsons/lib`, `lenses/writeme/lib`, `orchestrate/editor/lib` — 65 files, none of them documented at `3beb7732` either) two modules without a DOCS — `languages/js/evaluators/lib/guarded-worker-base` (README and `types.ts`) and `languages/scm/sandbox/` (README, `dev-server.mjs`, `index.html`) — and one container without a README, `languages/js/embodiments/` (no file of its own; the follow-up's eleven missed it — ar-4's finding) | `split → rows 181 186 187 188 189 (the embodiments container's README is U0's and lands here; the worker base's DOCS is U4's; the sandbox's is the peers'; the text lenses' and the editor's file-entry lib/ directories are their modules' machinery under their modules' DOCS by U0's ownership statement; the questioning family's five leaf directories wait on the human's naming ruling)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | U0     |                    |

```text
row 136 · baseline: eslint.config.mjs and DEV.md § Module Boundaries at 2f952636
row 136 · quoted: const STUDY_LENSES_REGIONS = [ · const STUDY_LENSES_LIB_EXCEPTIONS = { · ### The tracked rule: study-lenses region boundaries, in two tiers
row 136 · discharged by: 2f952636
row 136 · locator: git show 2f952636:eslint.config.mjs | grep -c "STUDY_LENSES_REGIONS.flatMap\|STUDY_LENSES_LANGUAGES.flatMap" → 2
row 136 · locator: git show 2f952636:eslint.config.mjs | grep -c "distilling: \['contracts', 'orchestrate'\],\|screening: \['contracts'\],\|basePath: STUDY_LENSES_BASE," → 3
row 136 · locator: git show 2f952636:DEV.md | grep -c 'The third tier is stated and not yet encoded\|in two tiers' → 2
row 136 · detail: the zone count 25 is read by node from the working tree, not by a locator — node -e "import('./eslint.config.mjs').then((c) => { const z = c.default.find((x) => x.rules && x.rules['import/no-restricted-paths']); console.log(z.rules['import/no-restricted-paths'][1].zones.length); })"; the lint sets are the session's c11-lintjs-before.json and c11-lintjs-after.json (181 keys each, identical); the negative tests' harness and log are c11-neg.config.mjs and c11-negative.txt (19 of 19), row 137; ar-4's CONSIDER (90%) found the first draft's leaf-only exception key exempting every target and its body miscounting the tests — both corrected before landing
row 137 · baseline: eslint-rules/ at ed5a3cbe
row 137 · quoted: newspaper-order.test.ts · no-iterable-spread.test.ts
row 137 · discharged by: U0's Phase 0 (a tree state)
row 137 · locator: git ls-files eslint-rules | grep -c 'test' → 4
row 137 · locator: git grep --cached -l 'no-restricted-paths' -- eslint-rules | wc -l → 1
row 137 · detail: re-recorded at the boundary code commit (2026-09-23, U2's session), which adds the permanent zone test (row 194) and the shelf test beside the two rule suites
row 138 · baseline: DEV.md § Directory Documentation Convention at 2f952636
row 138 · quoted: Every source directory under `src/` has both a `README.md` and a `DOCS.md`: · - Every directory has a `README.md` AND a `DOCS.md` · One deviates on the third artifact — the just-enough-javascript language level has no `types.ts`
row 138 · discharged by: 39848359
row 138 · locator: git show 2f952636:DEV.md | grep -c 'Every source directory under' → 1
row 138 · locator: git show 39848359:DEV.md | grep -c 'Every module directory under' → 1
row 138 · locator: git show 39848359:DEV.md | grep -c 'Notional machines under a language directory: canon, lens, projection' → 1
row 138 · locator: git show 39848359:DEV.md | grep -c 'measured 2026-09-22' → 2
row 138 · locator: git show 39848359:DEV.md | grep -c 'module in Phase 0\|the agent.s reading of the rule\|per module directory' → 3
row 138 · locator: git ls-files src/lib/study-lenses/languages | grep -c 'notional-machine.md' → 9
row 138 · locator: git ls-files | grep -c 'notional-machine\.md$' → 12
row 138 · detail: the twin measurement of 2026-09-01 (ten files, all beside README and DOCS, jej without a types.ts) is re-measured at the amendment: twelve files, eleven under the package, each beside README, DOCS and types.ts, each README linking the twin (per-directory test -f and grep -c); the eleven-READMEs reference and the canon/lens/projection paragraph cite the rulings by wording and date; the canons' absence is stated as measured, and whether a canon is owed before the modules that inherit it is left to U0
row 139 · baseline: src/lib/study-lenses at 2f952636
row 139 · quoted: languages/js/evaluators/lib/guarded-worker-base/README.md · languages/js/evaluators/lib/guarded-worker-base/types.ts
row 139 · discharged by: U0's Phase 0 (a tree state)
row 139 · locator: for d in languages/js/lib/questioning/quizzing/context languages/js/lib/questioning/quizzing/generators languages/js/lib/questioning/quizzing/keying languages/js/lib/questioning/quizzing/resolving languages/js/lib/questioning/socratizing/analyzers lenses/parsons/lib lenses/writeme/lib orchestrate/editor/lib; do git ls-tree --name-only HEAD src/lib/study-lenses/$d/ | grep -c 'README.md\|DOCS.md'; done | tr '\n' ' ' → 0 0 0 0 0 0 0 0
row 139 · locator: git ls-files src/lib/study-lenses/languages/js/lib/questioning/quizzing/context src/lib/study-lenses/languages/js/lib/questioning/quizzing/generators src/lib/study-lenses/languages/js/lib/questioning/quizzing/keying src/lib/study-lenses/languages/js/lib/questioning/quizzing/resolving src/lib/study-lenses/languages/js/lib/questioning/socratizing/analyzers src/lib/study-lenses/lenses/parsons/lib src/lib/study-lenses/lenses/writeme/lib src/lib/study-lenses/orchestrate/editor/lib | wc -l → 65
row 139 · locator: git ls-files src/lib/study-lenses/languages/js/evaluators/lib/guarded-worker-base | grep -c 'DOCS.md' → 0
row 139 · locator: git ls-tree --name-only HEAD src/lib/study-lenses/languages/scm/sandbox/ | xargs -n1 basename | tr '\n' ' ' → README.md dev-server.mjs index.html
row 139 · locator: git ls-files src/lib/study-lenses/languages/js/embodiments | grep -vc '/embodiments/js/' → 1
row 139 · detail: the Scheme drawings' shared shell (languages/scm/lenses/lib/drawings/, README and a ux twin, no DOCS) is Track B's module in Phase 0 and not this row's debt; the nine pieces beside it, translations/ and telemetry/ hold a README ahead of any code and are modules in Phase 0 under the rule as amended (ar-4's decidability finding)
row 139 · detail: telemetry/ was deleted by the human at 28d580a5 (row 175); translations/ is the one README-only module left of the three named above
row 139 · locator: git ls-tree --name-only 3beb7732 src/lib/study-lenses/lenses/parsons/lib/ src/lib/study-lenses/lenses/writeme/lib/ src/lib/study-lenses/orchestrate/editor/lib/ src/lib/study-lenses/lib/questioning/quizzing/context/ | grep -c 'README.md\|DOCS.md' → 0
```

## U0 — the package-level Phase 0 (2026-09-22)

Rows 140 onward are U0's — the package-level Phase 0 over the package
README/DOCS and the container READMEs (the two-tier ruling of 2026-09-21,
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)), run in
its own session from the handoff at `39848359`. Its first three commits are not
Phase-0 artifacts: a governance amendment (`e6417b7c`, no ledger touch — row
145); the rename of the embodiment contract's directory (below), the session's
first ledger-touching commit, which therefore carries AR-5 #7's ledger-only
agenda — rows 136 and 138 discharged (C2), block 10's pin, the `verified`
back-fill `AR-5 #7 @ 1be67ce5`, the corrected row for `ed5a3cbe`'s body (C1),
the rows for C4, C5 and C6 — while C1's document rewordings, C3 and C7 are U0's
0.1, content; and the copy of `src/lib/utils/` into the package's `lib/` with
its `@utils` imports made relative (rows 150–155), the second thing the human
asked for on 2026-09-22. The human's answers to U0's checkpoint are in § Rulings
by wording and date.

**The rename `contracts/embody/` → `contracts/embodiments/` (2026-09-23).** A
tenth path-only transport commit under the standing procedure: the resolver's
dry run reviewed, four R100, every reference re-pointed, `ar-4`; DEV.md's one
path string and the brief's one callout line on the 2026-09-21 instruction
("update all docs and governance and scripts").

| #   | item                                                                                                                                                                                                                                                                                                                                                                                            | disposition                                                                                                                                                                                                                                                                                                                                                                                                | closer       | verified           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------ |
| 140 | the embodiment contract's directory `contracts/embody/` — 4 tracked files (`README.md`, `DOCS.md`, `types.ts`, `tests/type-contracts.test.ts`)                                                                                                                                                                                                                                                  | `moved → src/lib/study-lenses/contracts/embodiments/ (the human, 2026-09-22: "rename contracts/embody/ to contracts/embodiments/" — the plural languages/<id>/embodiments/ carries; every outward reference inside the four files is unchanged, the depth being the same, so all four are R100; nobody imports the contract's types.ts yet, so no import changes)`                                         | ledger       | AR-5 #8 @ f8752bbf |
| 141 | every reference to the renamed directory — three resolved by the resolver (`DEV.md:2165`'s absolute path string, `contracts/README.md:37,81`'s links) and three by hand (`contracts/README.md:31`'s tree drawing, `lib/README.md:27`'s backticked path, the brief's callout under § The unifying principle — row 84's precedent), the two links' labels mirrored to their hrefs (row 72's rule) | `re-pointed (path only — the resolver's dry run reviewed before writing; DEV.md and the brief on the 2026-09-21 instruction; the brief is prettier-dirty at e6417b7c and is not formatted — its one line only)`                                                                                                                                                                                            | ledger       | AR-5 #8 @ f8752bbf |
| 142 | `lib/README.md`'s one re-wrapped paragraph and `contracts/README.md`'s re-wrapped link lines (prettier, the longer name)                                                                                                                                                                                                                                                                        | `re-pointed (path only — re-wrapping; both were prettier-clean at e6417b7c; the token-multiset proof over the commit's paths prints 0 — only path tokens changed)`                                                                                                                                                                                                                                         | ledger       | AR-5 #8 @ f8752bbf |
| 143 | prose that names the contract by its old directory name — "the embody contract", "the embodiment spine" in `contracts/README.md` (3), the contract README's own title `# embody` (1), `lib/README.md` (1)                                                                                                                                                                                       | `noted (a name in prose is not a path — rows 86 and 100's class; U0's 0.1 pivots each where it names the directory, under DEV.md § Pivot, not summary)`                                                                                                                                                                                                                                                    | U0           | AR-5 #8 @ f8752bbf |
| 144 | `e6417b7c`'s body (immutable): "1254 words" twice and "→ 0" for the filler self-check, where the landed section is 1247 words and the check prints 1 — mechanism 6's gloss was dropped after the body was written and the numbers were not re-derived                                                                                                                                           | `corrected (the numbers stand here: 1247 words; the filler self-check's one hit is mechanism 4's third listing line, "as mentioned", the licensed exception; from this commit on the chain asserts every number the body publishes before committing — the rule that body states, applied one commit late)`                                                                                                | ledger       | AR-5 #8 @ f8752bbf |
| 145 | DEV.md `#### Pivot, not summary` — the rule for rewriting a document that already exists (floors, the word-diff account, the two-sided cold-reader test), with pointers in both AGENTS files and HUMANS.md § Verification rituals                                                                                                                                                               | `noted (the human, 2026-09-22: "they should be pivoted, not summarized! if anything, they should be more human-approachable than before your rewrite" and "add this protocol … to repo-level governance"; landed as its own commit, a rule amendment, before U0's 0.1, which runs under it; two review iterations before landing — a Plan-agent read and ar-4 — and a third only if U0's use finds a gap)` | ledger       | AR-5 #8 @ f8752bbf |
| 146 | `ed5a3cbe`'s body (immutable): "three JS-side NMs exist" where the tree holds eight notional-machine documents under `languages/js/` (AR-5 #7, C1)                                                                                                                                                                                                                                              | `corrected (the count stands here: eight — embodiments/js, evaluators/intercept, evaluators/run, evaluators/lib/step-instrumentation, levels/jej, lib/engine, lib/questioning, lib/questioning/quizzing; the two documents that repeat "three" — the package glossary's notional-machine entry and languages/js/README.md — are U0's 0.1 to reword, under row 131's rewrite)`                              | ledger       | AR-5 #8 @ f8752bbf |
| 147 | ten links the layout transport's seventh commit left dangling in the peers' dated records — `languages/scm/lib/shapes/LOSS-LEDGER.md` lines 9, 12, 41, 58, 61, 73, 108, 232 and 234, and `languages/scm/lib/lib/lexing/LOSS-LEDGER.md:260` — each `../` chain one segment short after the move one level deeper (AR-5 #7, C4)                                                                   | `kept verbatim (a dated record keeps the path it describes — this ledger's rule; the peers' files, named to the peer sessions with the move map they hold)`                                                                                                                                                                                                                                                | peer-session |                    |
| 148 | `contracts/levels/README.md:121` (the "Adding a level" drawing, `language-levels/<key>/`) and `contracts/levels/types.ts:5` — two old-layout paths in the level contract (AR-5 #7, C5)                                                                                                                                                                                                          | `noted (row 133's class: U5, the level contract's Phase 0, rewords them)`                                                                                                                                                                                                                                                                                                                                  | U5           |                    |
| 149 | the aran-weaving skill's prospective home `src/lib/study-lenses/evaluators/tracers/semantics/` at `.claude/skills/aran-weaving/SKILL.md:124` and `references/quarry-map.md:143` — a path that never resolved, so the transport's resolver skipped it (AR-5 #7, C6)                                                                                                                              | `noted (governance surface, edited only on the human's word: re-pointed to languages/js/evaluators/… by the human or on their instruction, else U4's with the evaluator contract)`                                                                                                                                                                                                                         | human        |                    |

```text
row 140 · baseline: src/lib/study-lenses/contracts/embody/** at e6417b7c
row 140 · quoted: n/a — a whole-directory rename
row 140 · discharged by: the move (a tree state)
row 140 · locator: git ls-files src/lib/study-lenses/contracts/embodiments | wc -l → 4
row 140 · locator: git ls-files src/lib/study-lenses/contracts/embody | wc -l → 0
row 140 · locator: [ "$(git rev-parse 63da8eee:src/lib/study-lenses/contracts/embodiments/types.ts)" = "$(git rev-parse e6417b7c:src/lib/study-lenses/contracts/embody/types.ts)" ] && [ "$(git rev-parse 63da8eee:src/lib/study-lenses/contracts/embodiments/README.md)" = "$(git rev-parse e6417b7c:src/lib/study-lenses/contracts/embody/README.md)" ] && echo identical → identical
row 140 · locator: git diff -M --name-status e6417b7c 63da8eee | grep -c '^R100' → 4
row 140 · detail: pinned to the landed SHA 63da8eee at U0's utils commit (2026-09-23), the standing procedure for a commit-fact row
row 141 · baseline: the tree at e6417b7c
row 141 · quoted: [`embody/`](./embody/README.md) · under `contracts/embody/` · `src/lib/study-lenses/contracts/embody/tests/` · `contracts/embody/README.md` after the layout transport
row 141 · discharged by: the move (a tree state)
row 141 · locator: git grep -c 'contracts/embodiments' 63da8eee -- DEV.md src/lib/study-lenses/lib/README.md .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | cut -d: -f3 | tr '\n' ' ' → 1 1 1
row 141 · locator: git grep -c 'embodiments/' 63da8eee -- src/lib/study-lenses/contracts/README.md | cut -d: -f3 → 3
row 141 · locator: git grep -cE 'contracts/embody/|\]\(\./embody/' 63da8eee -- src DEV.md .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md ':!src/lib/embody--deprecated' ':!src/lib/study-lenses--deprecated-architecture' | wc -l → 0
row 141 · locator: git grep -c 'embody/`\](\./embodiments' 63da8eee -- src | wc -l → 0
row 141 · detail: the dry run's three rewrites are the resolver's whole set — the contract's own outward references keep their depth and are left alone, as the resolver's rule requires; the brief line is the callout added at 67f85e3d for AR-5 #6's concern 3, and block 10 lists its paragraph at this revision
row 142 · baseline: src/lib/study-lenses/lib/README.md and contracts/README.md at e6417b7c, each prettier-clean there
row 142 · quoted: n/a — whitespace
row 142 · discharged by: the move (a tree state)
row 142 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' e6417b7c 63da8eee -- src/lib/study-lenses/contracts src/lib/study-lenses/lib/README.md DEV.md .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 142 · locator: git grep -c 'contracts/embodiments/README.md' 63da8eee -- .planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md | cut -d: -f3 → 1
row 142 · detail: pinned to the landed SHA 63da8eee at U0's utils commit (2026-09-23), row 73's procedure; the brief's paragraph carries the one re-pointed line and no re-wrap, the brief being prettier-dirty at e6417b7c already
row 143 · baseline: src/lib/study-lenses/contracts/README.md, contracts/embodiments/README.md and lib/README.md at the index
row 143 · quoted: the embody contract · # embody · the embodiment spine
row 143 · discharged by: U0's Phase 0 (a tree state)
row 143 · locator: git grep --cached -c 'embody contract\|embodiment spine\|embodiment contract' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/contracts/embodiments/README.md src/lib/study-lenses/lib/README.md | cut -d: -f2 | tr '\n' ' ' → 2 1 1
row 143 · locator: git show :src/lib/study-lenses/contracts/embodiments/README.md | grep -c '^# embody$' → 0
row 143 · locator: git grep --cached -c 'embody contract' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/contracts/embodiments/README.md src/lib/study-lenses/lib/README.md | wc -l → 0
row 143 · locator: git show :src/lib/study-lenses/contracts/embodiments/README.md | grep -c '^# embodiments$' → 1
row 143 · detail: pivoted at U0's commit (2026-09-23): the three files say the embodiment contract, the title is # embodiments, and the contract's DOCS title follows (ar-1 round 1); "the embodiment spine" stays in contracts/README.md and the contract's opening line — spine is the contract glossary's own term for a kind's contract root, not the old directory's name; the first locator counts the correct name as well, the third the old one alone
row 144 · baseline: git show -s --format=%B e6417b7c
row 144 · quoted: 1254 words · and over its removed lines
row 144 · discharged by: this correction (a tree state): the measured numbers stand in this row and the chain's gate in the session plan
row 144 · locator: git show -s --format=%B e6417b7c | grep -c '1254 words' → 2
row 144 · locator: git show e6417b7c:DEV.md | awk '/^#### Pivot, not summary$/{f=1} /^### Test Organization$/{f=0} f' | wc -w → 1247
row 145 · baseline: DEV.md at 39848359, without the section
row 145 · quoted: n/a — an addition
row 145 · discharged by: e6417b7c
row 145 · locator: git show e6417b7c:DEV.md | grep -c '^#### Pivot, not summary$' → 1
row 145 · locator: git show e6417b7c --numstat --format= | wc -l → 4
row 145 · locator: git grep -c 'pivot-not-summary' e6417b7c -- AGENTS.md AGENTS.principal.md HUMANS.md DEV.md | cut -d: -f3 | tr '\n' ' ' → 1 1 3 1
row 146 · baseline: git show -s --format=%B ed5a3cbe
row 146 · quoted: three JS-side NMs exist
row 146 · discharged by: this correction (a tree state): the count stands in this row
row 146 · locator: git show -s --format=%B ed5a3cbe | grep -c 'three JS-side NMs exist' → 1
row 146 · locator: git ls-files src/lib/study-lenses/languages/js | grep -c 'notional-machine\.md$' → 8
row 147 · baseline: the two files at 3beb7732, where every link resolved (the move at 71b4853b)
row 147 · quoted: n/a — dated records, unchanged
row 147 · discharged by: —
row 147 · locator: git show HEAD:src/lib/study-lenses/languages/scm/lib/shapes/LOSS-LEDGER.md | grep -oE '\]\((\.\./)+[^)#[:space:]]+' | sed 's/^](//' | python3 -c 'import sys,posixpath,subprocess; d="src/lib/study-lenses/languages/scm/lib/shapes"; print(sum(subprocess.run(["git","cat-file","-e","HEAD:"+posixpath.normpath(posixpath.join(d,p))],capture_output=True).returncode!=0 for p in sys.stdin.read().split()))' → 9
row 147 · locator: git show HEAD:src/lib/study-lenses/languages/scm/lib/lib/lexing/LOSS-LEDGER.md | grep -oE '\]\((\.\./)+[^)#[:space:]]+' | sed 's/^](//' | python3 -c 'import sys,posixpath,subprocess; d="src/lib/study-lenses/languages/scm/lib/lib/lexing"; print(sum(subprocess.run(["git","cat-file","-e","HEAD:"+posixpath.normpath(posixpath.join(d,p))],capture_output=True).returncode!=0 for p in sys.stdin.read().split()))' → 1
row 147 · detail: split by owner in the peers' answers of 2026-09-23 — the nine links in shapes/LOSS-LEDGER.md are the shapes session's, re-pointed as a live campaign ledger; lexing/LOSS-LEDGER.md:260 is the reading session's, annotated rather than re-pointed as a dated record
row 148 · baseline: src/lib/study-lenses/contracts/levels/{README.md,types.ts} at 3c3f15b2
row 148 · quoted: language-levels/<key>/
row 148 · discharged by: —
row 148 · locator: git grep -c 'language-levels/<key>/' HEAD -- src/lib/study-lenses/contracts/levels/README.md src/lib/study-lenses/contracts/levels/types.ts | cut -d: -f3 | tr '\n' ' ' → 1 1
row 149 · baseline: .claude/skills/aran-weaving/{SKILL.md,references/quarry-map.md} at 3beb7732
row 149 · quoted: src/lib/study-lenses/evaluators/tracers/semantics/
row 149 · discharged by: —
row 149 · locator: git grep -c 'study-lenses/evaluators/tracers/semantics/' HEAD -- .claude/skills/aran-weaving/SKILL.md .claude/skills/aran-weaving/references/quarry-map.md | cut -d: -f3 | tr '\n' ' ' → 1 1
```

**The copy of `src/lib/utils/` into `lib/utils/`, and the package's `@utils`
imports made relative (2026-09-23).** The human, 2026-09-22: "also copy
src/lib/utils/ into study-lenses/lib/utils/ then replace @utils imports in
study-lenses/ with relative paths to the new study-lenses/lib/utils/, for
self-containedness". A copy, not a move — the root shelf stays for the rest of
the repository — and a rewrite of specifiers only: every module resolves to
identical code. `ar-4` (transport-shaped: the body claims semantic nullity).

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                | closer | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 150 | `src/lib/utils/` — 20 tracked files (ten modules, nine tests, a README), copied byte-identical into `src/lib/study-lenses/lib/utils/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `noted (added — a copy on the human's instruction, 2026-09-22, "for self-containedness"; the root src/lib/utils/ stays and serves the rest of the repository, so two copies now exist and can drift — the human's call, made with the instruction; the copy's README names no location and describes the members by name; the module carries no DOCS.md, as its original — a module in debt under DEV.md § Directory Documentation Convention, inherited)` | ledger | AR-5 #8 @ f8752bbf |
| 151 | every quoted `@utils/<name>.js` specifier under the package — 127 in 116 files, the quarry's 13 among them (path-only until the deletion, the transport's rule) — and the one relative path that reached the root shelf without the alias (`languages/js/embodiments/js/index.ts:1`), rewritten to the relative path from each file's directory to `lib/utils/<name>.js`, the specifier's form kept: 128 specifiers in 117 files                                                                                                                                                                         | `re-pointed (path only — a script whose dry run was reviewed line by line before writing; 256 import lines then moved by eslint --fix, a relative specifier sorting in another import/order group than an alias (row 93's class); 29 files re-wrapped by prettier; the token-multiset proof over the package minus the copies prints 0 against 63da8eee)`                                                                                                  | ledger | AR-5 #8 @ f8752bbf |
| 152 | the 256 import lines eslint --fix moved for import/order in the rewritten files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `noted (semantically null — row 93's class, discharged by row 151's token-multiset proof; a statement reorder the filtered word diff cannot see, which is why it is a row)`                                                                                                                                                                                                                                                                                | ledger | AR-5 #8 @ f8752bbf |
| 153 | `@utils` still named under the package where it is not a specifier — nine code files: five `vite.sandbox.config.ts` alias lines (`'@utils': path.resolve('src/lib/utils')`, now unused by the package's own imports) with their comments, and comments in `step-instrumentation/runtime/create-collector.ts`, `socratizing/create-code-question.ts`, `scm/lib/lib/lexing/scan.ts`, `scm/lib/reading/read.ts`; and three documents — `languages/js/lib/classifying/DOCS.md`, `languages/scm/lib/lib/lexing/DOCS.md` (the peers'), `languages/js/lib/questioning/quizzing/LOSS-LEDGER.md` (a dated record) | `noted (comments, dead alias lines and prose are not specifiers; each is its module's own next increment to drop or reword — the alias lines may be removed by any code-touching unit, the dated record never)`                                                                                                                                                                                                                                            | human  |                    |
| 154 | `lib/README.md`'s inventory does not list `utils/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `noted (an inventory is prose — row 76's precedent; U0's 0.1 adds the member under DEV.md § Pivot, not summary)`                                                                                                                                                                                                                                                                                                                                           | U0     | AR-5 #8 @ f8752bbf |
| 155 | the copies' own lint debt — 41 eslint messages under the package's scope, 40 of them the same as the originals' and one more (`deep-equal.ts:148`, a directive without a description, a rule the package's eslint scope adds), three of them unused `eslint-disable` directives present in both copies                                                                                                                                                                                                                                                                                                   | `noted (foreign — inherited by the copy from src/lib/utils, outside the campaign; reported, not edited)`                                                                                                                                                                                                                                                                                                                                                   | human  |                    |

```text
row 150 · baseline: src/lib/utils/** at 63da8eee
row 150 · quoted: n/a — a byte-identical copy
row 150 · discharged by: the copy (a tree state)
row 150 · locator: git ls-tree -r --name-only c002c285 -- src/lib/study-lenses/lib/utils | wc -l → 20
row 150 · locator: for f in $(git ls-tree -r --name-only c002c285 -- src/lib/utils); do [ "$(git rev-parse c002c285:$f)" = "$(git rev-parse c002c285:src/lib/study-lenses/lib/${f#src/lib/})" ] || echo MISMATCH; done | wc -l → 0
row 150 · locator: git ls-tree -r --name-only c002c285 -- src/lib/study-lenses/lib/utils | grep -c 'DOCS.md' → 0
row 150 · locator: git ls-tree -r --name-only c002c285 -- src/lib/study-lenses/lib/utils | grep -c 'README.md' → 1
row 150 · detail: pinned to the landed SHA c002c285 at the leaves-down commit (2026-09-23), the standing procedure for a commit-fact row
row 151 · baseline: the package at 63da8eee
row 151 · quoted: import freezeInPlace from '@utils/freeze-in-place.js';
row 151 · discharged by: the rewrite (a tree state)
row 151 · locator: git grep -cE "['\"]@utils/" c002c285 -- src/lib/study-lenses | wc -l → 0
row 151 · locator: git grep -cE "from '[./]+lib/utils/[a-z-]+\.js'" c002c285 -- src/lib/study-lenses | awk -F: '{s+=$3} END{print s}' → 121
row 151 · locator: git grep -lE "['\"][./]+(lib/)?utils/(clone-and-freeze|debounce|deep-clone|deep-equal|deep-freeze-except|deep-freeze-in-place|deep-freeze|deep-merge|freeze-in-place|is-plain-object)\.js['\"]" c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib/utils' | wc -l → 117
row 151 · locator: git grep -cE "['\"](\.\./)+utils/[a-z-]+\.js['\"]" c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib' | wc -l → 0
row 151 · locator: git grep -l 'lib/utils/' c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib/utils' | wc -l → 110
row 151 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' 63da8eee c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib/utils' | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 151 · detail: the seven files whose count the fifth locator lacks sit on the shelf itself (lib/local-llm, lib/environment-refusal, lib/execution-handle) and reach the copy as ../utils/<name>.js, without the lib/ segment; 127 alias specifiers by the script's own count (its log, the session's scratch) plus the JS module's one relative import into the root shelf, found by the locator that counts what still reaches src/lib/utils/ relatively (now 0) — 121 of the 128 the single-quoted `from` form the third locator counts, the rest vi.mock and dynamic-import forms; the word diff compares the index with 63da8eee and keeps printing 0 once the commit lands; the next ledger touch pins it to git diff … 63da8eee <sha> (row 73's procedure); no html page, fixture or sandbox config carried a quoted @utils specifier, so none changed; tsconfig's paths, vitest's and docusaurus's @utils aliases are untouched — the rest of the repository still resolves the alias; pinned to the landed SHA c002c285 at the leaves-down commit (2026-09-23), the standing procedure for a commit-fact row
row 152 · baseline: the 117 files at 63da8eee
row 152 · quoted: import freezeInPlace from '@utils/freeze-in-place.js';
row 152 · discharged by: the rewrite (a tree state)
row 152 · locator: git diff -U0 63da8eee c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib/utils' | grep -cE '^[-+]import' → 256
row 152 · detail: pinned to the landed SHA c002c285 at the leaves-down commit (2026-09-23), the standing procedure for a commit-fact row
row 153 · baseline: the package at the index
row 153 · quoted: resolve: { alias: { '@utils': path.resolve('src/lib/utils') } }, · WHY not @utils/freeze-in-place here
row 153 · discharged by: —
row 153 · locator: git grep --cached -c '@utils' -- src/lib/study-lenses ':!*.md' | wc -l → 9
row 153 · locator: git grep --cached -c '@utils' -- 'src/lib/study-lenses/**/*.md' | wc -l → 4
row 153 · detail: what the human decides — whether the five sandbox configs keep their dead @utils alias lines, and whether DEV.md's examples keep teaching @utils/<name>.js for code outside the package (row 180)
row 153 · detail: at U0's commit (2026-09-23) lib/README.md names @utils once, in its utils entry, which says the package imports the copy by relative path and never through the alias — a statement about the alias, not a use of it
row 154 · baseline: src/lib/study-lenses/lib/README.md at 63da8eee
row 154 · quoted: n/a — an absence
row 154 · discharged by: U0's Phase 0 (a tree state)
row 154 · locator: git grep --cached -c 'utils' -- src/lib/study-lenses/lib/README.md | wc -l → 1
row 154 · locator: git grep --cached -c 'local-llm' -- src/lib/study-lenses/lib/README.md | cut -d: -f2 → 3
row 155 · baseline: src/lib/utils/** at 63da8eee, the same messages there
row 155 · quoted: n/a — lint messages, no text changes
row 155 · discharged by: —
row 155 · locator: git grep --cached -c 'eslint-disable' -- src/lib/study-lenses/lib/utils | awk -F: '{s+=$2} END{print s+0}' → 6
row 155 · locator: git grep -c 'eslint-disable' HEAD -- src/lib/utils | awk -F: '{s+=$NF} END{print s+0}' → 6
```

**The JavaScript evaluators' leaves come down (2026-09-23).** The human, on
`ar-1` round 2's finding that `execution-handle/` and `environment-refusal/` are
imported by the JavaScript evaluators alone: "execution-handle and
environment-refusal should move down. rule confirmed" — the lexical shelf rule
of the same day (row 157), under which, as the agent then read it, a leaf lived
on the lowest shelf level every importer reaches — a reading the human relaxed
the same day to never-down only (§ Rulings) — and the two leaves' shelf is
`languages/js/evaluators/lib/`, where they came from at the layout transport's
third commit (row 90). A path-only move under the transport's standing
procedure: the resolver's dry run reviewed, every reference re-pointed, the
token-multiset proof, `ar-4`; and the session's third ledger-touching commit,
which pins the utils commit's rows to `c002c285` and records the rulings of
2026-09-23 in § Rulings.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | closer       | verified           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------ |
| 156 | the React-free rule for lens helpers in `lenses/lib/README.md` (Track B's document) and its JSX exemption for the drawings (row 121)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `noted (confirmed, not superseded, by the lexical ruling of 2026-09-23 — a lib/ holds plain TypeScript and no React — so no reword is owed on the rule itself; the exemption paragraph is moot, and its owners retire it in the commit that moves the drawings' React to languages/scm/lenses/components/, before their own 0.3 — the shapes session's answer of 2026-09-23, recorded on row 121's detail at U0's revision)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | peer-session |                    |
| 157 | the shelf rule, **up-or-across** — any directory but the axis `languages/` may hold a shelf (a `lib/` or `components/`); an importer takes from its own and enclosing directories' shelves or a sibling's public surface, never from a sibling's shelf; any shelf every importer reaches is allowed, the lowest not required; a second language hoists a leaf to the package's `lib/`, the orchestrator or a contract reaching into a language is a dated edge to retire; a `lib/` holds plain TypeScript and no React; shared React lives in a `components/` with its core in plain TypeScript tested apart from the view — stated in the package README's glossary (**shelf**, **up-or-across**, **shared component**) and the container READMEs at U0's commit, and encoded only in part: tier 1 covers each region's top-level `lib/`, `components` is absent from `eslint.config.mjs`, and no test checks never-down | `noted (human rulings 2026-09-23, § Rulings — the shelf ruling, then "Any directory", "Never-down only" and the name "up-or-across"; the encoding — components/ joining STUDY_LENSES_REGIONS ("yup", the human, to that alone — row 202), its edges the agent's reading (a shelf every region but contracts/ and lib/ may import, that imports only lib/ and contracts/), tier 1 widened to nested shelves, and a test that no import reaches down into a sibling's shelf with the dated STUDY_LENSES_LIB_EXCEPTIONS excepted, that no .tsx or .jsx sits inside a lib/, and that every components/<name>/ has a plain-TypeScript core beside its view — is a code commit of its own after U0's gate, full ceremony, in the session that resumes U2: "add a consistency check across the codebase for this in the refactor", "linting boundaries should also be updated accordingly"; discharged by that commit as a tree state, its SHA pinned at the next ledger touch)` | human        |                    |
| 158 | `lib/execution-handle/` and `lib/environment-refusal/` — 12 tracked files — and every reference to them: 61 rewrites in 16 files by the resolver (the two leaves' own outward references deepen by three segments; the evaluators' `intercept/` and `run/` references shorten to `../lib/…`; `lib/README.md`'s two inventory links and `languages/js/evaluators/lib/README.md`'s two "what left this shelf" links re-pointed, their labels mirrored), seven import specifiers in `intercept/` and `run/` rewritten and re-ordered by eslint --fix for import/order (14 changed import lines) and the moved modules' own 15, and one double rewrite of the moved READMEs' `../README.md` by the resolver's second pass reverted by hand                                                                                                                                                                                    | `re-pointed (path only — the human, 2026-09-23: "execution-handle and environment-refusal should move down. rule confirmed"; the dry run reviewed line by line; the token-multiset proof prints 0; tsc nine at baseline, the unit project over languages/js/evaluators 28 files and 920 tests green, the moved browser test 1 of 1 green, eslint 0 over the rewritten files, markdownlint 0 and prettier clean over the re-wrapped documents; the two READMEs that U0's 0.1 also edits were committed from their HEAD text with the re-points alone and U0's text restored after, so no U0 content rides this commit)`                                                                                                                                                                                                                                                                                                                                                    | ledger       | AR-5 #8 @ f8752bbf |
| 159 | DEV.md § Module Boundaries' sentence "The generic shelf's `execution-handle/` and `environment-refusal/` import the evaluator contract's types … U4's to settle in the same pass" (a lib-to-contracts edge, type-only, in its words) — stale since the move: the edge now runs from `languages/js/evaluators/lib/` into `contracts/`, a language-to-contract edge tier 1 already allows, and nothing is left there for U4 to settle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `noted (governance surface, the human's to retire or reword; a sentence, not a path, so the resolver did not touch it and this commit edits no line of DEV.md)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | human        |                    |
| 160 | `src/lib/study-lenses/languages/py/embodiments/py/README.md`, untracked — 11,925 bytes, dated 2026-09-22 — a third language directory ahead of any ruling on it, while the READMEs' enumerations say `js/` and `scm/` and `STUDY_LENSES_LANGUAGES` lists two                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `noted (the human, 2026-09-23: "I added it, py is coming soon"; foreign to U0 and never staged; when it lands by its own unit, the language axis's README, the package README's enumerations and the eslint languages array gain py)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | human        |                    |
| 161 | `lib/README.md`'s inventory entries for the two leaves, its paragraph "Two members arrived with the transport from the evaluators' shelf: `execution-handle` and `environment-refusal`, which import only the evaluator contract's types …", and `languages/js/evaluators/lib/README.md`'s sentence "so `execution-handle/` and `environment-refusal/` now sit in the package's `lib/` and are listed below as what left" with its list under "What left this shelf for the package's `lib/` at the transport" — prose true at c002c285 and false after this move, in the two files this commit re-points (ar-4's finding 1)                                                                                                                                                                                                                                                                                              | `noted (both files carry U0's uncommitted 0.1 text in the working tree and are committed here from their HEAD text with the re-points alone, so this commit could not reword them without carrying U0's content; U0's commit, the next content commit, rewords both — the inventory entries move to the evaluators' shelf README as members and the paragraphs say the two came back down; row 94's locators still print their recorded values because they grep a bullet form the README does not use, and U0's touch re-records row 94 when the list changes)`                                                                                                                                                                                                                                                                                                                                                                                                          | U0           | AR-5 #8 @ f8752bbf |

```text
row 156 · baseline: src/lib/study-lenses/lenses/lib/README.md at c002c285
row 156 · quoted: n/a — a rule confirmed, not a text changed
row 156 · discharged by: —
row 156 · locator: git grep -c 'React-free' HEAD -- src/lib/study-lenses/lenses/lib/README.md | cut -d: -f3 → 2
row 156 · detail: after the human's "Never-down only" (2026-09-23) the shelf's other admission rule, a helper used by exactly one lens lives in that lens's own lib/, is Track B's and stricter than the package's, which no longer requires it (lenses/README.md says so at U0's commit); the tree already departs from it (snippet-free-autocomplete, one importer; seeded-random, none) — its owners' to keep or retire
row 156 · detail: "the lexical ruling" above is the shelf ruling of 2026-09-23, renamed up-or-across the same day (§ Rulings)
row 157 · baseline: the tree at c002c285 — eleven lib/ shelves under the package, no components/ directory
row 157 · quoted: things would go in the lowest lib level that allows import-up|across access only (eg. no up-down paths)
row 157 · discharged by: the boundary code commit (a tree state)
row 157 · locator: git show :eslint.config.mjs | grep -c "^.'components',$" → 1
row 157 · locator: git grep --cached -c 'STUDY_LENSES_REGIONS' -- eslint.config.mjs | cut -d: -f2 → 4
row 157 · locator: git grep --cached -c 'studyLensesShelfGlobs' -- eslint.config.mjs | cut -d: -f2 → 2
row 157 · locator: git grep --cached -c "reaches down into no sibling's shelf, the dated exceptions aside" -- eslint-rules/study-lenses-shelves.test.ts | cut -d: -f2 → 1
row 157 · locator: git grep --cached -nE "from '[./]+languages/js/lib/" -- src/lib/study-lenses ':!src/lib/study-lenses/languages/js' ':!src/lib/study-lenses/evaluators-deprecated' | wc -l → 7
row 157 · locator: git ls-files src/lib/study-lenses | grep -v evaluators-deprecated | sed 's#^src/lib/study-lenses/##' | grep -cE '(^|/)lib/.*\.(tsx|jsx)$' → 0
row 157 · locator: git ls-files src/lib/study-lenses | grep -v evaluators-deprecated | grep -cE '\.(tsx|jsx)$' → 29
row 157 · detail: superseded in part the same day at U0's third design review — the three shelf levels and the lowest-level half of the reading above are gone ("Any directory"; "Never-down only"), and the name lexical became up-or-across ("Rename it"); the test checks never-down only
row 157 · detail: discharged at the boundary code commit (2026-09-23, U2's session): components/ joins STUDY_LENSES_REGIONS with three zones for its edges; tier 1's from widens to every lib/ and components/ inside another region at any depth (inside lib/ and components/, their members' own shelves only), 25 zones to 45; the shelf test eslint-rules/study-lenses-shelves.test.ts sweeps the package's tracked files that exist on disk, evaluators-deprecated/ excluded, reads imports by syntax (ts.preProcessFile), and finds 1559 relative edges, 7 down-reaches, all 7 the dated exceptions; it also asserts no .tsx or .jsx in any lib/, a plain .ts core beside every components/<name>/ view, every exception still used and no shelf on the axis languages/ (the last two the agent's additions, read by ar-3 as the rule's own clauses)
row 157 · detail: the reading recorded at U0: the shelf levels are a module's own directory, its language and the package; languages/ is an axis and carries no shelf; the 2026-09-21 test of prospective need is retired as a placement ground by the human's "should move down" (row 158); the third locator lists the dated distilling/screening exceptions, the only up-then-down imports in the package's live code
row 158 · baseline: src/lib/study-lenses/lib/{execution-handle,environment-refusal}/** at c002c285
row 158 · quoted: import createExecution from '../../../../lib/execution-handle/create-execution.js';
row 158 · discharged by: the move (a tree state)
row 158 · locator: git ls-tree -r --name-only f60023f8 -- src/lib/study-lenses/languages/js/evaluators/lib/execution-handle src/lib/study-lenses/languages/js/evaluators/lib/environment-refusal | wc -l → 12
row 158 · locator: git ls-tree -r --name-only f60023f8 -- src/lib/study-lenses/lib/execution-handle src/lib/study-lenses/lib/environment-refusal | wc -l → 0
row 158 · locator: git diff -M --name-status c002c285 f60023f8 | grep -c '^R' → 12
row 158 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' c002c285 f60023f8 -- src/lib/study-lenses/languages/js/evaluators/intercept src/lib/study-lenses/languages/js/evaluators/run src/lib/study-lenses/languages/js/evaluators/lib src/lib/study-lenses/lib ':!src/lib/study-lenses/lib/local-llm' | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 158 · locator: git grep -lE "from '[./]+lib/execution-handle/|from '[./]+lib/environment-refusal/" f60023f8 -- src/lib/study-lenses ':!src/lib/study-lenses/languages/js/evaluators' | wc -l → 0
row 158 · locator: git grep -lE "from '\.\./lib/(execution-handle|environment-refusal)/" f60023f8 -- src/lib/study-lenses/languages/js/evaluators | wc -l → 5
row 158 · detail: pinned to the landed SHA f60023f8 at the twin's move (2026-09-23), the standing procedure for a commit-fact row; row 90 records the move up at 5a709980 and stands as history; row 94's index read over languages/js/evaluators/lib/README.md still prints 0 (the re-pointed lines are not list items of the form it greps)
row 159 · baseline: DEV.md at c002c285
row 159 · quoted: The generic shelf's `execution-handle/` and `environment-refusal/` import the evaluator contract's types … U4's to settle in the same pass.
row 159 · discharged by: —
row 159 · locator: git grep -c "shelf's \`execution-handle/\` and \`environment-refusal/\` import the evaluator" HEAD -- DEV.md | cut -d: -f3 → 1
row 160 · baseline: the tree at c002c285 — two language directories
row 160 · quoted: n/a — an untracked file
row 160 · discharged by: —
row 160 · locator: git ls-files src/lib/study-lenses/languages/py | wc -l → 0
row 160 · locator: git ls-files src/lib/study-lenses/languages | cut -d/ -f5 | sort -u | tr '\n' ' ' → README.md js scm
row 161 · baseline: the two READMEs at c002c285
row 161 · quoted: so `execution-handle/` and `environment-refusal/` now sit in the package's `lib/` and are listed below as what left · Two members arrived with the transport from the evaluators' shelf
row 161 · discharged by: U0's Phase 0 (a tree state)
row 161 · locator: git grep --cached -c "sit in the package's \`lib/\` and are listed below" -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 0
row 161 · locator: git grep --cached -c 'What left this shelf' -- src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 0
row 161 · locator: git grep --cached -c 'Two members arrived with the transport' -- src/lib/study-lenses/lib/README.md | wc -l → 0
row 161 · locator: git grep -c 'lib/environment-refusal' HEAD -- src/lib/study-lenses/contracts/evaluators/README.md | cut -d: -f3 → 2
row 161 · locator: git grep --cached -c 'went back down on 2026-09-23' -- src/lib/study-lenses/lib/README.md | cut -d: -f2 → 1
row 161 · locator: git show :src/lib/study-lenses/languages/js/evaluators/lib/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'came back to this shelf on 2026-09-23' | wc -l → 1
row 161 · detail: reworded at U0's commit (2026-09-23): lib/README.md says the two came up at the transport and went back down, the evaluators' shelf README lists them as its members; the last two locators are the replacements' presence witnesses
row 161 · detail: contracts/evaluators/README.md 207 and 355 name lib/environment-refusal as a bare module name — prose, the evaluator contract's own, U4's (row 133's class; ar-4's finding 2)
```

**The user twin comes up to the package root (2026-09-23).** The human, at U0's
0.2 twin ask: "should the orchestorat'rs user twin move to root? for
findeability if nothing else?" — and, to the agent's recommendation (the twin
models the package's users; the orchestrator is the package's surface; a module
without its own `ux/` inherits the package's, the canon rule's shape), "move
it!". A path-only move under the transport's standing procedure — the resolver's
dry run reviewed, every reference re-pointed, the token-multiset proof, `ar-4` —
and the session's fourth ledger-touching commit; U0's commit, next, records
`twin-doc: user` for the package root.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | disposition                                                                                                                                                                                                                                                                                                                                                                                       | closer | verified           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| 162 | `orchestrate/ux/` — three tracked files (`personas.md`, `user-journeys.md`, `wireframes.md`), the orchestrator's user twin — moved to `src/lib/study-lenses/ux/`, the package root, and every reference to it: 19 rewrites in 5 files by the resolver (the three files' own references to the orchestrator's README, the package README, the spellme lens and the JavaScript module re-spelled from one level up; `orchestrate/README.md`'s three links and `orchestrate/rail/README.md`'s one), the bare `ux/personas.md` at `orchestrate/README.md:206` re-pointed by hand, three labels mirrored, and the curriculum's one GitHub link to the wireframes (`spiralearn/…/from-a-job-application/study-lenses.md`) re-pointed path-only | `re-pointed (path only — the human, 2026-09-23: "move it!"; the dry run reviewed line by line; the token-multiset proof prints 0; markdownlint 0 and prettier clean over the five package documents; the curriculum document's formatting left as it was, prettier-dirty at f60023f8 already; relative links from the new location 0 dangling; no .ts touched, so tsc and vitest are not re-run)` | ledger | AR-5 #8 @ f8752bbf |
| 163 | the package's user twin at `src/lib/study-lenses/ux/` — DEV.md's twin table says a user twin is "a ux directory beside the README" and names no inheritance; the package README's tree, shape section and navigation do not yet name `ux/`; the orchestrator's README still introduces the twin as this region's ("The user twin: … All three are written because this region is where the package's readers meet an interface at all")                                                                                                                                                                                                                                                                                                  | `split → rows 190 191 192 (U0 names the twin in the package README and records twin-doc: user for the package root — human rulings 2026-09-23, "move it!" and "package's twin"; whether a module without its own ux/ inherits the package's is the human's, for DEV.md's twin table; the orchestrator README's paragraph introducing the twin as its region's is U6's)`                           | U0     | AR-5 #8 @ f8752bbf |

```text
row 162 · baseline: src/lib/study-lenses/orchestrate/ux/** at f60023f8
row 162 · quoted: [`ux/wireframes.md`](./ux/wireframes.md) § Strict, covering
row 162 · discharged by: the move (a tree state)
row 162 · locator: git ls-tree -r --name-only a077d19e -- src/lib/study-lenses/ux | wc -l → 3
row 162 · locator: git ls-tree -r --name-only a077d19e -- src/lib/study-lenses/orchestrate/ux | wc -l → 0
row 162 · locator: git diff -M --name-status f60023f8 a077d19e -- src/lib/study-lenses/orchestrate/ux src/lib/study-lenses/ux | grep -c '^R' → 3
row 162 · locator: git diff -M --word-diff=porcelain --word-diff-regex='[^[:space:]]+' f60023f8 a077d19e -- src/lib/study-lenses/orchestrate src/lib/study-lenses/ux spiralearn/data-shapes-processes-relationships/computational-thinking--to-merge/from-a-job-application/study-lenses.md | grep -E '^[-+][^-+]' | awk '{s=substr($0,1,1); for(i=1;i<=NF;i++){t=$i; if(i==1) t=substr(t,2); if(t=="") continue; if(index(t,"/")) continue; sub(/,$/,"",t); c[s t]++}} END{n=0; for(k in c){s=substr(k,1,1); t=substr(k,2); o=(s=="-")?"+":"-"; m=((o t) in c)?c[o t]:0; if(m!=c[k]) n++}; print n}' → 0
row 162 · locator: git grep -c 'orchestrate/ux' a077d19e -- . ':!.planning-handoffs' ':!src/lib/study-lenses/evaluators-deprecated' | wc -l → 0
row 162 · locator: git grep -l 'study-lenses/ux/' a077d19e -- spiralearn | wc -l → 1
row 162 · locator: git grep -cE '\]\(\.\./ux/' a077d19e -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f3 → 3
row 162 · locator: git grep -c '\.\./ux/personas\.md' a077d19e -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f3 → 1
row 162 · detail: pinned to the landed SHA a077d19e at U0's commit (2026-09-23), the standing procedure for a commit-fact row; the rename census is scoped to the move's two directories because the shared index carried a peer's 22 staged renames at the time (the shapes session's drawings move); the three moved files are R095, R098 and R099 — their own outward references re-spelled from one level up
row 163 · baseline: the tree at f60023f8 — the twin under orchestrate/, DEV.md's table without an inheritance clause
row 163 · quoted: The user twin: [`../ux/`](../ux/) — `personas.md`, `user-journeys.md`, and `wireframes.md`. All three are written because this region is where the package's readers meet an interface at all
row 163 · discharged by: U0's Phase 0 (a tree state)
row 163 · locator: git grep --cached -c 'The user twin' -- src/lib/study-lenses/orchestrate/README.md | cut -d: -f2 → 1
row 163 · locator: git grep -c 'a ux directory beside the README' HEAD -- DEV.md | cut -d: -f3 → 1
row 163 · locator: git show :src/lib/study-lenses/README.md | grep -c 'ux/' → 4
row 163 · locator: git show :src/lib/study-lenses/README.md | grep -c 'WORKFLOWS.md' → 1
```

**U0's own commit — the package-level Phase 0 (2026-09-23).** The package
README's shape section and glossary, the twelve container READMEs, the package
sketch and the user twin, amended in place under DEV.md § Pivot, not summary,
through four `ar-1` rounds and one `ar-2`; documentation only. Rows 164–172
record what changed and why; rows 173–180 what the reviews found that U0 does
not own; rows 181–194 the children of the rows it splits.

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | closer       | verified           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------ |
| 164 | the package glossary's existing entries U0 touches — _embodiment module_ ("never throws and never rejects"), _active embodiment_ (the orchestrator chooses among the modules that opted in, the chosen one builds), _container directory_ (the kind directories under a language, `embodiments/` among them; a shelf whose entries are module directories), _notional machine (NM)_ (the false count dropped — the languages' READMEs carry the inventory), _embodiment_ (the study named as the orchestrator's), and dated citations appended to _snippet_, _language_, _Facts_, _`facts`_, _phase accessibility_, _applicability_ and _goal_                       | `reworded (AR-5 #6's concerns 8 and 14 and AR-5 #7's C1, U0's under the checkpoint defaults, human 2026-09-22 "go! plan accepted"; every head kept, the parked lifecycle, language level, fit, study utility and lens entries byte-identical)`                                                                                                                                                                                                                                                                                                        | U0           |                    |
| 165 | six glossary entries added — _study_, _fence_, _embody_ (the retired name), _shared component_, _shelf_, _up-or-across_ — and _region_ and _lexical_ added and removed within U0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `superseded in place (study resolves the study-layer homonym, human's word 2026-09-23; fence is used and was undefined; embody names what 333-odd live mentions mean; the shelf and placement entries record the rulings of 2026-09-23; region was a homonym with some 900 uses and lexical a homonym of lexical stage, seam and scope — ar-1 rounds 2 and 3)`                                                                                                                                                                                        | U0           | AR-5 #8 @ f8752bbf |
| 166 | three sentences true of the follow-up's previous revision (AR-5 #7, C3) — `contracts/README.md` "the two-tier lint rule cannot be encoded", `languages/README.md` "until it lands, this paragraph is the clause's home", `languages/js/README.md` "the first DEV.md amendment after the transport carries into the documentation convention"                                                                                                                                                                                                                                                                                                                         | `reworded (stale-revision: the encoded tiers hold since 2f952636 and the contracts tier is stated, not encoded; the inheritance clause's home is DEV.md § Directory Documentation Convention since 39848359)`                                                                                                                                                                                                                                                                                                                                         | U0           |                    |
| 167 | the container READMEs' transport narrative — "sat under X until the layout transport's Nth commit" and "Where this came from" — in `contracts/README.md`, `lenses/README.md`, `languages/js/README.md`, `languages/js/lenses/README.md`, `languages/js/evaluators/README.md`, `languages/js/levels/README.md`, `languages/js/lib/README.md`, `languages/scm/lenses/README.md`, `lib/README.md` and `languages/js/evaluators/lib/README.md` (AR-5 #7, C7)                                                                                                                                                                                                             | `reworded (present tense with one ledger pointer per README, the human's C7 default at U0's checkpoint, 2026-09-22; every ruling by wording and date kept; the former homes restored in languages/js/README.md and languages/js/levels/README.md for readers of older documents, ar-1 round 3 F13; contracts/README.md's "this README is the first authored document of the new layout" dropped as history, "path-only" kept)`                                                                                                                        | U0           | AR-5 #8 @ f8752bbf |
| 168 | the "three" notional machines in the package glossary and `languages/js/README.md` (AR-5 #7, C1 — the documents' half; row 146 corrects the immutable body)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `reworded (the glossary entry drops the count; languages/js/README.md lists the eight with the command that re-measures them — a number carries its command and lives where it is re-measured, DEV.md § Pivot, not summary)`                                                                                                                                                                                                                                                                                                                          | U0           | AR-5 #8 @ f8752bbf |
| 169 | `lib/README.md` — the admission rule restated as up-or-across, `utils/` listed (row 154), the two leaves gone down with their descriptions moved to the evaluators' shelf README, the placement measurements carried with their commands and scope, and the 2026-08-18 permission's re-spelling corrected                                                                                                                                                                                                                                                                                                                                                            | `superseded in place (human rulings 2026-09-23; the inventory entries of execution-handle and environment-refusal moved verbatim to languages/js/evaluators/lib/README.md; "What a leaf knows is not the test" kept as a description of the members)`                                                                                                                                                                                                                                                                                                 | U0           |                    |
| 170 | the placement rule as the container READMEs state it — `languages/README.md`, `lenses/README.md`, `languages/js/lib/README.md`, `languages/js/lenses/README.md`, `languages/js/evaluators/README.md`, `languages/js/evaluators/lib/README.md`, `languages/js/README.md`, `languages/scm/lenses/README.md`, `languages/scm/lenses/lib/README.md`                                                                                                                                                                                                                                                                                                                      | `superseded in place (human rulings 2026-09-23 — shelves anywhere but languages/, never-down only, the name up-or-across; the 2026-09-21 test of prospective need kept as judgement, the 2026-09-05 evaluators/lib admission kept beside the rule; a second language hoists, the orchestrator's or a contract's edge is retired)`                                                                                                                                                                                                                     | U0           |                    |
| 171 | the user twin at the package root — three titles "— orchestrate" retitled "— study-lenses", the sentences its move made false (personas' "paid here rather than at the package root", the author persona's missing journey, the journeys' count, the writer/author homonym, the twin's bare `README.md`/`types.ts` citations now `../orchestrate/…`), and `WORKFLOWS.md`'s two walkthroughs                                                                                                                                                                                                                                                                          | `moved → src/lib/study-lenses/ux/user-journeys.md § Journeys 8 and 9 — the model in motion (verbatim, the opening blockquoted with its links re-spelled; the agent's fold on the human's "package's twin. and tell me when I cna delete WORKFLWS.md", 2026-09-23; the twin's other edits word-level, each a pivot)`                                                                                                                                                                                                                                   | U0           | AR-5 #8 @ f8752bbf |
| 172 | the package sketch's ownership sentences — the header's "Each region's own DOCS.md zooms into its internals" and § Out of scope's "Region internals" bullet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `superseded in place (one home, § Out of scope, for which directory owns which sketch: modules by role along the language axis, a shared leaf's or component's on its shelf, each contract its own, containers a README and no sketch, a file-entry lib/ under its module's DOCS, the deprecated tree outside — ar-2 CP1; the Derive phase's Embody sub-bullet and the EMB node byte-identical, row 69)`                                                                                                                                              | U0           | AR-5 #8 @ f8752bbf |
| 173 | the package sketch's other pre-courier passages outside row 69's two strings (ar-2 concern 1 and 8): Render's "the five lifecycle phases render from the embodiment" and its input without the study, the `CFG` "supplies the lens roster" edge, "attached lens refs" and "Lens refs arrive as arguments", "Derive (sync, pure)" against a build that may return a promise, the snippet node "(source + type, as last settled)" without language or goal, no branch for no module opting in, Compose without a module roster, Interact without the learner's module choice, and "source edits + type toggle, debounced" against the immediate toggle two sections up | `parked (U6) — byte-identical until unit 6 restates the package-level interaction model, with row 69's Derive bullet and EMB node (human ruling 2026-09-23 at gate #2: "Widen, U6 owns it"; a partial restatement now would leave the sketch neither pre-courier nor courier)`                                                                                                                                                                                                                                                                        | U6           |                    |
| 174 | the package README's pre-courier and twin-contradicting text outside U0's pivots — § The model's "The embodiment: facts + fit + accessibility", the roles diagram's `emb` node and "attaches what fits" edge, the phase surface's four names (five-phase study panel, study panel, phase panel, five-phase panel; the twin says rail and station), and in the parked sections the guide "above the pane" (the twin draws it as the region's final child), the run lens in the present tense (the twin: "there is no run lens") and the learner-worded explanation (the twin: "the learner-worded half does not exist")                                               | `noted (U0 keeps the roles diagram node for node and does not un-park rows 24 and 69; U6 owns the interaction model — ar-1 round 3 F7, ar-2 concern 11)`                                                                                                                                                                                                                                                                                                                                                                                              | U6           |                    |
| 175 | `orchestrate/telemetry/` — a README-only module in Phase 0, "Gather and report use patterns" — against the package sketch's "no data or telemetry channel leaves the study surface" and the author walkthrough's "What the author never gets: … a telemetry channel"                                                                                                                                                                                                                                                                                                                                                                                                 | `noted (human ruling 2026-09-23 on ar-2's finding: "this can go away entirely" — the human deleted the directory, carried by U0's commit; U0's documents drop their mentions and the twin's persona says the region was withdrawn; DEV.md § Directory Documentation Convention's example list still names it — row 180)`                                                                                                                                                                                                                              | human        | AR-5 #8 @ f8752bbf |
| 176 | the user twin's gaps as the package's twin — no persona for a lens author or a level author, whom the README names; the three documents still speak of "this region"; `ux/wireframes.md` quotes a README sentence ("the `snippet` prop is the source text alone") that neither README carries                                                                                                                                                                                                                                                                                                                                                                        | `noted (the twin's content is the orchestrator's unit's to widen; U0 moved and pivoted it, it did not author personas — ar-1 round 3 F6, round 4 N8)`                                                                                                                                                                                                                                                                                                                                                                                                 | U6           |                    |
| 177 | `lenses/lib/` — a shelf whose entries are files, directly in a container directory: by U0's ownership statement neither a container nor a module with a DOCS; its own README keeps Track B's cross-lens rule, which the tree already breaks                                                                                                                                                                                                                                                                                                                                                                                                                          | `noted (ar-2 concern 2; the human, 2026-09-23: "I meant into a new lenses/lib/utils/ folder. is there a chance these will be useful for future lenses? given that, i leave the choice to you" — the agent kept the three on the text-lens shelf, since later text lenses may want them, and resolved the documentation gap by rule rather than by move: a shelf outside any module whose entries are single-file leaves documents each in its README, which also covers the package's lib/utils/; Track B's cross-lens rule is its owners', row 156)` | human        |                    |
| 178 | imports into a sibling's internal files, which up-or-across does not allow — the JavaScript evaluators (10 files), one `languages/js/lib/` test and two orchestrator files reach `languages/js/embodiments/js/` implementation files (`derive-facts.js`, `lifecycle-phase-order.js` and kin) rather than its public surface                                                                                                                                                                                                                                                                                                                                          | `noted (row 14's class, the JavaScript module's public surface; ar-1 round 4 N7 — the module's unit publishes what its importers need, U2)`                                                                                                                                                                                                                                                                                                                                                                                                           | U2           |                    |
| 179 | counts U0 keeps out of definitions — the live mentions of the retired name embody, and of the former directory `language-levels/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `noted (a number carries its command and lives where it is re-measured, DEV.md § Pivot, not summary — ar-1 round 4 N5; each document is its owning unit's to re-point)`                                                                                                                                                                                                                                                                                                                                                                               | human        |                    |
| 180 | DEV.md sentences U0's commit makes stale or owes — § Directory Documentation Convention's "(its list omits the kind directories under a language …; U0 reconciles the entry)", now reconciled; the up-or-across sentence for § Module Boundaries (row 157); the leaves sentence (row 159); the twin table's inheritance (row 191); the example list naming `orchestrate/telemetry/` as a module in Phase 0 (row 175)                                                                                                                                                                                                                                                 | `noted (governance surface, the human's; the agent's draft sentences are in the session plan)`                                                                                                                                                                                                                                                                                                                                                                                                                                                        | human        |                    |
| 181 | `languages/js/embodiments/README.md` — the container the follow-up's eleven missed (row 139)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `superseded in place (written at U0's 0.1 at its siblings' depth: what an embodiments directory is, why plural in the human's words, the id rule, its one member, what a second module and the orchestrator's choice would look like, navigation)`                                                                                                                                                                                                                                                                                                    | U0           |                    |
| 182 | the embodiment contract's worked example "the JavaScript module" (row 133's embody share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `noted (U2, with the contract's other residue — human default 2026-09-22)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | U2           |                    |
| 183 | the lens contract's import of the JavaScript module's `Facts` (row 133's lens share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `noted (U3's Phase 0)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | U3           |                    |
| 184 | the evaluator contract's Acorn conventions and "all of JavaScript" (row 133's evaluator share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `noted (U4's Phase 0)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | U4           |                    |
| 185 | the level contract's "a curated slice of JavaScript" and acorn types, and the package glossary's _language level_ entry (row 133's level share and row 51's parking)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `noted (U5's Phase 0; the glossary entry stays byte-identical until then, row 51)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | U5           |                    |
| 186 | `languages/js/evaluators/lib/guarded-worker-base/` — README and `types.ts`, no DOCS (row 139)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `noted (U4's, when the kind's types lock)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | U4           |                    |
| 187 | `languages/scm/sandbox/` — README, `dev-server.mjs`, `index.html`, no DOCS (row 139)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `noted (the Track B sessions')`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | peer-session |                    |
| 188 | `lenses/parsons/lib/`, `lenses/writeme/lib/`, `orchestrate/editor/lib/` — file-entry `lib/` directories without a README (row 139)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `superseded in place (by the package sketch's ownership statement at U0's commit a file-entry lib/ is its enclosing module's machinery, under that module's DOCS, and each enclosing module has one)`                                                                                                                                                                                                                                                                                                                                                 | U0           |                    |
| 189 | the questioning family's five leaf directories without README or DOCS (row 139)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `noted (the human's naming ruling decides whether they are modules or their family's machinery; closer human for life)`                                                                                                                                                                                                                                                                                                                                                                                                                               | human        |                    |
| 190 | the package README's account of the user twin (row 163's U0 share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `superseded in place (the tree, the orchestrate bullet and navigation name ux/ as the package's user twin; U0's commit records twin-doc: user for the package root)`                                                                                                                                                                                                                                                                                                                                                                                  | U0           | AR-5 #8 @ f8752bbf |
| 191 | DEV.md's twin table without a word on whether a module lacking its own `ux/` inherits the package's (row 163's human share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `noted (the human's: the agent recommended inheritance, ar-1 round 3 advised scoping it to personas)`                                                                                                                                                                                                                                                                                                                                                                                                                                                 | human        |                    |
| 192 | `orchestrate/README.md`'s paragraph introducing the twin as its region's (row 163's U6 share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `noted (U6 re-voices it with the orchestrator's other documents)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | U6           |                    |
| 193 | `src/lib/study-lenses/WORKFLOWS.md` — its text now in the twin (row 171), the file still tracked                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `noted (the human deleted it — "tell me when I cna delete WORKFLWS.md", then "I'll git rm now", 2026-09-23 — carried by U0's commit; its text lives in the twin, row 171; the dated mention in orchestrate/PHASE-1-CHECKPOINT-LEDGER.md stays)`                                                                                                                                                                                                                                                                                                       | human        | AR-5 #8 @ f8752bbf |
| 194 | a permanent test of the boundary zones — beside `eslint-rules/`, importing the zone object and linting fixtures with an untyped parser, every fixture's import target existing (row 137's code share)                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `noted (a code commit after U0's gate, full ceremony, with row 157's shelf test — the human schedules it; discharged by that commit as a tree state, its SHA pinned at the next ledger touch; no package components/ member exists, so its zones are held by shape — the human, 2026-09-23: "Check the zones' shape for now")`                                                                                                                                                                                                                        | human        |                    |

```text
row 164 · baseline: src/lib/study-lenses/README.md § Glossary at c002c285
row 164 · quoted: a builder that never throws · the one embodiment the orchestrator builds
row 164 · discharged by: U0's Phase 0 (a tree state)
row 164 · locator: git show c002c285:src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'a builder that never throws\|the one embodiment the orchestrator builds' | wc -l → 2
row 164 · locator: git show :src/lib/study-lenses/README.md | grep -c 'never throws and never rejects' → 1
row 164 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -cE '^- \*\*(embodiment module|active embodiment|container directory|notional machine \(NM\)|embodiment)\*\*' → 5
row 164 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -o 'human ruling' | wc -l → 20
row 164 · locator: git show :src/lib/study-lenses/README.md | grep -c 'three modules carry\|three notional machines' → 0
row 164 · detail: re-recorded at AR-5 #8's fix (2026-09-23): the up-or-across entry, trimmed, keeps its dated citations; verified cleared (edited here)
row 165 · baseline: src/lib/study-lenses/README.md § Glossary at c002c285, 32 entries
row 165 · quoted: n/a — new entries
row 165 · discharged by: U0's Phase 0 (a tree state)
row 165 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -cE '^- \*\*(study|fence|embody|shared component|shelf|up-or-across)\*\*' → 6
row 165 · locator: awk '/^## Glossary — the ubiquitous language/{f=1;next} f&&/^## /{f=0} f' <(git show :src/lib/study-lenses/README.md) | grep -cE '^- \*\*(region|lexical)\*\*' → 0
row 166 · baseline: the three READMEs at c002c285
row 166 · quoted: lint rule cannot be encoded · until it lands, this paragraph is the clause's home · carries into the documentation convention
row 166 · discharged by: U0's Phase 0 (a tree state)
row 166 · locator: git grep --cached -c 'cannot be encoded\|until it lands, this paragraph\|carries into the documentation' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/languages/README.md src/lib/study-lenses/languages/js/README.md | wc -l → 0
row 166 · locator: git show :src/lib/study-lenses/contracts/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'not encoded' | wc -l → 1
row 166 · detail: re-authored flattened at AR-5 #8's fix (2026-09-23): the sentence re-wrapped when its DEV.md citation became a link; verified cleared (edited here)
row 167 · baseline: the ten READMEs at c002c285
row 167 · quoted: Every member here sat elsewhere until the layout transport of 2026-09-21/22 · Both sat under the package's `language-levels/` until the layout transport's fourth commit · this README is the first authored document of the new layout
row 167 · discharged by: U0's Phase 0 (a tree state)
row 167 · locator: git grep --cached -c 'until the layout transport' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/languages/js/lenses/README.md src/lib/study-lenses/languages/js/evaluators/README.md src/lib/study-lenses/languages/js/levels/README.md src/lib/study-lenses/languages/js/lib/README.md src/lib/study-lenses/languages/scm/lenses/README.md src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 0
row 167 · locator: git grep --cached -l 'ledger' -- src/lib/study-lenses/contracts/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/languages/js/lenses/README.md src/lib/study-lenses/languages/js/evaluators/README.md src/lib/study-lenses/languages/js/levels/README.md src/lib/study-lenses/languages/js/lib/README.md src/lib/study-lenses/languages/scm/lenses/README.md src/lib/study-lenses/lib/README.md src/lib/study-lenses/languages/js/evaluators/lib/README.md | wc -l → 10
row 167 · locator: git grep --cached -c 'language-levels/' -- src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/languages/js/levels/README.md | cut -d: -f2 | tr '\n' ' ' → 1 1
row 167 · locator: git grep --cached -c 'first authored document of the new layout' -- src/lib/study-lenses/contracts/README.md | wc -l → 0
row 168 · baseline: src/lib/study-lenses/README.md and languages/js/README.md at c002c285
row 168 · quoted: three
row 168 · discharged by: U0's Phase 0 (a tree state)
row 168 · locator: git show :src/lib/study-lenses/languages/js/README.md | grep -c 'notional-machine.md' → 12
row 168 · locator: git ls-files src/lib/study-lenses/languages/js | grep -c 'notional-machine\.md$' → 8
row 169 · baseline: src/lib/study-lenses/lib/README.md at a077d19e
row 169 · quoted: Nothing here knows the package's domain · the test for staying here is the one the human put to two candidates · Two members arrived with the transport from the evaluators' shelf · The rule that decides is a test of need
row 169 · discharged by: U0's Phase 0 (a tree state)
row 169 · locator: git show :src/lib/study-lenses/lib/README.md | grep -c 'up-or-across' → 2
row 169 · locator: git show :src/lib/study-lenses/lib/README.md | grep -c '\[`utils/`\](\./utils/README.md)' → 1
row 169 · locator: git show :src/lib/study-lenses/lib/README.md | grep -c 'execution-handle/`\](\.\./languages' → 0
row 170 · baseline: the nine READMEs at c002c285 (lib/README.md and languages/js/evaluators/lib/README.md at a077d19e)
row 170 · quoted: a test of **need**: a leaf a second language would need is generic · a consumer arriving from outside the language is that need showing, the hoisting trigger, not the definition · Components more than one lens uses … live on the shelf of the lenses that share them
row 170 · discharged by: U0's Phase 0 (a tree state)
row 170 · locator: for f in languages/README.md lenses/README.md languages/js/lib/README.md languages/js/lenses/README.md languages/js/evaluators/README.md languages/js/evaluators/lib/README.md languages/js/README.md languages/scm/lenses/README.md languages/scm/lenses/lib/README.md; do git show :src/lib/study-lenses/$f | tr '\n' ' ' | tr -s ' ' | grep -oE 'up-or-across|any shelf (every|its) importers? reach|where their (only )?importers are|lowest shelf is not required|a second language (comes to )?imports?' | wc -l; done | tr '\n' ' ' → 5        2        2        2        1        4        1        1        1
row 170 · locator: git grep --cached -c 'placed lexically\|lowest shelf level\|^- \*\*lexical\*\*' -- 'src/lib/study-lenses/**/*.md' | wc -l → 0
row 170 · detail: re-authored at AR-5 #8's fix (2026-09-23) — the old locator counted a different set (it included lib/README.md, row 169's, and missed two of the nine, which state the rule in their own words); this one prints, per file of the nine in the row's order, the count of the rule's phrasings that file uses; verified withheld by AR-5 #8, re-earned at AR-5 #9
row 171 · baseline: src/lib/study-lenses/ux/*.md at a077d19e and src/lib/study-lenses/WORKFLOWS.md at a077d19e
row 171 · quoted: # personas — orchestrate · It is paid here rather than at the package root · The author persona has no journey
row 171 · discharged by: U0's Phase 0 (a tree state)
row 171 · locator: git show :src/lib/study-lenses/ux/user-journeys.md | grep -c 'Every curated choice is a default, not a lock\|The kit leaves with the learner\|Injection is append-only' → 3
row 171 · locator: git grep --cached -c ' — orchestrate$' -- src/lib/study-lenses/ux | wc -l → 0
row 171 · locator: git grep --cached -c '^# [a-z ]* — study-lenses$' -- src/lib/study-lenses/ux | wc -l → 3
row 171 · locator: git show :src/lib/study-lenses/README.md | grep -c '\](./WORKFLOWS.md)' → 0
row 172 · baseline: src/lib/study-lenses/DOCS.md at c002c285
row 172 · quoted: Each region's own DOCS.md zooms into its internals · Region internals
row 172 · discharged by: U0's Phase 0 (a tree state)
row 172 · locator: git show :src/lib/study-lenses/DOCS.md | grep -c 'Region internals\|region.s own DOCS' → 0
row 172 · locator: git show :src/lib/study-lenses/DOCS.md | grep -c 'Module internals' → 1
row 172 · locator: diff <(git show c002c285:src/lib/study-lenses/DOCS.md | awk '/^2\. \*\*Derive\*\*/,/^3\. /') <(git show :src/lib/study-lenses/DOCS.md | awk '/^2\. \*\*Derive\*\*/,/^3\. /') | wc -l → 0
row 172 · detail: the ownership statement gains, at the human's delegation of 2026-09-23 (row 177), a clause for a shelf outside any module whose entries are single-file leaves — lenses/lib/ and the package's lib/utils/ — documented in its README; the package glossary's container directory entry says the same
row 173 · baseline: src/lib/study-lenses/DOCS.md at the index
row 173 · quoted: supplies the lens roster · Lens refs arrive as arguments · source edits + type toggle, debounced to the next settle
row 173 · discharged by: —
row 173 · locator: git show :src/lib/study-lenses/DOCS.md | grep -c 'five lifecycle phases render from the\|supplies the lens roster\|Lens refs arrive as arguments\|attached lens refs\|type toggle, debounced\|as last settled' → 6
row 174 · baseline: src/lib/study-lenses/README.md at the index; src/lib/study-lenses/ux/*.md at the index
row 174 · quoted: The embodiment: facts + fit + accessibility, level-blind · attaches what fits
row 174 · discharged by: —
row 174 · locator: git show :src/lib/study-lenses/README.md | grep -c 'facts + fit + accessibility\|attaches what fits' → 3
row 174 · locator: git show :src/lib/study-lenses/ux/personas.md | grep -c 'there is no run lens' → 1
row 174 · locator: git show :src/lib/study-lenses/ux/user-journeys.md | grep -c 'learner-worded half does not exist' → 1
row 175 · baseline: src/lib/study-lenses/orchestrate/telemetry/README.md at HEAD; src/lib/study-lenses/DOCS.md at the index
row 175 · quoted: Gather and report use patterns. · no data or telemetry channel leaves the study surface
row 175 · discharged by: U0's Phase 0 (a tree state)
row 175 · locator: git show a077d19e:src/lib/study-lenses/orchestrate/telemetry/README.md | grep -c 'Gather and report use patterns' → 1
row 175 · locator: git ls-files src/lib/study-lenses/orchestrate/telemetry | wc -l → 0
row 175 · locator: git show :src/lib/study-lenses/DOCS.md | tr '\n' ' ' | tr -s ' ' | grep -o 'no data or telemetry channel leaves the study surface' | wc -l → 1
row 175 · locator: git show :src/lib/study-lenses/README.md | grep -c 'holds `telemetry/`\|and telemetry/$' → 0
row 175 · locator: git show :src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'this can go away entirely' | wc -l → 1
row 176 · baseline: src/lib/study-lenses/ux/*.md at the index
row 176 · quoted: the `snippet` prop is the source text alone
row 176 · discharged by: —
row 176 · locator: git show :src/lib/study-lenses/ux/personas.md | grep -ciE '^## .*(lens author|level author)' → 0
row 176 · locator: git show :src/lib/study-lenses/ux/personas.md | grep -c '^## The author at the other end of the props' → 1
row 176 · locator: git grep -c 'prop is the source text alone' HEAD -- src/lib/study-lenses/orchestrate/README.md | wc -l → 0
row 176 · locator: git show :src/lib/study-lenses/ux/wireframes.md | tr '\n' ' ' | tr -s ' ' | grep -o 'prop is the source text alone' | wc -l → 1
row 177 · baseline: src/lib/study-lenses/lenses/lib at HEAD
row 177 · quoted: A helper used by exactly one lens lives in that lens's own `lib/` instead.
row 177 · discharged by: U0's Phase 0 (a tree state)
row 177 · locator: git ls-tree --name-only HEAD src/lib/study-lenses/lenses/lib/ | xargs -n1 basename | tr '\n' ' ' → README.md js-keywords.ts seeded-random.test.ts seeded-random.ts snippet-free-autocomplete.test.ts snippet-free-autocomplete.ts
row 177 · locator: git grep -c 'exactly one lens' HEAD -- src/lib/study-lenses/lenses/lib/README.md | cut -d: -f3 → 1
row 177 · locator: git show :src/lib/study-lenses/DOCS.md | tr '\n' ' ' | tr -s ' ' | grep -o 'documents each leaf in its README' | wc -l → 1
row 177 · locator: git show :src/lib/study-lenses/lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o "single-file leaves the shelf's own README documents" | wc -l → 1
row 177 · detail: re-authored at AR-5 #8's fix (2026-09-23): the text-lens shelf's bullet, trimmed to the rule, now says the shelf's README documents its single-file leaves
row 178 · baseline: the package at HEAD
row 178 · quoted: n/a — import statements
row 178 · discharged by: —
row 178 · locator: git grep --cached -lE "from '[./]+[^']*embodiments/js/(derive-facts|lifecycle-phase-order|node-at-span|derive-ast|derive-entwined|derive-tokens|ecma-version)\.js'" -- src/lib/study-lenses ':!src/lib/study-lenses/languages/js/embodiments' ':!src/lib/study-lenses/evaluators-deprecated' | wc -l → 13
row 179 · baseline: the package's documents at the index
row 179 · quoted: n/a — counts
row 179 · discharged by: —
row 179 · locator: git grep --cached -ohwE "embody('s)?" -- 'src/lib/study-lenses/**/*.md' ':!src/lib/study-lenses/evaluators-deprecated' ':!src/lib/study-lenses/languages/scm/lenses/lib/drawings' ':!src/lib/study-lenses/languages/scm/lenses/components' | wc -l → 333
row 179 · locator: git grep --cached -c 'language-levels/' -- 'src/lib/study-lenses/**/*.md' ':!src/lib/study-lenses/evaluators-deprecated' ':!src/lib/study-lenses/languages/scm/lenses/lib/drawings' ':!src/lib/study-lenses/languages/scm/lenses/components' | awk -F: '{s+=$NF} END{print NR, s}' → 9 15
row 179 · detail: what the human decides — whether a unit re-points the live mentions of embody and language-levels/ in documents it does not otherwise touch, or each owner re-points its own when it next edits them
row 179 · detail: re-recorded at AR-5 #8's fix (2026-09-23), the Scheme drawings' subtree excluded: its owners' move sat in the shared index half-staged, which double-counted one README; the count moves with the documents and is kept here, not in a definition
row 180 · baseline: DEV.md at HEAD
row 180 · quoted: U0 reconciles the entry
row 180 · discharged by: —
row 180 · locator: git show HEAD:DEV.md | tr '\n' ' ' | tr -s ' ' | grep -o 'U0 reconciles the entry' | wc -l → 1
row 180 · locator: git grep -c 'up-or-across' HEAD -- DEV.md | wc -l → 0
row 180 · locator: git grep -c '^## Module Boundaries$' HEAD -- DEV.md | cut -d: -f3 → 1
row 180 · detail: at AR-5 #8's fix (2026-09-23) the human adopted the two documentation clauses into DEV.md (row 200); still the human's: the reconciled-entry parenthesis, the up-or-across sentence for § Module Boundaries, the leaves sentence (row 159), the twin table's inheritance (row 191), DEV.md's @utils examples (row 153)
row 181 · baseline: none — a new file
row 181 · quoted: n/a
row 181 · discharged by: U0's Phase 0 (a tree state)
row 181 · locator: git ls-files src/lib/study-lenses/languages/js/embodiments/README.md | wc -l → 1
row 181 · locator: git show :src/lib/study-lenses/languages/js/embodiments/README.md | wc -w → 304
row 181 · detail: re-recorded at AR-5 #8's fix (2026-09-23): the join-contract sentence now in the contract's words; verified cleared (edited here)
row 182 · baseline: src/lib/study-lenses/contracts/embodiments at the index
row 182 · quoted: the JavaScript module
row 182 · discharged by: —
row 182 · locator: git grep --cached -ci 'javascript' -- src/lib/study-lenses/contracts/embodiments | awk -F: '{s+=$NF} END{print s}' → 15
row 183 · baseline: src/lib/study-lenses/contracts/lenses at the index
row 183 · quoted: n/a — an import
row 183 · discharged by: —
row 183 · locator: git grep --cached -l "from '[./]*languages/js" -- src/lib/study-lenses/contracts/lenses | wc -l → 1
row 184 · baseline: src/lib/study-lenses/contracts/evaluators at the index
row 184 · quoted: all of JavaScript
row 184 · discharged by: —
row 184 · locator: git grep --cached -ciE 'javascript|acorn' -- src/lib/study-lenses/contracts/evaluators | awk -F: '{s+=$NF} END{print s}' → 2
row 185 · baseline: src/lib/study-lenses/contracts/levels and the package README at the index
row 185 · quoted: a curated slice of JavaScript
row 185 · discharged by: —
row 185 · locator: git grep --cached -c 'a curated slice of JavaScript' -- src/lib/study-lenses/contracts/levels src/lib/study-lenses/README.md | cut -d: -f2 | tr '\n' ' ' → 3
row 186 · baseline: src/lib/study-lenses/languages/js/evaluators/lib/guarded-worker-base at HEAD
row 186 · quoted: n/a — an absence
row 186 · discharged by: —
row 186 · locator: git ls-files src/lib/study-lenses/languages/js/evaluators/lib/guarded-worker-base | grep -c 'DOCS.md' → 0
row 186 · locator: git ls-files src/lib/study-lenses/languages/js/evaluators/lib/guarded-worker-base | grep -c 'README.md' → 1
row 187 · baseline: src/lib/study-lenses/languages/scm/sandbox at HEAD
row 187 · quoted: n/a — an absence
row 187 · discharged by: —
row 187 · locator: git ls-tree --name-only HEAD src/lib/study-lenses/languages/scm/sandbox/ | xargs -n1 basename | tr '\n' ' ' → README.md dev-server.mjs index.html
row 188 · baseline: the three directories at HEAD
row 188 · quoted: n/a — an absence
row 188 · discharged by: U0's Phase 0 (a tree state)
row 188 · locator: for d in lenses/parsons lenses/writeme orchestrate/editor; do git ls-files src/lib/study-lenses/$d/DOCS.md | wc -l; done | tr '\n' ' ' → 1        1        1
row 188 · locator: git show :src/lib/study-lenses/DOCS.md | tr '\n' ' ' | tr -s ' ' | grep -o "whose entries are files is its enclosing module's machinery" | wc -l → 1
row 189 · baseline: the five directories at HEAD
row 189 · quoted: n/a — an absence
row 189 · discharged by: —
row 189 · locator: for d in context generators keying resolving; do git ls-files src/lib/study-lenses/languages/js/lib/questioning/quizzing/$d | grep -c 'README.md\|DOCS.md'; done | tr '\n' ' ' → 0 0 0 0
row 190 · baseline: src/lib/study-lenses/README.md at a077d19e
row 190 · quoted: n/a — the twin was unnamed
row 190 · discharged by: U0's Phase 0 (a tree state)
row 190 · locator: git show :src/lib/study-lenses/README.md | grep -c '\](./ux/)' → 1
row 191 · baseline: DEV.md at HEAD
row 191 · quoted: a ux directory beside the README
row 191 · discharged by: —
row 191 · locator: git grep -c 'a ux directory beside the README' HEAD -- DEV.md | cut -d: -f3 → 1
row 192 · baseline: src/lib/study-lenses/orchestrate/README.md at HEAD
row 192 · quoted: All three are written because this region is where the package's readers meet an interface at all
row 192 · discharged by: —
row 192 · locator: git show HEAD:src/lib/study-lenses/orchestrate/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'All three are written because this region' | wc -l → 1
row 193 · baseline: src/lib/study-lenses/WORKFLOWS.md at a077d19e
row 193 · quoted: n/a — a whole file
row 193 · discharged by: U0's Phase 0 (a tree state)
row 193 · locator: git ls-files src/lib/study-lenses/WORKFLOWS.md | wc -l → 0
row 193 · locator: git show :src/lib/study-lenses/ux/user-journeys.md | grep -c 'Journey 9 — a learner studies pasted code' → 1
row 194 · baseline: eslint-rules/ at HEAD
row 194 · quoted: n/a — an absence
row 194 · discharged by: the boundary code commit (a tree state)
row 194 · locator: git grep --cached -l 'no-restricted-paths' -- eslint-rules | wc -l → 1
row 194 · locator: git ls-files eslint-rules | grep -c 'test' → 4
row 194 · locator: git grep --cached -c 'name targets that exist on disk' -- eslint-rules/study-lenses-zones.test.ts | cut -d: -f2 → 1
row 194 · detail: eslint-rules/study-lenses-zones.test.ts lints in-memory importers against the live zone object with the untyped @typescript-eslint/parser: 2f952636's nineteen negative tests, four nested-lib reaches that must fire, one reach between two members of a region that must stay silent (the shelf test's), the components/ zones by shape, and no zone glob outside a region
```

**AR-5 #8's fix (2026-09-23).** AR-5 #8 over the session's six commits →
CONSIDER 80% (claude-opus-5-5[1m]); the human's answers at gate #2 are in §
Rulings. Rows 195–202 record the corrections; the back-fill `AR-5 #8 @ f8752bbf`
rides this revision on the rows it verified, rows 131, 164, 166, 169 and 181
excepted (edited here).

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | disposition                                                                                                                                                                                                                                                                                                                                                                                                    | closer | verified |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| 195 | `28d580a5`'s body (immutable) — it asserts the floors held and the reviews ran, but carries none of DEV.md § Pivot, not summary's record: no per-file floors with their command, no word-diff counts, no cold-reader question list or results; and it says "§ U0, rows 130–194" where rows 130–139 are § The layout transport's                                                                                                                                                                                                                                                                                                                                                                             | `corrected (the record stands here: the floors at c002c285 and at 28d580a5 per file, the word-diff runs per file, and the two-sided cold-reader test re-run on the landed README — AR-5 #8, concern 1)`                                                                                                                                                                                                        | ledger |          |
| 196 | `f60023f8`'s body (immutable) and § U0's leaves paragraph — "the layout transport's fourth commit (5a709980…)", where 5a709980 is the third                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `corrected (5a709980's own body: "The third of the layout transport's nine commits"; the ledger paragraph reworded in place, the body's word stands here)`                                                                                                                                                                                                                                                     | ledger |          |
| 197 | two sentences U0 removed without a row — `contracts/README.md`'s "The package-level Phase 0 (U0) re-opens it." and `languages/js/README.md`'s "it is authored at the package-level Phase 0 or at this language's own"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `reworded (the first a status sentence, dropped as history by the pivot rule's end-state test; the second corrected by the human's ruling of 2026-09-22 that the JavaScript canon is authored by the unit the human numbers, never by the package-level Phase 0 — AR-5 #8, concern 1)`                                                                                                                         | ledger |          |
| 198 | `orchestrate/README.md`'s tree drawing — a `ux/` line under `orchestrate/`, stale since `a077d19e` moved the twin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `re-pointed (path only — the line removed; the twin is drawn in the package README's tree; a077d19e's absence check grepped the string orchestrate/ux, which a tree drawing never contains — AR-5 #8, concern 3)`                                                                                                                                                                                              | ledger |          |
| 199 | the settings lines of the session's four transport commits (`63da8eee`, `c002c285`, `f60023f8`, `a077d19e`) — they do not name their subject, and `a077d19e` records `twin-doc: none` on the commit that moves a user twin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `corrected (a path-only transport's twin-doc is the commit's own 0.2 answer, none asked; the moved twin's value, user, is recorded on U0's line at 28d580a5 — AR-5 #8, concern 14)`                                                                                                                                                                                                                            | ledger |          |
| 200 | DEV.md § Directory Documentation Convention — the two documentation clauses the package sketch stated first: a file-entry `lib/` is its enclosing module's machinery under that module's DOCS; a shelf outside any module holding single-file leaves documents them in its README                                                                                                                                                                                                                                                                                                                                                                                                                           | `noted (human ruling 2026-09-23: "Adopt both into DEV.md" — a governance amendment of its own; the package sketch's and glossary's citations now name the adoption; rows 177 and 188 stand on it, and the package's lib/utils/ is covered)`                                                                                                                                                                    | ledger |          |
| 201 | the package's documents after AR-5 #8 — the up-or-across entry trimmed to the rule (its review history already in § Rulings), the text-lens shelf's lib bullet trimmed the same way, eight bare `DEV.md §` citations linked, the README's "though the JavaScript module still computes it too" (the orchestrator does not assemble the study today), `languages/js/embodiments/README.md`'s join-contract paraphrase, `languages/scm/lenses/lib/README.md`'s uncounted "nine READMEs", `execution-handle/README.md`'s dangling brace path (depth), `lib/README.md`'s "never the `@utils` alias" and its tier-1 scope, and the container paragraph's "every `lib/` shelf" (the landed cold reader's stumble) | `reworded (AR-5 #8's concerns 2 and 7–15 and the human's "Trim to the rule", 2026-09-23; word-diff accounted: the removed runs are review history (to § Rulings), the eslint scope and the unchecked shelves (to lib/README.md's never-down paragraph), the ledger pointers of rows 56, 112–114 and 157 (kept on those rows), and three paraphrases replaced by the source's words; the dated citations kept)` | ledger |          |
| 202 | § Rulings' record of 2026-09-23 — the shelf bullet widened the human's "yup" to the agent's whole reading, and the "Any directory" answer omitted the option's own words                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `corrected (the "yup" answered only the package's components/ joining the eslint regions; the option read "Any directory except the languages/ axis may hold a lib/ or components/" — AR-5 #8, concern 12)`                                                                                                                                                                                                    | ledger |          |

```text
row 195 · baseline: git show -s --format=%B 28d580a5
row 195 · quoted: every floor of DEV.md § Pivot, not summary (words, links, distinct terms, human-ruling citations) at or above its baseline in all fifteen READMEs and sketches · § U0, rows 130–194
row 195 · discharged by: this correction (a tree state): the record stands in this row
row 195 · locator: git show -s --format=%B 28d580a5 | grep -c 'floors-\|cold-reader' → 0
row 195 · detail: floors, words/links/terms/human-ruling citations per file, c002c285 to 28d580a5 (the floors loop: wc -w; grep -o '](' | wc -l; grep -oE '\*\*[^*]+\*\*|`[^`]+`' | sort -u | wc -l; grep -o 'human ruling' | wc -l) — README.md 4633/22/102/5 to 6952/22/148/28; DOCS.md 1226/1/20/0 to 1417/2/32/1; contracts/README.md 804/12/27/0 to 841/12/30/0; lenses/README.md 900/14/37/1 to 1203/14/43/2; languages/README.md 829/13/34/3 to 1131/13/39/6; languages/js/README.md 687/33/44/1 to 818/38/55/2; languages/scm/README.md 770/15/27/0 to 776/15/29/0; languages/js/lib/README.md 727/15/31/2 to 788/15/34/3; languages/js/lenses/README.md 244/13/17/2 to 356/13/20/3; languages/js/evaluators/README.md 235/11/17/0 to 261/11/18/0; languages/js/levels/README.md 190/9/13/1 to 215/9/14/1; languages/scm/lenses/README.md 100/5/6/1 to 172/6/8/2; languages/scm/lenses/lib/README.md 125/3/6/0 to 224/3/8/2; lib/README.md 706/17/40/2 to 1219/17/64/3; languages/js/evaluators/lib/README.md 598/15/29/1 to 742/15/29/1
row 195 · detail: word-diff runs per file, removed/added (git diff --word-diff=porcelain c002c285 28d580a5 -- <file> | grep -c '^-[^-]' and '^+[^+]') — README.md -51/+269; DOCS.md -4/+26; contracts/README.md -14/+19; lenses/README.md -19/+48; languages/README.md -29/+54; languages/js/README.md -27/+52; languages/scm/README.md -13/+14; languages/js/lib/README.md -18/+25; languages/js/lenses/README.md -4/+16; languages/js/evaluators/README.md -13/+16; languages/js/levels/README.md -6/+10; languages/scm/lenses/README.md -0/+7; languages/scm/lenses/lib/README.md -10/+19; lib/README.md -41/+96; languages/js/evaluators/lib/README.md -19/+35
row 195 · detail: the two-sided cold-reader test, re-run on 2026-09-23 over the baseline README (c002c285) and the landed one (28d580a5), each read alone by a context-free agent answering the twelve questions of the session plan § 0.1 by quotation only — the baseline answers questions 3, 4, 7, 8, 9 and 10 in full and 1, 2, 5, 6, 11 and 12 in part (no Scheme, parsons or writeme placement; the builder named three ways; no owner named for the embodiment's contract; loop-guard unnamed; no shared component; the study undefined, the study layer only); the landed README answers all twelve, none in part and none unanswered, so no question the baseline answers goes unanswered after U0; its reader's stumbles — the model section and the roles diagram still put fit inside the embodiment (row 174, U6); a text lens takes the snippet while every lens's applicability takes the embodiment (the lens contract's today, U3); "every lib/ shelf" against the container entry (fixed, row 201); a projection called a filter beside "mask, not filter" (the human's own words of 2026-09-21); the learner's module choice and the host's language absent from the boundary list (U6)
row 195 · locator: git show -s --format=%B 28d580a5 | grep -c 'every floor of DEV.md' → 1
row 196 · baseline: git show -s --format=%B f60023f8
row 196 · quoted: the shelf they left at the layout transport's fourth commit (5a709980, ledger row 90)
row 196 · discharged by: this correction (a tree state): the ordinal stands in this row and the ledger paragraph
row 196 · locator: git show -s --format=%B 5a709980 | grep -c 'The third of the layout' → 1
row 196 · locator: git show -s --format=%B f60023f8 | grep -c "layout transport's fourth commit" → 1
row 197 · baseline: the two READMEs at c002c285
row 197 · quoted: The package-level Phase 0 (U0) re-opens it. · it is authored at the package-level Phase 0 or at this language's own
row 197 · discharged by: U0's Phase 0 (a tree state)
row 197 · locator: git grep -c 'The package-level Phase 0 (U0) re-opens it' c002c285 -- src/lib/study-lenses/contracts/README.md | cut -d: -f3 → 1
row 197 · locator: git grep --cached -c 're-opens it' -- src/lib/study-lenses/contracts/README.md | wc -l → 0
row 197 · locator: git show :src/lib/study-lenses/languages/js/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'the package-level Phase 0 states the rule without authoring it' | wc -l → 1
row 198 · baseline: src/lib/study-lenses/orchestrate/README.md at 28d580a5
row 198 · quoted: ux/             the user twin — who meets this instrument, and how it is arranged
row 198 · discharged by: AR-5 #8's fix (a tree state)
row 198 · locator: git show :src/lib/study-lenses/orchestrate/README.md | grep -c '^  ux/ ' → 0
row 198 · locator: git show :src/lib/study-lenses/orchestrate/README.md | grep -c '^  DOCS.md ' → 1
row 199 · baseline: git show -s --format=%B a077d19e
row 199 · quoted: work: software · twin-doc: none · ceremony: full (AR-1 n/a, AR-2 n/a, AR-3 n/a, AR-4 ran) · prospective
row 199 · discharged by: this correction (a tree state): the reading stands in this row
row 199 · locator: git show -s --format=%B a077d19e | grep -c 'twin-doc: none' → 1
row 199 · locator: git show -s --format=%B 28d580a5 | grep -c 'twin-doc: user' → 2
row 200 · baseline: DEV.md at 28d580a5
row 200 · quoted: A `lib/` whose entries are files rather than module directories is its enclosing module's machinery
row 200 · discharged by: dd7b6556
row 200 · locator: git show dd7b6556:DEV.md | tr '\n' ' ' | tr -s ' ' | grep -o 'whose entries are files rather than module directories is its enclosing' | wc -l → 1
row 200 · locator: git show dd7b6556:DEV.md | tr '\n' ' ' | tr -s ' ' | grep -o 'documents each leaf in its `README.md` and owes no `DOCS.md`' | wc -l → 1
row 201 · baseline: the package's documents at 28d580a5
row 201 · quoted: at U0's third design review · and this name chosen the same day over "lexical" · unencoded until the code commit after U0 · the bar a second module is held to · nine READMEs
row 201 · discharged by: AR-5 #8's fix (a tree state)
row 201 · locator: awk '/^- \*\*up-or-across\*\*/{f=1} f&&/^- \*\*canon\*\*/{f=0} f' <(git show :src/lib/study-lenses/README.md) | wc -w → 314
row 201 · locator: git show :src/lib/study-lenses/README.md | grep -c "third design review\|unencoded until" → 0
row 201 · locator: git grep --cached -c 'DEV\.md §' -- src/lib/study-lenses/README.md src/lib/study-lenses/contracts/README.md src/lib/study-lenses/languages/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/lib/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/DOCS.md | awk -F: '{s+=$NF} END{print s}' → 9
row 201 · locator: git grep --cached -c '\[DEV\.md §' -- src/lib/study-lenses/README.md src/lib/study-lenses/contracts/README.md src/lib/study-lenses/languages/README.md src/lib/study-lenses/languages/js/README.md src/lib/study-lenses/lib/README.md src/lib/study-lenses/lenses/README.md src/lib/study-lenses/DOCS.md | awk -F: '{s+=$NF} END{print s}' → 9
row 201 · locator: git show :src/lib/study-lenses/languages/js/evaluators/lib/execution-handle/README.md | grep -c '\.\./\.\./\.\./\.\./\.\./evaluators-deprecated/{run,intercept}' → 1
row 202 · baseline: this ledger at 28d580a5, § Rulings
row 202 · quoted: The agent's reading — three shelf levels, `languages/` carrying no shelf, the package's `components/` joining the eslint regions — answered "yup"
row 202 · discharged by: this correction (a tree state)
row 202 · locator: awk '/^## Rulings recorded here until their end-state home exists/{f=1;next} f&&/^## /{f=0} f' <(git show :.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md) | tr '\n' ' ' | tr -s ' ' | grep -o "were the agent's own (corrected at AR-5 #8, row 202)" | wc -l → 1
```

## U2's session — the boundary code commit, then the JavaScript module (2026-09-23)

Rows 203 onward are the session that resumes U2 from the handoff at `9851ca8a`.
Its first commit is code, not a Phase-0 artifact: the encoding of
**up-or-across** that rows 157 and 194 scheduled after U0's gate — the package's
`components/` among the eslint regions, tier 1 widened to every shelf at any
depth, the shelf test and the permanent zone test beside `eslint-rules/` — with
the package documents' sentences that pointed at it reworded in the same commit,
and the facts AR-5 #6 left unrowed, each a `noted` row here as that round's
residue required of the first ledger-touching commit of U2's session. U2's own
rows follow at its Phase-0 commit; its documents' baseline stays pinned to
`6a981589` ([§ Unit 2](#unit-2--the-js-modules-documents)).

| #   | item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | disposition                                                                                                                                                                                                                                                                                    | closer | verified |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| 203 | the package README's two sentences that scheduled the encoding and the shelf test for "the code commit after U0" — the shape section's `components/` clause, which also read the human's "yup" over the agent's whole reading, and the `lib/` bullet's never-down clause                                                                                                                                                                                                                                                                                                                               | `reworded (the commit landed: components/ is a region before its first member, the "yup" scoped as row 202 scopes it, the edges marked the agent's, and the two tests named — rows 157, 194)`                                                                                                  | U2     |          |
| 204 | `lib/README.md`'s sentence that tier 1 checks each region's top-level `lib/` only and that nested shelves and any `components/` are unchecked until the shelf test lands                                                                                                                                                                                                                                                                                                                                                                                                                               | `reworded (the commit landed: tier 1 checks every shelf inside another region at any depth, and the shelf test checks the reaches inside one region — rows 157, 194)`                                                                                                                          | U2     |          |
| 205 | three synchronous consumers cannot take a `PromiseLike` build — `orchestrate/index.tsx`'s `deriveStudy` in `useMemo` and `honorFocusRequest` in a `useState` lazy initializer, `orchestrate/lib/validating/create-memoized-validate.ts` keyed on `settled`; `orchestrate/derive-study.ts` calls `embody()` directly; the rail (`rail/derive-*`, `causeFramings`) is not wired — nothing outside `rail/` imports it — and the live surface is `phases-panel/`                                                                                                                                           | `noted (AR-5 #6, fact 18 — the async build's intake, row 67's kin)`                                                                                                                                                                                                                            | U6     |          |
| 206 | the fence's language never reaches the orchestrator: `src/plugins/study-lenses/code-block-to-jsx.ts` emits only `snippet` and `lens`, and `StudyLensesProperties` has `type?` and no `lang` — a plugin change no row names                                                                                                                                                                                                                                                                                                                                                                             | `noted (AR-5 #6, fact 19)`                                                                                                                                                                                                                                                                     | U6     |          |
| 207 | `ResolvedSnippet.goal: Goal \| undefined` forces a dead default branch in the JavaScript build (`derive-tokens.ts`, `derive-ast.ts`, `derive-environment.ts` take `SnippetType`); `facts.type.value` is read outside the module at `languages/js/lenses/debug-props/core.ts` and `languages/js/evaluators/intercept/create-intercept-handle.ts`; `SnippetType` is exported by `languages/js/embodiments/js/types.ts` and `contracts/levels/types.ts` and imported by `orchestrate/types.ts`; the `type-admission` mask kind and the "Toggle the type" copy are goal-bound (row 58 lists the mark only) | `noted (AR-5 #6, fact 20 — the goal's resolution in U2's types)`                                                                                                                                                                                                                               | U2     |          |
| 208 | the `framing` strings move from `orchestrate/display-labels.ts` into the JavaScript module; `to-stage-cause.ts` has no `framing`; `derive-accessibility.ts` never reads `facts.environment`, so an environment-stage cause never becomes an edge and its framing is dead copy — the panel draws the raw message today                                                                                                                                                                                                                                                                                  | `noted (AR-5 #6, fact 21 — the three framings transported verbatim, human default 2026-09-20)`                                                                                                                                                                                                 | U2     |          |
| 209 | the facts guard has no brand to rest on — the JavaScript `Facts` is an unbranded structural record, so `'tokens' in facts` accepts any module with a `tokens` key and a cross-module conformance test is vacuous with one module                                                                                                                                                                                                                                                                                                                                                                       | `noted (AR-5 #6, fact 22 — a string brand naming the producer, human ruling 2026-09-20)`                                                                                                                                                                                                       | U2     |          |
| 210 | `Embodiment` is exported by both `contracts/embodiments/types.ts` and `languages/js/embodiments/js/types.ts` with different shapes; 67 files import the JavaScript module's `types.js`; the JavaScript `Embodiment` coexists with the contract's until U6                                                                                                                                                                                                                                                                                                                                              | `noted (AR-5 #6, fact 23 — U2 tags the JavaScript shape @deprecated, U6 retires it)`                                                                                                                                                                                                           | U6     |          |
| 211 | § Vocabulary's rule that the next commit touching this ledger re-points a living fact's index locator to `HEAD:`, against the practice the layout transport recorded instead — `2f952636`'s body keeps `--cached` reads over unstaged paths, "an index read over an unstaged path being a HEAD read that block 6's file-set check proves at every run"                                                                                                                                                                                                                                                 | `noted (the rule and the practice disagree; this revision re-points only locators it edits for other reasons — rows 55, 137, 157, 194 — and leaves the rest to the human: re-point them at U2's Phase-0 commit, clearing verified on every row edited, or amend § Vocabulary to the practice)` | human  |          |

```text
row 203 · baseline: src/lib/study-lenses/README.md at 9851ca8a
row 203 · quoted: when it is created, joins the eslint regions · which the human answered "yup" (2026-09-23), encoded by the code commit after U0 (ledger row 157) · the shelf test's to say, a code commit after U0 (ledger row 157)
row 203 · discharged by: the boundary code commit (a tree state)
row 203 · locator: git show :src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'code commit after U0' | wc -l → 0
row 203 · locator: git show :src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'answered that and only that (ledger row 202)' | wc -l → 1
row 203 · locator: git show :src/lib/study-lenses/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'eslint-rules/study-lenses-shelves.test.ts' | wc -l → 1
row 204 · baseline: src/lib/study-lenses/lib/README.md at 9851ca8a
row 204 · quoted: The eslint config's tier 1 checks each region's top-level `lib/` only — nested shelves such as `languages/js/evaluators/lib/` and `lenses/writeme/lib/`, and any `components/`, are unchecked until the shelf test lands (ledger row 157).
row 204 · discharged by: the boundary code commit (a tree state)
row 204 · locator: git show :src/lib/study-lenses/lib/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'unchecked until the shelf test lands' | wc -l → 0
row 204 · locator: git show :src/lib/study-lenses/lib/README.md | tr '\n' ' ' | tr -s ' ' | grep -o 'checks the reaches the zones cannot see' | wc -l → 1
row 205 · baseline: the orchestrator at 9851ca8a (AR-5 #6 read it at 28af8555, under the old paths)
row 205 · quoted: n/a — a code fact
row 205 · discharged by: —
row 205 · locator: git grep -n 'embody(' HEAD -- src/lib/study-lenses/orchestrate/derive-study.ts | wc -l → 1
row 205 · locator: git grep --cached -lE "rail/(index|derive-stations|derive-caption)" -- src/lib/study-lenses ':!src/lib/study-lenses/evaluators-deprecated' | wc -l → 0
row 205 · locator: git ls-files src/lib/study-lenses/orchestrate/rail | grep -c 'derive-' → 4
row 206 · baseline: src/plugins/study-lenses/code-block-to-jsx.ts at 9851ca8a
row 206 · quoted: n/a — a code fact
row 206 · discharged by: —
row 206 · locator: git grep -cE "name: '(snippet|lens)'" HEAD -- src/plugins/study-lenses/code-block-to-jsx.ts | cut -d: -f3 → 2
row 206 · locator: git grep -c "name: 'lang'" HEAD -- src/plugins/study-lenses/code-block-to-jsx.ts | wc -l → 0
row 207 · baseline: the package at 9851ca8a
row 207 · quoted: n/a — a code fact
row 207 · discharged by: —
row 207 · locator: git grep --cached -l 'facts\.type\.value' -- src/lib/study-lenses ':!src/lib/study-lenses/evaluators-deprecated' ':!src/lib/study-lenses/languages/js/embodiments' | wc -l → 2
row 207 · locator: git grep --cached -l '^export type SnippetType' -- src/lib/study-lenses ':!src/lib/study-lenses/evaluators-deprecated' | wc -l → 2
row 208 · baseline: the JavaScript module and orchestrate/display-labels.ts at 9851ca8a
row 208 · quoted: n/a — a code fact
row 208 · discharged by: —
row 208 · locator: git grep -c 'framing' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/to-stage-cause.ts | wc -l → 0
row 208 · locator: git grep -c 'stage' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/to-stage-cause.ts | cut -d: -f3 → 4
row 208 · locator: git grep -c 'facts.environment' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/derive-accessibility.ts | wc -l → 0
row 208 · locator: git grep -c 'framing' HEAD -- src/lib/study-lenses/orchestrate/display-labels.ts | cut -d: -f3 → 5
row 209 · baseline: src/lib/study-lenses/languages/js/embodiments/js/types.ts at 9851ca8a
row 209 · quoted: n/a — an absence
row 209 · discharged by: —
row 209 · locator: git grep -ci 'brand' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/types.ts | wc -l → 0
row 209 · locator: git grep -c '^export type Facts' HEAD -- src/lib/study-lenses/languages/js/embodiments/js/types.ts | cut -d: -f3 → 1
row 210 · baseline: the package at 9851ca8a
row 210 · quoted: n/a — a code fact
row 210 · discharged by: —
row 210 · locator: git grep -l '^export type Embodiment\b' HEAD -- src/lib/study-lenses/contracts/embodiments/types.ts src/lib/study-lenses/languages/js/embodiments/js/types.ts | wc -l → 2
row 210 · locator: git grep --cached -l "embodiments/js/types\.js'" -- src/lib/study-lenses ':!src/lib/study-lenses/evaluators-deprecated' ':!src/lib/study-lenses/languages/js/embodiments' | wc -l → 67
row 211 · baseline: this ledger at 9851ca8a, § Vocabulary
row 211 · quoted: At the next commit that touches this ledger, a _living_ fact's index locator is re-pointed to `HEAD:`
row 211 · discharged by: —
row 211 · locator: awk '/^## Vocabulary/{f=1;next} f&&/^## /{f=0} f' <(git show :.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md) | tr '\n' ' ' | tr -s ' ' | grep -o "fact's index locator is re-pointed" | wc -l → 1
row 211 · locator: git show -s --format=%B 2f952636 | grep -c 'an index read over an unstaged path being a HEAD read' → 1
row 211 · detail: measured at this revision over the working copy — 67 rows carry 143 locator lines whose first segment reads the index by git grep --cached or git show :, the ledger's own reads excluded, and 26 of those rows carry verified; the git ls-files reads are the index by nature and are not counted
```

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
  that is MINOR only rides the next commit rather than committing alone. Four of
  the five earlier scaffolding commits (`b8458e10`, `c9bb5bf0`, `e7b2ae27`,
  `9b506367`) declared `AR-1 n/a, AR-2 n/a` on the authoring agent's reading,
  `3f1daffe` declared them unruled, and none is re-reviewed: the install carries
  no documentation content, and the brief and this ledger have since been
  reviewed under this call; AR-5 over the campaign's SHA list reads all five as
  landed commits. The transport `6a981589` touched source and is not a
  scaffolding commit: its AR-1 to AR-4 n/a were by trigger, accepted at AR-5 #1
  concern 8, and AR-5 #1–#3 reviewed it (the AR-1 and AR-2 rounds of 2026-09-17,
  cited in the body of `5a7a981b`). The launch brief's own design content, never
  reviewed by an AR-1, got one on 2026-09-17 — the agent's call under the same
  correction; its verdict is under
  [§ Records of the reviews](#records-of-the-reviews) and its findings are unit
  1's AR-1 design agenda, the human's to rule on before unit 1's 0.1.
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

- (human ruling 2026-09-17, unit 1's session) **Join-contract clause 3 (the
  brief's clause 3; README clause 5) — a stage is not a phase.** The human
  selected the agent-drafted option "Stage ≠ phase; cause carries its own
  framing" over "as the AR-1 proposed, literally" and "keep clause 3 as
  written". The agent's reading: a stage is the embodiment's own derivation
  step, named in its own vocabulary; every phase a cause bars is a published
  phase name, and a cause's stage need not be one; a stage cause carries
  `stage`, `framing` — the embodiment's learner-facing copy for that stage's
  failure, required by a second selection the same day ("Required" over
  "Optional, orchestrator falls back") — `message` (the machine's words) and
  offsets; no list of the phases it bars rides on the cause, since accessibility
  carries the cause per barred phase; orchestrate's JS-keyed `causeFramings`
  retires in wave 2. Home: the shell README and `types.ts` (unit 1); wave 2's
  display-labels increment.
- (human ruling 2026-09-17, unit 1's session) **The module's builder freezes
  what it built.** Selected over "the orchestrator freezes at intake". Reading:
  `freezeExceptions` leaves the cross-module contract; join-contract clause 5
  (the brief's clause 5; README clause 7) becomes an output property — published
  embodiment data is deep-frozen and holds no `Map` or `Set`, stopping only at
  the freeze exceptions the module documents — testable by the conformance
  suite; the shell glossary gains _freeze exception_ as the concept. Home: the
  shell README.
- (human ruling 2026-09-17, unit 1's session) **Two applicability types, one per
  stage.** Selected over "one shared type". Reading: a snippet-only
  applicability type for embodiment modules and a consumer applicability type
  carrying the optional active embodiment; the first is assignable to the
  second; TypeScript admits an extra optional parameter in both directions, so
  the two are mutually assignable and "reads only the snippet" is a conformance
  obligation, not a type fact; the type names are the agent's at 0.3. Home: the
  shell README and `types.ts`.
- (human ruling 2026-09-17, unit 1's session) **The evaluator spec carries the
  opaque embodiment; `facts` leaves the base spec** — a direction for unit 4.
  Selected over "keep `facts` on the base spec". Reading: the base spec carries
  the snippet and the opaque embodiment; the JS narrowing sits inside `main`
  behind the module's guard; `EvaluatorRefusal` gains a "not my facts" reason;
  `evaluators/tests/type-contracts.test.ts` is re-authored in unit 4, not
  transported; unit 4's README says the gate is coarse and refusal is the fine
  gate. Home: unit 4's README and `types.ts`.
- (human ruling 2026-09-17, unit 1's session) **The courier model.** The human's
  words: "I think the orchestrator just needs a way to know which phases exist,
  and which ones to render as accessible or inaccessible. is this correct?" —
  agreed with one addition and one refinement, to which the human said "ok": the
  orchestrator also routes the opaque `facts` to consumers and never reads them;
  phases are the module's static declaration while accessibility and facts are
  the instance's; the snippet travels beside the embodiment, never inside it.
  Revises the 2026-09-16 unifying-principle sentence "an embodiment is passive
  data: `language`, its phase specs, per-phase accessibility, and `facts`" on
  the phase specs. Home: the shell README.
- (human ruling 2026-09-17, unit 1's session) **No declarative language
  anywhere.** The human's words: "what if embodiments considered language when
  assessing applicablility? the orchestrator doesn't need to know declaratively
  which langauges they support, and it's a maintenance drift/b loat risk"; asked
  to confirm the reading: "'yes'. or I could be convinced of an array of
  supported langs, I just don't want to restrict embodiemtns too hard". Reading:
  the envelope carries no `language`; the module declares no list of the
  languages it serves; language lives in the snippet's `lang` and in each
  module's applicability and guard — the least restrictive of the forms offered.
  Revises the same unifying-principle sentence on `language`. Home: the shell
  README.
- (human ruling 2026-09-17, unit 1's session) **`lang` is optional on the
  snippet; applicability is always called.** The human's words: "I think if no
  lang is listed applicable should still be called. that's the ultimate decider
  if an embodiment is relevent to a snippet or not". Reading: the orchestrator
  never invents a language; every module's applicability runs whatever `lang` is
  — absent, unregistered or registered; the editor's `text` floor is
  orchestrate's and reads nothing from the shell; for JavaScript to behave
  identically under a host that lists no language, the `js` module's
  applicability says yes to a snippet without one — a module policy, unit 2's.
  Home: the shell README; unit 2.
- (human ruling 2026-09-17, unit 1's session) **Accessibility is the barring
  edge.** Selected over "a per-phase record". Reading: an embodiment publishes
  at most one barring edge — the first barred phase and the one cause — or none;
  every phase from it on is barred; join-contract clause 4's suffix rule is
  structural, nothing is normalized at intake, and a module orders its phases
  monotonically in dependency. Home: the shell README and `types.ts`.
- (human ruling 2026-09-17, unit 1's session) **The module contract's members.**
  Selected: the facts guard is a required member of the module object (over a
  sibling-file convention); `goals` are plain names, the first is the default,
  absent means the language has no goal axis (over `{ name, label }` specs now,
  and over no module default); the `Language` record `{ id, label, grammar }` is
  orchestrate's type (unit 6) — the shell owns the term and the id string on the
  snippet only, a departure from the campaign plan's 0.3 list. Home: the shell
  README and `types.ts`; unit 6.
- (human ruling 2026-09-17, unit 1's session) **The settle rules.** Put to the
  human as nine rules with the question "anything to change before the README
  states them?"; the answer was the `lang` sentence quoted above and nothing
  else — the agent reads the other rules as standing, an inference marked as
  such. The rules: a throwing applicability (module or consumer) or a throwing
  `build` is a defect treated as not opted in, with a loud development report,
  and the settle continues; among several opt-ins the orchestrator builds the
  fence's choice, else the learner's session choice, else the first in roster
  order (built-in before injected), and renders the selector; a session choice
  applies while its module opts in and is not forgotten otherwise; a lens
  declaring a phase the active module does not publish attaches nowhere (a
  development report only when its applicability said yes; a focus request
  naming it falls back); phase names are scoped to the active module, `source`
  is reserved, and a duplicate, a published `source` or an edge naming an
  unpublished phase is a module defect (reported, not opted in); the goal is
  resolved once per settle after the module is chosen — `snippet.goal` when the
  module publishes it, else the module's default; phase count has no domain.
  Home: the shell README (contract level); unit 6 (the intake).
- (human ruling 2026-09-17, unit 1's session) **The proof slice grows one phase;
  the shell owns a conformance suite.** Selected "One phase + conformance suite"
  over "conformance suite only" and "neither". Reading: wave 3's `embody/scm/`
  gets exactly one phase after `source` over trivially-derived data — a
  paren-balance scan, no reader, zero imports from `lib/scheming/` — its copy
  learner-facing and human-gated at wave 3; a conformance suite under
  `embody/tests/conformance/`, one spec module per join-contract clause over an
  injected module, registered by every module's own tests (the pattern of
  `lib/engine/tests/conformance/agnostic/`); unit 1 names the suite and the spec
  modules land with the wave-1 `embody/js` worker — for the shell's behaviour, a
  departure from DEV.md's "written now and committed skipped", recorded on unit
  1's commit body. Home: the shell README and DOCS; the wave-1 and wave-3
  briefs.
- (human ruling 2026-09-17, unit 1's session) **The eslint subsystem zones
  follow the split, as a wave-2 increment.** Selected "In scope — a wave-2
  increment" over "out of scope, ledger it": `embody/js` (later `embody/scm`)
  join `STUDY_LENSES_SUBSYSTEMS` in `eslint.config.mjs` as their own increment,
  `npm run lint` showing zero new violations; widens the brief's scope boundary.
  Home: the wave-2 record; a row here until then.
- (human ruling 2026-09-17, unit 1's session) **The package glossary keeps
  `Facts` and `facts`, and gains four entries.** Selected "Keep both" over
  renaming the JS term, and "Yes, add the four" over "shell README only": the
  package entry **Facts** stays verbatim behind one leading clause naming it the
  `js` module's; a new `` `facts` `` entry, headed as the code identifier,
  defines the opaque member with a two-way disambiguation sentence;
  **language**, **embodiment module** and **active embodiment** are added;
  _snippet type_ is renamed in place to **goal**. Home: the package README,
  under row 23's rows.

- (human ruling 2026-09-17, unit 1's session) **The accidental commit
  `65f00109`.** Selected "Correction row + in the SHA list" over keeping it out
  of the list and over a revert. Reading: unit 1's commit lands its README and
  glossary revisions on top of `65f00109`; row 60 corrects the record; every
  AR-5 round from #6 on reads `65f00109` in the campaign's SHA list with the
  note that only its two README files are the campaign's; nothing is reverted,
  and the broken checkpoint droppability across that SHA is documented, not
  repaired. A process ruling; home: this ledger and unit 1's body.
- (human ruling 2026-09-17, unit 1's session) **A build may be asynchronous.**
  Selected "Async allowed (`build` may return a Promise)" over the agent's
  recommended "Synchronous". Reading: `build` returns the embodiment directly or
  behind a promise; it never throws, never rejects and always settles; it
  tolerates overlapping calls, since a later settle may call it before an
  earlier call settles; it is pure, so the orchestrator may discard a superseded
  settle's result with nothing left behind (AR-1's second round un-inverted the
  agent's first wording, which had read the discard as the ground of purity); a
  rejecting build ends its settle with no active embodiment — the none branch —
  with a report, and no second build is attempted for that settle (AR-2's
  reading of "treated as not opted in" under a late rejection, adopted by the
  agent); the orchestrator's pending state, a standing for a build in flight and
  the stale-build drop keyed by settle generation are unit 6's (row 67), a scope
  growth accepted with the ruling; the JavaScript module builds directly. Home:
  the shell README and `types.ts`; unit 6.
- (human ruling 2026-09-17, unit 1's session) **AR-1's four shape-changing fixes
  apply.** Selected "Apply all four": two snippet types — `Snippet` for every
  applicability and `ResolvedSnippet` for `build` and for a consumer beside an
  active embodiment; the envelope member `barringEdge`; join-contract clause 2 —
  a module recognises its own output; clause 8 — published copy is learner copy,
  under the orchestrator's `has-machine-vocabulary` rule applied by the
  conformance suite. Home: the shell README and `types.ts`.

- (human ruling 2026-09-19, the handoff audit) **`source` is the orchestrator's
  always-present station.** An agent-drafted option, selected: a lens may
  declare `source`; it is exempt from the unpublished-phase report; it orders
  before every published phase and is never barred. Home: the shell README's
  settle rules (`contracts/embodiments/README.md` after the transport and the
  rename of 2026-09-23). The same day: the shell README's _machine vocabulary_
  entry describes what `orchestrate/has-machine-vocabulary.ts` checks — its ten
  glossary terms — with phase labels exempt; both fixes ride the first
  `src`-touching commit after the gate rather than a fix commit of their own
  (selected).
- (human ruling 2026-09-20 UTC) **Gate #1 on `5a7a981b` + `28af8555` passed**
  ("Passed — proceed to U2", selected). The same message ruled unit 2's design:
  the module's facts and its published cause get **new names with a string brand
  naming the producer**, today's `Facts` and the JS-era shapes staying under
  their names tagged `@deprecated` ("New names + brand", selected); the JS
  facts' given stage keeps its key **`type`** (selected); the skipped suite
  compiles against a **throwing stub file** of the module object (selected).
  Defaults put to the human and not vetoed (the agent's inference, marked): four
  phases after `source` with label and short label transported verbatim from
  `orchestrate/display-labels.ts`; `goals: ['module', 'script']`; applicability
  = `lang === 'js'` or `lang` absent; freeze exceptions = acorn's token-type
  singletons; `ParenSpansByNode` stays internal; the three framings transported
  verbatim; a plain `position`; the barring edge a pure function of the facts.
  Home: unit 2's README and `types.ts` when written; this ledger until then.
- (human ruling 2026-09-20 UTC, relayed from a parallel chat by the human) **The
  layout transport.** The human's words: "languages move to the top level of
  src/lib/study-lenses/ — js/ and later scm/ — with embody/, lenses/,
  evaluators/, levels/ and the JS-only lib/ leaves under each language; the
  spines … stay where they are as contract-only directories; orchestrate/ and
  the generic lib/ leaves stay; lib/scheming/ does not move until Track B
  closes. Do this as a transport (semantically null, git mv + path-only
  re-points, loss-ledgered) before U2's 0.1, not as design." Refined in this
  session: "**languages/js/**, not top-level"; "**levels/ at all depths**";
  "**lib/ moving, yes**"; the Scheme shelf moves now after all — "the agents
  building scheming/ can adjust to a path change. I'm more concerned about a
  mangled rotting folder structure"; "I'm asking the other sessions to commit
  and go on hold until after the refactor"; "you will need to **update all docs
  and governance and scripts** to match the refactor" (the brief's scope
  boundary on the governance surface is superseded by this sentence); "**atomic
  commits as always**" — one per moved region, nine, each with its own nullity
  proof; **one `ar-4` per transport commit** (selected). A process and layout
  ruling; home: this ledger and the transport commits' bodies; the closing
  commit body enumerates.
- (human ruling 2026-09-21 UTC) **`contracts/`.** "what if all contracts are
  under study-lenses/contracts/ instead of in a bunch of contract-only
  top-levels? then only lenses/ …, languages/, orchestrate/, contracts/ and lib/
  … would be top-level" — adopted; `types/` rejected ("keep contracts"); the
  lens kind stays one contract ("keep the lenses together under contracts"); the
  level spine is renamed with it (`contracts/levels/`). Home: the package README
  and `contracts/README.md` (U0).
- (human ruling 2026-09-21 UTC) **Text lenses and machine lenses.** The human:
  "source lenses are for things like parsons or writeme that treat the code as
  text, not parsed instructions of any sort (even if there's a little
  language-specific logic for things like formatting or stripping comments, but
  that can be a light abstraction layer within the lens)"; "language-specific
  lenses can also be source-phase keyed! they just take an embodiment instead.
  this way we could have a socratizing lens for each language, and because only
  one should appear at a time in the drop-down it's still a coherent user
  experience"; "code is text for humans to read and interpret. computer readers
  (PL interpreters) are a separate audience we're twinning with embodiments";
  names "ok for text and machine". The line, ruled "all clear!": what a lens
  **reads** decides its kind — a **text lens** reads characters (lines, words,
  whitespace, a comment marker by pattern) and takes the snippet alone; a
  **machine lens** reads a structure the language defines (a nesting, a token
  stream, a tree, scopes), however shallow, however much its view hides, and
  takes the embodiment; the operational test is a broken program — a text lens
  still works, a machine lens closes with the barring edge; a machine lens may
  declare any phase, `source` included; Scheme's tree-of-instructions (skim)
  lens and its cons drawings are two pictures of one reading — the skim lens is
  a machine lens, subtractive and re-interpretive on the `scm` canon, and the
  skimmer is language machinery the `scm` module publishes as an early phase,
  never re-implemented inside a lens (one truth); the light-layer allowance for
  text lenses is text operations only. The top-level directory is plain
  `lenses/` (text lenses); machine lenses live under `languages/<id>/lenses/`.
  Home: `contracts/lenses/README.md` (U3's 0.1), carried early in the
  transport's container READMEs.
- (human ruling 2026-09-21 UTC) **`languages/<id>/` is named by the ruled id;
  `languages/<id>/embodiments/` is plural.** "it should be
  languages/[lang]/embodiments/, because there may be more than one. possibly
  for different levels or with scm where there are different interpreters in
  SICP (a simpler one without macros, one with, etc.). if more than one
  embodiment accept the given code, the orchestrator can give a drop-down
  offering all that apply" — the selector ruled 2026-09-16. Each module
  directory is named by its module id; a language's default module carries the
  language id (`languages/js/embodiments/js/`). The Scheme directory is `scm`
  (the id ruled 2026-09-16), not `scheme` or `sicp`.
- (human ruling 2026-09-21 UTC) **The deprecated trees.** "keep
  …--deprecated-architecture/ for now, we can do a proper scan and migration of
  any last useful bits later. priority is that study-lenses/ is clean. same for
  src/lib/embody/, which can be renamed to embody--deprecated/"; "we can get rid
  of evaluators-deprecated/ … things should move to where they belong" — deleted
  by the human's own commit (agents cannot delete), its zero code importers
  measured, its live references re-pointed to the `git show 6a981589:…` form.
- (human ruling 2026-09-21 UTC) **Translations under the language; telemetry
  under the orchestrator.** "and where would translations live? under
  languages/lang/translation/? (as with the Legesher collaboration)" →
  `languages/js/translations/` (plural, as the stub is named); `telemetry/` →
  `orchestrate/telemetry/` ("ok").
- (human ruling 2026-09-21 UTC) **Notional machines: one canon per language;
  lower directories are lenses on it; levels are projections.** The human: "I'd
  rather my top-level-under-lang-is-canon with lower directories forming lenses
  (re-interpretive, subtractive, etc) on that one … they are implied to have the
  same nm as their parent lang dir unless they specify otherwise in a nm.md";
  "levels as projections: agreed, because if we think of their mechanism, they
  only provide a filter on static code for the orchestrator to gate. they truly
  define sub-languages not different languages"; jej's NM "should be a strict
  copy-paste … just copy it" — moved as a rename (R100), never retyped. The
  evaluator kind's NM (`evaluators/notional-machine.md`, "the notional machine
  of the evaluator kind") moves with its contract to `contracts/evaluators/`;
  the reader's NM stays with the `js` module; no JS language canon is written by
  the transport (the agent's earlier "two halves" reading was a mislabel,
  corrected on the Plan-agent pass). Home: DEV.md § Directory Documentation
  Convention (the inheritance clause, written 2026-09-22 at the layout
  transport's second DEV.md amendment, with the projection rule beside it until
  U5 homes it) and `contracts/levels/README.md` (U5) for the projection rule.
- (human ruling 2026-09-21 UTC) **Container directories carry a README and no
  DOCS**, "detailed enough to carry context for a cold-start agent, not just
  stubby-stubs"; DEV.md is updated "to specify which dirs need a DOCS and which
  don't" ("ok"). Home: DEV.md § Directory Documentation Convention (written
  2026-09-22, the layout transport's second DEV.md amendment).
- (human ruling 2026-09-21 UTC) **Phase 0 after the transport, in two tiers**
  (selected): U0, a package-level Phase 0 over the package README/DOCS and the
  container READMEs; then the contract units copying forward what U0 settled.
- (human ruling 2026-09-21 UTC) **Ultracode.** "just document when it should be
  used and have the carrying-out agent tell me when to switch": the Workflow
  tool is used for the parallelizable Phase-0 units (U3, U4, U5 after U0's gate)
  and for wave 1, never for the transport; the carrying-out agent tells the
  human when the switch point is reached, before spawning anything, and the
  human enables it. Extends the wave-1 pause ruling of 2026-09-17.
- (human ruling 2026-09-21 UTC, on the Plan-agent pass's questions) The Scheme
  shelf keeps an **inner `lib/`** — "I want to keep languages' top-level tidy.
  let's go with an inner lib/" (`languages/scm/lib/{reading,skimming,shapes}/`,
  `languages/scm/lib/lib/lexing/`, `languages/scm/lenses/lib/drawings/`,
  `languages/scm/sandbox/` — the shape names `shapes` and `drawings` selected
  from the pre-flight's proposals); **nine** transport commits, one per moved
  region; `execution-handle` and `environment-refusal` are generic → `lib/`
  (selected, after the human asked "could these ever be used by other language
  evaluators?" and the measured answer was yes); `loop-guard` is JS — "I think
  loop-guard/ should go under js/lib/ because that implementation is
  js-specific" → `languages/js/lib/`; **rows 17 and 20 are both re-aimed and
  discharged** ("both yes"): row 20's links re-pointed into
  `embody--deprecated/`, row 17's bare prose mentions re-aimed at
  `languages/js/embodiments/js/`; the `spiralearn/sandbox/*/index.mdx`
  `require()` lines are re-pointed as code while the prose docs under
  `spiralearn/` stay the human's (row 9); the Plan-agent pass waited for the
  rate-limit reset and ran (selected).

- (human ruling 2026-09-22 UTC) **Contracts are language-agnostic.** The human,
  on reading the transported `contracts/`: "I found some js-specific language in
  contracts/, all contracts should be language-agnostic." A design ruling for
  the contract Phase 0s — U0 over the package and the container READMEs, U3, U4
  and U5 over the lens, evaluator and level contracts — and the target the
  two-tier lint rule encodes once the three `contracts → languages/js` edges are
  gone (rows 112–114). Measured at the ruling: the embody contract names "the
  JavaScript module" as its worked example (seven README lines, three DOCS
  lines, two `types.ts` comments, three test lines — unit 1's text, landed at
  `5a7a981b`); the level contract calls a level "a curated slice of JavaScript"
  and reads acorn's types; the evaluator contract speaks of Acorn's conventions
  and "all of JavaScript"; the lens contract's `types.ts` imports the JS
  module's `Facts` (row 133). Home: `contracts/README.md` carries the sentence
  verbatim; each contract's own Phase 0 retires its share.
- (human ruling 2026-09-22 UTC) **The follow-up's documents survive U0.** On
  ar-1's PAUSE over the layout transport's authored follow-up (eleven container
  READMEs, two inventories rewritten, the package README reworded — every
  finding applied in place before the word was asked): "patch in place, these
  changes will survive U0". The READMEs are U0's inputs, not its drafts: the
  package-level Phase 0 amends them by its own `ar-1` and does not rewrite them
  from nothing (row 130's disposition).
- (human ruling 2026-09-22 UTC) **U0's plan accepted with its defaults** ("go!
  plan accepted", at the U0 session's alignment checkpoint): concerns 7 and 9 of
  AR-5 #6's residue ride U2's commit with 16 and 17, concern 8 and the glossary
  citations of 14 ride U0's 0.1; the glossary's _language level_ entry stays
  parked for U5 (row 51 — rows 131 and 133's "U0's to reword" missed the
  parking); no canon is authored by U0 (a `noted` row, closer `human`, until the
  unit that composes the JS canon is numbered); row 137's permanent test of the
  boundary zones is a code commit of its own after U0's gate; C4's ten dangling
  links are a `peer-session` row (147); C7's transport-narrative sentences in
  the container READMEs are reworded by U0 into present tense with one ledger
  pointer each; the story sections, the _lifecycle_ entry (rows 24 and 42) and
  the package sketch's Derive bullet (row 69) stay parked; C6 is a `human` row
  (149); the Workflow tool is not used before U0's gate.
- (human ruling 2026-09-22 UTC) **A rewrite is a pivot, not a summary.** At the
  same checkpoint: "how will you be extra careful and sure to avoid
  empoverishment, llm-ification and slop when rewriting the ddd files? they
  should be pivoted, not summarized! if anything, they should be more
  human-approachable than before your rewrite", then "add this protocol (or an
  improved version of it after some iterations) to repo-level governance. this
  has been a persistent pestiness". Home: DEV.md § Pivot, not summary (written
  2026-09-23 at `e6417b7c`, its own commit, with pointers in both AGENTS files
  and HUMANS.md § Verification rituals — row 145); U0's rewrites run under it.
- (human ruling 2026-09-22 UTC) **`contracts/embodiments/`.** "rename
  contracts/embody/ to contracts/embodiments/" — the embodiment contract's
  directory takes the plural `languages/<id>/embodiments/` already carries; a
  tenth path-only transport commit (2026-09-23; rows 140–143). Prose that names
  the contract "embody" is U0's 0.1 to pivot (row 143).
- (human ruling 2026-09-22 UTC) **`study-lenses/lib/utils/`, and sandbox
  checkpoints.** "also copy src/lib/utils/ into study-lenses/lib/utils/ then
  replace @utils imports in study-lenses/ with relative paths to the new
  study-lenses/lib/utils/, for self-containedness" — a copy, not a move: the
  root `src/lib/utils/` stays for the rest of the repository; its own commit
  after the rename, `ar-4`, the type-check and both vitest projects at baseline.
  And "I'd like some sandbox checkpoints soon" — a 🔍 checkpoint on the dev
  server's cutover page after the two code-touching commits, before U0's 0.1.

- (human ruling 2026-09-23 UTC) **Lenses share components; core apart from the
  view.** On the agent's re-explanation of Track B's React-free rule: "let's
  adjust that rule. lenses can share components, this only makes sense. and they
  can be more complicated than pure stateless display componets too. only these
  components also need to be written with core ts logic tested separately from
  the react view. and these can be shared within a languages lenses or top-level
  if all lanagues would benefit. orchestrator and lenses can even share".
- (human ruling 2026-09-23 UTC) **Shelves are lexical; shared React lives in
  `components/`.** "let's rewrite lib/'s rule to be about where they are used
  rather than their domain knowledge? is that logical? so things would go in the
  lowest lib level that allows import-up|across access only (eg. no up-down
  paths)?"; then "but then does that changethe pirpuse of lib/? maybe there
  should be shared compnent/ or view/ dirs?"; then "the top-level I menat was
  relative to what needed it, like you said with elxical scoping. my mistake …
  ok to components/. add a consistency check across the codebase for this in the
  refactor, we want "lexical" component/ dir for shared react compnents"; and,
  to the agent's checkpoint, "lgtm … linting boundaries should also be updated
  accordingly". The agent's reading that the package's `components/` joins the
  eslint regions was answered "yup" (row 157); its other readings of that day —
  three shelf levels, `languages/` carrying no shelf — were the agent's own
  (corrected at AR-5 #8, row 202).
- (human ruling 2026-09-23 UTC) **`execution-handle/` and `environment-refusal/`
  move down.** On `ar-1` round 2's finding that the two are imported by the
  JavaScript evaluators alone: "execution-handle and environment-refusal should
  move down. rule confirmed" — row 158; the 2026-09-21 test of prospective need
  is no longer a placement ground.
- (human ruling 2026-09-23 UTC) **The user twin moves to the package root.**
  "should the orchestorat'rs user twin move to root? for findeability if nothing
  else?" — the agent recommended the move (the twin models the package's users;
  the orchestrator is the package's surface; a module without its own `ux/`
  inherits the package's, the canon rule's shape) — "move it!". Lands as the
  commit after the leaves-down commit; U0's commit records `twin-doc: user` for
  the package root. A package-level machine twin is U6's, not U0's (the agent's
  recommendation, not overruled).
- (human ruling 2026-09-23 UTC) **`languages/py/` is the human's, coming.** On
  the untracked Python directory `ar-1` round 2 found: "I added it, py is coming
  soon" — row 160.
- (human ruling 2026-09-23 UTC) **0.3 during AR-1, accepted.** The package
  sketch's layout restatement was written while `ar-1` round 2 read the 0.1
  files (DOCS.md not among its inputs); the reviewer flagged the order; the
  human: "ok".
- (human ruling 2026-09-23 UTC) **Sandbox checkpoint on the cutover page,
  passed.** After `e6417b7c`, `63da8eee` and `c002c285`: "sandbox looks good
  mostly. is it normal that all lifecycles are greyed out even if the code is
  ok?" — the three greyed phases are the roster's empty ones (no lens declares
  `ast`, `environment` or `evaluation`), explained; "phases lgtm".

- (human ruling 2026-09-23 UTC) **Shelves anywhere but `languages/`; never-down
  only; the name up-or-across.** At U0's third design review, which found the
  agent's "three shelf levels" reading and its "lowest" half contradicted by the
  tree: to "Which rule?", "Any directory" (the option read "Any directory except
  the languages/ axis may hold a lib/ or components/"); to the lowest-level
  question, "or should we dash this rule and let things sit at
  higher-than-lowest shelf? was that an overly-restricitve rule with no
  benefit?", then, to the agent's assessment, "Never-down only"; to the name,
  "Rename it", then "up-or-across". Supersedes the reading of the shelf bullet
  above in its levels and its lowest half; the leaves' move down (row 158)
  stands and is not undone.
- (human ruling 2026-09-23 UTC) **The user twin is the package's; WORKFLOWS.md
  folds into it.** "package's twin. and tell me when I cna delete WORKFLWS.md" —
  the agent moved the two walkthroughs verbatim into the twin (row 171), and the
  file's deletion is the human's (row 193). The package root's 0.2 answer is
  therefore `twin-doc: user`.
- (human ruling 2026-09-23 UTC) **The orchestrator's telemetry goes.** On ar-2's
  finding that `orchestrate/telemetry/` ("Gather and report use patterns")
  contradicts the sketch's "no data or telemetry channel leaves the study
  surface": "this can go away entirely" — row 175; the human deleted it, carried
  by U0's commit, as they did `WORKFLOWS.md` ("I'll git rm now").
- (human ruling 2026-09-23 UTC) **`lenses/lib/`: the agent's choice.** On ar-2's
  finding that the text-lens shelf's three single-file helpers sit in a
  container with no DOCS: "I meant into a new lenses/lib/utils/ folder. is there
  a chance these will be useful for future lenses? given that, i leave the
  choice to you" — the agent kept them in place and stated the documentation
  rule (row 177).

- (human ruling 2026-09-23 UTC) **Gate #2 — U0 accepted after AR-5 #8's fix.**
  To AR-5 #8's findings: "Adopt both into DEV.md" (the file-entry `lib/` and
  single-file-shelf clauses — row 200); "Widen, U6 owns it" (row 173 joins row
  69's parking); "Trim to the rule" (the up-or-across entry and the text-lens
  shelf's bullet — row 201); "Yes, after the fix commit" (the gate).

**One-shot approvals, expired on landing (kept for the record, not standing):**
(human ruling 2026-09-16, plan mode) the read-only quarry
`evaluators-deprecated/` receives path-only import re-points — landed at
`6a981589`; (human ruling 2026-09-17, "ok") the quarry's two `sandbox.html`
re-points stand, the agent's reading of "ok" to a veto offer — row 10; (human
ruling 2026-09-17, "ok") no fifth commit for AR-5 #4's residue alone — the
residue rode the commit that recorded the rulings; (human ruling 2026-09-17,
"Structural rewrite") the ledger's structural rewrite in that commit, resolving
the AR-1 and AR-2 PAUSEs over its previous shape; (human ruling 2026-09-17,
"land it") the seventh commit, `71a8866e`, landed at AR-1 #6's PAUSE with the
verdict and its responses in its body.

## Verification

**What a session does with this section, in order:** run the acceptance test
below (it prints nothing and exits 0 when the record is valid and blocks 2–8 are
silent in it, and prints the offending lines and exits 1 otherwise); a line from
blocks 2–8, or a lower count from block 12, is a defect to fix before committing
— the acceptance test refuses the first itself, block 2 refuses the second, and
neither refusal can be pasted into the record, because the acceptance test's own
output never is; a difference in block 1, 9, 10 or 11 is progress to reconcile
in the rows or in [§ Losses](#losses-of-this-ledgers-own-revisions); then paste
the driver's fresh output into the record in the same commit (block 2 checks
that block 10's pin is the previous landed revision, so a stale pin is a
`FLOOR:` line, not a memory). Everything below that is reference.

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
root, prints nothing and exits 0 exactly when the record is valid and blocks 2–8
are silent, and prints the offending lines and exits 1 otherwise:
`T=$(mktemp -d); L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md; awk -v d="$T" '/^## Verification/{v=1;next} v&&/^## /{v=0} v&&/^```+bash$/{n++; g=1; next} /^```+$/{g=0} g{print > (d "/block-" n ".sh")}' "$L"; out=$(bash "$(grep -l '^# the driver$' "$T"/block-*.sh)"); bad=$({ diff <(printf '%s\n' "$out") <(awk '/^```log$/{f=1;next} f&&/^```$/{exit} f' "$L"); printf '%s\n' "$out" | awk '/^block [2-8]: / && !/: \(silent\)$/'; } 2>&1); [ -z "$bad" ] || printf '%s\n' "$bad"; [ -z "$bad" ]`.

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
revision of this file, no bash fence may sit above this section, the extractor
must be written exactly three times (the acceptance test, block 12, block 13),
and the record's block 12 line must read N of N; the previous-revision reads and
the is-the-working-copy-landed test go through `$R`, the repository path, which
block 12's `run` leaves alone when it re-points `$L` at a scratch copy; a
`FLOOR:` line means a check below would have been silent for the wrong reason:

````bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
R=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
r=$(sed 's/\\|/¦/g' "$L" | grep -cE '^\| [0-9]+ +\|')
e=$(grep -cE '^row [0-9]+ · ' "$L")
s=$(grep -cE '^row 12 · struck \((span|callout), ' "$L")
g=$(awk '/^```+text$/{f=1;next} /^```+$/{f=0} f' "$L" | grep -c .)
pr=$(git show "HEAD:$R" | sed 's/\\|/¦/g' | grep -cE '^\| [0-9]+ +\|'); pe=$(git show "HEAD:$R" | grep -cE '^row [0-9]+ · '); ps=$(git show "HEAD:$R" | grep -cE '^row 12 · struck \((span|callout), ')
[ "$r" -ge 22 ] && [ "$r" -ge "$pr" ] || echo "FLOOR: $r table rows parsed (previous revision $pr)"
[ "$e" -ge 120 ] && [ "$e" -ge "$pe" ] || echo "FLOOR: $e evidence lines parsed (previous revision $pe)"
[ "$s" -ge 21 ] && [ "$s" -ge "$ps" ] || echo "FLOOR: $s struck tags parsed (previous revision $ps)"
[ "$g" -ge 120 ] && [ "$g" -ge "$pe" ] || echo "FLOOR: $g lines inside the evidence fence"
diff <(seq 1 "$r") <(sed 's/\\|/¦/g' "$L" | awk -F'|' '/^\| [0-9]+ +\|/{n=$2; gsub(/ /,"",n); print n}' | sort -n) >/dev/null || echo "FLOOR: table ids are not exactly 1..$r"
pin=$(grep -oE 'git show "[0-9a-f]{8}:\$p"' "$L" | grep -oE '[0-9a-f]{8}')
if [ "$(git rev-parse "HEAD:$R")" = "$(git hash-object "$R")" ]; then want=$(git log -2 --format=%H -- "$R" | tail -1); else want=$(git log -1 --format=%H -- "$R"); fi
[ "$(git rev-parse "$pin")" = "$want" ] || echo "FLOOR: block 10's pin $pin is not the previous landed revision"
[ "$(awk '/^## Verification/{v=1;next} v&&/^## /{v=0} !v&&/^```+bash$/{n++} END{print n+0}' "$L")" -eq 0 ] || echo "FLOOR: a bash fence outside § Verification"
[ "$(grep -c 'awk -v d="\$T" ' "$L")" -eq 3 ] || echo "FLOOR: the extractor is not written exactly three times"
rec=$(awk '/^```log$/{f=1;next} f&&/^```$/{exit} f' "$L" | grep -oE 'negative tests and controls: [0-9]+ of [0-9]+ passed' | sed -E 's/negative tests and controls: ([0-9]+) of ([0-9]+) passed/\1 \2/'); set -- $rec; [ -n "$rec" ] && [ "$1" = "$2" ] || echo "FLOOR: the record's block 12 line is not N of N ($rec)"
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
set, its verified cell is `AR-5 #n @ <blob>` or empty, and a row whose
`discharged by` is `—` carries no verified value (silent means pass):

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
open=" $(grep -E '^row [0-9]+ · discharged by: —$' "$L" | sed -E 's/^row ([0-9]+) .*/\1/' | tr '\n' ' ')"
sed 's/\\|/¦/g' "$L" \
| awk -F'|' -v open="$open" '/^\| [0-9]+ +\|/{d=$4; sub(/^ +`?/,"",d); c=$5; gsub(/^ +| +$/,"",c); v=$6; gsub(/^ +| +$/,"",v); n=$2; gsub(/ /,"",n);
  if (v != "" && index(open, " " n " ")) print "row "n": verified on an open row";
  if (d !~ /^(kept verbatim|moved →|re-pointed \(|split → rows|superseded in place \(|parked \(U[0-9]+\)|reworded \(|corrected \(|noted \(|dropped \()/) print "row "n": disposition off-set";
  if (c !~ /^(ledger|U[0-9]+|W[0-9]+:[A-Za-z0-9\/-]+|human|peer-session)$/) print "row "n": closer off-set";
  if (v !~ /^(AR-5 #[0-9]+ @ [0-9a-f]{8})?$/) print "row "n": verified off-set";
  if (d ~ /^dropped \(/ && d !~ /human ruling 20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]/) print "row "n": dropped without a dated ruling"}'
```

Block 5, the SHA check — every 8-hex token in a `discharged by` line is a landed
commit (silent means pass):

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
grep -E '^row [0-9]+ · discharged by:' "$L" \
| grep -oE '\b[0-9a-f]{8}\b' | sort -u \
| while read -r s; do git cat-file -e "$s^{commit}" 2>/dev/null || echo "UNRESOLVED $s"; done
```

Block 6, the evidence walk — every locator is run and its live output compared
with the recorded one. Silent means every recorded output is still current
(whether the command computes the row's fact is the reviewer's read — §
Columns); a line marked `(open)` is progress on an undischarged row — the fact
moved, the session that sees it records the new output or discharges the row; a
line marked `(discharged)` is a regression that makes that row OPEN. Its second
loop is the two-sided walk (ar-2 over the layout transport's second commit,
counter-proposal 1; row 88): every locator whose first pipe segment reads HEAD
over a path in the staged pathspec
(`git diff --cached --name-only --no-renames`, a file or a directory holding
one) is run in its HEAD form and in its index form, and a line is printed when
the two differ — the check that would have named row 22 at `67f85e3d`; silent
when nothing is staged; a locator that prints the same on both sides may stay on
HEAD (a verified row is never re-pointed for an invariant value). Its blind
spot: the index form is derived by rewriting three shapes (`git grep … HEAD --`,
`git show HEAD:`, `git diff --stat <sha> HEAD --`), the only HEAD-reading shapes
in this file; a fourth shape needs a fourth rule. Its second check (the layout
transport's seventh commit, row 5; the form is ar-2's counter-proposal over that
commit): for every path the locator's first segment names that touches the
staged pathspec, the set of files under it at HEAD must equal the set in the
index — otherwise the read is printed whatever it prints, with both counts,
because a count of zero is zero on both sides of a move and the comparison alone
cannot see that the path is gone; the check covers either side of a rename, a
directory that lost a file, a locator naming several paths, and a staged
deletion — so a foreign deletion staged before the ledger reconciles it (rows 8
and 17, the quarry) prints here as well as in the first loop, and the
reconciliation belongs to the same ledger touch:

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
ps=$(git diff --cached --name-only --no-renames | sort -u)
grep -E '^row [0-9]+ · locator: ' "$L" | while IFS= read -r line; do
  n=${line#row }; n=${n%% ·*}; cmd=${line#*· locator: }; cmd=${cmd% → *}; first=${cmd%% | *}
  printf '%s' "$first" | grep -qE '(^|[ (])git [a-z-]+ .*( HEAD( |$)|HEAD:)|(^|[ (])git log( |$)' || continue
  hit=; moved=0
  for t in $(printf '%s' "$first" | tr "'\"\`()" '     ' | tr -s ' ' | tr ' ' '\n' | grep '/' | sed -E 's/^(HEAD|[0-9a-f]{8})?://' | grep -v '^:!' | sort -u); do
    printf '%s\n' "$ps" | while IFS= read -r p; do [ "$p" = "$t" ] && echo y; [ "${p#"$t"/}" != "$p" ] && echo y; done | grep -q y || continue
    hit=$t; h=$(git ls-tree -r --name-only HEAD -- "$t" 2>/dev/null | sort); i=$(git ls-files -- "$t" 2>/dev/null | sort)
    [ "$h" = "$i" ] || { printf 'row %s: reads HEAD over %s — HEAD holds %s, the index %s\n' "$n" "$t" "$(printf '%s' "$h" | grep -c .)" "$(printf '%s' "$i" | grep -c .)"; moved=1; }
  done
  [ -n "$hit" ] && [ "$moved" = 0 ] || continue
  icmd=$(printf '%s' "$cmd" | sed -E 's/git grep (.*) HEAD -- /git grep --cached \1 -- /; s/cut -d: -f3/cut -d: -f2/; s/git show HEAD:/git show :/; s/git diff --stat ([0-9a-f]{8}) HEAD -- /git diff --cached --stat \1 -- /')
  [ "$(bash -c "$cmd" 2>&1)" = "$(bash -c "$icmd" 2>&1)" ] || printf 'row %s: HEAD read over %s prints differently in the index\n' "$n" "$hit"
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
that does not resolve is reported as such (silent means pass; block 12's three
negative tests for this check use the synthetic open row of its base copy — a
row the set check refuses a value on, so a back-fill onto any real row cannot
silence them — each asserting that its scratch edit applied, against a blob of
that copy hashed outside the repository: the control stays silent, an edited
evidence line fires, and a deliberately unresolvable value is reported):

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
relative `../embody/` paths under `src/lib/study-lenses/` — from the layout
transport's second commit on, `embody/js/` is itself a stale spelling (the
module lives at `languages/js/embodiments/js/`), so no sweep filters it out;
bare backticked `embody/<file>` mentions there and in the live flag file;
absolute `study-lenses/embody/` paths in those trees and in the out-of-scope
files row 9 names. Each recorded set is exactly the files the rows cover
(relative: rows 6, 7, 20 and 77 with 17's detail; bare: rows 8, 17; absolute:
rows 8, 9); a file that appears and is not in the recorded set is a row nobody
has opened. The three sweeps read the index — the copy being committed — so the
record holds on both sides of a commit that moves files (the layout transport,
2026-09-21); a deletion the human stages with `git rm` changes these sets the
instant it is staged, before any commit (rows 8 and 17, the quarry's dated
handoff), and the next ledger touch reconciles them:

```bash
rel=$(git grep --cached -nE '(\.\./)+embody/' -- src/lib/study-lenses | cut -d: -f1 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
bare=$(git grep --cached -nE '`embody/(js/)?[A-Za-z-]+\.(ts|md|js)`' -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md | cut -d: -f1 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
abs=$(git grep --cached -n 'study-lenses/embody/' -- src/lib/study-lenses .planning-handoffs/spellme/EMBODY-FLAGS.md DEV.md START-HERE-paren-truth-followups.md spiralearn | cut -d: -f1 | sort -u | sed 's#^src/lib/study-lenses/##' | tr '\n' ' ' | sed 's/ $//')
printf 'relative: %s\nbare: %s\nabsolute: %s\n' "$rel" "$bare" "$abs"
```

Block 10, the paragraph-presence scan — every paragraph of the brief and the
ledger at the previous landed revision of this ledger, pinned (`9851ca8a`; the
next revision re-pins to the one this commit lands as, so the record stays
reproducible after landing), that no longer occurs whole in the working copy,
both sides flattened to one line with single spaces (a re-wrap is invisible, a
changed word is not) and the driver's own record excluded from the working copy
(a record is quoted output, not a paragraph); tables, fences, headings and list
items skipped; a missing paragraph is printed by its first sixty characters. Its
output is the floor of [§ Losses](#losses-of-this-ledgers-own-revisions): every
line here is reconciled there:

````bash
for f in ledgers/embody.md TRACK-A-LAUNCH.md; do
  p=.planning-handoffs/language-agnostic-study-lenses/$f
  cur=$(awk '/^```+log$/{f=1;next} f&&/^```+$/{f=0;next} !f' "$p" | sed 's/^> //' | tr '\n' ' ' | tr -s ' ')
  git show "9851ca8a:$p" | awk -v RS= '{sub(/^> /,""); gsub(/\n> /,"\n"); gsub(/\n/," "); gsub(/ +/," "); print}' | while IFS= read -r para; do
    case "$para" in '|'*|'```'*|'#'*|'- '*|'row '*) continue;; esac
    printf '%s' "$cur" | para="$para" awk '{exit !index($0, ENVIRON["para"])}' || printf '%s: %s\n' "$f" "$(printf '%s' "$para" | cut -c1-60)"
  done
done
````

Block 11, row states — the status this file's opening paragraph refuses to
narrate; the last group is the close condition's failure set and must be empty
at every AR-5:

```bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
sed 's/\\|/¦/g' "$L" \
| awk -F' · ' '/^row [0-9]+ · discharged by: /{n=$1; sub(/^row /,"",n); open[n]=($2=="discharged by: —")}
  /^\| [0-9]+ +\|/{split($0,c,"|"); n=c[2]; gsub(/ /,"",n); v=c[6]; gsub(/^ +| +$/,"",v); ver[n]=(v!=""); k=c[5]; gsub(/^ +| +$/,"",k); closer[n]=k}
  END{for(n in open) if(n+0>mx) mx=n+0; for(n=1;n<=mx;n++){if(!(n in open)) continue; t++; if(open[n]){o++; os=os" "n; k=closer[n]; if(k=="human")h=h" "n; else if(k=="peer-session")p=p" "n; else if(k=="ledger")l=l" "n; else u=u" "n} else if(ver[n]){cv++; cs=cs" "n} else {cp++; ps=ps" "n}}
  printf "%d rows: closed+verified %d (%s ) · closed, verification pending %d (%s ) · open %d (%s ) — open by closer: human (%s ) · peer-session (%s ) · unit or wave (%s ) · ledger, overdue (%s )\n", t, cv, cs, cp, ps, o, os, h, p, u, l}'
```

Block 12, the negative tests — scratch copies of the two files, each broken one
way by the test itself, never by ambient tree state: a test that needs an open
row uses a synthetic one — the id after the table's last, `discharged by: —`, a
locator that runs `true` — appended to a base copy, and the other synthetic rows
take the ids after it, so neither discharging nor verifying a row, nor the
table's growth, nor the campaign's close breaks a test (a control requires the
base copy silent under the shape and set checks); five tests keep a literal
target by need — `m4.md` and `m5.md` edit row 1's `discharged by` line and its
locator, a row discharged for good; `m9.md` strips row 12's struck lines;
`m13.md` duplicates table id 20 onto 19; the un-struck-span test edits the
brief's `~~Moves in wave 1~~` — and `m18.md` edits the record's own count line,
which the floor keeps present; every test greps for a fragment of the line its
check prints — and a test whose scratch index edits or removes a tracked path
greps for its own row's line, since real rows read that path at HEAD and would
print the class fragment whether or not the edit applied. The check that must
catch each edit is run against the copy by extraction number (2 census, 3 shape,
4 set, 5 SHA, 6 walk, 7 struck, 8 provenance — a block inserted before any of
these renumbers the `run` calls, and the count line self-reports the breakage);
`run` rewrites only a block's `L=` and `B=` assignment lines, so block 2's
previous-revision reads through `$R` stay on the repository. The three tests for
block 8 and the two controls assert that their scratch edit applied; the
control's blob is hashed into a scratch object directory
(`GIT_OBJECT_DIRECTORY`) that the checks see through
`GIT_ALTERNATE_OBJECT_DIRECTORIES` — nothing in this section writes into the
repository; every negative test must fire and every control must hold:

````bash
L=.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md
B=.planning-handoffs/language-agnostic-study-lenses/TRACK-A-LAUNCH.md
T=$(mktemp -d); cp "$L" "$T/embody.md"; cp "$B" "$T/brief.md"
awk -v d="$T" '/^## Verification/{v=1;next} v&&/^## /{v=0} v&&/^```+bash$/{n++; g=1; next} /^```+$/{g=0} g{print > (d "/block-" n ".sh")}' "$L"
run() { sed "s#^L=.*#L=$T/$2#; s#^B=.*#B=$T/brief.md#" "$T/block-$1.sh" | bash 2>&1; }
passed=0; total=0
t() { total=$((total+1)); if [ -n "$2" ]; then passed=$((passed+1)); else case "$1" in *'(control)') echo "control did not hold: $1";; *) echo "negative test did not fire: $1";; esac; fi; }
o=$(( $(grep -oE '^\| [0-9]+' "$T/embody.md" | tr -d '| ' | sort -n | tail -1) + 1 ))
{ cat "$T/embody.md"; printf '| %s  | synthetic | `noted (synthetic)` | U6 | |\nrow %s · discharged by: —\nrow %s · locator: true → \n' "$o" "$o" "$o"; } > "$T/base.md"; t "a synthetic open row passes the shape and set checks (control)" "$(! cmp -s "$T/embody.md" "$T/base.md" && [ -z "$(run 3 base.md)$(run 4 base.md)" ] && echo silent)"
cp "$T/embody.md" "$T/m1.md"; printf 'row %s · discharged by: —\n' "$((o+1))" >> "$T/m1.md"; t "an evidence line without a table row" "$(run 3 m1.md | grep 'one surface')"
cp "$T/base.md" "$T/m2.md"; sed -i.bak "s/^row $o · discharged by: —\$/row $o · discharged by: — (note)/" "$T/m2.md"; t "a dash with trailing text" "$(run 3 m2.md | grep 'trailing')"
cp "$T/embody.md" "$T/m3.md"; printf '| %s  | synthetic | `noted (synthetic)` | U3x | |\nrow %s · discharged by: —\n' "$((o+2))" "$((o+2))" >> "$T/m3.md"; t "a closer off the set" "$(run 4 m3.md | grep 'closer off-set')"
cp "$T/embody.md" "$T/m4.md"; sed -i.bak 's/^row 1 · discharged by: 6a981589$/row 1 · discharged by: deadbeef/' "$T/m4.md"; t "an unresolved commit" "$(run 5 m4.md | grep UNRESOLVED)"
cp "$T/embody.md" "$T/m5.md"; sed -i.bak "s/grep -c '^R100' → 28$/grep -c '^R100' → 27/" "$T/m5.md"; t "a regressed locator on a discharged row" "$(run 6 m5.md | grep 'discharged): FAIL')"
cp "$T/brief.md" "$T/brief.keep"; sed -i.bak 's/~~Moves in wave 1~~/Moves in wave 1/' "$T/brief.md"; t "an un-struck span phrase" "$(run 7 embody.md | grep 'no span')"; cp "$T/brief.keep" "$T/brief.md"
mkdir -p "$T/objs"; blob=$(GIT_OBJECT_DIRECTORY="$T/objs" git hash-object -w "$T/base.md" | cut -c1-8); export GIT_ALTERNATE_OBJECT_DIRECTORIES="$T/objs"; cp "$T/base.md" "$T/m7c.md"; sed -i.bak -E "s/^(\| $o +\|.*\| [A-Za-z0-9:\/-]+ +\|) +\|$/\1 AR-5 #9 @ $blob |/" "$T/m7c.md"; c=$(run 8 m7c.md); t "a verified value with no edit stays silent (control)" "$(! cmp -s "$T/base.md" "$T/m7c.md" && [ -z "$c" ] && echo silent)"
cp "$T/m7c.md" "$T/m7.md"; sed -i.bak -E "s/^(row $o · discharged by: ).*$/\1edited/" "$T/m7.md"; t "an edited evidence line under a verified value" "$(! cmp -s "$T/m7c.md" "$T/m7.md" && run 8 m7.md | grep 'edited since')"
cp "$T/base.md" "$T/m8.md"; sed -i.bak -E "s/^(\| $o +\|.*\| [A-Za-z0-9:\/-]+ +\|) +\|$/\1 AR-5 #9 @ 00000000 |/" "$T/m8.md"; t "a verified blob that does not resolve" "$(! cmp -s "$T/base.md" "$T/m8.md" && run 8 m8.md | grep 'does not resolve')"
t "a verified value on an open row" "$(run 4 m7c.md | grep 'verified on an open row')"
cp "$(git rev-parse --git-path index)" "$T/index"; hb=$(printf 'x\n' | GIT_OBJECT_DIRECTORY="$T/objs" git hash-object -w --stdin); GIT_INDEX_FILE="$T/index" git update-index --add --cacheinfo "100644,$hb,zz/scratch-head.md"; GIT_INDEX_FILE="$T/index" git update-index --cacheinfo "100644,$hb,src/lib/study-lenses/README.md"; cp "$T/embody.md" "$T/m19.md"; printf 'row %s · locator: git show HEAD:src/lib/study-lenses/README.md | wc -l → 0\n' "$((o+5))" >> "$T/m19.md"; t "a HEAD read over a staged path whose index differs" "$(GIT_INDEX_FILE="$T/index" run 6 m19.md | grep "^row $((o+5)): HEAD read over src/lib/study-lenses/README.md prints differently")"
GIT_INDEX_FILE="$T/index" git update-index --force-remove -- src/lib/study-lenses/README.md; cp "$T/embody.md" "$T/m20.md"; printf 'row %s · locator: git grep -c zzz-never-matches HEAD -- src/lib/study-lenses/README.md | wc -l → 0\n' "$((o+6))" >> "$T/m20.md"; t "a HEAD read over a path the index no longer holds" "$(GIT_INDEX_FILE="$T/index" run 6 m20.md | grep "^row $((o+6)): reads HEAD over src/lib/study-lenses/README.md")"
cp "$T/embody.md" "$T/m21.md"; printf 'row %s · locator: git grep -c zzz-never-matches HEAD -- zz/scratch-head.md | wc -l → 0\n' "$((o+7))" >> "$T/m21.md"; t "a HEAD read over a path only the index holds" "$(GIT_INDEX_FILE="$T/index" run 6 m21.md | grep "^row $((o+7)): reads HEAD over zz/scratch-head.md")"
cp "$T/embody.md" "$T/m18.md"; sed -i.bak -E 's/^(block 12: .*controls: )[0-9]+( of [0-9]+ passed)/\10\2/' "$T/m18.md"; t "a record whose block 12 line is not N of N" "$(run 2 m18.md | grep 'not N of N')"
grep -v '^row 12 · struck ' "$T/embody.md" > "$T/m9.md"; t "row 12's struck lines deleted" "$(run 2 m9.md | grep 'struck tags parsed')"
sed 's/^```text$/```console/' "$T/embody.md" > "$T/m10.md"; t "the evidence fence relabelled" "$(run 2 m10.md | grep 'lines inside the evidence fence')"
grep -v "^row $o · discharged by: —\$" "$T/base.md" > "$T/m11.md"; t "a row with no discharged-by line" "$(run 3 m11.md | grep 'no discharged-by')"
grep -v "^row $o · locator: " "$T/base.md" > "$T/m12.md"; t "an open row with no locator" "$(run 3 m12.md | grep 'no locator')"
cp "$T/embody.md" "$T/m13.md"; sed -i.bak -E 's/^\| 20  \|/| 19  |/' "$T/m13.md"; t "a duplicated table id" "$(run 3 m13.md | grep 'duplicate')"
cp "$T/base.md" "$T/m14.md"; printf "row $o · discharged by: 6a981589\n" >> "$T/m14.md"; t "a second discharged-by line" "$(run 3 m14.md | grep 'more than one')"
cp "$T/embody.md" "$T/m15.md"; printf 'row %s · struck (span, Phase 0): not moved\n' "$((o+4))" >> "$T/m15.md"; t "a struck line outside row 12" "$(run 3 m15.md | grep 'outside row 12')"
cp "$T/embody.md" "$T/m16.md"; printf '| %s  | synthetic | `dropped (stale)` | ledger | |\nrow %s · discharged by: —\n' "$((o+3))" "$((o+3))" >> "$T/m16.md"; t "a dropped row without a dated ruling" "$(run 4 m16.md | grep 'dropped without')"
echo "negative tests and controls: $passed of $total passed"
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
block 1: renames: 137 M;1 R093;3 R096;2 R098;2 R099;28 R100; ¶ region:  ¶ brief links missing:  ¶ lifecycle in the JS README at 6a981589: 9 ¶ facts in the JS README at 6a981589: 32 ¶ roster in the JS README at 6a981589: 11 ¶ language in the JS README at 6a981589: 6 ¶ goal in the JS README at 6a981589: 0 ¶ embodiment module in the JS README at 6a981589: 0 ¶ phase spec in the JS README at 6a981589: 0 ¶ stage cause in the JS README at 6a981589: 0 ¶ opt-in in the JS README at 6a981589: 0 ¶ active embodiment in the JS README at 6a981589: 0 ¶ the brief's shell glossary: Glossary: _snippet, language (the registered record; field `lang` is its id), goal, embodiment, embodiment module, phase, phase spec, accessibility, stage, stage cause, facts, opt-in, active embodiment, roster_ ¶ files citing human rulings under embody at 6a981589: 10
block 2: (silent)
block 3: (silent)
block 4: (silent)
block 5: (silent)
block 6: (silent)
block 7: (silent)
block 8: (silent)
block 9: relative: languages/js/lenses/debug-props/types.ts languages/js/lib/questioning/quizzing/LOSS-LEDGER.md lenses/agent-lenses.concept.md ¶ bare: evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md ¶ absolute: .planning-handoffs/spellme/EMBODY-FLAGS.md START-HERE-paren-truth-followups.md spiralearn/frogramming-and-vibetoading/study-lenses.md spiralearn/welcome-to-frogramming/study-lenses.md README.md evaluators-deprecated/PHASE-1-HANDOFF.claude-delete-if-stale.md
block 10: ledgers/embody.md: Block 10, the paragraph-presence scan — every paragraph of
block 11: 211 rows: closed+verified 112 ( 1 2 3 4 5 10 11 12 14 16 17 18 19 20 21 23 30 31 38 39 40 41 42 43 44 45 46 47 48 49 59 60 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 115 116 117 118 119 123 124 125 126 127 128 130 133 134 136 138 140 141 142 143 144 145 146 150 151 152 154 158 161 162 163 165 167 168 171 172 175 190 193 ) · closed, verification pending 23 ( 55 131 137 139 157 164 166 169 170 177 181 188 194 195 196 197 198 199 200 201 202 203 204 ) · open 76 ( 6 7 8 9 13 15 22 24 25 26 27 28 29 32 33 34 35 36 37 50 51 52 53 54 56 57 58 61 62 63 64 65 66 67 68 69 87 112 113 114 120 121 122 129 132 135 147 148 149 153 155 156 159 160 173 174 176 178 179 180 182 183 184 185 186 187 189 191 192 205 206 207 208 209 210 211 ) — open by closer: human ( 6 8 9 87 129 132 149 153 155 159 160 179 180 189 191 211 ) · peer-session ( 120 121 122 147 156 187 ) · unit or wave ( 7 13 15 22 24 25 26 27 28 29 32 33 34 35 36 37 50 51 52 53 54 56 57 58 61 62 63 64 65 66 67 68 69 112 113 114 135 148 173 174 176 178 182 183 184 185 186 192 205 206 207 208 209 210 ) · ledger, overdue ( )
block 12: negative tests and controls: 23 of 23 passed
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
- **The launch brief's AR-1** (2026-09-17, reviewed as `claude-opus-5` [relayed:
  ar-5 #5 — `ar-1.md`'s frontmatter pins `opus`]) → PAUSE: five blockers, all on
  agent-authored design in the brief's join contract, applicability signature,
  evaluator spec, freeze ownership and proof slice — none on a human ruling.
  They stand in the brief under [§ Phase 0](../TRACK-A-LAUNCH.md#phase-0) as
  "Unit 1's AR-1 agenda", the human's to rule on before unit 1's 0.1, with the
  package-glossary scope question (row 21) beside them; the campaign plan and
  the handoff carry the agent's recommendation per item.
- **AR-5 #4** [relayed: ar-5 #4 — CONSIDER 80% over b8458e10 c9bb5bf0 6a981589
  e7b2ae27 9b506367 3f1daffe, reviewed as claude-fable-5-1, 2026-09-17; resolved
  by documented responses, its residue riding `71a8866e`] — recorded here
  because no body carries its verdict (AR-5 #5, concern 2).
- **AR-5 #5** [relayed: ar-5 #5 — CONSIDER 80% over b8458e10 c9bb5bf0 6a981589
  e7b2ae27 9b506367 3f1daffe 71a8866e, reviewed as claude-fable-5-1,
  2026-09-17]: nine concerns, resolved by `5a7a981b` (the AR-5 #n resolver finds
  it). The rows it read and whose discharge it re-derived carry
  `AR-5 #5 @ 0164f743` from this revision on — rows 1 2 3 4 5 10 11 16 18 19 21;
  row 12 is edited by concern 3 and waits for AR-5 #6. The tier of the first two
  ar-1 and ar-2 rounds of 2026-09-17 over this ledger's earlier shapes was not
  recorded by the session that ran them [relayed: the pre-flight session's plan
  file]; rounds #3–#6 are in `71a8866e`'s body.
- **The Plan-agent design pass over unit 1's session plan** (2026-09-17,
  read-only, on the session's own tier): eleven must-fix and fourteen should-fix
  findings, every one applied before the plan was approved — among them the
  index exception to the locator rule, the `(a tree state)` form for same-commit
  discharges, the arrow-free quoting rule for evidence lines, and the
  goal-resolution and distilling positions. Recorded because its report lives
  only in that session's transcript; unit 1's commit body summarises it.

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

### The revision after `71a8866e`

Built from
`git diff 71a8866e -- .planning-handoffs/language-agnostic-study-lenses` at unit
1's commit. In this ledger: the `locator` entry under
[§ Vocabulary](#vocabulary) and the matching sentence under
[§ Columns, dispositions, closers](#columns-dispositions-closers) gain the index
exception (a path inside the committing unit's own pathspec reads the copy being
committed), on the ground the campaign-directory exception already rests on —
unit 1 is the first commit that changes `src/` and this file together, and
without it the record could not be valid on both sides of the landing; the
[§ What this ledger is](#what-this-ledger-is) Out-of-scope sentence is widened
to the legacy `src/lib/embody/**` tree whole, with the reason (AR-5 #5, concern
8 — the sentence-only half of its either/or; block 9's sweep is unchanged); the
**AR-5 #n** vocabulary entry names `71a8866e` as #4's resolver and unit 1's
commit as #5's, and gains the rule that a round's resolving body opens with
verdict, certainty, SHA list and reviewed-as id and derives every published
number by running the published string; row 13's `ls-tree` locator becomes an
index read and gains a detail line; row 14 is discharged by the shell README's
rule, with the tolerance for the thirteen JS-era importers on its detail line
and two new locators (the HEAD-anchored importer count AR-5 #5 asked for, and
the README sentence); row 22's two tautological locators (both read `6a981589`)
are replaced by the diff-stat form AR-5 #5 asked for; row 23 is discharged by
rows 38–53, its two locators become index reads with the new counts and a third
counts the added heads; [§ Unit 1](#unit-1--the-shells-own-documents)'s "No rows
yet; the first is row 25" paragraph becomes the rows' lead paragraph (block 10
lists it); the same section's shared-glossary paragraph now says the shell heads
its entry _applicability_ with "opts in" as the verb (agenda item 6, the agent's
call), that _freeze exception_ joined the terms because the agenda's second item
was ruled as proposed, and that unit 1 opened the _Embodiment_ split as rows
30–33 while unit 2 discharges row 32 — replacing "fifteen with _freeze
exceptions_ if the agenda's second item is ruled as proposed" and "The three-way
split of _Embodiment_ (above) is the first of unit 2's rows"; the table and
evidence block for rows 25–59 are new; under
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists) thirteen
rulings of unit 1's session are recorded, "The five earlier scaffolding commits
… declared `AR-1 n/a, AR-2 n/a`" becomes "Four of the five … `3f1daffe` declared
them unruled" (AR-5 #5, concern 7), and the one-shot list gains "land it"
(concern 6); [§ Records of the reviews](#records-of-the-reviews) records the
brief's AR-1 as `claude-opus-5` (concern 9), AR-5 #4's verdict (concern 2), the
fifth round's, and the Plan-agent pass over unit 1's session plan; the
`verified` cell of rows 1 2 3 4 5 10 11 16 18 19 21 is back-filled
`AR-5 #5 @ 0164f743` (row 12, edited here for concern 3's brief sentence, waits
for AR-5 #6); block 10's pin moves from `3f1daffe` to `71a8866e`; the record is
re-recorded. In the brief: the top block gains one sentence scoping the struck
apparatus to Phase-0-binding sentences and citing the wave-1 pause ruling for
everything wave-bound (concern 3); a dated resumption block is added below it
(concern 5); the "Scope, not design" agenda bullet's three numbers carry their
locators and its AR-1 is recorded as `claude-opus-5` (concern 9). No sentence of
either file is dropped; the `human ruling` count in the region is unchanged.

After AR-1's first round over the shell README (PAUSE, three blockers, reviewed
as `claude-opus-5`; the human ruled A, B and C the same day): rows 60–68 are
added — the `65f00109` correction (60), the three `orchestrate/README.md`
entries the shell's terms touch (61–63), the phase-count-assuming caption types
(64), the barred-arm recommendation walk that falsifies the relayed note (65),
the level spine's no-embody-edge header (66), the asynchronous build's intake
consequences (67) and the learner-copy rule's home (68); the lead paragraph's
row range and counts move with them; three rulings join
[§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists). The shell
README's changes under that round are its own file's, outside this ledger's
scan, and unit 1's body enumerates them.

After AR-1's second round (CONSIDER, the same reviewer instance): clause 3 of
the shell README gains "always settles" and the overlapping-builds obligation,
its purity sentence is un-inverted, § Conformance says a spec module awaits
`build`, the resolved snippet is stated as a subtype whose `goal` key is always
present, and the _machine vocabulary_ entry names the data names of phases and
stages rather than the word; in this ledger the async ruling's agent reading is
un-inverted the same way, row 67's recorded count is corrected to the value the
published string prints against the index once the README is staged, and row 68
gains a detail line recording that the suite's import is lint-legal but
off-convention.

After AR-2 (CONSIDER, reviewed as claude-fable-5-1): the shell DOCS is rewritten
to four phases named as the README's courier moves, each with one owner, the
diagram's discard clause moved to the build edge and its decision made boolean,
six constraints added from the README's own clauses (phase names, the count of
phases, the consumer half of the guard round-trip, a stage is not a phase, two
snippets one subtype, loud versus graceful), the async ruling's caller
responsibilities listed under Out of scope, and two process-narrative slips
removed from the decisions; the README's rely-on list gains the consequence of a
rejecting build (the none branch, no second build) and stops prejudging row 56;
`types.ts` records the one limit on the consumer applicability and names the
thenable; the suite gains two rows; row 69 is added for the package sketch's
contradicted derive phase and embodiment node; the locator entry names the
shared-index limit; row 67 gains its detail line.

### The revision after `5a7a981b`

Built from
`git diff 5a7a981b -- .planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`,
and block 10 lists eight of its paragraphs (the file's opening paragraph,
[§ Verification](#verification)'s opening paragraph, the paragraph carrying the
acceptance test, and the descriptions of blocks 2, 4, 8, 10 and 12), every one
below. [§ Vocabulary](#vocabulary): the _negative test_ entry says a test greps
for a fragment of the line its check prints and so reports its own unapplied
edit, gains the _control_ (a legitimate edit that must stay silent, which
therefore asserts that its edit applied), and **OPEN** names blocks 4, 6 and 11
as the ones computing `open`.
[§ Columns, dispositions, closers](#columns-dispositions-closers): the
`verified` entry gains the rule that a back-fill lands only on a discharged row,
held by the set check. [§ Verification](#verification): the opening paragraph
says which refusal lives where; the acceptance test captures the driver's output
once and refuses any line from blocks 2–8 that is not `(silent)`, so a `FLOOR:`
line has no pasteable fixed point (measured before landing, on a working copy
with one negative test broken and restored afterwards: the record pasted twice —
first at 19 of 20, then with block 2's line — left the diff silent and the
acceptance test printing block 2's line and exiting 1); block 2 gains the record
floor (the block 12 line must read N of N), reads the previous revision through
`$R`, the repository path, and its description says both; block 4 gains the
check that a row whose `discharged by` is `—` carries no verified value, prints
`row n` on every line, and its description says so; blocks 5 and 11 gain an `L=`
line like the others; block 8's description names the synthetic open row and the
blob hashed outside the repository; block 10 matches each paragraph whole rather
than by its first sixty characters (through awk's `index`, since BSD `grep -F`
runs out of memory on an eight-kilobyte pattern), its pin moves `71a8866e` →
`5a7a981b` (the fence and the prose), and its description says so; block 12's
`run` rewrites only a block's `L=` and `B=` lines, the tests that need an open
row use a synthetic one on a base copy (the id after the table's last, with a
control that the base copy is silent under blocks 3 and 4), the other synthetic
rows take the ids after it, the three tests for block 8 use that row — two its
table line's `verified` cell, one its `discharged by` line — and assert their
edits (`cmp -s`), the control's blob goes to a scratch object directory that
`GIT_ALTERNATE_OBJECT_DIRECTORIES` makes visible, the two census tests grep the
lines their checks print, two tests are added — a verified value on an open row
(block 4) and a record whose block 12 line is not N of N (block 2) — the count
line reads `negative tests and controls: N of N passed` and a failing control is
announced as one, and its description is rewritten to say all of this; the
opening paragraph and [§ Vocabulary](#vocabulary)'s _acceptance test_ say what
the acceptance test refuses; the record is re-recorded at 20 of 20 with block
10's eight lines. Nothing else changes.

Cause: the three tests were pinned to literal row 1 against block 12's own rule
that a test breaks whichever row is open at the time or a synthetic one;
`5a7a981b`'s back-fill filled row 1's `verified` cell, the scratch edits matched
nothing, and block 8 stayed silent for the wrong reason — the control vacuously,
the unresolvable-blob test reported as not fired, its sibling fired against the
real blob rather than the scratch copy's. The class: a scratch edit that matches
nothing leaves a control silent and the control counts as fired — no test
asserted that its own edit applied. It landed because the acceptance test only
diffed a fresh run against the record and nothing failed on block 12's count
line: [§ Verification](#verification)'s "a line from blocks 2–8, or a lower
count from block 12, is a defect to fix before committing" was a reader's rule,
not a check. It is a check now, in the acceptance test's own output, which is
never pasted. The same class, found by the reviews of this revision before it
landed: `run` rewrote every occurrence of the ledger's path, so block 2 read
`HEAD:` of a scratch path and printed a `FLOOR:` line on every copy, which the
two census tests' `grep 'FLOOR'` accepted as their own; block 10's
sixty-character key listed nothing for a revision that reworded four
descriptions; and the first open row was ambient tree state that the campaign's
close would have emptied.

### The revision after `9851ca8a`

Built from
`git diff 9851ca8a -- .planning-handoffs/language-agnostic-study-lenses` at the
boundary code commit (2026-09-23, the session that resumes U2); block 10 lists
the pin sentence of block 10 itself (`28d580a5` → `9851ca8a`) and nothing else.
In this ledger: rows 157 and 194 discharged as a tree state, their locators
re-recorded over the commit's paths in the index and row 157's disposition
scoping the human's "yup" as row 202 does; row 137's two shared locators
re-recorded, which clears its `verified`; row 55's three index reads pinned to
the amendment that discharged it, `2f952636`, since `components` joins the array
it counted, which clears its `verified` too; a new section after § U0 with rows
203–211 — the two package documents' reworded sentences, AR-5 #6's unrowed facts
18–23, and the re-point rule's disagreement with the practice (row 211). No
paragraph of the brief changed and no check block of § Verification but block
10's pin, so `ar-2` did not fire over the ledger.

### The revision after `28d580a5`

Built from
`git diff 28d580a5 -- .planning-handoffs/language-agnostic-study-lenses` at the
fix of `AR-5 #8`'s findings (2026-09-23); block 10 lists the pin sentence of
block 10 itself (`a077d19e` → `28d580a5`) and § U0's leaves paragraph, whose
"fourth commit" became "third" and whose lowest-level reading is marked as the
agent's (row 196). In this ledger: the back-fill `AR-5 #8 @ f8752bbf` on 49
rows; rows 69, 131, 139, 153, 156, 164, 166, 169, 170, 173, 177, 179, 180, 181
and 201 edited (row 173 parked with row 69, row 170's locator re-authored); a
new subsection with rows 195–202; § Rulings' shelf bullet corrected (row 202)
and the gate-#2 answers recorded. No paragraph of the brief changed and no check
block of § Verification, so `ar-2` did not fire over the ledger.

### The revision after `a077d19e`

Built from
`git diff a077d19e -- .planning-handoffs/language-agnostic-study-lenses` at U0's
commit (2026-09-23); block 10 lists one paragraph, the pin sentence of block 10
itself (`f60023f8` → `a077d19e`). In this ledger: rows 23, 24, 94, 105, 132,
134, 139, 143, 153, 154 and 161 re-recorded against U0's amended documents; rows
130, 131, 133, 137, 139, 143, 154, 161 and 163 discharged or split; rows 113,
121, 122, 147, 156 and 157 gain details (the peers' answers of the day, the
shelf ruling's later form); row 162 pinned to `a077d19e`; a new § U0 subsection
with rows 164–194; § Rulings gains the two rulings of U0's third design review
and the telemetry ruling. No paragraph of the brief changed and no check block
of § Verification, so `ar-2` did not fire over the ledger.

### The revision after `f60023f8`

Built from
`git diff f60023f8 -- .planning-handoffs/language-agnostic-study-lenses` at the
twin's move (2026-09-23); block 10 lists one paragraph, the pin sentence of
block 10 itself (`c002c285` → `f60023f8`). In this ledger: row 158's commit-fact
locators pinned to `f60023f8`; a new § U0 subsection with rows 162–163 (the move
of the orchestrator's user twin to the package root; the twin's home and
inheritance, owed to U0's commit and to the human's DEV.md sentence). No
paragraph of the brief changed and no check block of § Verification, so `ar-2`
did not fire.

### The revision after `c002c285`

Built from
`git diff c002c285 -- .planning-handoffs/language-agnostic-study-lenses` at the
leaves-down commit (2026-09-23); block 10 lists one paragraph, the pin sentence
of block 10 itself (`63da8eee` → `c002c285`). In this ledger: the utils commit's
commit-fact rows 150–152 pinned to `c002c285`; a new subsection under § U0 with
rows 156–161 (Track B's React-free rule confirmed, the lexical shelf rule and
its owed encoding, the move of the two leaves down to the JavaScript evaluators'
shelf, DEV.md's now-stale sentence about them, the untracked Python directory,
the two re-pointed READMEs' own prose about the leaves — stale until U0's commit
rewords it); § Rulings gains the 2026-09-23 group. No paragraph of the brief
changed and no check block of § Verification, so `ar-2` did not fire.

### The revision after `63da8eee`

Built from
`git diff 63da8eee -- .planning-handoffs/language-agnostic-study-lenses` at U0's
utils commit (2026-09-23); block 10 lists one paragraph, the pin sentence of
block 10 itself (`39848359` → `63da8eee`). In this ledger: the rename's
commit-fact rows 140–142 pinned to `63da8eee`; § U0's introduction names the
session's third commit; rows 150–155 record the copy of `src/lib/utils/` into
the package's `lib/`, the specifier rewrite and the import lines eslint moved,
the `@utils` mentions that are not specifiers, the shelf inventory's missing
member and the copies' inherited lint debt. No paragraph of the brief changed
and no check block of § Verification, so `ar-2` did not fire.

### The revision after `39848359`

Built from
`git diff 39848359 -- .planning-handoffs/language-agnostic-study-lenses` at U0's
rename commit (2026-09-23), the session's first ledger-touching commit; block 10
lists two paragraphs: the brief's callout under § The unifying principle, whose
one line naming the shell README's post-transport path now reads
`contracts/embodiments/README.md` (row 141), and block 10's own pin sentence
(`2f952636` → `39848359`) — which had read "pinned (`01188bc4`" since
`ed5a3cbe`, a stale-revision sentence no check catches, corrected here. In this
ledger: rows 136 and 138 discharged by the commits they describe (AR-5 #7, C2),
row 138's index reads pinned to `39848359:DEV.md`; the `verified` back-fill
`AR-5 #7 @ 1be67ce5` onto rows 5 11 16 17 20 23 55 59 70–85 88–111 115–119
123–128 134 — row 86 excluded because this revision re-points its locators, so
it re-earns at AR-5 #8; rows 14, 31 and 67 re-pointed from `HEAD:` reads over
`contracts/embody/README.md` to index reads over the renamed path, printing the
same; row 86's two paths renamed likewise; row 13's detail and the 2026-09-19
ruling's parenthetical name the new path; § Rulings gains the four rulings of
2026-09-22 given at the U0 session's checkpoint and after it (the plan's
defaults accepted, a rewrite is a pivot, `contracts/embodiments/`, the utils
copy and the sandbox checkpoints); the new section § U0 opens rows 140–149 — the
rename, its re-points and re-wraps, the prose that still says "embody", the
corrected numbers in `e6417b7c`'s body, the governance amendment, C1's corrected
row for `ed5a3cbe`'s body, C4's ten dangling links, C5 and C6. No check block of
§ Verification changes, so `ar-2` does not fire.

### The revision after `2f952636`

Built from
`git diff 2f952636 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's second DEV.md amendment (2026-09-22); block 10 prints nothing
— its scan excludes fenced lines, so its own pin sentence (`ed5a3cbe` →
`2f952636`) is the one change outside the rows it never lists. In this ledger:
commit 11's commit-fact row 136 pinned to `2f952636`; rows 138–139 record the
convention's amendment and the documentation debt it measured; the two
2026-09-21 rulings the amendment homes (container READMEs; the notional machine
canon and the inheritance clause) gain the date their home was written in §
Rulings; block 10's pin → `2f952636`. No paragraph of the brief changed and no
check block of § Verification, so `ar-2` did not fire.

### The revision after `ed5a3cbe`

Built from
`git diff ed5a3cbe -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's first DEV.md amendment (2026-09-22); block 10 lists one
paragraph, the pin sentence of block 10 itself (`01188bc4` → `ed5a3cbe`). In
this ledger: row 55 discharged with its locator re-authored (the array is
`STUDY_LENSES_REGIONS`; the old array read as a pinned locator); rows 56, 66,
112, 113 and 114 gain the amendment's detail and an index read of the exception
list; row 23's three locators read `HEAD:` again; rows 136–137 record the two
tiers (exceptions keyed by leaf and consumer on ar-4's finding) and the absent
permanent test; rows 130–135 keep their `--cached` reads, as rows 76–121 do — an
index read over a path no commit stages is a HEAD read, and block 6's file-set
check proves it at every run. No paragraph of the brief changed and no check
block of § Verification, so `ar-2` did not fire.

### The revision after `01188bc4`

Built from
`git diff 01188bc4 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's authored follow-up (2026-09-22); block 10 lists one
paragraph, the pin sentence of block 10 itself (`6c21dc3a` → `01188bc4`). In
this ledger: commit 9's commit-fact rows 125–128 pinned to `01188bc4`; rows 76,
86, 94, 100 and 105 discharged by the documents the follow-up writes, each with
a re-authored locator over the new text; row 120's count excludes the container
README Track A wrote; rows 130–135 record the eleven container READMEs, the
package README's rewordings and glossary entries, the quarry citations that wait
on the human's deletion, the JavaScript-specific language the human found in
`contracts/` (the ruling of 2026-09-22, recorded in § Rulings), the losses of
`lib/README.md`'s first draft restored on ar-1's finding, and the evaluator
shelf's engine-typed `types.ts`. No paragraph of the brief changed and no check
block of § Verification, so `ar-2` did not fire.

### The revision after `6c21dc3a`

Built from
`git diff 6c21dc3a -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's ninth commit (2026-09-22); block 10 lists two paragraphs: the
sentence in § What this ledger is that names the legacy tree, which gains its
new name in a parenthesis, and block 10's own pin sentence (`71b4853b` →
`6c21dc3a`). In this ledger: commit 8's commit-fact rows 123–124 pinned to
`6c21dc3a`; row 20 discharged on the human's "both yes" — its eight links now
resolve into `src/lib/embody--deprecated/` — with its locator re-authored as an
index read; rows 125–129 record the rename, the re-points outside and inside the
other deprecated tree, the prettier set with the two prettier-ignore lines, and
a page's foreign lint debt. No paragraph of the brief changed and no check block
of § Verification, so `ar-2` did not fire.

### The revision after `71b4853b`

Built from
`git diff 71b4853b -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's eighth commit (2026-09-22); block 10 lists one paragraph, the
pin sentence of block 10 itself (`3c3f15b2` → `71b4853b`). In this ledger:
commit 7's commit-fact rows 115–119 pinned to `71b4853b`; row 5's living read
and row 76's re-pointed to `HEAD:`; rows 123–124 record the two byte-identical
moves. No paragraph of the brief changed and no check block of § Verification,
so `ar-2` did not fire.

### The revision after `3c3f15b2`

Built from
`git diff 3c3f15b2 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's seventh commit (2026-09-22); block 10 lists three paragraphs:
block 6's prose, which gains the sentences describing the walk's second check;
block 12's prose, which gains the rule that a negative test over an edited or
removed tracked path greps its own row; and block 10's own pin sentence
(`033dbeb9` → `3c3f15b2`). In this ledger: commit 6's commit-fact rows 107–111
pinned to `3c3f15b2`; its index reads over files this commit leaves alone
re-pointed to `HEAD:` (rows 7, 9, 14's third, 15, 17's second, 31, 66, 67, 86,
94, 100, 105, 112–114); row 5 re-authored over `languages/scm/lib/reading` with
its verified value blanked (a verified row over a file that moves cannot keep
its blob: block 8 would fire; AR-5 #7 re-earns it); row 76 re-pointed to the
index and its detail says the inventory now lists scheming too; **block 6's
two-sided walk gains a second check** — for every path a HEAD-reading locator
names inside the staged pathspec, the file set at HEAD must equal the file set
in the index, else the read is printed with both counts, because row 5's count
of zero was zero on both sides of the move and the comparison alone could not
see the path was gone; the form is ar-2's counter-proposal over this commit (the
first form tested one alphabetically-first file and missed a directory that lost
a file, a locator naming two paths and the new side of a rename) — and **block
12 gains two negative tests** (23 of 23; the first form's test passed with or
without its edit, since real rows read the removed path at HEAD — ar-2's
must-fix, so each greps its own row), which is why `ar-2` fired on this commit;
§ Vocabulary's locator entry gains the moved-path clause and the
presence-witness rule (list items, which block 10 skips); row 5 carries a
presence witness beside its zero; row 121's locator counts the inventory entries
rather than the re-pointed links, and row 122's reads HEAD rather than the
peers' working tree (ar-2's second must-fix); rows 115–122 record the three
moves, the re-points, the prettier set, the peers' prose left verbatim, Track
B's inventory README and the dated handoffs. No paragraph of the brief changed.

### The revision after `033dbeb9`

Built from
`git diff 033dbeb9 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's sixth commit (2026-09-22); block 10 lists one paragraph, the
pin sentence of block 10 itself (`dc970553` → `033dbeb9`, fence and prose). In
this ledger: commit 5's commit-fact rows 101–104 pinned to `033dbeb9`; the HEAD
reads over the four spines and the shelf README re-authored as index reads over
their new paths — rows 13 (its second locator now counts the vanished
directory), 14's third, 31, 66, 67, 86, 94 (a new pattern for its re-pointed
inventory links), 100, 105 — every one named by the two-sided walk; row 9
re-recorded and its detail says why DEV.md leaves its count; rows 106–114 record
the correction of `033dbeb9`'s body, the move of the spines and of the shelf
README, the re-points, the prettier set with the token-multiset proof, the
eslint reorders, and the three contract → language edges (closers U3, U4, U5).
Block 1's `region:` line is empty from this revision on — the record, not the
block. No paragraph of the brief changed and no check block of § Verification,
so `ar-2` did not fire.

### The revision after `dc970553`

Built from
`git diff dc970553 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's fifth commit (2026-09-22); block 10 lists one paragraph, the
pin sentence of block 10 itself (`5a709980` → `dc970553`, fence and prose). In
this ledger: commit 4's commit-fact rows 96–99 pinned to `dc970553`; row 100
re-pointed to `HEAD:`; rows 7, 15 and 17's second locator re-authored as index
reads over their files' new paths under `languages/js/lenses/` (the two-sided
walk named all three — a HEAD read over a file the commit moves prints nothing
once it lands — and row 15's line numbers are re-measured, 43 456 → 44 461,
after the re-wraps of the second and fourth commits); rows 14 and 17's first
keep the index; row 78 gains the detail that its dangling window closed here;
rows 101–105 record the move of the five machine lenses, the re-points (the mdx
`require()` line and `DEV.md:726` among them, `DEV.md` re-pointed by hand after
a formatting pass that was undone), the prettier set with the token-multiset
proof, the eslint reorders and the lens shelf's inventory README. No paragraph
of the brief changed and no block of § Verification, so `ar-2` did not fire.

### The revision after `5a709980`

Built from
`git diff 5a709980 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's fourth commit (2026-09-22); block 10 lists one paragraph, the
pin sentence of block 10 itself (`ed7f884a` → `5a709980`, fence and prose). In
this ledger: commit 3's commit-fact rows 89–93 and 95 pinned to `5a709980`; row
94's index reads re-pointed to `HEAD:`; rows 14 and 17 keep the index (their
sweep names `src/lib/study-lenses`); rows 15 and 37, HEAD reads over two files
this commit re-points, stay on HEAD because the two-sided walk shows both print
the same in the index; rows 96–100 record the move of the two levels with jej's
notional machine, the re-points (the two mdx `require()` lines and the
docusaurus comment among them), the prettier set with the
`<!-- prettier-ignore -->` line and the repaired token-multiset awk, the eslint
reorders and the level spine's prose. No paragraph of the brief changed and no
block of § Verification, so `ar-2` did not fire.

### The revision after `ed7f884a`

Built from
`git diff ed7f884a -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's third commit (2026-09-22); block 10 lists one paragraph, the
pin sentence of block 10 itself (`67f85e3d` → `ed7f884a`, fence and prose). In
this ledger: commit 2's index reads re-pointed to `HEAD:` (rows 6, 7, 8, 13,
14's third, 15, 16, 17's second, 22, 25–29, 31–37, 54, 56–58, 61–65, 67, 86;
rows 14 and 17's sweeps over `src/lib/study-lenses` keep the index, the
directory changes again) and its commit-fact rows 80–85 pinned to `ed7f884a`
(row 88 was pinned when written); rows 89–95 record the move of the five
JavaScript evaluator leaves and the two generic ones, the re-points, the
prettier set with the token-multiset proof, the eslint reorders (visible this
time, row 93), the shelf's inventory README and `.prettierignore`. No paragraph
of the brief changed and no block of § Verification, so `ar-2` did not fire.

### The revision after `67f85e3d`

Built from
`git diff 67f85e3d -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's second commit (2026-09-21); block 10 lists three paragraphs,
every one below. In this ledger: commit 1's living locators re-pointed to
`HEAD:` (row 20; row 16 stays an index read, its file changes again) and its
commit-fact rows 71–75 and 77–79 pinned to `67f85e3d` (row 76, a living fact,
reads `HEAD:`); the module's locators (rows 13, 25–29, 32–37, 54 and row 14's
second) re-authored over `languages/js/embodiments/js/` in the index, the shell
README's (rows 14, 31, 67) reading the index because the commit re-points its
links; rows 6, 8, 11, 16 re-authored likewise; eleven `git grep … HEAD` locators
over orchestrate, agent-lenses, debug-props and spellme files the commit
re-points (rows 6, 7, 15, 56, 57, 58, 61–65) read the index, their values
unchanged — the HEAD-read rule applied by effect, not by spelling (row 88 and §
Vocabulary's _locator_ entry); row 5's
`git grep … HEAD -- lib/scheming/reading`, a directory the commit's four Track B
links sit under, is the one listed-and-invariant read left on HEAD (its row
carries a verified value; the two-sided walk discharges it by value — ar-2 C1);
row 17 discharged on the human's "both yes"; row 22 re-authored with two
exact-fact locators (row 88; ar-2 C4); rows 80–88 record the move, the
re-points, the prettier set, the eslint reorder, the brief's two links, the
ruled LOSS-LEDGER edit, the shell's `js/` prose, the quarry's `danger/` and the
correction; block 6 gains the two-sided walk as its second loop and its prose
the paragraph that describes it (the first block-10 line; ar-2's
counter-proposal 1), block 12 the walk's negative test (21 of 21); block 9's
three `grep -v 'embody/js/'` filters dropped, its bare sweep admitting
`embody/js/<file>` (ar-2 C3), and its description says why (the second block-10
line; `ar-2` by trigger); block 10's pin `28af8555` → `67f85e3d` in the fence
and the prose (the third line); § Vocabulary's _unit_ entry gains `U0` (ar-2
C5); § Vocabulary's _the layout transport_ and _locator_ entries gain a sentence
each (list items, which block 10 skips). No paragraph of the brief changed: its
two links are re-pointed (row 84) and prettier re-wrapped nine lines, which
block 10 cannot see.

### The revision after `28af8555`

Built from
`git diff 28af8555 -- .planning-handoffs/language-agnostic-study-lenses` at the
layout transport's first commit (2026-09-21), the first ledger-touching commit
after `28af8555`; block 10 lists four paragraphs, every one below. In this
ledger: [§ Rulings](#rulings-recorded-here-until-their-end-state-home-exists)
gains every ruling of 2026-09-19, 2026-09-20 and 2026-09-21 (the `source`
station and the machine-vocabulary fix; gate #1 and unit 2's four design
rulings; the layout, `contracts/`, text and machine lenses, `languages/<id>/`
and `embodiments/`, the deprecated trees, translations and telemetry, the
notional-machine canon and projections, container READMEs, the two-tier Phase 0,
ultracode, and the rulings on the Plan-agent pass's questions — each in the
human's words where they typed any). AR-5 #6's agenda (the campaign plan's
RESUMPTION POINT, concerns 1–15) lands: row 70 corrects `5a7a981b`'s body and
the **AR-5 #n** vocabulary entry names `5a7a981b` as #5's resolver and dates the
opening-line rule from #6 on (concerns 1, 15); "seven lines" → "eight lines" in
the subsection above (concern 2); the brief gains three callouts — under § The
unifying principle and § The join contract pointing at the shell README as the
present-tense home (concern 3, the counter-proposal; the root cause was unit 1's
"add no `~~` span" authoring rule, which kept row 12's span count at 15 and left
the falsified design sentences unstruck — the callout form keeps the count at
15), and under § Scope boundary citing the 2026-09-21 governance ruling — with
three `struck (callout, …)` lines on row 12 (its struck-tag count 21 → 24, which
is why row 59's third locator is re-recorded and **row 59 could not take its
back-fill**: a row edited and back-filled together trips the provenance check;
it re-earns at AR-5 #7); the 24 `git show :` locators of rows 14 23 31 38–53 67
read `HEAD:` (concern 4), and the _locator_ entry gains the standing procedure —
a landing commit's own-pathspec locators read the index, the next ledger touch
re-points them; rows 30 and 60 are back-filled `AR-5 #6 @ bebfdddf`; the
join-contract clause numbers in § Rulings and row 67's baseline are qualified by
both numberings (concern 5); row 23 is discharged by rows 38–49 (concern 6); the
two stale "this revision" pointers in § Rulings and § Records name `5a7a981b`
(concern 15). Block 9's three sweeps read the index (`--cached`, the path in
field 1) so the record holds on both sides of a commit that moves files, and its
description says so (the first block-10 line); block 10's pin moves `5a7a981b` →
`28af8555` in the fence and the prose (the second line); the subsection above
changed one word (the third line). Row 16 is split into a HEAD read over the two
orchestrate files (3) and an index read over the moved scanning README (2),
`verified` blanked; row 20 is split the same way (local-llm 2 at `HEAD`,
loop-guard 6 in the index) and gains its detail line. The new section
[§ The layout transport](#the-layout-transport-2026-09-21) opens rows 70–77. In
the brief: the resumption block's discovery command is corrected and the list
gains `65f00109` and `28af8555` (concern 12 — the fourth block-10 line); no
other sentence of either file is dropped. Block 9's recorded sets change by path
only: `lib/loop-guard/README.md`, `lib/questioning/quizzing/LOSS-LEDGER.md` and
`lib/scoping/{DOCS.md,types.ts}` now read under `languages/js/lib/`, the files
rows 17 and 20 name. After `ar-2` (CONSIDER 75%) and `ar-4` (PAUSE 90%, resolved
by patch-in-place on the human's word) over this revision before it landed: the
standing sentence "`lib/scheming/` is never edited" in
[§ What this ledger is](#what-this-ledger-is) is superseded in place, dated;
[§ Vocabulary](#vocabulary) gains **the layout transport** and the _locator_
entry's procedure sentence becomes the rule "a path the commit changes reads the
index; commit-fact rows pin to the landed SHA at the next touch and never move";
the transport section's intro states the `ar-2`-by-trigger rule and the
resolver's strong rule; rows 16 and 20 are un-split into one index read each
(their earlier split read a rule with three readings); row 20's item line
numbers are noted as the baseline's; rows 17 and 20 carry the 2026-09-21 ruling
in their disposition cells; row 59's second and third locators are pinned to
`71a8866e` (15, 21) with a detail line; row 70's third locator counts the
verdict line over the whole body; row 71 quotes the human's full sentence, now
in § Rulings; row 72 records the five self-titled link labels hand-corrected and
the fixture count (5 of 8); row 73 records both sides of the word diff and 49
files (two spellme documents the first prettier pass missed); row 77 carries the
ruled exception for its line 28; rows 78 (the quiz record's link, dangling until
commit 5) and 79 (the `eslint --fix` import move) are opened; block 9's
description names the human's pending deletion. The paragraph-presence lines
this adds: the opening-section sentence and block 9's description again.
