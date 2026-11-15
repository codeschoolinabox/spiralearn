# tree — Architecture & Decisions

## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

The tree drawing paints the program as a node-link tree in SVG. Three pure steps
decide everything about the picture — what to root it at, how each node looks
and in what order, where each node goes — and the view only measures labels in
the page and paints the result. Measuring is injected, so the layout is tested
where nothing can measure text.

## Execution phases

1. **Root** (sync, pure) — choose the roots: the focused sexp alone, or every
   top-level form where there is no focus or it names no node, each keeping its
   real path. _Input:_ the tree and the focus. _Output:_ the roots.

2. **Face** (sync, pure) — walk the roots in source order and decide each node's
   face and children: its label, its role, whether it is a head, its arity, its
   wash (depth rebased to the picture's root, capped), its hue from the leaf
   class and its underline for a special form — a box taking its head child's —
   its mark, and how it stands to the hovered and the selected node: itself, an
   ancestor or a descendant. A blank hides its label, its hue and, for a branch,
   its children; a blanked head blanks its box's label and hue too. The empty
   list is one face in both shapes. A ghost is spliced in at its position among
   its parent's children. In skeleton mode no source-derived channel is read.
   _Input:_ the roots and the drawing's mode, annotations, leaf classes, sugar
   setting, hover and selection. _Output:_ the faced tree.

3. **Lay out** (sync, pure, measured) — place every faced node: one row per
   depth, each node at the first free place at its depth, a parent centred over
   its children; a ghost takes a place like any node, so its siblings move and
   its parent re-centres. _Input:_ the faced tree, a way to measure a label.
   _Output:_ the placed nodes with their widths, the edges, the picture's size.

4. **Paint** (render) — measure each label in the page, lay out with those
   widths, and draw: kin of a hovered or selected node emphasised and the edges
   between them lit, the rest dimmed. Hover and click on a real node report its
   path up; a ghost reports nothing. It paints with `./tree.css`, the one sheet
   the legend paints its samples with, keyed only on classes derived from each
   node's face and each edge — the mapping in `./legend.tsx`'s JSDoc — so the
   legend cannot drift from the picture. _Input:_ the drawing's properties.
   _Output:_ the SVG.

## Data flow

```mermaid
flowchart TD
    props["the drawing's properties"] -->|"root at the focus, pure"| roots["the roots"]
    roots -->|"face each node in order, pure"| faced["the faced tree, ghosts spliced in"]
    props --> faced
    faced -->|"measure each label in the page, again only when a width changed"| widths["label widths"]
    faced -->|"lay out by depth, pure"| placed["placed nodes, widths and edges"]
    widths --> placed
    placed -->|"paint, render"| svg["the picture"]
    svg -->|"hover or click on a real node"| path["a path reported up"]
```

## Structural constraints

- Every label is painted in the face it was measured in: a special form is
  underlined, never bold or italic, and no label anywhere takes a weight or a
  slant.
- Re-measure and re-lay-out only when a label's width changed. Where the page
  measures every width as zero — no layout engine, as in a server render or a
  test document — a per-character width stands in.
- In skeleton mode nothing is coloured: leaf classes are source-derived.
- A blank's width and fill do not depend on what it hides — not its length, and
  not whether it hides a leaf or a form; a blanked branch draws no children.
- The depth wash stops deepening at the cap, the same under both shapes.
- Paths stay real under a focus; only the wash rebases.
- A picture with no nodes draws a "no forms" state: an empty sequence, unless a
  ghost is handed on `'$'` at index 0 — `faceTree` splices it among the roots,
  and the ghost is drawn in place of "no forms". Malformed source draws its
  tree, never an error state.

## Out of scope

- **Measuring text**: the page's, injected.
- **Crossing between shapes**: the shell's; every path the drawing sees is
  already in the shape on screen.
- **Saying the focus missed**: the shell's — a focus that names no node declines
  its crossing and is announced before the drawing renders; the drawing, handed
  one anyway, roots at every top-level form.
- **Fitting to the pane, zoom, and drawing only one form**: not carried over
  from the prototype.

## Related

[`README.md`](./README.md) · [`../DOCS.md`](../DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md)
