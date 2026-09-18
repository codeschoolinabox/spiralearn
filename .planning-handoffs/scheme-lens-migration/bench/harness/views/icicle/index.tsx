/**
 * @file The icicle — the flamegraph idiom, applied to source.
 *
 * One row per depth. A node's WIDTH is the width of its text, and its LEFT EDGE
 * is where that text starts. So the picture keeps the two things a node-link
 * tree throws away: **source order** (left to right is the order you typed) and
 * **source length** (a wide box is a lot of characters). The gaps between
 * sibling boxes are real too — they are the brackets, the spaces and the
 * comments that belong to the parent and to no child.
 *
 * `needsSource: false`. With `spans` it measures the real text. Without them —
 * a generated skeleton nobody ever typed — it falls back to subtree leaf count,
 * so a synthetic tree still gets a proportionally honest picture, just one
 * measured in leaves instead of characters. The fallback is per-node, not
 * per-tree: a node whose span is missing borrows the count rule while its
 * siblings keep theirs.
 *
 * Geometry is fractions of the container, rendered as percentage-width absolute
 * divs. That means no text measurement at all — CSS clips and ellipsises the
 * label — and the picture reflows with the pane for free.
 *
 * THE THREE CHANNELS (rulings of 2026-09-18). A slab already spends both of its
 * geometric dimensions on order and length, so the three facts go into colour
 * and type instead, on three separate properties: the LABEL'S HUE is the leaf's
 * kind (a branch's label is its head lexeme, so a head in `SPECIAL_FORMS` colours
 * the form itself), an UNDERLINE is `special-form` — bold is already spoken for,
 * it means "this row is a branch" — and the SLAB'S WASH deepens with nesting
 * depth. The wash used to CYCLE every five rows, which made depth 0 and depth 5
 * identical; it now steps monotonically and then holds, because a cycling ramp
 * is not a reading of depth, it is a stripe pattern.
 *
 * TWO THINGS MEASURED WHILE WIRING THOSE CHANNELS, both left as they are:
 *
 * 1. This view's SKELETON IS NOT SHAPE-ONLY. No lexeme survives — that is
 *    asserted — but the geometry still comes from `spans`, so the same shape
 *    drawn from real source and from a synthetic tree produces different boxes
 *    and different gutters. `boxes` and `circles` are byte-identical in that
 *    comparison; this one is not, by its own design. So `match the shape` must
 *    not offer `icicle` for its distractors: the real one would be spottable by
 *    its gutters alone.
 * 2. This view IS weight-bearing (width = characters), and it ignores
 *    `weightMetric`. Under RULING 3's test — rename a variable and look — its
 *    default picture DOES change, because measuring how much source a form takes
 *    is the whole premise of the idiom. Honouring `'sexps'` here would mean
 *    drawing a different chart, not tuning this one, so it wants a human ruling
 *    rather than a quiet reinterpretation.
 */

import { useMemo, useState } from 'react';

import type { CSSProperties } from 'react';

import type { LeafKind, View, ViewProperties, ViewMode } from '../contract.js';
import { displayLeaf, sexpAt } from '../contract.js';
import type { Sexp, SexpPath, SexpSequence, SourceSpan, SpansByPath } from '../../contract.js';

// ─── focus ────────────────────────────────────────────────────────────────────

/**
 * WHAT `focus` MEANS HERE, and it is the flamegraph's own move: the focused sexp
 * becomes the chart's ROOT, its text is stretched to the full width, and its
 * children re-carve that width between them. Depth rebases, so the focused form
 * is row 0. This is "click to zoom into a frame", which is the one affordance
 * every reader of a flame chart already has in their hands.
 *
 * PATHS STAY REAL. The recursion is re-rooted, not re-indexed: `place` starts at
 * `(sexpAt(tree, focus), focus)` and appends from there, so `blanks`, `marked`,
 * `hovered`, `selected` and `onSelect` keep addressing the whole tree.
 *
 * WHAT ZOOMING COSTS, and it is worth knowing: the widths stop being comparable
 * across a focus change. Unfocused, a slab's width is its share of the whole
 * source; focused, it is its share of the focused form. Same rule, different
 * denominator — which is why the context strip says how much is not drawn.
 */
type Root = readonly [Sexp, SexpPath];

type Rooted = {
	readonly roots: ReadonlyArray<Root>;
	readonly at: SexpPath | null;
	readonly missed: boolean;
};

