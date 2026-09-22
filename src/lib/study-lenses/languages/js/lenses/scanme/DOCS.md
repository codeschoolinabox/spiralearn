<!-- cspell:ignore scanme spellme wireframes -->

# scanme — Architecture & Decisions

The watch-the-scanner exercise for the `tokens` phase. [README.md](./README.md)
carries the walk, the vocabulary and the rulings; this document carries the
shape a correct implementation must take.

## Modules

| File         | Layer        | Purpose                                                                     |
| ------------ | ------------ | --------------------------------------------------------------------------- |
| `types.ts`   | shared       | the domain model; no configuration contract, because there is none          |
| `core.ts`    | pure         | the gate, the scan, the split of a stopped scan, the step, and the standing |
| `index.tsx`  | component    | the surface, and the frozen lens object that is the identity                |
| `scanme.css` | presentation | the arrangement, which this module owns rather than inherits — **Phase 2**  |
| `ux/`        | twin         | the user twin — journeys and wire-frames                                    |

## Architectural sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

**Two entry points, not one sequence.** **The gate** answers applicability when
the orchestrator asks whether to offer the lens at all. **The surface** is
everything from reading the scan to rendering, and it is the only one that
receives an embodiment. There is no configuration factory, so there is no third.

**Inbound contract.** The surface receives a frozen embodiment and a resolved,
frozen configuration; this lens declares no keys and **reads nothing from the
second**. The gate receives the facts. **Outbound contract.** A rendered surface
and nothing else: no callback upward, no persisted state, no value returned to a
consumer.

**One coordinate system, and it is the invariant everything below rests on**
(adopted 2026-09-09 under AR-2's challenge; not separately ruled). The program's
text is the **only** source of characters. The walk supplies each element's
boundaries, its kind and its mark, and never its characters. That makes a whole
reading the degenerate case of a stopped one — the boundary at the end of the
text, no reported offset, no unaccounted read — rather than a second drawing
rule for the same surface.

### Execution phases

1. **Answer applicability** _(the gate; sync, pure, cheap)_ — whether the tokens
   stage carries the published input-element sequence, **on either arm**. The
   arm is deliberately not tested: a stopped scan that published its account is
   this lens's subject, not a reason to decline. What declines is the absence of
   the sequence itself, which is embody's own machinery reporting a defect at
   its own site and never a property of the program. No syntax tree is
   consulted. **Input:** the facts. **Output:** whether this lens is offered at
   all.

2. **Read the scan** _(the surface; sync, pure, mount-stable, throws on a
   precondition applicability has already excluded)_ — behind the applicability
   check, read the published sequence and the program's own text, give each
   element the fate its kind implies and, where it has one, its mark, and record
   whether the reading is whole or an account's prefix. On a prefix, carry the
   machine's reported **offset** where it gives one, and the machine's own
   words. **This phase derives no input element and calls nothing.** The fate is
   a function of the element kind alone; **the mark is not** — a line terminator
   carries it by its kind, a comment only if its own text does. **Input:** the
   embodiment's facts. **Output:** the scan — every element carrying what became
   of it, plus what a stopped one needs to be drawn.

   ⚠ **The account's boundary is not among the outputs, because no fact
   publishes one.** It is derived in phase 3 from the walk itself.

3. **Split the tail** _(sync, pure)_ — divide the text the walk does not cover
   into what the scanner read but the account cannot represent, and what was
   reached by nothing. **The boundary is derived here**: the bounded sequence
   tiles the source cut at it, so the boundary is the end of the walk's last
   element, and the start of the text on an empty walk.

   **One rule covers every case: the unaccounted read runs from the boundary to
   the reported offset where one lies past it, and the remainder runs from
   whichever of the two is later.** So a whole reading yields neither region; a
   stopped scan whose offset lies past the boundary yields an unaccounted read
   of trivia the scanner completed; and a stopped scan with no reported offset,
   or one whose offset falls **at or before** the boundary, yields no
   unaccounted read and a remainder running from the boundary — which is then
   the failing turn **plus** whatever trivia the account could not represent.
   Stating it as one rule rather than a case list is what keeps the regions
   tiling on the two branches a fixed formula gets wrong. **Input:** the scan.
   **Output:** the two regions, each a slice of the program's text.

   **This is a phase rather than render-local formatting** because it names two
   domain regions and carries the degenerate cases above. Putting it in the
   render would place the module's least obvious derivation where no core test
   can reach it.

4. **Step** _(sync, pure, per press)_ — move the position one element forward or
   back, clamped at both ends so a press with nowhere to go changes nothing. The
   position **counts elements read**, over one more value than there are
   elements, and its zero is before the scanner has read anything. The only
   writer of the position, and simpler than the sibling's positioning rule
   rather than a variant of it: nothing is skipped, so there is no rule.
   **Input:** how many elements there are, a position, a direction. **Output:**
   the next position.

5. **Stand** _(sync, pure, per render)_ — decide, for each element, whether the
   scanner has read it. Derived by comparing the element's place in the walk
   against the position; never stored. Which element is _current_ is a separate,
   singleton fact, derived the same way and carried by the accessible attribute
   rather than by this one. **Input:** the walk and a position. **Output:** one
   standing per element, and at most one current element.

6. **Render** _(sync; the only phase that is not pure)_ — the program drawn once
   and in place, one span per element re-coloured by what became of it; on a
   stopped scan the two further regions, each drawn only where it has
   characters; at the last position of a stopped scan, the stop; the two step
   controls, each absent at the end it cannot move from; and the legend, which
   is a plain region rather than a disclosure, because here the destinations
   **are** the content and a learner who cannot tell them apart is looking at a
   coloured-in program.

   **The characters never move.** Stepping changes the standing attributes, the
   position attribute, which element is current, which step controls are
   present, and — at the last position of a stopped scan — whether the stop is
   drawn. **What it never changes is the structure of the source region**: the
   span count is constant, no span's text changes, and no span is added or
   removed by walking. That invariant is the lens's whole claim, and a test
   comparing only span text and span count does not witness it — it passes on a
   surface where every space has collapsed.

   **The explanation is the component's copy, not a derived value** (human
   ruling 2026-09-08). Phase 2 carries the machine's own words; the
   learner-worded sentence is written here, from those facts. This lens
   **explains** rather than relays — but the explanation is **light**, a
   sentence rather than a panel, and the parse's visual clarity comes first. A
   stop region that competes with the drawing above it has inverted this lens's
   priority.

   **Input:** the scan, the two regions, the standings, and the position.
   **Output:** the rendered surface — nothing returns.

