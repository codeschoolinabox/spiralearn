# lib

Shared leaf libraries of the study-lenses package: peer-independent machinery
every region but `contracts/` may import directly (it imports only contracts —
[DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries)). The rule
that places a leaf here is **up-or-across** (the package README's glossary
states it): a shelf belongs to the directory that holds it, a member reaches its
own and enclosing shelves and never a sibling's, and a shared leaf may sit on
any shelf every importer reaches — this one is reached by every region that may
import a leaf, so it is where what two languages import sits when it knows no
language — one that knows its language is published on that language's public
surface — and what the orchestrator and a language both import when it knows no
language — a language's own leaf the orchestrator reaches for is a dated edge to
retire, not a leaf to hoist (the package glossary's **up-or-across**). The
lowest reachable shelf is not required; where a leaf sits above that is
judgement. Asking whether a leaf could ever be used by another language's
evaluators asks about prospective use; it was once a placement ground and is
judgement now. For two candidates the measured answer was yes (they import only
the evaluator contract's types), yet `execution-handle/` and
`environment-refusal/` live in `../languages/js/evaluators/lib/`: JavaScript's
evaluators alone import them
(`git grep -nE "from '[^']*languages/js/evaluators/lib/" -- src/lib/study-lenses src/pages ':!src/lib/study-lenses/languages/js'`
lists nothing). `local-llm/`'s only importer in the package is `coaithor/`,
whose source takes its types alone and whose tests also call its decomposition
(`git grep -lE "from '[./]+(lib/)?local-llm/" -- src/lib/study-lenses ':!src/lib/study-lenses/lib/local-llm'`
lists only `coaithor/` files). `coaithor/` has no importer yet. Each is placed
by where its first caller will sit, on its consumers' side of the contract it
owns. `utils/` is imported from the lenses, the languages and the orchestrator,
and not from `contracts/`
(`for r in contracts lenses languages/js languages/scm orchestrate; do git grep -l 'lib/utils/' -- src/lib/study-lenses/$r | wc -l; done`
prints a count per region, zero for `contracts`). What a leaf knows is not the
test: nothing here knows lifecycle phases, levels or lenses —
`embodiment-brand/` knows only the embodiment's type — and nothing here knows a
language either: the layout puts every leaf that knows one under that language
(`evaluators/<language>/lib/`, or, while a language is left there,
[`../languages/<id>/lib/`](../languages/README.md)); that is a description of
the members, not a bar at the door. A `lib/` holds plain TypeScript and no
React: a shared React component lives in a `components/` shelf its importers
reach, its core logic in plain TypeScript tested apart from its view
(`languages/scm/lenses/components/` is such a shelf, and the package's own is
[`../components/`](../components/README.md)). Never-down, measured over the
package's tracked code by relative import, `evaluators-deprecated/` excluded:
the only imports that reach up and then down into a sibling's shelf are the
dated `distilling` exception the eslint config lists in
`STUDY_LENSES_LIB_EXCEPTIONS`
(`git grep -nE "from '[./]+languages/js/lib/" -- src/lib/study-lenses ':!src/lib/study-lenses/languages/js' ':!src/lib/study-lenses/evaluators-deprecated'`
lists them, every one the orchestrator's import of `distilling`; the same form
over `lenses/lib/`, `languages/scm/lib/` and `orchestrate/lib/` lists none). The
eslint config's tier 1 checks every shelf inside another region — a `lib/` or a
`components/` at any depth, nested shelves such as
`languages/js/evaluators/lib/` and `lenses/writeme/lib/` included — and the
shelf test (`eslint-rules/tests/study-lenses-shelves.test.ts`) checks the
reaches the zones cannot see, one member of a region into a sibling's shelf
inside it, over the same tracked files read by import syntax; it admits the
dated exception and fails when it is no longer used. The page under `src/pages/`
that imports `languages/js/lib/engine/` and the deprecated tree's imports are
outside the package's own code;
[`../languages/README.md`](../languages/README.md) names them. Each library
states its own contract in its own directory.

A leaf may consume a contract's **structural fact-types** (a scope graph, an
AST) **type-only** when that structure is the leaf's own subject: a type-only
import creates no runtime dependency and no import cycle — and no cycle can
arise from the other direction either, because a leaf never runtime-imports a
package region, while a region may call a leaf (the JavaScript module
runtime-imports `scanning/`, then a member of this shelf, to derive its
tokens-stage input-element sequence). The leaf stays blind to the lifecycle,
levels, and lenses built on those facts. This widens a "no package region even
for types" rule, scoped to structural fact-types a leaf genuinely projects. "A
contract's" is broader than the tree: the fact-types a leaf projects today are
the JavaScript module's `Facts` (`languages/js/embodiments/js/types.ts`), which
the embodiment contract carries only as an opaque parameter
(`Embodiment<Facts = unknown>`, `contracts/embodiments/types.ts`). Two members
read a contract's own envelope: `embodiment-brand/` freezes and marks the
embodiment, whose type is its whole subject, and `showing/` words messages and
wraps a run's handle, the message, map, notional-machine and evaluator kinds'
shapes its subject.

- [`coaithor/`](./coaithor/README.md) — the language-blind program generator: a
  seed, a prompt and the caller's context in, a snippet a local model wrote out,
  checked and repaired by the caller's injected check (planned).
- [`embodiment-brand/`](./embodiment-brand/README.md) — the one immutability
  boundary: the function every embodiment module passes its result through,
  which deep-freezes and brands it, and the guard that recognises the brand.
- [`local-llm/`](./local-llm/README.md) — the device-local LLM runtime: brings a
  small model up on the learner's own machine and turns a model prompt into
  generated code, or refuses with a typed cause.
- [`showing/`](./showing/README.md) — the crossing from canonical data to what a
  learner is shown: resolving a message, projecting a span through the text map,
  reading the map the other way, and wrapping a run so that its events arrive
  shown.
- [`utils/`](./utils/README.md) — the deep-object utilities: deep freeze, freeze
  in place, freeze except a named set, clone, clone-and-freeze, merge, equality,
  a plain-object test and a debounce — the package's own copy of the
  repository's `src/lib/utils/`, kept so that no import in the package's code
  resolves outside `study-lenses/`, for self-containedness; the root copy stays
  for the rest of the repository, and the package's code imports this one by
  relative path rather than through the `@utils` alias, which resolves to the
  root copy. One member is the package's alone, with no root copy:
  `seeded-random`, the reproducible series every lens reaches here.

## Where the rest went

The JavaScript leaves and the Scheme shelf live under their languages, not here,
and each states its own contract there:

- `classifying/`, `distilling/`, `engine/`, `loop-guard/`, `questioning/`,
  `scanning/`, `scoping/`, `screening/` →
  [`../languages/js/lib/`](../languages/js/README.md) — acorn or eslint-scope at
  runtime, or importers of the JavaScript module's facts (`loop-guard` by the
  ground that its implementation is JavaScript-specific).