const wholeOf = (tree: SexpSequence): ReadonlyArray<Root> =>
	tree.map((sexp, index) => [sexp, '$.' + index] as const);

/**
 * Resolve `focus` against `tree`. A path that misses draws the WHOLE picture and
 * says so rather than throwing or blanking — leniency binds the view contract
 * the same way it binds `skim`.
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

const ROW_H = 22; // px per depth
const MAX_LABEL = 48; // characters kept in the DOM; CSS does the real clipping
const DEPTH_CAP = 5; // the wash stops deepening here; below it, rows share a tone

const NEWLINE_GLYPH = '␊';
const TAB_GLYPH = '␉';

const show = (text: string): string =>
	text.replace(/\r/g, '').replace(/\n/g, NEWLINE_GLYPH).replace(/\t/g, TAB_GLYPH);

const clip = (text: string): string =>
	text.length <= MAX_LABEL ? text : text.slice(0, MAX_LABEL - 1) + '…';

/** How many leaves hang under this sexp. The width unit when there is no span. */
const leafCount = (sexp: Sexp): number => {
	if (typeof sexp === 'string') return 1;
	if (sexp.length === 0) return 1;
	return sexp.reduce((total, child) => total + leafCount(child), 0);
};

// ─── The rectangles ───────────────────────────────────────────────────────────

type Role = 'leaf' | 'head' | 'anon' | 'empty' | 'blank';

type Slab = {
	readonly path: SexpPath;
	readonly depth: number;
	readonly x0: number; // 0..1 across the container
	readonly x1: number;
	readonly kind: 'leaf' | 'branch';
	readonly role: Role;
	readonly label: string;
	/** RULING 2 — the lexer's kind for the lexeme ON this slab, or `null`. */
	readonly leafKind: LeafKind | null;
	readonly arity: number;
	readonly length: number; // characters, or -1 when unknown
	readonly measured: boolean; // true when this row's geometry came from spans
};

type Build = { readonly slabs: readonly Slab[]; readonly deepest: number; readonly measured: boolean };

