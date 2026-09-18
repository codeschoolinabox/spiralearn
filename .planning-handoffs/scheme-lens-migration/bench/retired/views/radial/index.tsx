/**
 * @file The icicle bent into a circle — a sunburst.
 *
 * Rings are depth, angle is subtree size. The claim under test: **asymmetry and
 * balance pop instantly**. A right-leaning recursion like `fact` spends its
 * depth inside one narrow angular sector, so the picture grows a spike; a
 * balanced form like `sum-of-squares` fills each ring evenly and the picture
 * stays round. A left-to-right layout says the same thing only if you measure
 * it with your eye along an axis.
 *
 * So the ring-coverage strip under the wheel is not decoration: it is the
 * claim, stated as numbers, so the eyeball session can check the picture
 * against them instead of trusting a pretty circle.
 *
 * RULING 3 changed what "subtree size" means here. Angle used to be SPAN
 * LENGTH, which made it identifier length: `sum-of-squares` swallowed a quarter
 * of the wheel for having a long name, and the spike a learner was supposed to
 * read as "this branch carries the recursion" was often just "this branch has
 * the longest word in it". Angle is now `weightMetric`, defaulting to `'sexps'`
 * — node count — so renaming a variable cannot rotate a single wedge. `'chars'`
 * is still selectable and is labelled as such on screen.
 *
 * ─── VERDICT, MEASURED 2026-09-18 — THE SPIKE IS NOT THERE ────────────────────
 *
 * The standing question was whether `'sexps'` weighting rescues the instant
 * read. It does not, and the numbers say it slightly hurts it.
 *
 *   · `fact`, the right-leaning case, puts 29% of the circle on its DEEPEST
 *     ring under `'sexps'` — 29% under `'chars'`, 21% under `'leaves'`. A
 *     quarter of the wheel is a sector, not a spike.
 *   · Balanced `(a (b c) (d e))` against leaning `(a b (c d (e f)))`, the same
 *     six nodes: angle-weighted mean depth 2.86 vs 3.20 under `'sexps'`, a
 *     separation of 0.34 — DOWN from 0.54 under the old `'chars'`. The fix made
 *     the balance signal weaker, because it is the correct fix for AREA and the
 *     two goals were never the same goal.
 *
 * The reason is structural, not tunable. Angular width is monotone in subtree
 * SIZE under all three metrics, and in Scheme the deep branch is also the big
 * branch: `(* n (fact (- n 1)))` is most of `fact`'s body. The flamegraph
 * intuition this view borrowed — a hot deep stack is NARROW because few samples
 * land in it — has no analogue here. Depth and width move together, so the
 * picture can only fan, never spike.
 *
 * What does read instantly is RING COUNT: `fact` 6, `sum-of-squares` 4,
 * `square` 3 — and ring count is identical under all three metrics, so it is
 * exactly the signal the weighting work does not touch. `icicle` shows that
 * same count as scannable rows, with labels that are horizontal instead of
 * squeezed onto a short arc.
 *
 * **RECOMMENDATION: cut `radial`.** Its own header called it "the icicle in
 * polar coordinates" and that is now literally true — same nodes, same depths,
 * same shared `weighSexp` — with the one claim that justified the second copy
 * measured false. The weighting fix is worth keeping; it belongs in `treemap`,
 * which is a weight view on purpose.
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
// for the span first and counted leaves only as a fallback — so with a source
// present, every angle on the wheel was a character count.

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

// ─── geometry ────────────────────────────────────────────────────────────────

const CX = 310;
const CY = 310;
const R_OUTER = 292;
const R_INNER = 36;
const TAU = Math.PI * 2;

const round = (value: number): string => (Math.round(value * 100) / 100).toString();

const polar = (radius: number, angle: number): [number, number] => [
	CX + radius * Math.cos(angle),
	CY + radius * Math.sin(angle),
];

/** An annular sector. Angles run clockwise from 12 o'clock. */
const arcPath = (r0: number, r1: number, a0: number, a1: number): string => {
	const large = a1 - a0 > Math.PI ? 1 : 0;
	const [xo0, yo0] = polar(r1, a0);
	const [xo1, yo1] = polar(r1, a1);
	const [xi1, yi1] = polar(r0, a1);
	const [xi0, yi0] = polar(r0, a0);
	return [
		`M ${round(xo0)} ${round(yo0)}`,
		`A ${round(r1)} ${round(r1)} 0 ${large} 1 ${round(xo1)} ${round(yo1)}`,
		`L ${round(xi1)} ${round(yi1)}`,
		`A ${round(r0)} ${round(r0)} 0 ${large} 0 ${round(xi0)} ${round(yi0)}`,
		'Z',
	].join(' ');
};

