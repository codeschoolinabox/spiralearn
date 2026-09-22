# socratize — Architecture & Decisions

The pick-an-element, read-a-question exercise for the `source` phase.
[README.md](./README.md) carries the vocabulary, the rulings and the DOM
contract; this document carries the shape a correct implementation must take.

## Modules

| File            | Layer        | Purpose                                                                                                                 |
| --------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `types.ts`      | shared       | the domain model — the model and a positioned question, the partition, the revealed depths, what a card draws, the knob |
| `core.ts`       | pure         | the gate, the configuration factory, and every phase but the render                                                     |
| `index.tsx`     | component    | the surface, and the frozen lens object that is the identity                                                            |
| `socratize.css` | presentation | the arrangement — **Phase 2**                                                                                           |
| `ux/`           | twin         | the user twin — journeys and wire-frames                                                                                |

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

**Three entry points, not one sequence.** **The gate** answers applicability
when the orchestrator asks whether to offer the lens at all. **The factory**
resolves a configuration when the composition root asks for one. **The surface**
is everything from asking the engine to rendering, and it is the only one that
receives an embodiment.

**Inbound contract.** The surface receives a frozen embodiment and a resolved,
frozen configuration. The gate receives the facts. The factory receives the
cascade's merged overrides. **Outbound contract.** A rendered surface and
nothing else: no callback upward, no persisted state, no value returned to a
consumer, and nothing written back to the program.

**One coordinate system, and it is the published tiling.** The tiling covers the
whole source with no gaps and no overlaps, and each element carries its own
verbatim text, so the program is drawn from the tiling alone and every offset in
this lens is a source offset. **The lens derives no element, no anchor and no
question** — the tiling is the scanning leaf's, the anchors and the questions
are the engine's, and this module reads all three as published.

⚠ **This is a deliberate divergence from `../scanme/`**, whose rule is that the
program's own text is the only source of characters. That rule exists there
because a _bounded_ tiling does not cover the program it was cut from, and that
lens's whole subject is the case where it does not. This lens's gate excludes
the bounded arm, so the tiling covers the source and a second character source
would be a fact nothing reads.

### Execution phases

1. **Answer applicability** _(the gate; sync, pure, cheap, silent)_ — whether
   the syntax tree stands, the scope environment succeeded, and the tokens stage
   published its element sequence. Four boolean reads: the first two are what
   the engine needs, the last two what the surface needs. The third is redundant
   on purpose, so the fourth never rests on an implication living in another
   module. Two of the four declines are properties of the learner's program; two
   are embody's own machinery reporting a defect at its own site. **Input:** the
   facts. **Output:** whether this lens is offered at all.

2. **Resolve the configuration** _(the factory; sync, pure, a boundary)_ — fill
   the one knob, resolve an unrecognized value to the staged ladder, preserve
   every unfamiliar key. **One rule, not two**: the knob is written
   unconditionally, because the kind contract requires a complete configuration.
   **This factory resolves where the sibling's refuses**, which is why its
   spread order is the inverse — the resolved knob is written after the
   unfamiliar keys, so a bad value arriving in the overrides cannot win the
   spread. **Input:** the cascade's merged overrides. **Output:** the complete
   configuration.

3. **Read the model** _(the surface; sync, pure, once per mount, throws on a
   precondition applicability has already excluded)_ — ask the engine about this
   embodiment and take the questions it had to say, in the engine's own order.
   One call. Nothing filtered, nothing dropped, nothing re-sorted, and the
   engine's own build-time filter is not forwarded. The report a thrown analyzer
   produces alongside a successful result is received and not surfaced.
   **Input:** the embodiment. **Output:** the model.

4. **Read the drawn program** _(sync, pure, throws on the same kind of excluded
   precondition)_ — read the published element tiling: one pressable piece per
   element, each carrying its own offset and its verbatim text. **A read, not a
   derivation.** **Input:** the facts. **Output:** the pieces the program is
   drawn as.

   ⚠ **Phases 3 and 4 are two reads of one frozen input behind one gate, and
   they are kept apart on purpose.** They cross different seams — one calls an
   engine, one reads a published member — and merging them would put the engine
   call and the tiling read behind a single failure mode, so a defect in either
   would be reported as the other.

