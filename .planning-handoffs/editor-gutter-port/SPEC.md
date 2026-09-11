<!-- TRANSITIONAL — campaign scaffolding for the editor/gutter port. Deleted when
the campaign completes; git history retains it. Never a durable source of truth —
the end-state docs are. -->

# Editor support + gutter symbols — campaign SPEC

Plan of record: `~/.claude/plans/your-task-is-to-abundant-aho.md`.

## ⛔ Execution gate

**Only Phase 0 steps 0.b–0.d have run.** Steps 0.1 onward are blocked until the
human holds the `orchestrate-ux` 0.2-close review (human ruling R6, 2026-09-02;
re-affirmed 2026-09-03 with the collision table in hand).

Re-check before proceeding: `.planning-handoffs/orchestrate-ux/RESUME.md` must
no longer read _"THE NEXT ACTION IS THE HUMAN'S 0.2-CLOSE REVIEW"_.

## Baselines — measured 2026-09-03, re-measure at unblock

| fact                     | value                                                                                                                                                                     | evidence                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| HEAD                     | `b98e746b184c469a1a9f88bf8c04f1d548562fa9`                                                                                                                                | `git rev-parse HEAD`                                                           |
| node                     | v20.11.0, **below** `engines >=22.11.0`                                                                                                                                   | `node --version`                                                               |
| tsc errors               | **13**, in `embody/…/aithor/` (9) and `study-lenses/lib/local-llm/` (4) — **none on the editor path**                                                                     | `npx tsc --noEmit \| grep -c "error TS"`                                       |
| greenfield failing tests | **1 file / 1 test** — `study-lenses/lib/local-llm/tests/feasibility.test.ts > an unknown model id does not throw`. 185 files pass, 5003 tests pass.                       | `npx vitest run --project unit src/lib/study-lenses/`                          |
| quarry failing tests     | **5 files**, all under `embody/` (aithor ×2, trace/variables ×2, embody-trace-variable-lifecycle) — **none in the six ported packages**. 151 files pass, 3463 tests pass. | `npx vitest run --project unit src/lib/study-lenses--deprecated-architecture/` |
| foreign dirty files      | **42** across ~6 peer campaigns                                                                                                                                           | `git status --porcelain \| wc -l`                                              |

⚠ **This tree moves fast.** 102 commits landed between this SPEC's baseline
`b98e746b` and 2026-09-09 [measured: `git rev-list --count b98e746b..HEAD`], and
HEAD changed again mid-validation that same day. **Nothing in this table is
current; re-run `node scripts/repo-facts.mjs` at session start.** Every worker
brief carries the foreign-dirty list, or a worker reads a peer's edit as its own
breakage.

## The generations

| gen    | where                                                                                      | standing                                                                                                                                     |
| ------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| QUARRY | `src/lib/study-lenses--deprecated-architecture/`                                           | **READ-ONLY. Copy, never modify.** _"read-only quarry now — never edit it, copy from it if needed"_ [read: `src/theme/MDXComponents.js:5-9`] |
| TARGET | `src/lib/study-lenses/orchestrate/editor/` and `src/lib/study-lenses/language-levels/jej/` | the contract                                                                                                                                 |

Six ported packages: `orchestrate/lib/editing/`,
`orchestrate/lib/error-interpreting/`, `lib/linting/`, `lib/documenting/`,
`lib/completing/`, `lib/formatting-editor/`. **42** non-test source files
[measured 2026-09-09; the earlier figure of 41 was wrong — it silently dropped
`orchestrate/lib/editing/vite.sandbox.config.ts`, which is a build config and is
excluded from the C1 census on purpose, but is not absent from the tree].

### ⚠ A SEVENTH reading unit, in none of the six packages

Quarry **`orchestrate/index.tsx` — 1197 lines** [measured 2026-09-09: `wc -l`].
`LEDGER.md`'s `edt-008` and `edt-011` cite it **and nothing else**, and the six
packages above do not contain it, so a reader working the package list alone
cannot reach either row. It holds the orchestrator half of the interpreted-
diagnostics seam: the `EMPTY_DIAGNOSTICS` sentinel, the memoized derivation and
its two staleness guards, the 200 ms `LIVE_REEMBODY_DEBOUNCE_MS`, and the
three-prop editor boundary. **Walked end-to-end 2026-09-09**; rows `edt-097`…
`edt-102` come from it.