### Data flow

```mermaid
flowchart TD
    Props["frozen embodiment · resolved configuration<br/>(this lens reads no configuration)"]
    Reading{"the tokens stage:<br/>a whole reading, or an account's prefix?"}
    Seq["the published input-element sequence<br/>(derived upstream; tiles what it reaches)"]
    Text["the program's own text —<br/>the only source of characters"]
    Cause["the machine's reported offset,<br/>and the machine's own words"]
    Walk["the walk<br/>(each element carrying its boundaries, its<br/>fate, and its mark where it has one)"]
    Tail["what was read but unaccounted,<br/>and what was reached by nothing"]
    Pos[("where the scanner stands:<br/>one position among one more<br/>than there are elements;<br/>nothing else remembered")]
    Stand["each element's standing<br/>(read · not read), and at most<br/>one current element"]
    Surface["the program drawn once in place —<br/>one span per element, re-coloured;<br/>the two further regions where they have<br/>characters; the step controls; the legend"]
    Stop["the stop — where the scan ended,<br/>and a light account of why"]
    Intent(["the learner steps forward, or back"])

    Props -->|"read the published member behind the<br/>applicability check — a read, not a<br/>derivation, pure"| Reading
    Props -->|"read the program's text, always present, pure"| Text
    Reading -->|"a whole reading — the sequence covers the program"| Seq
    Reading -->|"an account's prefix — the sequence covers<br/>only what the completed turns reach"| Seq
    Reading -->|"an account's prefix only"| Cause
    Seq -->|"derive each fate from its element kind, and mark<br/>wherever the grammar reads a line break — a terminator<br/>by kind, a comment by its own text, pure"| Walk
    Walk -->|"derive the boundary — the end of the last element —<br/>and cut the text past it at the reported offset, pure"| Tail
    Text -->|"the characters both regions are cut from"| Tail
    Cause -->|"where the machine says the trouble is, when it says"| Tail
    Walk -->|"read at render — each element's boundaries, its kind<br/>and its mark; the characters come from the text"| Surface
    Text -->|"every region is a slice of it, on both readings"| Surface
    Tail -->|"drawn only where a region has characters, pure"| Surface
    Walk -->|"how far the position may go"| Pos
    Cause -->|"at the last position only, and only on a stopped scan"| Stop
    Pos -->|"compare each element's place in the walk<br/>against the position, pure"| Stand
    Pos -->|"gates the stop: reached by walking into it"| Stop
    Stand -->|"re-colour in place — the spans do not move"| Surface
    Stop -->|"a sentence under the program, never a panel"| Surface
    Surface -->|"the learner predicts silently, then presses a control"| Intent
    Intent -->|"one step in the named direction,<br/>clamped at both ends, pure"| Pos
```

