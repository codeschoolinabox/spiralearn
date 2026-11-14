import type DrawingProperties from '../types/drawing-properties.js';

import type FacedTree from './types/faced-tree.js';
import type TreeRoot from './types/tree-root.js';

/**
 * Decide how every node under the roots looks, in source order, ghosts spliced
 * in and blanked branches childless.
 *
 * @remarks
 * **The walk.** Each root, in order, then each node's children in order, depth
 * first. A root's `id` is its `path`, exactly as given; a child's is its
 * parent's id, `.` and its index (`$.0` → `$.0.1`). A root kept in a
 * non-minted form (`'$.0.'`) gives its children ids in the same form
 * (`'$.0..1'`) — the shell hands a focus down only in the minted form, a
 * stated limit. A node's **depth** is its step count in the walk: a root is
 * 0, its children 1 — counted by the walk, never from the path's text, so a
 * kept `'$.0.'` root is depth 0. A node's **head** is its element 0.
 *
 * **The faces**, in this order of precedence (the first that applies):
 *
 * 1. **blank** — an annotation `{ as: 'blank' }` whose `target.path` equals
 *    the node's id: `role` `'blank'`, `label` `'▁▁▁▁'` (four U+2581) — the
 *    same for a leaf and a form, whatever it hides — `arity` null, no
 *    children.
 * 2. **empty** — the empty branch `[]`, or the leaf `'()'` (the cons shape's
 *    empty list): `role` `'empty'`, `label` `'()'`, `arity` null, no
 *    children but its ghosts — in skeleton mode too.
 * 3. **leaf** — any other leaf: `role` `'leaf'`; `label` `'•'` in skeleton
 *    mode, else the leaf's text, through `displayLeaf(text,
 *    expandAbbreviations)` where it is a head, then `shortenLabel(…, 18)`.
 * 4. **headed** — a branch whose head is a leaf other than `'()'`: `role`
 *    `'headed'`; `label` `''` in skeleton mode, `'▁▁▁▁'` where the head is
 *    blanked, else `shortenLabel(displayLeaf(head, expandAbbreviations), 14)`.
 * 5. **headless** — any other branch (its head a branch, `[]` or `'()'`):
 *    `role` `'headless'`, `label` `''` in skeleton mode, else `'⟨ ⟩'` (U+27E8,
 *    a space, U+27E9).
 *
 * A headed or headless branch has `arity` its element count (ghosts not
 * counted) and its children faced in order. Every face: `isHead` true for a
 * node at index 0 of its parent, false for a root and a ghost; `wash` its
 * depth, capped at 5 — the same under both shapes, and rebased because the
 * roots are depth 0. `lexical` and `special` come from `kinds[id]` for a leaf
 * and from `kinds[id + '.0']` (its head's) for a headed box; they are null
 * and false for every other face, in skeleton mode, for a blanked head's box,
 * and where `kinds` has no entry.
 *
 * **Marks.** An annotation with `as` a mark on an `at` target whose `path`
 * equals a faced node's id sets that face's `mark`; where several do, the
 * last in `annotations` wins (the one `mark` slot). A blank and a mark on one
 * node both apply. An annotation whose path is no faced node — under a blanked
 * branch, outside the roots, stale — draws nothing, and nothing announces it
 * yet — `Announcement` has no reason for it: a stated limit, carried to
 * `stageDrawing`'s slice.
 *
 * **Ghosts.** An annotation with `as` a mark on a `before` target is a ghost
 * when its `parent` is the id of a faced headed, headless or empty branch `[]`
 * that is not blanked, and its `index` is an integer from 0 to that branch's
 * element count inclusive; it is spliced into the parent's children before the
 * child at `index`, or after the last where `index` equals the count. `parent`
 * `'$'` stands for the sequence: a ghost is spliced among the roots only where
 * every root's path is `$.<i>` at its own index i (no focus), `index` from 0 to
 * the root count — in an empty program index 0 only, the ghost then the whole
 * faced tree; `Tree` draws it in place of its "no forms" state (`./DOCS.md` §
 * Structural constraints and the wireframe are amended at Tree's slice). One
 * ghost per position: where several name the same parent and index, the last in
 * `annotations` gives its mark. Its `id` is the parent's id, `~` and the index
 * (`'$.0~1'`, `'$~0'`) — `~` is in no path, so a ghost id never collides with a
 * node's, and `sexpAt` resolves none. Its face: `role` `'ghost'`, `label` `''`,
 * `isHead` false, `arity` null, `wash` its parent's depth + 1 capped (0 among
 * the roots), `lexical` null, `special` false, `hovered` and `selected` null,
 * no children. A ghost whose parent is a leaf, is blanked, is under a blanked
 * branch or is no faced node, or whose index is out of range, draws nothing,
 * and nothing announces it yet: the same stated limit.
 *
 * **Pointing.** For `hovered`, and separately for `selected`: where the path
 * equals some faced non-ghost node's id, each such node's relation is `'self'`
 * where its id equals the path, `'ancestor'` where the path starts with its id
 * and `.`, `'descendant'` where its id starts with the path and `.`, and null
 * otherwise; where the path is null or names no faced node — under a blanked
 * branch, outside the roots — every relation is null. Lit edges and dimming
 * are the paint's, read from these relations.
 *
 * Stated limit: with a focus on `$.0`, rootTree's root path is `$.0` at index
 * 0, so a ghost on `'$'` at index 0 or 1 is spliced beside the focused root.
 *
 * Pure. Every array, node and face is fresh, frozen with `Object.freeze`; the
 * inputs are not changed.
 */
export default function faceTree(
	_roots: ReadonlyArray<TreeRoot>,
	_properties: Pick<
		DrawingProperties,
		| 'mode'
		| 'annotations'
		| 'kinds'
		| 'expandAbbreviations'
		| 'hovered'
		| 'selected'
	>,
): FacedTree {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
