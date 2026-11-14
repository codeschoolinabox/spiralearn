import { describe, expect, it } from 'vitest';

import layOutTree from '../lay-out-tree.js';
import type FacedTree from '../types/faced-tree.js';
import type TreeFace from '../types/tree-face.js';

// Ten units a character: easy sums, and an empty label measures 0.
const TEN = (label: string): number => label.length * 10;

function face(overrides: Partial<TreeFace>): TreeFace {
	return {
		label: 'x',
		role: 'leaf',
		isHead: false,
		arity: null,
		wash: 0,
		lexical: null,
		special: false,
		mark: null,
		hovered: null,
		selected: null,
		...overrides,
	};
}

function leaf(
	id: string,
	overrides: Partial<TreeFace> = {},
): FacedTree[number] {
	return { id, face: face(overrides), children: [] };
}

// (f x): a headed form of two, its head also its first child.
const FORM: FacedTree = [
	{
		id: '$.0',
		face: face({ label: 'f', role: 'headed', arity: 2 }),
		children: [
			leaf('$.0.0', { label: 'f', isHead: true }),
			leaf('$.0.1', { label: 'x' }),
		],
	},
];

// A root wider than its one child, so the child is pushed right under it.
const WIDE: FacedTree = [
	{
		id: '$.0',
		face: face({ label: 'abcdefghij', role: 'headed', arity: 1 }),
		children: [leaf('$.0.0', { label: 'a', isHead: true })],
	},
];

// Two levels with siblings, to pin the order of nodes and edges.
const DEEP: FacedTree = [
	{
		id: '$.0',
		face: face({ label: 'f', role: 'headed', arity: 2 }),
		children: [
			{
				id: '$.0.0',
				face: face({ label: 'g', role: 'headed', arity: 1, isHead: true }),
				children: [leaf('$.0.0.0', { label: 'g', isHead: true })],
			},
			leaf('$.0.1'),
		],
	},
];

// WIDE, then a form pushed right by it, its first child a form of its own: the
// pushed form's children, and theirs, all move.
const SHIFTED: FacedTree = [
	WIDE[0],
	{
		...FORM[0],
		id: '$.1',
		children: [
			{
				id: '$.1.0',
				face: face({ label: 'f', role: 'headed', arity: 1, isHead: true }),
				children: [leaf('$.1.0.0', { label: 'f', isHead: true })],
			},
			leaf('$.1.1'),
		],
	},
];

function nodeOf(
	placed: ReturnType<typeof layOutTree>,
	id: string,
): ReturnType<typeof layOutTree>['nodes'][number] | undefined {
	return placed.nodes.find((node) => node.id === id);
}

