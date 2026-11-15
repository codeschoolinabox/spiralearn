<!-- cspell:ignore sexp sexps skimmed confusables -->

# slot-fill

**Hide the leaves, keep the brackets, put them back.** This is the slot-fill
exercise for Scheme. It takes a skimmed tree, lifts a seeded fraction of its
leaves out into a shuffled bank, and judges each chip a learner puts back.
Matching is by text, not identity. Decoys are chips that no slot wants.

It has the two layers the lens contract's anatomy names. **The pure core** —
plain TypeScript, no React — in two parts: **the core**, the exercise's eight
functions, which build a puzzle, judge each move and say what a drawing may see,
and which every use of "the core" below means; and **the lens's own four**,
which read the settings and the skim, lay out the drawn program and say what
happened in words. **The thin component** — `index.tsx`, the lens object of the
contract's generic form and its board — holds the learner's working state and
draws what the core derived.

## Where this sits

A member of [`languages/scm/lenses/`](../README.md), the Scheme language's
machine lenses. The core consumes:

- the element shape of a skimmed source,
  [`../../lib/skimming/types.ts`](../../lib/skimming/types.ts) — `SexpSequence`
  and `SexpPath`, types only;
- the generic freeze utility in `src/lib/study-lenses/lib/utils/`, for its
  constants only.

