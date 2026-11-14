# shell — Architecture & Decisions

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The shell is the anatomy every Scheme lens renders inside, and the owner of the
stage: it gathers the source facts from the lens's origin, re-keys the lens's
elements-grammar state into the shape on screen, renders the chosen drawing,
crosses what the learner points at back, and says what could not cross. Its
regions are React; every decision they show — which drawings to offer, what each
step of a path is called, how a path crosses, what to announce — is made by a
plain function first and only rendered by a component.

## Execution phases

1. **Gather** (sync, pure) — from the lens's origin, the source facts in the
   elements shape and in the shape on screen, in the lens's mode, by the root's
   gathering ([`../DOCS.md`](../DOCS.md)); again only when the origin, the shape
   or the mode changes. _Input:_ the origin, the shape, the mode. _Output:_ two
   sets of source facts.

2. **Offer** (sync, pure) — from the drawing entries, the chosen shape, the
   lens's needs and whether the tree has a source, decide what the picker shows:
   a drawing the lens cannot use — made on a source the lens does not show or
   the tree does not have, unable to give a shape-only skeleton the lens needs,
   missing a channel the lens uses, or drawing none of the lens's shapes — is
   left out; one that cannot draw the chosen shape is disabled. _Input:_ the
   entries, a shape, the lens's needs, whether there is a source. _Output:_
   offers.

3. **Route** (sync, pure) — choose how paths cross for this render: the same
   shape (presence only), by span and node class where both sides were read from
   one source, or by structure where the cons side was derived from the tree.
   _Input:_ both sets of source facts. _Output:_ a route.

4. **Cross down** (sync, pure, declines) — re-key the hover, the selection, the
   focus and every annotation into the shape on screen by the route. A declined
   selection, focus or annotation, and a ghost under cons — a pair has no
   position between children — become announcements; a declined hover becomes
   nothing, silently. _Input:_ the handed paths, the route. _Output:_ the paths
   in the shape on screen, and the announcements.

5. **Check channels** (sync, pure) — announce each crossed annotation of a
   channel the drawing on screen does not draw; one that already declined is not
   announced again. The picker already leaves out a drawing missing a channel
   the lens declared, so this catches a lens that declared too little. _Input:_
   the crossed annotations, the drawing's capabilities. _Output:_ announcements.

6. **Stage** (sync, pure) — gather the above into the drawing's properties in
   the shape on screen — the on-screen source facts with the crossed paths — the
   route, and the announcements. _Input:_ the lens's state and both sets of
   source facts. _Output:_ a staged drawing.

7. **Light the source** (sync, pure) — where the source pane is seated — only
   where the lens shows the source (`needs.sourceShown`), the tree has one, the
   mode is `full`, the chosen drawing is not drawn on the source
   (`draws.needsSource`), and the lens neither declares the `'blank'` channel
   nor hands down a blank — light each segment of the elements source for the
   lens's hovered or selected node and its focus, reading the handed paths
   uncrossed: they are in the elements grammar already. _Input:_ the elements
   source cut into segments by the shape helpers (`indexSource`, then
   `segmentSource` with the failures), again only when the elements facts
   change; their spans; the handed paths. _Output:_ the lit segments.

8. **Name** (sync, pure) — name each step of the focus through the elements
   tree, outermost first, a head position named the head. _Input:_ the elements
   tree and the focus, possibly absent. _Output:_ named steps, none for an
   absent or empty path.

9. **Cross back** (sync, pure, declines) — a path the drawing reports is crossed
   back to the elements grammar by the route. A click that cannot cross becomes
   a click announcement and calls nothing, so the lens's selection stands; a
   hover that cannot cross reports no hover, silently. A segment the source pane
   reports needs no crossing: its owner, or nothing, goes to the lens as it is.
   _Input:_ a reported path, the route. _Output:_ an elements path, or an
   announcement.

10. **Announce** (sync, pure) — turn the announcements into one feedback message
    naming the drawing and the shape on screen, or none. _Input:_ announcements,
    the drawing's label, the shape on screen. _Output:_ feedback.

