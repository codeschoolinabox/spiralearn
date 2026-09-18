/**
 * @file circles — the same containment relation as `boxes`, drawn curved.
 *
 * A branch is a circle containing its children's circles; a leaf is a small
 * filled circle. The claim under test is that curved containment reads as
 * INCLUSION ("these are the parts of that") where a rectangle reads as
 * GROUPING ("these things go together") — a circle has no rows, no columns and
 * no reading direction to mistake for structure, so the only relation left on
 * screen is inside/outside.
 *
 * The packing is deterministic and one pass, bottom-up:
 *
 *   - a leaf gets a fixed radius in `skeleton` mode, and in `full` mode the
 *     radius its lexeme needs;
 *   - a branch lays its children on ONE RING, in written order, clockwise from
 *     twelve o'clock, and takes the radius that ring needs. The ring radius is
 *     the smallest R at which the children's angular widths
 *     (`2·asin(rᵢ/R)`) still fit in a turn — bisection, 60 steps, no solver;
 *   - a single child sits CONCENTRIC (R = 0), which is what makes `(((` read as
 *     four circles inside each other rather than four circles off to one side.
 *
 * It is not a Wang circle packing and does not claim to be: children of very
 * unequal size leave visible slack in the ring. Written order is preserved
 * rather than sorted by size, because in a Scheme form position IS meaning.
 *
 * As in `boxes`, `skeleton` mode is a function of shape alone — it never reads
 * `spans` or `source` — so a skeleton drawn from real text is indistinguishable
 * from a generated one, which is what `match the shape` requires. `kinds` is
 * source-derived, so it is subject to the same rule: no leaf colour in skeleton
 * mode, ever.
 *
 * THE THREE CHANNELS (rulings of 2026-09-18) land on three different properties
 * of a circle, so they stay readable as three facts: the LABEL'S HUE is the
 * leaf's kind, BOLD + a second ring is `special-form`, and the SHELL'S WASH
 * steps with nesting depth. A leaf's own disc takes the kind hue at low alpha,
 * which is what lets a skimmed eye find every string in a form at once.
 */

import type { CSSProperties, ReactNode } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { displayLeaf } from '../contract.js';
import type { Sexp, SexpPath, SpansByPath } from '../../contract.js';

const LEAF_RADIUS = 7; // the identical skeleton mark, and the floor in full mode
const SLOT_RADIUS = 9; // a blank to fill
const VOID_RADIUS = 10; // a branch with no children: `()`
const PADDING = 7; // parent's shell beyond its outermost child
const GAP = 2; // breathing room between ring neighbours
const FONT = 11;
const CHAR_WIDTH = 6.3; // ui-monospace at FONT, near enough for layout
const MAX_CHARS = 12; // longer lexemes are elided; the full text is in a tooltip
const DEPTH_CAP = 5; // past five shells the wash stops deepening

type Kind = 'seq' | 'branch' | 'leaf' | 'slot' | 'void';

type Packed = {
	readonly path: SexpPath;
	readonly kind: Kind;
	/** RULING 2 — the lexer's answer for this leaf, or `null` when there is none. */
	readonly leafKind: LeafKind | null;
	readonly depth: number;
	readonly radius: number;
	readonly label: string | null;
	readonly full: string | null;
	/** Centre relative to the parent's centre; the parent fills these in. */
	x: number;
	y: number;
	readonly children: ReadonlyArray<Packed>;
};

/**
 * The smallest ring radius on which every child still fits, by bisection.
 * A child of radius r sitting on a ring of radius R subtends `2·asin(r/R)`;
 * they all fit when those add up to no more than a full turn.
 */
const ringRadius = (radii: ReadonlyArray<number>): number => {
	if (radii.length <= 1) return 0;
	const biggest = Math.max(...radii);
	const total = radii.reduce((sum, radius) => sum + radius, 0);
	const sweep = (candidate: number): number =>
		radii.reduce((sum, radius) => sum + 2 * Math.asin(Math.min(1, radius / candidate)), 0);

	let low = biggest; // possibly too tight
	let high = total + biggest + 1; // certainly roomy: sweep ≤ π·Σr/R ≤ 2π
	if (sweep(low) <= 2 * Math.PI) return low;
	for (let step = 0; step < 60; step += 1) {
		const middle = (low + high) / 2;
		if (sweep(middle) <= 2 * Math.PI) high = middle;
		else low = middle;
	}
	return high;
};

/** Lay children out on their ring, clockwise from twelve, and return the shell radius. */
const placeOnRing = (children: ReadonlyArray<Packed>): number => {
	if (children.length === 0) return VOID_RADIUS;
	if (children.length === 1) {
		children[0]!.x = 0;
		children[0]!.y = 0;
		return children[0]!.radius + PADDING;
	}

	const padded = children.map((child) => child.radius + GAP);
	const ring = ringRadius(padded);
	const widths = padded.map((radius) => 2 * Math.asin(Math.min(1, radius / ring)));
	const slack = Math.max(0, 2 * Math.PI - widths.reduce((sum, width) => sum + width, 0));
	const share = slack / children.length;

	let angle = -Math.PI / 2; // twelve o'clock; y grows downward, so this runs clockwise
	children.forEach((child, index) => {
		const width = widths[index]! + share;
		const middle = angle + width / 2;
		child.x = ring * Math.cos(middle);
		child.y = ring * Math.sin(middle);
		angle += width;
	});

	return ring + Math.max(...children.map((child) => child.radius)) + PADDING;
};