describe('layOutTree', () => {
	describe('zero', () => {
		it('an empty faced tree has no nodes, no edges and no size', () => {
			expect(layOutTree([], TEN)).toEqual({
				nodes: [],
				edges: [],
				width: 0,
				height: 0,
			});
		});
	});

	describe('one', () => {
		it('one leaf sits at the margin, its box padded around its label', () => {
			const only = leaf('$.0', { label: 'x' });
			expect(layOutTree([only], TEN)).toEqual({
				nodes: [
					{
						id: '$.0',
						face: only.face,
						x: 16,
						y: 16,
						width: 28,
						labelWidth: 10,
						pillWidth: 0,
					},
				],
				edges: [],
				width: 60,
				height: 56,
			});
		});

		it('a short label still takes the smallest box, 22', () => {
			expect(
				layOutTree([leaf('$.0', { label: '' })], TEN).nodes[0]?.width,
			).toBe(22);
		});
	});

	describe('many', () => {
		it('a form is centred over its first and last child, one row above them', () => {
			const placed = layOutTree(FORM, TEN);
			expect(
				[
					nodeOf(placed, '$.0'),
					nodeOf(placed, '$.0.0'),
					nodeOf(placed, '$.0.1'),
				].map((node) => [node?.x, node?.y, node?.width]),
			).toEqual([
				[23, 16, 56],
				[16, 78, 28],
				[58, 78, 28],
			]);
		});

		it('a pill is the measured arity and its padding', () => {
			expect(nodeOf(layOutTree(FORM, TEN), '$.0')?.pillWidth).toBe(22);
		});

		it('the picture is the rightmost box and the deepest row, with the margin', () => {
			const placed = layOutTree(FORM, TEN);
			expect([placed.width, placed.height]).toEqual([102, 118]);
		});

		it('one edge to each child, in order, the head’s marked', () => {
			expect(layOutTree(FORM, TEN).edges).toEqual([
				{ from: '$.0', to: '$.0.0', toHead: true, toGhost: false },
				{ from: '$.0', to: '$.0.1', toHead: false, toGhost: false },
			]);
		});

		it('nodes come a parent before its children, in the faced tree’s order', () => {
			expect(layOutTree(FORM, TEN).nodes.map((node) => node.id)).toEqual([
				'$.0',
				'$.0.0',
				'$.0.1',
			]);
		});

		it('nodes are in depth-first pre-order', () => {
			expect(layOutTree(DEEP, TEN).nodes.map((node) => node.id)).toEqual([
				'$.0',
				'$.0.0',
				'$.0.0.0',
				'$.0.1',
			]);
		});

		it('edges are in the order of their child node', () => {
			expect(layOutTree(DEEP, TEN).edges.map((edge) => edge.to)).toEqual([
				'$.0.0',
				'$.0.0.0',
				'$.0.1',
			]);
		});

		it('two roots stand side by side, a gap apart', () => {
			const placed = layOutTree([leaf('$.0'), leaf('$.1')], TEN);
			expect(placed.nodes.map((node) => node.x)).toEqual([16, 58]);
		});

		it('a later subtree starts after the earlier one at the depth below', () => {
			const second: FacedTree = [
				{ ...FORM[0], id: '$.1', children: [leaf('$.1.0'), leaf('$.1.1')] },
			];
			const placed = layOutTree([...FORM, ...second], TEN);
			expect(nodeOf(placed, '$.1.0')?.x).toBe(100);
		});
	});

	describe('boundary', () => {
		it('a later subtree’s child takes the first free place at its depth, not after the earlier subtree’s span', () => {
			const placed = layOutTree(
				[
					WIDE[0],
					{
						...FORM[0],
						id: '$.1',
						children: [
							leaf('$.1.0', { label: 'f', isHead: true }),
							leaf('$.1.1'),
						],
					},
				],
				TEN,
			);
			expect(nodeOf(placed, '$.1.0')?.x).toBe(169);
		});

		it('a parent pushed right by an earlier node at its depth shifts its children with it', () => {
			const placed = layOutTree(
				[
					WIDE[0],
					{
						...FORM[0],
						id: '$.1',
						children: [
							leaf('$.1.0', { label: 'f', isHead: true }),
							leaf('$.1.1'),
						],
					},
				],
				TEN,
			);
			expect([nodeOf(placed, '$.1')?.x, nodeOf(placed, '$.1.1')?.x]).toEqual([
				176, 211,
			]);
		});

		it('a parent pushed right shifts its children’s own children with them', () => {
			expect(nodeOf(layOutTree(SHIFTED, TEN), '$.1.0.0')?.x).toBe(162);
		});

		it('a later subtree clears the right edge a shifted subtree moved to', () => {
			// A wide child, so its parent needs no push of its own to clear the row above.
			const later: FacedTree[number] = {
				id: '$.2',
				face: face({ label: 'f', role: 'headed' }),
				children: [leaf('$.2.0', { label: 'abcdefghij' })],
			};
			expect(nodeOf(layOutTree([...SHIFTED, later], TEN), '$.2.0')?.x).toBe(
				260,
			);
		});

		it('a later subtree clears the right edge a shifted subtree moved to, at every depth under it', () => {
			const later: FacedTree[number] = {
				id: '$.2',
				face: face({ label: 'f', role: 'headed' }),
				children: [
					{
						id: '$.2.0',
						face: face({ label: 'g', role: 'headed' }),
						children: [leaf('$.2.0.0', { label: 'abcdefghijabcdefghij' })],
					},
				],
			};
			expect(nodeOf(layOutTree([...SHIFTED, later], TEN), '$.2.0.0')?.x).toBe(
				204,
			);
		});

		it('a parent wider than its children pushes them right so it stays centred', () => {
			const wide: FacedTree = [
				{
					id: '$.0',
					face: face({ label: 'abcdefghij', role: 'headed', arity: 1 }),
					children: [leaf('$.0.0', { label: 'a', isHead: true })],
				},
			];
			const placed = layOutTree(wide, TEN);
			expect([nodeOf(placed, '$.0')?.x, nodeOf(placed, '$.0.0')?.x]).toEqual([
				16, 75,
			]);
		});

		it('an empty label with a pill drops the gap before the pill', () => {
			const skeleton = {
				id: '$.0',
				face: face({ label: '', role: 'headed', arity: 2 }),
				children: [],
			};
			expect(layOutTree([skeleton], TEN).nodes[0]?.width).toBe(40);
		});

		it('a ghost takes a place, and its edge is marked as a ghost’s', () => {
			const ghosted: FacedTree = [
				{
					...FORM[0],
					children: [
						FORM[0].children[0],
						leaf('$.0~1', { label: '', role: 'ghost' }),
						FORM[0].children[1],
					],
				},
			];
			const placed = layOutTree(ghosted, TEN);
			expect([nodeOf(placed, '$.0.1')?.x, placed.edges[1]?.toGhost]).toEqual([
				94,
				true,
			]);
		});

		it('a blank with no children is placed like a leaf', () => {
			const blank = leaf('$.0', { label: '▁▁▁▁', role: 'blank' });
			expect(layOutTree([blank], TEN).nodes[0]?.x).toBe(16);
		});
	});

	describe('exception — nothing handed in is changed, nothing handed out can be', () => {
		it('the faced tree is not changed', () => {
			const before = JSON.stringify(FORM);
			layOutTree(FORM, TEN);
			expect(JSON.stringify(FORM)).toBe(before);
		});

		it('each node holds its face by reference', () => {
			expect(layOutTree(FORM, TEN).nodes[0]?.face).toBe(FORM[0]?.face);
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(layOutTree(FORM, TEN))).toBe(true);
		});

		it('the node array is frozen', () => {
			expect(Object.isFrozen(layOutTree(FORM, TEN).nodes)).toBe(true);
		});

		it('the edge array is frozen', () => {
			expect(Object.isFrozen(layOutTree(FORM, TEN).edges)).toBe(true);
		});

		it('the empty result is frozen', () => {
			expect(Object.isFrozen(layOutTree([], TEN))).toBe(true);
		});

		it('each node is frozen', () => {
			expect(Object.isFrozen(layOutTree(FORM, TEN).nodes[0])).toBe(true);
		});

		it('each edge is frozen', () => {
			expect(Object.isFrozen(layOutTree(FORM, TEN).edges[0])).toBe(true);
		});
	});
});
