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
	faced: FacedTree,
	measure: Measure,
): PlacedTree {
	const { trees } = placeAll(faced, 0, [], measure);
	const nodes = trees
		.flatMap((tree) => preOrder(tree))
		.map((n) => freezeNode(n));
	const edges = trees.flatMap((tree) => edgesOf(tree));
	return Object.freeze({
		nodes: Object.freeze(nodes),
		edges: Object.freeze(edges),
		width:
			nodes.length === 0
				? 0
				: Math.max(...nodes.map((node) => node.x + node.width)) + MARGIN,
		height:
			nodes.length === 0
				? 0
				: Math.max(...nodes.map((node) => node.y + NODE_HEIGHT)) + MARGIN,
	});
}

const ROW = 62;
const NODE_HEIGHT = 24;
const GAP = 14;
const PAD = 9;
const PILL_GAP = 6;
const PILL_PAD = 12;
const MARGIN = 16;

type Placed = {
	readonly source: FacedTree[number];
	readonly depth: number;
	readonly width: number;
	readonly labelWidth: number;
	readonly pillWidth: number;
	readonly x: number;
	readonly children: ReadonlyArray<Placed>;
};

// The first free place at each depth; a depth not yet reached is absent.
type Free = ReadonlyArray<number | undefined>;

// Places siblings in order, threading the free places through them.
function placeAll(
	siblings: FacedTree,
	depth: number,
	free: Free,
	measure: Measure,
): { trees: ReadonlyArray<Placed>; free: Free } {
	let trees: ReadonlyArray<Placed> = [];
	let current = free;
	for (const node of siblings) {
		const one = place(node, depth, current, measure);
		trees = [...trees, one.tree];
		current = one.free;
	}
	return { trees, free: current };
}

function place(
	node: FacedTree[number],
	depth: number,
	free: Free,
	measure: Measure,
): { tree: Placed; free: Free } {
	const under = placeAll(node.children, depth + 1, free, measure);
	const labelWidth = measure(node.face.label);
	const pillWidth =
		typeof node.face.arity === 'number'
			? measure(String(node.face.arity)) + PILL_PAD
			: 0;
	const gap = node.face.label === '' ? 0 : PILL_GAP;
	const width =
		pillWidth === 0
			? Math.max(22, 2 * PAD + labelWidth)
			: Math.max(30, 2 * PAD + labelWidth + gap + pillWidth);
	const start = under.free[depth] ?? MARGIN;
	const centres = under.trees.map((child) => child.x + child.width / 2);
	const centred =
		centres.length === 0
			? start
			: (Math.min(...centres) + Math.max(...centres)) / 2 - width / 2;
	const x = Math.max(centred, start);
	// Moving by zero, as a parent centred without help does, changes nothing;
	// the copy this costs at every node is accepted at SICP-sized trees.
	const children = under.trees.map((child) => shifted(child, x - centred));
	const raised = raiseFor(under.free, children);
	return {
		tree: {
			source: node,
			depth,
			width,
			labelWidth,
			pillWidth,
			x,
			children,
		},
		free: raiseTo(raised, depth, x + width + GAP),
	};
}

function shifted(node: Placed, by: number): Placed {
	return {
		...node,
		x: node.x + by,
		children: node.children.map((child) => shifted(child, by)),
	};
}

// Raises each depth's free place past a moved subtree.
function raiseFor(free: Free, nodes: ReadonlyArray<Placed>): Free {
	let current = free;
	for (const node of nodes) {
		current = raiseTo(current, node.depth, node.x + node.width + GAP);
		current = raiseFor(current, node.children);
	}
	return current;
}

// The free place at a depth, raised to at least `value`.
function raiseTo(free: Free, depth: number, value: number): Free {
	return Array.from({ length: Math.max(free.length, depth + 1) }, (_, index) =>
		index === depth ? Math.max(free[index] ?? 0, value) : free[index],
	);
}

function preOrder(node: Placed): ReadonlyArray<Placed> {
	return [node, ...node.children.flatMap((child) => preOrder(child))];
}

function edgesOf(node: Placed): PlacedTree['edges'][number][] {
	return node.children.flatMap((child) => [
		Object.freeze({
			from: node.source.id,
			to: child.source.id,
			toHead: child.source.face.isHead,
			toGhost: child.source.face.role === 'ghost',
		}),
		...edgesOf(child),
	]);
}

function freezeNode(node: Placed): PlacedTree['nodes'][number] {
	return Object.freeze({
		id: node.source.id,
		face: node.source.face,
		x: node.x,
		y: MARGIN + node.depth * ROW,
		width: node.width,
		labelWidth: node.labelWidth,
		pillWidth: node.pillWidth,
	});
}
