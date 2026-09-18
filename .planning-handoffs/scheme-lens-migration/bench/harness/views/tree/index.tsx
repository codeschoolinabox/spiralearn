/**
 * @file The node-link tree — boxes and edges, hand-rolled SVG.
 *
 * Extracted from `protos/tree-render--proto-1`, which drew this picture inside
 * its own two-pane chrome. The layout and the drawing were the good part; the
 * panes, the source text, the failure list and the difficulty-driven folding
 * were the EXERCISE, and stayed behind. What is left here takes `tree` and
 * nothing it cannot do without.
 *
 * Layout is first-fit-by-depth with midpoint centring: Reingold–Tilford with
 * the hard part (subtree contour threading) traded for a per-depth high-water
 * mark. Correct, ~40 lines, and good enough for a SICP-sized form.
 *
 * FIXED IN THE EXTRACTION: the proto guessed every label's width at a flat
 * 7.25px per character, so any label that was not plain ASCII monospace — the
 * newline glyph, an ellipsis, the anonymous-head bracket pair — clipped out of
 * its box. Labels are now MEASURED with a hidden probe
 * (`getBoundingClientRect`) in the same font the SVG text uses; the old
 * constant survives only as the server-render fallback, where there is no
 * layout engine to ask.
 *
 * DROPPED IN THE EXTRACTION, THEN RESTORED FROM A BETTER SOURCE: the proto's
 * `leafKind` regex guessed `str` / `num` / `bool` / `sym` from a leaf's text, and
 * was deleted on the retirement ruling — inventing a lexical classification is
 * exactly what `retired/tree-render--proto-2` died for. The ruling of 2026-09-18
 * restores the CAPABILITY without the mistake: the colours now come from `kinds`,
 * which is `scan`'s own answer for the same characters, and when there is no
 * source to scan (`kinds` empty) this view colours nothing rather than guessing.
 *
 * THE THREE CHANNELS, kept on three properties so they read as three facts:
 *   hue of the label  → the leaf's kind, from `kinds`
 *   underline         → `special-form`. NOT bold and NOT italic: every label here
 *                       is width-MEASURED by the hidden probe in the normal face,
 *                       and a heavier or slanted glyph run would be wider than
 *                       what was measured — the clipping bug the extraction fixed.
 *                       An underline changes no advance width.
 *   fill of the box   → nesting depth, one step per level.
 */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { CSSProperties } from 'react';

import type { LeafKind, View, ViewProperties, ViewMode } from '../contract.js';
import { displayLeaf, sexpAt } from '../contract.js';
import type { Sexp, SexpPath, SexpSequence, SpansByPath } from '../../contract.js';

// ─── focus ────────────────────────────────────────────────────────────────────

/**
 * WHAT `focus` MEANS HERE: the focused sexp becomes the tree's ROOT — it is
 * placed at depth 0, at the top of the canvas, and nothing above or beside it is
 * drawn. This is the channel `tree-render` lost when its drawing moved out of
 * the proto: the proto could scroll a path into view, and the view could not,
 * because the view has no idea which node the exercise cares about. Now it does.
 *
 * PATHS STAY REAL. The recursion is re-ROOTED, not re-indexed: it starts at
 * `(sexpAt(tree, focus), focus)` and appends from there, so every path this view
 * emits still addresses the whole tree and `blanks`, `marked`, `hovered`,
 * `selected` and `onSelect` keep working across a focus change. Building a fresh
 * `[sexp]` sequence would have renumbered everything to `$.0…` and broken all
 * five silently.
 *
 * DEPTH REBASES TO 0, so the box wash reads the depth of THIS picture. Where the
 * focus itself sits is the breadcrumb's job, and duplicating it here would be
 * the chrome this wave exists to delete.
 */
type Root = readonly [Sexp, SexpPath];

type Rooted = {
	readonly roots: ReadonlyArray<Root>;
	/** The focus actually in force, or `null` when the whole tree is drawn. */
	readonly at: SexpPath | null;
	/** A focus was asked for and is not in this tree. */
	readonly missed: boolean;
};

const wholeOf = (tree: SexpSequence): ReadonlyArray<Root> =>
	tree.map((sexp, index) => [sexp, '$.' + index] as const);

/**
 * Resolve `focus` against `tree`. A path that misses — stale, from another
 * tree, or naming a node a generated distractor never had — draws the WHOLE
 * picture and says so. Leniency is the house rule; it binds the view contract
 * as much as it binds `skim`.
 */