const build = (
	roots: ReadonlyArray<Root>,
	spans: SpansByPath | null,
	source: string | null,
	mode: ViewMode,
	blanks: ReadonlySet<SexpPath>,
	expandAbbreviations: boolean,
	kinds: ReadonlyMap<SexpPath, LeafKind> | undefined,
): Build => {
	const slabs: Slab[] = [];
	let deepest = 0;
	let anyMeasured = false;

	const spanAt = (path: SexpPath): SourceSpan | undefined => spans?.[path];

	/** RULING 1 — the span is the authority, then every lexeme goes through `displayLeaf`. */
	const textAt = (path: SexpPath, fallback: string): string => {
		const span = spanAt(path);
		const raw = span && source !== null ? source.slice(span.start, span.end) : fallback;
		return displayLeaf(raw, expandAbbreviations);
	};

	/**
	 * RULING 2 — from the lexer or not at all. A skeleton shows no lexeme, so it
	 * may show no kind either (a hue IS lexical information, and a skeleton drawn
	 * from real source must not carry a tell a generated one cannot have). A blank
	 * is the same argument. `kinds` is simply empty for a synthetic tree.
	 */
	const kindAt = (path: SexpPath): LeafKind | null =>
		mode === 'skeleton' || blanks.has(path) ? null : (kinds?.get(path) ?? null);

	/**
	 * Carve [x0, x1] into one box per child. Spans win when the parent and ALL
	 * of its children have one: then every child sits at its true offset inside
	 * the parent's text, and the leftovers are visible as gutters. Otherwise the
	 * children tile the whole width in proportion to their leaf count.
	 */
	const carve = (
		childPaths: readonly SexpPath[],
		children: readonly Sexp[],
		parentSpan: SourceSpan | undefined,
		x0: number,
		x1: number,
	): { boxes: Array<[number, number]>; measured: boolean } => {
		const span = parentSpan;
		const total = span ? span.end - span.start : 0;
		const usable =
			span !== undefined &&
			total > 0 &&
			childPaths.every((path) => {
				const child = spanAt(path);
				return child !== undefined && child.start >= span.start && child.end <= span.end;
			});

		if (usable) {
			const width = x1 - x0;
			return {
				measured: true,
				boxes: childPaths.map((path) => {
					const child = spanAt(path)!;
					const a = x0 + ((child.start - span!.start) / total) * width;
					const b = x0 + ((child.end - span!.start) / total) * width;
					return [Math.max(x0, Math.min(x1, a)), Math.max(x0, Math.min(x1, b))] as [number, number];
				}),
			};
		}

		const weights = children.map(leafCount);
		const sum = weights.reduce((a, b) => a + b, 0) || 1;
		let cursor = x0;
		return {
			measured: false,
			boxes: weights.map((weight) => {
				const width = ((x1 - x0) * weight) / sum;
				const box: [number, number] = [cursor, cursor + width];
				cursor += width;
				return box;
			}),
		};
	};

	const place = (
		sexp: Sexp,
		path: SexpPath,
		depth: number,
		x0: number,
		x1: number,
		measured: boolean,
	): void => {
		if (depth > deepest) deepest = depth;
		if (measured) anyMeasured = true;

		const blanked = blanks.has(path);
		const span = spanAt(path);
		const length = span ? span.end - span.start : -1;

		if (blanked) {
			slabs.push({
				path, depth, x0, x1,
				kind: typeof sexp === 'string' ? 'leaf' : 'branch',
				role: 'blank', label: '▁', leafKind: null, arity: 0, length, measured,
			});
			return;
		}

		if (typeof sexp === 'string') {
			slabs.push({
				path, depth, x0, x1, kind: 'leaf', role: 'leaf',
				label: mode === 'skeleton' ? '' : clip(show(textAt(path, sexp))),
				leafKind: kindAt(path),
				arity: 0, length, measured,
			});
			return;
		}

		if (sexp.length === 0) {
			slabs.push({
				path, depth, x0, x1, kind: 'branch', role: 'empty',
				label: mode === 'skeleton' ? '' : '()', leafKind: null,
				arity: 0, length, measured,
			});
			return;
		}

		const head = typeof sexp[0] === 'string' ? (sexp[0] as string) : null;
		/**
		 * FOUND WHILE WIRING THE KIND CHANNEL: this slab's label IS its head
		 * child's lexeme, so a blanked head was still printed here — the slot
		 * hid the answer and the row above spelled it out. Drawn as a slot too.
		 */
		const headBlanked = head !== null && blanks.has(path + '.0');
		slabs.push({
			path, depth, x0, x1, kind: 'branch',
			role: head === null ? 'anon' : 'head',
			// A head label is a lexeme, so skeleton mode may not show it.
			label:
				mode === 'skeleton'
					? ''
					: head === null
						? '⟨ ⟩'
						: headBlanked
							? '▁'
							: clip(show(textAt(path + '.0', head))),
			// The label IS the head leaf, so it wears that leaf's kind — which is
			// exactly where `special-form` lives: `(define …)` marks and
			// `(list define)` does not, because `classifyLeaves` decided by position.
			leafKind: head === null || headBlanked ? null : kindAt(path + '.0'),
			arity: sexp.length, length, measured,
		});

		const childPaths = sexp.map((_child, index) => path + '.' + index);
		const carved = carve(childPaths, sexp, span, x0, x1);
		sexp.forEach((child, index) => {
			const box = carved.boxes[index]!;
			place(child, childPaths[index]!, depth + 1, box[0], box[1], carved.measured);
		});
	};

	// The outer sequence is not a form, so it gets a synthetic parent span that
	// covers every top-level form: whitespace and comments between them then
	// show up as gutters at depth 0, which is exactly right.
	//
	// UNDER FOCUS there is one root, and the same two lines do the right thing
	// with no special case: the synthetic span collapses to that form's own
	// span, and `carve` then places it at exactly [0, 1]. If it has no span
	// (a synthetic tree), the count fallback tiles the single child to the full
	// width, which is the same answer. Worth the second look — a zoom that had
	// needed its own branch here would have been a second geometry to keep in
	// step with the first.
	const rootPaths = roots.map(([, path]) => path);
	const rootSexps = roots.map(([sexp]) => sexp);
	const rootSpans = rootPaths.map((path) => spanAt(path));
	const rootSpan: SourceSpan | undefined = rootSpans.length > 0 &&
		rootSpans.every((span) => span !== undefined)
		? ({
				start: Math.min(...rootSpans.map((span) => span!.start)),
				end: Math.max(...rootSpans.map((span) => span!.end)),
				startPosition: rootSpans[0]!.startPosition,
				endPosition: rootSpans[rootSpans.length - 1]!.endPosition,
			} as SourceSpan)
		: undefined;

	const carved = carve(rootPaths, rootSexps, rootSpan, 0, 1);
	rootSexps.forEach((sexp, index) => {
		const box = carved.boxes[index]!;
		place(sexp, rootPaths[index]!, 0, box[0], box[1], carved.measured);
	});

	return { slabs, deepest, measured: anyMeasured };
};

