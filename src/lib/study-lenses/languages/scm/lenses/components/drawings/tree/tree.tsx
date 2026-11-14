import type { CSSProperties, KeyboardEvent, ReactElement } from 'react';
import React, { useLayoutEffect, useRef, useState } from 'react';

import type { SexpPath } from '../../../../lib/skimming/types.js';
import type DrawingProperties from '../types/drawing-properties.js';

import faceTree from './face-tree.js';
import layOutTree from './lay-out-tree.js';
import rootTree from './root-tree.js';
import './tree.css';
import type Measure from './types/measure.js';
import type PlacedTree from './types/placed-tree.js';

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
export default function Tree(properties: DrawingProperties): ReactElement {
	const { onHover, onSelect } = properties;
	const [widths, setWidths] = useState<ReadonlyMap<string, number>>(
		() => new Map(),
	);
	const measuredProbes = useRef<string | null>(null);
	const svg = useRef<SVGSVGElement>(null);

	const placed = layOutTree(
		faceTree(rootTree(properties.tree, properties.focus), {
			mode: properties.mode,
			annotations: properties.annotations,
			kinds: properties.kinds,
			expandAbbreviations: properties.expandAbbreviations,
			hovered: properties.hovered,
			selected: properties.selected,
		}),
		measureWith(widths),
	);
	const probeLabels = probeLabelsOf(placed);
	const probeKey = JSON.stringify(probeLabels);

	useLayoutEffect(measureProbes);

	function measureProbes(): void {
		if (measuredProbes.current === probeKey) {
			return;
		}
		measuredProbes.current = probeKey;
		const texts = Array.from(
			svg.current?.querySelectorAll('g.probe > text.label') ?? [],
		);
		const found = texts
			.map((text, index): [string, number] => [
				probeLabels[index],
				text.getBoundingClientRect().width,
			])
			.filter(
				([label, width]) =>
					width > 0 && Math.abs(width - (widths.get(label) ?? 0)) > 0.05,
			);
		if (found.length > 0) {
			setWidths(new Map(Array.from(widths).concat(found)));
		}
	}

	if (placed.nodes.length === 0) {
		return <p className="scm-tree-empty">no forms</p>;
	}
	const byId = Object.fromEntries(placed.nodes.map((node) => [node.id, node]));
	const hasChildren = new Set(placed.edges.map((edge) => edge.from));
	const isActive = placed.nodes.some(
		(node) => node.face.hovered !== null || node.face.selected !== null,
	);

	return (
		<svg
			ref={svg}
			className={isActive ? 'scm-tree has-active' : 'scm-tree'}
			width={placed.width}
			height={placed.height}
			viewBox={`0 0 ${placed.width} ${placed.height}`}
			onMouseLeave={() => onHover(null)}
		>
			<g className="probe" visibility="hidden" aria-hidden="true">
				{probeLabels.map((label) => (
					<text key={label} className="label">
						{label}
					</text>
				))}
			</g>
			<g className="edges">
				{placed.nodes
					.filter((node) => hasChildren.has(node.id))
					.map((node) => (
						<circle
							key={node.id}
							className="pip"
							cx={node.x + node.width / 2}
							cy={node.y + NODE_HEIGHT}
							r={2}
						/>
					))}
				{placed.edges.map((edge) => (
					<EdgeLine key={`${edge.from}>${edge.to}`} edge={edge} byId={byId} />
				))}
			</g>
			<g className="nodes">
				{placed.nodes.map((node) => (
					<NodeBox
						key={node.id}
						node={node}
						onHover={onHover}
						onSelect={onSelect}
					/>
				))}
			</g>
		</svg>
	);
}

const NODE_HEIGHT = 24;
const STAND_IN_WIDTH = 7.25;
const PAD = 9;

type Placed = PlacedTree['nodes'][number];
type Face = Placed['face'];

function measureWith(widths: ReadonlyMap<string, number>): Measure {
	return function measure(label) {
		const stored = widths.get(label) ?? 0;
		return stored > 0 ? stored : STAND_IN_WIDTH * Array.from(label).length;
	};
}