const rootsOf = (tree: SexpSequence, focus: SexpPath | null | undefined): Rooted => {
	// `undefined`, not just `null`. MEASURED: three protos predate `focus` and
	// forward only the properties they knew about, so a view rendered through
	// them receives no `focus` key at all. In the browser `withRulings`
	// normalises it; rendered directly — which is what the gate does — it
	// arrives `undefined`, and treating that as a path threw in EVERY view in
	// the family at once. A view may not crash because a caller stayed silent.
	if (focus === null || focus === undefined) {
		return { roots: wholeOf(tree), at: null, missed: false };
	}
	const sexp = sexpAt(tree, focus);
	if (sexp === undefined) return { roots: wholeOf(tree), at: null, missed: true };
	return { roots: [[sexp, focus] as const], at: focus, missed: false };
};

/** Nodes in a subtree, counting itself. What the context strip counts. */
const countNodes = (sexp: Sexp): number =>
	typeof sexp === 'string'
		? 1
		: sexp.reduce((total: number, child) => total + countNodes(child), 1);

/** The path one step out, or `null` at a top-level form. */
const parentOf = (path: SexpPath): SexpPath | null => {
	const cut = path.lastIndexOf('.');
	const up = path.slice(0, cut);
	return cut < 0 || up === '$' ? null : (up as SexpPath);
};

// ─── Geometry ─────────────────────────────────────────────────────────────────

/** Server-render fallback only. In a browser every label is measured. */
const CHAR_W = 7.25;
const NODE_H = 24;
const ROW = 62; // vertical pitch between depths
const GAP = 14; // minimum horizontal gap between two nodes at the same depth
const PAD_X = 9;
const CHIP_GAP = 6;
const MARGIN = 16;
const MAX_LABEL = 18;
const MAX_HEAD = 14;
const DEPTH_CAP = 5; // the box wash stops deepening here

const NEWLINE_GLYPH = '␊';
const TAB_GLYPH = '␉';

const show = (text: string): string =>
	text.replace(/\r/g, '').replace(/\n/g, NEWLINE_GLYPH).replace(/\t/g, TAB_GLYPH);

const shorten = (text: string, limit: number): string =>
	text.length <= limit ? text : text.slice(0, limit - 1) + '…';

// ─── What a node looks like, before it is placed ──────────────────────────────

/** Structural only. Nothing here is a guess about what a lexeme *means*. */
type Role = 'leaf' | 'head' | 'anon' | 'empty' | 'blank';

type Face = {
	readonly kind: 'leaf' | 'branch';
	readonly label: string;
	/**
	 * The LEXER's kind for the lexeme written on this node — a leaf's own, or,
	 * for a branch, its head child's, because the head is what the box says.
	 * `null` whenever there is nothing to colour honestly.
	 */
	readonly leafKind: LeafKind | null;
	readonly role: Role;
	readonly arity: number;
	/** Draw no children: a leaf, an empty list, or a blanked slot. */
	readonly terminal: boolean;
	readonly showChip: boolean;
};

type Text = (path: SexpPath, fallback: string) => string;
/** `null` wherever a kind may not be shown, or is not known. */
type Kind = (path: SexpPath) => LeafKind | null;

const faceOf = (
	sexp: Sexp,
	path: SexpPath,
	mode: ViewMode,
	blanks: ReadonlySet<SexpPath>,
	text: Text,
	kindOf: Kind,
): Face => {
	// A slot shows nothing about what fills it — not its text, not its arity,
	// and not its kind, which would give the answer away by colour.
	if (blanks.has(path)) {
		return {
			kind: typeof sexp === 'string' ? 'leaf' : 'branch',
			label: '▁',
			leafKind: null,
			role: 'blank',
			arity: 0,
			terminal: true,
			showChip: false,
		};
	}

	if (typeof sexp === 'string') {
		return {
			kind: 'leaf',
			label: mode === 'skeleton' ? '•' : shorten(show(text(path, sexp)), MAX_LABEL),
			leafKind: kindOf(path),
			role: 'leaf',
			arity: 0,
			terminal: true,
			showChip: false,
		};
	}

	if (sexp.length === 0) {
		return {
			kind: 'branch', label: '()', leafKind: null, role: 'empty',
			arity: 0, terminal: true, showChip: false,
		};
	}

	const head = typeof sexp[0] === 'string' ? (sexp[0] as string) : null;
	/**
	 * FOUND WHILE WIRING THE KIND CHANNEL: this box draws its HEAD CHILD's
	 * lexeme, so when that child is the blank, the box was printing the answer
	 * the slot is hiding — and would now have printed its colour too. A blanked
	 * head is drawn as a slot here as well.
	 */
	const headBlanked = head !== null && blanks.has(path + '.0');
	return {
		kind: 'branch',
		// In skeleton mode a head label would leak a lexeme, so the arity chip
		// carries the whole story: this is a form of n.
		label:
			mode === 'skeleton'
				? ''
				: head === null
					? '⟨ ⟩'
					: headBlanked
						? '▁'
						: shorten(show(text(path + '.0', head)), MAX_HEAD),
		// The box wears the HEAD's kind, which is where `special-form` lives:
		// `classifyLeaves` marks `define` in `(define …)` and not in `(list define)`.
		leafKind: head === null || headBlanked ? null : kindOf(path + '.0'),
		role: head === null ? 'anon' : 'head',
		arity: sexp.length,
		terminal: false,
		showChip: true,
	};
};

