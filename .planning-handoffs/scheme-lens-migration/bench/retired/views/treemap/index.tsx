/**
 * @file Nested rectangles, area ∝ subtree size. The only view that shows WEIGHT.
 *
 * Every other view in the catalogue draws structure: what contains what, how
 * deep it goes, what order it is in. None of them says **how much of the
 * program lives in which form** — the tree view gives `(* x x)` and
 * `(sum-of-squares (+ a 1) (* a 2))` the same visual budget. Here the second
 * one is simply bigger.
 *
 * Weight is whatever `weightMetric` asks for — `'sexps'` (count the nodes, the
 * default), `'leaves'`, or `'chars'` (span length). RULING 3, and the reason
 * for it: span length makes weight ≈ IDENTIFIER LENGTH. `sum-of-squares` used
 * to dominate its siblings because the name is long, not because the subtree is
 * big, so the picture measured how much you typed. Under `'sexps'` renaming a
 * variable cannot move a single rectangle. `'chars'` stays on the menu, and is
 * labelled on screen, because "how much source lives in this form" is a real
 * question — just not the default one.
 * `skeleton` mode refuses `'chars'` — see the note in the component.
 *
 * Layout is **ordered squarified**: the squarify row-packing without the
 * customary descending sort, because in code the order of the elements is part
 * of the meaning — `(if p a b)` must not be shuffled into `(a b if p)`. The
 * price is slightly worse aspect ratios than a sorted treemap. It is the right
 * trade for this subject.
 *
 * Draws from `tree` alone. `spans` and `source` may be null.
 */

import type { LeafKind, View, ViewProperties, WeightMetric } from '../contract.js';
import { abbreviateLeaf, displayLeaf, weighSexp } from '../contract.js';
import type { Sexp, SexpPath, SpansByPath } from '../../contract.js';

// ─── weight ──────────────────────────────────────────────────────────────────
//
// RULING 3 lives in `harness/views/contract.ts` as `weighSexp`, and this view
// CALLS it rather than keeping its own. The local `weightOf` it replaces asked
// for the span first and counted leaves only as a fallback — which is the whole
// defect: with a source present, area was identifier length. Nothing in this
// file decides the metric any more; `weightMetric` does.

/** Lexer verdicts by path, or `null` when there was nothing to lex. */
type Kinds = ReadonlyMap<SexpPath, LeafKind> | null;

/**
 * `ViewProperties` declares the three ruling props REQUIRED, but no proto
 * forwards them yet — every proto builds the object it hands its view by hand,
 * and they were all written before the rulings. Until their owners catch up,
 * destructuring them bare throws `undefined.size` and takes the picture down.
 *
 * So each falls back to the value the contract itself names as the degrade:
 * `'sexps'` is the stated default metric, an empty `kinds` is the stated
 * structure-only case, and `false` is `skimming`'s own as-typed behaviour.
 * Nothing is invented here; it is the contract read twice.
 */
const NO_KINDS: ReadonlyMap<SexpPath, LeafKind> = new Map();

const UNIT: Readonly<Record<WeightMetric, string>> = {
	sexps: 'sexps',
	leaves: 'leaves',
	chars: 'characters',
};

// ─── ordered squarify ────────────────────────────────────────────────────────

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The squarify cost of a candidate row: worst aspect ratio in it. */
const worst = (areas: readonly number[], side: number, sum: number): number => {
	if (sum <= 0 || side <= 0) return Infinity;
	let max = -Infinity;
	let min = Infinity;
	for (const area of areas) {
		if (area > max) max = area;
		if (area < min) min = area;
	}
	if (min <= 0) return Infinity;
	return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
};

/**
 * Pack `areas` (already in square units summing to the rect's area) into
 * `rect`, in the given order. Returns one rect per input, same order.
 */
