# Findings — waves 1 and 2

**Bench:** `npm start` → <http://localhost:5180/>
**Gate:** `node harness/check.mjs` → **11 protos × 14 samples × 3 difficulties ×
11 views = 462 renders each · 0 throws · 0 blank stages · 0 stderr.**
11,392 lines of disposable proto and view code.

**Status.** Wave 1 was eyeballed and ruled on; wave 2 is built and **not yet
eyeballed**. The verdict column below is filled for wave 1 and empty for wave 2.

---

## The architecture changed, and that was the eyeball session's real output

**The picture is not the exercise.** Tree, skyline and dots-in-boxes turned out
to be one dimension, and every exercise the other. So the bench now has two
registries, both globbed, neither with a registration list:

- `harness/views/<id>/` — a **View**. Draws a tree. 11 of them.
- `protos/<id>/` — a **Proto**. An exercise. Delegates the picture to whichever
  view the learner picks. 11 of them.

Three contract decisions that fell out and are worth keeping when this is built
for real:

1. **A view draws `tree`, never `skim.tree`** — `match the shape` and
   `match the code` render generated skeletons nobody typed (`spans: null`,
   `source: null`). A view that reaches for the skim cannot serve them.
2. **`mode: 'skeleton'` is a view property**, so one view serves both
   `see the tree` and `match the shape` instead of needing two. This turned out
   to be the lever that fixes finding #4 — see below.
3. **`needsSource`** splits the family: views drawn *on the text* (skyline,
   arcs, rainbow, stack-scrub) cannot draw a synthetic tree, and an exercise
   that hides the source must filter them out — otherwise the view is the
   answer key. `locate` hit exactly this and handles it.

Also prototyped: **`Proto.applicability`**, the real `Lens.applicability` gate.
`balance` declares `(skim) => !skim.ok` and the bench greys it out on
well-formed source. Measured: refuses 8 of 14 samples, 198/198 on the rest.

---

## Findings that outlive any individual proto

### 1. One `difficulty` number does not fit. Six protos, independently.

`slot-fill` (two axes that cannot be ordered — blanked-count vs source-hidden) ·
`shape-match` (a dead 4-band step function; inert on small sources) ·
`tree-render` (half the slider inert; repurposed as fold depth, then as skeleton
mode) · `tree-render--proto-2` (used it as a legibility threshold, not a
difficulty) · `view-zoo` (a catalogue has no difficulty; used it as panel width
and said so on screen) · `match-the-code` (needed **two** knobs — edit count and
parting depth — crammed into one, and its top band changes *kind*, not degree).

**For the real lens: `LensConfig` wants named per-exercise fields** —
`blankRatio`, `showSource`, `distractors`, `nearness`, `foldDepth` — not one
`difficulty`. It is a flat `Record<string, SerializableValue>`, so this costs
nothing to honour now and would have hurt to discover late.

### 2. The span↔DOM mapping, solved three times, now shared.

`indexSource(source, tree, spans)` — per-character `owner[]` filled pre-order so
innermost wins, plus `depth[]`. Salvaged from the retired proto. `segmentSource`
joined it: a run-length encoding of `owner[]`, linear where the original was
O(runs × sexps), and it emits *fewer* segments because adjacent runs with the
same owner merge. Verified on all samples: segments cover the source exactly, no
gaps, no overlaps.

**Two corrections measured into its docstring**, both of which would have made
views lie:
- A dropped `'` prefix is **not** unowned when it sits inside a form — the
  enclosing branch's span covers it (`"(a ')"` gives index 3 to `$.0`). Only a
  *top-level* dropped prefix is inert.
- Highlighting must be by **offset containment, not path prefix**. Prefix
  happens to work for inner whitespace but containment is the honest rule.

### 3. Quote sugar is unresolved, and it has now surfaced in three places.

`skim` keeps the abbreviation as typed: `'x` is `["'", "x"]`, a **branch with no
brackets**. Consequences found independently:
- `slot-fill` draws it as `(' x)` — truthful to the tree, surprising to a student.
- `locate` found it owns no character of its own, so it cannot answer "who owns
  this?" and needs a fallback.
- `depth[]` **counts it as a level**: in `(display '(1 2 (3 4)))` the paren after
  the quote is depth **3**, not 2. This hits every depth-driven view identically
  (rainbow, skyline, icicle).