function probeLabelsOf(placed: PlacedTree): string[] {
	const labels = placed.nodes.flatMap((node) => [
		node.face.label,
		node.face.arity === null ? '' : String(node.face.arity),
	]);
	return Array.from(new Set(labels.filter((label) => label !== '')));
}

function edgeClass(
	edge: PlacedTree['edges'][number],
	from: Face,
	to: Face,
): string {
	const isLit =
		(from.hovered !== null && to.hovered !== null) ||
		(from.selected !== null && to.selected !== null);
	return [
		'edge',
		edge.toHead ? 'head' : '',
		edge.toGhost ? 'ghost' : '',
		isLit ? 'lit' : '',
	]
		.filter((name) => name !== '')
		.join(' ');
}

function edgePath(from: Placed, to: Placed): string {
	const px = from.x + from.width / 2;
	const py = from.y + NODE_HEIGHT;
	const cx = to.x + to.width / 2;
	const cy = to.y;
	const my = (py + cy) / 2;
	return `M ${px} ${py} C ${px} ${my}, ${cx} ${my}, ${cx} ${cy}`;
}

function nodeClass(face: Face): string {
	return [
		'node',
		`role-${face.role}`,
		face.lexical === null ? '' : `k-${face.lexical}`,
		face.special ? 'special' : '',
		face.mark === null ? '' : `mark-${face.mark}`,
		face.hovered === null ? '' : `hovered-${face.hovered}`,
		face.selected === null ? '' : `selected-${face.selected}`,
	]
		.filter((name) => name !== '')
		.join(' ');
}

function selectOnKey(
	event: KeyboardEvent<SVGGElement>,
	id: SexpPath,
	onSelect: DrawingProperties['onSelect'],
): void {
	if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault();
		onSelect(id);
	}
}

function selectOnClick(
	event: React.MouseEvent,
	id: SexpPath,
	onSelect: DrawingProperties['onSelect'],
): void {
	event.stopPropagation();
	onSelect(id);
}

type EdgeLineProperties = {
	readonly edge: PlacedTree['edges'][number];
	readonly byId: Readonly<Record<string, Placed>>;
};

function EdgeLine({ edge, byId }: EdgeLineProperties): ReactElement {
	const from = byId[edge.from];
	const to = byId[edge.to];
	return (
		<path
			className={edgeClass(edge, from.face, to.face)}
			d={edgePath(from, to)}
		/>
	);
}

type NodeBoxProperties = {
	readonly node: Placed;
	readonly onHover: DrawingProperties['onHover'];
	readonly onSelect: DrawingProperties['onSelect'];
};

function NodeBox({ node, onHover, onSelect }: NodeBoxProperties): ReactElement {
	const { id, face, width, pillWidth } = node;
	const wash = { '--d': String(face.wash) } as CSSProperties;
	const pointing =
		face.role === 'ghost'
			? {}
			: {
					tabIndex: 0,
					onMouseEnter: () => onHover(id),
					onClick: (event: React.MouseEvent) =>
						selectOnClick(event, id, onSelect),
					onFocus: () => onHover(id),
					onBlur: () => onHover(null),
					onKeyDown: (event: KeyboardEvent<SVGGElement>) =>
						selectOnKey(event, id, onSelect),
				};
	const pillX = width - PAD - pillWidth;
	return (
		<g
			className={nodeClass(face)}
			data-id={id}
			transform={`translate(${node.x} ${node.y})`}
			style={wash}
			{...pointing}
		>
			<rect className="box" width={width} height={NODE_HEIGHT} rx={7} />
			{face.arity === null ? (
				face.label !== '' && (
					<text className="label" x={width / 2} y={12} textAnchor="middle">
						{face.label}
					</text>
				)
			) : (
				<>
					{face.label !== '' && (
						<text className="label" x={PAD} y={12}>
							{face.label}
						</text>
					)}
					<rect
						className="arity"
						x={pillX}
						y={5}
						width={pillWidth}
						height={14}
						rx={7}
					/>
					<text
						className="arity-n"
						x={pillX + pillWidth / 2}
						y={12}
						textAnchor="middle"
					>
						{face.arity}
					</text>
				</>
			)}
		</g>
	);
}