const squarify = (areas: readonly number[], rect: Rect): Rect[] => {
	const out: Rect[] = new Array(areas.length);
	let free = rect;
	let index = 0;

	while (index < areas.length) {
		if (free.w <= 0.01 || free.h <= 0.01) {
			// Degenerate leftovers: give every remainder a zero rect rather than NaN.
			for (let rest = index; rest < areas.length; rest += 1)
				out[rest] = { x: free.x, y: free.y, w: 0, h: 0 };
			return out;
		}

		const side = Math.min(free.w, free.h);
		const row: number[] = [];
		let sum = 0;
		let best = Infinity;

		while (index < areas.length) {
			const candidate = [...row, areas[index]!];
			const candidateSum = sum + areas[index]!;
			const cost = worst(candidate, side, candidateSum);
			if (row.length === 0 || cost <= best) {
				row.push(areas[index]!);
				sum = candidateSum;
				best = cost;
				index += 1;
			} else break;
		}

		const start = index - row.length;
		if (free.w >= free.h) {
			const stripWidth = Math.min(free.w, sum / free.h);
			let cursor = free.y;
			row.forEach((area, offset) => {
				const height = stripWidth > 0 ? area / stripWidth : 0;
				out[start + offset] = { x: free.x, y: cursor, w: stripWidth, h: height };
				cursor += height;
			});
			free = { x: free.x + stripWidth, y: free.y, w: free.w - stripWidth, h: free.h };
		} else {
			const stripHeight = Math.min(free.h, sum / free.w);
			let cursor = free.x;
			row.forEach((area, offset) => {
				const width = stripHeight > 0 ? area / stripHeight : 0;
				out[start + offset] = { x: cursor, y: free.y, w: width, h: stripHeight };
				cursor += width;
			});
			free = { x: free.x, y: free.y + stripHeight, w: free.w, h: free.h - stripHeight };
		}
	}

	return out;
};

// ─── the map ─────────────────────────────────────────────────────────────────

const WIDTH = 640;
const HEIGHT = 380;
const PAD = 4;
const MIN_SIDE = 7;

type Cell = {
	readonly path: SexpPath;
	readonly depth: number;
	readonly rect: Rect;
	readonly leaf: boolean;
	readonly label: string;
	/** RULING 2 — the lexer's verdict, or `null` when nothing could be lexed. */
	readonly kind: LeafKind | null;
	readonly weight: number;
};

const build = (
	tree: ViewProperties['tree'],
	spans: SpansByPath | null,
	full: boolean,
	blanks: ReadonlySet<SexpPath>,
	metric: WeightMetric,
	expand: boolean,
	kinds: Kinds,
): { readonly cells: readonly Cell[]; readonly deepest: number; readonly total: number } => {
	const cells: Cell[] = [];
	let deepest = 0;

	const step = (sexp: Sexp, path: SexpPath, depth: number, rect: Rect): void => {
		const leaf = typeof sexp === 'string';
		const branchable = !leaf && sexp.length > 0;

		cells.push({
			path,
			depth,
			rect,
			leaf,
			/**
			 * ONLY LEAVES CARRY TEXT. A head-lexeme header on each branch was tried
			 * and thrown out: the head is already drawn as that branch's own first
			 * child, so `define` appeared as a caption directly above a `define`
			 * cell, and a branch whose head is itself a branch reserved a header
			 * strip it then left blank. A branch has no name; it has a first
			 * element, and that element is already on screen.
			 *
			 * RULING 1 — and it goes through `displayLeaf`, never an ad hoc swap.
			 */
			label: full && leaf ? displayLeaf(sexp, expand) : '',
			/**
			 * RULING 2 — colour by path from the real lexer. `kinds` is null for a
			 * synthetic tree and then a cell simply has no kind: structure-only, which
			 * is the honest degrade. Guessing from the leaf text is the retired regex.
			 */
			kind: full && leaf && kinds ? (kinds.get(path) ?? null) : null,
			/** DISPLAY NEVER FEEDS WEIGHT: the raw `sexp`, not `label`. */
			weight: weighSexp(sexp, path, spans, metric),
		});
		if (depth > deepest) deepest = depth;
		// A blanked BRANCH is an empty slot, not a frame around visible content:
		// `blanks` says "draw as an empty slot rather than their content", and a
		// branch's content is its children. Stop here.
		if (blanks.has(path)) return;
		if (!branchable) return;

		const inner: Rect = {
			x: rect.x + PAD,
			y: rect.y + PAD,
			w: rect.w - PAD * 2,
			h: rect.h - PAD * 2,
		};
		if (inner.w < MIN_SIDE || inner.h < MIN_SIDE) return;

		const weights = sexp.map((child, index) =>
			weighSexp(child, path + '.' + index, spans, metric),
		);
		const sum = weights.reduce((running, value) => running + value, 0) || 1;
		const scale = (inner.w * inner.h) / sum;
		const packed = squarify(
			weights.map((value) => value * scale),
			inner,
		);
		sexp.forEach((child, index) => step(child, path + '.' + index, depth + 1, packed[index]!));
	};

	const weights = tree.map((sexp, index) => weighSexp(sexp, '$.' + index, spans, metric));
	const total = weights.reduce((running, value) => running + value, 0) || 1;
	const scale = (WIDTH * HEIGHT) / total;
	const packed = squarify(
		weights.map((value) => value * scale),
		{ x: 0, y: 0, w: WIDTH, h: HEIGHT },
	);
	tree.forEach((sexp, index) => step(sexp, '$.' + index, 0, packed[index]!));

	return { cells, deepest, total };
};