const facesOf = (
	roots: ReadonlyArray<Root>,
	mode: ViewMode,
	blanks: ReadonlySet<SexpPath>,
	text: Text,
	kindOf: Kind,
): ReadonlyMap<SexpPath, Face> => {
	const faces = new Map<SexpPath, Face>();
	const step = (sexp: Sexp, path: SexpPath): void => {
		const face = faceOf(sexp, path, mode, blanks, text, kindOf);
		faces.set(path, face);
		if (face.terminal || typeof sexp === 'string') return;
		sexp.forEach((child, index) => step(child, path + '.' + index));
	};
	for (const [sexp, path] of roots) step(sexp, path);
	return faces;
};

// ─── Layout ───────────────────────────────────────────────────────────────────

type Drawn = {
	path: SexpPath;
	depth: number;
	x: number;
	y: number;
	w: number;
	chip: number;
	face: Face;
};

type Edge = { readonly from: Drawn; readonly to: Drawn; readonly head: boolean };

type Measure = (label: string) => number;

const layout = (
	roots: ReadonlyArray<Root>,
	faces: ReadonlyMap<SexpPath, Face>,
	measure: Measure,
): { nodes: Drawn[]; edges: Edge[] } => {
	const nodes: Drawn[] = [];
	const edges: Edge[] = [];
	const nextFree: number[] = []; // per-depth high-water mark

	const chipOf = (face: Face) => (face.showChip ? measure(String(face.arity)) + 12 : 0);

	const widthOf = (face: Face, chip: number): number => {
		const label = measure(face.label);
		if (!face.showChip) return Math.max(22, PAD_X * 2 + label);
		return Math.max(30, PAD_X * 2 + label + (face.label ? CHIP_GAP : 0) + chip);
	};

	const bump = (node: Drawn) => {
		nextFree[node.depth] = Math.max(nextFree[node.depth] ?? 0, node.x + node.w + GAP);
	};

	const place = (sexp: Sexp, path: SexpPath, depth: number): { node: Drawn; own: Drawn[] } => {
		const face = faces.get(path)!;
		const chip = chipOf(face);
		const w = widthOf(face, chip);

		if (face.terminal || typeof sexp === 'string') {
			const node: Drawn = { path, depth, x: nextFree[depth] ?? 0, y: depth * ROW, w, chip, face };
			nodes.push(node);
			bump(node);
			return { node, own: [node] };
		}

		const kids = sexp.map((child, index) => place(child, path + '.' + index, depth + 1));
		const subtree = kids.flatMap((kid) => kid.own);
		const first = kids[0]!.node;
		const last = kids[kids.length - 1]!.node;
		const centred = (first.x + first.w / 2 + last.x + last.w / 2) / 2 - w / 2;
		const floor = nextFree[depth] ?? 0;
		const x = Math.max(centred, floor);

		if (x > centred) {
			const shift = x - centred;
			for (const child of subtree) child.x += shift;
			for (const child of subtree) bump(child);
		}

		const node: Drawn = { path, depth, x, y: depth * ROW, w, chip, face };
		nodes.push(node);
		bump(node);
		for (const [index, kid] of kids.entries()) {
			edges.push({ from: node, to: kid.node, head: index === 0 });
		}
		return { node, own: [...subtree, node] };
	};

	// Under focus there is exactly one root and it sits at depth 0: the focused
	// form IS the tree, not a highlighted node inside a bigger one.
	for (const [sexp, path] of roots) place(sexp, path, 0);
	return { nodes, edges };
};

// ─── The view ─────────────────────────────────────────────────────────────────

