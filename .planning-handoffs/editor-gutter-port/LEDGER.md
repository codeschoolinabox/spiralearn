<!-- TRANSITIONAL — the editor/gutter port's loss ledger. Row ids are `edt-NNN`,
stable forever, cited by every worker brief and every commit body. Retires with
SPEC.md. -->

# Editor/gutter port — LOSS LEDGER

Scope, dispositions, census and the four supersede quotations: `./SPEC.md`.
Columns and disposition vocabulary cut from the ratified code parent
`.planning-handoffs/evaluators-api-restoration/LOSS-LEDGER.md` (human ruling
2026-08-06); three-pass discipline and the list-never-a-count rule from
`lens-migration/FIDELITY-METHOD.md`.

## Pass banner

**PASS 2 — IN PROGRESS, 2026-09-09.** Walked end-to-end so far: `lib/linting/`
(both files) and `orchestrate/lib/editing/interpreted-diagnostics/` (all three),
plus `build-extensions.ts`'s linter/gutter wiring and `assemble-doc-table.ts`.
Rows from those files are adjudicated below and marked **walked**. Everything
else remains Pass-1 seed.

**WALKED SET — maintained by hand; this list is canonical (see § Working
rules):** `edt-003` · `edt-006` · `edt-016` · `edt-017` · `edt-028` · `edt-029`
· `edt-030` · `edt-031`.

