# quiz — Architecture & Decisions

The click-an-element, answer-for-it, get-graded exercise for the `source` phase.
[README.md](./README.md) carries the interaction contract, the vocabulary and
the rulings; this document carries the shape a correct implementation must take.

## Modules

| File             | Layer        | Purpose                                                                                              | Phases           |
| ---------------- | ------------ | ---------------------------------------------------------------------------------------------------- | ---------------- |
| `types.ts`       | shared       | the domain model: the configuration key, the mastery contract, the pick's state                      | —                |
| `core.ts`        | pure         | the gate, the configuration factory, and the mastery fold                                            | 1, 8             |
| `lib/`           | pure         | **the derivation**, the two resolutions, the staging, the two grading boundaries, and the projection | 2, 4, 5, 6, 7, 9 |
| `index.tsx`      | component    | the surface, and the frozen lens object that is the identity                                         | 3, 10, 11        |
| `quiz.css`       | presentation | the four decoration channels                                                                         | —                |
| `ux/`            | twin         | the user twin — journeys and wire-frames                                                             | —                |
| `LOSS-LEDGER.md` | record       | what this module's documents carry from the prior architecture, and what did not                     | —                |

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

**Two entry points, and a third that is not one.** **The gate** answers
applicability when the host asks whether to offer this lens at all. **The
surface** is everything from projecting the questions to rendering, and it is
the only one that receives an embodiment. **The configuration factory** stands
beside both and depends on neither.

**Inbound contract.** The surface receives a frozen embodiment and a resolved,
frozen configuration; it reads no key from the second today, and § Decisions
says why the field is declared anyway. The gate receives the facts and nothing
else. **Outbound contract.** A rendered surface: no callback upward, no
persisted state, nothing returned to a consumer.

**One derivation, read twice, and it is the invariant the rest rests on.** The
program's syntax elements and its questions are derived **once per program** and
then read at every interaction. Every resolution below reads that derivation and
none of them re-derives it — which is what makes a click cheap and what makes
the surface's answers consistent with each other.

### Execution phases

1. **Answer applicability** _(the gate; sync, pure, and deliberately over
   budget)_ — whether the facts assemble into the form a language level
   consults, whether that level admits the snippet type the program is read
   under, and whether it reports any finding. All three, and the second is the
   one an implementation loses. **Input:** the facts. **Output:** whether this
   lens is offered at all.

   ⚠ **This walks the whole program, and that is the granted exception rather
   than an oversight** — see § Decisions. Nothing is kept from the walk.

2. **Derive the question set** _(the surface; sync, pure, once per program,
   throws on a precondition applicability has already excluded)_ — project the
   program's text, tokens and syntax tree from the facts, classify every token,
   generate the questions over the same facts and that classification, and admit
   the ones whose gesture this surface can answer. **Input:** the embodiment's
   facts. **Output:** the classified elements and the admitted questions.

   ⚠ **It re-checks its precondition and throws; it carries no nothing-to-serve
   arm.** Applicability guarantees the facts are there, but that narrowing does
   not cross a function boundary, so the check is re-made and a failure throws.
   A branch that _handled_ absence would be a dead branch no test can reach, and
   would be a second copy of the gate.

   ⚠ **Admission tests a question rather than narrowing the set it keeps.** What
   comes back stays the whole heterogeneous kind, because the panel dispatches
   across it; narrowing here would only force a re-widening there.

3. **Draw the program** _(per mount; the effect)_ — the source rendered once,
   read-only and carrying no syntax colour, **every element reachable and
   activatable without a pointer**, and both a click and a keyboard activation
   resolving to a source offset. The drawing is established once and is never
   rebuilt while the program is unchanged. **Input:** the program's text and the
   classified elements. **Output:** a surface that reports offsets, **however
   the learner reached one**.

4. **Resolve a pick** _(sync, pure)_ — an offset to the element whose span
   contains it, then that element's span to every question anchored there. **Two
   resolutions, not one**, and the pair is the point: the first drives what is
   marked, the second drives what the panel holds, and they are separate because
   one span routinely carries several questions. **Input:** an offset, the
   classified elements, the admitted questions. **Output:** the picked span, and
   **the bundle** — the questions at it.

