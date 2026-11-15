<!-- cspell:ignore sexp sexps skimmed confusables -->

# slot-fill — Architecture & Decisions

[README.md](./README.md) says what this exercise is and names its vocabulary;
this document constrains its structure — the shape each function's
implementation is held against, not what the code happens to do.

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
- **Imports, in the core.** Skimming's types, and the generic freeze utility for
  the constants. Never React, never another region's `lib/` shelf, never the
  expander — and never a random source: the series is a parameter.

## The lens

The lens is the core's caller: a lens object of the lens contract's generic
form, whose thin component holds the learner's working state and draws what the
lens's four pure functions derive. Everything it shows derives from what it
receives and that state.

### Working state

Local to one mount, disposable, never persisted:

- **the controls** — fraction, decoy count, show source and seed, taken from the
  settings once, when the lens mounts; the learner's controls change them;
- **the progress** — the core's, starting from the empty progress;
- **the pick** — a held chip, an aimed slot, or none;
- **the last move** — the chip put down and its placement, or none.

**One rule clears it:** whenever the puzzle changes — the fraction, the decoy
count or the seed changed, by any control — the progress, the pick and the last
move return to empty. "Start over" empties them and keeps the puzzle. Show
source never changes the puzzle and clears nothing. A host that hands the lens a
new snippet or embodiment mounts it afresh (the demo page keys the lens by the
source), so no progress outlives the program it belongs to.

### Execution phases

1. **Gate** (sync, pure, total) — the snippet and the embodiment in; out,
   whether an embodiment is present and the Scheme module's guard accepts its
   facts. The host runs it; the component may assume it held.
2. **Derive** (sync, pure, per render) — the settings, read from the
   configuration once at mount, each field its default where the configuration
   gives no usable value, and always values the core's control check admits; the
   skim, read from the embodiment through the guard, a `TypeError` where the
   gate did not hold (a host's breach); the puzzle, from the skim's tree, the
   controls' fraction and decoy count, and the series drawn from the controls'
   seed — built again only when one of those changes; the drawn program, laid
   out from the blanked tree with each open slot known by its path; and the
   words.
3. **Render** (mechanical) — the regions below, drawn from what Derive produced;
   nothing derived here that another region reads.
4. **Interact** (local) — the two-pick move, the controls, "new puzzle" (the
   seed plus one) and "start over", each updating the working state and
   re-entering Derive.

### The two-pick move

A move is two picks. Picking a chip holds it; picking the held chip again
releases it; picking another chip moves the hold. Picking an open slot with a
chip held makes the move; with nothing held, it aims the slot; picking another
open slot moves the aim, picking the aimed slot again releases it, and picking a
chip with a slot aimed makes the move. After any move — placed, refused or
ignored — the pick returns to none, and the move's outcome is the feedback. A
filled slot and a placed chip are not offered: neither is a button. The held
chip and the aimed slot show it, to sight and to assistive technology, as
pressed.

### The board

Its regions, in this order, each always in its place: the **task** — one
sentence; the **status** — slots filled of slots, placements refused; the
**notes** — what the board cannot offer, when it cannot (a program the skimmer
could not read whole, nothing to put back, fewer decoys than asked); the
**stage** — the **source**, only while show source is on and otherwise not drawn
at all, then the **drawn program**, then the **bank** of the chips not yet
placed; the **feedback** — the last move's outcome, announced politely to
assistive technology; and the **controls** — the fraction as a slider with how
many pieces it hides of how many, the decoy count as a choice of none, two, four
or eight (the configured count offered too when it is none of these), show
source as a switch, "new puzzle" and "start over". Solved, the leftover chips
are named as the ones that never had a place. The region names are the drawings'
shell's, so that seating the board in that shell, should the lens ever be seated
there, is a move rather than a rename.

### Data flow

```mermaid
flowchart TD
    P[("the pair + configuration<br/>snippet · embodiment · config")] -->|"read the settings once, at mount — pure, defaults per field"| W[("working state<br/>controls · progress · pick · last move")]
    P -->|"read the skim through the module's guard — pure"| SK[("the skim<br/>tree · spans · failures")]
    SK -->|"the tree"| PZ[("puzzle")]
    W -->|"fraction · decoy count · the series from the seed"| PZ
    PZ -->|"blanked with the progress, laid out — pure, iterative"| DP[("drawn program<br/>board items, open slots by path")]
    W -->|"progress"| DP
    PZ -->|"in words — pure"| CP[("the words<br/>task · status · notes · lifted · feedback · leftover")]
    W -->|"progress · last move · decoys asked"| CP
    SK -->|"read whole or not"| CP
    PZ -->|"the chips not yet placed"| BK[("bank")]
    W -->|"progress"| BK
    P -->|"the source, while show source is on"| SRC[("source")]
    DP & CP & BK & SRC -->|"render — mechanical"| V["the regions on screen"]
    V -->|"a pick, a move, a control, new puzzle, start over"| W
```

### Structural constraints

- **Only `index.tsx` imports React.** The lens's four pure functions import
  none, like the exercise's eight; `index.tsx` also imports the stylesheet.
- **Imports, in the lens.** The core; the Scheme module object, for its guard;
  `seededRandom` and `freezeInPlace` from the package's `lib/utils/`; the
  contracts' types, type-only; React. Never the orchestrator, never another
  language, never a drawing or the shell — the lens draws its own text board
  rather than seating in them.
- **The hidden text never reaches the page.** The drawn program is laid out from
  the blanked tree; an open slot's board item carries its path and no text, and
  every open slot is the same markup — the blank's one character and one
  accessible name — whatever it hides: a blank's width is an answer.
- **Depth-safe.** Laying out the drawn program is iterative, like the core's
  walks; the component maps a flat list of board items and never recurses over
  the tree.
- **Text, never markup.** Every leaf and chip is source a learner typed, and is
  rendered as text.
- **Learner copy.** Every word the board says is free of the package's machine
  vocabulary.
- **Scoped style.** The stylesheet styles only under the lens's own data
  attribute.

## Out of scope

- **Registration on an orchestrator's roster.** The live orchestrator mounts the
  lens contract's JavaScript form only; until one mounts the generic form, the
  demo page `src/pages/slot-fill-preview.tsx` is the lens's host.
- **The shared drawings and shell**
  ([`../components/drawings/`](../components/drawings/README.md)) — the lens
  draws its own text board rather than seating in them.
- **Progress across puzzles**, persistence, hints and mastery — in the core and
  in the lens. A new puzzle starts from the empty progress.
- **Decoding or classifying a leaf.** A leaf is source text; no decoy is
  invented by mutating one.

## Related

- [`./README.md`](./README.md) — the contract and the vocabulary.
- [`./ux/user-journeys.md`](./ux/user-journeys.md) — the user twin.
- [`./types/`](./types/) — the contract in TypeScript.
- [`../../lib/skimming/DOCS.md`](../../lib/skimming/DOCS.md) — how the tree is
  folded, and why it survives its own failures.
