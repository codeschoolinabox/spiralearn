<!-- cspell:ignore skimming scheming sexp sexps -->

# scheme — Architecture & Decisions

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

This region is a **library of answers**, not a pipeline with one entrance. A
lens asks it a question and gets a shape back. The phases below are the order
those answers depend on each other in, not a sequence anyone calls end to end.

Everything here is **pure and synchronous**. Nothing reads a clock, a network, a
DOM or a random device it was not handed a seed for. Every value it publishes is
plain JSON-carryable data.

## Execution phases

1. **Index** (sync, pure) — decide, for every character of the source, which
   sexp owns it. Filled innermost-wins, so a nested form beats its parent.
   _Input:_ the source text, the tree read from it, and each sexp's span.
   _Output:_ an owner and a nesting depth per character, the tree's paths in
   reading order, and the greatest depth reached.

2. **Segment** (sync, pure) — collapse that per-character answer into the fewest
   runs a document can render, each run carrying one owner and one verdict about
   whether the reader found a fault there. _Input:_ the per-character ownership,
   and the faults the reader reported. _Output:_ the source as consecutive runs,
   covering it exactly — no gaps, no overlaps.

3. **Classify** (sync, pure, consults the lexer) — say what each leaf **is**, by
   asking the real lexer rather than by inspecting characters. A leaf standing
   in head position whose text is on the editorial list is reported as a special
   form rather than a plain symbol, because position matters. _Input:_ the
   source text and the tree. _Output:_ a kind for every leaf. **Empty where
   there is no source** — a synthetic tree cannot be lexed, and guessing from
   leaf text is the retired regex again.

4. **Weigh** (sync, pure) — say how big a form is under the chosen metric.
   _Input:_ a sexp and a metric. _Output:_ a number. Under the default metric
   this number cannot change when a name changes.

5. **Re-shape** (sync, pure) — give the second **shape** of the same content:
   the same forms as cons cells rather than as element arrays. Two routes in,
   because a tree that was typed and a tree that was generated are different
   situations: one folds the real tokens a second time, the other derives
   right-nested pairs from the element array, which is exact because an element
   array cannot express an improper tail. _Input:_ a tree, with or without a
   source behind it. _Output:_ the same content as pairs, plus a shape every
   generic drawing can already draw.

6. **Cross** (sync, pure, declines) — translate a path from one shape's grammar
   into the other's. _Input:_ a path, and both answers about the source.
   _Output:_ the corresponding path, **or a decline with its reason**, so a
   drawing's shell can announce it rather than let a target vanish. Never a
   guess. The bare form — the path, or nothing — is a projection of this one, so
   there is one rule, not two that can drift.

## Data flow

```mermaid
flowchart TD
    src["Scheme source text"]
    tree["tree of forms, with a span for each"]
    faults["faults the reader found"]
    toks["classified tokens"]

    src -->|"read leniently: a tree even where it is malformed"| tree
    src -->|"read leniently"| faults
    src -->|"lex"| toks

    tree -->|"index, innermost owner wins, pure"| own["owner and depth per character"]
    own -->|"run-length encode with the fault verdict, linear"| seg["source as runs of one owner"]

    toks -->|"map each token back to the leaf that owns it"| kinds["a kind per leaf"]
    tree --> kinds
    faults --> seg

    tree -->|"weigh by node count, or by leaves, or by characters"| wt["a size per form"]

    src -->|"fold the same tokens a second way"| cons["the same content as pairs"]
    tree -->|"derive right-nested pairs, exact for a tree nobody typed"| cons
    cons -->|"re-shape a pair as a two-element form"| drawable["pairs in the shape a generic drawing reads"]

    tree --> cross
    cons --> cross
    cross{"can this path<br/>be translated?"}
    cross -->|"span and node class agree, and it crosses back"| addr["the same place, in the other grammar"]
    cross -->|"stale, no span, the dot, or nobody wrote it"| declined["a decline, with its reason"]
```

The lens is downstream of every leaf node here. Nothing in this diagram renders
anything; the drawings read these shapes and are documented next door.

## Structural constraints

**Degrade gracefully**

- **No source, no classification.** Asked to classify a tree nobody typed, the
  answer is an empty result and the caller colours by structure instead.
  Inventing a classification is the one thing a retired prototype was killed
  for.
- **A tree that failed to read is still a tree.** The reader upstream is lenient
  and always returns one, so every phase here accepts a tree that arrived with
  faults beside it. A drawing that blanks its stage on `(a b` has failed.
