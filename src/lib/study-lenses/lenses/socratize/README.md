# socratize

The `socratize` lens — a **pick an element, read a question, think it through**
surface over the frozen embodiment, for the `source` phase. The program is drawn
read-only and **un-colorized**. Picking a syntax element opens the Socratic
question(s) about it: a `context` framing, then one to three prompts at
escalating rhetorical **rungs**. Questions no single element can carry — the
ones about the whole program — sit in an always-visible **shelf**.

**Nothing is graded.** The learner answers in their head or in prose, and the
lens never sees the answer. Where its sibling asks a question with a key behind
it, this one asks a question that has no key at all.

## Who this lens is for

A learner who can already write JavaScript that runs, and has never been asked
why they wrote it the way they did. Concretely: they can declare, branch, loop
and call; they reach for `let` where `const` would do; their names are one or
two characters because typing is work; they write `==` by reflex; they pick a
ternary because it is shorter. Nothing is broken, which is exactly the problem —
**working code is what stops a learner looking at code.**

⚠ **Every habit in that list has an analyzer behind it, and that is a constraint
on who this section may describe.** An earlier revision named `var` as the
defining habit. **No analyzer in the catalog reads `var`** [measured 2026-09-11:
`grep -rn "'var'"` over the analyzers → **0 hits**], because the declaration
view this engine is built on keeps only `let` and `const` bindings and filters
`var` out [read:
[`../../languages/js/lib/scoping/derive-scope-usage.ts`](../../languages/js/lib/scoping/derive-scope-usage.ts)].
A persona defined by the one habit the lens is blind to would have sent Phase 1
looking for questions that cannot be generated.

They are not a beginner, because a beginner has no decisions to examine yet, and
not an expert, because an expert has internalised the questions this lens asks
and will find them slow.

⚠ **That last clause is an expertise claim, and it is where this lens's one
configuration knob comes from** — `disclosure: 'all'` exists for a cohort past
the point where staged disclosure helps. It is defined and unbuilt in v1, so v1
serves one reader well and the others as they come.
[`ux/user-journeys.md`](./ux/user-journeys.md) runs on this reader throughout; §
Navigation records why a separate persona document is not held.

## Why this lens exists

Every line of a program is a pile of decisions that stopped being visible the
moment they were made. `let` or `const`. This name or that one. A ternary or an
`if`. A learner reading working code sees only the survivor, never the choice —
and a choice you cannot see is one you cannot practise making.

This lens makes them visible one at a time. Pick the `===` and the surface asks
what it compares and what `==` would have done differently. Pick the variable
name and it asks who the name is addressed to. The questions come from
[`lib/questioning/socratizing`](../../languages/js/lib/questioning/socratizing/README.md)
— **56 analyzers** [read: that README § The question catalog], which ask about
micro-decisions ("what was chosen here, and what else could have been?") and
about comprehension ("what does this do?").

**The point is the pause, not the answer.** There is no verdict to reach, no
score to move, and no way to be wrong — so the only thing a press can buy is a
moment spent looking at code the learner had already stopped looking at.

⚠ **That is also this lens's central risk, and it is recorded rather than
solved.** A surface whose reward is _thinking_ cannot show that the reward
arrived. See [`ux/user-journeys.md`](./ux/user-journeys.md), which is the twin
this module owes precisely because no test here can answer it.

## Who judges the answer

This is the open / Socratic register. Its complement is the closed / gradable
register over
[`lib/questioning/quizzing`](../../languages/js/lib/questioning/quizzing/README.md),
and the line between them is a single question: **who judges the answer.**

