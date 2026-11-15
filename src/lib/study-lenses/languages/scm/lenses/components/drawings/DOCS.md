# scheme-drawings — Architecture & Decisions

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The module turns one skim of a source — or a tree nobody typed — into a picture
a lens can seat in its shell, and carries the learner's pointer back up. A lens
owns the question and its state, always in the elements grammar it wrote; this
module owns the picture, the anatomy around it, and the honest crossing between
the two shapes. Every derivation here is pure and synchronous; React appears
only where a picture or a region is rendered, and each rendered piece has its
core in plain TypeScript, tested apart from its view.

## Execution phases

1. **Gather** (sync, pure) — from a source and its skim, or from a synthetic
   tree, produce the source facts in a chosen shape and mode: the tree and its
   spans in that shape, the failures, the leaf classes, and the cons shape —
   read from the source, or derived from the tree where there is no source or
   the mode is skeleton. In skeleton mode the leaf classes are empty; under cons
   they are classified in the elements grammar and their keys crossed. _Input:_
   a source with its skim, or a synthetic tree; a shape; a mode. _Output:_
   source facts. A lens never gathers: it hands the shell its tree's origin, and
   the shell gathers twice — in the elements shape and in the shape on screen —
   again only when the origin, the shape or the mode changes.

2. **Stage** (sync, pure, declines) — the shell takes the lens's state, every
   path still in the elements grammar, and both sets of source facts, and
   decides the drawing's properties in the shape on screen, the route a click
   crosses back by, and what to announce. How paths cross and what is announced
   is the shell's sketch: [`shell/DOCS.md`](./shell/DOCS.md). _Input:_ the
   lens's state, two sets of source facts, the drawing's declared capabilities.
   _Output:_ a staged drawing.

3. **Draw** (render) — the chosen drawing paints the picture from its
   properties, honouring its declared capabilities; each drawing's own sketch is
   beside it ([`tree/DOCS.md`](./tree/DOCS.md)). _Input:_ a drawing's
   properties. _Output:_ the picture, and a hovered or selected path reported
   back up in the shape on screen. Beside it, where it is seated, the shell's
   source pane lights the lens's own paths over the elements facts and reports a
   pointed segment's owner straight back, in the elements grammar — nothing
   crosses ([`shell/DOCS.md`](./shell/DOCS.md)).

4. **Report back** (sync, pure, declines) — the shell crosses the reported path
   back to the elements grammar before the lens hears of it, as
   [`shell/DOCS.md`](./shell/DOCS.md) gives. _Input:_ a reported path and the
   route. _Output:_ a path in the elements grammar, or an announcement.

5. **Announce** (sync, pure) — the announcements become one feedback message, as
   [`shell/DOCS.md`](./shell/DOCS.md) gives. _Input:_ announcements. _Output:_
   one message, or none.

## Data flow

```mermaid
flowchart TD
    src["the lens's origin: a source and its skim, or a synthetic tree"] -->|"gather in the shell, pure, per shape"| facts["source facts: elements, and the shape on screen"]
    state["the lens's state, in the elements grammar"] --> staged
    facts -->|"stage: cross down, pure, declines"| staged{"did each path cross?"}
    staged -->|"yes"| props["a drawing's properties, in the shape on screen"]
    staged -->|"no: a reason"| ann["announcements"]
    props -->|"draw, render"| pic["the picture"]
    pic -->|"hover or select, in the shape on screen"| up{"does it cross back?"}
    state -->|"light the source, pure, elements grammar"| pane["the source pane, beside the picture"]
    facts -->|"the elements facts"| pane
    pane -->|"hover or select, elements grammar, uncrossed"| state
    up -->|"yes"| state
    up -->|"a click, no: a reason"| ann
    ann -->|"announce, pure, latest wins"| msg["one feedback message"]
```

## Structural constraints

### Hold unconditionally

- A lens never re-keys its own state: every path it holds is in the elements
  grammar, and the shell crosses it on each render, so switching shape and back
  restores every mark by construction.
- A drawing in skeleton mode reads no spans and no source, unless its
  capabilities declare that it cannot meet this; the cons shape it is handed
  then is derived from the tree, and its leaf classes are empty.
- A lens's paths are unbranded strings, so nothing at compile time stops one in
  another grammar; one that names no node declines as absent and is announced,
  and one that happens to name an elements node crosses as that node, silently —
  a stated limit.
- Leaf classes come from the lexer by path, never from leaf text; a synthetic
  tree has none, and a drawing colours by structure instead.
- What cannot cross is dropped and announced, never guessed — and a silently
  dropped target is the same failure. A hover is the one exception: dropped
  silently, never announced.
- One feedback message at a time: the lens's own and the shell's announcements
  share one slot, and the latest wins.
- Learner text reaches the page as text, never as markup.
- A lens passes content, never chrome: the six regions render in a fixed order,
  and an empty one keeps its place. The picker, the trail and the source pane
  are the shell's.

### Degrade gracefully

- A tree that failed to read is still drawn; its failures are shown, not thrown.
- A drawing that cannot root at the focus draws everything and emphasises the
  focus; a focus that names no node draws the whole tree, and the shell says so.
- A drawing the lens cannot use is not offered; a drawing that cannot draw the
  chosen shape is offered disabled.

### Fail at compile time

- A blank on a position between children cannot be constructed.

## Out of scope

- **Pedagogy**: which question to ask, what is right, when to help — a lens's.
- **Parsing and classification**: the shape helpers and the skimmer own them.
- **A lens's own wiring and registration**: each lens's entry, not here.
- **The reveal channel**: still open (README § Open, and carried rather than
  closed).

## Related

- [`README.md`](./README.md) — what this is, its glossary and its contract
- [`shell/DOCS.md`](./shell/DOCS.md) · [`tree/DOCS.md`](./tree/DOCS.md)
- [`../../../lib/shapes/`](../../../lib/shapes/README.md) — the shape helpers