⚠ **Walked is not closed, and every row in this ledger is OPEN.** All 21
`## Rows` records carry `⬜` in `discharged by`, the eight walked ones included
[measured 2026-09-09: instrument C, `open=21`]. Under the single definition of
open — [read: `FIDELITY-METHOD.md` § At AR-5 — \_"A row is open when any of
these holds:

1. its `discharged by` cell is empty — on any disposition"\_] — **all 31 rows
   are open.** `walked` records that the cited file was read end-to-end; it
   records nothing about discharge. Two rows are additionally marked walked
   while their disposition is still `⬜ undecided` (`edt-006`) or `(proposed)` —
   C counts those separately as `unadjudicated-disposition`.

**PASS 1 — SEEDED, 2026-09-03.** Listers C1–C4 run and mutation-tested; census
recorded in `SPEC.md`. Rows below are the seed set: the risks the design passes
identified, plus the C4 policy list. **No row is adjudicated yet** — Pass 2
reads each quarry file end-to-end and fills `disposition`, `rationale`,
`evidence`, and `discharged by`.

⛔ **Pass 1 is not a completeness claim.** An audit that can only check its own
rows is complete by construction and therefore worthless [read:
`FIDELITY-METHOD.md` § Why this exists].

## Close conditions

Adopt `_TEMPLATE.md`'s verbatim, plus two this port needs:

1. **Open rows = 0**, where _open_ is `FIDELITY-METHOD § At AR-5`'s four
   conditions verbatim — never restated in other words.
2. Every non-empty `discharged by` **resolves**: a README/DOCS heading exists, a
   test title appears in a passing run, or a type member compiles.
3. **A `supersede` row whose quoted greenfield sentence no longer resolves
   against a committed file is OPEN.** (New. The four quotations live in files
   `orchestrate-ux` 0.3 will rewrite.)
4. **A `re-home` row naming only one side is OPEN.** (New. ~70% of this port is
   a re-home argument, and a row naming only the losing file records a loss
   where there is none — or hides one.)
5. Every C1 census member (59) appears in exactly one row or is present in the
   port under its own or a named new name.
6. Every C3 title (270) is `restore`, `already survives`, or `drop` with a
   reason.

## Gate order — three checks, and A runs FIRST

Runnable, from the repository root. **The scripts now exist on disk** in
`./gates/`; before 2026-09-09 they lived only as fenced text in
`lens-migration/ledgers/_TEMPLATE.md` and had to be retyped, which is how the
adaptations below went unmade for two commits.

```text
node .planning-handoffs/editor-gutter-port/gates/render-check.mjs    <doc> edt
bash .planning-handoffs/editor-gutter-port/gates/structure-check.sh  <doc> [edt]
perl -CSD .planning-handoffs/editor-gutter-port/gates/pass2-gate.pl  <doc> edt
```

**A · render-check — asserts on RENDERED OUTPUT, and owns the row census.** It
parses the ledger with the repo's own `unified` + `remark-parse` + `remark-gfm`
and asserts that every `edt-NNN` id is the first cell of exactly one rendered
table row. `_TEMPLATE.md § The structural-integrity check` licenses this in its
own words — _"a third mechanism, if one is ever found, is an argument for
asserting on rendered output rather than for a fourth arm"_ — and **the third
mechanism has now been found**: see § Working rules' correction below. A single
question, _does it render_, subsumes the unclosed fence, the unterminated HTML
comment and the broken table with no per-mechanism logic. The three parser
packages are **transitive** deps here, not direct ones [measured 2026-09-09:
absent from `package.json`; all three `require.resolve` from the repo root], so
A exits 1 with a named `RENDER-NO-PARSER` rather than skipping.

**B · structure-check — `_TEMPLATE.md`'s awk, adapted, and it is BLIND to
mechanism 3.** Four changes, named rather than silent: `rowline()` drops the
backticks (this ledger writes ids bare, and the published form returns **0**
here, firing the floor); the banner arm anchors on `**PASS 1 — SEEDED` — not the
blockquote form this ledger never used — **and** on `**PASS 2 — IN PROGRESS`;
the `istemplate`/`hasreal` branch is deleted (this ledger is not cut from the
template and carries no `<lens>-NNN` specimens); `lslice` is unchanged. ⚠ **Its
`live-rows` figure is not the census.** Over the ledger as committed at
`2a9d9ea7` it reported `live-rows=28 buried-rows=0`, exit 0, while four rows did
not render [measured 2026-09-09]. Run it on `SPEC.md` too, with no prefix — that
is where the fence hazard actually lives.

**C · pass2-gate — SHAPE and the adjudication census.** Replaces
`_TEMPLATE.md`'s Pass-1 gate. It resolves the two table spans by heading,
collapses whitespace, then splits on the `| edt-NNN |` id token.
Unwrap-then-split is immune to prettier's cell padding, to prose word-wrapping
and to a broken table at once — it is the first instrument to agree with the
hand-established walked figure of **8**. Its walked arm publishes no
authoritative total: it cross-checks the banner's hand-maintained list against
the `walked` markers in the rows and **refuses on disagreement in either
direction**, which is the only thing that catches a row marked walked whose
banner edit was forgotten.

Then: C1–C4. They are universes, not targets [read: `SPEC.md` § Rulings of
record — _"R-D · The census is a universe, not a target"_].

### Inapplicable published assertions — named, never silently dropped

| `_TEMPLATE.md` assertion                | verdict here                 | why                                                                                                                                                                                                                                    |
| --------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rows()` matching `` ^\| `edt-NNN` ``   | **broken**                   | ids are bare; returns 0 and fires the floor [measured 2026-09-09]                                                                                                                                                                      |
| `[ "$n" = "$CENSUS" ]`, `CENSUS=59`     | **inapplicable**             | 59 is the C1 exported-symbol universe; the ledger has 31 rows. Replaced by C's internal-consistency arms                                                                                                                               |
| `grep -c 'UNSETTLED' == n`              | **inapplicable**             | no `provenance` column and no `UNSETTLED` marker here [measured 2026-09-09: 0 hits]                                                                                                                                                    |
| em dash as a value                      | **inapplicable**             | this ledger's not-filled marker is `⬜`, and `—` is ordinary punctuation in nearly every cell                                                                                                                                          |
| "a row is closed" ⇒ FAIL                | **inverted**                 | that is a Pass-1 assertion. At Pass 2 a closed row is the deliverable; C reports it as a census, never a FAIL                                                                                                                          |
| "walk columns written at Pass 1" ⇒ FAIL | **schema-divergent**         | this ledger has no `walked`/`found` **columns**; `walked` is a bolded token inside `disposition`. A named divergence from `FIDELITY-METHOD § Columns`                                                                                  |
| the whole transport check               | **wholly inapplicable**      | it resolves `quoted`/`reasoned`/`provenance` columns and a ``Gen-N `file.md` §`` citation grammar this ledger does not use; it returns `BREACH SCHEMA unresolved`. **Transport has not been checked on this ledger by any instrument** |
| `[ "$n" -gt 0 ]` floor                  | **kept, everywhere**         | the one arm that carries across unchanged                                                                                                                                                                                              |
| unclosed-fence / unclosed-comment arms  | **kept, still load-bearing** | `SPEC.md` carries eight `bash` fences [measured 2026-09-09]                                                                                                                                                                            |

⚠ **The earlier revision of this section was false about itself.** It asserted
that a three-backtick census over this ledger _"returns 0"_, and it returned
**1** — the hit being that sentence's own embedded literal, at the line making
the claim [measured 2026-09-09, before this rewrite]. That is the third recorded
instance in this campaign of a check matching text it itself contains. The claim
is therefore **not restated here in a form that embeds the literal**: this
section names the census in prose only. As rewritten the file carries **2**
three-backtick lines, the balanced pair opening and closing the invocation block
above [measured 2026-09-09, after this rewrite]. A future editor adding a fence
here must re-measure rather than inherit that number.

## Working rules for Pass 2

**Next free row id: 032** (written without the `edt-` prefix on purpose — the
id-counting command below matches `edt-NNN` anywhere in the file, and spelling
it in full here made the counter return 32 for 31 rows [measured 2026-09-09]. An
instrument that counts its own instructions is the same defect class as the
line-anchored form it replaced.) Ids are stable forever; never renumber.

**⚠ SIX packages are in scope, not four.** `SPEC.md` § The generations names
them. `lib/formatting-editor/` (`format-jej.ts`, 29 lines) is **UN-WALKED and
has no row of its own** — it appears once, as evidence on `edt-014`. Walking it
is part of Pass 2 and it is the package most easily skipped, being the smallest.

**Two tables, two schemas.** `## Rows` below uses
`id | member | disposition | policy | rationale | evidence | discharged by`. The
`### C4 seed` table uses `id | site | the decision, unnamed` and holds
`edt-018`…`edt-027` — 10 of 31 rows. **Adjudicating a C4 row means promoting it
into `## Rows`** with the full seven columns, its `disposition` set (typically
`restore` with `policy: named`, since the point is that an inline decision
becomes a named value), and its `discharged by` naming where the value is
written. Leave the C4 stub in place with `→ promoted to ## Rows` so the id is
findable from both tables.

**Counting rows: count ids, not line starts.**
`grep -oE 'edt-[0-9]{3}' LEDGER.md | sort -u | wc -l` → 31. That form is safe
because it matches the bare token anywhere in the file and needs no table
structure at all.

**⛔ THE WALKED SET IS A HAND-MAINTAINED LIST. When you walk a row, add its id
to the banner's list in the same edit** — the same Channel-A discipline
`FIDELITY-METHOD` applies to policy findings: _a count asserts closure, and a
count here has now asserted it wrongly four times._ C's walked arm cross-checks
that list against the rows and refuses on disagreement; **the list, not the
arm's number, is canonical.**

⚠ **The stated ground for this rule was wrong, and the correction matters more
than the rule.** Three revisions of this ledger and of `SPEC.md` § The row count
WRAPS blamed `prettier --write` for wrapping table rows. **Prettier does not
wrap table rows — it pads them; it wraps prose** [measured 2026-09-09: an
813-character table row through `npx prettier --parser markdown` returns as one
813-character line; the committed rows were 955–964 characters and unwrapped].

The real cause was a **blank line at what was line 132**, which terminates a GFM
table. Rows `edt-028`…`edt-031` were therefore not table rows at all but a
**paragraph**, word-wrapped by `proseWrap: always` — and they had been so since
the commit that authored them [measured 2026-09-09: the whitespace-collapsed
blob is byte-identical at `6ce88df9`, `2a9d9ea7` and the commit before this
one]. `prettier --check` reported _"All matched files use Prettier code style!"_
and `markdownlint-cli2` reported `Summary: 0 error(s)` over that state. **This
is a third burial mechanism**, beyond the unclosed fence and the unterminated
HTML comment that `_TEMPLATE.md § The structural-integrity check` tracks, and it
is why instrument A asserts on rendered output — see § Gate order.

Every one of the counting instruments that failed here failed on that one cause.
The tally is now **six**: a type-export arm (2 of 21), a doc-table grep (84 of
85), a line-anchored row count (28 of 31), a "next free id" line that made the
id-counter return 32, the four walked attempts (9, 5, 30-and-7, 28 against a
true 8), and `grep -oE '\| edt-[0-9]{3} \|'`, which returns **30 of 31** — it
misses `edt-030` [measured 2026-09-09]. A seventh, C's unwrap-then-split form,
agrees with the hand-established 8. **That agreement is evidence, not proof**,
and it is published with its mutation table rather than as a solved problem.

## Rows

| id      | member                                                                                                          | disposition                                                 | policy | rationale                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | evidence                                                                          | discharged by                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| edt-001 | `{{line}}` / `{{column}}` placeholders across all 20 `EXPLANATIONS` patterns                                    | `re-home` (proposed)                                        | n/a    | Q4 relocates who computes line/column; it does not delete them. Highest-ranked silent loss: a worker reading _"Offsets, not line/column"_ as a mandate strips the placeholders and rewords authored prose. Nothing fails.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `explanations.ts`; SPEC § Q4                                                      | ⬜                                                                               |
| edt-002 | the rich gutter-hover DOM join (`renderMessage` → `buildTooltipDom`, 6 sections)                                | `re-home` (proposed)                                        | n/a    | Greenfield `Violation` has no entry channel **by design** — widening it would be the impoverishing move. The join belongs in the adapter, keyed on the source slice.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | quarry `to-cm-diagnostic.ts:71-77`; `lib/screening/types.ts`                      | ⬜                                                                               |
| edt-003 | `extractToken`'s four-step ladder                                                                               | **`restore` + fix — walked**                                | inline | ⚠ **The defect is confirmed by construction, not inferred.** Step 3 (`lint-jej.ts:104`) returns `'=>'` for ANY slice containing `=>`, unguarded, and it runs BEFORE the last-identifier step. `for` is not a key in `not-in-jej.ts` — it is an ALLOWED keyword at `documenting/keywords.ts:39` — so a `ForOfStatement` violation whose body contains an arrow falls through steps 1 and 2 and takes step 3. The arrow-function explanation attaches to a for-of rejection. The JSDoc at `:69` says three steps; the body has four. R-A ports and fixes.                                                                                                                                                                                                                                                                        | `lint-jej.ts:82-114`; `documenting/keywords.ts:39`                                | ⬜ four named test titles, one per step, plus one for the for-of mis-attribution |
| edt-004 | `apply: 'noop'` — blocked completions dismiss on Enter instead of inserting                                     | `restore` (proposed)                                        | inline | A pedagogical invention with **no CodeMirror analogue**. An adapter built from CM docs will simply not have it and no test will fail. Rides `autocompletion()`, which Q3 excludes — so it is reachable only through R1's rich baseline.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `build-extensions.ts:167-169`, `dismissPopup:258-260`; `mark-blocked.ts:84,106`   | ⬜                                                                               |
| edt-005 | the five semantic tooltip colour roles (common-mistakes, when-to-use, why-not-admitted, headings, code)         | `re-home` mechanism + `restore` roles (proposed)            | n/a    | 17 hardcoded hex via inline `style.cssText`, palette is **VS Code Dark+**, not One Dark — and the quarry editor itself was dark (`oneDark`), while greenfield themes on `--ifm-*`. A by-eye hex→token map loses the information architecture.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `build-tooltip-dom.ts`, `build-info-dom.ts`                                       | ⬜ five named custom properties                                                  |
| edt-006 | the push-based interpreted feed: `StateField` + `needsRefresh` identity compare + `forceLinting`                | **⬜ undecided — walked, and Pass 1's rationale was WRONG** | n/a    | ⚠ **Pass 1 said the merge "has no work left" because a parse cause and level violations are mutually exclusive. That is a category error, caught by reading `merge-diagnostics.ts` end-to-end.** The merge is between the STRUCTURAL feed and the INTERPRETED feed — not between the parse cause and the violations. The mutual exclusion is real but it holds inside the structural feed alone. If the interpreted feed ever lands it is a THIRD source and the merge has real work. The `supersede` disposition is withdrawn pending the human's ruling on whether the interpreted feed is in scope at all.                                                                                                                                                                                                                  | `interpreted-diagnostics/merge-diagnostics.ts:25-33`; `build-extensions.ts:73-95` | ⬜                                                                               |
| edt-007 | the staleness blank — no markers on a whitespace-only buffer                                                    | `restore` (proposed)                                        | inline | The **affordance** that survives edt-006's mechanism. Greenfield carries the same 200 ms settle lag and no equivalent guard.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `build-extensions.ts:79`                                                          | ⬜                                                                               |
| edt-008 | the stable-empty sentinel — "still nothing" must not re-fire                                                    | `restore` (proposed)                                        | inline | The second surviving affordance. Carries an explicit AR-4 finding at the code.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | quarry `orchestrate/index.tsx:483-497`                                            | ⬜                                                                               |
| edt-009 | `detect-language.ts` — ~20 extensions → 10 languages; `CM_LOADERS` for 9 grammars                               | `drop-as-loss` (proposed — **human sign-off required**)     | n/a    | Correctly deleted (greenfield loads only `lang-javascript`), but silently. Without the row the next person wanting Python re-derives the table. Staleness is not an exception to enumeration.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `detect-language.ts` (66); `build-extensions.ts:227-250`                          | ⬜ a `## What this surface does NOT do` heading naming the nine                  |
| edt-010 | the 270 quarry test titles                                                                                      | `restore` / `already survives` / `drop`, per title          | n/a    | The record of every boundary anyone ever thought about. Highest-volume loss surface, and a green suite of 40 new tests looks like success.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | C3 census, SPEC § C3                                                              | ⬜ per-title adjudication in Pass 2                                              |
| edt-011 | the four AR-numbered comments at the code (`(AR-4)`, `(load-bearing)`, the prefer-optional-chain catch-22 note) | `restore-as-doc` (proposed)                                 | n/a    | Review verdicts recorded at the code. A ruling you cannot locate in one command is one you are inventing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | quarry `orchestrate/index.tsx:466-497`                                            | ⬜                                                                               |
| edt-012 | `buildScope` → `ScopeUsage.allDeclarations`                                                                     | `already survives`                                          | n/a    | **NOT a loss.** Recorded so no worker writes a `drop-as-loss` for it: the analysis ports under a new name; the real gap is one line of projection.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `lib/scoping/types.ts:59-60`; `assemble-parse-facts.ts:56-58`                     | ⬜ `ParseFacts` declarations channel                                             |
| edt-013 | `parse-best-effort.ts` — dead except as a test-fixture builder                                                  | `revive` → likely `supersede` (proposed)                    | n/a    | **Design owed.** Its own header says it is retained only for fixtures. Greenfield `AstFailure` offers a recovered tree plus enumerated `invented` nodes — strictly richer. Without this row a worker either rebuilds dead code or drops a capability the greenfield already surpasses.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `parse-best-effort.ts:1-11`; `embody/types.ts` `AstFailure`                       | ⬜                                                                               |
| edt-014 | whole-document reformat + the `Ctrl/Cmd-Shift-F` binding                                                        | ⬜ **undecided — carried to AR-1**                          | n/a    | `FormatSupport` carries indentation only. Prettier inside the editor is a third parse of the program in the surface barred from parsing it once. Returns as an orchestrator command, or is dropped on the record.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `build-extensions.ts:183-190`; `format-jej.ts`                                    | ⬜                                                                               |
| edt-015 | `basicSetup` → `minimalSetup`                                                                                   | `supersede` **reversed by R1** (proposed)                   | n/a    | Q3 is the greenfield sentence and human ruling R1 overrides it. The row records the override against the quoted words rather than pretending Q3 is absent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | SPEC § Q3; `create-editor.ts:78-85`                                               | ⬜                                                                               |
| edt-016 | the `linters: LinterCallback[]` PULL architecture                                                               | **`supersede` — walked** (cites **Q1**)                     | n/a    | Confirmed at `lint-jej.ts:37`: `const result = validate(code)` — the second parse Q1 forbids. Beyond the parse-failure branch it reads only `result.rejections`; it never reads `result.ok` and never reads `result.ast`. So repointing onto the shared memoized validate costs the parse branch (edt-018) and nothing else.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | SPEC § Q1; `lint-jej.ts:36-37,55`                                                 | ⬜                                                                               |
| edt-017 | `positionToOffset`                                                                                              | **`supersede` — walked** (cites **Q4**)                     | n/a    | Confirmed: 15 lines whose only job is acorn line/column → offset, and it re-splits the WHOLE source per violation (`code.split('\\n')` inside the per-violation call), so it is O(violations × source). Greenfield violations are already offsets; `extractToken`'s first three lines collapse to one `code.slice(start, end)`. **The port makes this file shorter.** ⚠ Does not license edt-001.                                                                                                                                                                                                                                                                                                                                                                                                                              | SPEC § Q4; `lint-jej.ts:89-91,120-134`                                            | ⬜                                                                               |
| edt-028 | the `['__proto__']` computed key in `not-in-jej.ts:205`                                                         | **`restore` — walked, MEASURED HAZARD**                     | inline | ⚠ **A rewrite from `['__proto__']:` to `__proto__:` is silent, and the obvious spot-check passes.** Measured: the computed form creates an own property and `Object.keys` returns `['__proto__']`; the plain form sets the prototype and `Object.keys` returns `[]` — **but a bare index returns the entry in BOTH cases** [measured 2026-09-09: `node -e` over both literal forms]. So the entry would vanish from `NOT_IN_JEJ_LABELS` (built by `Object.keys` at `not-in-jej-labels.ts:3-5`), `extractToken` would never return `'__proto__'`, the entry would be unreachable — and anyone testing by indexing the table would see it work. `assemble-doc-table.ts:6-13` uses `Object.create(null)` for the merged table and documents why; `not-in-jej.ts:3` is a plain literal and relies solely on the computed-key form. | `not-in-jej.ts:3,205`; `not-in-jej-labels.ts:3-5`; `assemble-doc-table.ts:6-13`   | ⬜ a test asserting `'__proto__'` is in the label set, not merely indexable      |
| edt-029 | the gutter is mounted only when linter callbacks exist                                                          | **`restore-as-doc` — walked**                               | inline | `lintGutter()` sits INSIDE `if (linterCallbacks && linterCallbacks.length > 0)`, so a level shipping no linter gets no gutter column at all — undocumented anywhere. Under R1 (baseline rich) the baseline parse diagnostic exists with no level selected, so this guard inverts: the gutter must mount unconditionally.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `build-extensions.ts:73-97`                                                       | ⬜ a named structural constraint in the sketch                                   |
| edt-030 | the `FormattingResultError` comment at `lint-jej.ts:51-54`                                                      | **`drop` — walked**                                         | n/a    | A dangling reference to a result-union arm with no greenfield analogue. Enumerated rather than silently dropped, per the staleness clause.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `lint-jej.ts:51-54`                                                               | ⬜                                                                               |
| edt-031 | `NOT_IN_JEJ_ENTRIES[token]` bare index at `lint-jej.ts:61` vs `Object.hasOwn` at `document-jej.ts:11`           | **`restore` + name the invariant — walked**                 | inline | The asymmetry is load-bearing and undocumented: the bare index is safe ONLY because the `NOT_IN_JEJ_LABELS.has()` gate precedes it in `extractToken`. Decoupling the two in the port reintroduces prototype-chain lookups.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `lint-jej.ts:61`; `document-jej.ts:11`                                            | ⬜                                                                               |

### C4 seed — policy in control flow (a LIST, never a count)

Measured 2026-09-03. Each becomes a named value or a named adapter constant.

| id      | site                                                                      | the decision, unnamed                                                                                                                                                         |
| ------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| edt-018 | `lib/linting/lint-jej.ts:40`                                              | parse failure ⇒ one point diagnostic replacing all violations (the branch R2's second input replaces)                                                                         |
| edt-019 | `lib/linting/lint-jej.ts:104`                                             | `if (slice.includes('=>')) return '=>'` — **unguarded**; see edt-003                                                                                                          |
| edt-020 | `orchestrate/lib/editing/to-cm-diagnostic.ts:59`                          | `'rejection'` ⇒ CM `'warning'`; parse failures stay red. Greenfield `Violation` has no severity, so this becomes an adapter constant owned by the orchestrator, not the level |
| edt-021 | `orchestrate/lib/editing/build-extensions.ts:167`                         | the `apply === 'noop'` sentinel dispatch; see edt-004                                                                                                                         |
| edt-022 | `orchestrate/lib/editing/build-extensions.ts:214`                         | language-load degradation: warn and continue unhighlighted                                                                                                                    |
| edt-023 | `orchestrate/lib/editing/build-tooltip-dom.ts:35-36`                      | malformed-callback fallback rendering                                                                                                                                         |
| edt-024 | `orchestrate/lib/error-interpreting/derive-interpreted-diagnostics.ts:66` | `phase === 'evaluation' ? 'runtime' : 'parse'` — a 5→2 collapse in a ternary                                                                                                  |
| edt-025 | `orchestrate/lib/error-interpreting/extract-context.ts:93`                | declared-name collection keyed on `VariableDeclarator`                                                                                                                        |
| edt-026 | `orchestrate/lib/error-interpreting/extract-context.ts:131,140,148`       | three **English V8 message strings** matched inline — engine data, V8-version-fragile, with no named home                                                                     |
| edt-027 | `orchestrate/lib/error-interpreting/extract-context.ts:163`               | the literal identifier `'prompt'` — a JEJ host binding hardcoded into generic machinery                                                                                       |

⚠ A numeric-literal arm of the same lister returns ~47 hits, mostly CSS `px` and
`font-size`. **No total is published.** Pass 2 extracts the ~6 real ones (the
240-char truncation, the `+1` minimum highlight width at
`to-cm-diagnostic.ts:52`).

## Not rows — refuted, and barred from classification

| claim                                                    | why it is not a row                                                                                                                                               |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "`buildScope` does not port"                             | False. It is a rename. Kept as edt-012 (`already survives`) precisely so it does not become a `drop-as-loss`.                                                     |
| "four doc sites claim blocked completions carry `entry`" | **One** does (`completing/DOCS.md:229`). The file header, `README.md:155` and the test all say the omission is deliberate. One wrong sentence, not a policy debt. |
| "~21 policy decisions"                                   | Not reproducible: 13 by one lister, ~47 by another. Ships as the list above.                                                                                      |
| "85/15 data-to-mechanism split"                          | Did not reproduce (70.5/29.5, and even that is an ownership _proposal_ — 39.6% under the quarry's own filing). Ownership is ruled per R5, not measured.           |
