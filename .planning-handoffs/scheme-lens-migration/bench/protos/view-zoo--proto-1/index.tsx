/**
 * @file THE VIEW ZOO — every registered view drawing the same source at once.
 *
 * Not an exercise. A research instrument, and the only surface in the bench
 * where the *view* axis is the thing under test rather than the thing chosen.
 * The bench's global picker answers "which picture do I want"; this answers
 * "which pictures are worth keeping", which is a question you can only ask with
 * all of them on one screen, drawing one tree, at one moment.
 *
 * Three things make the panels COMPARE rather than merely coexist:
 *
 *   1. One shared `hovered`/`selected`. Point at a node in any panel and every
 *      other panel must light the same path. A panel that stays dark is not
 *      honouring the contract — this screen is how you find that out, and it
 *      cannot be found any other way. THIS IS THE ZOO'S BEST PROPERTY and it is
 *      untouched by the wave-3 re-frame.
 *   2. One shared `mode`. `skeleton` is contract rule 3; flip it here and the
 *      views that leak a lexeme are visible side by side with the ones that do not.
 *   3. One shared `blanks`/`marked` ("contract stress"). Those two fields are
 *      the half of `ViewProperties` that no single exercise exercises across all
 *      views at once. Here they do.
 *
 * It reads `props.views` and renders whatever is there. Never a hardcoded list:
 * views land and are retired concurrently, and a catalogue that needs editing
 * every time one moves is not a catalogue. It showed twelve panels on
 * 2026-09-18 and shows eight now without a line of change here.
 *
 * WAVE 3 RE-FRAME. A catalogue is not an exercise, so it adopts only what fits.
 *
 *   - `task` is an instruction to LOOK, which is the only imperative a catalogue
 *     honestly has.
 *   - NO KNOBS, deliberately. This surface reported, before the shell existed,
 *     that the bench's `difficulty` is meaningless here — there is no exercise
 *     to be hard — and it used to launder that into panel width, which is a
 *     fake knob wearing a real one's clothes. A declared knob must mean
 *     something. Difficulty is now ignored outright and the help says so. The
 *     four instrument axes below are `tools`, not settings: they are what the
 *     screen is FOR, and collapsing them would be collapsing the instrument.
 *   - The hand-rolled crumb strip is gone; `<PathTrail>` is the shared one, and
 *     it names head position, which the strip never did.
 *   - The catalogue is disclosed per verdict rather than dumped as fourteen
 *     cards at once — its own author's "grouped by verdict" made literal.
 *
 * AND THE THING A CATALOGUE MUST NOT DO IS FORGET. Four views were retired on
 * 2026-09-18 and dropping them silently would have made this screen claim, by
 * omission, that they were never tried. They are now a KILLED section carrying
 * the measured reasons from `retired/README.md`. One entry moved the other way:
 * `box-and-pointer` was listed here as out of reach, and it is now `pairs` in
 * the grid above — the catalogue's own rule is that a row is deleted by
 * building it, but a row that RECORDS its own construction is worth more than
 * a deleted one.
 */