- `scheming/` — the shelf of Scheme machinery, with its `reading/`, `skimming/`,
  its own inner `lib/lexing/` and its sandbox →
  [`../languages/scm/`](../languages/scm/README.md). The admission argument this
  README used to make for it — knowing a language is not knowing the package's
  domain — is stated as the language axis's rule in
  [`../languages/README.md`](../languages/README.md); what makes `scheming/lib/`
  a sub-tier (imported by the family's members and importing none of them back,
  so the parent is still not a layer) moved with the shelf and stands in its own
  README.
- `questioning/`'s admission argument — the shelf's "no levels" bar means
  language levels, every child implements `Questioner`, a higher-order
  questioner composes its siblings inside the family — moved with it:
  [`../languages/js/lib/README.md`](../languages/js/lib/README.md) points at it,
  and
  [`../languages/js/lib/questioning/README.md`](../languages/js/lib/questioning/README.md)
  makes it.

Two members, `execution-handle` and `environment-refusal`, import only the
evaluator contract's types and word nothing about JavaScript, so they could
serve another language's evaluators; they stay on the JavaScript evaluators'
shelf because nothing outside those evaluators imports them. What does force a
move is a second language importing a leaf: a leaf on a language's shelf is out
of another language's reach, so one that knows no language moves to this shelf,
and one that knows its language is published on that language's public surface
and imported across — the orchestrator or a contract reaching into a language is
a dated edge to retire, not a move
([`../languages/README.md`](../languages/README.md) states the deprecated axis's
version, where a language left there imports no other).

This shelf carries a `README.md` and no `DOCS.md`: a `lib/` is a shelf of
independent leaves rather than one functional unit, so it has no single
architecture to describe and no data flow of its own, as with every container
directory. Each entry above states its own, in its own directory.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- Siblings: [`../contracts/`](../contracts/README.md),
  [`../components/`](../components/README.md),
  [`../lenses/`](../lenses/README.md),
  [`../evaluators/`](../evaluators/README.md),
  [`../languages/`](../languages/README.md),
  [`../orchestrate/`](../orchestrate/README.md).
- The language-private shelves:
  [`../languages/js/lib/`](../languages/js/lib/README.md),
  [`../languages/scm/lib/`](../languages/scm/lib/README.md).
