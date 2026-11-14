<!-- cspell:ignore skimming scheming sexp sexps mulberry treemap skyline icicle -->

# scheme — transport ledger

What this module carries forward from the prototype bench, and what did not
survive. Every omission, re-home and reword is a row with its reason: **silent
loss is a defect of the same severity as a failing test, and "cleaner" is not a
reason**
([the `lossless-editing` skill](../../../../../../../.claude/skills/lossless-editing/SKILL.md)).

**Source.** A byte-frozen copy of the bench at
[`.planning-handoffs/scheme-lens-migration/bench/`](../../../../../../../.planning-handoffs/scheme-lens-migration/bench/README.md),
taken 2026-09-18 — 44 files, 21,703 lines, with a sha256-and-line-count
manifest. The live bench is **not a git repository** and may change or vanish;
the frozen copy is what every row below cites. Citations are by file and
heading, never by line number, because the frozen copy is not reformatted and
its line numbers are the bench's, not this repo's.

**Scope.** This ledger covers **increment 1** — the React-free core — and the
drawings,
[`../../lenses/components/drawings/`](../../lenses/components/drawings/README.md),
whose README names it as their ledger so that an open item has one home. Rows
marked **RE-HOME → increment 2** are the drawings' inheritance; rows marked **→
increment 3** are a lens's, enumerated in that lens's own documents.

**Retires** when this module's own documents are the only account anyone needs,
which is not while the campaign is in flight.

## Dispositions

**TRANSPORT** — arrives with its behaviour and its measurements intact.
**RE-AUTHOR** — the same question, answered differently here, with the reason.
**RE-HOME** — leaves this module for a named other one. **DIE** — does not
arrive, with the reason.

## The functions

Seventeen pure functions across the bench's two contract files. **Fourteen
TRANSPORT into this module.** One moves up to `lenses/lib/` and is re-authored,
one defers to the drawings, and one dies. All three departures were found at
AR-1, not in planning; the two that left the campaign rather than the module are
kept at
[`not-migrated/`](../../../../../../../.planning-handoffs/scheme-lens-migration/not-migrated/README.md).

⚠ **The handoff that opened this campaign said fifteen.** It counted
`harness/views/contract.ts` alone. `harness/contract.ts` holds two more — the
seeded generator and the tree walk — and a port of only the first file drops
both silently. The seeded generator is the **only** source for this module's
reproducible blanking and shuffling.

