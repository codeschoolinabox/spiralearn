import type FacedTree from './types/faced-tree.js';
import type Measure from './types/measure.js';
import type PlacedTree from './types/placed-tree.js';

/**
 * Place every faced node as a node-link tree, sizing each label with
 * `measure`.
 *
 * @remarks
 * First-fit by depth with midpoint centring — Reingold–Tilford with the
 * contour threading traded for a per-depth high-water mark — transported from
 * the prototype bench's `layout`
 * (`.planning-handoffs/scheme-lens-migration/bench/harness/views/tree/index.tsx`).
 *
 * **Units** (the SVG's): `ROW` 62 between depths, `NODE_HEIGHT` 24, `GAP` 14
 * between two nodes at one depth, `PAD` 9 inside a box on each side,
 * `PILL_GAP` 6 between a label and its pill, `PILL_PAD` 12 around the arity,
 * `MARGIN` 16 around the picture.
 *
 * **Each node's widths**, from its face:
 *
 * - `labelWidth` = `measure(face.label)`, the empty label included.
 * - `pillWidth` = `measure(String(face.arity)) + PILL_PAD` where `arity` is a
 *   number, else 0.
 * - `width`: with no pill, `max(22, 2·PAD + labelWidth)`; with one,
 *   `max(30, 2·PAD + labelWidth + PILL_GAP + pillWidth)`, the `PILL_GAP`
 *   dropped when the label is empty. (The 30 never binds — a pill alone is
 *   already 30 — and is kept as the bench had it, so its mutants are
 *   equivalent.)
 *
 * **Placement**, every root in order at depth 0, each node at depth `d` at `y =
 * MARGIN + d·ROW`; `free[d]` is the first free `x` at depth `d`, starting at
 * `MARGIN`:
 *
 * 1. A node with no children takes `x = free[d]`.
 * 2. A node with children places them first, at `d + 1`, then takes the `x`
 *    that centres it over the centres of its first and last child, or
 *    `free[d]` if that is further right — and then every node under it moves
 *    right by the difference, each moved node re-applying rule 3 at its own
 *    depth, so it stays centred.
 * 3. A placed node raises `free[d]` to at least `x + width + GAP`.
 *
 * A ghost is a node like any other: it takes a place, so its siblings move
 * and its parent re-centres. A blanked branch has no children in the faced
 * tree, so it is placed by rule 1.
 *
 * **The result:** `nodes` in depth-first pre-order of the faced tree — a
 * parent, then each child's subtree in turn; one edge per parent and child,
 * listed in the order of their child node in `nodes`, from the parent's id to
 * the child's, `toHead` the child's `face.isHead`, `toGhost` its role
 * `'ghost'`; `width` the rightmost `x + width` plus `MARGIN`, `height` the
 * deepest `y + NODE_HEIGHT` plus `MARGIN`. An empty faced tree is no nodes, no
 * edges, width and height 0. Two departures from the bench, named: it listed
 * nodes and edges in post-order (a parent after its children), and sized an
 * empty picture 1 × 1.
 *
 * `measure` is called only with labels and arities, its answer used as given:
 * a page that measures every width as zero is the view's to replace with a
 * per-character width before it calls.
 *
 * Pure: `faced` is never changed. The result, its arrays, nodes and edges are
 * fresh, frozen with `Object.freeze`; each node holds its face from `faced` by
 * reference.
 */
export default function layOutTree(
	_faced: FacedTree,
	_measure: Measure,
): PlacedTree {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