// ─── the wheel ───────────────────────────────────────────────────────────────

type Wedge = {
	readonly path: SexpPath;
	readonly depth: number;
	readonly a0: number;
	readonly a1: number;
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
): { readonly wedges: readonly Wedge[]; readonly deepest: number } => {
	const wedges: Wedge[] = [];
	let deepest = 0;

	const step = (sexp: Sexp, path: SexpPath, depth: number, a0: number, a1: number): void => {
		const leaf = typeof sexp === 'string';
		wedges.push({
			path,
			depth,
			a0,
			a1,
			leaf,
			/**
			 * ONLY LEAVES CARRY TEXT. Labelling a branch with its head lexeme was
			 * tried and thrown out: the head is already drawn as that branch's own
			 * first child, so `fact` came out three times in adjacent rings. A
			 * branch has no name; it has a first element, and that element is
			 * already on screen.
			 *
			 * RULING 1 — and it goes through `displayLeaf`, never an ad hoc swap.
			 */
			label: full && leaf ? displayLeaf(sexp, expand) : '',
			/**
			 * RULING 2 — colour by path from the real lexer. `kinds` is null for a
			 * synthetic tree and then a wedge simply has no kind: structure-only,
			 * which is the honest degrade. Guessing from text is the retired regex.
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
		if (leaf || sexp.length === 0) return;

		const weights = sexp.map((child, index) =>
			weighSexp(child, path + '.' + index, spans, metric),
		);
		const total = weights.reduce((sum, value) => sum + value, 0) || 1;
		let cursor = a0;
		sexp.forEach((child, index) => {
			const width = ((a1 - a0) * weights[index]!) / total;
			step(child, path + '.' + index, depth + 1, cursor, cursor + width);
			cursor += width;
		});
	};

	const tops = tree.map((sexp, index) => weighSexp(sexp, '$.' + index, spans, metric));
	const total = tops.reduce((sum, value) => sum + value, 0) || 1;
	let cursor = -Math.PI / 2;
	tree.forEach((sexp, index) => {
		const width = (TAU * tops[index]!) / total;
		step(sexp, '$.' + index, 0, cursor, cursor + width);
		cursor += width;
	});

	return { wedges, deepest };
};

// ─── the view ────────────────────────────────────────────────────────────────

const Radial = ({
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
	 * name shows up as a wide wedge. Shape mode measures shape.
	 *
	 * The downgrade is said out loud in the caption rather than applied quietly.
	 */
	const metric: WeightMetric =
		weightMetric === 'chars' && (!full || spans === null) ? 'sexps' : weightMetric;
	const downgraded = metric === weightMetric ? null : !full ? 'shape mode' : 'no source';
	/** RULING 2 — empty `kinds` (synthetic tree) means structure-only, not a guess. */
	const lexical = full && kinds.size > 0;
	const { wedges, deepest } = build(
		tree,
		spans,
		full,
		blanks,
		metric,
		expandAbbreviations,
		lexical ? kinds : null,
	);
	const rings = deepest + 1;
	const ringWidth = (R_OUTER - R_INNER) / rings;

	// The claim, as numbers: how much of the circle each ring actually covers.
	const coverage: number[] = new Array(rings).fill(0);
	for (const wedge of wedges) coverage[wedge.depth]! += wedge.a1 - wedge.a0;

	const unit = UNIT[metric];

	return (
		<div className="view-radial" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>

			{tree.length === 0 ? (
				<p className="empty">
					Nothing to draw — this source produced <code>[]</code>, no forms at all.
					The wheel needs at least one bracketed form or one bare token.
				</p>
			) : (
				<>
					<svg viewBox="0 0 620 620" role="img" aria-label="sunburst of the tree">
						<circle
							className="hub"
							cx={CX}
							cy={CY}
							r={R_INNER - 2}
							fill="none"
							stroke="#8886"
						/>
						{wedges.map((wedge) => {
							const r0 = R_INNER + wedge.depth * ringWidth;
							const r1 = r0 + ringWidth;
							const pad = Math.min(0.02, (wedge.a1 - wedge.a0) * 0.12);
							const a0 = wedge.a0 + pad;
							const a1 = wedge.a1 - pad;
							const mark = marked.get(wedge.path);
							const blank = blanks.has(wedge.path);
							const classes = [
								'wedge',
								wedge.leaf ? 'leaf' : 'branch',
								wedge.kind ? `kind-${wedge.kind}` : '',
								blank ? 'blank' : '',
								hovered === wedge.path ? 'hovered' : '',
								selected === wedge.path ? 'selected' : '',
								mark ? `mark-${mark}` : '',
							]
								.filter(Boolean)
								.join(' ');

							const midAngle = (a0 + a1) / 2;
							const midRadius = (r0 + r1) / 2;
							const [tx, ty] = polar(midRadius, midAngle);
							const arc = (a1 - a0) * midRadius;
							const room = Math.min(arc, ringWidth * 2.4);
							const showLabel =
								full && !blank && wedge.label !== '' && room > 26 && ringWidth > 13;

							return (
								<g key={wedge.path}>
									<path
										className={classes}
										d={arcPath(r0 + 0.6, r1 - 0.6, a0, a1)}
										fill="currentColor"
										fillOpacity={
											wedge.leaf
												? 0.12 + Math.min(wedge.depth, 6) * 0.035
												: 0.06 + Math.min(wedge.depth, 6) * 0.05
										}
										stroke="#8886"
										strokeWidth={0.75}
										onMouseEnter={() => onHover(wedge.path)}
										onClick={(event) => {
											event.stopPropagation();
											onSelect(wedge.path);
										}}
									>
										<title>
											{`${wedge.path} · ${wedge.weight} ${unit}${
												full && wedge.label !== ''
													? ` · ${wedge.label}`
													: ''
											}`}
										</title>
									</path>
									{blank ? (
										<text className="slot" x={tx} y={ty + 5}>
											▁
										</text>
									) : showLabel ? (
										<text className="label" x={tx} y={ty + 4}>
											{abbreviateLeaf(wedge.label, Math.max(1, Math.floor(room / 7)))}
										</text>
									) : wedge.leaf ? (
										<circle className="dot" cx={tx} cy={ty} r={2} />
									) : null}
								</g>
							);
						})}
						<text className="hub-count" x={CX} y={CY + 5}>
							{wedges.length}
						</text>
					</svg>

					<div className="readout">
						<p className="caption">
							<b className={metric === 'chars' ? 'metric chars' : 'metric'}>
								angle ∝ {unit}
							</b>
							{downgraded === null ? null : (
								<b className="metric warn">chars off · {downgraded}</b>
							)}
							{wedges.length} node{wedges.length === 1 ? '' : 's'} drawn · {rings} ring
							{rings === 1 ? '' : 's'}
						</p>
						<ol className="rings">
							{coverage.map((covered, depth) => {
								const share = Math.round((covered / TAU) * 100);
								return (
									<li key={depth}>
										<span className="d">ring {depth}</span>
										<span className="bar">
											<span className="fill" style={{ width: share + '%' }} />
										</span>
										<span className="pct">{share}%</span>
									</li>
								);
							})}
						</ol>
						<p className="note">
							Even bars = a balanced form. Bars that shrink a little at a time =
							one branch carrying all the depth.
							{metric === 'chars'
								? ' Careful: under chars a long NAME also eats a ring, so a short bar may mean nothing but a verbose identifier.'
								: ' Under ' + unit + ' a bar can only shrink where the tree actually stops.'}
						</p>
					</div>
				</>
			)}
		</div>
	);
};

const STYLE = `
.view-radial { font: 13px/1.5 system-ui, sans-serif; display: flex; flex-wrap: wrap;
	gap: 1rem; align-items: flex-start; }
.view-radial svg { flex: 1 1 320px; max-width: 520px; min-width: 240px; height: auto;
	display: block; }
.view-radial .empty { opacity: .75; max-width: 42ch; }
.view-radial .empty code { font-family: ui-monospace, monospace; }
.view-radial .wedge { cursor: pointer; transition: fill-opacity .08s; }
.view-radial .wedge:hover { fill-opacity: .42; }
.view-radial .hovered { fill-opacity: .42; }
.view-radial .selected { stroke: currentColor; stroke-width: 2; }
/* RULING 2 — lexer kinds, never a regex. Muted hues that hold up on both themes;
   they sit BEFORE .blank and .mark-* so those still win. */
.view-radial .kind-string { fill: #2f9e6b; }
.view-radial .kind-integer, .view-radial .kind-decimal { fill: #4a72c8; }
.view-radial .kind-boolean { fill: #c08a1e; }
.view-radial .kind-special-form { fill: #8b62c9; }
.view-radial .kind-abbreviation, .view-radial .kind-dot { fill: #9a9a9a; }
.view-radial .blank { fill: none; stroke: currentColor; stroke-dasharray: 4 3; }
.view-radial .mark-target { fill: currentColor; fill-opacity: .16; stroke: currentColor;
	stroke-width: 1.5; stroke-dasharray: 5 3; }
.view-radial .mark-right { fill: #37a04a; fill-opacity: .5; }
.view-radial .mark-wrong { fill: #d25050; fill-opacity: .5; }
.view-radial .mark-dim { fill-opacity: .05; stroke-opacity: .3; }
.view-radial text { fill: currentColor; text-anchor: middle; pointer-events: none;
	font-family: ui-monospace, monospace; }
.view-radial .label { font-size: 13px; }
.view-radial .slot { font-size: 15px; opacity: .8; }
.view-radial .dot { fill: currentColor; opacity: .75; pointer-events: none; }
.view-radial .hub-count { font-size: 17px; opacity: .55; }
.view-radial .readout { flex: 1 1 200px; min-width: 190px; }
.view-radial .caption { margin: 0 0 .5rem; font-family: ui-monospace, monospace;
	font-size: 12px; opacity: .8; }
.view-radial .caption .metric { font-weight: 600; border: 1px solid #8886; border-radius: 3px;
	padding: 0 .4em; margin-right: .5em; white-space: nowrap; }
.view-radial .caption .metric.chars, .view-radial .caption .metric.warn {
	border-style: dashed; }
.view-radial .rings { list-style: none; margin: 0 0 .6rem; padding: 0;
	font: 11px/1.4 ui-monospace, monospace; }
.view-radial .rings li { display: flex; align-items: center; gap: .4rem; margin: 2px 0; }
.view-radial .rings .d { width: 5.5ch; opacity: .7; }
.view-radial .rings .bar { flex: 1; height: 8px; background: #8882; border-radius: 2px;
	overflow: hidden; }
.view-radial .rings .fill { display: block; height: 100%; background: currentColor;
	opacity: .45; }
.view-radial .rings .pct { width: 4ch; text-align: right; opacity: .7; }
.view-radial .note { margin: 0; font-size: 11px; opacity: .6; max-width: 34ch; }
`;

const view: View = {
	id: 'radial',
	label: 'radial',
	blurb:
		'The icicle in polar coordinates — rings are depth, angle is subtree size. MEASURED: the promised spike never appears (see the file header); ring count is the only instant read, and icicle shows it better.',
	needsSource: false,
	render: Radial,
};

export default view;