| bench name             | arrives as                  | disposition                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexSource`          | `index-source.ts`           | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `segmentSource`        | `segment-source.ts`         | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `chainOf`              | `chain-of.ts`               | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `sexpAt`               | `sexp-at.ts`                | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `walkSexps`            | `walk-sexps.ts`             | TRANSPORT — from the **second** contract file                                                                                                                                                                                                                                                                                                                    |
| `classifyLeaves`       | `classify-leaves.ts`        | **RE-AUTHOR.** Returns two orthogonal channels as a null-prototype record, not a `Map` of a flat union. And a leaf no token owns is now **absent** rather than `'unknown'`: the bench's fallback invented a classification for exactly the leaves the malformed fixtures produce, which is the sin rule 3 forbids. `'unknown'` dies with `LeafKind`              |
| `displayLeaf`          | `display-leaf.ts`           | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `abbreviateLeaf`       | —                           | **RE-HOME → increment 2.** How many characters fit on a label is a presentation decision, not a fact about Scheme; its own docstring had to bar its output from feeding a weight, which was the tell. Kept at [`not-migrated/`](../../../../../../../.planning-handoffs/scheme-lens-migration/not-migrated/README.md)                                            |
| `weighSexp`            | `weigh-sexp.ts`             | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `consFromTree`         | `cons-from-tree.ts`         | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `isConsPair`           | —                           | **DIE, retired at AR-1.** `skimming/README.md`: _"Narrowing is three positive tests and no guard function… `Array.isArray` is never needed and **must not be used**… nothing of that kind belongs here."_ The transported body was exactly that. Kept at [`not-migrated/`](../../../../../../../.planning-handoffs/scheme-lens-migration/not-migrated/README.md) |
| `consAsSexp`           | `cons-as-sexp.ts`           | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `consSpansAsSpans`     | `cons-spans-as-spans.ts`    | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `translatePath`        | `translate-path.ts`         | TRANSPORT, then **re-authored** (2026-11-13): it becomes the bare projection of `cross-path.ts`, **new**, the same crossing returning a decline's reason, which the bench's bare nothing could not carry and a shell must announce                                                                                                                               |
| `structuralToCons`     | `structural-to-cons.ts`     | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `structuralToElements` | `structural-to-elements.ts` | TRANSPORT                                                                                                                                                                                                                                                                                                                                                        |
| `makeRandom`           | `seeded-random.ts`          | TRANSPORT — from the **second** contract file                                                                                                                                                                                                                                                                                                                    |
| `SPECIAL_FORMS`        | `special-forms.ts`          | TRANSPORT — an editorial list, unchanged                                                                                                                                                                                                                                                                                                                         |
| `ABBREVIATION_NAMES`   | `abbreviation-names.ts`     | TRANSPORT, then corrected (2026-10-26): now a frozen null-prototype record, as `SPECIAL_FORMS` is, so a leaf spelled `constructor` is a miss rather than an inherited member — the bench's plain object leaked one through `displayLeaf`                                                                                                                         |

**Eighteen files, one export each, against the bench's two.** RE-AUTHOR of the
file layout, not of any behaviour. DEV.md § Directory Structure (as it read
then) requires one concept per file named after its default export, and named
exports are banned outside the package entry point. The handoff proposed ten
grouped modules; three of them (`paths` · `cons` · `translate-path`) would have
carried three or four co-equal named exports each, which this repo's lint
configuration rejects outright. The cohesion argument the grouping was defending
is preserved by the **directory**, and said so in the README.

## The types

| bench name                                        | disposition                         | where                                                                                                                                                                                                                        |
| ------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ViewMode`                                        | TRANSPORT                           | `types/drawing-mode.ts`                                                                                                                                                                                                      |
| `SourceIndex`                                     | TRANSPORT                           | `types/source-index.ts`                                                                                                                                                                                                      |
| `SourceSegment`                                   | TRANSPORT                           | `types/source-segment.ts`                                                                                                                                                                                                    |
| `LeafKind`                                        | **DIE — replaced**, not transported | superseded by `LeafClass` + `LeavesByPath`; the flat union fused a lexical fact with an editorial one. Its `'unknown'` member did not survive — see the classification row below                                             |
| `WeightMetric`                                    | TRANSPORT                           | `types/weight-metric.ts`                                                                                                                                                                                                     |
| `Projection`                                      | TRANSPORT                           | `types/shape.ts`                                                                                                                                                                                                             |
| `ConsProjection`                                  | TRANSPORT                           | `types/cons-shape.ts`                                                                                                                                                                                                        |
| `View`                                            | **RE-HOME → increment 2**           | names a React component; the parent region was React-free and the ruling that then exempted the drawings was scoped to `scheme-drawings/` alone (moot since 2026-11-13, the drawings now on a `components/` shelf)           |
| `ViewProperties`                                  | **RE-HOME → increment 2**           | React-free in itself, but it is the **drawing** contract, not the shape vocabulary. Kept with `View` so the two are read together                                                                                            |
| `Proto`, `ProtoProperties`                        | **DIE**                             | the bench's exercise contract. `Lens` and `LensProperties` already exist and are the real one; nothing is lost but the name                                                                                                  |
| the 24 re-exported names in `harness/contract.ts` | **DIE**                             | two `export type {} from` blocks and one value block, forwarding the other file and the upstream library. This repo has **no barrels** — every consumer imports the concrete file. The convenience dies; no declaration does |

## Claims that changed rather than moved

The rows a reviewer should read first: the bench asserted something this module
contradicts.

