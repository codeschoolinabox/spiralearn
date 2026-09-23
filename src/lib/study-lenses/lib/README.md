<!-- cspell:ignore embodiments -->

# lib

Shared leaf libraries of the study-lenses package: peer-independent machinery
any region may import directly. Nothing here knows the package's domain — no
lifecycle phases, no levels, no lenses — and, since the layout transport of
2026-09-21/22, nothing here knows a language either: a leaf that knows one lives
under that language ([`../languages/<id>/lib/`](../languages/README.md)), and
the test for staying here is the one the human put to two candidates on
2026-09-21 — "could these ever be used by other language evaluators?" — which
measured generic for both. Each library states its own contract in its own
directory.

A leaf may consume a contract's **structural fact-types** (a scope graph, an
AST) **type-only** when that structure is the leaf's own subject: a type-only
import creates no runtime dependency and no import cycle — and no cycle can
arise from the other direction either, because a leaf never runtime-imports a
package region, while a region may call a leaf (the JavaScript module
runtime-imports `scanning/`, then a member of this tier, to derive its
tokens-stage input-element sequence — human ruling 2026-08-18). The leaf stays
blind to the lifecycle, levels, and lenses built on those facts. This is a
widening of the original "no package region even for types" rule, scoped to
structural fact-types a leaf genuinely projects; the ruling's wording was
"embody's structural fact-types", and this document now says "a contract's"
because the fact-types a leaf projects are published by the embodiment contract
under `contracts/embodiments/` — a re-spelling of the same permission, rowed in
the ledger.

- [`../languages/js/evaluators/lib/environment-refusal/`](../languages/js/evaluators/lib/environment-refusal/README.md)
  — the engine-backed evaluators' shared environment refusal: the machinery's
  two prerequisites (`Worker`, `SharedArrayBuffer`) read and worded once, so no
  two evaluators drift on the sentence; host capabilities any worker-hosted
  evaluator of any language needs.
- [`../languages/js/evaluators/lib/execution-handle/`](../languages/js/evaluators/lib/execution-handle/README.md)
  — the execution-handle library: the factory that constructs the evaluator
  kind's handles, so the consumption laws every evaluator promises (inert
  creation, ignition, a memoized result, cancel, streaming) are built once and
  obeyed structurally; it imports only the kind contract's types.
- [`local-llm/`](./local-llm/README.md) — the device-local LLM runtime: brings a
  small model up on the learner's own machine and turns a prompt into generated
  code, or refuses with a typed cause.

## Where the rest went

Until the transport this shelf also held the eight JavaScript leaves and the
Scheme shelf. They are where they belong now, and each states its own contract
there:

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
  2026-09-17 that made `scheming/lib/` a sub-tier (imported down into by the
  family's members and importing none of them back, so the parent is still not a
  layer) moved with the shelf and stands in its own README.
- `questioning/`'s admission argument — the tier's "no levels" bar means
  language levels, every child implements `Questioner`, a higher-order
  questioner composes its siblings inside the family — moved with it:
  [`../languages/js/lib/README.md`](../languages/js/lib/README.md) points at it,
  and
  [`../languages/js/lib/questioning/README.md`](../languages/js/lib/questioning/README.md)
  makes it.

Two members arrived with the transport from the evaluators' shelf:
`execution-handle` and `environment-refusal`, which import only the evaluator
contract's types and word nothing about JavaScript. The rule that decides is a
test of need — the human's "could these ever be used by other language
evaluators?" — and a consumer arriving from outside a language is that need
showing, the hoisting trigger, not the definition
([`../languages/README.md`](../languages/README.md) states it).

This tier directory carries a `README.md` and no `DOCS.md`: a `lib/` tier is a
shelf of independent leaves rather than one functional unit, so it has no single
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