**This wants one human ruling for the whole family, not a fudge per view.**

### 4. Leaves leak — and `match-the-code` found the fix.

The constraint: **a leaf *is* its source slice**, so any exercise hiding "which
leaf" is solvable by eye-matching characters instead of reasoning.

Two things now answer it, and the second generalises:
- `mode: 'skeleton'` closes it above the difficulty band where it is turned on.
  `locate` measured this: at 40 it asks **only branch questions** (a branch's
  only printed form is a bracket, so nothing matches by eye); at 80 leaves come
  back because the picture leaks nothing.
- **`match-the-code` makes every option hold the identical multiset of leaves.**
  Measured token drift across 350 rounds: **0**. Nothing but structure can
  discriminate. That is the general fix — not hiding the leaves, but giving
  every candidate the same ones.

### 5. Measurement caught what reading would not have. Every single agent.

A representative few: `shape-match` measured a sibling swap emitting **12
issues for one edit**, fixed it to one, mean 5 → 2.81 over 1,070 cards.
`match-the-code` found its cards **advertised `N sexps`**, handing over the
answer by arithmetic. `radial`/`treemap` found skeleton mode weighting by
characters while synthetic distractors weighted by leaves — *"it would have
handed the student the answer"*. `build-the-view` replayed all 13 samples
through its own verbs and found closing a form cost two keypresses.
`tree-render` found its own **leaf-colouring regex was the exact sin the
retired proto was killed for** and dropped it.

Keep `harness/check.mjs`.

### 6. Two process hazards, both real, both cost a run.

- **The agent scratchpad is shared, not per-agent.** Two agents had checker
  scripts silently overwritten by a peer's bundle of the same name and read back
  *someone else's* clean-looking measurement. Both caught it only because the
  output format was not theirs. Anything measured there is suspect unless it was
  written to a uniquely-named subdirectory.
- **"0 occurrences of `not implemented`" is a false proxy for done** in a region
  that builds by un-skipping test clusters. It led me to tell the user a cons
  builder was finished when its `byPath` returns empty and 5 of 12 test clusters
  are `.skip`. Caught only by a context-free validation pass.

---

## Wave 1 verdicts, applied

| proto | verdict | done |
| --- | --- | --- |
| `see the tree` | keep, + view toggle | drawing extracted to `views/tree`; proto 812 → 425 lines, now view-agnostic |
| `read the nesting` | **kill** — "not helpful" | retired to `retired/`, ownership index salvaged first |
| `locate the span` | keep, right side must not be code | bespoke tree deleted; named-rung question cut; chain-ladder reveal kept |
| `match the shape` | keep, offer all views | rewired to `view.render`; distractor engine untouched |
| `fill the slots` | keep, + distractors | distractors added as a **separately named** config, not stacked on difficulty. Its agent's honest read: the view axis **relocated** this one and cost it drag + fixed-width blanks; the **decoys** are what actually improved it |
| `balance the parens` | keep, gate on broken only | `applicability: (skim) => !skim.ok` |
| `unwrap inside-out` | keep — "nice idea" | unchanged |
| `write from the tree` | keep, from any visual | target and live tree both through `view.render`, **shared hover between them**. Caret-leniency flaw fixed and measured: mid-text edit read as a hard error in **21/21** cases before, **0/21** after |

---

## What needs your ruling

