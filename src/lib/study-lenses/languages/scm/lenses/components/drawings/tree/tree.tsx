import type { ReactElement } from 'react';

import type DrawingProperties from '../types/drawing-properties.js';

/**
 * Draw the program as a node-link tree in SVG, measuring its labels in the
 * page.
 *
 * @remarks
 * **The picture** is `layOutTree(faceTree(rootTree(tree, focus), { mode,
 * annotations, kinds, expandAbbreviations, hovered, selected }), measure)`;
 * this view decides nothing those three steps decide (`./DOCS.md` § Execution
 * phases, its step 4, Paint, included). It reads no other property: never
 * `source`, `spans`, `shape`, `cons`, `consSpans`, `failures` or
 * `weightMetric`.
 *
 * **No nodes** — an empty program with no ghost on `'$'` — renders
 * `<p class="scm-tree-empty">no forms</p>` and nothing else. A ghost on `'$'`
 * at index 0 in an empty program is a node, so it is drawn in place of "no
 * forms" (`./DOCS.md` § Structural constraints).
 *
 * **Otherwise** one `<svg class="scm-tree">` with `width` and `height` the
 * placed picture's and `viewBox` `0 0 <width> <height>` — drawn at its own
 * size, never scaled to the pane. Its class gains `has-active` exactly where
 * some node's face has a non-null `hovered` or `selected` relation: a path
 * naming no drawn node dims nothing. It holds, in order:
 *
 * 1. `<g class="probe" visibility="hidden" aria-hidden="true">` — one
 *    `<text class="label">` per distinct non-empty string among the nodes'
 *    labels and their arities as text, in the order of `nodes`, a node's label
 *    before its arity; painted by the sheet's `.scm-tree text` rule, so it
 *    measures in the face every label is painted in.
 * 2. `<g class="edges">` — first one `<circle class="pip" r="2">` at the
 *    bottom centre of each node that has a child edge (`x + width / 2`, `y +
 *    24`), in the order of `nodes`; then one `<path>` per placed edge, in
 *    order, its `d` a cubic Bézier from the parent's bottom centre to the
 *    child's top centre (`x + width / 2`, `y`), both control points half-way
 *    down — `M px py C px my, cx my, cx cy`, `my` the midpoint of `py` and
 *    `cy`. Its class is `edge`, plus `head` where `toHead`, `ghost` where
 *    `toGhost`, and `lit` where both its ends' faces have a non-null `hovered`
 *    relation, or both a non-null `selected` one — kin to kin, read from the
 *    faces (`./types/relation.ts`).
 * 3. `<g class="nodes">` — one `<g>` per placed node, in order, its
 *    `data-id` the node's id, at `transform="translate(<x> <y>)"`, its style
 *    `--d: <wash>`, its class
 *    `node role-<role>`, then `k-<lexical>` where `lexical` is set,
 *    `special` where `special`, `mark-<mark>` where `mark` is set,
 *    `hovered-<relation>` and `selected-<relation>` where each is set — the
 *    classes `./legend.tsx`'s JSDoc maps, and no others. Inside it, a
 *    `<rect class="box">` of the node's `width`, height 24, `rx` 7; then:
 *    - no arity: the label, where it is not `''`, as `<text class="label">`
 *      at `x` = `width / 2`, `y` 12, `text-anchor="middle"`;
 *    - an arity: the label, where it is not `''`, as `<text class="label">`
 *      at `x` 9, `y` 12; a `<rect class="arity">` at `x` = `width − 9 −
 *      pillWidth`, `y` 5, width `pillWidth`, height 14, `rx` 7; and
 *      `<text class="arity-n">` holding the arity at the pill's centre, `y`
 *      12, `text-anchor="middle"`.
 *
 * Every label and arity reaches the page as text, never markup, in the face
 * it was measured in: no weight, no slant (`./README.md` § The three
 * channels).
 *
 * **Measuring.** `measure(label)` is the label's measured width where one is
 * stored and above zero, else 7.25 per code point of the label (`''` is 0) —
 * the stand-in before the first measurement and wherever the page measures
 * zero, as a test document does. After a render whose probe set differs from
 * the last measured one, each probe `<text>` is measured once by
 * `getBoundingClientRect().width`; a width above zero that differs from the
 * stored one by more than 0.05 is stored, and the picture is laid out again
 * only where one was. A render with the same probe set measures nothing. The
 * stand-in counts code points, a departure from the bench's `CHAR_W` times
 * the UTF-16 length.
 *
 * **Pointing.** A node whose role is not `'ghost'` reports its id — its real
 * path in the shape on screen — on `mouseenter` as `onHover(id)` and on
 * `click` as `onSelect(id)`, the click stopping there (`stopPropagation`),
 * so a page around the picture never reads it as a click between nodes. It is
 * reachable by keyboard: `tabIndex` 0; `focus` reports `onHover(id)`, `blur`
 * `onHover(null)`, and `Enter` or space `onSelect(id)` (its default
 * prevented). A ghost reports nothing and takes no focus. `mouseleave` on the
 * `<svg>` reports `onHover(null)`. A click on the picture between nodes
 * reports nothing.
 *
 * Stated limits: a ghost dims while its parent is hovered, since a ghost
 * relates to nothing (`faceTree`'s); real nodes carry no `role` or
 * `aria-label`; no zoom, fit-to-pane or "draw only this form"
 * (`./README.md` § Layout).
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function Tree(_properties: DrawingProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