const radiusForLabel = (label: string): number => {
	const width = label.length * CHAR_WIDTH;
	return Math.max(LEAF_RADIUS, Math.hypot(width / 2, FONT / 2) + 2.5);
};

const leafText = (
	sexp: string,
	path: SexpPath,
	spans: SpansByPath | null,
	source: string | null,
): string => {
	const span = spans?.[path];
	if (!span || source === null) return sexp;
	const text = source.slice(span.start, span.end);
	return text === '' ? sexp : text;
};

const pack = (
	sexp: Sexp,
	path: SexpPath,
	properties: ViewProperties,
	depth: number,
): Packed => {
	const { spans, source, mode, blanks, expandAbbreviations, kinds } = properties;
	const empty: ReadonlyArray<Packed> = [];
	const level = Math.min(depth, DEPTH_CAP);

	if (blanks.has(path)) {
		return {
			path, kind: 'slot', leafKind: null, depth: level, radius: SLOT_RADIUS,
			label: null, full: null, x: 0, y: 0, children: empty,
		};
	}

	if (typeof sexp === 'string') {
		if (mode === 'skeleton') {
			// No lexeme, and no kind either: a hue is lexical information, and a
			// skeleton from real source must be indistinguishable from a generated one.
			return {
				path, kind: 'leaf', leafKind: null, depth: level, radius: LEAF_RADIUS,
				label: null, full: null, x: 0, y: 0, children: empty,
			};
		}
		// RULING 1 — expand through `displayLeaf` BEFORE measuring, or `quote`
		// would be drawn at the radius `'` asked for and spill out of its disc.
		const text = displayLeaf(
			leafText(sexp, path, spans, source),
			expandAbbreviations,
		).replace(/\s+/g, ' ');
		const label = text.length > MAX_CHARS ? text.slice(0, MAX_CHARS - 1) + '…' : text;
		return {
			path,
			kind: 'leaf',
			// RULING 2 — from the lexer or not at all. `kinds` is empty for a
			// synthetic tree, and then every leaf is neutral.
			leafKind: kinds?.get(path) ?? null,
			depth: level,
			radius: radiusForLabel(label),
			label,
			full: text,
			x: 0,
			y: 0,
			children: empty,
		};
	}

	const children = sexp.map((child, index) =>
		pack(child, path + '.' + index, properties, depth + 1),
	);
	const radius = placeOnRing(children);
	return {
		path,
		kind: children.length === 0 ? 'void' : 'branch',
		leafKind: null,
		depth: level,
		radius,
		label: null,
		full: null,
		x: 0,
		y: 0,
		children,
	};
};

const Circles = (properties: ViewProperties) => {
	const { tree, failures, marked, hovered, selected, onHover, onSelect } = properties;

	const causes = [...new Set(failures.map((failure) => failure.cause))];

	if (tree.length === 0) {
		return (
			<span className="view-circles">
				<style>{STYLE}</style>
				<span className="empty">
					<svg width={60} height={60} viewBox="0 0 60 60" role="img" aria-label="empty sequence">
						<circle className="seq" cx={30} cy={30} r={26} />
					</svg>
					<span className="note">
						An empty circle — no forms at all. Nothing here opened a bracket that stayed open.
						{causes.length > 0 ? ` (${causes.join(' · ')})` : ''}
					</span>
				</span>
			</span>
		);
	}

	const forms = tree.map((sexp, index) => pack(sexp, '$.' + index, properties, 0));
	const radius = placeOnRing(forms);
	const size = Math.ceil(radius * 2) + 2;

	const draw = (node: Packed, centreX: number, centreY: number): ReactNode => {
		const mark = marked.get(node.path);
		const classes = [
			'node',
			node.kind,
			node.label === null ? '' : 'lex',
			node.leafKind ? 'k k-' + node.leafKind : '',
			hovered === node.path ? 'hovered' : '',
			selected === node.path ? 'selected' : '',
			mark ? `mark-${mark}` : '',
		]
			.filter(Boolean)
			.join(' ');

		return (
			<g
				key={node.path}
				className={classes}
				style={{ '--d': node.depth } as CSSProperties}
				onMouseOver={(event) => {
					event.stopPropagation();
					onHover(node.path);
				}}
				onClick={(event) => {
					event.stopPropagation();
					onSelect(node.path);
				}}
			>
				{node.full !== null && node.full !== node.label ? <title>{node.full}</title> : null}
				<circle cx={centreX} cy={centreY} r={node.radius} />
				{node.label === null ? null : (
					<text x={centreX} y={centreY} textAnchor="middle" dominantBaseline="central">
						{node.label}
					</text>
				)}
				{node.children.map((child) => draw(child, centreX + child.x, centreY + child.y))}
			</g>
		);
	};

	return (
		<span className="view-circles" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>
			<svg
				width={size}
				height={size}
				viewBox={`0 0 ${size} ${size}`}
				role="img"
				aria-label="the tree as nested circles"
			>
				<circle className="seq" cx={size / 2} cy={size / 2} r={radius} />
				{forms.map((form) => draw(form, size / 2 + form.x, size / 2 + form.y))}
			</svg>
		</span>
	);
};