11. **Render** — the regions in their fixed order: task, status, the stage — the
    trail heading it where there is a focus, the drawing filling it, the source
    pane beside it where it is seated — feedback, the collapsed controls with
    the picker and the knobs, the collapsed help opening on the drawing's
    legend. _Input:_ the lens's content and the results above. _Output:_ the
    page.

## Data flow

```mermaid
flowchart TD
    origin["the lens's origin, shape and mode"] -->|"gather both shapes, pure, again only on a change"| facts["source facts: elements and the shape on screen"]
    entries["drawing entries, the lens's needs, whether there is a source"] -->|"offer: leave out, disable by shape"| offers["what the picker shows"]
    facts -->|"route, pure"| route["a crossing route"]
    handed["the lens's paths, elements grammar"] -->|"cross down by the route, pure"| down{"crossed?"}
    route --> down
    down -->|"yes"| props["the drawing's properties, shape on screen"]
    facts -->|"the on-screen facts"| props
    down -->|"declined: selection, focus, annotation, ghost under cons"| ann["announcements"]
    down -->|"declined hover"| gone["dropped, silently"]
    props -->|"a crossed annotation of a channel the drawing does not draw"| ann
    props -->|"render the drawing"| reported["a path the drawing reports"]
    reported -->|"cross back by the route, pure"| back{"crossed back?"}
    back -->|"yes"| lens["an elements path to the lens"]
    back -->|"a click, no"| ann
    ann -->|"announce, pure"| fb["one feedback message"]
    handed -->|"light the source, uncrossed, pure"| lit["lit segments"]
    facts -->|"segment the elements source, again only on a change"| lit
    lit -->|"render the source pane"| pointed["a segment the learner points at"]
    pointed -->|"its owner or nothing, elements grammar"| lens
    lit --> page
    handed -->|"name the focus's steps in the elements tree, pure"| steps["named steps"]
    facts -->|"the elements tree"| steps
    offers --> page["the six regions, rendered"]
    steps --> page
    fb --> page
```

## Structural constraints

### Hold unconditionally

- The order of the regions is fixed; an empty region keeps its place; controls
  and help start collapsed. The trail heads the stage under a focus; it is not a
  seventh region.
- One feedback message at a time, never stacked: the lens's message and the
  shell's announcements share the slot and the latest wins; its detail is
  disclosed. **Latest** is kept by the shell across renders: the lens's message
  takes the slot when it changes; the set of announcements re-derived on a
  render takes it only when it differs from the set last shown; a click
  announcement is an event and always takes it.
- A hover is never announced; a selection, a focus, a click and an annotation
  are.
- The trail tolerates an absent path as well as an empty one.
- A lens never gathers, never builds its own picker filter, its own crossing,
  its own trail or its own source link: all five are here.
- Every range knob says what its value means now.
- The source pane reads only the elements facts and the handed paths, never the
  on-screen ones, and crosses nothing; it is seated only where the lens shows
  the source (`needs.sourceShown`), the tree has one, the mode is `full`, the
  chosen drawing is not drawn on the source (`draws.needsSource`), and the lens
  neither declares the `'blank'` channel nor hands down a blank; it is never
  seated in `skeleton` mode; every segment is text, never markup.

### Degrade gracefully

- The chosen drawing disabled for the shape on screen — `pairs` chosen, then
  elements pressed — stays chosen: the picker shows it selected and greyed, and
  the stage says, in place of a picture, that it draws only the other shape,
  until the learner picks another drawing or switches back. A chosen drawing the
  lens cannot use at all also stays chosen, and the stage says, in place of a
  picture, that this exercise does not offer it.

## Out of scope

- **The picture**: a drawing's.
- **What a knob controls**: the lens declares its knobs and owns their effect.
- **Where the generic third lives later**: the README records the condition
  under which the regions move to the package's own `components/` shelf.

## Related

[`README.md`](./README.md) · [`../DOCS.md`](../DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md)
