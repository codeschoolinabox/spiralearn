# `lenses/lib/` — shared lens helpers

Cross-lens helpers that belong to no single lens. Code here is imported by two
or more lenses and must stay lens-agnostic.

## What belongs here

- **Cross-lens.** Used by more than one lens. A helper used by exactly one lens
  lives in that lens's own `lib/` instead.
- **React-free.** Plain TypeScript / CodeMirror extensions — no JSX, no React
  hooks. Lens-specific React wiring stays in each lens's `index.tsx`.

  **One scoped exemption: `scheme-drawings/` may hold JSX** (human ruling
  2026-09-18; the subtree was named `scheme-views/` when that ruling was made
  and was renamed by human ruling 2026-09-19 — see below. The exemption follows
  the subtree, not the old name). It is the only subtree exempt, the exemption
  does not extend to its siblings, and `scheme/` beside it is held to the rule
  in full — nothing under `scheme/` imports React, not even as a type. The
  reason is measurable: **6,680 lines** of shared React drawings serve nine
  Scheme lenses, and the alternative is nine copies. The prototype bench
  measured what that costs — **7,416 lines of per-lens chrome against 4,617
  lines of actual pictures, and 22+ independently invented idioms for the same
  five widgets** — so the rule's own purpose, keeping lenses from diverging, is
  what the exemption serves. Lens-specific React wiring still stays in each
  lens's `index.tsx`; what lives in `scheme-drawings/` is the shared drawing
  library, not any lens's wiring.

- **Leaf-level.** Shared leaf libraries are ordinary imports for any lens (per
  the region purity rule in
  [`../../contracts/lenses/README.md`](../../contracts/lenses/README.md));
  nothing here may import from embody, the orchestrator, or any lens.

## Notes

- A helper's unit test lives beside it here (`*.test.ts`), not under a consuming
  lens's `tests/`, so the test follows the code it covers.

## Current contents

- `js-keywords.ts` — bare JavaScript keyword strings, completed as plain text
  (spelling help, never structure).
- `snippet-free-autocomplete.ts` — a CodeMirror autocomplete extension offering
  JS keywords + already-typed in-buffer identifiers only (NO `for`/`if`/
  `function` snippet templates, no completion of un-typed identifiers). Used by
  recall lenses (e.g. `writeme`). Tested in `snippet-free-autocomplete.test.ts`.
- `seeded-random.ts` — mulberry32: reproducible blanking and shuffling from an
  integer seed. Language-agnostic by design, so it sits flat here rather than
  under a language subdirectory.
- `scheme/` — the Scheme shape helpers: the source↔tree index, the two shapes of
  a source and the crossing between them, and lexical classification.
  React-free. Nine Scheme lenses **will** consume it; at this increment none
  exists yet, so the cross-lens rule is satisfied prospectively against the
  roster the human set 2026-09-18. See
  [`../../languages/scm/lib/shapes/README.md`](../../languages/scm/lib/shapes/README.md).
- `scheme-drawings/` — the shared Scheme drawings and their shell: eight
  pictures of one tree, the fixed anatomy they are seated in, and the
  `Drawing`/`DrawingProperties` contract between them. **JSX, by the ruling
  above.** See
  [`../../languages/scm/lenses/lib/drawings/README.md`](../../languages/scm/lenses/lib/drawings/README.md).

  **Named `drawings` rather than `views`** (human ruling 2026-09-19). _View_ is
  already taken twice in this region:
  [`../../contracts/lenses/README.md`](../../contracts/lenses/README.md) uses it
  for what a whole lens renders, and `lenses/writeme/types.ts` publishes a live
  `ViewMode`. Nine lenses will import this subtree's types, and a `View` meaning
  _a picture of a tree_ in a region whose own document says the word means
  something else is one ambiguity too many. Its types are `Drawing` and
  `DrawingProperties`, following the precedent already set when `ViewMode`
  became `DrawingMode` in `scheme/types.ts` for exactly this collision.