5. **Partition the model** _(sync, pure)_ — split it into the questions no
   single element can carry and the questions reachable by picking inside their
   anchor, on the mark the engine sets at generation time. **Each entry keeps
   the position its question held in the model**, which is what stops the model
   index and a side-local position diverging. **Input:** the model. **Output:**
   the two sides.

6. **Resolve a pick** _(sync, pure, per press)_ — every element-scoped question
   whose anchor contains the offset, innermost first. Containment is half-open,
   so an offset exactly on a span's end belongs to the enclosing span. The order
   is descending start, ties by ascending end, model index last — total and
   stable, and the reverse of the model's own. **Input:** the element-scoped
   side and one offset. **Output:** the resolved questions, empty where the
   offset lies outside every anchor.

7. **Order a question's rungs** _(sync, pure, per card)_ — the distinct rungs it
   carries, in ladder order. **The one place this lens re-orders something the
   engine gave it**, and it is necessary because a quarter of the catalog does
   not emit them in order. **Input:** one question. **Output:** its present
   rungs, lowest first.

8. **Choose the rungs a card draws** _(sync, pure, per card)_ — the prefix a
   revealed depth names, capped at the rungs present, and whether an escalation
   remains. **The absent-key default is this phase's, not the render's**: a card
   with no entry in the revealed depths is a card at one rung, and the phase
   supplies that rather than receiving it, so the arrival state of every card is
   pinned where a core test reaches it. **Input:** a question's ladder-ordered
   rungs and, where the map has one, a depth. **Output:** what the card draws
   and whether anything is left.

   **Two of the reveal control's three absence conditions are decided here** —
   fully revealed, and a question carrying a single rung. **The third is the
   disclosure mode, and v1 does not implement it**: the immediate mode has no
   render path, so a card under it falls through to the staged ladder and keeps
   its control. That fall-through is the v1 behaviour, it is pinned by a test,
   and building the mode later is what makes the DOM contract's third clause
   true (§ Decisions).

   **This is a phase rather than render-local formatting** because it carries
   the cap, the default and both degenerate cases. Putting them in the render
   would compute four conditions at draw time, where no core test reaches them.

9. **Render** _(sync; the only phase that is not pure)_ — the program drawn once
   and in place, read-only and un-colorized, as one pressable piece per element;
   the panel where a pick resolved, with its strip only where the pick resolved
   more than one and one card for the active tab alone; the shelf wherever the
   program has whole-program questions; and the neutral notice only where the
   model is empty. The active question's anchor is marked as a run of whole
   pieces and is the only signal drawn on the program.

   **The characters never move.** Picking changes which pieces are marked, which
   panel is drawn, and which tab is active. **What it never changes is the
   structure of the source region**: the piece count is constant, no piece's
   text changes, and no piece is added or removed by picking.

   **Input — and this list is read off the diagram's in-edges to the surface
   rather than written beside them; an edge added or removed there is an edit
   here**: the pieces; the two sides of the partition; the resolved questions,
   which are what the strip is drawn from; the active question, which gives the
   card its framing, its category and the model index it is keyed by; the picked
   span; what each card draws; and the configuration, narrowed a second time.
   **Output:** the rendered surface — nothing returns.

### Data flow