// ─── The view ─────────────────────────────────────────────────────────────────

const percent = (value: number) => (value * 100).toFixed(4) + '%';

/**
 * CHANNEL 3 — depth. Structural: it says how deep, never what a lexeme is.
 *
 * Monotonic and then clamped. The earlier version cycled `depth % 5`, which made
 * depth 0 and depth 5 the same tone — a stripe, not a reading of depth.
 */
const tintOf = (depth: number) =>
	`color-mix(in srgb, currentColor ${7 + Math.min(depth, DEPTH_CAP) * 4}%, transparent)`;

const Icicle = ({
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
	const [hoverPath, setHoverPath] = useState<SexpPath | null>(null);

	const rooted = useMemo(() => rootsOf(tree, focus), [tree, focus]);

	const { slabs, deepest, measured } = useMemo(
		// SKELETON MODE MUST NOT SEE SPANS. Measured 2026-09-18: the same tree
		// drawn with real spans and as a synthetic tree gave 22.22/37.04/22.22/3.70
		// against 16.67/33.33/16.67/16.67 — so in `match the shape`, the one
		// candidate built from real text was the answer, readable off the gutters
		// without looking at the shape. `treemap` and `radial` derived the same
		// rule independently for weight; this is the geometry half of it.
		() => build(rooted.roots, mode === 'skeleton' ? null : spans, mode === 'skeleton' ? null : source, mode, blanks, expandAbbreviations, kinds),
		[rooted, spans, source, mode, blanks, expandAbbreviations, kinds],
	);

	const incoming = hovered ?? selected;
	/**
	 * A HOVER OR SELECTION OUTSIDE THE FOCUS IS NOT AN ACTIVE NODE.
	 *
	 * `has-active` fades every slab that is not the active one or its kin. When
	 * the exercise's selection lives outside the drawn subtree, nothing matches
	 * and the entire chart fades for a node that is not on screen.
	 */
	const active =
		incoming === null || rooted.at === null
			? incoming
			: incoming === rooted.at || incoming.startsWith(rooted.at + '.')
				? incoming
				: null;
	const byPath = useMemo(() => new Map(slabs.map((slab) => [slab.path, slab])), [slabs]);
	const readout = byPath.get(hoverPath ?? active ?? '') ?? null;

	const causes = useMemo(() => {
		const counts = new Map<string, number>();
		for (const failure of failures) counts.set(failure.cause, (counts.get(failure.cause) ?? 0) + 1);
		return [...counts.entries()];
	}, [failures]);

	const relation = (path: SexpPath): string => {
		if (!active) return '';
		if (path === active) return ' is-active';
		if (active.startsWith(path + '.')) return ' is-ancestor';
		if (path.startsWith(active + '.')) return ' is-descendant';
		return '';
	};

	/**
	 * THE CONTEXT STRIP — shown only when there is something to say.
	 *
	 * Which PROJECTION is on screen, and, under focus, HOW MUCH IS NOT DRAWN,
	 * plus the two ways back out.
	 *
	 * The remainder is a COUNT and not a stub, and on this chart that is not a
	 * matter of taste: every horizontal position here means an offset in the
	 * source, and every width means an extent. A greyed strip standing for "the
	 * rest of the program" would have to occupy some width, and whatever width
	 * it took would be read as a measurement. A count sits outside the geometry
	 * and claims nothing about it.
	 *
	 * THE WAY OUT GOES THROUGH `onSelect`: there is no `onFocus` in the
	 * contract, and the exercise owns the focus. These are requests. They are
	 * rendered only when a focus is already in force, which is proof the
	 * exercise drives one.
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
							showing {shown} of {total} nodes · widths are shares of this form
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

	if (slabs.length === 0) {
		return (
			<div className="view-icicle">
				<style>{STYLE}</style>
				{strip}
				<div className="empty">
					<p className="big">no forms</p>
					<p>
						Nothing to lay out — this source produced an empty tree, so there is no
						width to divide. <code>skim</code> is lenient: it still told you why.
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
			</div>
		);
	}

	return (
		<div className="view-icicle">
			<style>{STYLE}</style>
			{strip}

			<div
				className={'chart' + (active ? ' has-active' : '')}
				style={{ height: (deepest + 1) * ROW_H + 'px' }}
				onMouseLeave={() => {
					setHoverPath(null);
					onHover(null);
				}}
			>
				{slabs.map((slab) => (
					<div
						key={slab.path}
						className={
							'slab ' + slab.kind + ' role-' + slab.role + relation(slab.path) +
							(slab.leafKind ? ' k k-' + slab.leafKind : '') +
							(marked.get(slab.path) ? ' mark-' + marked.get(slab.path) : '')
						}
						style={{
							'--d': Math.min(slab.depth, DEPTH_CAP),
							left: percent(slab.x0),
							width: percent(Math.max(0, slab.x1 - slab.x0)),
							top: slab.depth * ROW_H + 'px',
							background: slab.kind === 'branch' ? tintOf(slab.depth) : undefined,
						} as CSSProperties}
						onMouseEnter={() => {
							setHoverPath(slab.path);
							onHover(slab.path);
						}}
						onClick={(event) => {
							event.stopPropagation();
							onSelect(slab.path);
						}}
					>
						<span className="lbl">{slab.label}</span>
						{/*
						 * THE ZOOM AFFORDANCE — the flamegraph move, which is the one
						 * thing a reader of this idiom already knows how to do.
						 *
						 * It calls `onSelect(path)`, which is EXACTLY what clicking the
						 * slab already does, so it grants no power the chart did not
						 * already have and cannot hurt an exercise that reads selection
						 * as an answer. What it adds is the invitation: a flame chart
						 * looks zoomable and this one now says so.
						 *
						 * Branches only — a leaf has nothing inside to carve — and
						 * revealed on hover, so the resting chart is unchanged.
						 */}
						{slab.kind === 'branch' && slab.role !== 'blank' ? (
							<span
								className="zoom"
								role="button"
								tabIndex={-1}
								title="draw only this form"
								onClick={(event) => {
									event.stopPropagation();
									onSelect(slab.path);
								}}
							>
								⤢
							</span>
						) : null}
					</div>
				))}
			</div>

			<footer className="readout">
				{readout ? (
					<>
						<code className="path">{readout.path}</code>
						<span className="what">
							depth {readout.depth} ·{' '}
							{readout.kind === 'leaf' ? 'leaf' : `form of ${readout.arity}`}
						</span>
						{readout.length >= 0 && (
							<span className="len">
								{readout.length} char{readout.length === 1 ? '' : 's'}
							</span>
						)}
						{readout.label && <code className="slice">{readout.label}</code>}
					</>
				) : (
					<span className="idle">
						{slabs.length} node{slabs.length === 1 ? '' : 's'} · {deepest + 1} row
						{deepest === 0 ? '' : 's'} ·{' '}
						{measured
							? 'width = characters of source'
							: 'no spans — width = leaves underneath'}
					</span>
				)}
			</footer>
		</div>
	);
};

