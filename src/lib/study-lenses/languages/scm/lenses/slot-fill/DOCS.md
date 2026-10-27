<!-- cspell:ignore sexp sexps skimmed confusables -->

# slot-fill — Architecture & Decisions

[README.md](./README.md) says what this core is and names its vocabulary; this
document constrains its structure — the shape each function's implementation is
held against, not what the code happens to do.

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The core is **a pure build, then a pure board.** Building a puzzle runs once per
tree and controls; the board's three questions — place a chip, is it solved,
what may a drawing see — run once per move, each over the puzzle and the
progress so far. Nothing is asynchronous, nothing reads a clock, the source or
the environment, and nothing draws a random number of its own: every random
choice reads the series the caller passed.

## Execution phases

Building a puzzle:

1. **Check the controls** (sync, throws) — the entry's boundary. Input: the
   controls as given. Output: the same controls, known to be in range. A
   fraction outside `[0, 1]` or a decoy count that is not a whole number of
   chips fails loudly here, before any draw — never clamped, never defaulted.
2. **Collect** (sync, pure, total) — input: the tree. Output: every leaf with
   its path, in document order — the candidates. No leaf is skipped and none is
   classified.
3. **Lift** (sync, pure, total) — input: the candidates, the fraction, and the
   lifting part of the series. Output: the slots, in document order. How many is
   the count rule (README § What crosses the boundary); which is chosen so that,
   for one tree and series, a larger count only extends a smaller one.
4. **Choose decoys** (sync, pure, total) — input: the candidates, the slots, the
   decoy count, and the decoys' part of the series. Output: decoy texts, none of
   them a text any slot wants and no two alike, in the decoy order (README §
   What crosses the boundary); fewer than asked when the two sources run dry,
   none when no slot was lifted.
5. **Deal** (sync, pure, total) — input: the slots' texts, the decoy texts, and
   the dealing part of the series. Output: the bank — one chip per text,
   shuffled, each chip's id given after the shuffle by its place in the bank.
6. **Settle** (sync, pure) — returns the puzzle, frozen shallowly with every
   record it built: the caller's tree as given, the slots, the bank, the
   candidate count.

On the board, each call independent of the others:

1. **Place** (sync, pure, total) — input: the puzzle, the progress, a chip id
   and a slot path, the last two arbitrary strings from the page. Output: a
   placement — ignored, with its reason, when the move names no slot, no chip, a
   filled slot or a used chip; otherwise placed when their texts are equal, and
   refused, and counted, when they differ. Progress is never mutated; a new one
   is returned.
2. **Judge** (sync, pure, total) — input: the puzzle and the progress. Output:
   solved or not.
3. **Blank** (sync, pure, total) — input: the puzzle and the progress. Output:
   the blanked tree — the tree with each open slot's leaf replaced by the blank,
   and every other leaf as written.

## Data flow

```mermaid
flowchart TD
    T[("skimmed tree<br/>leaves verbatim, partial if broken")] -->|collect every leaf with its path, pure<br/>markers and dots included| C[candidates, document order]
    K0[controls] -->|check, throws on out of range| K[controls in range]
    C -->|lift a seeded fraction, pure<br/>its own part of the series| S[slots, document order]
    K --> S
    C -->|unlifted vocabulary, then the confusables table<br/>no text any slot wants, no two alike| D[decoy texts]
    S --> D
    K --> D
    S -->|deal slot texts and decoys, pure<br/>shuffled, ids by place| P[("puzzle<br/>tree · slots · bank · candidate count, frozen")]
    D --> P
    T -->|held by reference, never walked to freeze| P
    C -->|counted| P
    E[("empty progress")] --> G
    E --> J
    E --> B
    P -->|place one chip in one slot, pure<br/>match by text| G[("placement<br/>outcome + next progress")]
    G -.->|next move| G
    P -->|judge, pure| J[solved or not]
    G --> J
    P -->|open slots become the blank, pure<br/>untouched subtrees shared| B[("blanked tree<br/>the only tree a drawing gets")]
    G --> B
```

The series is drawn beside the phases rather than as a node: it is not data the
core transforms but the source of every choice, read in three parts that never
overlap. The source text, the spans and the failures of the skim appear nowhere
— the core never reads them.

## Structural constraints

- **Pure, synchronous and deterministic.** The same tree, controls and series
  give an equal puzzle, and the same puzzle, progress and move give an equal
  placement. No ambient random source, no clock, no I/O, no state between calls.
