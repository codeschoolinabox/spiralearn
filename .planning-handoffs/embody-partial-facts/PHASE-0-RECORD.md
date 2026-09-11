<!-- cspell:ignore spellme failable unbuilt -->

# embody partial facts — Phase 0 campaign record

Executed 2026-09-01/02 by a Fable session from [`BRIEF.md`](./BRIEF.md). **Phase
0 only; Phase 1 is a separate session and had NOT been approved when this record
was written.** The rulings below are all recorded in the documents they govern
(dated `(human ruling …)` parentheticals in `src/lib/study-lenses/embody/`) —
this record is the campaign narrative, not the rulings' home.

## Rulings taken (all human, live in-session)

| Date       | Ruling                                                                                                                                                                                          | Recorded in                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 2026-09-01 | Consumer = the whole future lens roster ("complete facts"), each publication justified per consumer need                                                                                        | README § Failure grammar; DOCS fact-admission constraint |
| 2026-09-01 | Invented AST admissible only as a labeled, separate account (the recovered tree)                                                                                                                | README § Failure grammar + glossary                      |
| 2026-09-01 | ceremony: full · twin-doc: machine + data (this unit authored the data twin — the repo's first, `data-model.md`)                                                                                | commit bodies' settings lines; data twin header          |
| 2026-09-01 | A partial stage stays `ok: false`; prefix publishes input elements too (bounded)                                                                                                                | README § Failure grammar + glossary                      |
| 2026-09-01 | **The same-key design** (human's own counter-proposal): failure arms carry `value` under the success arm's name; entwined account included; environment account included with invention markers | README § Failure grammar; DOCS E10; types.ts             |
| 2026-09-01 | One derivation pass **per instrument** (amends "nothing parses the same source twice"); prospective consumers recorded; bounding **by slicing** at the account's extent (leaf untouched)        | DOCS § Structural constraints; README § Level-blind      |
| 2026-09-02 | Recovered binding's `parenSpans` = the reader's own record; **absence is silence**, never assertion                                                                                             | README glossary § paren span; data twin; types.ts        |
| 2026-09-02 | Accounts **permanently optional** — the `undefined` at a skipped narrowing is the standing guard; the tightening idea is struck                                                                 | README § Failure grammar; data twin § Illegal states     |

## AR history

- **AR-1** (registered `ar-1`, opus tier), three rounds over README + both
  twins: **PAUSE** (4 human items — one-pass conflict, consumers, identity,
  bounding — all ruled) → **PAUSE** (2 human items — paren record, optionality —
  ruled; 6 editorial fixes N1/N2/N5–N8 applied) → **CONSIDER** (R1–R5 folded;
  responses in `f67a7891`'s body).
- **AR-2** (registered `ar-2`), one round over the amended DOCS/types/tests:
  **CONSIDER** — C1 (recovered-only qualifier in step 1, re-verified against the
  README after amending), C2 (`AstDerivation` transport retyped
  `StageSuccess<Program> | AstFailure`; stale record docstring corrected), C3
  (E7 and its constraint cross-reference E10), C4 (below), C5 (invention rows
  assert tree membership by walk), C6 (empty-prefix extent = 0, stated and
  row-pinned). All applied before the closing commit.
- **AR-5**: see the closing commit's body.

## ⚠ Hypothesis rows (AR-2 C4) — read before un-skipping

Tests carry no comments in this repo, so the markers live here. Four rows in
`tests/failure-accounts.test.ts` depend on **uninstalled acorn-loose**
specifics; a red row after install is read as _hypothesis falsified — adjust the
fixture_, never as _contract broken_:

- `'an environment element resting on invention is marked'` — the strongest
  hypothesis: assumes loose invents a dummy expression for `const x = ;`'s
  missing initializer AND eslint-scope records a reference on it.
- `'a program that lexes but does not parse carries a recovered tree'`,
  `'the invented nodes are enumerated exactly when the tree is published'`,
  `'every enumerated invention is a node of the recovered tree itself'` —
  near-certain loose behaviors, loose-specific nonetheless.

The token-prefix rows are NOT hypotheses — acorn is installed and its failure
points are settled.

## Phase-1 pointers (none started)

1. **Install `acorn-loose`** (approved, human ruling 2026-08-27, recorded at
   `../spellme/PHASE-1.md` § Deferred). Verify dummy-node detectability (the
   `invented` enumeration's feasibility) before wiring; verify whether loose
   supports `preserveParens` — if not, the reader's paren record is empty, which
   the absence-as-silence ruling makes honest.
2. **The `Array.from` drain** (AR-1 concern 14, recorded verbatim): the prefix
   is not recoverable from the current drain — when the tokenizer throws,
   `Array.from`'s internal array is discarded; only `comments` survives.
   Replacing it re-opens the Docusaurus/Babel loose-mode spread hazard the
   file's own comment records ("no test in this repo's harness can see it … only
   the bundled site does") — whatever replaces it must be checked against a real
   Docusaurus build.
3. **Loud-report wording**: `derive-environment.ts`'s "threw over a valid tree —
   broken embody invariant" and `derive-entwined.ts`'s span guard must not fire
   machine-invariant wording over a recovered tree (README § Failure grammar's
   cause.stage rule; AR-1 N2).
4. **Bounding by slicing**: `source.slice(0, extent)` + the prefix's own arrays
   into the UNCHANGED scanning leaf; extent = max(last token end, last comment
   end). No lib/scanning reshape is needed (AR-1 counter-proposal A, adopted
   2026-09-01).
5. **Un-skip one row at a time, ZOMBIES order, AR-3 on each** — hypothesis rows
   above carry their own reading.
6. **cspell**: inoperable during this campaign [measured 2026-09-02:
   `cspell.json` tracked at HEAD but deleted UNSTAGED in the working tree
   mid-session by a peer; no declared dep; no binary in `node_modules/.bin`] —
   the BRIEF's cspell checkpoint line is stale; per-file gates were prettier +
   markdownlint from the repo root. Re-check the state at Phase-1 start.
7. **Retype the deriver signatures when wiring** (AR-5 concern 5):
   `derive-entwined.ts` and `derive-environment.ts` still take
   `ast: FactStage<Program>`, which compiles (AstFailure is assignable) but
   erases `invented` — retype to `StageSuccess<Program> | AstFailure` in the
   increment that reads the recovered account.
8. **A degradation row is deliberately absent** (AR-5 concern 7): no skipped row
   pins "defect while deriving an account → member absent, cause kept" — left to
   the per-un-skip AR-3s, chosen rather than missed. **DISCHARGED 2026-09-09
   (follow-ons item C)**: the environment account's defect path is pinned at
   `10f5e676` (six rows — the recovered-arm catch's degradation trio plus the
   previously-untested `entwined.ok` guard disjunct, fabricated inputs, no
   module mock), and the entwined account's at `197b38a9` (red-first: a walk
   throw over the recovered tree PROPAGATED out of `deriveEntwined` before the
   increment — the catch now degrades the account alone, cause kept by identity,
   distinct wording 'the walk threw over the recovered tree'). The tokens and
   ast halves were already row-covered (`derive-tokens-defect`,
   `derive-ast-defect`). ⚠ NEW HUMAN ITEM surfaced by both H2 reviewers,
   deliberately NOT fixed (outside this pointer's ruled scope): the MACHINE
   arm's own `entwineTree` call has the symmetric gap — no catch over a valid
   tree, while README § Failure grammar promises a loud report and data-model.md
   § Invariants says machine-arm violations are runtime-guarded; only the span
   check guards today, and `deriveEnvironment` catches on BOTH arms. Needs a
   ruling; proposed as its own increment. **RULED AND DISCHARGED 2026-09-10**
   (human ruling 2026-09-10, live): the machine-arm catch landed red-first at
   `24aae02b` — toStageCause-originated 'entwined' cause, the deriveEnvironment
   machine-catch twin, nine-row battery including the positive-prefix wording
   discriminator ('the walk threw over a valid tree') that separates all three
   of the function's report paths. README's promise is now true of the code.
9. **Zero-dummy boundary row deliberately absent** (S2 B3 AR-3 concern 3,
   2026-09-03): `foo(1,2` throws under acorn yet recovers under loose with ZERO
   dummy nodes [measured: the B3 reviewer's live probe] — a recovered tree with
   an empty `invented` is a legal, reachable state no row pins. Candidate
   boundary row for a later increment; not landed at B3, recorded so it is not
   lost. Probe re-confirmed 2026-09-09 [measured: this session's live
   `loose.parse` + `isDummy` walk]: `foo(1,2` recovers spanning [0,7) with zero
   inventions; the row lands in the follow-ons session's item C. **DISCHARGED
   2026-09-09** at `c4c2eca4`: three rows pin the boundary — empty enumeration
   present (not absent), both accounts still derive, zero marked references —
   with the marker-family Zero rows for definitions and variables following at
   `6dc6dec7`/`6255d2fb` over the def-bearing fixture `const a = 1; foo(1,2`
   (probed: one definition, zero dummies — the def-less `foo(1,2` would have
   made those rows vacuous).
10. **Invention-marker carries from C6** (S2 C6 AR-3/AR-4, 2026-09-09): only the
    ScopeReference marker is implemented and pinned (the discriminating fixture
    `const x = ; y;` — three references, exactly one marked — plus the
    machine-path never-marks pin). Deliberately absent, each needing its own
    discriminating fixture before it lands: (a) the Many-marked case
    (`const x = ; const y = ;` → two marked references); (b) the ScopeDefinition
    / ScopeVariable / Scope markers — each with a feasibility probe first (can
    loose invent a declaration id or a scope-introducing block at all?
    candidates `const = 5`, `function () {`) — feasibility now CONFIRMED for the
    definition/variable cases [relayed 2026-09-09: the S2 AR-5 reviewer's
    probes: `const = 5` → loose invents the declarator id, an Identifier `✖`
    with isDummy true; `function () {}` → invented function id; the
    scope-introducer case still needs its own probe], so the unmarked-definition
    state is REACHABLE today (`embody('const = 5')` publishes
    definition/variable elements resting on invention unmarked; no consumer
    reads the environment account yet) — and the definition marker must pin
    WHICH node field keys it (`name` vs `node`). Recorded so they are not lost;
    recovered-arm parenSpans and token/comment tie coverage rides the same open
    list (C4's carry), as does failure-arm freeze coverage for the entwined and
    environment accounts (C7's AR-3 concern 4, 2026-09-09 — the tokens and ast
    accounts are now pinned element-deep; those two arms have none).
    **Follow-ons item-C findings (2026-09-09)** [measured: live acorn-loose
    8.5.2 + eslint-scope probes this session]: (a) the campaign AR-5's minor-3
    candidate (the prefix freezes with its arm) was ALREADY DISCHARGED at
    `2dd57b22` — the 'a failing prefix freezes its own token while the singleton
    type stays untouched' row plus index.test.ts's 'a failing prefix leaves
    acorn token types unfrozen' — do not duplicate it. (b) The scope-introducer
    probe is ANSWERED NEGATIVE: a ten-shape sweep (`function () {`, `if (x`,
    `{ let x = 1;`, `class {`, `class extends { }`, a bare `x =>`,
    `try { } catch`, `switch (x`, `with (x`, `for (const of y) {}`) invents only
    zero-width Identifiers, never a scope-introducing node, and the type-level
    argument closes the door: the reader's two invention shapes
    (Identifier/Literal — notional-machine.md § The recovering reader) can never
    be a scope's `block` node, so `invented.has(scope.block)` is unsatisfiable
    today. The `Scope` element's `invented` field stays declared but
    unstampable, and no Scope-marker implementation lands (the C6
    no-discriminating-fixture precedent). (c) Fixture numbers for the marker
    rows: `const x = ; const y = ;` → eslint-scope records four references,
    exactly two on dummies; `const = 5` → the Definition's `name` IS the dummy
    Identifier while its `node` (the declarator) is real — name-keying is the
    discriminating direction, and the reverse divergence (name real, node
    invented) is unreachable under the two-shape model, since a Definition's
    `node` is never an Identifier or Literal. (d) The ScopeVariable doc's
    "resolves through" leg is extensionally entangled with its identifiers leg:
    `✖` (U+2716, category So) is not ID_Start/ID_Continue, so no real source
    introduces a variable a marked reference could resolve to — any variable
    reached through a marked reference is itself dummy-introduced, and the
    identifiers leg subsumes the disjunction today. **DISCHARGED 2026-09-09
    (follow-ons item C)**: (a) the Many-marked case landed at `41fc5b40` (count
    AND the membership-identity row — marked identifiers ARE members of the
    enumeration); the C4 carry landed as recovered-arm parenSpans (`95b81b5f` —
    content, freeze, and the two-pair fixture whose second pair wraps the
    expression resting on the invention), token ties (`422097bf` — count,
    declarator containment, identity) and comment ties (`2a1a5f1c` — count,
    containment, sibling exclusion, identity, chain edge); the C7 carry landed
    element-deep at `3932f19a` (entwined) and `322ff983` (environment: variable,
    definition, reference depths). (b) The definition marker landed at
    `6dc6dec7` — NAME-keyed, with the node-descendant-keying killer and the
    import-Literal silence row — and the variable marker at `6255d2fb` —
    identifiers leg only, OPTION 3: the resolves-through leg is EMPIRICALLY
    unforceable [measured: the raising AR-3's live probe — the dummy read in
    `const x = ;` resolves to nothing], so the stamp comment carries the
    entanglement and no untestable branch shipped. The Scope marker stays
    unstampable per (b) above. ⚠ NEW HUMAN ITEM (I3 AR-4 minor 1): types.ts's
    `ScopeVariable` doc still says "or resolves through" — it now overclaims
    relative to the coded identifiers leg, and nothing forces a future
    invented-shape change in `derive-ast.ts` to re-litigate the closure
    argument. Options proposed: narrow the doc sentence (types.ts is locked
    contract surface — human edit), or add a shape-closure guard test to
    derive-ast coverage that fails loudly if a third invented shape or a
    differently-spelled dummy ever lands. **RULED AND DISCHARGED 2026-09-10**
    (human ruling 2026-09-10, live: BOTH options): the shape-closure guard
    landed at `fbc883db` (five rows over acorn-loose's own dummyNode
    end-equals-start invariant — an independent oracle, not a predicate mirror —
    with the fixture-scoped boundary control: a valid template's real zero-width
    TemplateElement is never enumerated), and the doc narrowing at `baa7fa4c`
    (introduced-by only, the subsumption parenthetical, both dated ruling
    parentheticals; the two ordinary comment surfaces tense-fixed with it). ⚠
    TWO IMMUTABLE-BODY CLAIM CORRECTIONS (J-batch AR-5, 2026-09-10; the de2c0fc8
    precedent — never amend, correct here): (1) `baa7fa4c`'s body says the
    2026-09-10 ruling grep "hits exactly this line" — TRUE only scoped to embody
    (`git grep 'human ruling 2026-09-10' -- src/lib/study-lenses/embody/` →
    types.ts alone); the UNSCOPED run hits nine lines, because the concurrent
    evaluators campaign landed the same dated string in seven of its files
    minutes before the body froze — the shared-worktree counting trap, again.
    (2) `fbc883db`'s body relays "24 call sites" under a [measured:] tag — the
    AR-5's own recount is 23 call occurrences (19 dummyIdent + 4 dummyString) in
    acorn-loose@8.5.2, and the number was the J2 AR-4's measurement, not the
    author's; the oracle argument it decorates (dummyNode end = start,
    Identifier/Literal only) is intact and was verified by both reviewers
    independently.
11. **The machine twin owes its recovering-reader section** (S2 AR-5 concern 1,
    2026-09-09): `notional-machine.md` § When the scanner stops says the reader
    "is not installed; … it owes its own section of this document when it is —
    extension, not inheritance", and the README glossary records the same debt.
    Since B1 (`870c8f34`) the reader IS installed and operating — the owed
    section's trigger has fired, and the twin's "not installed" sentence is now
    false of the tree. The twin edit itself is HUMAN-GATED (a Phase-0 artifact;
    the C5 precedent): recorded here so the debt is tracked, flagged to the
    human in the session report. **DISCHARGED 2026-09-09** — the human approved
    the edit; `notional-machine.md` gained § The recovering reader [read:
    notional-machine.md § The recovering reader] (the bounded model: runs only
    between a tokens success and a parse failure, two zero-width invention
    shapes, never stops short, its paren record its own), the stale 'not
    installed' sentence now points there, and the README glossary's parallel
    debt parenthetical updated with it. The C5-flagged data-model wording was
    approved and landed in the same commit [read: data-model.md § Invariants,
    the carry-chain and one-account bullets]: the carry chain extended to
    `environment`, and the one-account invariant now states the single-gate rule
    (the environment's reading derives exactly when the recovered binding is
    present).

12. **The scanning leaf's `Array.from(tokens.keys())` is an unanswered bundle
    question** (drain-guard AR-3 concern 5, 2026-09-09):
    `lib/scanning/derive-input-elements.ts` calls `Array.from` over an
    Array-iterator with no `.length`, reachable from both arms of
    `deriveTokens`. The S1 A3 bundle inspection verified only the tokenizer
    drain's compiled form — nothing confirms or rules out loose mode mishandling
    `Array.from` over a non-array-like iterable generally. The drain guard is
    deliberately file-scoped to `derive-tokens.ts` and cannot see it. OPEN:
    point the A3-style 🔍 bundle inspection at this call and record the answer
    either way; proposed to the human, not silently closed. The guard's own
    recorded limits: string-literal/block-comment stripper blind spot (named in
    the guard's header); one exotic for-of residual — a default-valued
    destructure in the for-head evades the regex, judged non-blocking by the
    raising reviewer, and the guard is source-form — the compiled defect stays
    invisible to this harness by construction, so a DOCS data-flow bullet is
    honestly n/a for it. **ANSWERED 2026-09-09 — NO HAZARD** [measured this
    session: the A3-style 🔍 over a fresh `npm run build` (exit 0); freshness
    guaranteed by a pre-build mtime marker (21:07:51Z), which every matched
    chunk postdates (21:08:19Z) — the stale Sep-2 `build/` superseded, and the
    build ran over a dirty shared worktree with `derive-input-elements.ts`
    itself clean at HEAD]: the durable anchor `deriveInputElements needs`
    matches exactly three chunks — `build/assets/js/17896441.5f611e1c.js`,
    `1f391b9e.c8675feb.js`, `44c3c0f5.6e19c0f3.js` — and in ALL three the call
    compiles verbatim as `var e=Array.from(n.keys())`, a plain untransformed
    method call 113 characters after the anchor, its result sliced per span
    (`tokenIndices:e.slice(t,r)`); no `[].concat(` and no
    indexed-loop-over-a-non-array at the site. Counts taken with
    `grep -o … | wc -l` because a minified chunk is one line and `grep -c`
    saturates at 1: anchor = 1 and `.keys()` = 1 in each chunk, so the inspected
    site is the only candidate. Loose mode rewrites iteration syntax (spread,
    `for…of`) — a plain call has no compilation class, the same argument that
    ruled the drain's `getToken()` loop, and the measurement confirms no rewrite
    occurred. The leaf stays untouched; nothing to fix.

## Where the BRIEF's short-circuit enumeration was discharged (AR-5 concern 3)

`f67a7891`'s body carried "the short-circuit-site enumeration" to 0.3. It was
discharged in substance rather than as a list: the sites are unchanged by the
account design — `deriveAst` gates `!tokens.ok`; `deriveEntwined` gates
`!tokens.ok` and `!ast.ok`; `deriveEnvironment` gates `!ast.ok` and
`!entwined.ok`; `deriveAccessibility` bars `ast` on `!facts.tokens.ok` and both
trailing phases on `!facts.entwined.ok` [read this session: each file's guard
clauses] — because accounts ride failure arms and `ok: false` still
discriminates at every site (the AR-1 round-2 reviewer re-derived the same
conclusion independently). DOCS § Execution phases step 1 states the flow rule
the sites implement, and the three "a tokens failure publishes no …" rows in
`tests/failure-accounts.test.ts` pin three of the sites' behavior — the fourth
site (`deriveAccessibility`) is pinned by the row "phase accessibility is
unchanged by an account" under its own title. (Corrected 2026-09-02 at Phase-1
launch: this paragraph originally counted four rows under the "publishes no"
title; measured
`grep -c "a tokens failure publishes no" tests/failure-accounts.test.ts` → 3.
The discharge argument is unchanged — all four sites are pinned.) Phase 1
re-verifies per increment at AR-3.

## Out-of-scope confirmations (Phase 0)

- `spellme` untouched; evaluators untouched; no lens built; no dependency
  installed; `DOCS.md`/`types.ts` changes were this Phase-0's contract work
  under the human's rulings, with AR-1/AR-2 run and resolved.

## Phase-1 session 1 notes (2026-09-02, cluster A closed)

Written at the cluster-A close by the executing session; the commit bodies are
the full record — **16 campaign commits, the explicit list `91718a0f` `8b56b0ed`
`4822a514` `04746915` `77996a32` `78a4efcf` `23c5b3e9` `cd7c3191` `a7c82c54`
`67d8ac6c` `93b5d18b` `0a91568a` `72261473` `190a494e` `a2143997` `81cf9157`
(the last a corrective commit landed after these notes were first written,
resolving the S1 AR-5 PAUSE; appended 2026-09-03 at the S2 open), never a git
range** (a range `x..y` excludes its left endpoint, and foreign commits from
concurrent sessions interleave on `main` — running the earlier revision's
published `91718a0f..190a494e` returns a wrong set whose count matched by
coincidence). Three findings promised "to the campaign record at close":

- **The drain is acorn's `getToken()` loop, not `for…of`** (A3, AR-3
  counter-proposal adopted): plain method calls have no loose-mode compilation
  class, eliminating the Docusaurus wrap-hazard by construction. Verified
  against the built bundle at A3's 🔍. FOLLOW-ON (unbuilt): a durable grep-based
  CI guard for the iteration-hazard class over tokenizer call sites, so a future
  edit trips a gate instead of relying on the WHY comment.
- **Between A2 and A8 the extent formula rode on review alone, not a red test**
  (A6 C(b)): the front-load departure was named at A2, but A8's AR-3 then
  measured that `.end`-only assertions are undershoot-insensitive — even
  `extent = 0` passed all then-live rows. Resolution: the three text-join rows
  (A8, `93b5d18b`) now force the formula; the A8/JOIN-1 pair over one fixture
  must never be pruned as "redundant" (the vacuity would silently reopen).
- **freezeExceptions widened at A3** (`index.ts`): token-type singletons
  excepted from whichever arm publishes tokens; pinned by an embody()-path row
  in `tests/index.test.ts`.

S2 added-row candidate (AR-5 minor 3): no live row pins that the token prefix's
own objects freeze WITH their arm — the pin row covers only the token-type
exception, and the banked "accounts freeze with their arms" row pins the ast
arm. Cheap `Object.isFrozen` row over a failing prefix's value via `embody()`,
under the standing added-rows ruling.
