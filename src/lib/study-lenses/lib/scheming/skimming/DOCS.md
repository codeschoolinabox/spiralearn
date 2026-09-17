<!-- cspell:ignore skimming scheming datums sexp sexps -->

# skimming — Architecture & Decisions

Module-level architecture for the projection of `read`. [README.md](./README.md)
says what the module is and states its contract; this document constrains its
structure — the shape the Refactor step is held against, not what the code
happens to do.

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document.

The module is a **one-pass fold behind one entry, over a token sequence it did
not produce**. The stage that reads characters is
[`../lib/lexing/`](../lib/lexing/DOCS.md), a sub-tier this module shares with
[`../reading/`](../reading/DOCS.md); everything in this directory reads **no
characters** and consults the source only by the offsets that stage measured.

Everything is pure and synchronous: no I/O, no clock, no randomness, no state
between calls. **No foreign code runs at all** — there is no injection point and
nothing to configure — so the module's purity is structural rather than
promised.

**The shape that most distinguishes it from its peer is the absence of a
discard.** `reading/` settles by throwing every datum away when any failure was
recorded; here the tree survives its own failures and is published beside them.
That is one branch not taken, and it is the structural expression of the
leniency
[§ Edge cases (the refusal map)](./README.md#edge-cases-the-refusal-map) argues
for.

## Execution phases

1. **Scan** (sync, pure, total after its guard) — **not this module's stage**.
   It is `scan` from [`../lib/lexing/`](../lib/lexing/DOCS.md), called here.
   Input: the raw source text. Output: a token sequence, each token carrying its
   own span, plus the lexical failures found along the way. **Holds no
   structural knowledge**: it does not match delimiters and cannot tell a
   balanced source from an unbalanced one, which is why every structural refusal
   below is this module's own. Its internal behaviour is stated once, below the
   seam, and is not restated here. What this module depends on is the published
   guarantee — **total**, so a failure never truncates the token sequence — and
   one published absence: **it freezes nothing**, so every value it hands back
   is this module's to own and to freeze.

2. **Fold** (sync, pure, total) — input: the token sequence and the source
   string. Output: the tree, every sexp's path and span, and the structural
   failures. One pass, no lookahead, no backtracking.
   - A **frame stack** holds the open branches. An `open` token pushes a frame;
     a matching `close` pops it, freezes its elements, records its span from
     open through close, and places it in the parent.
   - A **pending-prefix list** holds abbreviation tokens. The next sexp placed
     is wrapped as `[prefixLeaf, sexp]`, once per pending prefix.
   - A **pending-marker list** holds datum-comment tokens. **Tokens, not a
     count**: `dangling-prefix` carries a span like every other failure, and a
     count cannot say where the `#;` was.
   - **Both lists are captured by a frame when it opens**, and that capture is
     what makes a prefix or a marker apply to the branch rather than to whatever
     lands inside it first. Without it `'(1 2)` quotes the head instead of the
     list, and `#;(a b)` discards `a` instead of the form.
   - **A frame that closes with either list non-empty records one
     `dangling-prefix` per token in it and discards them** — nothing reaches the
     tree, because there is no sexp to wrap or to discard and inventing one
     would be repair.
   - The marker list is consulted **first, at placement**, so the sexp discarded
     is the next one COMPLETED. `#;'(1 2)` discards the whole quoted form rather
     than the apostrophe because of the capture above, not because of any
     ordering inside the placement itself — a consequence of where the marker is
     resolved, not a rule of its own [read: `../reading/notional-machine.md`
     [§ Why the datum comment lives in building, not lexing](../reading/notional-machine.md#why-the-datum-comment-lives-in-building-not-lexing)].
   - Every other token becomes a leaf, `source.slice(span.start, span.end)`. A
     `dot` token is not special-cased; it takes this path like any other.
   - At the end of the tokens, each frame still open records its own
     `unclosed-list` and is **then popped and placed anyway**. That last clause
     is what makes the mode lenient, and it is the one place the fold does
     something a stricter machine would not.

3. **Settle** (sync, pure, total) — merges the two failure lists into one source
   order, freezes what it publishes, and returns. **It discards nothing.**

## Data flow

```mermaid
flowchart TD
    source[("raw source text<br/>one string, complete")]
    source -->|"scan every character, pure — below the seam<br/>no structural knowledge, never stops early<br/>every position measured here, once"| tokens[("token sequence, each with its span<br/>+ lexical failures")]
    tokens -->|"fold into sexps, pure — frames, prefix wrapping,<br/>datum-comment discard; each branch frozen at close;<br/>positions copied, never computed"| tree[("tree + every sexp's span keyed by path<br/>+ structural failures")]
    source -.->|"sliced by the offsets scanning measured;<br/>never re-read, never re-classified"| tree
    tokens -->|"lexical failures carried past the fold, untouched"| settle
    tree --> settle{"settle — merge both failure lists<br/>into one source order"}
    settle --> result[("tree + spans + failures, frozen throughout")]
```

**There is one arm, not two, and that is the whole difference from the peer.**
`reading/` gates here and discards its datums whenever a failure was recorded;
this module has no gate to draw, because the tree and the failures leave
together whatever either contains. `ok` is a restatement of `failures.length`,
not a fork in the graph.

The lexical thread is drawn reaching `settle` **past** the fold rather than
through it: the fold receives tokens, not the seam's failures, so those failures
travel beside it and join only at the merge. That is what lets one consumer see
one list in one order despite two stages finding faults against two different
inputs at two different times.

(The _function_ has one exit the result does not: a malformed call throws, at
the boundary, before any of this runs.)

## Structural constraints

- **This module reads no characters.** It slices the source by offsets the seam
  measured and classifies nothing. A helper here that inspected a character to
  decide anything would be a defect even if every test passed — it would be the
  first step of a second lexer, and the two would drift.
- **The fold is iterative.** Nesting depth is bounded by memory, not by a call
  stack, so there is no depth at which behavior changes and no too-deep cause to
  report. A recursive-descent fold would make the maximum nesting an
  undocumented property of the runtime.
- **Freezing happens at placement, never by recursion over the tree.** A branch
  is frozen as it closes. The finished tree is never walked — its depth is the
  source's, so a recursive freeze would reintroduce exactly the call-stack
  ceiling the constraint above removes. Spans and failures **are** frozen
  recursively, because their depth is fixed by the type rather than by the
  source.
- **A frozen branch cannot be patched**, so a branch is assembled from its own
  element list and frozen once at close, rather than grown by pushing into an
  already-published array.
- **Values are built inner-out and paths are walked outer-in.** A prefix chain
  wraps from the innermost sexp outward, while its paths are only knowable from
  the outermost index down. Two loops over the pending-prefix list, never
  recursion — the chain's length is the source's.
- **Nothing here imports a member, and no member imports this.** The only import
  that crosses a directory is down into
  [`../lib/lexing/`](../lib/lexing/DOCS.md), which keeps the region's
  non-composition rule true as written.
- **`spans` is built on a null prototype**, inherited from the region rather
  than minted here
  ([`../DOCS.md` § Structural constraints](../DOCS.md#structural-constraints),
  human ruling 2026-09-17). `Object.create(null)`, so an unknown path is
  `undefined` rather than an inherited member. Its keys are paths this module
  minted, but a consumer may hold an arbitrary string — a lens reading one out
  of a DOM attribute, say — and a `Record` lookup is the one place this module
  could hand back something it never put there. On a plain object literal
  `spans['toString']` is a function typed as a span, and the crash lands a frame
  later on `.start` [measured: `node -e "console.log(typeof ({})['toString'])"`
  → `function`].

- **No barrel file.** [`skim.ts`](./skim.ts) is the public surface; the path is
  the contract.

## Out of scope

- **Evaluating anything.** What this module produces cannot be evaluated: no
  `cdr` to walk, no improper list, and no way back to a symbol from a leaf that
  happens to spell one.
- **Converting to or from a datum.** Two pictures of one source, neither derived
  from the other. A converter would make one of them the real answer.
- **Decoding a lexeme.** A leaf is source text. Turning `"a\nb"` into three
  characters, or `'42'` into a number, needs a codec and a numeric model, and
  both are a consumer's.
- **A reverse offset index.** `reading/` publishes one; this module does not,
  because no consumer needs click-in-the-text-to-find-the-node yet. It is
  addable without breaking the shape — one more key beside `spans`, not a change
  to `tree`.
- **Pedagogy.** This document describes what the machine does; lenses choose
  what to teach.

## Related

- [`./README.md`](./README.md) — the contract, the vocabulary, and the refusal
  map.
- [`./types.ts`](./types.ts) — the contract in TypeScript.
- [`../lib/lexing/DOCS.md`](../lib/lexing/DOCS.md) — the seam's own
  architecture, and what it deliberately does not do for either consumer.
- [`../reading/DOCS.md`](../reading/DOCS.md) — the sibling member's
  architecture, and the discard this one does not make.
- [`../DOCS.md`](../DOCS.md) — the region's architecture and its admission rule.