1. **Quote sugar** (finding #3) — one decision, whole family.
2. **The `tree` view dropped its leaf colouring.** Its agent judged the
   retirement ruling binding; you may think the eyeball session blessed the
   colours. One function to revert.
3. **Treemap weight: characters or leaves?** With spans, weight ≈ identifier
   length — `sum-of-squares` dominates because the *name* is long, not the
   subtree. Its own agent flagged this as unresolved and yours to call.

## The eleven views, and the kill predictions

Nobody has seen any of these on a screen. These are predictions from code and
from the redundancy the zoo makes visible — exactly what the screen exists to
overturn.

| view | needsSource | the claim, and who doubts it |
| --- | --- | --- |
| `tree` | no | the default. Width now **measured**, not guessed at 7.25px/char — the measured path has never run headlessly, **look here first** |
| `icicle` | no | rows = depth, width = span length; keeps source order *and* length, which tree throws away. `(((` reads as a staircase |
| `boxes` | no | its own agent's pick for default containment view |
| `circles` | no | **kill candidate by its author.** Enclosure costs multiplicatively: `factorial` = 1067px vs two text lines as boxes. And a ring hides order — `(- n 1)` ≠ `(1 n -)`. Wins only on single-child chains |
| `signature` | no | 113 lines, the only copyable/diffable one-line rendering |
| `treemap` | no | the only view showing **weight**. But needs a bigger program than SICP snippets to say anything |
| `radial` | no | **kill candidate.** Its own header says "the icicle in polar", and icicle now exists. Its balance claim holds *as a measurement* (ring-coverage strip) but not as an instant read |
| `skyline` | yes | **kill candidate by its author** — now close to a strict subset of `arcs`. Fixing its multi-line alignment destroyed the whole-file silhouette that was its one advantage |
| `arcs` | yes | its author argues this should be `balance`'s default: `)))` draws **zero arcs and three dashed stubs** — a landing site with no arch |
| `rainbow` | yes | **kill candidate by its author** — "one CSS rule wide, and the learner's editor ships this". Defends only being the view where nothing is re-laid-out |
| `stack-scrub` | yes | the left-to-right reading model. Refuses to fake *open ≠ covered*: an unclosed span is shape-identical to a closed one, so it reads the `unclosed-list` failure to know |

The cluster to stare at hardest: **boxes / circles / icicle / radial / treemap** —
five containment-or-area views, and only treemap has an independent claim.

## The four new protos

- **`view-zoo`** — the catalogue you asked for. Every view at once, **shared
  hover across panels** so they compare rather than coexist. Went 1 → 11 panels
  with zero edits. Plus a written catalogue of 14 *unbuilt* visualizations:
  3 build · 2 out of reach · 5 maybe · 4 no. Its top "build" pick is a
  **shared-subtree DAG** — nothing built shows *repetition*, so `(* x x)` twice
  is structurally invisible to all eleven views.
- **`build-the-view`** — construct the tree from code. One cursor, six verbs,
  one rule: *a form swallows, a lexeme follows*. **The picture is the
  navigation** — clicking a node in any view moves the cursor. Its author's
  warning: **look at it at difficulty 100 first**; at the default 50 it is
  transcription and will look thinner than it is.
- **`match-the-code`** — your reverse. Better in three measured ways (wrongness
  has an *address in code*; it fails the way learners fail; token drift 0).
  **But it has one backdoor forward has not: the right answer is the one that
  looks like Scheme**, and raising difficulty pushes the miss deeper — exactly
  where the familiar idiom lives — so the tell gets *stronger*. The exercise
  decays as the learner improves. Invisible to every measurement; needs a fluent
  reader. Its author's call: if only one survives, keep `shape-match`.
- **`skim-dump`** — not a candidate; the raw data, so "is the harness broken?"
  and "is this proto broken?" are never the same question.

## The three rulings, applied 2026-09-18

**1. Quote sugar — views may expand.** Measured: `'()` skims to `[["'", []]]`,
the *same two-element branch* as `(quote ())` → `[["quote", []]]`. So this is a
one-lexeme head substitution, not a structural invention. `displayLeaf()` in the
shared contract; the bench has a toggle. **This closed the depth question too**:
`depth[]` counting `'x` as a level was never a quirk — `'x` genuinely is a
branch, and now the level has a name. Every view dropped its apology for it.

The on-the-source four refuse to rewrite characters, correctly — their premise
is that the text is what you typed. They annotate instead: `stack-scrub` heads
the frame `quote` while keeping the literal `'` as its opener glyph;
`skyline` **hatches** a bar whose level was opened by a prefix, which fixes its
single most confusing artifact — stepping a level where no bracket is visible.

**2. Leaf colouring — from `scan`, never a regex.** This reverses the earlier
strip but keeps its reasoning: the retired proto was killed for *inventing* a
classification, and the lexer already publishes the real one. `classifyLeaves()`
asks it. Three channels from three sources of truth: **lexical kind** (`scan`,
authoritative), **special-form** (a short editorial list, position-sensitive —
`(define x 1)` marks, `(list define)` does not), **depth** (structural, free).
One hue ramp, two numbers, no hand-picked colours; `symbol` sits deliberately
*off* the ramp because colouring the commonest leaf makes a rainbow where
nothing stands out.

**3. Treemap weight — `sexps` by default.** The acceptance test, run: rename a
variable and diff the geometry. Under `'sexps'` **0 of 29 rectangles move**;
under `'chars'`, 29 of 29. The defect in one line — ring-1 of
`(define (square x) (* x x))` under `chars` went `26/43/30%` → `32/32/37%` when
`square` became `sq`: *the `define` wedge grew six points because a different
word got shorter.* `abbreviateLeaf()` (`sum-of-squares` → `s-o-s`) is labels
only, explicitly barred from feeding a weight.

### What applying them found

- **A skeleton must be derivable from the TREE ALONE** — discovered three times
  in one day, now a stated obligation of `ViewMode` and a permanent gate line.
  `treemap`/`radial` hit it as weight (a long name made a fat box); `icicle` hit
  it as **geometry**, measured: the same shape from real spans gave
  `22.22/37.04/22.22/3.70` against the synthetic `16.67/33.33/16.67/16.67` — so
  in `match the shape` the true candidate was readable off its gutters without
  looking at the shape. Fixed, and `skeleton determinism 7/7` now guards it.
- **Residue needed a third state, not a tweak.** `owner === null` and "the
  reader kept nothing here" are different sets. All four source-drawn views now
  separate **owned** / **inert** (outside every form) / **dropped** (inside a
  branch's span but no sexp *is* it). Measured: `(a ')` → 1 dropped, 0 inert;
  `(a ; kept nothing⏎ b)` → **12 dropped** — a comment inside a form was
  invisible to every view before. This is `rainbow`'s real case for survival and
  the only thing in the family that answers *"what did the reader keep?"*
- **`arcs` never drew its signature sugar arch on real source.** Its test was
  `!opens && !closes`, but `'(1 2)` runs to the `)` of the list it wraps, so only
  bare `'x` — which barely occurs in SICP — ever reached it. One character of
  logic; caught by rendering, invisible to reading.
- **A blanked head child was printed on its parent** in `tree` and `icicle` —
  the branch label *is* the head lexeme, so blanking `$.0.0` hid `define` in the
  slot and spelled it out on the row above. `slot-fill` leaking its own answer.
- **`icicle` deliberately ignores `weightMetric`.** "How much source this form
  takes" is the flamegraph premise; honouring `'sexps'` would be a different
  chart. So ruling 3 binds `treemap`, not universally — know it rather than
  discover it.

### Verdict changes from applying them

- **`radial` — cut, with numbers.** `'sexps'` made its balance signal *worse*:
  angle-weighted mean depth separation **0.34, down from 0.54**. The reason is
  structural, not tunable — angular width is monotone in subtree size, and in
  Scheme the deep branch is also the big branch, so the picture can only fan,
  never spike. The flamegraph intuition it borrowed has no analogue here. What
  reads instantly is **ring count**, identical under every metric — the one
  signal weighting cannot touch, and `icicle` shows it with horizontal labels.
- **`rainbow` — survives, on the residue channel alone.** Its own agent
  corrected my framing: the learner's editor *does* have lexical class and does
  it better (a free palette, where rainbow must modulate within the depth hue).
  What no editor has is per-character residue and position-sensitive
  special-forms. If residue is not a teaching goal, rainbow goes first.
- **`skyline` — survives this round; cut it before `arcs` if one must go.**
  `arcs` answers the same question better — *which bracket pairs with which*,
  and an unclosed form as an arch running off the page. Skyline's one real
  advantage: depth is readable without tracing a line.

## Contract gaps — three defects found by building 11 things against it

The most valuable carryover into Phase 0. `ViewProperties` was written before
any exercise consumed it; these are the places eleven consumers found it short.
All three are cheap to fix *now* and expensive to discover after a real lens
ships.

1. **There is no way to mark something ABSENT.** `marked` has four states, all
   keyed by a path — and a path only exists for a node that is *there*. So a
   distractor whose only fault is a **missing** form cannot be annotated at all.
   Measured in `shape-match` after its rewire: **75 of 720 wrong cards (10.4%)
   now show zero marks**, mitigated by a sentence instead of by the picture. The
   proto's private renderer used to draw a dashed gap dot; the shared contract
   cannot. Wants a fifth channel — ghost slots keyed by *parent path + index*,
   not by a path of their own.

2. **There is no "reveal this path" channel.** `tree-render` lost
   `scrollIntoView` on pin: a proto can no longer reach inside a view to bring a
   node into sight. Fine on bench-sized samples, a real loss on anything
   SICP-chapter-sized — and invisible here for exactly that reason.

3. **An element path can be unaddressable in a view, and nothing can test for
   it.** The cons projection gives the `.` no node, so if `locate` or
   `slot-fill` targets the `.` leaf of a dotted pair, `pairs` shows nothing
   while every other view shows the target — a real cross-view inconsistency, not
   a cosmetic one. Either the dot is accepted as unaddressable there (the view
   author's position, documented in its file), or the family needs a convention
   an exercise can check *before* it targets something. **Needs a human ruling.**

4. **`blanks` says nothing about width, and width is an answer.** `slot-fill`'s
   retired pretty-printer fixed every blank at 5 columns *specifically* so
   neither the slot nor the line breaks could leak how long the missing lexeme
   was. The contract does not require that, so a view sizing its blank to the
   hidden lexeme leaks answer length. **Check this per view during the eyeball
   session** — and make width-neutrality a stated obligation of `blanks`.

## Box-and-pointer — built 2026-09-18, and what it cost

**It exists.** `harness/views/pairs/`, drawn from `skimming/skim-cons.ts` — a
**separate entry point** beside `skim`, folding the same tokens a second time,
shipped by the `scheming/` session the same day. It went further than asked on
the hazard: `ConsPath` is a **branded** type, so the compiler refuses the
`SexpPath` mix-up that `skimming/types.ts` says neither path can detect at
runtime.

The improper list is the whole reason it exists, and it is drawn on four
independent channels at once so it cannot be misread — box stroke, dot colour,
arrow weight, and the atom in an accent **pill on the chain row**, never below
it where every car lives. `(1 2 . 3)` carries those marks; `(1 2 3)` carries
none of them.

### The cross-view link is partial, and the measurement says exactly where

Highlighting is keyed on `SexpPath`; a cons cell has no element index. So the
link is by **span + kind agreement**, and kind is load-bearing rather than
decorative: in `'x` the cons *pair* and the element *leaf* both span `[1,2)`,
and without the kind test a cell would light the wrong node with nothing
reporting a fault. Measured over 23 sources:

- **element → cons: 148/157 (94.3%)**. The 5.7% it misses is **one thing**: the
  `.` leaf. The cons surface consumes the dot as syntax and gives it no node.
- **cons → element: 166/254 (65.4%)**. The other third is **structural pairs** —
  `(1 2 3)`'s cdr cell stands for the sublist `(2 3)`, which nobody wrote and no
  element node spans. Left unlinked rather than attached to a neighbour.

That second number is not a defect to fix. It is the honest statement that **the
element grammar has fewer nodes than the cons grammar**, which is the same fact
the whole projection exists to show.

Skeleton mode cannot use spans (§ ViewMode), which would kill `blanks` and
`marked` for `match the shape` — so it uses a **positional** link that walks both
trees together and **stops at the first divergence rather than guessing past
it**. Exact for synthetic trees, since an element array cannot express a dotted
tail.

### Its own weaknesses, worth knowing before the eyeball session

- **Width.** `(define (fact n) …)` is 994px. The cdr chain is inherently wide,
  there is no zoom or collapse, and a real program runs off screen fast. Its
  author names this as the thing most likely to kill it at scale.
- **`onHover(null)` fires on unlinked cells**, so sweeping a chain flickers other
  views' highlights. Defensible — a structural cell really does name nothing —
  but it will read as a bug.
- **`expandAbbreviations` makes it lie slightly**: with it on, `'x` draws as a
  pair whose car reads `quote`, structurally true but no longer matching the
  source pane character for character.



**A reveal hook.** `tree-render` lost `scrollIntoView` on pin: the proto can no
longer reach inside a view, and `ViewProperties` has no channel for "reveal this
path". Real loss on deep trees; worth adding when this is built for real.

## After the eyeball session

Fill in wave 2's verdicts, then Phase 0 in `0-curricula` on the survivors —
light ceremony, `twin-doc: user`, protos become `ux/wireframes.md`. Shape: a
React-free pure core plus a **view registry**, which is the thing this wave
discovered and the thing the original plan got wrong. Still gated on Track A
landing a language channel in `Facts` — `SnippetType` is `'script' | 'module'`,
so no gate can honestly recognise Scheme yet.
