import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import layOutTree from '../lay-out-tree.js';
import type FacedTree from '../types/faced-tree.js';
import type TreeFace from '../types/tree-face.js';

const GAP = 14;
const MARGIN = 16;
const ROW = 62;
const NODE_HEIGHT = 24;

type Shape = { label: string; arity: number | null; children: Shape[] };

// An arbitrary faced tree: labels and arities vary, each node a unique id
// that records its depth, so a property can read the depth off the id.
function facedTrees(): fc.Arbitrary<FacedTree> {
	const { forest } = fc.letrec<{ node: Shape; forest: Shape[] }>((tie) => ({
		node: fc.record({
			label: fc.string({ maxLength: 8 }),
			arity: fc.option(fc.nat({ max: 12 }), { nil: null }),
			children: fc.oneof(
				{ depthSize: 'small' },
				fc.constant<Shape[]>([]),
				tie('forest'),
			),
		}),
		forest: fc.array(tie('node'), { maxLength: 4 }),
	}));
	return forest.map((roots) => build(roots, '$'));
}

function build(shapes: Shape[], parent: string): FacedTree {
	return shapes.map((shape, index) => {
		const face: TreeFace = {
			label: shape.label,
			role: shape.children.length > 0 ? 'headed' : 'leaf',
			isHead: parent !== '$' && index === 0,
			arity: shape.arity,
			wash: 0,
			lexical: null,
			special: false,
			mark: null,
			hovered: null,
			selected: null,
		};
		const id = `${parent}.${index}`;
		return { id, face, children: build(shape.children, id) };
	});
}

function count(tree: FacedTree): number {
	return tree.reduce((total, node) => total + 1 + count(node.children), 0);
}

function depthOf(id: string): number {
	return id.split('.').length - 2;
}

function measures(): fc.Arbitrary<(label: string) => number> {
	return fc
		.double({ min: 0, max: 12, noNaN: true })
		.map((perCharacter) => (label: string) => label.length * perCharacter);
}

describe.skip('layOutTree', () => {
	it('no two nodes at one depth come closer than the gap', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				const { nodes } = layOutTree(faced, measure);
				const crowded = nodes.filter((node) =>
					nodes.some(
						(other) =>
							other !== node &&
							depthOf(other.id) === depthOf(node.id) &&
							other.x >= node.x &&
							other.x < node.x + node.width + GAP - 1e-9,
					),
				);
				expect(crowded).toEqual([]);
			}),
		);
	});

	it('every parent is centred over its first and last child', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				const { nodes, edges } = layOutTree(faced, measure);
				const at = new Map(nodes.map((node) => [node.id, node]));
				const centre = (id: string): number =>
					(at.get(id)?.x ?? 0) + (at.get(id)?.width ?? 0) / 2;
				const offCentre = Array.from(
					new Set(edges.map((edge) => edge.from)),
				).filter((parent) => {
					const children = edges
						.filter((edge) => edge.from === parent)
						.map((edge) => edge.to);
					const middle =
						(centre(children[0] ?? '') + centre(children.at(-1) ?? '')) / 2;
					return Math.abs(centre(parent) - middle) > 1e-6;
				});
				expect(offCentre).toEqual([]);
			}),
		);
	});

	it('each node sits on its depth’s row', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				const wrong = layOutTree(faced, measure).nodes.filter(
					(node) => node.y !== MARGIN + depthOf(node.id) * ROW,
				);
				expect(wrong).toEqual([]);
			}),
		);
	});

	it('every node lies inside the picture, a margin from its edges', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				const placed = layOutTree(faced, measure);
				const outside = placed.nodes.filter(
					(node) =>
						node.x < MARGIN ||
						node.x + node.width > placed.width - MARGIN + 1e-9 ||
						node.y + NODE_HEIGHT > placed.height - MARGIN,
				);
				expect(outside).toEqual([]);
			}),
		);
	});

	it('one node per faced node', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				expect(layOutTree(faced, measure).nodes).toHaveLength(count(faced));
			}),
		);
	});

	it('one edge per child', () => {
		fc.assert(
			fc.property(facedTrees(), measures(), (faced, measure) => {
				expect(layOutTree(faced, measure).edges).toHaveLength(
					count(faced) - faced.length,
				);
			}),
		);
	});
});
