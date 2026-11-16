<!-- cspell:ignore skimming scheming datums sexp sexps -->

# skimming — Architecture & Decisions

Module-level architecture for the projection of `read`. [README.md](./README.md)
says what the module is and states its contract; this document constrains its
structure — the shape the Refactor step is held against, not what the code
happens to do.

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document.

The module is **a one-pass fold behind each of two entries, over a token
sequence neither produced**. The stage that reads characters is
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
for. It is the POSTURE, not the shape, and it holds on both entries — which is
why a second shape lives here rather than needing a member of its own.

**There are two entries and two folds, not one fold with a mode.** `skim.ts`
folds into element arrays; `skim-cons.ts` folds into cons cells. The two differ
at five points — the cursor formula, the abbreviation wrapper's shape, what a
frame close produces, the dot, and where structural spans are minted — so a
shared engine would branch at every interesting site in the subtlest code here.
Keeping them apart also means the element surface is not opened when the cons
surface changes. **This is recorded duplication, not a claim that it is free**;
see [§ Structural constraints](#structural-constraints).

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
   - **One pending-prefix stack** holds the abbreviation and datum-comment
     tokens, in the order written — **one stack, not one list per kind**,
     because the order between the two kinds decides what each takes: `'#;a b`
     quotes `b` and `#;'a b` discards `'a`. **Tokens, not a count**:
     `dangling-prefix` carries a span like every other failure, and a count
     cannot say where the prefix was.
   - **The stack is resolved at placement, from the top**, so the sexp a prefix
     takes is the next one COMPLETED. An abbreviation wraps it as
     `[prefixLeaf, sexp]` and hands the result to the prefix below; a datum
     comment discards it and STOPS, so whatever lies below keeps waiting for the
     next sexp — `reading/`'s rule [read: `../reading/data-model.md` §
     Invariants binding separately-held values at the same instant — "A wrap
     cascades and a discard stops"]. `#;'(1 2)` discards the whole quoted form
     rather than the apostrophe because the quote, written after the `#;`, sits
     above it on the stack: it wraps first, and the `#;` discards what it built
     — the capture below only makes both apply to the list rather than to `1`
     [read: `../reading/notional-machine.md`
     [§ Why the datum comment lives in building, not lexing](../reading/notional-machine.md#why-the-datum-comment-lives-in-building-not-lexing)].
   - **The whole stack is captured by a frame when it opens**, and that capture
     is what makes a prefix apply to the branch rather than to whatever lands
     inside it first. Without it `'(1 2)` quotes the head instead of the list,
     and `#;(a b)` discards `a` instead of the form. **When the frame closes it
     hands back what its own branch did not spend** — the prefixes below the
     datum comment that discarded it — so in `#;#;(a)(b) c` the outer marker
     takes `(b)`.
   - **A frame that closes with prefixes still waiting inside it records one
     `dangling-prefix` per token and discards them** — nothing reaches the tree,
     because there is no sexp to wrap or to discard and inventing one would be
     repair. That happens before the frame hands its captured prefixes back, so
     a waiting prefix inside the frame is never confused with one outside it. In
     `skim-cons.ts` a dot also records one (the dot bullet below).
   - Every other token becomes a leaf, `source.slice(span.start, span.end)`.
   - **In `skim.ts` a `dot` token is not special-cased**; it takes the leaf path
     like any other, which is why `misplaced-dot` cannot be constructed there.
     **In `skim-cons.ts` it is consumed syntax**: it marks the open frame, mints
     no leaf and no span, and a frame whose dot could not become a tail records
     `misplaced-dot` and folds PROPER. A second dot is refused at the second and
     spoils the frame. A dot reached while a prefix waits spends the stack as a
     sexp would, and fails: from the top, each abbreviation records a
     `dangling-prefix` and the cascade goes on, the first datum comment reached
     records one too and the cascade stops, so whatever lies below it keeps
     waiting — `reading/build.ts` § markDotted's rule. The dot is then refused
     where it stands, takes the frame's dot slot and spoils it. The root frame
     is the one frame a dot can never mark.
   - **`skim-cons.ts` folds a closed frame from its tail** rather than freezing
     an element list, seeding from the empty list for a proper frame and from
     the frame's own last element for a dotted one — one loop for both, because
     a separate dotted helper passes every dotted test by dispatching on element
     count and still drops the tail past three [read:
     [`../reading/build.ts`](../reading/build.ts) § foldFrame].
   - **`skim-cons.ts` mints the addresses of cells the source never wrote**, at
     close, because a structural pair spans what it contains and that is not
     known until the frame ends. It also corrects exactly one address it already
     minted: a dotted frame's tail, placed as a proper list's last car and
     belonging one level shallower.
   - At the end of the tokens, each frame still open records its own
     `unclosed-list` and is **then popped and placed anyway**, completed exactly
     as its close would complete it — the prefixes waiting inside it refused,
     its captured ones handed back and resolved — and anything left over after
     the last frame is refused at the top level. That last clause is what makes
     the mode lenient, and it is the one place the fold does something a
     stricter machine would not: `reading/` never places an open frame, so the
     failures here are the reader's for the same tokens with one matching close
     appended per open frame, plus the `unclosed-list`s.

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
  the outermost index down. Two loops over the abbreviations a placement takes,
  never recursion — the chain's length is the source's.
- **Nothing here imports a member, and no member imports this.** The only import
  that crosses a directory is down into
  [`../lib/lexing/`](../lib/lexing/DOCS.md).
- **`spans` is built on a null prototype**, a rule `reading/` and this module
  both carry rather than one minted here (`reading/`'s DOCS states it too).
  `Object.create(null)`, so an unknown path is `undefined` rather than an
  inherited member. Its keys are paths this module minted, but a consumer may
  hold an arbitrary string — a lens reading one out of a DOM attribute, say —
  and a `Record` lookup is the one place this module could hand back something
  it never put there. On a plain object literal `spans['toString']` is a
  function typed as a span, and the crash lands a frame later on `.start`
  [measured: `node -e "console.log(typeof ({})['toString'])"` → `function`].

- **No barrel file.** [`skim.ts`](./skim.ts) and
  [`skim-cons.ts`](./skim-cons.ts) are the two public surfaces; each path is its
  own contract, and there is no third file a consumer imports.
- **The two folds are duplicated on purpose, and the duplication is owned.** A
  change to frame or prefix semantics must be made in BOTH files. The dot is the
  exception, being one of the five points the folds differ at: `skim.ts` has no
  dot syntax, so a rule about what a dot does to waiting prefixes is
  `skim-cons.ts`'s alone, and `skim.ts`'s dot leaf already gives a waiting
  prefix its datum. The element suite is the guard that the element surface did
  not move while the cons surface changed, which is why `skim.ts` was not opened
  when `skim-cons.ts` was written. Extracting a shared fold later is a
  mechanical refactor with both suites behind it.
- **A dotted tail's address is corrected by moving every old key before writing
  any new one.** The destination is a PREFIX of the source (`$.0.1` of
  `$.0.1.0`), so the ranges overlap and one subtree's new address is another's
  old one. Written as it walked, the move put `(a . (b c))`'s inner `b` on the
  key holding the inner list's own span and then erased it — a correct tree with
  an unaddressed node, which only a check walking the TREE and asking the index
  could see.

## Out of scope

- **Evaluating anything.** `skim`'s product has no `cdr` to walk and no improper
  list; `skim-cons`'s has both, and is still not evaluable, because a leaf is
  unclassified source text. There is no way back to a symbol from a leaf that
  happens to spell one, `'42'` is three characters, and `"a\nb"` is six. An
  evaluator taking this shape brings its own classifier and its own string
  codec, which is most of what `reading/` is.
- **Converting between shapes, here or with `reading/`.** Three pictures of one
  source, none derived from another: all three fold `scan`'s tokens themselves.
  A converter would make one of them the real answer and the rest renderings.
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
- **This module and `reading/` implement the region's cons-path span rules
  alike.** `reading/` states them (`../reading/types.ts` § SpansByPath) and
  builds them in `../reading/build.ts`, and its index must agree with this
  one's: a structural pair spans what it contains, and a synthesized terminator
  is zero-width at the end of its sibling car. `misplaced-dot` it constructs
  too, in `../reading/build.ts`, under all six conditions `./types.ts` §
  SkimConsResult enumerates.
- [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
