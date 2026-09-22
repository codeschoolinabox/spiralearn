<!-- cspell:ignore skimming scheming sexp sexps quasiquote unquote splicing mulberry -->

# scheme

**The Scheme shape helpers.** React-free helpers every Scheme study lens needs:
the source↔tree index, the two shapes of a source and the crossing between them,
and lexical classification — the small pure functions that keep nine lenses from
each inventing their own answer to the same question.

**Written for:** a lens author working on Scheme source. Nothing here draws
anything; it is the layer under the drawings.

## Where this sits

A subdirectory of [`lenses/lib/`](../../../../lenses/lib/README.md), so that
region's three standing rules bind.

- **Cross-lens** — satisfied **prospectively**. Nine Scheme lenses will consume
  it, against the roster set by (human ruling 2026-09-18); at this increment
  none of them exists yet. The parent's contents list names this directory and
  says the same.
- **React-free** — holds in full. No JSX, no hooks, no `ComponentType`, not even
  as a type. The drawings live next door in `scheme-drawings/`, which holds JSX
  under a scoped exemption **now recorded in the parent README** (human ruling
  2026-09-18). That exemption is to that subtree and does not reach here.
- **Leaf-level** — holds. The parent's wording is _"nothing here may import from
  embody, the orchestrator, or any lens"_, which governs **import direction**: a
  leaf in the dependency graph. Every module here imports downward and sideways
  into nothing. A directory occupies that position exactly as well as a file
  does, and nesting is the house pattern — `orchestrate/lib/`, `evaluators/lib/`
  and `lenses/lib/` are all nested `lib/` directories under a region. ⚠ **An
  earlier draft read "leaf-level" as _flat files rather than a directory_** and
  asked for a human ruling on the grouping. That reading does not survive the
  sentence, and no ruling is owed. Recorded rather than deleted, because the
  draft's ask was put to the human and this is the answer.

Reproducible blanking and shuffling is **not** here: it knows no language, so it
sits flat beside this directory as
[`../../../../lenses/lib/seeded-random.ts`](../../../../lenses/lib/seeded-random.ts).

Consumes [`lib/scheming/skimming/`](../skimming/README.md) for both shapes of a
source, and `lib/scheming/lib/lexing/` for `scan`. That second import crosses
into a sub-tier which documents itself as closed to outsiders and which no
linter protects; it is made **under a human ruling recorded there**
(2026-09-18), with its reason and its cost.

## Why this exists, and why it is a directory

It was **measured into existence**, not designed. A disposable prototype bench
built eleven Scheme exercises and eleven drawings of Scheme source, and the same
handful of questions came up in every one: _which sexp owns this character? what
is this path in words? are these two trees the same shape? how do I say this
path in the other grammar?_ Where a helper did not exist, eleven answers grew —
and the bench measured the cost across those eleven: **7,416 lines of per-lens
chrome against 4,617 lines of actual pictures, and 22+ independently invented
idioms for the same five widgets.**

The roster is now nine rather than eleven, and the argument survives the cut:
the two that left are bench infrastructure and **12.7% of the measured lines**,
so 87.3% of that mass belongs to the nine. (One caveat kept honest: one of the
two was a drawing catalogue, so it is over-represented in the idiom count
specifically.)

The bench is frozen at
[`bench/`](../../../../../../../.planning-handoffs/scheme-lens-migration/bench/README.md).

**Why a directory rather than loose files in `lenses/lib/`:** these modules are
one contract. The ownership index decides what the segmentation encodes, and the
crossing's honesty depends on what the cons re-shaping guarantees. Splitting
them across the flat namespace would hide that they stand or fall together. The
repo's one-concept-per-file rule sets **granularity**; the directory is the
**grouping**. Both hold at once.

## Ubiquitous language

The naming contract. Functions, types, variables and docs use these words, and
no synonyms for them.

⚠ **Aligned to `lib/scheming/` upstream wherever a word is already taken.** A
term this module named differently from the region it consumes would be a
defect, and three were caught at AR-1: _projection_, _shape_ and _refusal_.