The loop from the position through the standings to the surface and back through
the learner's press **is** the lens. Everything above it runs once per
embodiment.

### Structural constraints

- **One coordinate system.** The program's text is the only source of
  characters; every region on both readings is a slice of it. The walk supplies
  boundaries, kinds and marks, never characters.
- **Two layers, and only one of them imports React.** The pure layer computes
  every phase above except the render; the component layer imports it, holds the
  position across renders, and is the only file that knows React exists. The
  pure layer never holds state — it takes a position and returns its successor.
- **The position is a bare count in the component, not a record.** One number
  with no invariant binding it to anything else does not earn a state type; the
  sibling's four-field session does, and copying its shape here would be
  future-proofing.
- **Mount-stability is the host's guarantee, not this lens's.** The program, its
  type and the level are frozen for the excursion, and the orchestrator disposes
  this lens when the snippet type changes. That is what makes a bare position
  safe: a host that updated the embodiment in place instead of remounting would
  leave a position pointing past a shorter walk, and nothing here would catch
  it.
- **The gate does not test the arm.** Testing whether the stage succeeded would
  decline a stopped scan, which is this lens's subject. What it tests is the
  presence of the sequence.
- **Reading the scan re-checks and throws; it never carries an absent-member
  arm.** Applicability guarantees the member is present, but that narrowing does
  not cross a function boundary, so the check is re-made as a precondition and a
  failure throws. A branch that _handled_ absence would be a dead branch no test
  can reach. The class is the one the scanning leaf uses for an absent input.