import { Component, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import type {
	Proto,
	ProtoProperties,
	SexpPath,
	View,
	ViewMode,
	ViewProperties,
} from '../../harness/contract.js';
import {
	consAsSexp,
	consSpansAsSpans,
	makeRandom,
	sexpAt,
	translatePath,
	walkSexps,
} from '../../harness/contract.js';
import { Disclosure, Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback } from '../../harness/shell/index.js';

// ─── The catalogue of what is NOT in the grid ────────────────────────────────
// Deliberately data, not prose, so the verdict column can be counted and so a
// later wave can move a row by building it or killing it.

type Verdict = 'built' | 'build' | 'blocked' | 'maybe' | 'no';

type Absent = {
	readonly name: string;
	readonly verdict: Verdict;
	/** What it would show that nothing in the grid above shows. One line. */
	readonly shows: string;
	/** Why that verdict. The opinion, including who killed it and when. */
	readonly note: string;
};

const ABSENT: ReadonlyArray<Absent> = [
	{
		name: 'box-and-pointer',
		verdict: 'built',
		shows:
			'Pairs instead of forms: (1 2 3) as three cons cells whose cdrs chain off to the right — the one picture in which a dotted tail, a shared sublist and an improper list stop being ordinary leaves in a row.',
		note:
			'BUILT, and it is `pairs` in the grid above. Listed here as "out of reach" while `reading/read.ts` was a stub and `skim` handed back ["1","2",".","3"] with the dot as a leaf spelled "." — the unblocker was a new `skimming/skim-cons.ts` entry point and the `ConsProjection` second shape, not `read`. WHAT IT COST, and worth knowing before anything else is built across the two shapes: the cons↔element path link is PARTIAL BY CONSTRUCTION. Measured over 23 sources — elements→cons 94.3%, cons→elements 65.4%. The missing 5.7% is the `.` leaf, which the cons surface consumes as syntax; the missing 34.6% is structural pairs, since `(1 2 3)`’s cdr cell stands for the sublist `(2 3)` that nobody wrote and no element node spans. That second number is not a defect to fix — it IS the lesson, because the element grammar simply has fewer nodes than the cons grammar. Kept in the catalogue rather than deleted: the row is the record that the blocker was real, what dissolved it, and what the crossing costs.',
	},
	{
		name: 'shared-subtree DAG (hash-consing)',
		verdict: 'build',
		shows:
			'Identical subtrees collapsed into one node with several parents — a program’s self-similarity as a shape. (square x) and (square y) differ; (* x x) twice is the same thing twice, and no panel above can say so.',
		note:
			'Highest new information per line of code in this list. Canonicalise each subtree to a key, count keys, draw the distinct ones once with fan-in. Every view in the grid is a TREE renderer, so repetition is structurally invisible to all of them at once — that is a gap in the axis, not a missing skin. It also gives "abstract this repeated expression" a picture, which is most of chapter 1.',
	},
	{
		name: 'two-tree diff / ghost overlay',
		verdict: 'build',
		shows:
			'Two shapes in one frame, the second drawn as a ghost behind the first: the picture of an EDIT rather than of a program. What moved, what was wrapped, what was swapped.',
		note:
			'`shape-match`’s own agent flags "spot-the-difference" as its main risk, and its fix so far has been better *prose* diagnostics. A diff view is the direct answer, and it is a view, not an exercise. Note it needs the contract widened — `ViewProperties` carries exactly one `tree` — which is an argument for building it now, while the contract is still soft.',
	},
	{
		name: 'Mondrian / alternating splits',
		verdict: 'build',
		shows:
			'Nesting as pure area with no edges and no labels: each form splits its box among its children, and the split direction flips per depth, so depth is read as the axis turning. Wide-and-shallow versus narrow-and-deep is legible from across the room.',
		note:
			'It was pencilled in as "build it after treemap lands, then keep whichever reads better" — and treemap was killed on 2026-09-18 for a reason that does NOT carry over: treemap sized by weight, and at SICP snippet size there is not enough mass for area to say anything. Mondrian keeps equal shares and written order, so it is not measuring mass at all; it is measuring the axis turning. That makes it the surviving half of the area idea, and the one worth trying — but note that the comparison it was meant to win is now unavailable, so it has to stand on its own against `icicle`.',
	},
	{
		name: 'dendrogram',
		verdict: 'maybe',
		shows:
			'Orthogonal elbows with every leaf aligned on one baseline: depth read as distance from the bottom, and two programs of the same leaf count lining up leaf-for-leaf so they can be compared column by column.',
		note:
			'The risk is that it is `tree` with a different edge router — a skin, not an answer. It earns its slot only if leaf alignment beats the tree view at comparing two shapes, which is a question the diff view above asks better. Build the diff first; if the diff needs aligned leaves, the dendrogram falls out of it for free.',
	},
	{
		name: 'sound / rhythm',
		verdict: 'maybe',
		shows:
			'Depth as pitch, form boundaries as onsets: the only projection that runs in TIME rather than space, so the long descent into (* n (fact (- n 1))) is felt as a phrase rather than measured as a number.',
		note:
			'A genuine second channel, and the only entry here that works with the screen off — which makes it the only accessibility answer in the list that is not a consolation prize. But it cannot be eyeballed in this bench, cannot be screenshotted into a curriculum, and needs WebAudio, which the proto brief forbids. Prototype it outside the bench or not at all; do not let it into a wave whose gate is a render check.',
	},
	{
		name: 'Venn / bubble sets (containment blobs)',
		verdict: 'maybe',
		shows:
			'Containment with no axis bias: a form is a blob drawn around its children, so the picture asserts "is inside" and nothing else — no left-to-right, no top-to-bottom, no implied ordering.',
		note:
			'Which is also the objection: written order in Scheme is the argument list, and a view that drops it drops semantics. Worth exactly one proto, as an experiment in whether losing order is clarifying (nesting alone, at last) or fatal. My guess is fatal, same as force-directed below, and `circles` — killed 2026-09-18 — is now evidence for it: a ring hid written order and that was one of the three measured reasons it lost.',
	},
	{
		name: 'bracket skeleton (delete every non-bracket character)',
		verdict: 'maybe',
		shows:
			'The typing with the language removed: ((( ) ) ((( ))) as the entire picture. The honest floor that every fancier view has to beat.',
		note:
			'Probably not a view but a MODE — it is what `skeleton` should mean for the source-drawn views (skyline, arcs, rainbow, stack-scrub). Add it there before adding a ninth panel. Cheap enough that it is worth having as the control in any comparison: if a drawn view does not beat the bracket skeleton, it is decoration.',
	},
	{
		name: 'arity / depth histogram',
		verdict: 'maybe',
		shows:
			'Not the program but its distribution: how many two-element forms, how deep the deepest, where the mass sits. The only one that answers "is this snippet like that snippet" without drawing either.',
		note:
			'Useful to a curriculum author choosing exercises, useless to a student reading one snippet. Build it for the authoring tool, not for the lens — and note that it wants `LensConfig`’s named fields (wave finding #1, now the shell’s declared `Knob`s), because "how hard is this snippet" is exactly the number one `difficulty` slider failed to be.',
	},
	{
		name: 'indented outline',
		verdict: 'no',
		shows:
			'Depth as a left margin, one node per line: the structure as a table of contents.',
		note:
			'TRIED AND KILLED — `tree-render--proto-2`, eyeball session 2026-09-18, verdict "not helpful". It lost because it is the source text with extra whitespace: it adds a column of indentation that well-formatted Scheme already had, while destroying the line breaks the author chose. Worse, its inline-when-it-fits rule made the indentation inconsistent by design, so depth was not reliably readable off the left edge — the one and only thing an outline is for. Salvage kept (`indexSource`, now shared by every view); the picture is dead. It also coloured leaves with a hand-rolled regex, implying a lexical classification `skimming` deliberately refuses to publish: do not reintroduce that with it.',
	},
	{
		name: 'force-directed',
		verdict: 'no',
		shows:
			'Springs and repulsion; clusters emerging from the edges rather than being imposed by a layout.',
		note:
			'A tree has no clusters that its nesting does not already state, so the emergence is theatre — and the layout destroys sibling order. Written order is not decoration in Scheme, it is the argument list. Any view in which (- n 1) can settle as (1 n -) is lying about the program, and it will do so differently on every reload, which also breaks the one thing the bench needs: holding everything still except the variable under test.',
	},
	{
		name: 'nested tables',
		verdict: 'no',
		shows:
			'The structure as nested HTML tables: the only rendering here that survives copy-paste into a document, and the only one a screen reader announces as nesting.',
		note:
			'The need is real and nothing else in the zoo answers it — but the answer is ARIA and semantics inside the existing views, not a ninth picture nobody looks at. The copy-paste half used to be covered by `signature`, the one-line linear rendering, and that view was retired on 2026-09-18, so NOTHING covers it now. Take the accessibility argument seriously and spend it on the eight views that survive rather than on a table.',
	},
	{
		name: 'adjacency matrix',
		verdict: 'no',
		shows:
			'An n×n grid with a dot at (parent, child): the standard answer for graphs.',
		note:
			'Wrong for trees. n² cells to state n−1 edges, with row ordering silently doing all the work — reorder the rows and the "structure" you were reading changes. Listed only so nobody proposes it a second time.',
	},
	{
		name: 'evaluation / pipe diagram (values flowing up)',
		verdict: 'blocked',
		shows:
			'What the program DOES: arguments flowing into a form, a value coming back out, the substitution model as a picture.',
		note:
			'What a student actually wants, and what every panel above refuses on principle: `skimming` publishes no semantics — not even a leaf’s kind, since `Leaf` is `string`, full stop. Further out of reach than box-and-pointer was: that one needed a second projection and got one, this one needs an evaluator. Worth naming anyway, because it is the honest answer to "why does none of this tell me what the code means".',
	},
];

/**
 * THE KILLED. Four views retired 2026-09-18, with the measured reasons from
 * `retired/README.md` rather than a line saying they are gone.
 *
 * Three of the four were named as kill candidates BY THEIR OWN AUTHORS before
 * anyone looked at them, which is the strongest single result this screen has
 * produced: the redundancy the zoo made visible was real, and measurable in
 * advance.
 */
type Killed = {
	readonly name: string;
	readonly was: string;
	readonly why: string;
	readonly kept: string;
	readonly selfNamed: boolean;
};

const KILLED: ReadonlyArray<Killed> = [
	{
		name: 'treemap',
		was: 'The only view that showed WEIGHT — a genuine gap in the axis, and the reason it was built.',
		why: 'At SICP snippet size there is not enough mass for area to say anything, and its honest metric (`sexps`) makes it a coarser `icicle`.',
		kept: 'The weighting work was not wasted: it produced `weighSexp`, the rename test, and the rule that SKELETON MODE MUST IGNORE SPANS — which `icicle` turned out to be violating.',
		selfNamed: false,
	},
	{
		name: 'signature',
		was: 'The view contract’s first reference implementation, and the only one-line, copyable, diffable rendering in the family.',
		why: 'Cut with the rest of the containment cluster.',
		kept: 'Its role as reference view passed to `boxes` — 182 lines, the smallest remaining, and it satisfies the whole contract. Its copy-paste property passed to nothing, which is why `nested tables` above is still an open need.',
		selfNamed: false,
	},
	{
		name: 'circles',
		was: 'Nesting as enclosure, drawn as rings rather than as boxes.',
		why: 'Its own author’s kill candidate, with numbers: enclosure costs MULTIPLICATIVELY in depth (`factorial` measured 1067px against two text lines as `boxes`), labels do not fit inside circles, and a ring hides written order — fatal when (- n 1) ≠ (1 n -) and `shape-match`’s commonest near miss is "these two siblings are the wrong way round".',
		kept: 'The written-order objection, now the standing argument against every order-free layout in the maybe list.',
		selfNamed: true,
	},
	{
		name: 'radial',
		was: 'The icicle in polar coordinates: depth as rings, subtree size as angular width.',
		why: 'Its own author’s kill candidate, with numbers: switching to structural weighting made the balance signal WORSE — separation 0.34, down from 0.54. Structural and not tunable: angular width is monotone in subtree size, and in Scheme the deep branch is also the big branch, so the picture can only fan, never spike. The flamegraph intuition it borrowed has no analogue here.',
		kept: 'What read instantly was ring count, identical under every metric — the one signal weighting cannot touch, and `icicle` already shows it with horizontal labels.',
		selfNamed: true,
	},
];

const VERDICT_ORDER: ReadonlyArray<Verdict> = ['built', 'build', 'blocked', 'maybe', 'no'];
const VERDICT_WORD: Record<Verdict, string> = {
	built: 'built — it is in the grid',
	build: 'worth building',
	blocked: 'out of reach',
	maybe: 'unproven',
	no: 'rejected',
};
const VERDICT_CHIP: Record<Verdict, string> = {
	built: 'built',
	build: 'build it',
	blocked: 'out of reach',
	maybe: 'maybe',
	no: 'no',
};

// ─── One panel, boundaried ───────────────────────────────────────────────────
// A catalogue renders code it does not own, written concurrently by other
// agents. One `undefined.map` in one view must cost one panel, not the screen.
// (Note this only saves the browser: react-dom/server does not run error
// boundaries, so `harness/check.mjs` still fails honestly on a throwing view.)

class PanelBoundary extends Component<
	{ readonly viewId: string; readonly children: ReactNode },
	{ readonly error: Error | null }
> {
	state = { error: null as Error | null };

	static getDerivedStateFromError(error: Error) {
		return { error };
	}

	render() {
		const { error } = this.state;
		if (!error) return this.props.children;
		return (
			<div className="threw">
				<strong>{this.props.viewId} threw.</strong>
				<div>{error.message}</div>
			</div>
		);
	}
}

// ─── The proto ───────────────────────────────────────────────────────────────

const EMPTY_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();
const EMPTY_MARKED: ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'> = new Map();

/** Fixed, because `difficulty` is not a real axis here — see the file header. */
const PANEL_WIDTH = 340;
const CANVAS_HEIGHT = 260;

type Layout = 'grid' | 'solo' | 'both';

const ViewZoo = (properties: ProtoProperties) => {
	const { source, skim, seed, views, view, selectView } = properties;
	// Read defensively: the projection axis landed after this proto did.
	const projection = properties.projection ?? 'elements';
	const selectProjection = properties.selectProjection ?? (() => {});
	const consProjection = properties.cons ?? null;

	const [hovered, setHovered] = useState<SexpPath | null>(null);
	const [selected, setSelected] = useState<SexpPath | null>(null);
	const [mode, setMode] = useState<ViewMode>('full');
	const [layout, setLayout] = useState<Layout>('grid');
	const [withheld, setWithheld] = useState(false);
	const [stress, setStress] = useState(false);
	const [refused, setRefused] = useState(false);

	const solo = layout === 'solo';

	const paths = useMemo(() => {
		const all: Array<SexpPath> = [];
		const leaves: Array<SexpPath> = [];
		walkSexps(skim.tree, (sexp, path) => {
			all.push(path);
			if (typeof sexp === 'string') leaves.push(path);
		});
		return { all, leaves };
	}, [skim]);

	const { blanks, marked } = useMemo(() => {
		if (!stress) return { blanks: EMPTY_BLANKS, marked: EMPTY_MARKED };
		const random = makeRandom(seed);
		const pick = (pool: ReadonlyArray<SexpPath>): SexpPath | null =>
			pool.length === 0 ? null : (pool[Math.floor(random() * pool.length)] ?? null);

		const nextBlanks = new Set<SexpPath>();
		const blank = pick(paths.leaves);
		if (blank) nextBlanks.add(blank);

		const nextMarked = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
		for (const kind of ['right', 'wrong', 'dim'] as const) {
			const path = pick(paths.all);
			if (path && !nextMarked.has(path)) nextMarked.set(path, kind);
		}
		if (selected) nextMarked.set(selected, 'target');
		return { blanks: nextBlanks, marked: nextMarked };
	}, [stress, seed, paths, selected]);

	// ── the projection axis ────────────────────────────────────────────────────
	//
	// The harness translates paths BOTH WAYS for a view it dressed — down on the
	// way in, and back up out of `onHover`/`onSelect` — so a path arriving from a
	// grid panel is already in this screen's own (element) terms, whatever
	// projection that panel happened to be drawing. Nothing to do here, and
	// deliberately nothing done: a second translation would undo the first.
	//
	// The ONE case the harness cannot cover is `both` mode below, where the zoo
	// substitutes the cons tree itself while the bench's global toggle still says
	// `elements`. The harness sees no substitution and so does not translate. That
	// panel, and only that panel, translates its own paths back.
	//
	// Some cells have no element counterpart: `(1 2 3)`'s cdr cell stands for the
	// sublist `(2 3)`, which nobody wrote. Measured cons→elements coverage is
	// 65.4%. A refusal is SAID OUT LOUD, not swallowed — a learner who points at
	// a cell and sees nothing light up has been lied to about why.
	const elementSide = useMemo(
		() => ({ tree: skim.tree, spans: skim.spans }),
		[skim],
	);
	const consSide = useMemo(
		() =>
			consProjection
				? {
						tree: consAsSexp(consProjection.tree),
						spans: consSpansAsSpans(consProjection.spans as never),
					}
				: null,
		[consProjection],
	);

	/** Only for the `both`-mode cons panel — see the note above. */
	const fromConsPanel = (path: SexpPath | null): SexpPath | null => {
		if (path === null || consSide === null) return path;
		const moved = translatePath(path, consSide as never, elementSide as never);
		setRefused(moved === null);
		return moved;
	};

	const takeHover = (path: SexpPath | null) => setHovered(path);
	const takeSelect = (path: SexpPath | null) =>
		setSelected((previous) => (path !== null && previous === path ? null : path));

	const basePanelProperties = {
		tree: skim.tree,
		spans: withheld ? null : skim.spans,
		source: withheld ? null : source,
		failures: skim.failures,
		mode,
		blanks,
		marked,
		hovered,
		selected,
		projection,
		cons: consProjection,
		onHover: takeHover,
		onSelect: takeSelect,
	} as unknown as ViewProperties;

	/**
	 * `both` mode substitutes the cons tree ITSELF for the right-hand panel,
	 * rather than asking the harness to do it — the harness's substitution is
	 * driven by the bench's single global projection and cannot be asked for two
	 * answers at once. That is also why entering `both` pins the global toggle to
	 * `elements`: with it on `cons` the harness would convert the left panel too
	 * and the pair would be two identical drawings.
	 */
	const toCons = (path: SexpPath | null): SexpPath | null =>
		path === null || consSide === null
			? null
			: translatePath(path, elementSide as never, consSide as never);

	const consPanelProperties: ViewProperties | null =
		consSide === null
			? null
			: ({
					...(basePanelProperties as unknown as Record<string, unknown>),
					tree: consSide.tree,
					spans: withheld ? null : consSide.spans,
					hovered: toCons(hovered),
					selected: toCons(selected),
					// Contract stress has to cross too, or the pair is being fed two
					// different tests and stops being a comparison.
					marked: new Map(
						[...marked]
							.map(([path, mark]) => [toCons(path), mark] as const)
							.filter(([path]) => path !== null),
					),
					blanks: new Set([...blanks].map(toCons).filter((path) => path !== null)),
					projection: 'cons',
					onHover: (path: SexpPath | null) => setHovered(fromConsPanel(path)),
					onSelect: (path: SexpPath | null) => takeSelect(fromConsPanel(path)),
				} as unknown as ViewProperties);

	const focus = hovered ?? selected;
	const focusSexp = focus === null ? undefined : sexpAt(skim.tree, focus);
	const focusSpan = focus === null ? undefined : skim.spans[focus];
	const focusSlice =
		focusSpan === undefined ? null : source.slice(focusSpan.start, focusSpan.end);

	const soloView = views.find((candidate) => candidate.id === view?.id) ?? views[0];
	const shown = solo ? (soloView ? [soloView] : []) : views;
	const withheldCount = views.filter((candidate) => candidate.needsSource).length;

	const counts = ABSENT.reduce<Record<Verdict, number>>(
		(totals, entry) => ({ ...totals, [entry.verdict]: totals[entry.verdict] + 1 }),
		{ built: 0, build: 0, blocked: 0, maybe: 0, no: 0 },
	);

	const gridStyle = {
		'--panel': solo ? '100%' : `${PANEL_WIDTH}px`,
		'--canvas': `${CANVAS_HEIGHT}px`,
	} as CSSProperties;

	const drawsCons = (candidate: View): boolean =>
		(candidate.projections ?? ['elements']).includes('cons');

	/** `shape` is null in grid/solo (the harness's global toggle owns it) and
	 *  'elements' | 'cons' in `both`, where the zoo pairs a view with itself. */
	const panelOf = (candidate: View, shape: 'elements' | 'cons' | null = null) => {
		const gated = withheld && candidate.needsSource;
		const consPanel = shape === 'cons';
		const unavailable = consPanel && (!drawsCons(candidate) || consPanelProperties === null);
		const panelProperties = consPanel ? consPanelProperties : basePanelProperties;
		return (
			<figure
				className={`panel${gated ? ' gated' : ''}${unavailable ? ' gated' : ''}`}
				key={candidate.id + ':' + (shape ?? 'global')}
			>
				<figcaption>
					<span className="vlabel">{candidate.label}</span>
					{shape !== null && (
						<span className={`shape-chip ${shape}`}>
							{shape === 'cons' ? 'cons cells' : 'elements'}
						</span>
					)}
					<code className="vid">{candidate.id}</code>
					<span
						className={`needs ${candidate.needsSource ? 'yes' : 'no'}`}
						title={
							candidate.needsSource
								? 'needsSource: true — drawn ON the text. Unoffered when source is null; an exercise that hides the source must filter it out.'
								: 'needsSource: false — drawn from the tree alone, so it works with no source at all.'
						}
					>
						{candidate.needsSource ? 'needs source' : 'tree only'}
					</span>
					{layout === 'grid' && views.length > 1 && (
						<button
							type="button"
							className="zoo-btn solo"
							onClick={() => {
								selectView(candidate.id);
								setLayout('solo');
							}}
							title="Show this one full width (and make it the bench's current view)"
						>
							solo
						</button>
					)}
					{shape === null && <p className="vblurb">{candidate.blurb}</p>}
				</figcaption>
				<div className="canvas">
					{gated ? (
						<p className="gate">
							<strong>Withheld.</strong> This view has <code>needsSource: true</code>, and the
							source is currently <code>null</code>. A view drawn on the text has nothing to
							draw on — so the exercise must not offer it, which is contract rule 2, here on
							screen instead of in a comment.
						</p>
					) : unavailable ? (
						<p className="gate">
							<strong>No cons reading.</strong> <code>{candidate.id}</code> declares{' '}
							<code>projections: ['elements']</code>, so it has no answer to draw here. A view
							that declares both draws the SAME style either side of the toggle, and that is
							the comparison this layout exists for.
						</p>
					) : (
						<PanelBoundary
							viewId={candidate.id}
							key={`${candidate.id}:${mode}:${shape ?? projection}`}
						>
							<candidate.render {...(panelProperties as ViewProperties)} />
						</PanelBoundary>
					)}
				</div>
			</figure>
		);
	};

	/**
	 * `both` needs the bench's global toggle on `elements` — see
	 * `consPanelProperties`. Rather than half-work, it falls back and says why.
	 */
	const bothBlocked = layout === 'both' && projection === 'cons';
	const bothPanels: ReactNode[] = [];
	if (layout === 'both' && !bothBlocked) {
		for (const candidate of views) {
			bothPanels.push(panelOf(candidate, 'elements'));
			bothPanels.push(panelOf(candidate, 'cons'));
		}
	}

	// ── the shell's regions ────────────────────────────────────────────────────

	const status: ReactNode = `${views.length} view${views.length === 1 ? '' : 's'} · ${
		paths.all.length
	} node${paths.all.length === 1 ? '' : 's'} · ${skim.tree.length} form${
		skim.tree.length === 1 ? '' : 's'
	}${
		skim.failures.length > 0
			? ` · ${skim.failures.length} failure${skim.failures.length === 1 ? '' : 's'}`
			: ''
	} · ${ABSENT.length} catalogued · ${KILLED.length} killed`;

	const feedback: Feedback | null =
		bothBlocked
			? {
					tone: 'wrong',
					message: 'both needs the shape toggle on elements — it draws the cons side itself.',
					detail: (
						<p>
							The harness substitutes the cons tree from ONE global projection, so with the
							toggle on <code>cons</code> it would convert the left-hand panel as well and the
							pair would be two identical drawings. Rather than show that, this layout stands
							down. Set <b>shape</b> back to <code>elements</code>.
						</p>
					),
				}
			: refused
			? {
					tone: 'wrong',
					message: 'That cell has no element-grammar counterpart, so the hover was dropped, not guessed.',
					detail: (
						<p>
							It is a structural pair: <code>(1 2 3)</code>’s cdr cell stands for the sublist{' '}
							<code>(2 3)</code>, which nobody wrote and no element node spans. Measured
							cons→elements coverage is <b>65.4%</b> against elements→cons <b>94.3%</b>, and
							the gap is not a defect — the element grammar simply has fewer nodes. A
							mistranslated mark would put a learner’s target on the wrong cell silently, so
							the link refuses instead.
						</p>
					),
				}
			: views.length === 0
			? {
					tone: 'neutral',
					message: (
						<>
							No views are registered. Add one under{' '}
							<code>harness/views/&lt;id&gt;/index.tsx</code> and it appears here with no edit
							to this file.
						</>
					),
				}
			: skim.tree.length === 0
				? {
						tone: 'neutral',
						message: 'This source draws no forms at all — so every panel is drawing an empty tree.',
						detail: (
							<p>
								Which is worth a look in its own right: a view that goes silently blank here is
								a view that will go blank on <code>)))</code> in front of a student. Ask of each
								panel — does it say something useful about nothing?
							</p>
						),
					}
				: withheld
					? {
							tone: 'neutral',
							message: (
								<>
									Source withheld — {withheldCount} of {views.length} views go dark.
								</>
							),
							detail: (
								<p>
									<code>spans</code> and <code>source</code> are both <code>null</code>, the way{' '}
									<code>match the shape</code> passes them. Contract rule 2 says a{' '}
									<code>needsSource: true</code> view must not be offered here, and the dashed
									panels are it being obeyed on screen rather than in a comment.
								</p>
							),
						}
					: stress
						? {
								tone: 'neutral',
								message: 'Contract stress on — one blank, one right, one wrong, one dim, seeded.',
								detail: (
									<p>
										<code>blanks</code> and <code>marked</code> are the half of{' '}
										<code>ViewProperties</code> that no single exercise exercises across all
										views at once. A panel that ignores them is not wrong yet — it is
										undiscovered, and this is where it gets discovered.
									</p>
								),
							}
						: null;

	const tools: ReactNode = (
		<>
			<div className="zoo-group">
				<span className="zoo-axis">mode</span>
				{(['full', 'skeleton'] as const).map((candidate) => (
					<button
						key={candidate}
						type="button"
						className="zoo-btn"
						aria-pressed={mode === candidate}
						onClick={() => setMode(candidate)}
						title={
							candidate === 'skeleton'
								? 'Contract rule 3: every leaf becomes one identical mark, no lexeme may leak. Any panel still showing text is broken.'
								: 'Draw the lexemes.'
						}
					>
						{candidate}
					</button>
				))}
			</div>

			<div className="zoo-group">
				<span className="zoo-axis">layout</span>
				<button
					type="button"
					className="zoo-btn"
					aria-pressed={layout === 'grid'}
					onClick={() => {
						setLayout('grid');
						setRefused(false);
					}}
				>
					grid
				</button>
				<button
					type="button"
					className="zoo-btn"
					aria-pressed={layout === 'solo'}
					onClick={() => {
						setLayout('solo');
						setRefused(false);
					}}
					title="One view, full width — the bench's currently picked view"
				>
					one big
				</button>
				<button
					type="button"
					className="zoo-btn"
					aria-pressed={layout === 'both'}
					onClick={() => {
						setRefused(false);
						setLayout('both');
						// `both` draws the cons side itself; the global toggle must stay
						// on elements or the harness converts the left panel too.
						selectProjection('elements');
					}}
					title="Each view paired with itself across the two projections — the same drawing style either side, so the only difference on screen is the data. (1 2 3) as a flat three-child node beside the same source as a right-leaning chain of pairs."
				>
					both shapes
				</button>
			</div>

			<div className="zoo-group">
				<span className="zoo-axis">source</span>
				<button type="button" className="zoo-btn" aria-pressed={!withheld} onClick={() => setWithheld(false)}>
					shown
				</button>
				<button
					type="button"
					className="zoo-btn"
					aria-pressed={withheld}
					onClick={() => setWithheld(true)}
					title={`Pass source and spans as null, the way 'match the shape' does. ${withheldCount} of ${views.length} views go dark.`}
				>
					withheld
				</button>
			</div>

			<div className="zoo-group">
				<span className="zoo-axis">contract stress</span>
				<button type="button" className="zoo-btn" aria-pressed={!stress} onClick={() => setStress(false)}>
					off
				</button>
				<button
					type="button"
					className="zoo-btn"
					aria-pressed={stress}
					onClick={() => setStress(true)}
					title="Feed every panel a blank, a right, a wrong and a dim mark (seeded)."
				>
					on
				</button>
			</div>

			<ViewPicker
				views={views}
				view={view}
				selectView={selectView}
				projection={projection}
				selectProjection={selectProjection}
				hideSource={withheld}
			/>
		</>
	);

	const help: ReactNode = (
		<div className="zoo-help">
			<p>
				<b>This is not an exercise.</b> It is the instrument that decides which pictures
				are worth keeping, and the only screen where the <i>view</i> axis is the thing
				under test rather than the thing chosen.
			</p>
			<p>
				<b>Hover is the whole point.</b> Point at a node in any panel and every other panel
				should light the same path. A panel that stays dark is not honouring{' '}
				<code>hovered</code>, and there is no other way to find that out. Click to pin;
				the breadcrumb above names each step, and <i>head</i> means element 0 of a form,
				which in Scheme is the operator.
			</p>
			<p>
				<b>The bench’s difficulty slider is ignored here, on purpose.</b> A catalogue has
				no exercise to be hard, so there is no honest number to map it to. It used to
				drive panel width, which is a fake knob wearing a real one’s clothes — this
				surface declares no knobs at all rather than invent one. That is wave finding #1
				arriving from its fifth direction: the number wants to be named per surface, and
				some surfaces have nothing to name.
			</p>
			<p>
				<b>Cons is not a view, it is a second answer.</b> The <b>shape</b> row of the picker
				chooses which answer about this source is on screen; the <b>view</b> row chooses how
				it is drawn. <b>both shapes</b> pairs every view with itself across the two, so the
				same drawing style sits either side and the only difference on screen is the data —{' '}
				<code>(1 2 3)</code> as a flat three-child node beside the same source as a
				right-leaning chain of pairs. That is the substance of SICP chapter 2 and no single
				view can show it. A view that declares only <code>['elements']</code> says so in its
				cons panel rather than drawing a lie.
			</p>
			<p>
				<b>The link between the two shapes is partial, by construction.</b> Measured over 23
				sources: elements→cons <b>94.3%</b>, cons→elements <b>65.4%</b>. The 5.7% is the{' '}
				<code>.</code> leaf, which the cons surface consumes as syntax; the 34.6% is
				structural pairs, which nobody wrote. Point at one under <code>cons cells</code> and
				this screen says the hover was refused rather than letting it vanish.
			</p>
			<p>
				<b>The grid is never a hardcoded list.</b> It draws <code>props.views</code>,
				whatever is registered. It showed twelve panels on 2026-09-18 and shows{' '}
				{views.length} now without a line of change here — which is exactly why the four
				that were retired are recorded below rather than allowed to vanish.
			</p>
		</div>
	);

	return (
		<Exercise
			id="view-zoo--proto-1"
			task="Point at a node in any panel — every other panel should light the same path."
			status={status}
			feedback={feedback}
			tools={tools}
			view={view}
			help={help}
			trail={
				<PathTrail
					path={focus}
					tree={skim.tree}
					onNavigate={setSelected}
					rootLabel="whole source"
				/>
			}
		>
			<div className="view-zoo" onMouseLeave={() => setHovered(null)}>
				<style>{STYLE}</style>

				<p className="readout">
					{focus === null ? (
						<span className="idle">
							Nothing pointed at. Hover any node in any panel; click to pin it.
						</span>
					) : (
						<>
							<span className="zoo-axis">{hovered ? 'hover' : 'pinned'}</span>
							<span className="kind">
								{focusSexp === undefined
									? 'not in this tree'
									: typeof focusSexp === 'string'
										? 'leaf'
										: `branch(${focusSexp.length})`}
							</span>
							<span className="slice">
								{withheld
									? '(source withheld from the panels)'
									: focusSlice === null
										? '— no span —'
										: JSON.stringify(
												focusSlice.length > 72 ? focusSlice.slice(0, 69) + '…' : focusSlice,
											)}
							</span>
						</>
					)}
				</p>

				{views.length > 0 &&
					(layout === 'both' && !bothBlocked ? (
						<div className="grid pairs" style={gridStyle}>
							{bothPanels}
						</div>
					) : (
						<div className={`grid${solo ? ' solo' : ''}`} style={gridStyle}>
							{shown.map((candidate) => panelOf(candidate))}
						</div>
					))}

				<section className="catalogue">
					<h4>
						the catalogue — what is not in the grid
						<span className="stat">
							{KILLED.length} killed · {ABSENT.length} catalogued ({counts.built} since built ·{' '}
							{counts.build} worth building · {counts.blocked} out of reach · {counts.maybe}{' '}
							unproven · {counts.no} rejected)
						</span>
					</h4>

					<Disclosure summary={<>killed, and why · {KILLED.length}</>}>
						<p className="hint">
							Retired 2026-09-18, second eyeball session. Three of the four were named as kill
							candidates <b>by their own authors</b> before anyone looked at them — the
							redundancy this grid made visible was real, and measurable in advance. Kept here
							because a catalogue that forgets what was tried is worth less than one that
							remembers.
						</p>
						<div className="cards">
							{KILLED.map((entry) => (
								<article className="card killed" key={entry.name}>
									<h5>
										<span className="cname">{entry.name}</span>
										<span className="verdict killed">killed</span>
										{entry.selfNamed && (
											<span className="verdict self" title="Its own author nominated it for the kill list before the session.">
												self-nominated
											</span>
										)}
									</h5>
									<p className="shows">{entry.was}</p>
									<p className="note">
										<b>Lost because:</b> {entry.why}
									</p>
									<p className="note">
										<b>Kept:</b> {entry.kept}
									</p>
								</article>
							))}
						</div>
					</Disclosure>

					<Disclosure summary={<>what the contract declares, and who answers it · 2</>}>
						<p className="hint">
							The other half of "what is missing" — not absent pictures but absent behaviour,
							in fields the contract already publishes. A catalogue that only lists unbuilt
							views would report this axis as complete, and it is not.
						</p>
						<div className="cards">
							<article className="card built">
								<h5>
									<span className="cname">ViewProperties.focus</span>
									<span className="verdict built">8 of 8 views · measured</span>
								</h5>
								<p className="shows">
									Draw only this subtree. The information-hiding channel the family had none
									of, the fix for a picture that does not fit, and what makes a breadcrumb
									load-bearing rather than decorative.
								</p>
								<p className="note">
									It was reported mid-wave as "no view honours it yet". MEASURED 2026-09-18,
									rendering each view twice against <code>(define (square x) (* x x))</code>{' '}
									with <code>focus</code> null and then <code>$.0.2</code>: all eight change
									their drawing, and they split exactly the way the contract says they should.
									FIVE RE-ROOT, drawing the focused sexp alone and dropping its siblings —{' '}
									<code>tree</code>, <code>pairs</code>, <code>stack-scrub</code>,{' '}
									<code>icicle</code>, <code>boxes</code>, every one of them tree-drawn. THREE
									EMPHASISE, keeping the whole picture — <code>skyline</code>,{' '}
									<code>arcs</code>, <code>rainbow</code>, every one of them drawn ON the
									source, where re-rooting would mean cutting up the text. Nothing is missing
									here; what was missing was a measurement.
								</p>
							</article>
							<article className="card blocked">
								<h5>
									<span className="cname">View.legend</span>
									<span className="verdict blocked">
										{views.filter((candidate) => candidate.legend).length} of {views.length}{' '}
										views
									</span>
								</h5>
								<p className="shows">
									How to read this picture, owned by the picture. Switch the view and the
									legend switches; add a view and every exercise explains it for free.
								</p>
								<p className="note">
									Counted live off <code>props.views</code>, so this number is not a claim —
									it is the current state. A view with no legend is one that every exercise
									has to explain for itself, which is the thing the field was added to stop.
								</p>
							</article>
						</div>
					</Disclosure>

					{VERDICT_ORDER.filter((verdict) => counts[verdict] > 0).map((verdict) => (
						<Disclosure
							key={verdict}
							summary={
								<>
									{VERDICT_WORD[verdict]} · {counts[verdict]}
								</>
							}
						>
							<div className="cards">
								{ABSENT.filter((entry) => entry.verdict === verdict).map((entry) => (
									<article className={`card ${entry.verdict}`} key={entry.name}>
										<h5>
											<span className="cname">{entry.name}</span>
											<span className={`verdict ${entry.verdict}`}>
												{VERDICT_CHIP[entry.verdict]}
											</span>
										</h5>
										<p className="shows">{entry.shows}</p>
										<p className="note">{entry.note}</p>
									</article>
								))}
							</div>
						</Disclosure>
					))}
				</section>
			</div>
		</Exercise>
	);
};