/**
 * ONE RAMP, three channels.
 *
 * `--ramp-h` is the only hue in the file and `--ramp-step` the only interval: a
 * kind's hue is `anchor + index × step`, so this cannot drift into a hand-picked
 * palette. `symbol` sits off the ramp at saturation 0 — it is the commonest leaf
 * and colouring it would make every disc shout at once.
 *
 * The channels are deliberately on different properties of the same circle:
 * FILL+TEXT HUE is the kind, the STROKE and the bold label are `special-form`,
 * and the SHELL WASH — a neutral grey alpha, identical on white and on black —
 * is depth.
 */
const STYLE = `
.view-circles {
	--ramp-h: 265; --ramp-step: 40; --ramp-s: 58%;
	--ink-l: 34%; --depth-l: 7%; --depth-a: .035;
	display: inline-flex; flex-direction: column; gap: .5rem;
	font: 13px/1.4 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
	.view-circles { --ramp-s: 70%; --ink-l: 74%; --depth-l: -7%; --depth-a: .05; }
}
.view-circles svg { max-width: 100%; height: auto; overflow: visible; }
.view-circles circle { fill: #80808014; stroke: #8886; stroke-width: 1; }
.view-circles .seq { fill: none; stroke: #8888; stroke-dasharray: 4 3; }
.view-circles .void > circle { fill: none; stroke-dasharray: 3 3; opacity: .55; }

/* CHANNEL 3 — depth, as a neutral wash one step deeper per level of nesting. */
.view-circles .branch > circle {
	fill: rgb(128 128 128 / calc(.045 + var(--depth-a) * var(--d, 0)));
}

.view-circles .leaf > circle { fill: currentColor; fill-opacity: .5; stroke: none; }
.view-circles .leaf > text { fill: currentColor; font: 11px/1 ui-monospace, monospace; }
.view-circles .leaf.lex > circle { fill-opacity: .12; stroke: #8886; }

/* CHANNELS 1 + 2 — hue is the kind, ring + bold is the special form. */
.view-circles .k {
	--ink: hsl(
		calc(var(--ramp-h) + var(--k, 0) * var(--ramp-step))
		var(--k-s, var(--ramp-s))
		calc(var(--ink-l) + var(--depth-l) * var(--d, 0))
	);
}
.view-circles .k > text { fill: var(--ink); }
.view-circles .k.lex > circle { fill: var(--ink); fill-opacity: .14; stroke: var(--ink); stroke-opacity: .4; }
.view-circles .k-symbol { --k-s: 0%; }
.view-circles .k-special-form { --k: 0; }
.view-circles .k-special-form > text { font-weight: 700; text-decoration: underline; }
.view-circles .k-special-form.lex > circle { stroke-opacity: 1; stroke-width: 1.8; }
.view-circles .k-integer { --k: 1; }
.view-circles .k-decimal { --k: 2; }
.view-circles .k-string { --k: 3; }
.view-circles .k-boolean { --k: 4; }
.view-circles .k-abbreviation { --k: 5; }
.view-circles .k-dot { --k: 6; }
.view-circles .k-unknown { --k: 7; --k-s: 26%; }
.view-circles .slot > circle { fill: none; stroke: currentColor; stroke-dasharray: 3 3; opacity: .6; }
.view-circles .node { cursor: pointer; }
.view-circles .node:hover > circle { stroke: currentColor; }
.view-circles .hovered > circle { stroke: currentColor; stroke-width: 1.5; }
.view-circles .leaf.hovered > circle { fill-opacity: .9; }
.view-circles .k.lex.hovered > circle { fill-opacity: .3; }
.view-circles .selected > circle { stroke: currentColor; stroke-width: 2.5; }
.view-circles .mark-target > circle { stroke: currentColor; stroke-width: 1.5; stroke-dasharray: 4 3; }
.view-circles .mark-right > circle { stroke: #22aa88; stroke-width: 2; fill: #22aa8826; }
.view-circles .mark-right.leaf > circle { fill: #22aa88; fill-opacity: 1; }
.view-circles .mark-wrong > circle { stroke: #dd5555; stroke-width: 2; fill: #dd555522; }
.view-circles .mark-wrong.leaf > circle { fill: #dd5555; fill-opacity: 1; }
.view-circles .mark-dim { opacity: .3; }
.view-circles .empty { display: inline-flex; align-items: center; gap: .6rem; max-width: 34rem; }
.view-circles .note { opacity: .7; font-size: 12px; }
`;

const view: View = {
	id: 'circles',
	label: 'circles',
	blurb: 'Nesting as inclusion: each form a circle packing the circles of its parts.',
	needsSource: false,
	render: Circles,
};

export default view;
