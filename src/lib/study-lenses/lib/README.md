<!-- cspell:ignore embodiments -->

# lib

Shared leaf libraries of the study-lenses package: peer-independent machinery
every region but `contracts/` may import directly (`contracts/` imports only
contracts — [DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries)).
The rule that places a leaf here is **up-or-across** (human rulings 2026-09-23;
the package README's glossary states it): a shelf belongs to the directory that
holds it, a member reaches its own and enclosing shelves and never a sibling's,
and a shared leaf may sit on any shelf every importer reaches — this one is
reached by every region, so it is where what two languages import sits, and what
the orchestrator and a language both import when it knows no language — a
language's own leaf the orchestrator reaches for is a dated edge to retire, not
a leaf to hoist (the package glossary's **up-or-across**). The lowest reachable
shelf is not required; where a leaf sits above that is judgement. The human's
test of 2026-09-21 — "could these ever be used by other language evaluators?" —
asked about prospective use, and for two candidates the measured answer was yes
(they import only the evaluator contract's types); it was a placement ground
until 2026-09-23 and is judgement now. `execution-handle/` and
`environment-refusal/`, hoisted here on that test, went back down to
`../languages/js/evaluators/lib/` on 2026-09-23 (ledger row 158) under a
stricter reading the human relaxed the same day; JavaScript's evaluators alone
import them (measured that day:
`git grep -l "lib/execution-handle/\|lib/environment-refusal/" c002c285 -- src/lib/study-lenses ':!src/lib/study-lenses/lib' ':!src/lib/study-lenses/evaluators-deprecated' | cut -d/ -f4-6 | sort -u`
→ `languages/js/evaluators`). `local-llm/` has no importer in the package yet
(`git grep -lE "from '[./]+lib/local-llm/" -- src/lib/study-lenses ':!src/lib/study-lenses/lib/local-llm'`
→ nothing) and is placed by where its first will sit, its consumers' side of the
contract it owns; `utils/` is imported from every region but `contracts/`
(measured 2026-09-23:
`for r in contracts lenses languages/js languages/scm orchestrate; do git grep -l 'lib/utils/' -- src/lib/study-lenses/$r | wc -l; done`
→ 0, 5, 64, 8, 21). What a leaf knows is not the test: today nothing here knows
the package's domain — no lifecycle phases, no levels, no lenses — and, since
the layout transport of 2026-09-21/22, nothing here knows a language either: the
layout put every leaf that knows one under that language
([`../languages/<id>/lib/`](../languages/README.md)); that is a description of
the members, not a bar at the door. A `lib/` holds plain TypeScript and no
React: a shared React component lives in a `components/` shelf its importers
reach, its core logic in plain TypeScript tested apart from its view (the same
rulings; none exists yet). Never-down, measured at U0 over the package's tracked
code by relative import, `evaluators-deprecated/` excluded: the only imports
that reach up and then down into a sibling's shelf are the dated `distilling`
and `screening` exceptions the eslint config lists in
`STUDY_LENSES_LIB_EXCEPTIONS` (measured 2026-09-23:
`git grep -nE "from '[./]+languages/js/lib/" -- src/lib/study-lenses ':!src/lib/study-lenses/languages/js' ':!src/lib/study-lenses/evaluators-deprecated' | wc -l`
→ 7 lines, every one of them `distilling` or `screening`; the same form over
`lenses/lib/`, `languages/scm/lib/` and `orchestrate/lib/` → 0). The eslint
config's tier 1 checks every shelf inside another region — a `lib/` or a
`components/` at any depth, nested shelves such as
`languages/js/evaluators/lib/` and `lenses/writeme/lib/` included — and the
shelf test (`eslint-rules/tests/study-lenses-shelves.test.ts`, ledger row 157)
checks the reaches the zones cannot see, one member of a region into a sibling's
shelf inside it, over the same tracked files read by import syntax; it admits
the dated exceptions and fails when one of them is no longer used. The page
under `src/pages/` that imports `languages/js/lib/engine/` and the deprecated
tree's imports are outside the package's own code;
[`../languages/README.md`](../languages/README.md) names them. Each library
states its own contract in its own directory.

A leaf may consume a contract's **structural fact-types** (a scope graph, an
AST) **type-only** when that structure is the leaf's own subject: a type-only
import creates no runtime dependency and no import cycle — and no cycle can
arise from the other direction either, because a leaf never runtime-imports a
package region, while a region may call a leaf (the JavaScript module
runtime-imports `scanning/`, then a member of this shelf, to derive its
tokens-stage input-element sequence — human ruling 2026-08-18). The leaf stays
blind to the lifecycle, levels, and lenses built on those facts. This is a
widening of the original "no package region even for types" rule, scoped to
structural fact-types a leaf genuinely projects; the ruling's wording was
"embody's structural fact-types", and this document now says "a contract's"
though the fact-types a leaf projects today are the JavaScript module's `Facts`
(`languages/js/embodiments/js/types.ts`), which the embodiment contract carries
only as an opaque parameter (`Embodiment<Facts = unknown>`,
`contracts/embodiments/types.ts`) — so "a contract's" is broader than the tree,
and the re-spelling is rowed in the ledger.

- [`local-llm/`](./local-llm/README.md) — the device-local LLM runtime: brings a
  small model up on the learner's own machine and turns a prompt into generated
  code, or refuses with a typed cause.
- [`utils/`](./utils/README.md) — the deep-object utilities: deep freeze, freeze
  in place, freeze except a named set, clone, clone-and-freeze, merge, equality,
  a plain-object test and a debounce — the package's own copy of the
  repository's `src/lib/utils/`, kept so that no import in the package's code
  resolves outside `study-lenses/` (the human, 2026-09-22: "for
  self-containedness"); the root copy stays for the rest of the repository, and
  the package's code imports this one by relative path rather than through the
  `@utils` alias, which resolves to the root copy.

## Where the rest went

The JavaScript leaves and the Scheme shelf live under their languages, not here,
and each states its own contract there (their moves are ledgered under § The
layout transport, rows 71 and 115, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`):

- `classifying/`, `distilling/`, `engine/`, `loop-guard/`, `questioning/`,
  `scanning/`, `scoping/`, `screening/` →
  [`../languages/js/lib/`](../languages/js/README.md) — acorn or eslint-scope at
  runtime, or importers of the JavaScript module's facts (`loop-guard` by the
  human's word: "that implementation is js-specific", 2026-09-21).
- `scheming/` — the shelf of Scheme machinery, with its `reading/`, `skimming/`,
  its own inner `lib/lexing/` and its sandbox →
  [`../languages/scm/`](../languages/scm/README.md). The admission argument this
  README used to make for it — knowing a language is not knowing the package's
  domain — is stated as the language axis's rule in
  [`../languages/README.md`](../languages/README.md); the amendment of
  2026-09-17 that made `scheming/lib/` a sub-tier (imported by the family's
  members and importing none of them back, so the parent is still not a layer)
  moved with the shelf and stands in its own README.
- `questioning/`'s admission argument — the shelf's "no levels" bar means
  language levels, every child implements `Questioner`, a higher-order
  questioner composes its siblings inside the family — moved with it:
  [`../languages/js/lib/README.md`](../languages/js/lib/README.md) points at it,
  and
  [`../languages/js/lib/questioning/README.md`](../languages/js/lib/questioning/README.md)
  makes it.

Two members, `execution-handle` and `environment-refusal`, came up from the
JavaScript evaluators' shelf at the layout transport because they import only
the evaluator contract's types and word nothing about JavaScript — the measured
answer to the human's "could these ever be used by other language evaluators?"
was yes — and went back down on 2026-09-23 because nothing outside those
evaluators imports them, under a reading of the shelf rule the human relaxed the
same day; they may stay where they are. What does force a move is a second
language importing a leaf: a language never imports another, so the leaf must
sit where both reach it, on this shelf — the orchestrator or a contract reaching
into a language is a dated edge to retire, not a move
([`../languages/README.md`](../languages/README.md) states it for the language
shelves).

This shelf carries a `README.md` and no `DOCS.md`: a `lib/` is a shelf of
independent leaves rather than one functional unit, so it has no single
architecture to describe and no data flow of its own (human ruling 2026-09-16,
generalised to every container directory on 2026-09-21). Each entry above states
its own, in its own directory.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- Siblings: [`../contracts/`](../contracts/README.md),
  [`../lenses/`](../lenses/README.md),
  [`../languages/`](../languages/README.md),
  [`../orchestrate/`](../orchestrate/README.md).
- The language-private shelves:
  [`../languages/js/lib/`](../languages/js/lib/README.md),
  [`../languages/scm/lib/`](../languages/scm/lib/README.md).