| the bench said                                                                                                                                       | this module says               | why                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _"This grouping wants a human ruling; it is the one place this region knowingly stretches its parent's stated shape"_ (the uncommitted draft README) | **No ruling is owed**          | The parent's rule reads _"nothing here may import from embody, the orchestrator, or any lens"_ — a rule about **import direction**, not about directory nesting. The draft read "leaf-level" as _flat files rather than a directory_, and that reading does not survive the sentence. Recorded rather than deleted, because the draft's ask was put to the human and this is the answer     |
| _"eleven lenses"_                                                                                                                                    | **nine**                       | the roster was set by (human ruling 2026-09-18). `view-zoo` and `skim-dump` are bench infrastructure with no pedagogical claim. The **measurement** of 7,416 vs 4,617 lines stands as taken — it was measured across eleven protos and says so                                                                                                                                              |
| `difficulty`, one number 0–100                                                                                                                       | **named configuration fields** | six protos independently proved one number cannot order their space: two axes that cannot be ordered, a dead four-band step function, half a slider inert, a catalogue with no difficulty at all, and one needing two knobs crammed into one whose top band changes _kind_ rather than degree. RE-AUTHOR deferred to increment 3, where the field names are settled in that lens's glossary |
| a declined crossing returns **nothing**                                                                                                              | **a decline with its reason**  | an announcement cannot be rendered from nothing: a learner told no more than that a target vanished cannot tell _this drawing has no cell for it_ from _I did something wrong_. `cross-path.ts` returns `absent`, `unanchored`, `dot` or `unwritten`, in that order; `translate-path.ts` becomes its bare projection, so the rule is written once                                           |
| the handoff's `decoys` · `partingDepth` · `helpTier`                                                                                                 | **unsettled**                  | `FINDINGS.md § 1` names `distractors` · `foldDepth` for the same two knobs. Two source documents, two spellings, neither authoritative. **Open** — do not let a name slip in by being typed first                                                                                                                                                                                           |
| the handoff's `retrospective` settings line                                                                                                          | **`prospective`**              | [DEV.md](../../../../../../../DEV.md) blocks `retrospective` outright: under it Phase 0's first two steps and half the third defer, so the design gate has no inputs at all                                                                                                                                                                                                                 |

## Measurements that must not be lost

A rule without its measurement is folklore. Each of these is carried into the
docstring of the module it constrains; this table is the index, so a reviewer
can check none went missing.

| measurement                                                                                                                                                                                                                             | lives in                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| skeleton from real spans drew `22.22/37.04/22.22/3.70` where the synthetic drew `16.67/33.33/16.67/16.67`                                                                                                                               | `types/drawing-mode.ts`                                                |
| renaming one variable moved **29 of 29** rectangles under character-weight, **0 of 29** under node-weight                                                                                                                               | `types/weight-metric.ts`                                               |
| a dropped prefix inside a form is **owned** — `"(a ')"` gives index 3 to `$.0`; only a top-level one is inert                                                                                                                           | `types/residue.ts` and `index-source.ts`                               |
| highlighting is by **offset containment, not path prefix**                                                                                                                                                                              | `index-source.ts`                                                      |
| `'(a b) ; note'` leaves indices 5..11 unowned; `(a ; kept nothing⏎ b)` yields **12 dropped, 0 inert**                                                                                                                                   | `index-source.ts`                                                      |
| segmentation is linear where the original was O(runs × sexps), and emits _fewer_ runs                                                                                                                                                   | `segment-source.ts`                                                    |
| the crossing: **111 of 113 translate (98.2%), 2 declined, 0 wrong**; the declines are the dot alone                                                                                                                                     | `translate-path.ts`                                                    |
| by hand over 23 sources: element→cons **148/157 (94.3%)**, cons→element **166/254 (65.4%)**; the second number is not a defect but the statement that the element grammar has fewer nodes                                               | `translate-path.ts`                                                    |
| span alone is not enough: in a quoted atom the pair and the leaf both span `[1,2)`, so kind is load-bearing — **superseded 2026-11-13** by the round trip, which decides the quoted atom; the class now decides only around a stray dot | `cross-path.ts`                                                        |
| `'()` folds to the same two-element form as `(quote ())` — a head substitution, not a structural invention                                                                                                                              | `display-leaf.ts`                                                      |
| **3 of 8** drawings size a slot from the hidden lexeme                                                                                                                                                                                  | **DEFERS → increment 2**; recorded in `DOCS.md § Decisions` as unruled |