- **Each random choice reads a part of the series no other choice reads,** fixed
  in advance and never by how many draws another choice made. That is what makes
  the two independences structural rather than promised: the decoy count never
  moves a slot, and for one tree and series the slots at a fraction are a subset
  of the slots at any higher fraction. The exact parts are the entry's JSDoc.
- **The tree alone.** A slot's text is its leaf, verbatim — never a source
  slice, never a decoded value. Nothing here reads a span, a failure or the
  source, so a tree nobody typed builds a board as well as a skimmed one.
- **Loud at the entry, total after it.** Only the control check throws, and it
  counts a fraction that is not a finite number in `[0, 1]` — `NaN` and the
  infinities included — and a decoy count that is not a non-negative whole
  number as invalid. Every later phase answers every input the entry admits — an
  empty tree, a fraction of zero, a decoy count larger than any program. A
  series that returns a number outside `[0, 1)` breaks its own contract; the
  core still answers rather than throws, in the way the shuffle's JSDoc states.
- **Depth-safe throughout.** A tree's depth is the program's nesting, so nothing
  here recurses over a tree: every walk is iterative, as the skimmer's fold is,
  and there is no depth at which behaviour changes. That rules out a recursive
  freeze too. The puzzle holds the caller's tree by reference and never walks it
  to freeze it, and each record the core builds — a candidate, a chip, the
  puzzle, a progress, a rebuilt branch — is frozen shallowly as it is made,
  never by a utility that would descend into the tree it holds. The blanked tree
  rebuilds only the branches on a path to an open slot and shares every
  untouched subtree. **This departs from the conventions' deep-freeze rule in
  one place, by design:** the caller's tree, and the subtrees of it a blanked
  tree shares, come back exactly as frozen as they arrived — completely for a
  skimmed tree, which `skim` freezes as it folds [read:
  `../../lib/skimming/skim.ts`, each branch passed to `Object.freeze` at close];
  not at all for a tree a caller built and left mutable.
- **Plain data, own entries only.** Records and arrays out, no `Map`, `Set` or
  class. Every lookup by a string from outside — a chip id, a slot path, a leaf
  text looked up in the confusables table — reads own entries only, and every
  record keyed by a leaf text or a path while the core works is built without a
  prototype (or is a local `Map` or `Set`, never frozen and never returned), so
  `constructor` or `__proto__` is an ordinary key, never an inherited member.
- **Nothing tells a decoy apart.** No chip carries a decoy mark, and ids are
  given by bank position after the shuffle, so neither the data nor the order of
  ids says which chips have slots.
- **A blank leaks nothing.** One fixed leaf text for every open slot, whatever
  it hides or how long — shapes' rule that a blank's width is an answer.
- **Imports.** Skimming's types, and the generic freeze utility for the
  constants. Never React, never another region's `lib/` shelf, never the
  expander — and never a random source: the series is a parameter.

## Out of scope

- **The lens object and its component.** There is no `index.tsx` and no
  registration. The lens contract,
  [`contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts), takes
  only the JavaScript embodiment [read: its `Embodiment` import from
  `languages/js/embodiments/js/types.js`], and no Scheme embodiment publishes
  the phases a Scheme lens would read; pointing the contract at the generic
  embodiment is an architectural change for the human, and the lens object waits
  for it.
- **Where lenses live.**
  [`contracts/lenses/README.md`](../../../../contracts/lenses/README.md) still
  says every lens lives in its own directory beside it [read: its opening
  paragraph, "every lens lives in its own directory here"]; machine lenses live
  under `languages/<id>/lenses/`. That sentence is the contract README's to
  correct, not this module's.
- **Drawing, the shell, knobs, show source** — the lens and the drawings.
- **The series.** Choosing a seed and adapting the seeded series to the
  parameter is the caller's.
- **Progress across puzzles**, persistence, hints and mastery. A new puzzle
  starts from the empty progress.
- **Decoding or classifying a leaf.** A leaf is source text; no decoy is
  invented by mutating one.

## Related

- [`./README.md`](./README.md) — the contract and the vocabulary.
- [`./ux/user-journeys.md`](./ux/user-journeys.md) — the user twin.
- [`./types/`](./types/) — the contract in TypeScript.
- [`../../lib/skimming/DOCS.md`](../../lib/skimming/DOCS.md) — how the tree is
  folded, and why it survives its own failures.