// ─── the view ────────────────────────────────────────────────────────────────

const Treemap = ({
	tree,
	spans,
	mode,
	blanks,
	marked,
	hovered,
	selected,
	onHover,
	onSelect,
	expandAbbreviations = false,
	kinds = NO_KINDS,
	weightMetric = 'sexps',
}: ViewProperties) => {
	const full = mode === 'full';
	/**
	 * SKELETON REFUSES `'chars'`, AND SO DOES A TREE WITH NO SPANS.
	 *
	 * `match the shape` puts a real tree beside synthetic distractors that have
	 * no spans at all; weighting one by characters and the others by structure
	 * draws them on two scales and hands the student the answer. Worse, in shape
	 * mode character weight LEAKS THE LEXEMES skeleton exists to hide — a long
	 * name shows up as a wide box. Shape mode measures shape.
	 *
	 * The downgrade is said out loud in the caption. A picture that quietly stops
	 * measuring what its legend claims is worse than one that refuses.
	 */
	const metric: WeightMetric =
		weightMetric === 'chars' && (!full || spans === null) ? 'sexps' : weightMetric;
	const downgraded = metric === weightMetric ? null : !full ? 'shape mode' : 'no source';
	/** RULING 2 — empty `kinds` (synthetic tree) means structure-only, not a guess. */
	const lexical = full && kinds.size > 0;
	const { cells, deepest, total } = build(
		tree,
		spans,
		full,
		blanks,
		metric,
		expandAbbreviations,
		lexical ? kinds : null,
	);
	const unit = UNIT[metric];
	const heaviest = cells
		.filter((cell) => cell.depth === 0)
		.reduce<Cell | null>(
			(best, cell) => (best === null || cell.weight > best.weight ? cell : best),
			null,
		);

	return (
		<div className="view-treemap" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>

			{tree.length === 0 ? (
				<p className="empty">
					No area to divide — this source produced <code>[]</code>, so there is no
					weight anywhere. Nothing of this program survived the read.
				</p>
			) : (
				<>
					<svg
						viewBox={`-1 -1 ${WIDTH + 2} ${HEIGHT + 2}`}
						role="img"
						aria-label="treemap of the tree"
					>
						{cells.map((cell) => {
							const { rect } = cell;
							if (rect.w <= 0.5 || rect.h <= 0.5) return null;
							const mark = marked.get(cell.path);
							const blank = blanks.has(cell.path);
							const classes = [
								'cell',
								cell.leaf ? 'leaf' : 'branch',
								cell.kind ? `kind-${cell.kind}` : '',
								blank ? 'blank' : '',
								hovered === cell.path ? 'hovered' : '',
								selected === cell.path ? 'selected' : '',
								mark ? `mark-${mark}` : '',
							]
								.filter(Boolean)
								.join(' ');

							const fits = Math.floor((rect.w - 5) / 6.6);
							const showLeaf =
								cell.leaf && !blank && cell.label !== '' && rect.h >= 11 && fits >= 1;

							return (
								<g key={cell.path}>
									<rect
										className={classes}
										x={rect.x}
										y={rect.y}
										width={rect.w}
										height={rect.h}
										rx={2}
										fill="currentColor"
										fillOpacity={
											cell.leaf
												? 0.13 + Math.min(cell.depth, 6) * 0.035
												: 0.04 + Math.min(cell.depth, 6) * 0.04
										}
										stroke="#8886"
										strokeWidth={0.8}
										onMouseEnter={() => onHover(cell.path)}
										onClick={(event) => {
											event.stopPropagation();
											onSelect(cell.path);
										}}
									>
										<title>
											{`${cell.path} · ${cell.weight} ${unit}${
												full && cell.label !== ''
													? ` · ${cell.label}`
													: ''
											}`}
										</title>
									</rect>
									{blank ? (
										<text
											className="slot"
											x={rect.x + rect.w / 2}
											y={rect.y + rect.h / 2 + 5}
										>
											▁
										</text>
									) : showLeaf ? (
										<text
											className="lex"
											x={rect.x + rect.w / 2}
											y={rect.y + rect.h / 2 + 4}
										>
											{abbreviateLeaf(cell.label, fits)}
										</text>
									) : cell.leaf && !blank && rect.w > 6 && rect.h > 6 ? (
										<circle
											className="dot"
											cx={rect.x + rect.w / 2}
											cy={rect.y + rect.h / 2}
											r={2}
										/>
									) : null}
								</g>
							);
						})}
					</svg>

					<p className="caption">
						<b className={metric === 'chars' ? 'metric chars' : 'metric'}>
							area ∝ {unit}
						</b>
						{downgraded === null ? null : (
							<b className="metric warn">chars off · {downgraded}</b>
						)}
						{total} {unit} across {tree.length} top-level form
						{tree.length === 1 ? '' : 's'} · {cells.length} nodes drawn · {deepest + 1} level
						{deepest === 0 ? '' : 's'}
						{heaviest && tree.length > 1
							? ` · heaviest form ${Math.round((heaviest.weight / total) * 100)}% of the ${unit}`
							: ''}
					</p>
					<p className="caption legend">
						{metric === 'chars'
							? 'chars measures TYPING — rename a variable and the rectangles move.'
							: 'rename anything you like: area is structure, so nothing moves.'}
						{lexical ? ' · leaf colour from the lexer' : ' · nothing to lex: structure only'}
					</p>
				</>
			)}
		</div>
	);
};

