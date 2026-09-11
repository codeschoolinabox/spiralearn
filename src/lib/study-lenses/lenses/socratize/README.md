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

## Why this lens exists

Every line of a program is a pile of decisions that stopped being visible the
moment they were made. `let` or `const`. This name or that one. A ternary or an
`if`. A learner reading working code sees only the survivor, never the choice —
and a choice you cannot see is one you cannot practise making.

This lens makes them visible one at a time. Pick the `===` and the surface asks
what it compares and what `==` would have done differently. Pick the variable
name and it asks who the name is addressed to. The questions come from
[`lib/questioning/socratizing`](../../lib/questioning/socratizing/README.md) —
**56 analyzers** [read: that README § The question catalog], which ask about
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
register — the `quiz` lens over
[`lib/questioning/quizzing`](../../lib/questioning/quizzing/README.md) — and the
line between them is a single question: **who judges the answer.**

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
[`lib/questioning`](../../lib/questioning/README.md) and is **not restated
here**. The pedagogy theory it rests on (ATT, PBSI, the Explorotron quadrants,
expertise reversal) lives at [`../../PEDAGOGY.md`](../../PEDAGOGY.md).

**Placing both registers on one grid is a curriculum-level commitment** [read:
the parent README § One grid], and it is not this lens's to keep. Nothing here
co-anchors the two registers, and nothing here reports coverage across the grid;
both are carried, unbuilt, at the parent's § Carried collateral.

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

## The Feedback Ladder

Each question carries one to three prompts, each tagged with a **rung**:

- **`open`** — the question with the least in it. Shown first, always.
- **`pointed`** — the same question with scaffolding.
- **`comparative`** — the same question against a named alternative.

A **reveal** control escalates through the rungs the analyzer actually emitted,
in that order, skipping any it did not. A question with one rung shows no reveal
control, because there is nothing to escalate to. Each prompt's `hints` sit
behind a `<details>` **inside** its rung — a sub-disclosure, not a rung between
`open` and `pointed`.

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

## The lens object

The module's default export is a frozen `Lens` per [`../types.ts`](../types.ts):

- `name: 'socratize'` · `phase: 'source'`
- `label` — what a learner reads where this lens is offered, authored for this
  surface. `name` is machine vocabulary and no surface may draw it.
- `main` — the React component: `<div data-lens="socratize">`, the program, the
  panel a pick opens, the shelf, and the cards.