```mermaid
flowchart TD
    Facts["the embodiment's facts —<br/>six derivations, each a tagged stage"]
    Gate{"the syntax tree, the scope environment,<br/>and a published element sequence?"}
    Declined["never offered — the gate IS the<br/>refusal channel, so no component exists<br/>and no notice is drawn"]
    Overrides["the cascade's merged overrides"]
    Config["the resolved configuration —<br/>one knob filled, every<br/>unfamiliar key preserved"]
    Mounted["the mounted inputs — a frozen embodiment<br/>and a resolved configuration, both held<br/>still for the life of the mount"]
    Model["the model — every question the engine<br/>had to say, in the engine's own order"]
    Tiling["the drawn program — one pressable piece<br/>per published element, each carrying its<br/>own offset and its verbatim text"]
    Shelf["the whole-program questions,<br/>each with its model index"]
    Scoped["the element-scoped questions,<br/>each with its model index"]
    Press(["the learner presses one piece"])
    Offset["one source offset"]
    Resolved["the questions whose anchors contain it,<br/>innermost first"]
    Active["the active question — the first resolved,<br/>until a tab press names another"]
    Picked["the picked span — the active question's<br/>anchor, as a run of whole pieces"]
    Rungs["one question's present rungs,<br/>in ladder order"]
    Depths[("how deep each card is revealed,<br/>keyed by model index;<br/>nothing outlives the mount")]
    Shown["what this card draws, and whether<br/>an escalation remains"]
    Surface["the program; the panel where a pick<br/>resolved; the shelf where the program has<br/>whole-program questions; the neutral<br/>notice where it has none"]
    Ask(["the learner asks for the next rung"])

    Facts -->|"four boolean reads — pure, cheap, silent"| Gate
    Gate -->|"declines"| Declined
    Gate -->|"serves — the embodiment reaches the surface"| Mounted
    Overrides -->|"fill the knob, resolve an unrecognized value to<br/>the staged ladder, preserve every other key; pure"| Config
    Config -->|"the factory's answer, frozen"| Mounted
    Mounted -->|"one engine call; nothing filtered, dropped or<br/>re-ordered; throws where the gate did not hold"| Model
    Mounted -->|"read the published tiling — a read,<br/>not a derivation; throws likewise"| Tiling
    Mounted -->|"the configuration, narrowed a second time<br/>because the prop has forgotten the two values"| Surface
    Model -->|"split on the engine's whole-program mark,<br/>carrying each question's model index through"| Shelf
    Model -->|"the same split, the other side"| Scoped
    Tiling -->|"drawn once, read-only and UN-COLORIZED,<br/>each piece carrying its own offset"| Surface
    Tiling -->|"the pieces a mark is placed over"| Picked
    Surface -->|"an ordinary press on a piece,<br/>never a pair of coordinates"| Press
    Press -->|"the piece's own offset"| Offset
    Scoped -->|"the population containment is tested against"| Resolved
    Offset -->|"half-open containment; innermost first —<br/>descending start, ties by ascending end,<br/>model index last; pure"| Resolved
    Resolved -->|"one tab per resolved question, labelled by its<br/>category and numbered within a repeated run;<br/>no strip at all where only one resolved"| Surface
    Resolved -->|"the first — and a new pick resets the choice;<br/>resolving nothing closes the panel"| Active
    Active -->|"mark every piece the anchor overlaps —<br/>no anchor boundary falls inside a piece"| Picked
    Active -->|"the framing, the category, and the model<br/>index the card is keyed by"| Surface
    Active -->|"the distinct rungs, sorted into ladder order —<br/>the one thing this lens re-orders"| Rungs
    Shelf -->|"the same card and the same ladder,<br/>with no pick involved"| Rungs
    Shelf -->|"always visible and unaffected by any press; and its<br/>half of the emptiness test — the neutral notice,<br/>identical for an empty program and an unremarkable one"| Surface
    Scoped -->|"its half of the emptiness test — the neutral<br/>notice is drawn only where BOTH sides are empty"| Surface
    Rungs -->|"take the prefix the depth names,<br/>capped at the rungs present; pure"| Shown
    Depths -->|"this card's depth, or none at all — the phase<br/>supplies one rung where the map has none"| Shown
    Picked -->|"the only signal drawn on the program"| Surface
    Shown -->|"the rungs drawn, and the escalation<br/>where one remains"| Surface
    Surface -->|"the learner thinks, then asks for more"| Ask
    Ask -->|"deepen this card alone, clamped at its own rungs"| Depths
    Depths -.->|"the mount ends"| Dispose[/"React unmount — the host disposes<br/>this lens when the program changes,<br/>and every revealed depth dies with it"/]
```

The loop from a press through the resolution to the surface, and the loop from
the revealed depths through the rungs and back, **are** the lens. Everything
above the partition runs once per embodiment.

**Three properties here are contract rather than drawing.** There is **no
grading edge** — no verdict, no score, no mastery, no answer key, and an
implementer reading across from `../quiz/` will find no seam to attach one to.
The **shelf never reaches `Picked`**: a whole-program anchor spans the source,
so marking it would turn the program one colour and invert the only-signal
claim. And the only dotted edge is lifecycle.

### Structural constraints

- **One coordinate system, and it is the published tiling.** Every offset is a
  source offset; the program's characters come from the pieces. The lens derives
  no element, no anchor and no question.