5. **Choose what is selected** _(sync, pure)_ — the first panel question in the
   bundle, found by scanning all of it, and nothing selected where the set holds
   no panel question. **Input:** the bundle. **Output:** which one is selected,
   or that none is.

   ⚠ **This is the whole of the never-arms-itself property.** It is a rule of
   this lens rather than a consequence of the order questions arrive in.

6. **Stage, and confirm** _(sync, pure, per click while armed)_ — a click's span
   into the staged selection: replaced for the single-target gesture, toggled on
   exact span equality for the exhaustive one. A click on nothing is a no-op.
   **Input:** the staged selection and a span. **Output:** the next staged
   selection.

7. **Grade** _(sync, pure, per answer)_ — the learner's input against the active
   question's own ground truth. **The answer is built inside the branch that
   narrowed the question's gesture**, never before it. **Input:** the active
   question and what the learner did. **Output:** a verdict.

8. **Fold** _(sync, pure, per verdict)_ — the verdict into what has been earned,
   keyed on the question's concept group, crediting every group the same gesture
   earns. **Input:** what was earned, the question, the verdict. **Output:**
   what is earned now.

9. **Project the channels** _(sync, pure, per fold)_ — what is earned onto two
   colour-free channels, one entry per element rather than per question, an
   element mastered in several groups keeping the highest level. **Input:** the
   admitted questions and what is earned. **Output:** where each channel is
   drawn.

10. **Render** _(sync; one of the three phases that are not pure)_ — the program
    with its four decoration channels; beside it, where something is picked and
    carries questions, the tab list wherever there is still something to select,
    the active question's prompt and controls, and its verdict. **Input:** the
    pick, the questions at it, what is selected, the staged selection, the
    verdicts, and the channels. **Output:** the rendered surface — nothing
    returns.

11. **Unmount** _(host-driven)_ — the drawing is torn down by its own cleanup
    and every piece of learner state is released. **Nothing leaks past
    unmount**, and nothing survives it.

### The phase machine