⚠ It is **`orchestrate-ux` territory**, not this campaign's. It is read here and
never edited (R-B), and rows sourced from it name that campaign as the recipient
wherever they ask for a change.

## Why this ledger exists, and what is adopted

**The obligation already binds — no adoption ceremony.**
`DEV.md § Documentation migration discipline` reads _"When moving, splitting, or
restructuring documentation **(or any authored artifact)**, content transports
**verbatim by default**"_. Source code is an authored artifact.
`lens-migration/SPEC.md:513`
(`editor | **excluded** — not a lens; it belongs to the orchestrator`) removes
the editor from **that campaign's scope**; it cannot exempt it from `DEV.md`.

**What IS adopted, named as such:**

- from `.planning-handoffs/evaluators-api-restoration/LOSS-LEDGER.md` (the
  **ratified code parent**, human ruling 2026-08-06): the column set
  `member | classification | rationale | evidence`, and the disposition
  vocabulary.
- from `lens-migration/FIDELITY-METHOD.md` (the **prose fork** of that parent):
  the three-pass discipline, the `walked`/`found` columns, the
  list-never-a-count rule, and the gate ordering.

`FIDELITY-METHOD` is downstream of the code ledger, not upstream: [read:
`FIDELITY-METHOD.md` § Disposition vocabulary — *"Adopted from the evaluator
public-API restoration campaign's ratified set (their HR-4), plus exactly one
addition"*].

## Dispositions

`restore` (the default) · `supersede` (**requires the quoted greenfield
sentence**) · `restore-as-doc` · `already survives` · `ADDITION` · `drop` /
`drop-as-loss` (**human sign-off, never an agent's**) ·
`restore — DEFERRED (<owner>, <ruling>)` · `revive` (dead-or-test-only quarry
code; mandatory bolded `**Design owed**` line) · `re-home` (the capability
survives but changes owner; **must name both the losing and the gaining file**).

`policy` is a **column** (`named | inline | n/a`), not a disposition.

## The census — what Pass 1 asserts against

### C1 · exported-symbol survival — THREE arms, and the third was missing

**CENSUS = 59 named symbols** [measured 2026-09-03 over the 41 source files].

- arm 1, behavior files (`^export default function`): **22**
- arm 2, value files (`^export default NAME;`): **16**
- arm 3, named exports: **21**

⚠ **Arm 3 needs two forms, and the published one-line regex returns 2 of 21.**
Two of the three `types.ts` files export through a trailing block:

```text
orchestrate/lib/editing/types.ts:269          export type {
orchestrate/lib/error-interpreting/types.ts:96 export type {
```

`^export (type|const|interface) NAME` matches neither. A prior design pass
published "19 type members"; the measured figure is **21**, and its lister would
have found **2**. The block arm is mandatory.

⚠ **Arm 2 is what a one-arm lister loses**, and it is the entire pedagogical
payload: `DOC_TABLE`, `NOT_IN_JEJ_ENTRIES`, `EXPLANATIONS`, `KEYWORDS`,
`CURATED_MEMBERS`, `SUPPRESSED_GLOBALS`, `interpretedDiagnosticsField`,
`setInterpretedDiagnosticsEffect`. It exists because [read:
`AGENTS.principal.md` § Critical Conventions — *"Constant files keep `const NAME
= …; export default NAME;` — the bottom name-export marks a value file, the top
inline export marks a behavior file"*].

### C2 · table-entry survival — PARSE, never grep

**85 doc-table entries**: keywords 16 · globals 16 · members 28 · not-in-jej 25.

⚠ The grep form returns **84**. Measured, both forms, 2026-09-03 — the two keys
it loses are named so no future reader "simplifies" the parse form away:

```text
'=>'              not-in-jej.ts   (quoted key)   — the arrow-function explanation
['__proto__']     not-in-jej.ts:205 (computed key)
```

`'=>'` is the entry `lint-jej.ts:104` already mis-routes (see the `revive`/fix
row). Losing it silently would erase the evidence of its own bug.

Also: `EXPLANATIONS` = 20 patterns.

### C3 · test-title survival — this replaces byte-identity

**20 test files · 288 `it()`/`test()` · 270 unique titles · 336 `expect()`**
[measured 2026-09-03; scope includes `orchestrate/editor/tests/`].

Titles carry ZOMBIES labels verbatim and are directly re-assertable, e.g.
`Boundaries — post-destroy: onChange does not fire on dropped setter writes`.

**A quarry test title that no ported title covers is an OPEN row.** Adjudicated
per-title in Pass 2 — some titles are _about_ the deleted position-conversion
layer and correctly do not port. **270 is a universe, not a target.**

### C4 · policy-in-control-flow — a LIST, never a count

13 lines listed 2026-09-03, and **that number is not a finding**: a numeric-
literal arm of the same lister returns ~47, mostly CSS noise. No single
instrument yields a true total. [read: `FIDELITY-METHOD` § Channel A — *"A count
here is false precision, and false precision in an audit is worse than an
admitted gap"*]. The list is seeded into `LEDGER.md` as `policy: inline` rows.

### ⚠ The row count undercounted — and prettier was NOT why

**This section asserted the wrong cause for six days, and the wrong cause was
load-bearing.** It said `prettier --write` reflows long table rows, so a row's
`| edt-NNN` stops starting its line — and `LEDGER.md` § Working rules built its
`⛔ NO COMMAND COUNTS THE WALKED ROWS` rule on that ground.

**Prettier does not wrap table rows. It pads them; it wraps prose** [measured
2026-09-09: an 813-character table row through `npx prettier --parser markdown`
returns as one 813-character line; the ledger's committed rows were 955–964
characters and unwrapped]. `.prettierrc` sets `printWidth: 80` with
`proseWrap: "always"`, and the second is what did the damage.

The real cause was a **blank line inside the `## Rows` table**. A blank line
terminates a GFM table, so rows `edt-028`…`edt-031` were never table rows at all
— they were a paragraph, and `proseWrap: always` word-wrapped them. They had
been so since the commit that authored them [measured 2026-09-09: the
whitespace-collapsed blob is byte-identical at `6ce88df9`, `2a9d9ea7` and the
commit preceding the repair]. Over that state `prettier --check` reported _"All
matched files use Prettier code style!"_ and `markdownlint-cli2` reported
`Summary: 0 error(s)`.

**That is a third burial mechanism**, beyond the unclosed fence and the
unterminated HTML comment `_TEMPLATE.md § The structural-integrity check` tracks
— and that section licenses the response in its own words: _"a third mechanism,
if one is ever found, is an argument for asserting on rendered output rather
than for a fourth arm."_ The license is exercised as instrument A; the three
gate scripts now live on disk at `.planning-handoffs/editor-gutter-port/gates/`,
and `LEDGER.md` § Gate order is the authority on all three. **This SPEC does not
restate them.**

⚠ **A boundary note for the `lens-migration` campaign, which owns
`_TEMPLATE.md`:** the third mechanism is real, was found outside that campaign's
tree, and its structural-integrity check is blind to it — over the broken ledger
the adapted awk reported `live-rows=28 buried-rows=0`, exit 0 [measured
2026-09-09]. No edit is made to that tree from here (R-B's shape, applied to a
different recipient); this paragraph is the hand-off.

Count ids, not line starts — this form needs no table structure at all and is
the one that held throughout:

```bash
grep -oE 'edt-[0-9]{3}' .planning-handoffs/editor-gutter-port/LEDGER.md | sort -u | wc -l
```

### Every lister carries a floor

`[ "$n" -gt 0 ]` — **exit 1 when it matches nothing**, and refuse when any cited
quarry file does not resolve. Mutation-tested 2026-09-03: run against an empty
input the C1 arms print `0` and **exit 0**. A census reports; a floor refuses
[read: `_TEMPLATE.md` § The transport check].

## The four load-bearing greenfield quotations — captured verbatim

⚠ **They are not all supersede-authorizing, and treating them as if they were is
how an overridden sentence gets invoked.** Q1 and Q4 authorize a supersede. Q2
is the same ruling restated from the level side — corroboration, not a second
authorization. **Q3 is OVERRIDDEN by human ruling R1** and authorizes nothing;
it is captured so the override can be recorded against its actual words.

Captured now because all four live in files `orchestrate-ux` 0.3 will rewrite.
R-2 demands _the words, in the document, in quotation marks, in the row_.

**Q1** — `src/lib/study-lenses/orchestrate/editor/README.md` § Diagnostics are
supplied, never derived:

> The editor ships no validator. Every diagnostic it renders — the
> selected-level gutter's markers included — arrives orchestrator-supplied, fed
> exclusively from the region's one memoized validate. This is the double-parse
> guard: nothing in the editor parses the program for judgment; CodeMirror's own
> tokenizer highlights syntax and does nothing more.

→ supersedes the whole `linters: LinterCallback[]` PULL architecture.
`lint-jej.ts:37` calls `validate(code)` itself; that is the second parse this
sentence forbids.

**Q2** — `src/lib/study-lenses/language-levels/types.ts:118-123`:

> Editor-support data in three channels — completion, hover, format — consumed
> by the one generic editor adapter when the level is selected. The channels'
> inner shapes belong to that adapter's contract; a level ships data, never
> editor code. Lint diagnostics are NOT here: they are a presentation adapter
> over the same validate result, never a second validation source.

→ the same ruling from the level side, independently.

**Q3** — `src/lib/study-lenses/orchestrate/editor/lib/create-editor.ts:78-85`:

> v1-trimmed surface: minimalSetup + line numbers + bracket matching + JS syntax
> highlighting + the editing affordance, and nothing more. NOT basicSetup — it
> bundles autocompletion, whose popup would reach the learner outside the
> adapter-only completion rule (completion arrives exclusively through the level
> adapter; see ../README.md § The level-adapter seam). CodeMirror's tokenizer
> highlights; it never judges — diagnostics arrive orchestrator-supplied.

→ ⚠ **Human ruling R1 OVERRIDES this one** (_"baseline rich, levels can either
add new layers or gutter info or extend/overwrite existing ones"_). The row
records the override against the quoted sentence; it does not pretend the
sentence is absent.

**Q4** — `src/lib/study-lenses/lib/screening/types.ts:97-101`:

> Offsets, not line/column. Every parsed node carries them unconditionally, so a
> violation's range is always constructible from a parsed tree alone, while a
> line/column range would depend on a parse option no caller is compelled to
> set. A consumer wanting line/column holds the source and counts; screening
> never converts, having no source text of its own.

→ supersedes `positionToOffset` (`lint-jej.ts:120-134`). ⚠ **It RELOCATES who
computes line/column; it does not delete them.** **18 of the 20** `EXPLANATIONS`
patterns embed `{{line}}` in authored prose [measured 2026-09-11; this sentence
said "All 20" until then, and `{{column}}` — which it also named — appears in
**none** of them, only in the file header's advertised-placeholder list]. The
two without it, `range-error-call-stack` and `internal-error-recursion`, are
placeless **on purpose**: a stack overflow has no meaningful single line. A
worker reading Q4 as a mandate to strip `{{line}}` commits the single largest
silent loss available in this port. That is a `re-home` row (`edt-001`), never a
rewrite of the prose.

## Rulings of record

- **R-A · Gen-2 is a floor, not a ceiling** (inherited from
  `lens-migration/SPEC.md` R-2). Quarry code that is dead or defective but
  carries good learner intention is **ported and fixed**, not inventoried as
  lost. A `supersede` needs the quoted sentence; an agent may never invoke it on
  its own reading of "the greenfield seems better".
- **R-B · No boundary edit into `orchestrate-ux`.** This campaign does not edit
  `orchestrate/editor/README.md`, `orchestrate/editor/DOCS.md`, or
  `orchestrate/types.ts` — settled receipt sites for rows A1/A2/D6/G7 and 0.3's
  primary deliverable. Corrections are written as boundary rows naming
  `orchestrate-ux` as recipient, closed by a commit in its tree citing the row
  id.
- **R-C · Rows A14 and G7 bind.** The gutter is class 1, travels with the
  editor, is annotated for the selected level only, and does not render in the
  band. Settled 2026-08-19. These are obeyed, never designed.
- **R-D · The census is a universe, not a target.** 59 symbols, 85 table keys,
  270 test titles. A row per non-arriving member, adjudicated — not a
  completeness score.

### Human rulings of 2026-09-11 — taken at the Pass-2 close, on the ledger's five undecided rows plus `edt-044`

These six were asked as explicit questions with the measured evidence in hand
and answered in one sitting. **They are not to be relitigated**; a worker that
disagrees raises it with the human directly.

- **R-E · The autocomplete popup CARRIES the rich `DocEntry`** (`edt-044`).
  Build the producer: `mark-blocked.ts`'s successor sets `entry` on blocked
  items. The renderer already exists, is wired, and ships tested on the lint
  channel. The four sites denying it are **struck**, not the twelve asserting
  it. Grounded in `completing/DOCS.md`'s own rejected alternative — _"routing
  JEJ rationale to a different surface reduces it to dead documentation"_.
- **R-F · The interpreted-diagnostics feed IS IN SCOPE** (`edt-006`). Its scope
  question is closed in favour of porting it: the push channel, the positional
  supersede with its five non-goals, both staleness guards, the identity-keyed
  memo, and the end-to-end push-cadence sentinel. Everything `edt-007`,
  `edt-008`, `edt-071`, `edt-095`, `edt-107` and `edt-111` hold conditionally on
  _"if the feed lands"_ is now unconditional.
- **R-G · Whole-document reformat ports AS-IS, keybinding included**
  (`edt-014`). `Ctrl/Cmd-Shift-F` stays an editor keybinding delegating to the
  shared canonical formatter. Carries `edt-039`'s byte-identity, `edt-040`'s
  no-thickening lock and `edt-041`'s no-subset-gate decision with it. Pass 1's
  "third parse" objection is withdrawn on the record.
- **R-H · The sandbox is REBUILT, wired to the REAL adapters** (`edt-079`). Not
  an import fix: the inline `lintWithJeJ` / `lookupDoc` / `getCompletions`
  reimplementations go, and with them the severity divergence that has the
  sandbox marking every violation `error` against the shipped `'rejection'` →
  warning mapping (`edt-020`). The manual gate `editing/DOCS.md` § Testing names
  becomes real again.
- **R-I · The interpreted feed CONVERTS TO OFFSETS** (`edt-096`). Q4 applies
  uniformly; the reserved char-offset tier stops being speculative and the
  `loc`-carrying path does the converting. One coordinate system across
  screening, violations and the interpreted feed — so `edt-033`'s paired
  exclusive-endpoint invariant governs all of them, not one.
- **R-J · The StrictMode cancellation test IS WRITTEN in the port** (`edt-108`).
  The quarry's _"not load-bearing at the current scope"_ declaration does not
  carry forward: `editor/DOCS.md` calls the mechanism the load-bearing
  async-boundary constraint, and the port covers what it calls load-bearing.

## Settings line

```text
work: software · twin-doc: user · ceremony: full · prospective
```

⚠ **Where the `user` twin lives, and when it is due.** `twin-doc: user` means a
`ux/user-journeys.md` beside the ported module —
`src/lib/study-lenses/orchestrate/editor/ux/` — following the sibling precedent
at `lenses/scanme/ux/user-journeys.md` and `lenses/spellme/ux/user-journeys.md`.
**It is produced at Phase 0 step 0.2**, and Phase 0 is shut by human ruling R6,
so **its absence today is not-yet-due rather than missing**. Recorded because at
AR-5 those two states are indistinguishable without it, and a reviewer otherwise
has to re-derive the ambiguity (raised by AR-5, 2026-09-11).

L1 (the frozen-data transport) only:
`ceremony: full (AR-3 n/a · AR-4 n/a — frozen-data transport, docs-only precedent 2026-07-30, followed 2026-08-05)`.