- **Two layers, and only one of them imports React.** The pure layer computes
  every phase above except the render; the component layer imports it, holds the
  pick, the active tab and the revealed depths across renders, and is the only
  file that knows React exists. The pure layer never holds state.
- **A new pick resets the active tab to the first resolved question.** The tab
  is a position into the questions the current pick resolved, and a pick
  resolves a program-dependent number of them — so a position held from a wider
  resolution would index past a narrower one, drawing the wrong card and,
  because the mark follows the active tab, marking the wrong run of the program.
  The reset is the invariant; nothing else binds the number.
- **The pick is a bare offset and the active tab a bare position**, and neither
  earns a state type — not for want of an invariant, but because each is one
  number whose whole rule is stated above and enforced where it is written. The
  revealed depths earn one, because the map carries a default and a cap that
  travel with the value rather than with its writer.
- **Mount-stability is the host's guarantee, not this lens's.** The revealed
  depths key on model indices, and a host that updated an embodiment in place
  instead of remounting would leave them pointing into a different model with
  nothing here to catch it. The orchestrator disposes this lens when the snippet
  changes, and that is what makes the map safe.
- **The gate is the whole refusal channel**, and it is written out rather than
  imported from the family envelope. Alignment with the engine is kept by a test
  — and it is **partial alignment by design**: the last two conjuncts are the
  surface's, so there are embodiments the engine would serve and this gate
  declines.
- **Reading the model and reading the tiling re-check and throw; neither carries
  a refusal arm.** Applicability guarantees both preconditions, but that
  narrowing does not cross a function boundary, so each is re-made and a failure
  throws. A branch that _handled_ the failure would be a dead branch no test can
  reach.
- **The partition is a convention, not an invariant.** Nothing enforces the
  engine's whole-program mark; a program analyzer may return a question with any
  node type. The split is sound over today's catalog, which is all any
  measurement can say — and the span heuristic that would replace it is
  REJECTED, because a question about a statement that happens to be the whole
  program spans the whole source too.
- **The partition carries model indices through the split**, and the
  program-level questions do not sit at the front of the model, so the offset
  between a side-local position and a model index is neither zero nor constant.
- **Innermost-first is a total, stable order** — descending start, ties by
  ascending end, model index last. The final tiebreak is not decoration:
  questions sharing an anchor exactly are ordinary here, so without it the tab
  strip's order would depend on a sort's stability.
- **The lens re-orders the rungs and never the model.** Two opposite obligations
  over the same data, and both look like "an array" in the types.
- **The rungs a card draws are tags, and the card re-joins them against the
  question's own prompts.** Where a rung is named more than once — which the
  present rungs report once, and which no question in the catalog does today —
  **every prompt whose rung is drawn is drawn, in the question's own order**.
  The alternative, drawing the first prompt per rung, would silently discard
  authored text on the one shape the contract deliberately admits.
- **Revealed depth keys on the model index and never on the question's `id`.**
  The engine's ids are stable per _analyzer_, not per question, so a
  two-declaration program yields two questions carrying one id; keying on it
  would make revealing one declaration's next rung silently escalate the
  other's.
- **One card renderer, not two.** A card is identical in the panel and on the
  shelf. Two renderers would be two places for the ladder to drift.
- **Display content renders safely, and the drawn pieces are the part that
  matters.** The **drawn pieces**, the framing prose and every prompt render as
  framework-escaped plain text; never `dangerouslySetInnerHTML`. ⚠ **The pieces
  are the only learner-controlled content on this surface**, and `../quiz/`
  names this exact shape as the hazard its own editor avoids: _"drawing one span
  per element means the lens, not the editor, places the learner's characters"_.
  `../scanme/` leads its equivalent clause with the source spans for the same
  reason. ⚠ **The whitespace-preservation constraint below is where the
  temptation lives** — reaching for raw markup to stop a run of spaces
  collapsing would turn learner source into markup. Preserve whitespace in CSS,
  never in HTML. The framing additionally carries markdown emphasis around
  curriculum vocabulary, and v1 renders those characters as themselves — nothing
  validates that markup, and recovering tags by parsing it is explicitly not the
  future direction.