/**
 * ONE RAMP. `--ramp-h` is the only hue and `--ramp-step` the only interval: a
 * kind's hue is `anchor + index × step`, never a hand-picked colour. `symbol`
 * sits off the ramp at saturation 0 because it is the commonest lexeme by far.
 * Light and dark differ only in the saturation and the two lightness anchors.
 */
const STYLE = `
.view-icicle {
	--ramp-h: 265; --ramp-step: 40; --ramp-s: 58%;
	--ink-l: 34%; --depth-l: 7%;
	--line: #8884;
	--lit-line: rgba(14,116,144,.95);
	--lit-bg: rgba(56,189,248,.28);
	--bad: #d1344b;
	height: 100%; min-height: 8rem; display: flex; flex-direction: column;
	font: 13px/1.5 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
	.view-icicle {
		--lit-line: rgba(103,232,249,.95); --lit-bg: rgba(34,211,238,.26); --bad: #fb7185;
		--ramp-s: 70%; --ink-l: 74%; --depth-l: -7%;
	}
}

.view-icicle .chart { position: relative; flex: 0 0 auto; margin: .2rem 0 .5rem; min-height: 0; }

.view-icicle .ctx {
	display: flex; flex-wrap: wrap; gap: .45rem; align-items: center;
	font: 11px/1.4 system-ui, sans-serif; padding: 0 .1rem .1rem;
}
.view-icicle .ctx .proj { padding: 0 .3rem; border: 1px solid var(--line); border-radius: 3px;
	font: 10px/1.5 ui-monospace, monospace; letter-spacing: .03em; opacity: .8; }
.view-icicle .ctx .count { opacity: .6; }
.view-icicle .ctx .miss { color: #cc8822; }
.view-icicle .ctx button {
	font: 11px/1 system-ui, sans-serif; padding: .22rem .4rem; cursor: pointer;
	border: 1px solid var(--line); border-radius: 5px; background: transparent; color: inherit;
}
.view-icicle .ctx button:hover { border-color: currentColor; }

/* The zoom affordance. Hidden until its own slab is hovered, and it never
   competes with the label for room: it is pinned to the right edge. */
.view-icicle .slab .zoom {
	position: absolute; top: 0; right: 0; width: 14px; height: 100%;
	display: none; align-items: center; justify-content: center;
	font: 9px/1 system-ui, sans-serif; cursor: pointer;
	background: color-mix(in srgb, currentColor 16%, transparent);
}
.view-icicle .slab:hover .zoom { display: flex; }

.view-icicle .slab {
	position: absolute; height: ${ROW_H - 2}px; box-sizing: border-box;
	min-width: 2px; border-radius: 3px; cursor: pointer; overflow: hidden;
	border: 1px solid transparent;
	transition: opacity .08s linear;
}
.view-icicle .slab .lbl {
	display: block; padding: 0 4px; font: 11px/${ROW_H - 4}px ui-monospace, monospace;
	white-space: nowrap; overflow: hidden; text-overflow: clip; pointer-events: none;
	user-select: none;
}
.view-icicle .slab.branch { border-color: #8883; }
.view-icicle .slab.branch .lbl { font-weight: 700; }
.view-icicle .slab.leaf { background: color-mix(in srgb, currentColor 24%, transparent); }

/* CHANNELS 1 + 2 — hue is the kind, an underline is the special form (bold is
   already taken here: on this chart bold means "this row is a branch"). */
.view-icicle .slab.k {
	--ink: hsl(
		calc(var(--ramp-h) + var(--k, 0) * var(--ramp-step))
		var(--k-s, var(--ramp-s))
		calc(var(--ink-l) + var(--depth-l) * var(--d, 0))
	);
}
.view-icicle .slab.k .lbl { color: var(--ink); }
.view-icicle .slab.leaf.k { background: color-mix(in srgb, var(--ink) 22%, transparent); }
.view-icicle .slab.k-symbol { --k-s: 0%; }
.view-icicle .slab.k-special-form { --k: 0; }
.view-icicle .slab.k-special-form .lbl { text-decoration: underline; text-underline-offset: 2px; }
.view-icicle .slab.k-integer { --k: 1; }
.view-icicle .slab.k-decimal { --k: 2; }
.view-icicle .slab.k-string { --k: 3; }
.view-icicle .slab.k-boolean { --k: 4; }
.view-icicle .slab.k-abbreviation { --k: 5; }
.view-icicle .slab.k-dot { --k: 6; }
.view-icicle .slab.k-unknown { --k: 7; --k-s: 26%; }
.view-icicle .slab.role-anon .lbl, .view-icicle .slab.role-empty .lbl { opacity: .55; }
.view-icicle .slab.role-blank {
	background: none; border: 1px dashed currentColor; opacity: .7;
}

.view-icicle .chart.has-active .slab { opacity: .28; }
.view-icicle .chart.has-active .slab.is-active,
.view-icicle .chart.has-active .slab.is-ancestor,
.view-icicle .chart.has-active .slab.is-descendant { opacity: 1; }
.view-icicle .slab.is-ancestor { border-color: var(--lit-line); }
.view-icicle .slab.is-descendant { border-color: var(--lit-line); }
.view-icicle .slab.is-active { border-color: var(--lit-line); box-shadow: inset 0 0 0 1px var(--lit-line); }
.view-icicle .slab:hover { border-color: var(--lit-line); }

.view-icicle .chart.has-active .slab.mark-target,
.view-icicle .chart.has-active .slab.mark-right,
.view-icicle .chart.has-active .slab.mark-wrong { opacity: 1; }
.view-icicle .slab.mark-target { border: 1px dashed currentColor; }
.view-icicle .slab.mark-right { background: #2a85; border-color: #2a8; }
.view-icicle .slab.mark-wrong { background: #d555; border-color: var(--bad); }
.view-icicle .slab.mark-dim { opacity: .25; }

.view-icicle .readout {
	display: flex; gap: .5rem; align-items: baseline; flex-wrap: wrap;
	border-top: 1px solid var(--line); padding: .35rem .1rem 0;
	font: 11px/1.5 ui-monospace, monospace; min-height: 1.6rem;
}
.view-icicle .readout .path { font-weight: 700; }
.view-icicle .readout .what { opacity: .8; }
.view-icicle .readout .len { opacity: .55; }
.view-icicle .readout .slice {
	background: var(--lit-bg); padding: .1rem .3rem; border-radius: 3px;
	overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%;
}
.view-icicle .readout .idle { opacity: .5; }

.view-icicle .empty { padding: 1.4rem .2rem; max-width: 38rem; display: flex; flex-direction: column; gap: .5rem; }
.view-icicle .empty .big { margin: 0; font: 700 22px/1.2 ui-monospace, monospace; opacity: .45; letter-spacing: -.02em; }
.view-icicle .empty p { margin: 0; opacity: .8; }
.view-icicle .empty ul { margin: .3rem 0 0; padding-left: 1.1rem; font-size: 12px; opacity: .85; }
.view-icicle .empty code { color: var(--bad); font-family: ui-monospace, monospace; }
`;