It imports nothing else. It walks the tree itself, iteratively (see
[`DOCS.md` § Structural constraints](./DOCS.md#structural-constraints)), so it
does not borrow the recursive walk in
[`../../lib/shapes/`](../../lib/shapes/README.md). And randomness arrives as a
parameter — the **series** below — so no part of the core keeps a counter or
draws a number of its own; the lens adapts the package's seeded series,
`src/lib/study-lenses/lib/utils/seeded-random.ts`, to it.

The lens consumes, beside the core:

- the lens contract's generic form,
  [`../../../../contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts),
  and the embodiment spine's types, type-only;
- the Scheme embodiment module,
  [`../../embodiments/scm/`](../../embodiments/scm/README.md) — its guard, read
  from the module object, the one way the lens opens the facts;
- `seededRandom` and `freezeInPlace` from the package's shelf;
- React, in `index.tsx` only.

No orchestrator mounts it yet: the live one mounts the contract's JavaScript
form only [read: `../../../../contracts/lenses/README.md` § Two forms — "The
live orchestrator mounts this form, and only this form"]. Its host is a demo
page, `src/pages/slot-fill-preview.tsx` (written with the component), which
settles a Scheme snippet, asks the Scheme module, builds the embodiment, runs
the lens's gate and hands the lens the pair.

## Ubiquitous language

| term                    | means                                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **tree**                | the skimmed tree a puzzle is built from — `skim`'s `tree`, leaves verbatim, partial when the source is broken                                                                                                                  |
| **document order**      | the order leaves are written in the source: a pre-order walk of the tree, a branch's members left to right                                                                                                                     |
| **candidate**           | one leaf of the tree with its path: something a puzzle may lift. **Every** leaf is one — a string with its quotes, a number, a dot, an abbreviation's marker (`'`, `` ` ``, `,`, `,@`)                                         |
| **slot**                | a candidate the puzzle lifted out. Its **text** is what goes back                                                                                                                                                              |
| **open slot**           | a slot no chip fills yet                                                                                                                                                                                                       |
| **unlifted vocabulary** | the distinct texts of the candidates the puzzle did not lift, less any text a slot wants — the first source of decoys                                                                                                          |
| **blank**               | the one fixed leaf text every open slot shows in the blanked tree, the same for every slot whatever it hides                                                                                                                   |
| **blanked tree**        | the tree with every open slot's leaf replaced by the blank — the only tree a drawing is handed                                                                                                                                 |
| **chip**                | one piece in the bank: a text and a neutral id — the learner's "piece". ⚠ Not the boxes drawing's "lexeme chip", which is a drawn atom                                                                                         |
| **bank**                | every chip of a puzzle, shuffled — one per slot, plus the decoys                                                                                                                                                               |
| **decoy**               | a chip whose text no slot wants. A chip carries no mark saying it is one                                                                                                                                                       |
| **confusables**         | the editorial table of spellings a learner mixes up (`car` and `cdr`, `let` and `let*`) — the second source of decoys                                                                                                          |
| **controls**            | the two numbers the core reads: the **fraction** of candidates lifted, and the **decoy count** asked for. Two of the exercise's three controls (§ The three controls)                                                          |
| **show source**         | the third control: whether the source text is on screen (transcription) or not (recall). The lens's display choice; **the core never reads it**                                                                                |
| **series**              | the random series a puzzle draws from: for each index, a number in `[0, 1)`, the same number every time that index is asked                                                                                                    |
| **puzzle**              | what the core builds: the tree, its slots in document order, the bank, and how many candidates the tree held                                                                                                                   |
| **progress**            | which slots are filled and by which chip, and how many placements were refused                                                                                                                                                 |
| **move**                | one attempt to put one chip in one slot                                                                                                                                                                                        |
| **placement**           | the outcome of a move — placed, refused, or ignored with its reason — and the progress after it                                                                                                                                |
| **board**               | a puzzle being played: the puzzle and its progress. ⚠ Not the **drawn program**, the one region of the lens that shows the tree                                                                                                |
| **solved**              | every slot filled. A puzzle with no slots is never solved                                                                                                                                                                      |
| **settings**            | the four values the lens reads from its configuration — fraction, decoy count, show source, seed — each falling back to its default where the configuration gives no usable value                                              |
| **seed**                | the number the puzzle's series is drawn from, `1` by default; a new puzzle is the next seed, one more                                                                                                                          |
| **drawn program**       | the program as the lens draws it: one line per top-level form, its brackets and leaves as text, each open slot a blank, each filled slot its leaf. Its unit is a **board item** — a bracket, a leaf, a slot, the end of a line |
| **pick**                | the first half of a move, waiting for the second: a **held chip**, picked first and waiting for a slot, or an **aimed slot**, picked first and waiting for a chip. One pick at a time                                          |
| **new puzzle**          | the same program and controls under the next seed                                                                                                                                                                              |
| **start over**          | the same puzzle again, its progress emptied                                                                                                                                                                                    |

⚠ **Homonyms, resolved here.**

- **blank.** Shapes' blank is "a slot standing in for a hidden sexp", and the
  drawings take one as an annotation — `{ as: 'blank' }` at a path — with a
  `blankWidthIsNeutral` capability per drawing. Here the slot is the position
  and the blank is the leaf text drawn in its place. The lens draws its own text
  program today, laid out from the blanked tree with each open slot known by its
  path; a shared drawing, were the lens seated in one, would take the blanked
  tree **and** a blank annotation at each open slot's path, so one that draws
  the blank channel styles the slot and one that does not still shows the
  blank's character, never the hidden text.
- **controls.** The core's two controls are two of the exercise's three; the
  lens draws all three, with "new puzzle" and "start over", in its **controls**
  region. The drawings' word for a declared control is **knob**; this lens
  declares none, since it draws its own text board rather than seating in the
  drawings' shell, which draws knobs.
- **leaf** is skimming's word unchanged: this module narrows nothing, so every
  leaf is a candidate. **Lexeme**, skimming's "run of source characters", is
  used here only in that sense.

## What crosses the boundary

In: a tree (`SexpSequence`), the controls, and a series. Out: a puzzle, frozen
shallowly around the caller's tree as given
([`DOCS.md` § Structural constraints](./DOCS.md#structural-constraints)), or a
`RangeError` naming a control out of range; then, per move, a placement; on
demand, whether the puzzle is solved and its blanked tree. Two of the rules are
the human's, and this README is their home; each stub's JSDoc refines its own
rule and points here. **The count rule** — a fraction in `[0, 1]` lifts
`fraction × candidates`, rounded half-up, at least one when the fraction is
above zero and there is a candidate, never more than all. **The decoy order** —
the unlifted vocabulary first; then the confusables table, consulted only for
texts this program holds: the entries keyed by lifted texts first, then those
keyed by unlifted texts, and no others. Every function's exact rule is written
into its JSDoc with its tests:

- [`collect-candidates.ts`](./collect-candidates.ts) — every leaf, with its
  path, in document order;
- [`pick-slots.ts`](./pick-slots.ts) — how many candidates a fraction lifts, and
  which;
- [`make-decoys.ts`](./make-decoys.ts) and the table in
  [`confusables.ts`](./confusables.ts) — where decoys come from;
- [`shuffle.ts`](./shuffle.ts) — how the series reorders a list;
- [`build-puzzle.ts`](./build-puzzle.ts) — the entry: the controls checked, the
  bank dealt;
- [`place-chip.ts`](./place-chip.ts) and [`is-solved.ts`](./is-solved.ts) — the
  board's rules, starting from [`empty-progress.ts`](./empty-progress.ts);
- [`blank-tree.ts`](./blank-tree.ts) and [`blank.ts`](./blank.ts) — the picture.

The lens's own: [`read-settings.ts`](./read-settings.ts) — the settings;
[`read-skim.ts`](./read-skim.ts) — the skim, through the Scheme module's guard;
[`lay-out-board.ts`](./lay-out-board.ts) — the drawn program's items;
[`describe-board.ts`](./describe-board.ts) — every word the board says; and
[`index.tsx`](./index.tsx) — the lens object, its gate and its board.

The types are in [`types/`](./types/), one per file.

## Owns vs. excludes

**Owns** — the core: which leaves become slots, and how many; where decoys come
from; the bank's order and its ids; whether a chip fits a slot; when a board is
solved; what a drawing may see of an unsolved board. The lens: the settings and
their defaults; the seed; the board's arrangement and how a move is made; the
learner's working state; every word the board says.

**Excludes:**

- **Drawing, in the core.** The core's files import no React and touch no DOM;
  the lens draws. The lens is not seated in the shared drawings and their shell
  ([`../components/drawings/`](../components/drawings/README.md)) [measured:
  `git grep -n "components/drawings" --
  src/lib/study-lenses/languages/scm/lenses/slot-fill ':!*.md'` → nothing], so
  it draws its own text board. A chip's text is learner-typed source and the
  lens renders it as text, never as markup.
- **The source.** The core reads the tree alone — never the source text, never
  the spans, never the failures. A slot's text is its leaf, verbatim.
- **Show source.** A display control; nothing here changes with it.
- **Choosing a seed** or making a series, in the core — the lens owns both.
- **Persisting progress**, carrying it from one puzzle to the next, scoring
  beyond the refused count, hints, mastery — in the core and in the lens.
- **Registration** on an orchestrator's roster — none mounts the generic form
  yet.
- **Inventing typos as decoys.** A typo generator has to classify a leaf to
  mutate it sensibly, and classification comes from the lexer, never from a
  pattern over the text (shapes' rule 3); the core uses only texts the program
  or the table already holds.

## The three controls

The fraction, the decoy count and "show source" are three independent controls,
never one slider. "Half the leaves hidden, no decoys" and "two leaves hidden,
four chips lying" are different exercises, and one number cannot order them. The
core enforces the independence it can: **changing the decoy count never moves a
slot**, and **raising the fraction only adds slots**, for the same tree and
series. The third control is the lens's alone. The lens draws the three apart:
the fraction as a slider with the count it lifts in words, the decoy count as a
choice of none, two, four or eight (and the configured count, when it is none of
these), show source as a switch.

## Stated limits

- What the lexical seam cannot read never becomes a candidate: `skim` publishes
  no leaf for an unreadable token (`#\a`, `1.2.3`) or an unterminated string, so
  neither can be lifted [measured: `skim` over those sources, esbuild-bundled at
  `73da5216` — no leaf in either tree].
- A source leaf spelled exactly as the blank draws the same as an open slot. A
  drawing tells them apart by path, which the board always has.
- A lifted abbreviation marker takes its sugar with it: once `'` is the blank,
  the branch it headed no longer reads as an abbreviation to a drawing that
  finds sugar by its head's text, so `expandAbbreviations` cannot name it until
  the slot is filled.
- A small program may not afford the decoy count asked for. The bank then holds
  fewer decoys, and its length says how many were made.
- Depth changes no answer, but the blanked tree's cost grows with the total
  depth of the open slots' paths: with every slot open on a single chain it took
  61 ms at 2,000 levels and 1.5 s at 10,000 [measured: `blankTree` over such a
  chain at `4980e367`, esbuild-bundled, node v22.18.0].
- A progress belongs to its puzzle. Chip ids are bank positions, so a progress
  carried over from another puzzle can name real ids and paths and still be
  wrong; passing one is the caller's breach, and the core does not detect it.
  The lens therefore starts every new puzzle — the fraction or the decoy count
  changed, a new seed — from an empty progress.
- The board draws every bracket round: the skimmed tree keeps no bracket kind,
  so `[a b]` draws as `(a b)` [measured: `skim('[a b]').tree` is `[["a","b"]]`,
  bundled skim, node v22.18.0]. "Show source" shows the program as typed.
- The board is text only — no tree, boxes or pairs drawing, since the lens is
  not seated in the shared drawings.

## The user twin

`twin-doc: user` — [`ux/`](./ux/user-journeys.md). Its menu holds **user
journeys** only. The core's rules decide this exercise's pacing — what a wrong
placement earns, when a decoy shows itself, when the board is done — and pacing
is what a journey models. Wireframes are not owed: the board's arrangement is
stated once, in [`DOCS.md` § The lens](./DOCS.md#the-lens), and checked by eye
at the demo page. Personas are not owed: learners differ in where they arrive
from — the confusables carry other languages' spellings for that reason — but
not in what the board asks of them, which is the same for all. Stories are not
owed: no capability's done-ness is arguable once the journeys are written.

## What lives here

```text
slot-fill/
  README.md               ← you are here — the contract and the vocabulary
  DOCS.md                   the architectural sketch and the data flow
  ux/user-journeys.md       the user twin
  types/                    one type per file
  collect-candidates.ts     every leaf, with its path
  pick-slots.ts             the lifted fraction
  make-decoys.ts            decoy texts
  confusables.ts            the confusables table
  shuffle.ts                reorder by the series
  build-puzzle.ts           the entry
  empty-progress.ts         a board before any move
  place-chip.ts             one move
  is-solved.ts              the end
  blank.ts                  the blank
  blank-tree.ts             the picture a drawing gets
  index.tsx                 the lens object and its board — the thin component
  slot-fill.css             the board's look, scoped to the lens
  read-settings.ts          the settings, and the configuration's defaults
  read-skim.ts              the skim, through the Scheme module's guard
  lay-out-board.ts          the blanked tree as the drawn program's items
  describe-board.ts         what the board says
  tests/                    one file per kind of test, per function, added
                            with each function's rules; the whole board —
                            build, place, solve, blank — is replayed in
                            build-puzzle.property.test.ts
```

## Navigation

- Up: [`../README.md`](../README.md) — the Scheme lenses.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch.
- [`./ux/user-journeys.md`](./ux/user-journeys.md) — the user twin.
- [`../../lib/skimming/README.md`](../../lib/skimming/README.md) — the shape
  this module reads.
- [`../../lib/shapes/README.md`](../../lib/shapes/README.md) — the shared Scheme
  helpers, and shapes' four rules for drawings.