- **The account's boundary is derived from the walk and never read from the
  cause.** No fact publishes it. An account whose reported offset falls _before_
  the derived boundary is upstream-inconsistent; the split treats that as no
  middle region rather than producing a negative-width one, and does not report
  it — this lens does not audit the account it was given (adopted 2026-09-09
  under AR-2's challenge, and endorsed by AR-5; not separately ruled).
- **Every fate row is pinned by value.** Totality over the fourteen kinds
  catches a missing row; the three intersections catch a wrong one. This is
  stronger than the sibling's, deliberately, and § Decisions says why.
- **Standing is binary and `aria-current` carries the singleton.** No `data-*`
  hook duplicates the accessible attribute.
- **The unaccounted read of a stopped scan carries no fate, no standing and no
  mark**, and is **absent rather than empty** where it has no characters. Each
  absence is a statement: nothing published says what became of those
  characters; presence is the state; and naming which of them carry a mark would
  mean deriving elements over source the account does not cover.
- **The legend is a plain region, not a disclosure.** The sibling collapses its
  equivalent because a learner can play without knowing the destinations; here
  the destinations are the whole content.
- **Nothing is judged, and silent prediction is what the lens is for** (human
  ruling 2026-09-08). No claim, no verdict, no score, no attempts, no way past.
  The learner predicts what the next step will do, in their head; nothing asks
  them, records it or judges it, and the surface answers by drawing. This is why
  the parse must be legible at a glance: a surface you cannot read cannot be
  predicted against.
- **There is no asynchronous seam.** Every phase is synchronous. If a transition
  is ever added to the re-colouring, phase 5 to phase 6 is the boundary it would
  sit on, and it is the only place this module could acquire one.
- **Display content renders safely.** The source spans, the two further regions
  and the stop's text — which carries the machine's own words — render as
  framework-escaped text; never `dangerouslySetInnerHTML`. Both siblings in this
  directory carry the same clause, and this surface has the larger
  untrusted-text surface of the three: it draws per-character treatment over
  learner source and renders a parser message.
- **Everything the pure layer returns is deep-frozen**, per the region's
  convention — the scan, its walk, and the two regions. `core.ts` itself stays
  unfrozen at module scope; `index.tsx` freezes the composed lens object, which
  is the consumer-facing boundary. `readonly` is compile-time only and is not
  what this constraint is about.
- **Selectors bind to attributes, never to label text.**

### Out of scope

**This module's own boundaries.**

- **Deriving the element sequence, the vocabulary, or the tiling** — and
  **fetching** any of them. The vocabulary and the tiling are the scanning
  leaf's; publishing the sequence is the embodiment's. This lens reads the
  result.
- **Asking the learner anything**, and everything that follows from asking.
- **Auditing the account.** An inconsistent one is drawn as best it can be, not
  reported.
- **Per-character trivia.** The leaf names the reversal of run collapsing;
  taking it would draw a partition no other consumer agrees with.
- **Scoring, persistence, cross-mount state, and progress reporting.**
- **Binding the fates to hues**, and the arrangement questions the twin defers
  to a running surface: whether a fate and a standing can share one strip, what
  a fate looks like on an element that spans several lines, and whether a colour
  change needs motion to be noticed.

**Other modules' boundaries, which this lens must not cross.**

- **Explaining a stopped scan is shared with the sibling, and the boundary is
  the trigger** (human ruling 2026-09-05): this lens explains on passive
  arrival, the sibling only if and after a learner mispredicts. Neither is the
  other's subset.
- **"Where did the scanner stop, and why" as an exercise** belongs to a third
  lens the roster already names, and its share is unsettled. The provisional
  seam is show versus ask; this lens shows.
- **Redefining the account's boundary.** Extending it to the machine's reported
  offset would dissolve the unaccounted read and is the better fix; it is
  embody's contract and its own Phase 0, and this lens only names the seam.

**What callers are responsible for.**

- **The empty-phase caption.** When the published member is absent this lens
  declines, and what a learner then meets is the orchestrator's station copy.
- **Putting this lens in front of a learner.** It belongs on the built-in
  roster, and registering it was a Phase-2 obligation held by the composition
  root — **superseded for Phase 1** (human ruling 2026-09-11): registration
  lands during Phase 1, never before the increment that first renders the
  surface. ⚠ A lens that is injected **and** registered puts one name on the
  roster twice, and joining throws by name on the collision.
- **Holding the excursion still.** The mount-stability phase 2 relies on is the
  host's, as above.

## Decisions

- **A data-state diagram, not a component/prop-flow one.** The qualifying test
  for the presentation exception is whether the module owns a shape a downstream
  consumer reads. This one owns fates, marks, standings **and the split of a
  stopped scan into named regions with its own degenerate cases** — all of which
  its own render depends on. That last clause is the decisive one.
- **The fate table and the mark predicate are copied from the sibling rather
  than extracted, and the copy is paid for.** Extraction needs the ten-kind
  union on the shared side, and that union is the sibling's own pedagogical
  decision; and migrating the sibling changes the sibling's contract, which is
  Phase-0 work for that module. What the copy would otherwise cost — an
  undetectable divergence — is bought back by pinning **every** row by value,
  which makes a disagreement a type error in whichever module diverges. **The
  extraction trigger is a third consumer** (delegated by the human 2026-09-05),
  and this sentence is where it is recorded.
- **The pinned table's type lives in `types.ts`, where the sibling declares its
  equivalent inline at the value.** A deliberate departure: the fate partition
  is this module's central domain rule, and this region's convention is that
  types live in the module's `types.ts`. The cost is that the type constrains
  nothing until the table is declared to it, which is a thing a reviewer should
  check rather than assume.
- **The scan is a discriminated union, not one record with optional members.**
  The fields that exist only for a stopped scan cannot then be read on a whole
  reading at all. Embody accepted the opposite trade for its own shared value
  name, with its reasons; a consumer is not obliged to inherit it.
- **The account's boundary is derived, not carried.** No fact publishes it, and
  the tiling invariant makes it exactly the end of the walk's last element — so
  a field would restate a value the walk already holds, under an invariant no
  type can enforce, on the one arm where the two could disagree.
- **The machine's reported offset is normalized to an explicit absence.** The
  surface branches on it either way, and an explicit absence makes that branch
  visible in the type rather than reachable by a spread that drops a key. It is
  the cause's **offset** and never its position, which is a line-and-column pair
  and is also this lens's own word for something else entirely.
- **No configuration, and no recommendation.** Every key an educator might reach
  for either restates a fixed decision or turns the exercise into the sibling's;
  the optional fields are omitted rather than implemented as empty results. The
  README argues each refusal, so the absence is a position rather than an
  oversight.
- **Presentation is part of this lens's value, not decoration**, so this module
  carries its own stylesheet. The twin's arrangement is the pedagogy here: the
  characters stay in place so that what leaves is visibly accounted for or
  visibly not, and a correct DOM with no arrangement is not this lens working.
  What the stylesheet may not settle stays in [§ Out of scope](#out-of-scope).

## Navigation

- **Orientation, the walk and the vocabulary:** [README.md](./README.md).
- **The user twin:** [ux/user-journeys.md](./ux/user-journeys.md) and
  [ux/wireframes.md](./ux/wireframes.md).
- **The sibling over the same sequence:**
  [../spellme/README.md](../spellme/README.md).
- **The derivation's vocabulary and rules:**
  [../../lib/scanning/README.md](../../lib/scanning/README.md).
- **Kind contract:**
  [../../../../contracts/lenses/types.ts](../../../../contracts/lenses/types.ts).
  **Region:**
  [../../../../contracts/lenses/README.md](../../../../contracts/lenses/README.md).