## What does not arrive

| bench artifact                                    | lines  | disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `harness/app.tsx`, `dev-server.mjs`, `index.html` | —      | **DIE** — a dev server and a page. This repo mounts lenses through its own orchestrator                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `harness/check.mjs`                               | 353    | **RE-AUTHOR** — its six checks become vitest. ⚠ Two of its behaviours must NOT be carried: its blank-width check counts a **throwing** drawing as passing, and its two bare-root type imports are unresolvable and survive only because the bundler erases type imports before resolution — so the gate never proved they resolve                                                                                                                                                                          |
| `harness/sample-sources.ts`                       | 38     | **TRANSPORT** as test fixtures, all fourteen **including the six malformed** — the reader is lenient and a consumer that blanks on `(a b` has failed                                                                                                                                                                                                                                                                                                                                                       |
| `harness/shell/`                                  | 497    | **RE-HOME → increment 2**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| the eight drawings                                | 6,183  | **RE-HOME → increment 2**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| nine surviving exercises                          | ~8,500 | **RE-HOME → increment 3 and the waves after it**                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `view-zoo`, `skim-dump`                           | 1,259  | **DIE** — bench infrastructure. `view-zoo` is a catalogue and `skim-dump` exists so _"is the harness broken?"_ and _"is this proto broken?"_ are never the same question. Neither carries a pedagogical claim. ⚠ `view-zoo` also held **a written catalogue of 14 unbuilt visualizations**, whose top pick was a shared-subtree diagram — nothing built shows _repetition_, so a doubled sub-expression is structurally invisible to all eight drawings. That idea dies with it unless someone re-homes it |
| four retired drawings, one retired exercise       | ~2,100 | **DIE** — already killed, and the frozen `retired/README.md` is their record. Their salvage already happened: the ownership index in this module came out of the retired exercise before it was retired                                                                                                                                                                                                                                                                                                    |
| `retired/probes/*.mjs`                            | 96,210 | **DIE** — bundler output, not source. Excluded from the frozen copy too; the `.tsx`/`.ts` inputs are kept                                                                                                                                                                                                                                                                                                                                                                                                  |

## Open, carried forward rather than closed

These arrived unresolved and leave this increment unresolved. Closing one
silently would be the loss this ledger exists to prevent.

1. **Blank width on drawings made over the text.** Neutrality and alignment
   genuinely conflict. Unruled; reported as a measurement, never a gate.
2. **The dot as an unaddressable path.** The cons grammar consumes it as syntax
   and gives it no node, so an exercise that targets it shows nothing in one
   drawing and the target in every other. Either it is accepted as unaddressable
   there, or the family needs a convention an exercise can check _before_ it
   targets something.
3. **Two contract gaps the handoff omitted**, which `FINDINGS.md` calls the most
   valuable carryover into Phase 0: there is **no way to mark something ABSENT**
   — measured at **75 of 720 wrong cards (10.4%)** showing zero marks, because a
   path only exists for a node that is there — and the reveal channel, which the
   focus mechanism may or may not fully answer. Both are decisions for increment
   2's `types.ts`, not discoveries for after a lens ships.
4. **Whether sugar should be annotated rather than rewritten** on drawings made
   over the text. Settled per drawing in the bench; re-examined under governance
   in increment 2.

### Closed during this increment

Numbering is continuous with the open list above rather than restarted, so an
item keeps one number for its whole life. Item 5 is below as item 7: it was
open, and it closed.

6. **The path brand now reaches the structural crossings** (human ruling
   2026-09-18). This ledger had marked it _"decide before Phase 1 implements the
   crossing"_ — a gate Phase 1 passed without a decision, which AR-5 caught. One
   crossing mints a `ConsPath` and the other accepts only one, so a crossing's
   output cannot reach an element-grammar consumer by accident. The cost is the
   cast upstream names, now here and in this module's tests rather than in any
   consumer. ⚠ It guards one direction only, and does not reach the
   span-matching crossing, which is in element terms on both sides by
   construction.