⚠ **_Click_ below is the shorthand
[README.md § UI structure](./README.md#ui-structure) declares** — any activation
of an element, by pointer or by keyboard. Where the two differ, it is said.

**This diagram is the authority on transitions**; § Data flow below shows the
shapes, not the transition set. Arming is reached by an explicit selection,
never by a click in the program, and every armed state has a visible way out.

```mermaid
stateDiagram-v2
    [*] --> Anchor
    Anchor: ANCHOR — a panel question is selected, nothing is selected, or a code-gesture question here is already graded
    Answer: ANSWER — a code-gesture question is selected and not yet graded; the program is armed
    Anchor --> Anchor: click an element → re-pick
    Anchor --> Anchor: click on nothing → the pick clears
    Anchor --> Anchor: choose an option → grade
    Anchor --> Answer: select a code-gesture question — explicit, no click in the program
    Answer --> Answer: click an element → stage it
    Answer --> Answer: click on nothing → no-op
    Answer --> Anchor: confirm → grade, and the verdict disarms
    Answer --> Anchor: select a panel question → disarm, the staging clears
    Answer --> Anchor: cancel — visible for the whole armed state
```

### Data flow

Nodes are the shapes this lens holds, in the vocabulary
[README.md § Glossary — lens terms](./README.md#glossary--lens-terms) fixes;
edges are the operations between them, with their character. Two things the
drawing is arranged to make visible: **the refusal is a sink** — three ways in
and nothing out — sitting upstream of every shape the surface holds, so no edge
runs _from the refusal_ into the surface — and **what is earned is the only
shape that survives a re-pick**, which is why it is the only cylinder.

```mermaid
flowchart TD
    Facts["the program's facts"]
    Assembled{"do the facts assemble?"}
    Admitted{"does the level admit<br/>this snippet type?"}
    Findings{"does the level report<br/>any finding?"}
    Never(["never offered —<br/>the whole refusal channel"])

    Props["the mounted inputs —<br/>a frozen embodiment,<br/>a resolved configuration<br/>(no key of which this lens reads today)"]
    Elements["the classified elements"]
    Questions["the admitted questions"]
    Pick["the pick — one half-open span"]
    Bundle["the bundle — every question<br/>anchored at that span"]
    Active["the active question —<br/>its gesture IS the phase"]
    Staged["the staged selection"]
    Verdicts["the verdicts, one per<br/>answered question, this pick"]
    Earned[("what is earned — per concept<br/>group, across every pick,<br/>dying with the mount")]
    Channels["the two colour-free channels"]
    Surface["the rendered surface"]
    Intent(["the learner picks, selects,<br/>stages, confirms"])

    Facts -->|"project what a level consults — pure"| Assembled
    Assembled -->|"no"| Never
    Assembled -->|"yes"| Admitted
    Admitted -->|"no"| Never
    Admitted -->|"yes · consult the level,<br/>whole-program, pure"| Findings
    Findings -->|"a finding"| Never
    Findings -->|"none · served"| Props

    Props -->|"classify every token from the facts —<br/>pure, once per program"| Elements
    Elements -->|"generate over the same facts, admit<br/>by gesture — pure, once per program"| Questions
    Props -->|"draw once, read-only, un-colourised — effect"| Surface
    Elements -->|"one focus target per element, in source order,<br/>behind a single stop — effect"| Surface

    Surface -->|"a click resolves to an offset, then to<br/>the element containing it — pure"| Pick
    Elements -->|"the spans a click resolves against"| Pick
    Pick -->|"resolve every question at that span — pure"| Bundle
    Questions -->|"the set resolved against"| Bundle
    Bundle -->|"select the first panel question,<br/>else nothing — pure"| Active
    Active -->|"a code gesture arms the program;<br/>a click stages a span — pure"| Staged
    Active -->|"a panel gesture: the chosen option"| Verdicts
    Staged -->|"confirm the staged spans"| Verdicts
    Verdicts -->|"fold per group, crediting what<br/>the gesture earns — pure"| Earned
    Earned -->|"project questions × what is earned — pure"| Channels
    Channels -->|"paint every same-group element"| Surface
    Verdicts -->|"surface the explanation;<br/>the key is never echoed"| Surface
    Active -->|"render the prompt and the controls its gesture calls for"| Surface
    Bundle -->|"the tab list, wherever selecting is still something to do"| Surface
    Pick -->|"mark the span; suppressed while armed"| Surface
    Staged -->|"outline the staged spans"| Surface
    Surface -->|"the learner reads, and acts"| Intent
    Intent -->|"re-pick: the verdicts, the staging and<br/>the selection clear; what is earned does not"| Pick
    Intent -->|"select another: the staging clears"| Active
```

### Structural constraints

- **Two layers, and only the component imports React.** The pure layer computes
  every phase above except **the drawing, the render and the teardown** — the
  three that are not pure — and it knows nothing of the editor either — the
  component is the only file that imports it. That is what lets every resolution
  serve a differently-drawn surface unchanged.
- **The derivation is read through a stable reference inside the drawing's
  setup, never as something the setup depends on.** A re-derivation or a new
  callback identity must not rebuild the drawing, because rebuilding it loses
  the learner's scroll and selection. ⚠ **This is the classic scar of this kind
  of lens**, and getting it wrong is invisible until someone scrolls. The same
  discipline covers what the click handler needs to know: whether the program is
  armed and which question is active are read the same way, so the handler is
  bound once and never re-bound; and both the staged selection and what is
  earned are updated from their own previous value rather than from one captured
  when the handler was written.
- **Per-gesture dispatch is a chain of narrowing guards — never a lookup table,
  never a switch.** A table cannot narrow: every handler would receive the whole
  kind and would have to re-narrow inside itself, which is where a mismatched
  answer gets built. The chain ends in a compile-time exhaustiveness assertion
  on the discriminant, so a new gesture fails the build here rather than falling
  through. ⚠ **_Gesture_ is this lens's word for the discriminant the consumed
  question and answer shapes call `mode`** — one concept under two names across
  a module boundary, said here rather than left for a worker to find.
- **Every answer is constructed inside its own narrowed branch.** This is the
  same rule stated where it bites: an answer built once, before the dispatch,
  type-checks against the wrong member and can carry a gesture the question does
  not have — the one path to a malformed verdict in normal play, and to wrongly
  marking a learner. It is a rule about construction, not about which branch
  rendered.
- **The tab list belongs to the pick, not to the active question.** It is
  present wherever selecting is still something the learner has to do — more
  than one question, or exactly one whose tab is not selected on arrival. A
  panel drawn around the active question strands the case where nothing is
  selected.
- **The picked element's mark is suppressed while the program is armed**, so the
  element the question is about and the elements the learner staged never read
  as the same thing. The staged selection is drawn on a **fourth** axis — an
  outline, never a text decoration, which the other two channels have spent.
- **The question generator throws on input it cannot serve, so it is only ever
  reached behind the gate.** The gate's conditions are a superset of its
  precondition, which is what makes one gate sufficient and a second guard
  redundant.
- **Nothing branches on the program's text.** The lens renders it and
  discriminates only on the facts.
- **Everything the pure layer returns is deep-frozen**, per the region's
  convention, and the whole lens-object surface is **synchronous**. `core.ts`
  stays unfrozen at module scope; the component freezes the composed lens
  object, which is the consumer-facing boundary.
- **Nothing leaks past unmount.** The drawing is destroyed by its own cleanup
  and the learner state is released. There is no store, no cache and no
  reference that outlives the mount.
- **Both resolutions are independent of how the offset arrived.** Nothing below
  the drawing knows whether a pointer or a keyboard produced it, which is what
  makes reaching an element without a pointer a property of one phase rather
  than a second path through the lens — and it is the same independence a
  surface drawn without an editor would rely on.
- **Mount-stability is the host's guarantee, not this lens's.** The drawing is
  established once and the pick, the staging and what is earned are all keyed to
  the program that was drawn — so a host that replaced the program **in place**
  instead of remounting would leave a drawing over text that is gone, a pick
  pointing at a span that no longer exists, and what is earned keyed to a
  program the learner is no longer reading. Nothing here would catch it. The
  region contract does guarantee a fresh mount per program; this constraint
  names what rests on that guarantee.
- **Selectors bind to attributes, never to label text.**

### Out of scope

**This module's own boundaries.**

- **Deriving the elements, the questions, the answer keys or the verdicts** —
  and **fetching** any of them. This lens reads results.
- **Changing the program.** The drawing is read-only and this lens never writes
  to the program the host holds — worth stating in a boundary section rather
  than only as an adjective, because the component it mounts is writable by
  default.
- **Persistence, scoring and progress reporting.** What is earned dies with the
  mount, deliberately.
- **Binding the channels to hues.** The roles are named here; the hues resolve
  through the stylesheet, and the package-wide palette question is not this
  lens's to settle.
- **JavaScript beyond this one language.** A multi-language surface is a package
  concern and never a lens's.

**Other modules' boundaries, which this lens must not cross.**

- **Narrowing the shared question generators to this lens's language level.**
  They are level-blind on purpose; the admission decision is the gate's.
- **Judging an answer a machine cannot.** That is the open register's, and the
  boundary is **who judges** rather than how hard the question is.
- **Sharing the level's answer with the host's own consultation of it.** The
  seam is real and it is a region-contract event — see
  [README.md § Future direction](./README.md#future-direction).

**What callers are responsible for.**

- **The empty-station caption.** When this lens declines, what a learner meets
  is the host's copy — including when a learner's own snippet-type toggle causes
  the decline, which [ux/user-journeys.md](./ux/user-journeys.md) Journey 7
  records as an unanswered question rather than a solved one.
- **Putting this lens in front of a learner.** It belongs on the built-in
  roster, and registering it is a Phase-2 obligation held by the composition
  root. ⚠ A lens that is injected **and** registered puts one name on the roster
  twice, and joining throws by name on the collision.

## Decisions

- **The gate exceeds the kind's budget, by exception** (human ruling
  2026-09-10). Admission to a language level is a whole-program property, so no
  cheaper predicate answers the same question; what bounds the cost is that this
  lens declares a phase and is therefore asked exactly once per settled program.
  The exception is to the budget alone — nothing is kept from the walk, and the
  ban on building a model inside a gate is untouched. Recorded in the region
  contract as well, because an exception visible only to the excepted party is
  invisible to the next author.
- **The gate is the whole refusal channel, so the surface has no refusal arm.**
  The prior architecture rendered a notice for a program it could not serve;
  that notice was a second copy of the gate, and this contract has exactly one
  gate. The consequence that carries: the question-set derivation **throws**
  rather than returning a nothing-to-serve value.
- **The program is drawn un-colorized** (human ruling 2026-09-10, R-4a). The
  lens's own four channels carry the only visual signal, and syntax colour would
  compete with all four on a surface whose entire content is what they say. ⚠
  The property is carried by documents and a running surface and **deliberately
  not by a test** — a test environment never runs the highlight pass, so
  asserting the absence of highlight classes would pass whether or not the
  property held.
- **The classified elements are projected from the facts.** The prior
  architecture parsed the program a second time to avoid a narrowing cast; the
  cast is no longer needed, and one reading of a program is cheaper to reason
  about than two that happen to agree.
- **The two index-keyed records are `Partial`.** This repo does not set
  `noUncheckedIndexedAccess`, so a bare record would type every miss as a hit —
  the sibling engine's port corrected the same shape for the same reason
  (2026-08-25). ⚠ Here it is load-bearing rather than tidy: whether the program
  is armed is derived from the active question having **no** verdict yet. ⚠
  Unlike that sibling, prototype keys are unreachable — every group key and
  every question identity carries a prefix, so no program-supplied name can
  become a bare `__proto__`.
- **A configuration key is declared without being consumed.** It is the
  serializable projection of a field the question generator's filter already
  carries, matching it in neither shape nor default, nor in whether it matches
  an element's primary category or any of them; writing all three mismatches
  down is what stops the two ends being reconciled wrongly later. See
  [README.md § Configuration](./README.md#configuration).
- **Admission is by gesture, never by question form.** A form allowlist would
  have to enumerate a registry that grows and would silently drop a newly
  registered form.
- **The accrual channel is bucketed rather than continuous.** The accrual step
  admits exactly four non-zero values, so four densities are lossless; a
  continuous width would carry no more information and would move styling into
  values a test would have to parse.
- **The Block Model cells a question carries are displayed and never mapped.**
  The recommender's axis of the same name is a different, non-isomorphic
  partition and does not exist in this tree; the forward guard lives in
  [`../../lib/questioning/README.md`](../../lib/questioning/README.md) §
  Glossary.
- **Every element is reachable without a pointer, and it is contracted rather
  than deferred** (human ruling 2026-09-10). Picking is the only way into this
  lens, so a pointer-only pick is not a degraded experience but a closed door —
  and the user twin escalated it to the design gate precisely because a DOM
  contract is cheap to write and expensive to change. What is contracted is
  structure: focusability in source order **behind a single stop**, movement
  between elements once inside, and an activation resolving to the span a click
  would. What is **not** contracted is what focus looks like, which the twin
  leaves to a running surface.
- **Two shapes the phases name are declared at their producer rather than in
  `types.ts`.** The derivation's output — the classified elements together with
  the admitted questions — and the bundle are both **internal to the pure
  layer**: no consumer outside this module reads either, and neither carries an
  invariant a type could enforce beyond its own members' types. `types.ts` holds
  what crosses a boundary or encodes a rule — the configuration key, the mastery
  contract, and the three pieces of a pick the component holds across renders. ⚠
  Recorded rather than assumed, because the sibling lens made the **opposite**
  call for its own central shape and said so; a reviewer should be able to see
  which way this one went and why.
- **The behaviour is transported rather than re-specified.** The prior
  architecture's tests are this port's oracle, so what they pin is honoured
  rather than re-derived — and every assertion that could not survive the
  contract changes above is enumerated by name in
  [LOSS-LEDGER.md](./LOSS-LEDGER.md) before it is touched.

## Navigation

- **Orientation, the interaction contract and the vocabulary:**
  [README.md](./README.md).
- **The domain model:** [types.ts](./types.ts).
- **The transport record:** [LOSS-LEDGER.md](./LOSS-LEDGER.md).
- **The user twin:** [ux/user-journeys.md](./ux/user-journeys.md) and
  [ux/wireframes.md](./ux/wireframes.md).
- **The questions and the grading:**
  [`../../lib/questioning/quizzing/README.md`](../../lib/questioning/quizzing/README.md).
- **The classification the anchors come from:**
  [`../../lib/classifying/README.md`](../../lib/classifying/README.md).
- **Kind contract:**
  [`../../../../contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts).
  **Region:**
  [`../../../../contracts/lenses/README.md`](../../../../contracts/lenses/README.md).