⚠ **The `quiz` lens landed while this document was being written, and is a real
sibling now** [measured 2026-09-11: `ls src/lib/study-lenses/lenses/` → `quiz`
present, 18 tracked files; `git log --date=iso` → `3dea9800` at 08:36:35, **87
seconds** after this lens's own first commit]. It is at its own Phase 0 step
0.3, one step ahead of this one. ⚠ An earlier revision of this line carried a
`[measured:]` tag asserting it did **not** exist — a day-old finding re-stamped
with a new date instead of re-run, which is the one thing that tag is supposed
to make impossible. Comparisons below cite
[`../quiz/README.md`](../quiz/README.md) and say so.

|                         | `socratize`                         | `quiz`                          |
| ----------------------- | ----------------------------------- | ------------------------------- |
| the question            | "why is it written this way?"       | "what kind of element is this?" |
| the answer              | reflection, in prose or in the head | a selection from a key          |
| who judges              | a **human** — often the learner     | a **machine**, instantly        |
| what escalation reveals | **more questions**                  | nothing; there is no ladder     |
| state                   | none that outlives the mount        | mastery, accumulated            |

Both are `source`-phase lenses over the same program, and a learner moving
between them is meant to. The shared vocabulary that makes that coherent — the
BLOCK model's grid, the leveling, the taxonomies — belongs to the family parent
[`lib/questioning`](../../languages/js/lib/questioning/README.md) and is **not
restated here**. The pedagogy theory it rests on (ATT, PBSI, the Explorotron
quadrants, expertise reversal) lives at
[`../../PEDAGOGY.md`](../../PEDAGOGY.md).

**Placing both registers on one grid is a curriculum-level commitment** [read:
the parent README § One grid], and it is not this lens's to keep. Nothing here
co-anchors the two registers, and nothing here reports coverage across the grid;
both are carried, unbuilt, at
[`../../languages/js/lib/questioning/DOCS.md`](../../languages/js/lib/questioning/DOCS.md)
§ Carried collateral.

## What the learner does

1. **Reads the program.** It is drawn read-only, in place, and un-colorized.
2. **Picks an element.** The pick resolves to a source offset, and the offset
   resolves to every question whose span contains it.
3. **Reads what opens.** A `context` framing, then the `open` rung's prompt.
4. **Thinks.** Nothing here is instrumented, and that is deliberate.
5. **Optionally escalates** — asks for the next rung, or opens a prompt's hints.

There is no submit control, no verdict region, no attempt count and no way past,
because there is nothing to get past.

**Spans nest, and one pick can open several questions.** A pick on the `===`
inside a ternary lands inside both the operator's question and the whole
ternary's. Both open, as tabs; see § UI structure.

## What it reads, and what it must not derive

Two facts, and the second one owes a reason.

- **the embodiment**, handed whole to the engine's entry, which reads the syntax
  tree and the scope environment itself. **This lens never walks the tree.**
  Every question it shows was generated upstream; it chooses none of them,
  filters none of them, and derives none of them.
- **`facts.tokens.value.inputElements`** — the published element tiling, and the
  one this section owes a reason for.

**Why the tiling, and why not a partition of its own.** The surface has to turn
a press into a source offset, which means the program must be drawn as
addressable pieces rather than as one opaque block. The tiling is exactly that
and is already published: one named element per span, covering
`[0, source.length)` with **no gaps, no overlaps, and nothing of zero width**
[read:
[`../../languages/js/embodiments/js/types.ts`](../../languages/js/embodiments/js/types.ts),
the `Tokens.inputElements` doc — that is the normative statement of the
guarantee]. `../scanme/` already draws one span per element over the same
sequence.

**The tiling is also the only source of characters, and `facts.source.value` is
therefore not read.** Each element carries its own verbatim source slice and the
sequence tiles the whole program, so the pieces rejoin the source exactly
[measured 2026-09-11 over three programs]. Reading the program's text as well
would be a second fact nothing consults. ⚠ **This is a deliberate divergence
from `../scanme/`**, whose rule is that the program's text is the only source of
characters — that rule exists there because a **bounded** tiling does not cover
the program it was cut from, and that lens's whole subject is the case where it
does not. This gate excludes the bounded arm (§ The lens object), so here the
tiling covers the source.

⚠ **`../scanme/`'s second ground this lens honours rather than departs from.**
That lens gives two: the bounded one above, and — for a whole reading, where the
two agree by the tiling invariant — that _one source of truth for the characters
is cheaper to reason about than two that happen to coincide_ [read:
[`../scanme/README.md`](../scanme/README.md)]. This lens keeps exactly one
source too. The two differ only in **which** single source they keep, and the
reason is the first ground, not the second.

⚠ **That guarantee is the success arm's.** Within a **failed** tokens stage the
same member carries a bounded sequence — the source cut at the account's extent
— tiling only as far as the scanner reached. This lens never meets that case,
because the gate's `facts.ast.ok` already excludes it; the guarantee is quoted
above in its unconditional form, and it would be wrong for anything that read
this member without that conjunct. Stated so the gate's redundancy reads as
deliberate rather than as belt-and-braces.

Deriving a partition here instead would mean inventing a second answer to a
question the region has already answered, and inventing it badly: a
token-derived one would cover tokens and not the whitespace between them, so
presses in the gaps would land nowhere at all.

**What the pieces are for, and what they are not.** They exist to produce an
offset, and nothing more. Questions are **node-anchored** — a whole ternary, a
whole function, a single operator — so they nest, and no flat tiling of the text
can be the same population. **No anchor boundary can fall strictly inside an
element** — node boundaries are token boundaries, and an element is a token or a
run between them — so every offset inside one element has an identical
containment set and element-granularity offsets are lossless [measured
2026-09-16 on the **published** `getData` program (§ What a pick resolves):
containment counted at **every one of its 96 offsets**, **0 violations** across
its 54 elements — and independently over **36 programs** including template
literals, optional chaining, logical assignment, BigInt, labelled loops,
try/catch/finally, switch, spread, destructuring and import/export, again 0
violations. ⚠ An earlier revision cited this to an 82-character program that was
never published; the law is re-pinned to reproducible fixtures and the evidence
is now far wider than it was]. The picked span is drawn from the resolved
**question's** anchor, not from the piece that was pressed.

**What it must not derive:** the questions, the anchors, the tiling, or any
model of the program's structure. Every character this lens draws is a verbatim
slice the tiling published, and everything else it draws is something an
upstream module said about the program.

## The Feedback Ladder

Each question carries one to three prompts, each tagged with a **rung**:

- **`open`** — the question with the least in it. Shown first, always.
- **`pointed`** — the same question with scaffolding.
- **`comparative`** — the same question against a named alternative.

A **reveal** control escalates one rung at a time. A question with one rung
shows no reveal control, because there is nothing to escalate to. Each prompt's
`hints` sit behind a `<details>` **inside** its rung — a sub-disclosure, not a
rung between `open` and `pointed`.

**The lens sorts the rungs; the engine does not emit them in order.** This is
the one place the lens re-orders something the engine gave it, and it is
deliberate. Measured over the whole catalog [measured 2026-09-11,
bracket-matched census of every `questions: [...]` literal under
`lib/questioning/socratizing/analyzers/`: 57 literals carrying rungs — 26
`open>pointed`, 12 `open>comparative`, 11 `pointed>open`, 4
`open>pointed>comparative`, 2 `pointed` alone, 1 `pointed>open>comparative`, 1
`comparative` alone]:

- **15 of 57 (26%) do not emit `open` first**, so array order is not ladder
  order and cannot be rendered as if it were.
- **3 of 57 carry no `open` rung at all.** For those the first rung shown is
  `pointed` or `comparative`.

So the rule is: **the first rung shown is the lowest _present_ rung, which is
usually `open` and is not always `open`.** An earlier revision of this document
asserted both "array order" and "`open` first, always"; on a quarter of the
catalog those two contradict each other, and neither survived measurement.

The discipline is the EDM-2024 result the engine's own docs rest on: learning
gain is highest when the least information is revealed. So the surface reveals
the least it can, and lets the learner ask for more.

**Why ungated reveal is safe here — there is no answer at the bottom.** A
progressive-disclosure control normally invites the "click through the hints
until the solution appears" failure. That failure needs a solution to appear,
and this register has none: every rung is another answer-free question, and
`hints` are tool references ("try reading line 3 aloud"), never solutions. So
there is no forced attempt and no timer, and the absence is structural rather
than lenient.

⚠ **The same argument cuts the other way, and the twin is where that is faced.**
If nothing is revealed by pressing reveal except another question, then nothing
rewards _stopping_ either. See [`ux/user-journeys.md`](./ux/user-journeys.md).

## The program is drawn un-colorized, on purpose

Syntax highlighting is **off**, and this is a decision rather than an omission
(human ruling 2026-08-05/06). The lens draws exactly one signal on the program —
the picked span — and a colorized background would put that signal into
competition with a dozen others that mean nothing here. Colour in this surface
means _you picked this_, and it can only mean that if it is the only colour.

⚠ **This is an exception to the region's direction of travel, and it is recorded
here so that a later sweep can find it.** A centralized colorize-all-lenses pass
is planned; it must skip this lens. Stated in this file, as this lens's own
end-state position, because a sweep reads the module it is about to change and
not a campaign document.

## The partition

The model splits in two: questions about the whole program go to the shelf,
questions about some element of it are reachable by picking inside their anchor.

**The discriminant is `question.nodeType === 'Program'`** — the string the
engine sets on a whole-program question, not a boolean. ⚠ **`CodeQuestion`
carries no flag of any kind**; an earlier revision of this document called it
"the engine's own whole-program flag", which named a field that does not exist.

**It is a convention, not an invariant, and the difference matters.** The engine
documents it on its program-analyzer contract and nothing enforces it: a program
analyzer returns questions with any `nodeType` it likes. So the split is not
"exact" — an earlier revision claimed that too. What is true is narrower and
checkable:

**The split is sound today.** No point analyzer can emit `nodeType: 'Program'` —
every one guards on a specific node type before returning — and all 8
program-analyzer emission sites do set it.

[measured 2026-09-11: `grep -rn "nodeType: 'Program'"` over the analyzers → 8
sites — `comprehension-generic.ts` 3, `consistency.ts` 4, `voice-profile.ts` 1 —
matching the 8 registered program analyzers.]

**Why a string convention beats the obvious alternative anyway.** The tempting
predicate is "its anchor spans about the whole source", and it is wrong: a
question about a statement that happens to _be_ the whole program spans the
whole source too. The generation-time mark separates the two populations where a
span heuristic cannot.

**What a mid-size anchor does.** A question about a whole function is not marked
program-level, so it is element-scoped and reachable by picking anywhere inside
that function. ⚠ The alternative — a size threshold promoting
large-but-not-whole anchors to the shelf — is **REJECTED**: it reintroduces
exactly the heuristic the mark exists to avoid.

**The partition carries each question's model index.** Not the questions alone —
each partitioned entry keeps the position the question held in the model.

⚠ **This is a contract obligation, not a convenience, and it is invisible until
it is a bug.** Two different positions are in play: reveal state keys on the
**model** index (§ Edge cases explains why it cannot key on the question's
`id`), while a keyboard walk over the element-scoped questions keys on a
position within **that side**. If the partition returned bare question arrays,
the two would diverge silently and a walk would escalate the wrong card.
Carrying the index through the split is what makes them the same number.

## The lens object

The module's default export is a frozen `Lens` per [`../types.ts`](../types.ts):

- `name: 'socratize'` · `phase: 'source'`
- `label` — what a learner reads where this lens is offered, authored for this
  surface. `name` is machine vocabulary and no surface may draw it.
- `main` — the React component: `<div data-lens="socratize">`, the program, the
  panel a pick opens, the shelf, and the cards.
- `applicability(facts)` —
  **`facts.ast.ok && facts.environment.ok && facts.tokens.ok && facts.tokens.value.inputElements !== undefined`.**
  Four reads. The first two are what the engine needs; the last two are what the
  surface needs.

  ⚠ **`facts.tokens.ok` is written out even though `facts.ast.ok` already
  implies it** — the AST derivation short-circuits on a failed tokens stage, so
  the first conjunct cannot hold while the third fails. It is redundant on
  purpose. A failed tokens stage still publishes an element sequence, but a
  **bounded** one — the source cut at the account's own extent — so a conjunct
  reading `facts.tokens.value?.inputElements` alone would admit that prefix by
  its own terms and be correct only through an implication living in another
  module. A gate the kind contract calls cheap can afford one redundant boolean;
  an unstated cross-module implication is a defect nobody can see.

  **⚠ This corrects a standing ruling.** The campaign spec ruled the gate
  `facts.ast.ok` alone, in three places [read:
  `.planning-handoffs/socratize-quiz-reenrichment/SPEC.md`, the Stage-4 table
  row and § Socratize DDD rewrite's CHANGE and core.ts briefs]. The engine
  refuses on **two** stages, in order — the syntax tree, then the scope
  environment [read:
  [`../../languages/js/lib/questioning/socratizing/analyze-micro-decisions.ts`](../../languages/js/lib/questioning/socratizing/analyze-micro-decisions.ts),
  the two guards at the top of the entry] — and the family envelope over that
  same entry already gates on both [read:
  [`../../languages/js/lib/questioning/socratizing/socratizing-questioner.ts`](../../languages/js/lib/questioning/socratizing/socratizing-questioner.ts):
  `serves: (facts) => facts.ast.ok && facts.environment.ok`, whose file header
  says _"serves-false predicts exactly the inputs ask would refuse"_].

  Under the narrower gate, a program that **parses** but whose scope-environment
  stage failed would pass — and then hand `main` a refusal it has no arm for.
  That breaks the kind's own Totality rule [read: [`../README.md`](../README.md)
  § Totality — _"Once mounted, main may assume its gate held … refusal-as-data
  is realized at the gate, before any component exists"_], and would force back
  the very unparseable-fallback branch this lens deleted.

  **The failing state is reachable in code, not merely typed**, by two
  non-throwing paths: the entwined derivation returns a failure arm when a valid
  tree does not span its source, and the environment derivation short-circuits
  on it; separately, a throw inside the environment projection is caught and
  returned as that stage's failure arm. (An earlier revision of this paragraph
  said "when its own upstream failed" — true but weightless, since `ast` is
  already the first conjunct. The two paths above are the ones that carry it.)

  ⚠ **The envelope's agreement is EVIDENCE, not authority — do not import it.**
  Making this gate `socratizingQuestioner.serves` was proposed and **refused**
  (AR-1, 2026-09-11) on three grounds, the third decisive: lenses consume their
  engine directly and the envelope serves the family's roster consumers; the
  libraries make no promises about any lens's gate; and `serves` was given a
  name distinct from `applicability` precisely so that a questioner is not
  structurally assignable into embody's `Gateable` roster [read:
  [`../../languages/js/lib/questioning/DOCS.md`](../../languages/js/lib/questioning/DOCS.md)
  § Decisions, human ruling 2026-08-18]. Assigning it in by value would re-open
  what that ruling closed by name. The predicate is therefore written out here
  and kept aligned by a **test**, not by a dependency: the core suite pins
  `applicability(facts)` against `analyzeMicroDecisions(embodiment).ok` over
  fixtures spanning both refusal arms.

  **The last two conjuncts are the surface's, not the engine's.** The pickable
  program is drawn from the published element tiling (§ What it reads), which is
  absent exactly when its own derivation defected. Without it there is nothing
  to draw the program out of. Gating is `../scanme/`'s choice for the same
  member, and it is taken here for the same reason: the alternative is a branch
  in `main` that the kind's Totality rule pushes to the gate anyway (human
  ruling 2026-09-11).

  Four boolean reads, well inside the region's "gates are cheap and pure, no
  derived-model construction" rule. **The decline is silent** — no logging, no
  side effect — and the function is pure and synchronous over the facts alone.

  ⚠ **The four declines do not all mean the same thing, and an earlier revision
  said they did** ("never a property of the learner's program"). Two of them
  are: a failed scope environment and an absent element sequence are embody's
  own machinery reporting a defect at its own site. **The other two are the
  learner's program** — the tokens and AST stages fail when a program does not
  lex or does not parse [read:
  [`../../languages/js/embodiments/js/types.ts`](../../languages/js/embodiments/js/types.ts),
  the `Facts` remarks — _"`tokens` and `ast` fail when the program does not
  parse (spelling, then grammar). `entwined` and `environment` fail only as
  embody defects"_], which is a beginner's commonest failure and the case § Edge
  cases names.

- `config` — **present**, and it is a **factory**, not a record: a pure function
  from the cascade's merged overrides to the complete configuration, defaults
  included [read: [`../types.ts`](../types.ts)]. ⚠ The resolved value that
  reaches `main` is the wide `LensConfig` — a flat record of `SerializableValue`
  — so the prop type has forgotten that `disclosure` is one of two strings.
  **The narrowing therefore happens twice**: once in the factory, and again at
  render. One knob; see § Configuration.
- `recommend` — **absent.** This lens proposes no next study step, and the
  optional field is omitted rather than implemented as an empty result. The
  campaign spec specified a frozen `[]`; that predates the field becoming
  optional [read: [`../types.ts`](../types.ts)], and `../scanme/` sets the
  current precedent. A real recommendation here would map the delivered
  questions' BLOCK cells onto next steps — see § Future direction.

### The pure core

Per the region's two-layer shape, `core.ts` holds the pure layer and imports no
React; `index.tsx` holds the component and the frozen `Lens`. The core's
surface:

- **`applicability(facts)`** — the gate above.
- **`config(overrides?)`** — the factory above.
- **`readModel(embodiment)`** — the single seam to the engine: call it, narrow
  the answer, return the questions. Called behind the gate, so the refusal arm
  is unreachable; it **throws** rather than carrying a dead branch no test can
  reach, which is `../scanme/`'s precedent for the same situation.
- **`readElements(facts)`** — the published element tiling the program is drawn
  from: a **read**, never a derivation. It lives in the pure layer rather than
  in the render because the whole pick path stands on it, and it re-checks and
  **throws** for the same reason `readModel` does.
- **`partitionModel(model)`** — the split of § The partition, carrying model
  indices through it. ⚠ Named for what it splits, not for what it splits on:
  _scope_ in this package means the scope environment, and this function reads
  none of it.
- **`questionsAt(elementScoped, offset)`** — containment resolution.
  **Half-open**: `start <= offset && offset < end`, so an offset exactly on a
  span's `end` belongs to the enclosing span. Returns innermost-first, per § The
  tab strip. ⚠ Deliberately not `itemsAt`: the family parent calls such a unit
  an _item_, and this document reverses that locally and on purpose (§
  Glossary), so re-importing the parent's word into this module's code would
  undo the reversal in the one place it would be permanent.

  ⚠ **One behavioural property of this function is worth pinning and is easy to
  miss, because it is a property of the surface rather than of one call:
  consecutive elements within one statement resolve the identical set.**
  Measured runs of 10, 6 and 16 across three programs, with 70–95% of elements
  sitting in a run of two or more. It is pure, it needs no DOM, and it is the
  largest single fact about how this lens behaves — so it belongs in the core
  suite as a pinned expectation, not only in the sandbox observations.

- **`presentRungs(question)`** — the distinct rungs a question actually carries,
  sorted into ladder order, per § The Feedback Ladder.
- **`shownRungs(rungs, depth?)`** — what one card draws at a revealed depth, and
  whether an escalation remains. The depth counts rungs and is **capped at the
  rungs present**, so a depth past the end draws them all rather than nothing.
  **It is optional, and that is where the absent-key default lives**: a card
  with no entry in the revealed depths is a card at one rung, and supplying that
  here rather than at render keeps every card's arrival state under a core test.
  ⚠ It answers to the rungs alone: two of the reveal control's three absence
  conditions are decided here — fully revealed, and a single-rung question — and
  the third, `disclosure: 'all'`, is **not implemented in v1** at all, so a card
  under that mode falls through to the staged ladder and keeps its control. A
  parameter for the mode here would build what § Configuration says is unbuilt.

**How it reaches a learner.** ⚠ Registration is a **Phase-2 obligation**: a lens
with no working `main` cannot join a roster a learner meets, and this module's
Phase 0 writes no implementation. While it is being built it reaches a browser
by **injection** into the sandbox harness, never by registration — injected
**and** registered puts one name on the roster twice and `joinLensRoster`
throws.

**Three named observations are owed at the first checkpoint**, and they are
named here because each is a question the measurements raised and no test can
settle:

1. **Pick the `0` in `d.length > 0` on a nine-line program.** Expect **eight**
   tabs, every one labelled `clarity`. Is the strip usable, or has the surface
   just produced eight identical-looking doors?
2. **Load `const x = 1;`.** Expect the program drawn, **no shelf**, no panel,
   and **no** empty notice — arrival state (b). Does the surface read as broken?
3. **Load any program and look before pressing anything.** Does the un-colorized
   code read as pressable at all, or as a screenshot?

## Configuration

One knob, `disclosure`, and it governs the Feedback Ladder:

| value      | behaviour                                                   |
| ---------- | ----------------------------------------------------------- |
| `'ladder'` | **the default.** The `open` rung first; escalate on demand. |
| `'all'`    | every present rung at once, with no reveal control.         |

`'all'` is an educator escape hatch for a cohort past the point where staged
disclosure helps — the expertise-reversal case. **In v1 the field is _defined_
and the render mode is _not built_.** That is deliberate: capturing the contract
now costs one type and keeps the knob's name and meaning stable, while building
a second full render path before anyone has asked for it is future-proofing. An
unrecognized value falls back to `'ladder'`.

⚠ **The table above says what each value _means_; this says what v1 _does_ when
one arrives.** `'all'` is accepted, resolved and preserved by the factory — and
then a card under it **falls through to the staged ladder and keeps its reveal
control**, because the mode has no render path. The row's "with no reveal
control" is therefore the value's contract, not v1's behaviour, and the two
disagree until the mode is built. **The fall-through is pinned by a test** so
that building the mode has to change a passing row rather than quietly
satisfying one (human ruling 2026-09-11, on AR-2's finding that three documents
were giving three answers here).

Configuration stays flat and serializable, per the kind contract — a string
primitive, never a nested object. Unknown keys pass through unchanged.

**What is deliberately not a configuration key:** which categories or registers
the analyzers emit. The engine has a rich build-time filter for exactly that
[read:
[`../../languages/js/lib/questioning/socratizing/README.md`](../../languages/js/lib/questioning/socratizing/README.md)
§ Configuration], and forwarding a slice of it is a coherent future direction —
but it is a _different_ knob from the runtime disclosure this lens owns, and
naming them alike would be the third homonym in a module that already has two.

## UI structure

```text
<div data-lens="socratize">
  <section data-socratize-source>       — the program, drawn once, read-only,
                                          UN-COLORIZED. The picked span is the
                                          only signal drawn on it.
    <span data-socratize-element="<start offset>">
                                        — one per published input element, in
                                          sequence order. The pressable unit,
                                          and its value IS the offset a press
                                          resolves to.
                                        ⚠ Named -element, not -piece, though
                                          the glossary separates the two. The
                                          ground is SPECIFIC, not a rule:
                                          ../scanme/ already names this same
                                          published sequence -element, so a
                                          harness selecting it gets what it
                                          expects. ⚠ It is NOT "attributes name
                                          upstream things" — only -register
                                          does that, and -overview is a third
                                          name for the shelf. Only the prose
                                          translates piece/element.
      data-socratize-picked             — presence-only. On every element the
                                          ACTIVE question's anchor overlaps;
                                          ABSENT before any pick, AND on any
                                          pick that resolves nothing — the mark
                                          follows the active tab, so no tab
                                          means no mark anywhere.
  <aside data-socratize-panel>          — the picked element's question(s).
                                          ABSENT until a pick resolves.
    <div data-socratize-tablist role="tablist">
                                        — one tab per co-anchored question.
                                          PRESENT ONLY when a pick resolves
                                          more than one.
                                        ⚠ FLOOR ONLY: no role="tabpanel", no
                                          aria-controls, no id linkage, no
                                          roving tabindex. Deferred, not
                                          forgotten — a keyboard walk needs the
                                          tabindex management this contract
                                          does not yet carry, and a panel
                                          opening is a context change currently
                                          announced to nobody. ../quiz/ carries
                                          the other half of this in ITS
                                          contract (an aria-live verdict region,
                                          with the rule that a live region is
                                          worth only what its text content
                                          says) — so when an announcement lands
                                          here it is contracted WITH its text.
                                        ⚠ The PICKED SPAN has no announcement
                                          either: -picked is a decoration
                                          channel, and a decoration channel is
                                          invisible to assistive technology.
                                          aria-current does not fit it — that
                                          is a singleton, and a picked run is a
                                          multi-element selection — so this is
                                          recorded as owed rather than papered
                                          over with an ARIA name that means
                                          something else.
      <button data-socratize-tab role="tab" aria-selected="true|false">
                                        — labelled by the question's category.
    — the active tab's card, and only that one.
  <section data-socratize-overview>     — the shelf: whole-program questions.
                                          ABSENT when the program has none —
                                          which is common. See below.
  <div data-socratize-empty>            — parsed, nothing to ask. Neutral, not
                                          an alert.
</div>

card — one question, IDENTICAL whether it is a panel tab's body or a shelf entry:
<article data-socratize-card="<model index>" data-socratize-category="<category>">
  <p data-socratize-context>            — the framing prose, as plain text.
  <ol data-socratize-questions>         — the prompts, in ladder order, up to
                                          the revealed rung.
    <li data-socratize-question data-socratize-register="open|pointed|comparative">
      <span data-socratize-register-badge>   — the rung's label.
      <span data-socratize-question-text>    — the prompt, as plain text.
      <details data-socratize-hints>         — the prompt's hints. ABSENT when
                                               the prompt carries none.
  <button data-socratize-reveal>        — escalate to the next present rung.
                                          ABSENT once fully revealed, and when
                                          only one rung exists.
                                        ⚠ A third absence, under disclosure:
                                          'all', is the VALUE's contract and
                                          not v1's behaviour: that mode has no
                                          render path, so v1 falls through to
                                          the staged ladder and the control
                                          STAYS. See § Configuration.
</article>
```

**Eighteen `data-socratize-*` attributes against the source design's seventeen,
and the diff is four changes, not one.** A document that calls renaming a
contract change owes all four:

1. **`-fallback` is deleted.** It was an alert for an unparseable program. That
   case is now the **gate's** — a lens that cannot serve is never offered, so
   there is no component to render a fallback in. 17 − 1 = 16.
2. **`-editor` is renamed `-source`.** The old name presumes the surface is an
   editor view; § How an element is picked ruled it is not, and a name that
   presumes a shape the lens did not take would be wrong in the one place a
   harness reads.
3. **`-tab` loses its value.** The source design wrote
   `data-socratize-tab="<itemId>"`. The engine's ids are stable per analyzer and
   not per question — measured, three questions carrying `literal-type` on one
   nine-line program — so the value would not have identified a tab. The
   attribute stays, presence-only.
4. **`-element` and `-picked` are added**, because the two behaviours this
   document rules have no binding surface without them: § How an element is
   picked draws the program as elements each carrying its own offset, and the
   sentence above calls the picked span the only signal drawn on the program.
   16 + 2 = 18.

   ⚠ **`-element` keeps a value where `-tab` lost one, and the grounds do not
   transfer.** `-tab`'s value was dropped because the engine's id does not
   identify a question. A start offset **does** identify: the tiling's starts
   are unique and its texts rejoin the source [measured 2026-09-11 over three
   programs], so the value is the offset rather than a name for it, and a press
   needs no coordinate read to produce one.

   **Three clauses the two attributes do not carry on their own.** _First, the
   mark follows the ACTIVE tab_, not "the resolved anchor" — a pick routinely
   resolves several questions (three to eight on the programs § What a pick
   resolves measures well; zero to four on a `for` loop), so switching tabs
   re-marks the program. _Second, an element is marked when it **overlaps** the
   active anchor._ Overlap and containment coincide here, because no anchor
   boundary falls strictly inside an element — but stating it as overlap
   degrades to marking a whole element if that property ever weakens, where
   containment stated as a law would degrade to marking nothing. _Third, the
   shelf never marks._ A whole-program anchor spans the source [measured
   2026-09-11], so a shelf card that set the mark would turn the entire program
   one colour and invert the only-signal claim. _Fourth — and this is the case
   the third clause's own reasoning does not reach — **an element-scoped anchor
   can span the source too**, and on a short program it routinely does._

   ⚠ **So the mark degenerates on exactly the programs this document cites
   most** [measured 2026-09-16]: on `x;` **every** pick marks both pieces; on
   `const x = 1;` **five of its eight pieces** resolve to a `[0,12)` question
   and mark all eight, and the only piece that marks a proper sub-run is the
   `1`. A mark covering the whole program carries the same information as no
   mark — and `const x = 1;` is this spec's most load-bearing short fixture:
   arrival state (b), sandbox observation 2, the wire-frames' § (b) frame and
   Journey 1b all use it.

   **The honest statement of the contract is therefore not "one signal" but
   this: the mark is one contiguous run whose width is the active question's
   anchor — which on a short program is the whole program.** True at every size.
   ⚠ **Whether a whole-program mark reads as a signal or as nothing is sandbox
   observation 4**, a Phase-1 judgement rather than a Phase-0 one. Two options
   are recorded and neither is chosen: a presentational suppression when the
   anchor covers the source — ⚠ § The partition's rejection of a size heuristic
   does **not** bar this, because that ruling was about which population a
   question belongs to, not about decoration — or marking the pressed piece
   distinctly within the anchor, which contradicts "drawn from the resolved
   question's anchor, not from the piece that was pressed" and so needs a ruling
   rather than a patch.

**⚠ The shelf is program-dependent, and there are THREE arrival states, not
two.** Whether any program-level question exists is a property of the learner's
program, not of the design: the whole-program questions come from consistency
checks, the voice profile and generic comprehension, all of which need a program
with something to say about it. Measured [2026-09-11, the same probe]:

| program                              | questions | program-level | element-scoped |
| ------------------------------------ | --------- | ------------- | -------------- |
| `const x = 1;`                       | 4         | **0**         | 4              |
| nine lines of beginner JS            | 23        | 3             | 20             |
| empty, or trivia only                | 0         | 0             | 0              |
| an ordinary out-of-level declaration | **0**     | 0             | 0              |

⚠ **The fourth row is a third route to state (c), and it is not degenerate
input.** `function greet(name) { return name; }` is ordinary source that yields
an empty model, because function declarations sit outside the language level the
engine serves and this lens does not gate on level (§ Edge cases, human ruling
2026-09-16) [measured 2026-09-16: **15 pieces** as written on one line, 17 in
the three-line form the component suite uses; **0 questions** either way].

So the three arrival states are: **(a)** questions including program-level ones
— program, shelf, no panel; **(b)** questions but **none** program-level —
program drawn, **no shelf**, no panel, and **no** `data-socratize-empty`,
because the model is not empty; **(c)** no questions at all — the neutral empty
state.

**(b) is the common case on short programs and it is the hardest one**, because
the surface arrives looking inert: everything it has to offer is behind a press,
and nothing on screen says so. It is the sharpest form of the discoverability
doubt in [`ux/wireframes.md`](./ux/wireframes.md), and it is the second of this
lens's named sandbox observations.

**`data-lens="socratize"` on the root** is the region-wide invariant. The
`data-socratize-*` family are harness selectors and CSS hooks; renaming any is a
contract change. **Selectors bind to attributes, never to label text.**

**The tablist nests inside the panel**, above the active card — not beside it.

### The tab strip — order, label, selection, cap

Four decisions, all four measured rather than assumed, because the shape of a
co-anchored pick is not what a reader would guess.

**Measured first** [measured 2026-09-11, a probe over `embody()` +
`analyzeMicroDecisions()` on nine lines of ordinary beginner JavaScript — 23
questions, 3 program-level, 20 element-scoped; containment counted at every one
of the program's 139 offsets]:

| co-anchored questions at one offset | 0   | 3   | 4   | 5   | 6   | 7   | 8   |
| ----------------------------------- | --- | --- | --- | --- | --- | --- | --- |
| offsets                             | 3   | 20  | 32  | 36  | 29  | 18  | 1   |

**On this program three is the floor, five is the mode, and eight occurs.** ⚠
**That distribution is this program's, not the surface's**, and an earlier
revision of this paragraph generalized it — claiming three was the floor
"wherever any question exists at all" and that a single-card panel was "not a
case that arises on real code". Both are false. **The floor across every program
measured is one** [measured 2026-09-16, containment counted at every published
element's start offset; the fixtures are published at § What a pick resolves]:
`console.log("hello world");` resolves exactly one question at five of its seven
pieces (the string literal resolves two, the `;` none), and `x;` resolves
exactly one at both. The single-card panel is an ordinary shape the surface must
draw, and the strip is simply absent there.

**Order: innermost first** — descending `start`, ties broken by ascending `end`,
and the model index as the final tiebreak so the order is total and stable. The
learner pressed a character, not the loop containing it, so the question about
the character comes first.

⚠ **The model's own order is the opposite**, and this is a real re-ordering the
lens performs. `filterQuestions` sorts ascending `start`, tie-broken by
ascending `end` [read:
[`../../languages/js/lib/questioning/socratizing/filter-questions.ts`](../../languages/js/lib/questioning/socratizing/filter-questions.ts)],
so the **outermost** span comes first in the model — measured at the worst
offset, first is the whole `if`/`else` at `[21,95)` and last is the single
character at `[36,37)`. A surface that showed resolved questions in model order
would open on the most general question every time.

**Selection: the first tab**, which under that order is the innermost question.
⚠ **And a new pick resets the selection**, rather than carrying the previous
choice across. The tab is a position into what the _current_ pick resolved, and
a pick resolves a program-dependent number of them — so a position held from a
wider resolution would index past a narrower one, drawing the wrong card and,
because the picked span follows the active tab, marking the wrong run of the
program.

**Label: the question's category — and it does not always distinguish.** ⚠ At
the worst measured offset **all eight tabs read `clarity`** [measured: the same
probe — category counts `{clarity: 8}`], because every question resolved at that
offset came from a control-flow, an operator or a data analyzer, and all of
those carry `clarity`. An earlier revision of this document claimed the label
"lets a learner choose which of three co-anchored questions to read"; that is
false on the measured evidence and is withdrawn.

**The engine has no per-question title, and that is the actual gap** (human
ruling 2026-09-11: record it, ship the degradation). `CodeQuestion` carries
`category`, `feature`, `kind` and a machine-vocabulary `id`; none is a phrase a
learner can read, and `id` fails the kind contract's own label test. So the
strip degrades — repeated labels are numbered within their run — and **the card
carries the disambiguation**, which it can, because the card has the question's
own framing prose in it. `feature` was considered as the label source and is not
enough either: at the same offset it gives five `controlFlow`, two `operators`
and one `data`. A per-question title belongs in the engine, and it is named in §
Future direction.

**Cap: none. The strip scrolls.** Dropping a co-anchored question drops the
exercise — the eight-tab offset is the one where a character belongs to the most
things at once, which is the most interesting thing the surface has to show, not
an overflow to be trimmed. ⚠ Whether an eight-tab strip is usable is a question
for a running surface, and it is the first of this lens's named sandbox
observations, which § The lens object lists under its **How it reaches a
learner** lead-in.

⚠ The `quiz` lens labels its tabs with answer-neutral indices, and its own
document calls that _"**load-bearing** rather than minimal"_ [read:
[`../quiz/README.md`](../quiz/README.md) § UI structure]: a descriptive label
over a gradable item leaks the answer. **The open register has no answer to
leak**, so a descriptive label is permitted here — it just turns out not to be
very descriptive. Do not carry `quiz`'s rule across; it solves a problem this
lens does not have, and it is not the reason the label is weak.

**Whitespace preservation is structural, not tidiness.** The source region draws
the program in place, and default HTML rendering collapses runs of spaces and
line terminators. A picked span whose indentation has collapsed is drawn over
the wrong characters. This is the same rule `../spellme/spellme.css` already
carries in its own voice.

**Everything drawn is rendered as plain text, framework-escaped — never
`dangerouslySetInnerHTML`.** That is the card's content **and the drawn
pieces**: the pieces carry the learner's own characters, which makes them the
only untrusted content on this surface, and `../quiz/` names a span-rendered
surface as the one shape that reintroduces the hazard its editor avoids. ⚠ The
whitespace rule below is where the temptation lives — preserve runs of spaces in
CSS, never by emitting markup. ⚠ The `context` prose frequently carries markdown
bold around PBSI vocabulary, but that is an analyzer-authoring habit rather than
a contract: nothing validates the markup, many contexts carry none, and a bolded
word need not be a `PBSILevel` member verbatim [read:
[`../../languages/js/lib/questioning/socratizing/types.ts`](../../languages/js/lib/questioning/socratizing/types.ts),
the `CodeQuestion.context` doc]. v1 renders the asterisks as the characters they
are. Rendering them as emphasis is § Future direction, and it must never become
"parse the bold to recover the tags".

## How an element is picked

**Ruled 2026-09-11 (AR-1), after this document had carried it as the campaign's
named open build question.** Both candidate shapes are recorded here because the
ruling's ground is the comparison, and a later reader deciding whether to
revisit it needs what was weighed.

**The program is drawn as elements** — one per published input element (§ What
it reads), each carrying its own offset — and a press on one is an ordinary DOM
event. **Not** an editor view with the press read from screen coordinates.

The ground is this region's own precedent for the identical trade. `../spellme/`
chose its stepper over a drag control because the stepper is _"keyboard-native
and testable without a browser — where drag is neither"_, and named
`../parsons/`'s drag as a gap it declined to inherit [read:
`../spellme/README.md`, § The claim contract]. Coordinates are the drag here:
they need layout, which the unit test environment does not have, so the press
path would be unexercisable where this region's tests live. Choosing them would
have inherited that gap a third time.

⚠ **An earlier revision added a second ground — that coordinates have "no
keyboard path at all" — and it is false.** The sibling `quiz` lens chose the
editor shape _and_ contracted a keyboard path inside it: _"every syntax element
is a focus target, in source order, behind a SINGLE stop; focus moves between
them from there. Activating the focused element picks it … the same span a click
resolves to"_ [read: [`../quiz/README.md`](../quiz/README.md) § UI structure].
The editor's keyboard story is its **elements**, not its coordinates;
coordinates were only ever how a pointer arrives. The testability ground above
carries this ruling on its own.

What the editor shape would have bought, and what it costs: it draws the picked
span with its own decoration machinery, which lands on any anchor regardless of
nesting, and it shares a substrate with the `quiz` lens where a two-register
view would have to live. ⚠ **That substrate argument is weaker than it looks,
and it points the other way**: `quiz`'s own § Future direction keeps the
element-drawn surface open as _"a structural constraint rather than a plan"_ —
_"the click-to-offset resolution is the editor's only load-bearing contribution,
and both anchor resolutions are independent of it — so a surface drawing one
span per element would reuse them unchanged"_ [read:
[`../quiz/README.md`](../quiz/README.md) § Future direction]. The convergence
path runs **quiz towards elements**, not this lens towards an editor, so the
co-anchored view is not stranded by this ruling. Against that, the press path
would be unexercisable in the ordinary component tests, and the test tier that
could reach it does not currently accept this kind of test file [read: the
repo-root `vitest.workspace.ts`, the browser project's `include`]. Drawing the
picked span without that machinery is the cost this lens accepts: it re-segments
the program at the resolved anchor's boundaries, which the un-colorized ruling
makes cheap — there is one mark and one colour to place.

⚠ **A keyboard path is required, and it is designed next door rather than
undesigned.** An earlier revision of this paragraph said making every drawn
element a tab stop would be "two hundred stops on a two-hundred-element
program", and offered that as the reason this shape had no usable keyboard path.
**The sibling solves exactly that**, with the ordinary roving-tabindex pattern
for a composite widget: every element is a focus target _behind a single stop_,
and focus moves between them from there [read:
[`../quiz/README.md`](../quiz/README.md) § UI structure]. **The pattern
transfers; the population does not.** An earlier revision said "verbatim", which
hid an open decision.

⚠ **`element` means different things in the two lenses**, and the sequences are
different lengths. This lens draws embody's published input elements — tokens
**plus whitespace runs and comments**. The sibling draws `lib/classifying`'s
classified tokens, which are tokens only, further narrowed by a clickable
allow-list. Measured on one 82-character program [measured 2026-09-11]:

Measured on the **published** six-line `getData` program (§ What a pick
resolves) [measured 2026-09-16]:

| sequence                                   | count  |
| ------------------------------------------ | ------ |
| input elements (what this lens draws)      | **54** |
| classified tokens (what the sibling walks) | **37** |
| element-scoped questions                   | **15** |

⚠ **An earlier revision published 42 / 27 / 11 against an 82-character program
that was never committed.** The ratio and the point are unchanged — this lens
draws about half again as many things as the sibling walks, because its
population includes whitespace and comments — and the figures are now
reproducible.

The roving-tabindex mechanism transfers, and in fact transfers _more_ easily
here: this lens renders plain DOM, while the sibling must place focus targets
inside an editor view that owns its own focus model. What does not transfer is
which sequence to step through, and that is a **three-way** choice for Phase 1 —
the input elements (sibling-shaped but not sibling-identical, and a large share
of stops are whitespace repeating the enclosing set), the tokens alone (genuine
parity), or the questions (never repeats, but a keyboard learner then traverses
a different population from the one a pointer learner presses).

What remains genuinely open is which sequence the walk steps through — the
**elements**, as the sibling does, or the **questions** in source order, which
[`ux/user-journeys.md`](./ux/user-journeys.md) Journey 6 sketches and which
reaches every question in as many presses as there are questions. That choice is
Phase-1 design. What either choice obliges of the contract is recorded in § The
partition, above.

## What a pick resolves, and the fixtures that measure it

**The rule, and it is the one an implementer needs**: an element resolves the
questions whose anchors contain its offset, and it resolves **nothing** when the
construct enclosing it carries no question. Questions are node-anchored, so a
statement the catalog covers puts every one of its characters inside an anchor —
keyword, brace and indentation alike — and a statement it does not leaves only
the sub-expressions that are covered.

**So emptiness is a property of the program and of the catalog's coverage of it,
never of whitespace.** A learner brings both kinds of program.

⚠ **This section exists because the earlier figures were generalized from one
fixture family** — expression statements and `if`/`else`, which all carry
whole-statement questions. The fixtures are published here so the next reader
re-runs them instead of reading them.

[measured 2026-09-16, containment counted at every published element's start
offset, over `embody()` + `analyzeMicroDecisions()`. ⚠ The probe is an
esbuild-bundled script run through node; the runnable recipe is in the
workstream's resumption document,
`.planning-handoffs/socratize-quiz-reenrichment/SOCRATIZE-LENS-MOTHBALL.md` §
Operational recipes]:

| program                              | pieces | questions | resolve nothing | floor | most |
| ------------------------------------ | -----: | --------: | --------------: | ----: | ---: |
| `const x = 1;`                       |      8 |         4 |          0 (0%) |     3 |    4 |
| `x;`                                 |      2 |         1 |          0 (0%) |     1 |    1 |
| `console.log("hello world");`        |      7 |         2 |         1 (14%) |     1 |    2 |
| `if (a > b) { … } else { … }`        |     38 |        11 |          1 (3%) |     5 |    7 |
| `while (x < 5) { … }`                |     23 |         9 |          1 (4%) |     4 |    7 |
| `for (let i = 0; i < 5; i++) { … }`  |     36 |        10 |    **18 (50%)** |     1 |    4 |
| the six-line `getData` program below |     54 |        18 |          2 (4%) |     3 |    8 |
| `function greet(name) { … }`         |     21 |         2 |    **16 (76%)** |     1 |    2 |

The five multi-line programs, **verbatim**, so every row above is one command.

⚠ **Two things about them are load-bearing and neither is visible in the
fence.** _First_, **every multi-line program ends with a trailing newline**; the
single-line ones do not. That newline is its own `LineTerminator` element, so
feeding the `for` program without it yields **35 pieces and 17 dead** against
the published 36 and 18 [measured 2026-09-16] — a reader diffing against this
table would report engine drift that is not there. _Second_, this is a `text`
fence rather than a `js` one because the formatter rewrites indentation inside
`js`, which would silently change what a reader runs.

⚠ **Two programs this document once cited are not published and their exact text
is lost — but their ROLE is recovered, and every claim that matters is re-pinned
to the fixtures above.** Both lived in session scratchpads and were never
committed.

- _"The nine-line program"_ — ⚠ **the `getData` program above reproduces its
  load-bearing findings exactly** [measured 2026-09-16]: the whole `if`/`else`
  at **`[21,95)`**, the single character at **`[36,37)`**, offset 36 resolving
  **eight** questions with **every `category` `clarity`**, and features
  splitting **5 `controlFlow` / 2 `operators` / 1 `data`** — every figure § The
  tab strip attributes to it. What does **not** reproduce is that program's
  whole-program totals (23 questions against `getData`'s 18) and its 139-offset
  co-anchored distribution table. Those two remain unfalsifiable; do not extend
  them.
- _"The 82-character program"_ — ⚠ **fully superseded.** Its element/token
  comparison and the constant-containment law are re-pinned above to `getData`
  and, for the law, to a 36-program sweep. Its 2-of-42 dead figure reproduces in
  shape (**2 of 54 on `getData`, both line terminators**), and its longest
  identical-set run of **10** reproduces on `getData` **exactly**.

**So: keep the conclusions, cite the published programs, and do not try to
re-derive either lost fixture.** The only orphaned claim in the whole document
is the 139-offset distribution table.

⚠ **And mind the quoting when pasting into the probe**, whose `const src = '…'`
is single-quoted: `console.log("hello world");` and `return "hi " + name;` carry
`"` that the shell's `printf` argument needs escaped, and the `getData`
program's `console.log('none');` carries a `'` **inside** the JS string. Use a
template literal or escape it — pasted raw it is a syntax error, not a different
number.

```text
// if (a > b) { … } else { … }
if (a > b) {
  console.log(a);
} else {
  console.log(b);
}

// while (x < 5) { … }
while (x < 5) {
  console.log(x);
}

// for (let i = 0; i < 5; i++) { … }   — the headline sparse case
for (let i = 0; i < 5; i++) {
  console.log(i);
}

// the six-line getData program — also `NESTED` in tests/component.test.tsx
const d = getData();
if (d.length > 0) {
  console.log(d[0]);
} else {
  console.log('none');
}

// function greet(name) { … }
function greet(name) {
  return "hi " + name;
}
```

**The two outliers have different causes, and only one of them is a gap.**

- **The `for` loop** — **no _comprehension_ analyzer covers `ForStatement`**,
  where `while` and `if` each carry four or five whole-statement questions. So
  on an ordinary loop the header and its braces sit outside every anchor. ⚠ The
  catalog **can** anchor there and simply does not for comprehension: its one
  `ForStatement` anchor is `caution/assignment-in-condition`, which fires only
  on a defect-shaped loop [measured 2026-09-16: `for (let i = 0; x = i; i++)` →
  one question at `nodeType: 'ForStatement'`]. ⚠ **An earlier revision of this
  bullet said no analyzer emits one at all, and supported it with a count of
  analyzer FILES mentioning `ForStatement` — an instrument that cannot test
  emission.** `for` is squarely inside the language level the engine serves, so
  **this is an upstream coverage gap** and it is named at § Future direction.
- **The function declaration** — no analyzer reads a function at all, and the
  engine says why: its `Feature` type records that this level _"has calls but no
  declarations"_. Not a gap; a language-level boundary. **This lens does not
  gate on level** (human ruling 2026-09-16), so such a program reaches the
  surface and is largely inert. See § Edge cases.

**What the surface owes because of this.** The empty resolution is an ordinary
path, not a corner: the pieces stay drawn and pressable, a press that resolves
nothing closes the panel and marks nothing, and the shelf is untouched. A
program can be almost entirely inert and still be correctly rendered.

## Glossary — lens terms

The package glossary owns the shared meanings, and
[`lib/questioning`](../../languages/js/lib/questioning/README.md) owns
_register_ in its pedagogical sense, _BLOCK cell_, _level_ and _questioner_.
These are this lens's own.

⚠ **`register` is a three-way homonym in this repo, and all three are resolved
here rather than left to collide.**

- **The rhetorical rung** — `open | pointed | comparative`, tagging each prompt
  inside a question. **This is the only sense that survives in this lens's
  code**, and this document calls it a **rung** throughout so the other two
  cannot be read into it.
- **The open/closed register** — which of the two lenses owns an item. It was a
  field on a composed item type; with no composition layer, every question this
  lens receives is already the open register, so there is nothing to filter and
  no field to read.
- **Roster registration** — putting a lens on the built-in list. Unrelated to
  both, and this document says _registration_ and never _register_ for it.

⚠ **`rung` is a FOURTH name for the first sense, and it must never become a
type.** The engine's field is `Question.register`, typed `QuestionRegister`; the
campaign brief calls it the inner rhetorical rung; this document's prose calls
it a **rung**; and the DOM contract keeps `data-socratize-register`. Two names
for one thing is a translation prose can carry. Three that all appear in
**code** would be permanent, so: `types.ts` imports `QuestionRegister` from the
engine and **does not mint a `Rung` type**. The attributes keep `register`
because selectors bind to the engine's field name; only the prose translates.

⚠ **`ladder` is a homonym too, and this document created one of the three.**

- **the Feedback Ladder** — the rhetorical rungs. This lens's sense.
- **the difficulty ladder** — ordering a delivered stream concrete-to-abstract
  by each item's most-concrete BLOCK cell. Carried and unbuilt at the family
  parent; **nothing here orders questions by difficulty**.
- **`disclosure: 'ladder'`** — the config value this document mints. It names
  the **Feedback** Ladder and never the difficulty one.

The lens's own terms:

- **question** — one whole unit the engine emits, typed `CodeQuestion`: a
  framing plus one to three prompts, an anchor, a category, and its BLOCK cells.
  ⚠ **The family parent deliberately avoids this word unqualified**, calling
  such a unit an _item_, "because socratizing has an inner `Question` type two
  levels down" [read:
  [`../../languages/js/lib/questioning/README.md`](../../languages/js/lib/questioning/README.md)
  § Glossary]. This document reverses that locally and on purpose: inside one
  lens over one engine there is no second register to disambiguate from, and
  _item_ would be the vaguer word in the document where the thing is most
  concrete. The inner type is called a **prompt** here, so the collision the
  parent was avoiding does not arise.
- **prompt** — one of a question's one-to-three phrasings, typed `Question` by
  the engine. Renamed here for the reason above. Carries its rung, its text, and
  optionally its hints.
- **category** — which family of concern a question belongs to: `voice`,
  `clarity`, `consistency`, `caution`, `trap`, `easter-egg`. ⚠ An unrelated
  `Category` exists in `lib/classifying` over token kinds; this lens reads the
  engine's and never that one, and anything importing both aliases at the
  import.
- **context** — a question's framing prose, which the card shows above the
  prompts. Rendered as plain text; see § UI structure for why its markdown is
  not interpreted.
- **hints** — tool references attached to a prompt ("try reading line 3 aloud"),
  never answers. ⚠ Rare in practice: 3 of 116 prompt literals carry any
  [measured 2026-09-11, summing per-file counts over the analyzers, from the
  repo root: `grep -rc "hints:"
  src/lib/study-lenses/languages/js/lib/questioning/socratizing/analyzers/ | awk
  -F: '{s+=$2} END {print s}'` → 3, and the same form over `register: '` → 116.
  ⚠ **The path and the analyzers-only scope are load-bearing** — run over
  `src/lib/study-lenses/` instead, the second form returns **at least 129**: it
  sweeps the suites that assert on these literals, and ⚠ **two of the extra
  matches are this document and the twin quoting the search string itself**, so
  the number shifts whenever either is edited. Self-poisoning, and named here
  rather than published as an exact count], and the nine-line probe program
  produced none at all. A card with a hints disclosure is the exception, not the
  shape to design around.
- **the gate** — `applicability`, and whether the lens is offered at all. There
  is no learner-facing gate in this lens: nothing is withheld pending a correct
  answer, because nothing here is answered.
- **element** — one entry of embody's published input-element tiling: a token, a
  run of whitespace, or a comment. This lens draws one per element and every one
  is pickable. ⚠ Narrower elsewhere: the sibling `quiz` lens uses _element_ for
  a **classified token**, which excludes whitespace and comments — 27 against
  this lens's 42 on the same program.
- **piece** — the drawn span for one element: what a learner actually presses,
  carrying that element's own offset and its verbatim text. ⚠ **A distinct word
  from _element_ on purpose**, because _element_ is already doing three jobs
  across this tree — embody's input element (this lens's), `lib/classifying`'s
  classified token (the sibling's), and a DOM element (what the thing literally
  is). The tiling is elements; the surface is pieces; there is exactly one piece
  per element and the two never diverge in count. It never becomes a type — the
  pieces are embody's published input elements, used as published.
- **anchor** — the source span a question is about: a half-open `[start, end)`
  offset range the engine puts on every question. ⚠ **The engine's field is
  `location`**; this document says _anchor_ throughout and the code reads
  `question.location`, exactly as it says _rung_ and reads
  `question.questions[].register`. A fourth prose translation, declared here
  rather than performed silently — an implementer grepping the engine for
  `anchor` finds nothing. Questions are **node-anchored** — a whole ternary, a
  whole function, a single operator — so anchors **nest** routinely.
- **pick** — the learner's act of choosing an element, and the offset it
  becomes.
- **resolution** — mapping that offset to every element-scoped question whose
  anchor contains it. Containment is **half-open**: an offset exactly on a
  span's `end` belongs to the enclosing span, not to that one.
- **panel** — the surface a resolved pick opens. Absent until one does.
- **tab** — one resolved question's entry in the panel, present only when a pick
  resolves more than one.
- **shelf** — the always-visible surface for **program-level** questions, which
  no single element can carry.
- **card** — the render unit for one question: its framing, then its prompts.
  Identical in the panel and on the shelf; there is one card renderer, not two.
- **rung** — see the homonym note above. A prompt's rhetorical level.
- **reveal** — the control that escalates one card by one rung.
- **disclosure** — the configuration knob choosing between staged and immediate.
  Not to be confused with a `<details>`, which is a **hints** sub-disclosure
  inside a single rung.
- **the model** — every question the engine had to say about this program, in
  source order. Consumed as-is: the lens never edits a question, never drops
  one, never re-derives one, and never changes the model's own order. ⚠ **That
  rule is about the model, not about the prompts inside a question** — those the
  lens **does** sort, into ladder order, because the engine does not emit them
  in it. See § The Feedback Ladder.
- **the partition** — the model split into **program-level** and
  **element-scoped**, on `question.nodeType === 'Program'`. See § The partition.
- **program-level** — a question about the whole program, which no single
  element can carry. See § The partition for what marks one and how far that
  mark can be trusted.
- **element-scoped** — everything else: reachable by picking inside its anchor.
- **the model index** — a question's position in the model, and **the only
  collision-free per-card identity this lens has**. See § Edge cases.

## Edge cases

- **An empty program.** Parses, yields no questions. The neutral
  `data-socratize-empty` state; no panel, no shelf, no reveal control.
- **A program that parses with nothing to ask about.** The same neutral state.
  These are one case, not two, and the surface must not distinguish them: a
  learner does not care whether their program was empty or merely unremarkable.
- **A program that does not parse.** Never reaches this lens — the gate declines
  it, and the gate is the whole refusal channel. There is no fallback notice,
  because there is no component.
- **A program that parses but whose scope environment failed.** Also declined —
  this is the second arm of the corrected gate, and the reason it exists.
- **A pick on whitespace _inside_ an anchor resolves that anchor.** The space
  between `d.length` and `>` sits inside the comparison's anchor, inside the
  `if`'s, and inside every enclosing node's, so pressing it opens the full
  enclosing set — exactly as pressing the `>` would. ⚠ An earlier revision
  listed "whitespace" flatly among the things that resolve nothing; that is true
  only outside every anchor.
- **A comment is pickable, and opens the code around it.** The tiling includes
  comments, and a comment's offset sits inside whatever node encloses it, so
  pressing `// explain this` opens the enclosing statement's questions.
  Defensible — a comment is _about_ the code it sits in — but nothing else in
  this document would have led a reader to expect it.
- **Indentation is pickable, and opens the enclosing block.** The run of spaces
  before a statement is an element like any other, which nobody predicted and
  which the sandbox checkpoint should look at. ⚠ An earlier revision added that
  "a large share of the pickable surface is indentation"; measured, indentation
  specifically is 0–7%. **The true and larger claim is about whitespace overall:
  33–43% of what a learner can press is whitespace or a line terminator** — and
  on those three programs almost all of it opens the code around it [measured
  2026-09-11: 14/42, 11/30, 19/44]. ⚠ **The second half is that fixture
  family's, not the surface's**: on a `for` loop 8 of 13 whitespace pieces open
  nothing, because the construct enclosing them carries no question [measured
  2026-09-16; § What a pick resolves].
- **A pick can resolve nothing, and how often is a property of the program, not
  of whitespace.** The panel closes and no span is drawn. **The shelf is
  unaffected**, because it never depended on a pick.

  **The rule: an element resolves nothing when the construct enclosing it
  carries no question.** Questions are node-anchored, so a statement with a
  whole-statement question covers every character in it — keyword, brace and
  space alike — and a statement with none covers only the sub-expressions that
  do. Emptiness therefore tracks the **catalog's coverage of the enclosing
  construct**, and varies from none of the program to most of it (§ What a pick
  resolves).

  ⚠ **An earlier revision called this RARE and put it at "2–13% across three
  programs", and both are artifacts of the fixtures it measured.** Every program
  behind that figure was an expression statement or an `if`/`else`, and those do
  carry whole-statement questions. A `for` loop does not, and half of one is
  inert. The correction is recorded rather than quietly applied, because the
  claim shaped two other paragraphs in this document and one in the twin.

- **A program outside the language level the engine serves.** It is offered and
  it renders, because **this lens does not gate on level** (human ruling
  2026-09-16) — the gate reads four facts and none of them is a level. The
  engine simply has no analyzer for the construct, so most of the program
  resolves nothing — and **the range runs to all of it**. A function declaration
  with a concatenation in it measures **16 of 21 elements inert**; one without,
  `function greet(name) { return name; }`, yields **an entirely empty model**:
  15 pieces, **0 questions**, every element inert [measured 2026-09-16]. So an
  ordinary out-of-level program is **a third route to arrival state (c)** — the
  lens is offered, passes its four-fact gate, draws the program, and renders the
  neutral notice. Nothing is broken and nothing should be withheld; the sparse
  or empty result is the ordinary path rather than a failure. ⚠ **The
  alternative — a level conjunct on the gate — was considered and is REFUSED, on
  a structural ground first**: the gate reads four facts and none of them is a
  level, and reaching for one would oblige this lens to derive a model of the
  program's structure — which § What it reads forbids outright. `../quiz/` takes
  the region's whole-program-property exception for exactly that; this lens
  deliberately does not. ⚠ **The pedagogical ground — that a learner is better
  served by the questions that do exist than by an absent lens — holds on the
  SPARSE case and is empty on the EMPTY one**, where by construction no
  questions exist. It is recorded scoped, not as the reason.

- **Nested anchors.** Expected, not exceptional. One pick, several questions,
  one tab each.
- **A question anchored to a whole function.** It is element-scoped — the
  whole-program mark is not set on it — so it is reachable by picking anywhere
  inside that function. ⚠ **The alternative was considered and REJECTED:** a
  size threshold promoting large-but-not-whole-program spans to the shelf would
  reintroduce exactly the span heuristic the mark exists to avoid.
- **A question with a single rung.** Its card shows that prompt and no reveal
  control.
- **A prompt with no hints.** No `<details>` is rendered — absence is the state.
- **Two questions from one analyzer.** ⚠ **This is why reveal state keys on the
  model index and not on the question's `id`.** The engine's ids are stable _per
  analyzer_, not per question: a two-declaration program yields two questions
  both carrying the same id. Keying on it would make revealing one declaration's
  `pointed` rung silently escalate the other's. The id keeps its own, coarser
  meaning — suppressing a whole analyzer's questions at once, which is adaptive
  fading and a different granularity.
- **Reveal survives a re-pick.** A card's revealed depth persists for the life
  of the mount, so the always-visible shelf's escalation is not collapsed by a
  press in the source. ⚠ **The alternative was considered and REJECTED:**
  splitting a transient panel ladder from a durable shelf ladder is unneeded
  complexity when one per-mount map is coherent for both surfaces.
- **A new program.** The component unmounts. Every revealed depth dies with it —
  no storage, no module cache, no cross-mount reference.
- **An analyzer that threw.** The engine reports it alongside a successful
  result rather than failing the whole set. This lens renders the questions it
  received and does not surface the report: an analyzer defect is the engine's
  own machinery reporting at its own site, not a fact about the learner's
  program.

## What this lens does not do

Beyond the region-wide conventions in [`../README.md`](../README.md):

- **No grading, no verdict, no mastery, no answer key.** The open register is
  non-gradable by charter. The `quiz` lens's option buttons, confirm control,
  verdict region and mastery decorations — all four contracted in its own § UI
  structure [read: [`../quiz/README.md`](../quiz/README.md)] — have no analogue
  here, and an implementer reading across from it will find no seam to attach
  them to.
- **No mutation of the program.** The view is read-only, and the lens never
  writes to the orchestrator's snippet. Single-writer, as everywhere.
- **No question generation or filtering.** The engine's output is consumed
  as-is.
- **No syntax colouring.** See § The program is drawn un-colorized.
- **No markdown rendering** of the framing prose in v1.
- **No cross-mount state.** Disposable practice.
- **No co-anchoring with `quiz`**, and no coverage report over the BLOCK grid.
  Both are real, both are carried at the family parent, and neither is this
  lens's.

## Future direction

- **A per-question title in the engine.** `CodeQuestion` carries no phrase a
  learner can read, which is why the tab strip degrades (§ The tab strip). The
  fix belongs upstream, in the engine's own contract, and would serve any
  consumer that has to name a question in one line.
- **A comprehension question anchored to `ForStatement`, in the engine.**
  `while` and `if` each carry four or five questions anchored to the whole
  statement, so every character of them is pickable; an ordinary `for` loop
  carries none, so its header and braces resolve nothing and half the loop is
  inert on this surface [measured 2026-09-16; § What a pick resolves]. ⚠ The
  catalog **can** anchor there — `caution/assignment-in-condition` does — so the
  gap is in comprehension coverage rather than in the machinery, which is
  stronger evidence for the item than a categorical absence would have been.
  `for` is inside the language level the engine serves, so this is a **coverage
  gap rather than a boundary**, and it is the single change that would most
  improve this lens's surface on ordinary beginner code. Not this lens's to make
  — the catalog is the engine's.
- **Rendering the framing prose's emphasis** as emphasis rather than asterisks —
  from the markup, never by parsing bold to recover PBSI tags.
- **Forwarding a build-time filter** so an educator can prune categories or
  question kinds per cohort. A different knob from `disclosure`; see §
  Configuration.
- **A real `recommend`** over the delivered questions' BLOCK cells, once there
  is a recommender seam to propose into.
- **Durable adaptive fading**, keyed on the engine's per-analyzer id — the
  granularity that id was designed for. Per-mount today; anything durable is a
  cross-session concern this lens does not own.
- **Co-anchoring with the `quiz` lens**, on a shared offset, so one picked
  element can show both registers. Reachable because the anchors are native
  offsets in both — and reachable from _its_ side too: its § Future direction
  keeps an element-drawn surface open as a structural constraint.

## Navigation

- Region: [`../README.md`](../README.md) — the lens kind's mechanics.
- [`DOCS.md`](./DOCS.md) — this lens's architectural sketch and decisions.
- [`types.ts`](./types.ts) — the lens-local domain model.
- **The user twin** (`twin-doc: user`): [`ux/`](./ux/user-journeys.md) — a
  journey document and wire-frames. Those two, because this exercise's two live
  risks are **pacing** (what does the first press buy, on a surface that cannot
  show that thinking happened?) and **arrangement** (a source view, an appearing
  panel, a conditional tablist, an always-visible shelf, and two independent
  disclosure mechanisms inside one card). **Personas, user stories and story
  sequencing are not held**, and each absence is a position. **Personas** — ⚠
  not on the ground an earlier revision gave ("this lens applies no learner
  model"), which is false on this document's own face: § Configuration justifies
  `disclosure: 'all'` as _"the expertise-reversal case"_ and § Future direction
  names adaptive fading, both of which are claims about readers differing in
  what they can already do. The real ground is narrower: **`'all'` is
  defined-only and unbuilt in v1**, so v1 ships no surface that varies by
  expertise, and a persona document would model a differentiation the code
  cannot yet make. When `'all'` is built that ground expires and the row is
  re-asked. **User stories** — the two arguable capabilities are settled as
  rulings above and pinned as tests, which is a stronger record than a
  Given/When/Then. **Story sequencing** — the build order is ZOMBIES order.
- The questions' source:
  [`../../languages/js/lib/questioning/socratizing/README.md`](../../languages/js/lib/questioning/socratizing/README.md).
- The family and its shared vocabulary:
  [`../../languages/js/lib/questioning/README.md`](../../languages/js/lib/questioning/README.md).
- The closed sibling:
  [`../../languages/js/lib/questioning/quizzing/README.md`](../../languages/js/lib/questioning/quizzing/README.md).
- The pedagogy theory: [`../../PEDAGOGY.md`](../../PEDAGOGY.md).
- Kind contract: [`../types.ts`](../types.ts).
- Embodiment contract:
  [`../../languages/js/embodiments/js/types.ts`](../../languages/js/embodiments/js/types.ts).