const Tree = ({
	tree,
	spans,
	source,
	failures,
	mode,
	blanks,
	marked,
	hovered,
	selected,
	onHover,
	onSelect,
	expandAbbreviations,
	kinds,
	focus,
	projection,
}: ViewProperties) => {
	const [zoom, setZoom] = useState<number | null>(null); // null = fit
	const [paneWidth, setPaneWidth] = useState(720);
	const [measuredAt, setMeasuredAt] = useState(0);

	const canvas = useRef<HTMLDivElement | null>(null);
	const probe = useRef<HTMLDivElement | null>(null);
	const widths = useRef(new Map<string, number>());

	const rooted = useMemo(() => rootsOf(tree, focus), [tree, focus]);

	const incoming = hovered ?? selected;
	/**
	 * A HOVER OR SELECTION OUTSIDE THE FOCUS IS NOT AN ACTIVE NODE.
	 *
	 * `has-active` dims every node that is not the active one or its kin. When
	 * the exercise's selection lives outside the drawn subtree, nothing matches
	 * and the whole picture greys out for a node the learner cannot even see.
	 * Found by rendering a focus and a selection on different branches.
	 */
	const active =
		incoming === null || rooted.at === null
			? incoming
			: incoming === rooted.at || incoming.startsWith(rooted.at + '.')
				? incoming
				: null;

	// `spans` and `source` are both optional: a generated skeleton has neither,
	// and then a leaf's own string is the only text there is.
	// RULING 1 is applied HERE, once, so no call site can forget it: every label
	// this view draws is `displayLeaf`'d on the way out of the span lookup.
	const text = useMemo<Text>(() => {
		const table: SpansByPath | null = spans;
		if (table === null || source === null) {
			return (_path, fallback) => displayLeaf(fallback, expandAbbreviations);
		}
		return (path, fallback) => {
			const span = table[path];
			return displayLeaf(span ? source.slice(span.start, span.end) : fallback, expandAbbreviations);
		};
	}, [spans, source, expandAbbreviations]);

	/**
	 * RULING 2 — the kinds come from `scan` or they do not come at all. Skeleton
	 * mode gets none (a hue is lexical information and would leak through a mode
	 * whose whole point is that no lexeme does), and `kinds` is EMPTY for a
	 * synthetic tree, which degrades to structure-only colouring on its own.
	 */
	const kindOf = useMemo<Kind>(
		() => (mode === 'skeleton' ? () => null : (path) => kinds?.get(path) ?? null),
		[mode, kinds],
	);

	const faces = useMemo(
		() => facesOf(rooted.roots, mode, blanks, text, kindOf),
		[rooted, mode, blanks, text, kindOf],
	);

	const labels = useMemo(() => {
		const set = new Set<string>();
		for (const face of faces.values()) {
			if (face.label) set.add(face.label);
			if (face.showChip) set.add(String(face.arity));
		}
		return [...set];
	}, [faces]);

	const labelKey = labels.join('\0');

	// THE MEASUREMENT. One hidden span per distinct label, in the same font the
	// SVG uses, measured once per label set. Only bump state when something
	// actually changed, or this loops for ever.
	useLayoutEffect(() => {
		const host = probe.current;
		if (!host) return;
		let changed = false;
		for (const child of Array.from(host.children)) {
			const element = child as HTMLElement;
			const label = element.dataset.label;
			if (label === undefined) continue;
			const width = element.getBoundingClientRect().width;
			const previous = widths.current.get(label);
			if (width > 0 && (previous === undefined || Math.abs(previous - width) > 0.05)) {
				widths.current.set(label, width);
				changed = true;
			}
		}
		if (changed) setMeasuredAt((count) => count + 1);
	}, [labelKey]);

	const { nodes, edges } = useMemo(
		() => layout(rooted.roots, faces, (label) => widths.current.get(label) ?? label.length * CHAR_W),
		// `measuredAt` is the signal that `widths` changed under the ref.
		[rooted, faces, measuredAt],
	);

	useLayoutEffect(() => {
		const host = canvas.current;
		if (!host) return;
		const observer = new ResizeObserver((entries) => {
			const box = entries[0]?.contentRect;
			if (box) setPaneWidth(box.width);
		});
		observer.observe(host);
		setPaneWidth(host.clientWidth);
		return () => observer.disconnect();
	}, [nodes.length === 0]);

	const bounds = useMemo(() => {
		if (nodes.length === 0) return { x: 0, y: 0, w: 1, h: 1 };
		let left = Infinity;
		let right = -Infinity;
		let bottom = -Infinity;
		for (const node of nodes) {
			left = Math.min(left, node.x);
			right = Math.max(right, node.x + node.w);
			bottom = Math.max(bottom, node.y + NODE_H);
		}
		return { x: left - MARGIN, y: -MARGIN, w: right - left + MARGIN * 2, h: bottom + MARGIN * 2 };
	}, [nodes]);

	const fit = Math.max(0.25, Math.min(1, (paneWidth - 8) / bounds.w));
	const scale = zoom ?? fit;

	const relation = (path: SexpPath): string => {
		if (!active) return '';
		if (path === active) return ' is-active';
		if (active.startsWith(path + '.')) return ' is-ancestor';
		if (path.startsWith(active + '.')) return ' is-descendant';
		return '';
	};

	const causes = useMemo(() => {
		const counts = new Map<string, number>();
		for (const failure of failures) counts.set(failure.cause, (counts.get(failure.cause) ?? 0) + 1);
		return [...counts.entries()];
	}, [failures]);

	/**
	 * THE CONTEXT STRIP — shown only when there is something to say.
	 *
	 * Which PROJECTION is on screen, and, under focus, HOW MUCH IS NOT DRAWN,
	 * plus the two ways back out.
	 *
	 * The remainder is reported as a COUNT, not as a stub of the parent. A ghost
	 * node above the root was the obvious alternative and it is wrong here: every
	 * box in this picture is a form, an edge means "element of", and a half-drawn
	 * ancestor would be a form that is not there, wearing an edge that means
	 * something it does not mean. The count says the same thing and cannot be
	 * misread as part of the tree.
	 *
	 * THE WAY OUT GOES THROUGH `onSelect`, because that is the only channel the
	 * contract gives a view — there is no `onFocus`, and the exercise owns the
	 * focus. So these are REQUESTS: the drawing changes when `focus` comes back
	 * changed, and an exercise that does not follow selection simply does not
	 * move. They are rendered only when a focus is already in force, which is
	 * proof the exercise drives one.
	 */
	const shown = rooted.at === null ? null : countNodes(rooted.roots[0]![0]);
	const total = tree.reduce((sum: number, sexp) => sum + countNodes(sexp), 0);
	const up = rooted.at === null ? null : parentOf(rooted.at);
	const strip =
		projection !== 'cons' && rooted.at === null && !rooted.missed ? null : (
			<div className="ctx">
				{projection === 'cons' ? <span className="proj">cons cells</span> : null}
				{rooted.missed ? (
					<span className="miss">that focus is not in this tree — drawing all of it</span>
				) : shown === null ? null : (
					<>
						<span className="count">
							showing {shown} of {total} nodes
						</span>
						{up === null ? null : (
							<button type="button" onClick={() => onSelect(up)} title="draw the form around this one">
								↑ out
							</button>
						)}
						<button type="button" onClick={() => onSelect(null)} title="draw the whole source again">
							all
						</button>
					</>
				)}
			</div>
		);

	return (
		<div className="view-tree">
			<style>{STYLE}</style>

			{/* The measuring tape. Laid out, never painted. */}
			<div className="probe" aria-hidden="true" ref={probe}>
				{labels.map((label) => (
					<span key={label} data-label={label}>
						{label}
					</span>
				))}
			</div>

			{strip}

			{nodes.length === 0 ? (
				<div className="empty">
					<p className="big">no forms</p>
					<p>
						This tree is empty — there is no shape to draw. That is an answer, not a
						crash: <code>skim</code> is lenient and hands back whatever it reached.
					</p>
					{causes.length > 0 && (
						<ul>
							{causes.map(([cause, count]) => (
								<li key={cause}>
									<code>
										{cause}
										{count > 1 ? ' ×' + count : ''}
									</code>
								</li>
							))}
						</ul>
					)}
				</div>
			) : (
				<>
					<div className="zoomer">
						<button type="button" onClick={() => setZoom(Math.max(0.25, scale - 0.15))}>
							{'−'}
						</button>
						<button type="button" onClick={() => setZoom(null)} aria-pressed={zoom === null}>
							fit
						</button>
						<button type="button" onClick={() => setZoom(Math.min(2.5, scale + 0.15))}>
							+
						</button>
						<output>{Math.round(scale * 100)}%</output>
					</div>

					<div className="canvas" ref={canvas}>
						<svg
							width={bounds.w * scale}
							height={bounds.h * scale}
							viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`}
							className={active ? 'has-active' : ''}
							onMouseLeave={() => onHover(null)}
						>
							<g className="edges">
								{edges.map((edge) => {
									const px = edge.from.x + edge.from.w / 2;
									const py = edge.from.y + NODE_H;
									const cx = edge.to.x + edge.to.w / 2;
									const cy = edge.to.y;
									const bend = (cy - py) / 2;
									const lit =
										active !== null &&
										(edge.to.path === active ||
											active.startsWith(edge.to.path + '.') ||
											edge.to.path.startsWith(active + '.'));
									return (
										<path
											key={edge.to.path}
											className={'edge' + (edge.head ? ' head' : '') + (lit ? ' lit' : '')}
											d={`M ${px} ${py} C ${px} ${py + bend}, ${cx} ${cy - bend}, ${cx} ${cy}`}
										/>
									);
								})}
							</g>

							<g className="nodes">
								{nodes.map((node) => {
									const { face, chip } = node;
									const mark = marked.get(node.path);
									return (
										<g
											key={node.path}
											className={
												'node ' +
												face.kind +
												' role-' +
												face.role +
												(face.leafKind ? ' k k-' + face.leafKind : '') +
												relation(node.path) +
												(mark ? ' mark-' + mark : '')
											}
											style={{ '--d': Math.min(node.depth, DEPTH_CAP) } as CSSProperties}
											transform={`translate(${node.x} ${node.y})`}
											onMouseEnter={() => onHover(node.path)}
											onClick={(event) => {
												event.stopPropagation();
												onSelect(node.path);
											}}
										>
											<rect className="box" width={node.w} height={NODE_H} rx={7} ry={7} />
											{!face.showChip ? (
												<text className="label" x={node.w / 2} y={NODE_H / 2} textAnchor="middle">
													{face.label}
												</text>
											) : (
												<>
													{face.label ? (
														<text className="label" x={PAD_X} y={NODE_H / 2}>
															{face.label}
														</text>
													) : null}
													<rect
														className="arity"
														x={node.w - PAD_X - chip}
														y={5}
														width={chip}
														height={NODE_H - 10}
														rx={(NODE_H - 10) / 2}
													/>
													<text
														className="arity-n"
														x={node.w - PAD_X - chip / 2}
														y={NODE_H / 2}
														textAnchor="middle"
													>
														{face.arity}
													</text>
												</>
											)}
											{/*
											 * THE ZOOM AFFORDANCE — a request to draw only this form.
											 *
											 * It calls `onSelect(path)`, which is EXACTLY what clicking
											 * the node already does, so it grants no power the picture
											 * did not already have and cannot hurt an exercise that
											 * reads selection as an answer. What it adds is
											 * discoverability: "you may go in here" is not something a
											 * node-link tree says on its own.
											 *
											 * Branches only — there is nothing inside a leaf to draw —
											 * and revealed on hover, so it costs the resting picture
											 * nothing.
											 */}
											{face.terminal ? null : (
												<g
													className="zoom"
													onClick={(event) => {
														event.stopPropagation();
														onSelect(node.path);
													}}
												>
													<title>draw only this form</title>
													<circle cx={node.w - 1} cy={1} r={6.5} />
													<text x={node.w - 1} y={1} textAnchor="middle">
														⤢
													</text>
												</g>
											)}
										</g>
									);
								})}
							</g>
						</svg>
					</div>
				</>
			)}
		</div>
	);
};

// ─── Styling ──────────────────────────────────────────────────────────────────

/** The probe and the SVG text MUST agree, or the measurement measures nothing. */
const NODE_FONT = '12px/1 ui-monospace, SFMono-Regular, Menlo, monospace';

/**
 * ONE RAMP. `--ramp-h` is the only hue in the file and `--ramp-step` the only
 * interval: a kind's hue is `anchor + index × step`, so this cannot decay into a
 * hand-picked palette. `symbol` sits OFF the ramp at saturation 0 — it is the
 * commonest lexeme in any Scheme, and colouring it would leave nothing to see.
 * Light and dark differ only in the saturation and the two lightness anchors,
 * `--ink-l` (where the ramp starts) and `--depth-l` (which way depth walks).
 */
const STYLE = `
.view-tree {
	--ramp-h: 265; --ramp-step: 40; --ramp-s: 58%;
	--ink-l: 34%; --depth-l: 7%; --depth-a: .035;
	--line: #8884;
	--soft: #8882;
	--lit-bg: rgba(56,189,248,.22);
	--lit-line: rgba(14,116,144,.95);
	--bad: #d1344b;
	position: relative; height: 100%; min-height: 12rem;
	display: flex; flex-direction: column;
	font: 13px/1.5 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
	.view-tree {
		--lit-bg: rgba(34,211,238,.20); --lit-line: rgba(103,232,249,.95); --bad: #fb7185;
		--ramp-s: 70%; --ink-l: 74%; --depth-l: -7%; --depth-a: .05;
	}
}

.view-tree .probe {
	position: absolute; left: -9999px; top: 0; visibility: hidden; pointer-events: none;
	white-space: pre; font: ${NODE_FONT};
}
.view-tree .probe span { display: inline-block; white-space: pre; }

.view-tree .zoomer {
	display: flex; align-items: center; gap: .25rem; align-self: flex-end;
	padding: 0 .1rem .35rem;
}
.view-tree .zoomer button {
	font: 11px/1 ui-monospace, monospace; padding: .28rem .45rem; cursor: pointer;
	border: 1px solid var(--line); border-radius: 5px; background: transparent; color: inherit;
}
.view-tree .zoomer button[aria-pressed='true'] { background: var(--line); font-weight: 700; }
.view-tree .zoomer output { font: 10px/1 ui-monospace, monospace; opacity: .55; width: 2.6rem; }

.view-tree .ctx {
	display: flex; flex-wrap: wrap; gap: .45rem; align-items: center;
	font: 11px/1.4 system-ui, sans-serif; padding: 0 .1rem .3rem;
}
.view-tree .ctx .proj { padding: 0 .3rem; border: 1px solid var(--line); border-radius: 3px;
	font: 10px/1.5 ui-monospace, monospace; letter-spacing: .03em; opacity: .8; }
.view-tree .ctx .count { opacity: .6; }
.view-tree .ctx .miss { color: #cc8822; }
.view-tree .ctx button {
	font: 11px/1 system-ui, sans-serif; padding: .22rem .4rem; cursor: pointer;
	border: 1px solid var(--line); border-radius: 5px; background: transparent; color: inherit;
}
.view-tree .ctx button:hover { border-color: currentColor; }

/* The zoom affordance. Hidden until its own node is hovered. */
.view-tree .node .zoom { opacity: 0; cursor: pointer; pointer-events: none; }
.view-tree .node:hover .zoom { opacity: 1; pointer-events: auto; }
.view-tree .node .zoom circle { fill: var(--lit-bg); stroke: var(--lit-line); stroke-width: 1.2; }
.view-tree .node .zoom text { font-size: 9px; opacity: .9; }

.view-tree .canvas { flex: 1; overflow: auto; min-height: 0; padding: 4px; }
.view-tree .canvas svg { display: block; overflow: visible; }
.view-tree svg text {
	font: ${NODE_FONT}; dominant-baseline: central; fill: currentColor;
	pointer-events: none; user-select: none;
}

.view-tree .edge { fill: none; stroke: var(--line); stroke-width: 1.4; }
.view-tree .edge.head { stroke-width: 2.2; stroke-linecap: round; }
.view-tree svg.has-active .edge { opacity: .3; }
.view-tree .edge.lit { stroke: var(--lit-line); stroke-width: 2.4; opacity: 1; }

.view-tree .node { cursor: pointer; }
.view-tree .node .box { fill: transparent; stroke: var(--line); stroke-width: 1.2; }

/* CHANNEL 3 — depth, as a neutral wash that steps once per level of nesting.
   Neutral on purpose: it must never be mistaken for a kind. */
.view-tree .node.branch .box {
	fill: rgb(128 128 128 / calc(.04 + var(--depth-a) * var(--d, 0)));
	stroke-width: 1.6;
}
.view-tree .node.branch .label { font-weight: 700; }

/* CHANNELS 1 + 2 — hue is the kind, an underline is the special form. The
   underline is the only marker available here: see the file header on why a
   bolder or slanted face would break the width probe. */
.view-tree .node.k .label {
	fill: hsl(
		calc(var(--ramp-h) + var(--k, 0) * var(--ramp-step))
		var(--k-s, var(--ramp-s))
		calc(var(--ink-l) + var(--depth-l) * var(--d, 0))
	);
}
.view-tree .node.k-symbol { --k-s: 0%; }
.view-tree .node.k-special-form { --k: 0; }
.view-tree .node.k-special-form .label { text-decoration: underline; }
.view-tree .node.k-integer { --k: 1; }
.view-tree .node.k-decimal { --k: 2; }
.view-tree .node.k-string { --k: 3; }
.view-tree .node.k-boolean { --k: 4; }
.view-tree .node.k-abbreviation { --k: 5; }
.view-tree .node.k-dot { --k: 6; }
.view-tree .node.k-unknown { --k: 7; --k-s: 26%; }
.view-tree .node.role-anon .label, .view-tree .node.role-empty .label { opacity: .55; }
.view-tree .node .arity { fill: var(--line); }
.view-tree .node .arity-n { font-size: 11px; opacity: .8; }
.view-tree .node.role-blank .box { fill: none; stroke-dasharray: 4 3; stroke-width: 1.6; }
.view-tree .node.role-blank .label { opacity: .6; }

.view-tree svg.has-active .node { opacity: .32; }
.view-tree svg.has-active .node.is-active,
.view-tree svg.has-active .node.is-ancestor,
.view-tree svg.has-active .node.is-descendant { opacity: 1; }
.view-tree .node.is-descendant .box { stroke: var(--lit-line); }
.view-tree .node.is-ancestor .box { stroke: var(--lit-line); stroke-width: 2; }
.view-tree .node.is-active .box { stroke: var(--lit-line); stroke-width: 2.6; fill: var(--lit-bg); }
.view-tree .node:hover .box { stroke: var(--lit-line); }

.view-tree svg.has-active .node.mark-target,
.view-tree svg.has-active .node.mark-right,
.view-tree svg.has-active .node.mark-wrong { opacity: 1; }
.view-tree .node.mark-target .box { stroke: currentColor; stroke-width: 2.2; stroke-dasharray: 5 3; }
.view-tree .node.mark-right .box { stroke: #2a8; stroke-width: 2.4; fill: #2a85; }
.view-tree .node.mark-wrong .box { stroke: var(--bad); stroke-width: 2.4; fill: #d555; }
.view-tree .node.mark-dim { opacity: .3; }

.view-tree .empty { padding: 1.4rem .2rem; max-width: 38rem; display: flex; flex-direction: column; gap: .5rem; }
.view-tree .empty .big { margin: 0; font: 700 22px/1.2 ui-monospace, monospace; opacity: .45; letter-spacing: -.02em; }
.view-tree .empty p { margin: 0; opacity: .8; }
.view-tree .empty ul { margin: .3rem 0 0; padding-left: 1.1rem; font-size: 12px; opacity: .85; }
.view-tree .empty code { color: var(--bad); font-family: ui-monospace, monospace; }
`;

/**
 * HOW TO READ THIS PICTURE. A legend, not documentation — and it belongs to the
 * view, so switching the picture switches this with it.
 */
const Legend = () => (
	<div className="legend-tree">
		<style>{LEGEND_STYLE}</style>
		<span>
			<svg width={26} height={14} aria-hidden="true">
				<rect x={0.5} y={0.5} width={25} height={13} rx={4} className="box" />
			</svg>
			a box is a form; the word on it is the form's head
		</span>
		<span>
			<svg width={22} height={14} aria-hidden="true">
				<circle cx={11} cy={4} r={1.6} className="pip" />
				<path d="M11 6 L4 13" className="edge head" />
				<path d="M11 6 L18 13" className="edge" />
			</svg>
			an edge means "element of"; the thick one goes to the head
		</span>
		<span>
			<svg width={20} height={14} aria-hidden="true">
				<rect x={2.5} y={2.5} width={15} height={9} rx={4.5} className="chip" />
			</svg>
			the pill counts the form's elements
		</span>
		<span className="line">
			Colour is the atom's kind, an <u>underline</u> is a special form, and a
			deeper box sits on a greyer wash. A dashed box is a blank to fill.
		</span>
	</div>
);

const LEGEND_STYLE = `
.legend-tree { display: flex; flex-wrap: wrap; gap: .3rem .9rem; align-items: center;
	font: 11px/1.5 system-ui, sans-serif; opacity: .85; }
.legend-tree > span { display: inline-flex; gap: .35rem; align-items: center; }
.legend-tree .line { flex-basis: 100%; opacity: .75; }
.legend-tree .box { fill: rgb(128 128 128 / .09); stroke: #8886; stroke-width: 1.2; }
.legend-tree .chip { fill: #8884; }
.legend-tree .pip { fill: currentColor; }
.legend-tree .edge { fill: none; stroke: #8886; stroke-width: 1.4; }
.legend-tree .edge.head { stroke-width: 2.2; }
`;

const view: View = {
	id: 'tree',
	label: 'tree',
	blurb: 'The program as a node-link tree: every form a box, every element an edge below it.',
	needsSource: false,
	/**
	 * A cons tree is a tree — `consAsSexp` makes every pair a two-element branch
	 * — so this renderer draws it with nothing changed, which is the point: the
	 * two projections differ in the DATA and in nothing else.
	 *
	 * MEASURED CAVEAT, and it is real: a cons tree is far deeper. `(1 2 3)` goes
	 * from depth 1 to depth 3, and the picture grows one 62px row per level, so
	 * cons drawings are tall and thin where element drawings are short and wide.
	 * `DEPTH_CAP` is 5, so the box wash — which steps once per level and then
	 * holds — stops carrying information much sooner in cons than in elements.
	 * Left as it is on purpose: raising the cap for one projection would make
	 * the two pictures differ in the DRAWING as well as the data, which is
	 * exactly the comparison the toggle exists to make clean. `focus` is the
	 * answer to the height, and it is now available.
	 */
	projections: ['elements', 'cons'],
	render: Tree,
	legend: Legend,
};

export default view;