7. **A quoted form IS a level, and depth stays as it is** (human ruling
   2026-09-19), closing what the bench had marked _"Unresolved on purpose"_ and
   what this ledger had carried as an open ask for _"ONE human ruling here, not
   a fudge per view"_.

   The question arrived as _"doesn't the reader already desugar `'x`?"_ — and it
   is half yes, which is what settles it. `skimming/README.md`'s own table:
   under `reading/` the source `'x` **is** expanded to `(quote x)`; under `skim`
   it stays `["'", "x"]`, because that module's posture is verbatim slices. This
   module consumes `skimming/`.

   **But the level is there either way.** `(quote x)` is a two-element branch
   and `["'", "x"]` is a two-element branch. Desugaring swaps the head _lexeme_;
   it does not change the _nesting_. So depth 3 for the paren after the quote in
   `(display '(1 2 (3 4)))` is correct under both readings — which is exactly
   what the sugar ruling already measured: `'()` folds to the same two-element
   branch as `(quote ())`, a one-lexeme head substitution rather than a
   structural invention.

   There was never a choice between truthfulness and convenience here. Recorded
   at length because the next reader will arrive with the same intuition and
   deserves the same answer rather than a verdict.

### Opened after this increment

**8 —** **The empty list crosses to the wrong cell** (found 2026-11-13). The
crossing's "kind" test is leaf versus branch, and the empty list is a branch
`[]` in the element shape and a leaf `'()'` in the cons one. Measured on the
live crossing [measured: a scratch probe of `translatePath` over `skim` and
`skimCons`]: `(a ())`'s written `()` at `$.0.1` crosses to the structural pair
`["()","()"]` standing for `(())`, not to the `()` inside it, and a top-level
`()` declines though the cons drawing has a cell for it. The fourteen fixtures
hold no `()`, which is why the **0 wrong** above never saw it. Closes in
`cross-path.ts`'s slice: the empty list is its own node class (human ruling
2026-11-13), and the fixtures gain `()`, `(a ())`, `'()` and `(1 . ())`.

## What AR-1 changed

The design gate ran on the README at `ceremony: medium` and returned **PAUSE**
with six blockers, five of which were this transport's errors rather than the
bench's. They are recorded here because a ledger that only lists what the source
lost, and not what the transport got wrong, is half a record.

| finding                                                                            | where it landed                                                                                                                                                                               |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| three governed terms redefined against upstream — _projection_, _shape_, _refusal_ | the vocabulary rows above, and the README's glossary                                                                                                                                          |
| `ViewMode` collided with a live type one directory away                            | renamed `DrawingMode`                                                                                                                                                                         |
| a guard upstream forbids, transported without comment                              | retired                                                                                                                                                                                       |
| the residue claim contradicted the module's own example                            | a channel on `SourceIndex`                                                                                                                                                                    |
| a ruling asserted in three documents with no record                                | the human's 2026-09-18 ruling was written into `lenses/lib/README.md`, the document it then governed; removed there as moot on 2026-11-13, the drawings having moved to a `components/` shelf |
| an open ruling lost in transport                                                   | open item 5 above                                                                                                                                                                             |
| the lexer import crossed an undocumented-to-outsiders boundary                     | a second ruling, recorded in `lib/scheming/lib/README.md`                                                                                                                                     |

AR-1 also **confirmed** the one thing this transport had overturned on its own:
the parent's _leaf-level_ rule governs import direction, not directory nesting,
so the grouping needs no ruling. It supplied two supports the README had missed
— `orchestrate/lib/`, `evaluators/lib/` and `lenses/lib/` are themselves nested
directories under regions, and the region upstream calls that _"a house pattern
with live instances"_.

## Navigation

[`README.md`](./README.md) · [`DOCS.md`](./DOCS.md) · the frozen source at
[`bench/`](../../../../../../../.planning-handoffs/scheme-lens-migration/bench/README.md)
· the campaign baseline at
[`BASELINE.md`](../../../../../../../.planning-handoffs/scheme-lens-migration/BASELINE.md)