const STYLE = `
.view-zoo { font: 13px/1.5 system-ui, sans-serif; display: flex; flex-direction: column; gap: .7rem;
	min-width: 0; }
.view-zoo .zoo-axis { font: 10px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .05em; opacity: .55; }
.view-zoo .hint { margin: 0 0 .5rem; font-size: 11.5px; opacity: .68; max-width: 64ch; }

.view-zoo .readout { display: flex; flex-wrap: wrap; align-items: baseline; gap: .45rem;
	margin: 0; min-height: 1.4rem; font: 12px/1.5 ui-monospace, monospace; }
.view-zoo .readout .idle { font-family: system-ui, sans-serif; font-size: 12px; opacity: .55; }
.view-zoo .readout .kind { opacity: .65; }
.view-zoo .readout .slice { opacity: .85; overflow-wrap: anywhere; }

.view-zoo .grid { display: grid; gap: .7rem;
	grid-template-columns: repeat(auto-fit, minmax(var(--panel, 340px), 1fr)); }
.view-zoo .grid.solo { grid-template-columns: 1fr; }
/* Two columns, ALWAYS — the pairing is the point, so a view must never wrap
   away from its own other half. */
.view-zoo .grid.pairs { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.view-zoo .shape-chip { font: 9.5px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .04em; padding: .22rem .38rem; border-radius: 999px;
	border: 1px solid currentColor; opacity: .8; }
.view-zoo .shape-chip.cons { color: #58c; }
.view-zoo .panel { margin: 0; display: flex; flex-direction: column; min-width: 0;
	border: 1px solid #8886; border-radius: 10px; overflow: hidden; }
.view-zoo .panel.gated { opacity: .6; border-style: dashed; }
.view-zoo .panel figcaption { display: flex; flex-wrap: wrap; align-items: baseline; gap: .35rem;
	padding: .4rem .55rem; border-bottom: 1px solid #8884; background: #8881; }
.view-zoo .panel .vlabel { font-weight: 700; }
.view-zoo .panel .vid { font: 10.5px/1 ui-monospace, monospace; opacity: .5; }
.view-zoo .panel .vblurb { flex-basis: 100%; margin: .15rem 0 0; font-size: 11.5px; opacity: .7; }
.view-zoo .panel .solo { margin-left: auto; font-size: 11px; padding: .2rem .4rem; }
.view-zoo .needs { font: 9.5px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .04em; padding: .22rem .38rem; border-radius: 999px; border: 1px solid #8886; }
.view-zoo .needs.yes { color: #c9803a; border-color: #c9803a88; }
.view-zoo .needs.no { opacity: .55; }
.view-zoo .canvas { padding: .5rem .55rem; overflow: auto; height: var(--canvas, 260px); }
.view-zoo .grid.solo .canvas { height: 60vh; min-height: 18rem; }
.view-zoo .canvas .gate { margin: 0; font-size: 12px; opacity: .85; }
.view-zoo .threw { font: 11px/1.5 ui-monospace, monospace; color: #d55; }
.view-zoo .threw strong { display: block; }

.view-zoo .zoo-group { display: inline-flex; align-items: center; gap: .25rem; margin-right: .8rem; }
.view-zoo .zoo-btn { font: 12px/1 system-ui, sans-serif; padding: .32rem .5rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit; }
.view-zoo .zoo-btn[aria-pressed='true'] { background: #8883; font-weight: 700; }

.view-zoo .catalogue { border-top: 1px dashed #8886; padding-top: .7rem; }
.view-zoo .catalogue > h4 { margin: 0 0 .4rem; font: 11px/1.5 ui-monospace, monospace;
	text-transform: uppercase; letter-spacing: .06em; opacity: .6;
	display: flex; flex-wrap: wrap; gap: .6rem; align-items: baseline; }
.view-zoo .catalogue .stat { text-transform: none; letter-spacing: 0; opacity: .8; }
.view-zoo .cards { display: grid; gap: .6rem;
	grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); }
.view-zoo .card { border: 1px dashed #8886; border-radius: 10px; padding: .55rem .65rem; }
.view-zoo .card h5 { margin: 0 0 .35rem; display: flex; flex-wrap: wrap; align-items: baseline;
	gap: .4rem; font-size: 13px; }
.view-zoo .card .cname { font-family: ui-monospace, monospace; }
.view-zoo .card p { margin: 0 0 .35rem; font-size: 12px; }
.view-zoo .card p:last-child { margin-bottom: 0; }
.view-zoo .card .shows { opacity: .95; }
.view-zoo .card .note { opacity: .7; font-size: 11.5px; }
.view-zoo .card.build, .view-zoo .card.built { border-style: solid; }
.view-zoo .card.no { opacity: .72; }
.view-zoo .verdict { font: 9.5px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .05em; padding: .22rem .4rem; border-radius: 999px;
	border: 1px solid currentColor; }
.view-zoo .verdict.built { color: #2a8; }
.view-zoo .verdict.build { color: #2a8; }
.view-zoo .verdict.maybe { color: #c9803a; }
.view-zoo .verdict.no { color: #d55; }
.view-zoo .verdict.blocked { opacity: .65; }
.view-zoo .verdict.killed { color: #d55; }
.view-zoo .verdict.self { opacity: .6; }

.zoo-help p { margin: 0 0 .5rem; max-width: 66ch; }
.zoo-help p:last-child { margin-bottom: 0; }
.zoo-help code { font-family: ui-monospace, monospace; font-size: 12px; }
`;

const proto: Proto = {
	id: 'view-zoo--proto-1',
	label: 'see every picture at once',
	blurb:
		'Not an exercise — the catalogue: every registered view drawing this same source side by side, with one shared hover, plus the record of the pictures nobody has built and the ones that were killed.',
	view: ViewZoo,
};

export default proto;