const STYLE = `
.view-treemap { font: 13px/1.5 system-ui, sans-serif; }
.view-treemap svg { width: 100%; max-width: 760px; height: auto; display: block; }
.view-treemap .empty { opacity: .75; max-width: 44ch; }
.view-treemap .empty code { font-family: ui-monospace, monospace; }
.view-treemap .cell { cursor: pointer; transition: fill-opacity .08s; }
.view-treemap .cell:hover { fill-opacity: .4; }
.view-treemap .hovered { fill-opacity: .4; }
.view-treemap .selected { stroke: currentColor; stroke-width: 2; }
/* RULING 2 — lexer kinds, never a regex. Muted hues that hold up on both themes;
   they sit BEFORE .blank and .mark-* so those still win. */
.view-treemap .kind-string { fill: #2f9e6b; }
.view-treemap .kind-integer, .view-treemap .kind-decimal { fill: #4a72c8; }
.view-treemap .kind-boolean { fill: #c08a1e; }
.view-treemap .kind-special-form { fill: #8b62c9; }
.view-treemap .kind-abbreviation, .view-treemap .kind-dot { fill: #9a9a9a; }
.view-treemap .blank { fill: none; stroke: currentColor; stroke-dasharray: 4 3; }
.view-treemap .mark-target { fill: currentColor; fill-opacity: .14; stroke: currentColor;
	stroke-width: 1.5; stroke-dasharray: 5 3; }
.view-treemap .mark-right { fill: #37a04a; fill-opacity: .45; }
.view-treemap .mark-wrong { fill: #d25050; fill-opacity: .45; }
.view-treemap .mark-dim { fill-opacity: .04; stroke-opacity: .3; }
.view-treemap text { fill: currentColor; pointer-events: none;
	font-family: ui-monospace, monospace; }
.view-treemap .lex { font-size: 11px; text-anchor: middle; }
.view-treemap .slot { font-size: 14px; text-anchor: middle; opacity: .8; }
.view-treemap .dot { fill: currentColor; opacity: .6; pointer-events: none; }
.view-treemap .caption { margin: .5rem 0 0; font: 11px/1.5 ui-monospace, monospace;
	opacity: .75; }
.view-treemap .caption .metric { font-weight: 600; border: 1px solid #8886; border-radius: 3px;
	padding: 0 .4em; margin-right: .5em; white-space: nowrap; }
.view-treemap .caption .metric.chars, .view-treemap .caption .metric.warn {
	border-style: dashed; }
.view-treemap .legend { opacity: .55; margin-top: .15rem; }
`;

const view: View = {
	id: 'treemap',
	label: 'treemap',
	blurb:
		'Nested rectangles, area ∝ subtree size — the only view that shows how much of the program lives in which form. Area is node count by default, so renaming a variable moves nothing; switch the metric to chars and it measures text instead.',
	needsSource: false,
	render: Treemap,
};

export default view;