- `applicability(facts)` — **`facts.ast.ok && facts.environment.ok`.** Both, and
  the second one is the whole point of this bullet.

  **⚠ This corrects a standing ruling.** The campaign spec ruled the gate
  `facts.ast.ok` alone, in three places [read:
  `.planning-handoffs/socratize-quiz-reenrichment/SPEC.md`, the Stage-4 table
  row and § Socratize DDD rewrite's CHANGE and core.ts briefs]. The engine
  refuses on **two** stages, in order — the syntax tree, then the scope
  environment [read:
  [`../../lib/questioning/socratizing/analyze-micro-decisions.ts`](../../lib/questioning/socratizing/analyze-micro-decisions.ts),
  the two guards at the top of the entry] — and the family envelope over that
  same entry already gates on both [read:
  [`../../lib/questioning/socratizing/socratizing-questioner.ts`](../../lib/questioning/socratizing/socratizing-questioner.ts):
  `serves: (facts) => facts.ast.ok && facts.environment.ok`, whose file header
  says _"serves-false predicts exactly the inputs ask would refuse"_].

  Under the narrower gate, a program that **parses** but whose scope-environment
  stage failed would pass — and then hand `main` a refusal it has no arm for.
  That breaks the kind's own Totality rule [read: [`../README.md`](../README.md)
  § Totality — _"Once mounted, main may assume its gate held … refusal-as-data
  is realized at the gate, before any component exists"_], and would force back
  the very unparseable-fallback branch this lens deleted. The failing state is
  reachable rather than theoretical: the environment derivation returns a
  failure arm when its own upstream failed, and again if the projection throws
  over a valid tree.

  Two boolean reads, well inside the region's "gates are cheap and pure, no
  derived-model construction" rule. **The decline is silent** — no logging, no
  side effect — and the function is pure and synchronous over the facts alone.

- `config` — **present.** One knob; see § Configuration.
- `recommend` — **absent.** This lens proposes no next study step, and the
  optional field is omitted rather than implemented as an empty result. The
  campaign spec specified a frozen `[]`; that predates the field becoming
  optional [read: [`../types.ts`](../types.ts)], and `../scanme/` sets the
  current precedent. A real recommendation here would map the delivered
  questions' BLOCK cells onto next steps — see § Future direction.

**How it reaches a learner.** ⚠ Registration is a **Phase-2 obligation**: a lens
with no working `main` cannot join a roster a learner meets, and this module's
Phase 0 writes no implementation. While it is being built it reaches a browser
by **injection** into the sandbox harness, never by registration — injected
**and** registered puts one name on the roster twice and `joinLensRoster`
throws.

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

Configuration stays flat and serializable, per the kind contract — a string
primitive, never a nested object. Unknown keys pass through unchanged.

**What is deliberately not a configuration key:** which categories or registers
the analyzers emit. The engine has a rich build-time filter for exactly that
[read:
[`../../lib/questioning/socratizing/README.md`](../../lib/questioning/socratizing/README.md)
§ Configuration], and forwarding a slice of it is a coherent future direction —
but it is a _different_ knob from the runtime disclosure this lens owns, and
naming them alike would be the third homonym in a module that already has two.

## UI structure

```text
<div data-lens="socratize">
  <section data-socratize-source>       — the program, drawn once, read-only,
                                          UN-COLORIZED. The picked span is the
                                          only signal drawn on it.
  <aside data-socratize-panel>          — the picked element's question(s).
                                          ABSENT until a pick resolves.
    <div data-socratize-tablist role="tablist">
                                        — one tab per co-anchored question.
                                          PRESENT ONLY when a pick resolves
                                          more than one.
      <button data-socratize-tab role="tab" aria-selected="true|false">
                                        — labelled by the question's category.
    — the active tab's card, and only that one.
  <section data-socratize-overview>     — the shelf: whole-program questions.
                                          Always present when any exist.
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
                                          ABSENT once fully revealed, when only
                                          one rung exists, or under disclosure:
                                          'all'.
</article>
```

**Sixteen `data-socratize-*` attributes, and the seventeenth was deleted rather
than lost.** The design this lens is built from carried a
`data-socratize-fallback` alert for an unparseable program. It is gone, because
that case is now the **gate's**: a lens that cannot serve is never offered, so
there is no component to render a fallback in. Named here so the next reader
counting attributes against the source design does not go looking for it.

**`data-lens="socratize"` on the root** is the region-wide invariant. The
`data-socratize-*` family are harness selectors and CSS hooks; renaming any is a
contract change. **Selectors bind to attributes, never to label text.**

**The tablist nests inside the panel**, above the active card — not beside it.

**Tab labels are descriptive, and that is safe _here_.** Each tab is labelled by
its question's category — `voice`, `clarity`, `consistency`, `caution`, `trap`,
`easter-egg`. ⚠ `quiz` labels its tabs with answer-neutral indices for a reason:
a descriptive label over a gradable item leaks the answer. **The open register
has no answer to leak**, so the informative label is free — and it is what lets
a learner choose which of three co-anchored questions to read. Do not carry
`quiz`'s rule across; it is solving a problem this lens does not have.

**Whitespace preservation is structural, not tidiness.** The source region draws
the program in place, and default HTML rendering collapses runs of spaces and
line terminators. A picked span whose indentation has collapsed is drawn over
the wrong characters. This is the same rule `../spellme/spellme.css` already
carries in its own voice.

**Card content is rendered as plain text, framework-escaped — never
`dangerouslySetInnerHTML`.** ⚠ The `context` prose frequently carries markdown
bold around PBSI vocabulary, but that is an analyzer-authoring habit rather than
a contract: nothing validates the markup, many contexts carry none, and a bolded
word need not be a `PBSILevel` member verbatim [read:
[`../../lib/questioning/socratizing/types.ts`](../../lib/questioning/socratizing/types.ts),
the `CodeQuestion.context` doc]. v1 renders the asterisks as the characters they
are. Rendering them as emphasis is § Future direction, and it must never become
"parse the bold to recover the tags".

## The named open build question — how an element is picked

**This document does not decide it.** Two shapes can carry "pick an element",
the choice is consequential, and it is put to the design review rather than
settled here.

The pure resolution is the same under both: **a pick becomes a source offset,
and the offset resolves to every element-scoped question whose span contains
it.** Nothing downstream of the offset knows or cares how the offset was
produced, which is why the type contract can lock before this is answered.

**Option A — plain elements, one span per drawn region.** The program is drawn
as React elements carrying offsets; a press is an ordinary DOM event.

- _For:_ it is what this family already does — `../spellme/` draws its tapes as
  spans with press handlers, `../parsons/` its lines, `../scanme/` one span per
  element. It is fully exercisable in jsdom, so the entire pick path is covered
  by ordinary component tests. Un-colorized comes free: there is no highlighter
  to omit.
- _Against:_ the questions are **node-anchored and nest**, so no flat partition
  of the source can be the pickable population. The drawn spans and the resolved
  questions would be two different things, related only through the offset. And
  a token-derived partition **does not tile the source** — it covers tokens, not
  the whitespace between them — so presses in the gaps resolve nothing, which is
  correct behaviour but needs the gaps drawn as something.

**Option B — a read-only editor, with the pick read from coordinates.** The
source design's worked recipe: an editor view with editing off and no language
extension, a press mapped to a document offset, and the picked span drawn by a
decoration field.

- _For:_ it is the recipe this lens was designed against, in full detail. The
  decoration idiom is already landed and tested in this region
  (`../writeme/lib/`). It shares a substrate with the future `quiz` lens, which
  is where a co-anchored two-register view would have to live.
- _Against, and this is the strongest single fact on either side:_ mapping
  coordinates to an offset **needs layout, and jsdom has none** —
  `../writeme/`'s own tests say so about their own editor. So the pick path is
  untestable in the unit project. And the browser project's include pattern
  reaches `.browser.test.ts` only, not `.tsx` [read: the repo-root
  `vitest.workspace.ts`, the browser project's `include`], so a browser-tier
  component test for this lens **has no home today**. Choosing B means either
  building that home or shipping the pick path uncovered.

⚠ **If the review declines to rule** — and it reasonably might, since the honest
instrument for "which of these reads better" is a human at a running surface —
then the type contract still locks, the shelf and the ladder still build, and
what defers is this section plus the component tests that press the source. Say
so out loud rather than discovering it mid-build.

## Glossary — lens terms

The package glossary owns the shared meanings, and
[`lib/questioning`](../../lib/questioning/README.md) owns _register_ in its
pedagogical sense, _BLOCK cell_, _level_ and _questioner_. These are this lens's
own.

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

The lens's own terms:

- **anchor** — the source span a question is about: a half-open `[start, end)`
  offset range the engine puts on every question. Questions are
  **node-anchored** — a whole ternary, a whole function, a single operator — so
  anchors **nest** routinely.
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
  source order. Consumed as-is; never edited, re-ordered or re-derived.
- **the partition** — the model split into **program-level** and
  **element-scoped**, on the engine's own whole-program flag.
- **program-level** — a question about the whole program. The engine tags these
  at generation time [measured 2026-09-10: 8 sites across the consistency, voice
  profile and generic-comprehension analyzers], which is what makes the split
  exact.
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
- **A pick that resolves nothing** — whitespace, or an element no analyzer
  reached. The panel closes and no span is drawn. **The shelf is unaffected**,
  because it never depended on a pick.
- **Nested anchors.** Expected, not exceptional. One pick, several questions,
  one tab each.
- **A question anchored to a whole function.** It is element-scoped — the
  whole-program flag is not set on it — so it is reachable by picking anywhere
  inside that function. ⚠ **The alternative was considered and REJECTED:** a
  size threshold promoting large-but-not-whole-program spans to the shelf would
  reintroduce exactly the span heuristic the flag exists to avoid.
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
  non-gradable by charter. `quiz`'s option buttons, confirm control, verdict
  region and mastery decorations have no analogue here, and an implementer
  reading across from that lens will find no seam to attach them to.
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
- **Co-anchoring with `quiz`** on a shared offset, so one picked element can
  show both registers. Reachable because the anchors are native offsets in both.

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
  sequencing are not held**, and each absence is a position: the questions
  self-level through the engine's own leveling and this lens applies no learner
  model; the two arguable capabilities are settled as rulings above and pinned
  as tests; and the build order is ZOMBIES order.
- The questions' source:
  [`../../lib/questioning/socratizing/README.md`](../../lib/questioning/socratizing/README.md).
- The family and its shared vocabulary:
  [`../../lib/questioning/README.md`](../../lib/questioning/README.md).
- The closed sibling:
  [`../../lib/questioning/quizzing/README.md`](../../lib/questioning/quizzing/README.md).
- The pedagogy theory: [`../../PEDAGOGY.md`](../../PEDAGOGY.md).
- Kind contract: [`../types.ts`](../types.ts).
- Embodiment contract: [`../../embody/types.ts`](../../embody/types.ts).