/** HOW TO READ THIS PICTURE. A legend, not documentation. */
const Legend = () => (
	<div className="legend-icicle">
		<style>{LEGEND_STYLE}</style>
		<span>
			<svg width={46} height={16} aria-hidden="true">
				<rect x={0.5} y={0.5} width={45} height={6} className="b" />
				<rect x={2} y={9} width={16} height={6} className="b" />
				<rect x={21} y={9} width={11} height={6} className="l" />
			</svg>
			each row is one level of nesting; a form sits above its parts
		</span>
		<span>
			<svg width={32} height={9} aria-hidden="true">
				<rect x={0.5} y={1.5} width={13} height={6} className="b" />
				<rect x={18} y={1.5} width={13} height={6} className="b" />
			</svg>
			a wide box is a lot of characters; the gap is the brackets and spaces
			between them
		</span>
		<span className="line">
			Left to right is the order you typed. The word on a form is its head.
			Colour is the atom's kind, an <u>underline</u> is a special form, a
			greyer row is deeper.
		</span>
	</div>
);

const LEGEND_STYLE = `
.legend-icicle { display: flex; flex-wrap: wrap; gap: .3rem .9rem; align-items: center;
	font: 11px/1.5 system-ui, sans-serif; opacity: .85; }
.legend-icicle > span { display: inline-flex; gap: .35rem; align-items: center; }
.legend-icicle .line { flex-basis: 100%; opacity: .75; }
.legend-icicle .b { fill: color-mix(in srgb, currentColor 11%, transparent); stroke: #8883; stroke-width: 1; }
.legend-icicle .l { fill: color-mix(in srgb, currentColor 24%, transparent); }
`;

const view: View = {
	id: 'icicle',
	label: 'icicle',
	blurb:
		'Rows are depth, width is how much source a form takes. Keeps the order and the length a tree layout throws away.',
	needsSource: false,
	/**
	 * A cons tree is a tree, so this chart draws it unchanged — and the
	 * comparison is unusually sharp here, because the two projections disagree
	 * about the thing this chart measures. `(1 2 3)`'s three elements sit side
	 * by side on ONE row in elements and form a staircase of three rows in cons,
	 * each cdr cell nested inside the last.
	 *
	 * MEASURED CAVEAT: the staircase is the problem as well as the lesson. Rows
	 * are 22px and a cons tree is roughly as deep as the source is long, so a
	 * cons chart is tall; and `DEPTH_CAP` is 5, so the row wash stops deepening
	 * almost immediately. Deliberately NOT tuned per projection — the toggle is
	 * only honest if the drawing rules are identical on both sides and the data
	 * is the only thing that moved. `focus` is the answer to the height.
	 */
	projections: ['elements', 'cons'],
	render: Icicle,
	legend: Legend,
};

export default view;