- **A character nobody owns stays unowned**, and is never attributed to a
  neighbour. **Ownership and keeping are separate channels, because they are
  separate questions.** A dropped character — an inner comment, a prefix the
  reader discarded — is _owned_ by the enclosing branch exactly as a bracket is,
  and is still not part of any sexp. **Whitespace inherits its surroundings**:
  it is discarded only when both sides of it were, so a comment reads as one run
  rather than as runs with holes where its blanks fall. The three residue states
  are not disjoint sets of owners, and four drawings would each have to compute
  the distinction themselves for want of a channel that said so. **Decline
  rather than guess**

- **The crossing drops what it cannot translate.** A mistranslated mark puts a
  learner's target on the wrong cell _silently_, which is worse than an absent
  one. A decline is a result, not a fault, and it carries its reason: a stale
  path, a tree with no spans, the dot (which the cons grammar consumes as syntax
  and gives no node), or a node nobody wrote — a structural pair, or a
  synthesized terminator.
- **The crossing matches on span AND node class, and a match must cross back.**
  A structural pair spans from its car through its last element, so it can share
  both span and class with the written list it ends in — the cons `$.0.1` of
  `(a (b c))` and the written `(b c)` — and only the round trip tells them
  apart: a match whose own crossing comes back elsewhere is declined. **The
  empty list is a class of its own**: a branch `[]` in one shape and a leaf
  `'()'` in the other. The class also keeps apart what the two readers recover
  around a stray dot — `( . )` is a branch holding the dot in one and `()` in
  the other. The exact rules are `cross-path.ts`'s.

**Fail at compile time**

- **The two path grammars may not be mixed.** The same text names a different
  node under each, both resolve, and both yield a span — so nothing at runtime
  can catch the mistake. A brand catches it at compile time — **the structural
  crossings carry it**, one minting a branded path and the other accepting only
  one — in one direction only, which upstream measured. One module re-keys a
  span index across it deliberately; what makes that safe is that **everything
  in one render is in one shape's terms, chosen together**. Mixing the grammars
  is forbidden; choosing one is not.

**Hold unconditionally**

- **A shape drawn without lexemes must be derivable from the tree alone** — not
  for text, not for geometry, not for weight.
- **Nothing here imports React, touches a DOM, or renders.**
- **Nothing here re-parses** — but it does **re-lex**. It consumes the reader's
  tree and never re-derives it; it does run the lexer a second time, because the
  reader discards the kinds by posture. Stated rather than hidden: the
  alternative is the hand-rolled classifier rule 3 forbids.
- **Nothing here decides pedagogy, except one judgement it names.** Which
  questions are worth asking belongs to a lens; which heads are special forms is
  an editorial list this module owns, because nine lenses need one answer rather
  than nine.

## Decisions

Three were put to the human and ruled on; the fourth is a standing obligation
that applying them uncovered. The measurements are in the frozen bench's
`FINDINGS.md`.

| decision                                                  | ruling                              | why it is not arbitrary                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sugar** — is a quoted form a shape or a spelling?       | Drawings **may** expand it by name  | `'()` and `(quote ())` fold to the _same_ two-element form, so this is a one-lexeme head substitution, not a structural invention. It also settled the depth question: a quoted form genuinely _is_ a level, and now the level has a name                                                                   |
| **Leaf colour** — where does a kind come from?            | From the lexer, **never** a regex   | The lexer already publishes the real classification for the same characters. A hand-rolled one implies a lexical judgement the reader deliberately refuses to publish                                                                                                                                       |
| **Weight** — what makes a form big?                       | Node count by default               | Under character count, renaming one variable moved **29 of 29** rectangles in a test drawing; under node count, **0 of 29**                                                                                                                                                                                 |
| **Blank width** — may a slot be as wide as what it hides? | **Unruled.** Reported, not enforced | Neutrality and alignment genuinely conflict: a neutral-width slot moves every following character, which breaks the premise of every drawing made on the text. For exactly this reason it is reported as a note rather than enforced as a gate, a posture this region holds rather than inventing an answer |

## Out of scope

- **Rendering.** No React, no DOM, no geometry in pixels. The drawings live in
  `../../lenses/components/drawings/`.
- **Parsing.** The reader upstream owns it, in two shapes, and this region
  consumes both.
- **Pedagogy.** Difficulty, scoring and question selection belong to a lens, as
  does _refusal_ in the lens region's sense — a lens that cannot serve is never
  offered. That is that region's word, not this module's; what a crossing does
  when it finds no counterpart is a **decline**.
- **Deciding which drawing a learner sees.** That is an exercise's call.

## Related

- [`README.md`](./README.md) — what this is, and the ubiquitous language
- [`../README.md`](../README.md) — the Scheme helper shelf this sits on, with
  the reader, the skimmer and the lexer it consumes
