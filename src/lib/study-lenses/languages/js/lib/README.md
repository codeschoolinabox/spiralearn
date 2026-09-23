<!-- cspell:ignore socratizing quizzing unbuilt embodiments -->

# languages/js/lib

The JavaScript language's private leaf libraries: machinery that knows
JavaScript — acorn's tokens and syntax tree, eslint-scope's scopes, the worker
that runs a program — and nothing of the package's domain. No lifecycle phases,
no levels, no lenses; each library states its own contract in its own directory.
The eight leaves live here rather than on the package's shared
[`lib/`](../../../lib/README.md) because this language is what imports them, and
the layout ruling of 2026-09-20/21 put the JavaScript-only leaves under the
language — a placement the shelf rule, **up-or-across**, allows and does not
require (human rulings 2026-09-23; the layout ruling; `loop-guard` by the
human's word, "that implementation is js-specific", 2026-09-21; their move here
is ledgered under § The layout transport, row 71, in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`).

The package shelf's rules hold here too. A leaf may consume a contract's
**structural fact-types** (a scope graph, an AST) **type-only** when that
structure is the leaf's own subject: a type-only import creates no runtime
dependency and no import cycle — and no cycle can arise from the other direction
either, because a leaf's non-test code never runtime-imports a package region,
while a region may call a leaf (the JavaScript module runtime-imports
`scanning/` to derive its tokens-stage input-element sequence — human ruling
2026-08-18, a widening of the original "no package region even for types" rule,
scoped to structural fact-types a leaf genuinely projects). The leaf stays blind
to the lifecycle, levels, and lenses built on those facts. **No leaf here is
imported from outside this language, except the four named next, each on its way
out**; a leaf a second language comes to import moves up to the package's
`lib/`, since a language never imports another (the human's test of 2026-09-21,
"could these ever be used by other language evaluators?", asked the same
question ahead of the importer; it is judgement now, not a rule). Two leaves are
still reached from outside the language today — `distilling` by the
orchestrator, `distilling` and `screening` by the level contract — and are
ledgered for the Phase 0 units that retire the edges; `engine` and `loop-guard`
are reached by `evaluators-deprecated/`, which is ruled deleted, and `engine` by
one page under `src/pages/`.

- [`classifying/`](./classifying/README.md) — exhaustive, selection-free
  syntax-element classification: one frozen `ClassifiedToken` per source token
  (category, role, partner) from a snippet's acorn tokens + AST.
- [`distilling/`](./distilling/README.md) — an envelope-free reading of a
  program's parse and scope-analysis results: one frozen bundle of the token
  stream, the set-aside comments, the syntax tree, and the escape list of
  references no program scope resolves — or nothing at all when any stage the
  bundle needs did not complete. Values, never envelopes.
- [`engine/`](./engine/README.md) — the generic sandboxed streaming evaluator
  the evaluators drive.
- [`loop-guard/`](./loop-guard/README.md) — line-preserving loop-guard splicer:
  finds each guarded loop and splices caller-supplied guard/reset call text into
  it without moving a line, returning the rewritten source and a count of loops
  guarded.
- [`questioning/`](./questioning/README.md) — a family of one kind, questioners:
  machinery turning embodiment facts into frozen, grid-tagged question items.
  The parent defines the kind (the `Questioner` envelope, the BLOCK-model grid
  types) and carries questioning's application of the package pedagogy; today's
  questioners are socratizing (the open register: questions a human judges) and
  quizzing (the closed register: questions a machine grades). Its admission on a
  leaf tier — the tier's "no levels" bar means language levels, every child
  implements `Questioner`, a higher-order questioner composes its siblings
  inside the family — is argued in its own README.
- [`scanning/`](./scanning/README.md) — the specification's own reading of a
  token stream: one frozen `InputElement` per span (kind, half-open span,
  verbatim slice, and the indices of the parser tokens it wraps) folded from the
  module's tokens fact, tiling the source exactly, for consumers that must
  account for every character rather than every token.
- [`scoping/`](./scoping/README.md) — a flat, per-declaration usage view of a
  program's variables: one frozen `VariableUsage` per `let`/`const` binding
  (name, kind, post-declaration read/write counts, declared identifier node, and
  whether it is exported) folded from the module's scope environment, for
  scope-aware consumers.
- [`screening/`](./screening/README.md) — the generic default-deny walk over a
  curated slice of JavaScript: one frozen `Violation` per place a parsed program
  leaves the slice an allowlist's node-rule table describes, plus the two data
  artifacts that walk depends on — the parse settings its soundness is relative
  to, and the structural floor a caller unions under a table it derived by
  inventorying an existing program.

This shelf carries a `README.md` and no `DOCS.md`: a shelf of independent leaves
has no single architecture to describe (human ruling 2026-09-16, generalised to
every container directory on 2026-09-21).

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Siblings: [`../embodiments/js/`](../embodiments/js/README.md),
  [`../lenses/`](../lenses/README.md),
  [`../evaluators/`](../evaluators/README.md),
  [`../levels/`](../levels/README.md).
- The package's generic leaves: [`../../../lib/`](../../../lib/README.md).