| term               | means                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **sexp**           | a leaf or a branch — the unit the reader publishes. There is no node type and no metadata                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **leaf**           | a **verbatim** source slice, as a string. `'"hi"'` keeps its quotes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **branch**         | one bracketed form's elements, in written order, as an array                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **form**           | any bracketed sexp, at any depth. ⚠ **Wider than upstream's**, where a form is one _top-level_ sexp. Used in the wide sense throughout this module                                                                                                                                                                                                                                                                                                                                                                                                          |
| **sequence**       | the whole source as an array of sexps. The **outer** array is not a form                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **path**           | `'$.0.1.2'` — sequence index, then one index per step. Total over the tree, leaves included. Never called an _address_                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **span**           | half-open `[start, end)` UTF-16 offsets. A branch spans its open delimiter through its close                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **owner**          | of one character: the **innermost** sexp whose span contains it. Answers _whose span covers this?_ — **not** _did the reader keep it?_                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **residue**        | what the reader made of a character: **sexp** (accounted for — a leaf's text, a branch's delimiters, or a blank that separates what was kept) · **inert** (outside every form) · **dropped** (inside a branch's span, so a branch owns it, and the reader kept nothing of it — an inner comment, a prefix with no datum). ⚠ **Dropped characters are owned**, and ownership is a different question from keeping. Whitespace **inherits its surroundings**: discarded only when both sides of it were, so a comment is one run rather than a run with holes |
| **shape**          | one of **two** answers about the same source: **elements** (n-ary arrays) or **cons** (pairs). Upstream's word — a _projection_ there is a whole member directory, and `skimming/` is one, _"in two shapes"_                                                                                                                                                                                                                                                                                                                                                |
| **crossing**       | translating a path from one shape's grammar into the other's                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **decline**        | a crossing that returns nothing rather than a wrong node. A result, not a fault. ⚠ **Not called a refusal:** upstream states _"failure and refusal are one concept, not two"_, and the lens region uses _refusal_ for a lens's applicability gate                                                                                                                                                                                                                                                                                                           |
| **drawing**        | one picture of one tree. This module's word for what the bench called a _view_ and what will live in `scheme-drawings/`. ⚠ The lens region uses **view** for what a whole lens renders, so that word is avoided here. The sibling directory was renamed from `scheme-views/` to `scheme-drawings/` for that reason (human ruling 2026-09-19), and its types are `Drawing`/`DrawingProperties` — so the word means one thing across the whole region                                                                                                         |
| **skeleton**       | a drawing derived from the **tree alone** — no spans, no source, not for text and not for geometry or weight                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **synthetic tree** | a tree nobody typed: one an exercise generated, or a learner half-built. It has no source and no spans, so it cannot be lexed and cannot be weighed by characters. Anything derived from real source is a **tell** it cannot have                                                                                                                                                                                                                                                                                                                           |
| **blank**          | a slot standing in for a hidden sexp. Its **width is an answer**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **kind**           | a leaf's classification, in **two orthogonal channels**: the lexer's own answer, and a separate editorial _special form_ flag. Never inferred, never regexed                                                                                                                                                                                                                                                                                                                                                                                                |
| **special form**   | an **editorial** list, position-sensitive: `(define x 1)` marks, `(list define)` does not. Not a lexical judgement                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **weight**         | how a weight-bearing drawing sizes a sexp: `sexps` (default) · `leaves` · `chars`                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **focus**          | draw only this subtree. The information-hiding channel, and what makes a breadcrumb load-bearing rather than decorative                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **abbreviation**   | `'x` · `` `x `` · `,x` · `,@x`. The reader keeps them **as typed**: `'x` is `["'", "x"]`, a branch with no brackets                                                                                                                                                                                                                                                                                                                                                                                                                                         |

⚠ **Three homonyms, resolved here rather than in review.** `SpansByPath` is one
name for two types — `skimming/`'s, keyed by a sexp path, and `reading/`'s,
keyed by a datum path; a module importing both must alias one. **A path names a
different node under each shape** — `$.0.1` is the second _element_ of the first
form under one grammar and the _tail_ of it under the other; both are well
formed, both yield a span, so `ConsPath` is branded and the compiler answers it.
And **`ViewMode` is already live** in `lenses/writeme/types.ts`, which is why
this module's is `DrawingMode`.

## What is here

Eighteen files. Each exports one thing, named after its file; `types.ts` is the
exception the convention allows, publishing the vocabulary as a type block.

**The vocabulary** — `types.ts`

**The source↔tree index** — which sexp owns each character, and what the reader
kept

| file                | answers                                                             |
| ------------------- | ------------------------------------------------------------------- |
| `index-source.ts`   | which sexp owns each character, how deep it is, and its residue     |
| `segment-source.ts` | the source as runs of one owner and one verdict — the span→DOM seam |

**Walking and naming a tree**

| file            | answers                                                |
| --------------- | ------------------------------------------------------ |
| `walk-sexps.ts` | visit every sexp in pre-order, with its path and depth |
| `sexp-at.ts`    | read the sexp at a path                                |
| `chain-of.ts`   | a path's ancestry, outermost first                     |

**Classification** — what a leaf _is_

| file                    | answers                                               |
| ----------------------- | ----------------------------------------------------- |
| `classify-leaves.ts`    | both channels for every leaf, asked of the real lexer |
| `special-forms.ts`      | the editorial list                                    |
| `abbreviation-names.ts` | `'` → `quote`, and its three siblings                 |
| `display-leaf.ts`       | expand an abbreviation for display                    |

**Weight** — `weigh-sexp.ts`, how a weight-bearing drawing sizes a form

**The second shape** — pairs rather than element arrays

| file                     | answers                                          |
| ------------------------ | ------------------------------------------------ |
| `cons-from-tree.ts`      | derive cons cells for a tree nobody typed        |
| `cons-as-sexp.ts`        | re-shape a pair so a generic drawing can draw it |
| `cons-spans-as-spans.ts` | re-key a span index across the brand             |

**The crossing** — honest about its gaps

| file                        | answers                                       |
| --------------------------- | --------------------------------------------- |
| `translate-path.ts`         | cross by span and kind, where a source exists |
| `structural-to-cons.ts`     | cross down, where it does not                 |
| `structural-to-elements.ts` | cross back, declining structural cells        |

**The fixtures** — `samples.ts`, the fourteen snippets every test is judged
against, six of them malformed on purpose.

Each has its test beside it as `*.test.ts`, per the parent region's rule that a
helper's test follows the code it covers rather than living under a consuming
lens.

⚠ **There is no `isConsPair`.** Upstream is explicit: _"Narrowing is three
positive tests and no guard function… `Array.isArray` is never needed and must
not be used."_ Narrow with `typeof cell === 'string'` for the leaf,
`cell === null` for the empty list, and what remains is the pair.

## Four rules the bench paid for

Each was learned by measuring something that had already shipped. The full
versions with their measurements are in the frozen `FINDINGS.md`.

1. **A skeleton must be derivable from the tree alone.** A drawing that hides
   lexemes must read neither spans nor source — not for text, and not for
   geometry or weight either. Discovered three times in one day: as weight (a
   long identifier made a fat box), as geometry (the same shape from real spans
   drew `22.22/37.04/22.22/3.70` where a synthetic one drew
   `16.67/33.33/16.67/16.67`), and as text. In an exercise that hides one real
   tree among synthetic ones, anything derived from the real source is a tell no
   synthetic tree can have.

2. **A blank must not leak its lexeme's length.** Width is an answer.

3. **Classification comes from the lexer, never from a regex.** `scan` already
   publishes the real answer for the same characters. A hand-rolled classifier
   implies a lexical judgement `skimming/` deliberately refuses to publish — and
   a prototype was retired for exactly that.

4. **The crossing between shapes drops what it cannot translate.** It never
   guesses. A mistranslated mark puts a learner's target on the wrong cell
   _silently_, which is worse than an absent one.

## What it does not do

**No drawing.** No React, no DOM, no geometry. That is `scheme-drawings/`.

**No parsing — but it does re-lex.** It consumes the reader's output and never
re-derives the tree. It does run `scan` a second time, because the reader
discards the kinds by posture; the cost is stated rather than hidden, and the
alternative is the regex rule 3 forbids.

**No opinion about pedagogy, except one, named here.** Which questions are worth
asking belongs to a lens. But `special-forms.ts` is an editorial judgement about
which heads matter, shared by nine lenses, and what is on it silently decides
what every drawing can emphasise. Three answers, so nobody has to guess: the
dialect is **SICP's subset plus the obvious neighbours**, not R7RS; it is a
**constant, not a parameter**; and a lens that disagrees should **raise it here
rather than fork the list** — whether it should become injectable is open.

## Navigation

Parent rules: [`lenses/lib/README.md`](../../../../lenses/lib/README.md). The
architecture and its data flow: [`DOCS.md`](./DOCS.md). What did and did not
survive transport, and what remains open: [`LOSS-LEDGER.md`](./LOSS-LEDGER.md).
Upstream: [`lib/scheming/`](../README.md). The drawings are next door in
[`scheme-drawings/`](../../lenses/lib/drawings/README.md).