- **Whitespace preservation is structural, not tidiness.** Default HTML
  rendering collapses runs of spaces and line terminators, and a picked span
  whose indentation has collapsed is drawn over the wrong characters.
- **The reveal is ungated because there is no answer at the bottom.** Every rung
  is another answer-free question and `hints` are tool references, never
  solutions — so no forced attempt, no timer, and no gate between rungs. The
  absence is structural rather than lenient, and a gate that cannot grade would
  make this the other lens.
- **The factory resolves rather than refuses**, and writes its resolved knob
  after the unfamiliar keys. The sibling's order is the reverse and its posture
  is the opposite; copying either here is the bug.
- **Everything the pure layer returns is deep-frozen** — what a card draws, the
  partition, the resolved questions, the present rungs, the configuration. The
  model arrives frozen from the engine and is passed on. `core.ts` stays
  unfrozen at module scope; `index.tsx` freezes the composed lens object, which
  is the consumer-facing boundary. `readonly` is compile-time only and is not
  what this constraint is about.
- **There is no asynchronous seam.** Every phase is synchronous.
- **Selectors bind to attributes, never to label text.**

### Out of scope

**This module's own boundaries.**

- **Generating, filtering or re-ordering questions**, and deriving the anchors,
  the tiling, or any model of the program's structure. Every character drawn is
  a verbatim slice the tiling published, and everything else drawn is something
  an upstream module said about it.
- **Surfacing the engine's analyzer-error report.** It is received and
  deliberately dropped: an analyzer defect is the engine's machinery reporting
  at its own site, not a fact about the learner's program.
- **Grading, scoring, mastery, attempts and verdicts.** The open register is
  non-gradable by charter.
- **Cross-mount state of any kind** — no storage, no module cache, no
  cross-mount reference. Every revealed depth dies with the mount.
- **Syntax colouring.** Off, and a decision rather than an omission: this
  surface draws one signal, and a colour can only mean _you picked this_ if it
  is the only colour. ⚠ A centralized colorize-all-lenses pass must skip this
  lens.
- **The stylesheet**, which is Phase 2 — and the arrangement questions the twin
  defers to a running surface: whether an eight-chip strip of identical labels
  is usable, whether anything marks the program as pressable before a press, and
  what a screen reader is told when a panel opens.

**Other modules' boundaries, which this lens must not cross.**

- **A per-question title belongs in the engine.** `CodeQuestion` carries no
  phrase a learner can read, which is why the tab strip degrades to numbering.
  The fix would serve any consumer that has to name a question in one line, and
  it is not this lens's to make.
- **Co-anchoring with `../quiz/` and any coverage report over the BLOCK grid.**
  Both are real, both are carried at the family parent, and neither is this
  lens's.
- **Forwarding the engine's build-time filter** so an educator can prune
  categories or question kinds. A different knob from the one this lens owns,
  and naming them alike would be another homonym in a module that already
  resolves three.

**What callers are responsible for.**

- **Putting this lens in front of a learner.** It belongs on the built-in
  roster, and registering it is a Phase-2 obligation held by the composition
  root. ⚠ A lens that is injected **and** registered puts one name on the roster
  twice, and joining throws by name on the collision.
- **Holding the excursion still.** The mount-stability the revealed depths rely
  on is the host's, as above.
- **The empty-phase caption.** When the gate declines, what a learner meets is
  the orchestrator's station copy.

**Deferred, and named rather than left undesigned.**

- **The keyboard walk's population.** A single-stop roving walk is the pattern,
  and it transfers from the sibling; what does not transfer is which sequence it
  steps through — the input elements this lens draws, the classified tokens the
  sibling walks, or the questions in source order. A three-way Phase-1 choice,
  and all three oblige the partition to carry model indices, which it does.
- **The tab pattern's floor.** The DOM contract specifies the roles and the
  selected state and stops there: no panel role, no id linkage, no roving
  tabindex, and no announcement when a panel opens or when the picked span
  moves. Deferred, not forgotten — an announcement lands here contracted **with
  its text**, per the rule the sibling states for its own live region.

## Decisions

- **A data-state diagram, not a component/prop-flow one.** The qualifying test
  is whether the module owns a shape a downstream consumer reads. This one owns
  the partition, the resolution order, the present rungs and the revealed
  depths, and its own render depends on all four.
