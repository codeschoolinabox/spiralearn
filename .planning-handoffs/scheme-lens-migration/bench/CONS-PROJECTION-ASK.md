# Ask: a lexeme-populated cons tree, with spans

**Paste this to the session working on `scheming/`.** It is a consumer's ask,
not a plan — the design call is yours.

Claims are tagged `[measured: 2026-09-18]` or `[read:]`. **Re-measure before
relying on any of them**, and see § Hazards first: the region is mid-campaign
and its working tree was dirty when this was written.

---

## Hazards, before anything else

`[measured: 2026-09-18]` `reading/` is under **active increment-by-increment
TDD right now** — recent commits `4f4b661a` → `6dbb67be` (*"a dotted frame folds
from its own tail"*, *"a datum comment discards the datum the builder
completes"*), and `reading/tests/build.test.ts` had **uncommitted changes**
un-skipping a cluster as I measured. Run `git status` and `git log` on
`scheming/` before you touch anything; someone may be inside these files.

Anything new here is governed by `0-curricula`'s `CLAUDE.md` → `AGENTS.md`
(Phase 0 artifact order, AR-1..AR-5). I am not asking you to skip that.

## What this is for — the lens use cases

I am building a family of **Scheme code-study lenses** in a disposable bench at
`00--sicping/0-lensing-for-me/` (outside `0-curricula`, ungoverned, throwaway).
It has a registry of tree **views**, all sharing one contract: hover a node → its
source region lights up, and back. Every exercise renders through whichever view
the learner picks.

A cons tree is not a nice-to-have picture. Five things become possible with it
and are impossible without it:

1. **Box-and-pointer becomes a view** — SICP's own notation, in the registry,
   which means every existing exercise gets it for free rather than one lens
   getting a bespoke diagram.
2. **"Is this a proper list?"** becomes an askable question. `(1 2 . 3)` and
   `(1 2 3)` are near-identical text and *radically* different structures. There
   is no lens for this today because the data cannot express it.
3. **Two pictures of one source, side by side** — the element-array tree and the
   cons chain. `(1 2 3)` as three boxes versus three pairs ending in nil is the
   single most load-bearing diagram in SICP chapter 2, and showing both at once
   is the lesson.
4. **`cons`/`car`/`cdr` drills** — "click the cdr of the second pair" is a
   coherent exercise over pairs and meaningless over arrays.
5. **`'x` vs `(quote x)`** — a lens that shows the abbreviation beside its
   expansion, which needs a projection that *does* expand.

SICP chapter 2 is list structure. Right now I can draw the syntax of Scheme and
not its data, so every one of those lenses is blocked.

## The measured state of `reading/` — the correction that matters

I first reported that "a working cons builder already exists." **That was half
right and the wrong half is exactly the half you need.** `[measured: 2026-09-18]`

`build.ts` (396 lines) genuinely folds tokens into `Atom | null | Pair`, and
handles dotted frames, abbreviations and datum comments. But:

```ts
// build.ts:183
return {
	datums,
	byPath: Object.create(null) as SpansByPath,   // EMPTY. no span is ever recorded
	byOffset: Array.from({ length: sourceLength }), // dense array of `undefined`
	failures: unwindOpenFrames(frames),
};
```

- **`byPath` is returned empty** and `byOffset` is all `undefined`.
- **One** failure cause is constructed in the whole file — `'unclosed-list'`
  (`build.ts:322`). `reading/types.ts` says this module owes **five**:
  `unclosed-list`, `unexpected-close`, `delimiter-mismatch`, `dangling-prefix`,
  `misplaced-dot`. `[read:]`
- `build.test.ts` has 12 `describe` blocks and **5 are `.skip`**: `by-path`,
  `by-offset`, `invariants`, `exceptions`, `interfaces`.
- `reading/read.ts:56` → `throw new Error('read: not implemented');`

**So the spans I need are the skipped clusters, not the finished part.** The
trap this document exists to prevent: implementing `read` as a thin `scan` +
`build` composition, passing `read.test.ts`, and shipping a `ReadResult` whose
`byPath` is empty and whose `byOffset` is all `undefined` — compiles, green,
delivers nothing.

## The two routes

| | implement `reading/read` (+ its skipped clusters) | a cons projection off `skimming` |
| --- | --- | --- |
| **spans** (what I need most) | the `by-path` cluster, **unwritten** | `skim` already publishes `spans`, populated, today |
| **path convention** | `DatumPath` — sequence index, then car/cdr slots | element-index, which every view of mine already uses |
| dotted tails | structural, correct | you must derive them from the `.` leaf |
| `misplaced-dot` | owed by contract, **constructed nowhere in the region** | `skimming` reports 8 of 9 and cannot report this one |
| `PathsByOffset` | the `by-offset` cluster, **unwritten** | absent |
| quote sugar | **expands**: `'x` → `(quote x)` | **keeps as typed**: `["'", "x"]` |
| atoms | **classified**: `{k: 'symbol', l: 'x'}` | verbatim string, no kind |

Route 2 is under-credited by the obvious reading: it satisfies my requirements 1
and 2 **today**, with no contract change, and needs only cons derivation plus
dotted-tail handling. Route 1 is the deeper answer and finishes a member that is
already half-built, but "mostly done" would be wrong — the fold is done; the
indexes and the failure vocabulary are not.

One thing to know about route 1's cost: `reading/types.ts:200` is
`type DatumPath = string;`, already exported and already the key type of
`SpansByPath` and the element type of `PathsByOffset`. If I get a distinct
nominal type (see requirement 2), **that is an edit to a published `types.ts`**,
not a preference.

## Why the dotted tail is the point

Everything else I can derive myself: a proper list is a lossless bijection,
`['a','b','c']` → `(a . (b . (c . nil)))`, so I can draw box-and-pointer from
`skim.tree` today for any well-formed list, unaided.

What I cannot do **honestly** is the improper list. `(1 2 . 3)` skims to
`['1','2','.','3']` — the `.` is an **ordinary leaf**, one of skimming's four
documented deliberate divergences, and it yields **no failure**.
`[read: skim.ts:44-49; skimming/README.md refusal map]` As a cons tree that is
genuinely different: the final cdr is an atom, not null.

Knock-on: whatever builds cons cells must decide what `(. a)` and `(a . b . c)`
mean, and those are `misplaced-dot` — which `skimming/types.ts` states it
reports **eight** of nine causes and **cannot** produce. `[read:]` A cons
producer therefore has a *different failure vocabulary* than its input.

## Shape: separate entry point, or a flag on `skim`?

`skim(code, { cons: true })` was considered and I'd argue against it, on the
region's own published words rather than on taste:

1. `skimming/types.ts` on the `Skim` type: *"It takes ONE argument. There is
   nothing to configure and no code to inject, so the only throw is a source
   that is not a string."* `[read:]` `skim.ts`'s `@throws` reasoning rests on
   that sentence, and `reading/read.ts`'s own docstring carries a near-identical
   one — so the obligation looks regional, not local.
2. The failure vocabulary differs (above). A module reporting a cause its own
   docs say it cannot is either lying in the docs or is two modules.

And the region's admission rule appears to settle it. `scheming/README.md`:
*"a member owns one named Scheme stage — or one named projection of one"*;
*"A **projection** is a **whole second answer to the same source text** — a value
a consumer receives on its own, derived from no other member's output"*; and
*"A module producing only an INTERMEDIATE of a stage — something no consumer
receives on its own — is not a member. It belongs in `lib/`."* `[read:]`

A cons tree *is* received by a consumer on its own, so it is admissible as a
projection **provided it derives from `scan` rather than from a `SkimResult`** —
which is the established pattern anyway, since skimming and reading each call
`scan` and never import each other. If route 1 is chosen this dissolves: `read`
is already a member and nothing new needs admitting.

## What I need, whichever route

1. **Spans, populated.** Highest priority by a distance. Without them a
   box-and-pointer view is an island — a picture that cannot talk to the source
   pane or to any exercise. With them, three existing exercises get it free.
2. **A path convention I cannot silently confuse with `SexpPath`.** `SexpPath`
   steps by element index (`$.0.1.2`); `DatumPath` is sequence index then
   car/cdr slots. Same syntax, different meaning, both plain `string` — and
   `skimming/types.ts` says outright that *"neither can detect being handed the
   other's. Do not pass them between the two."* `[read:]` Hand me car/cdr paths
   under an interchangeable type and every view mis-highlights **silently**.
3. **The exported type**, so I can write the view against it.

## Not urgent, and how to reply

Box-and-pointer is the one picture I am missing, not a blocker — the bench is
green without it. Take the shape you actually want; I will wire whatever ships.

The most useful thing you can tell me back, even if you build nothing: **whether
`read` is stubbed merely because it is unwritten, or because it is blocked on
something I have not seen.** Reply to the human who handed you this; the bench is
a non-git directory outside `0-curricula` and has no channel of its own.
