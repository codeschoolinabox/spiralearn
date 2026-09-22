<!-- cspell:ignore socratizing quizzing unbuilt -->

# lib

Shared leaf libraries of the study-lenses package: peer-independent machinery
any region may import directly. Nothing here knows the package's domain — no
lifecycle phases, no levels, no lenses; each library states its own contract in
its own directory. A leaf may consume embody's **structural fact-types** (a
scope graph, an AST) **type-only** when that structure is the leaf's own
subject: a type-only import creates no runtime dependency and no import cycle —
and no cycle can arise from the other direction either, because a leaf never
runtime-imports a package region, while a region may call a leaf (embody
runtime-imports one, `scanning/`, to derive its tokens-stage input-element
sequence — human ruling 2026-08-18). The leaf stays blind to the lifecycle,
levels, and lenses built on those facts. This is a widening of the original "no
package region even for types" rule, scoped to structural fact-types a leaf
genuinely projects.

Two entries below are parent directories, not leaves. `scheming/` holds a family
of one subject — Scheme: machinery that knows the language and nothing of the
package built on it. It is admissible on this tier's own terms, and for the same
reason the existing leaves are: knowing a language is not knowing the package's
domain. Its members are language-level-blind, lens-blind and lifecycle-blind
exactly as `scanning/` and `classifying/` are, and they carry Scheme knowledge
where those carry JavaScript knowledge. The parent directory itself adds no
machinery — it composes nothing and runs nothing — and exists to scope the
family and state its admission rule. **That is no longer true of the region as a
whole**, and the sentence that said so is amended rather than argued around
(2026-09-17): `scheming/lib/` is a sub-tier holding the lexical contract two
members share. Like `questioning/`'s own shared truth, it is imported **down**
into by the family's members and imports none of them back, so nothing on this
tier reaches through it and the parent is still not a layer.

The other is `questioning/`, which holds a family of one kind — questioners —
plus, in the parent itself, only the kind's definition and shared truth (the
`Questioner` envelope, the BLOCK-model grid, taxonomies, leveling) as
documentation and types. It is admissible on this tier's own terms: the tier's
"no levels" bar means **language levels**, and the questioning parent and every
questioner under it are language-level-blind and lens-blind, and read no
lifecycle payload — the embodiment's study layer crosses the kind's type
boundary, and a law of the kind bars any questioner from reading it. The tier's
existing leaves already carry pedagogical domain models (classifying's
`Category`/`Role`, socratizing's framework stack), so the parent changes the
tier's depth, not its kind. The parent itself adds no machinery — it composes
nothing and runs nothing — and what may live inside is governed by the family's
admission rule: every child implements `Questioner`. Leaf questioners qualify as
tier leaves in their own right; a higher-order questioner (designated, unbuilt)
consumes its sibling questioners as its internal strategy, and that reach never
leaves the family — composition stays inside the parent directory, off the
tier's shared surface.

- [classifying/](../languages/js/lib/classifying/README.md) — exhaustive,
  selection-free syntax-element classification: one frozen `ClassifiedToken` per
  source token (category, role, partner) from a snippet's Acorn tokens + AST.
- [distilling/](../languages/js/lib/distilling/README.md) — an envelope-free
  reading of a program's parse and scope-analysis results: one frozen bundle of
  the token stream, the set-aside comments, the syntax tree, and the escape list
  of references no program scope resolves — or nothing at all when any stage the
  bundle needs did not complete. Values, never envelopes.
- [engine/](../languages/js/lib/engine/README.md) — the generic sandboxed
  streaming evaluator the evaluators region drives.
- [local-llm/](./local-llm/README.md) — the device-local LLM runtime: brings a
  small model up on the learner's own machine and turns a prompt into generated
  code, or refuses with a typed cause.
- [loop-guard/](../languages/js/lib/loop-guard/README.md) — line-preserving
  loop-guard splicer: finds each guarded loop and splices caller-supplied
  guard/reset call text into it without moving a line, returning the rewritten
  source and a count of loops guarded.
- [questioning/](../languages/js/lib/questioning/README.md) — a family of one
  kind, questioners: machinery turning embodiment facts into frozen, grid-tagged
  question items. The parent defines the kind (the `Questioner` envelope, the
  BLOCK-model grid types) and carries questioning's application of the package
  pedagogy; today's questioners are socratizing (the open register: questions a
  human judges) and quizzing (the closed register: questions a machine grades).
- [scanning/](../languages/js/lib/scanning/README.md) — the specification's own
  reading of a token stream: one frozen `InputElement` per span (kind, half-open
  span, verbatim slice, and the indices of the parser tokens it wraps) folded
  from embody's tokens fact, tiling the source exactly, for consumers that must
  account for every character rather than every token.
- [scheming/](../languages/scm/lib/README.md) — a region of one subject, Scheme:
  machinery that knows the language and nothing of the package built on it,
  organized by Scheme's own stage list
  (`source → read → import → expand → evaluate`). Its members are reading — the
  reader, which drains a whole source string into the datums it contains, with a
  two-way span projection tying each datum back to its text, or refuses with
  typed failures — and skimming, a projection of the same stage that drains the
  same string into a flat n-ary array for a tree view, or into cons cells
  carrying verbatim lexemes for a box-and-pointer one. Reading's product is a
  **datum** — plain nested data, cons cells and bare values — not a syntax tree,
  and not JavaScript. Beneath both sits the region's own `lib/`, holding the
  lexical seam they share.
- [scoping/](../languages/js/lib/scoping/README.md) — a flat, per-declaration
  usage view of a program's variables: one frozen `VariableUsage` per
  `let`/`const` binding (name, kind, post-declaration read/write counts,
  declared identifier node, and whether it is exported) folded from embody's
  scope environment, for scope-aware consumers.
- [screening/](../languages/js/lib/screening/README.md) — the generic
  default-deny walk over a curated slice of JavaScript: one frozen `Violation`
  per place a parsed program leaves the slice an allowlist's node-rule table
  describes, plus the two data artifacts that walk depends on — the parse
  settings its soundness is relative to, and the structural floor a caller
  unions under a table it derived by inventorying an existing program.

This tier directory carries a `README.md` and no `DOCS.md`: a `lib/` tier is a
shelf of independent leaves rather than one functional unit, so it has no single
architecture to describe and no data flow of its own (human ruling 2026-09-16).
Each entry below states its own, in its own directory.

Package root: [../README.md](../README.md).