- **The published tiling is the coordinate system, and `facts.source.value` is
  not read.** The tiling covers the whole source on the stage arm this gate
  admits, and each element carries its verbatim text, so a second character
  source would be a fact nothing reads — and a fact passed through phases that
  do not use it is the thing a sketch is supposed to catch. The divergence from
  `../scanme/` is argued in § Architectural sketch; that lens's rule exists for
  the bounded stage arm this gate excludes. ⚠ **Its second ground this lens
  honours rather than departs from** — one source of truth for the characters is
  cheaper to reason about than two that happen to coincide; the two lenses
  differ only in which single source they keep.
- **The gate is written out, not assigned from the family envelope.** Proposed
  and refused on three grounds, the third decisive: lenses consume their engine
  directly, the envelope serves the family's roster consumers, and `serves` was
  given a name distinct from `applicability` precisely so a questioner is not
  structurally assignable into embody's gateable roster. Assigning it in by
  value would re-open by value what that ruling closed by name.
- **The reveal state is a depth, not a rung.** A map of model index to rung has
  no correct default — some questions carry no `open` rung at all — and admits
  values that mean nothing for a given question, an invariant no type can state
  and whose failure is silent. A depth's default is constant and its cap has one
  home.
- **`programLevel` leads the partition**, on the ordering the README's own
  glossary uses. Adopted under challenge, not ruled. ⚠ Two grounds that look
  right were weighed and rejected: there is no true-branch-first convention in
  this region, and the DOM contract draws the panel above the shelf, so the
  shelf does not "come first" in any sense the layout supports.
- **The core reads the tiling; the component does not.** The surface's whole
  pick path stands on it, and a render-local narrow would put the read where no
  core test can reach it. This is the same argument the sibling makes for
  keeping its own least-obvious derivation out of the render.
- **The reveal control's presence is derived, not computed at draw time.** Two
  of its three absence conditions answer to the rungs and a depth, so they
  belong with the prefix that produces them. The third answers to the immediate
  disclosure mode, which has **no render path in v1** — so a card under it falls
  through to the staged ladder and keeps its reveal control. **That fall-through
  is v1's behaviour and is pinned by a test** (human ruling 2026-09-11, on
  AR-2's challenge that three artifacts were giving three answers): the DOM
  contract's third absence clause states what the value means, not what v1 does,
  and building the mode is what makes the two agree. Giving the pure layer a
  parameter for it now would build the mode the contract says is unbuilt.

  ⚠ **One figure for whoever builds it, because the recorded ground overstates
  the cost.** § Configuration declines the mode as "a second full render path",
  and on this shape it is not one: the mode is the revealed depth defaulting to
  the rung count instead of to one. The cap already draws every present rung and
  the escalation flag already comes back false, so the control already
  disappears by an existing condition. The build is a default, not a branch —
  which is worth knowing when the persona question this ruling defers is
  re-opened (raised by AR-2, 2026-09-11).

- **The picked span is marked as whole pieces, not re-segmented.** No anchor
  boundary falls strictly inside an element, so a picked anchor is always a
  contiguous run of whole pieces, and marking the pieces the anchor overlaps is
  both equivalent and cheaper. Stated as **overlap** rather than containment on
  purpose: overlap degrades to marking a whole piece if that property ever
  weakens, where containment-as-law would degrade to marking nothing.
- **Presentation is part of this lens's value.** The program and the questions
  must be simultaneously readable — every question is about a particular piece
  of code, and a layout forcing the learner to choose which to look at has
  broken the exercise before it starts. What the stylesheet may not settle stays
  in [§ Out of scope](#out-of-scope).

## Navigation

- **Orientation, the vocabulary and the rulings:** [README.md](./README.md).
- **The user twin:** [ux/user-journeys.md](./ux/user-journeys.md) and
  [ux/wireframes.md](./ux/wireframes.md).
- **The questions' source:**
  [../../lib/questioning/socratizing/README.md](../../lib/questioning/socratizing/README.md).
- **The closed sibling over the same program:**
  [../quiz/README.md](../quiz/README.md).
- **Kind contract:**
  [../../../../contracts/lenses/types.ts](../../../../contracts/lenses/types.ts).
  **Region:**
  [../../../../contracts/lenses/README.md](../../../../contracts/lenses/README.md).
