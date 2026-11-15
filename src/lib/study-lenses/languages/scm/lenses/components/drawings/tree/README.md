# tree

**The program as a node-link tree** — every form a box, every element an edge
below it. Hand-rolled SVG.

Drawn **from the tree**, so it needs no source and works on a synthetic tree.
Declares **both shapes**.

## What it reads

`tree` · `mode` · `annotations` · `hovered` · `selected` · `focus` · `kinds` ·
`expandAbbreviations`. It does **not** read `source`, and reads `spans` never.
Nor does it read `shape`: under cons the tree it is handed is the cons shape
already re-shaped, the empty list the leaf `'()'`, and the empty list is one
face in both — `()`, never a pill, never a • in skeleton mode — so the same
rules draw both and the two pictures differ only in the data.

## The three channels

Three facts on three separate visual properties, so they cannot be confused:

| channel                | carries                               |
| ---------------------- | ------------------------------------- |
| hue of the label       | the leaf's **kind**, from `kinds`     |
| underline on the label | **special form**                      |
| fill of the box        | **nesting depth**, one step per level |

⚠ **The underline is load-bearing, not a style choice.** Every label here is
width-measured by a hidden probe in the normal face, so a heavier or slanted
glyph run would be wider than what was measured — the clipping defect the
extraction fixed. An underline changes no advance width. **Do not substitute
bold or italic** — and no label anywhere takes a weight or a slant: every label
is painted in the face it was measured in. The prototype's bold branch label was
the same defect.

## Every node has one role

A **leaf** — an atom, its label shortened to fit. A **headed** form — its head
is a leaf, so the box says that lexeme, and the head is also its first child, on
the thick edge. A **headless** form — its head is not a leaf, so there is no
lexeme to say and the box shows ⟨ ⟩ (a form is any bracketed sexp, so not every
form has one). The **empty** list. A **blank** — something hidden, a branch
drawn with no children. A **ghost** — standing where something is missing. The
roles are stated exactly on `TreeFace` (`./types/tree-face.ts`).

## Layout

First-fit-by-depth with midpoint centring: Reingold–Tilford with the hard part —
subtree contour threading — traded for a per-depth high-water mark. Correct,
small, and good enough for a SICP-sized form. **A ghost takes a place like any
node**: its siblings move aside and its parent re-centres over them.

Labels are **measured** with a hidden probe in the same font the SVG text uses,
and the picture is laid out again only when a measured width changed. A flat
per-character constant survives only as the fallback where every width measures
zero — a server render, or a test document — where there is no layout engine to
ask.

**Under a focus** the focused sexp is the root, but every path stays real — a
hover or a click reports its real path in the shape on screen, which the shell
crosses back — and only the depth wash rebases to start at the root. A focus
that names no node is the shell's to announce; the drawing then draws the whole
tree.

**Not carried over from the prototype:** fit-to-pane, zoom, and the ⤢ "draw only
this form" button — a lens that wants only one form sets the focus; the "no
forms" state's list of likely causes; the "showing n of m nodes" count and the
"cons cells" label of its context strip — the trail and the picker's shape row
now say where the learner is and in which shape.

**Pointing lights kin.** Hovering or selecting a node emphasises it with its
ancestors and descendants, lights the edges between them and dims the rest, as
the prototype did; a hovered and a selected node are told apart rather than
merged into one.

## What it owes

All four obligations in [`../README.md`](../README.md) hold here without
exception. In `skeleton` mode it colours nothing: `kinds` is source-derived, so
honouring it would be a tell.

⚠ **Measured caveat on the cons shape:** a cons tree is far deeper. `(1 2 3)`
goes from depth 1 to depth 3, and the picture grows one row per level, so cons
drawings are tall and thin where element drawings are short and wide. The depth
wash is capped ([`face-tree.ts`](./face-tree.ts) states the cap), so the box
wash stops carrying information sooner under cons. **Deliberately not tuned per
shape** — raising the cap for one would make the two pictures differ in the
_drawing_ as well as in the _data_, which is exactly the comparison the toggle
exists to make clean. `focus` is the answer to the height.

## Navigation

[`../README.md`](../README.md) · [`DOCS.md`](./DOCS.md) ·
[`ux/wireframes.md`](./ux/wireframes.md) · the contract in
[`../types/`](../types/drawing.ts)
