/**
 * @file tree-render--proto-1 — "see the tree". The pure explorer.
 *
 * Wave 2's finding was that the picture is not the exercise, so the SVG this
 * proto used to draw lives in `harness/views/tree/`. What is left here is the
 * part that was never about node-link layout:
 *
 *   **the source text on the left, joined to the picture on the right, in both
 *   directions.** Hover a node and its exact characters light up. Hover a
 *   character and the innermost sexp covering that offset lights up. The right
 *   pane is whichever view is selected, and the link works the same for all of
 *   them, because it rides on `hovered` / `selected` / `onHover` / `onSelect`,
 *   not on any one drawing.
 *
 * WAVE 3, and the two things it changed here.
 *
 * FOCUS REPLACES THE SCROLL. Wave 2 recorded that this proto LOST its
 * "reveal this path" channel when the drawing moved out — it used to scroll a
 * node into view and could no longer reach inside a view to do it. `focus` is
 * the replacement and it is strictly better: a click does not chase a node
 * across a picture, it makes that node the picture. The trail above the stage
 * is how you get back out, which is the whole reason a breadcrumb is
 * load-bearing here rather than decorative. This is the exercise with nothing
 * to grade and nothing to hide, so focus is free to touch everything: the
 * picture (through `focus`), the source pane (everything outside the focused
 * span goes quiet), and the trail.
 *
 * THE SLIDER WAS A TOGGLE WEARING A SLIDER'S CLOTHES. `difficulty >= 60` flipped
 * the picture to skeleton and nothing else in this file read the number. A
 * two-state thing driven by a 101-position control is a lie about the space, so
 * it is now a declared `toggle` knob. The harness's `difficulty` still sets its
 * DEFAULT — drag the bench slider past 60 and the picture goes skeletal as
 * before — and the learner's choice wins from the moment they make one.
 *
 * Deleted in this wave, not moved: the mode pill, the two pane captions and
 * their hints, the bespoke view-picker chrome, the bottom status bar, and the
 * failure strip. Every one of them had a home in the shell.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';

import type {
	ConsProjection,
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	SexpSequence,
	SpansByPath,
	ViewMode,
	ViewProperties,
} from '../../harness/contract.js';
import {
	consAsSexp,
	consFromTree,
	consSpansAsSpans,
	indexSource,
	segmentSource,
	translatePath,
	walkSexps,
} from '../../harness/contract.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';
import { Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';

// ─── Plain-English failure notes ──────────────────────────────────────────────

const CAUSE_NOTE: Record<string, string> = {
	'unclosed-list': 'a list was opened and never closed — the tree shows what it had reached',
	'unexpected-close': 'a closing bracket with no list open for it to close',
	'delimiter-mismatch': 'opened with one bracket and closed with the other',
	'unterminated-string': 'a " opened a string that the source never closes',
	'invalid-escape': 'a \\ in a string followed by something Scheme does not escape',
	'unterminated-block-comment': '#| opened a comment that never reaches |#',
	'dangling-prefix': "a quote prefix ( ' ` , ,@ ) with nothing after it to quote",
	'misplaced-dot': 'a . in a position no pair could be built from',
	'unreadable-token': 'characters that are not any lexeme Scheme knows',
};

/** Where the bench's `difficulty` puts the skeleton toggle, until the learner moves it. */
const SKELETON_AT = 60;

const NO_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();

const show = (text: string): string =>
	text.replace(/\r/g, '').replace(/\n/g, '␊').replace(/\t/g, '␉');

const shorten = (text: string, limit: number): string =>
	text.length <= limit ? text : text.slice(0, limit - 1) + '…';

/**
 * The tree with every leaf replaced by one identical mark.
 *
 * The trail peeks at the sexp each crumb names, and for a leaf that peek is the
 * lexeme itself. In skeleton mode that would be the one thing the picture has
 * promised not to show, so the trail reads the same skeleton the stage does.
 */
const MARK = '•';
const skeletonize = (tree: SexpSequence): SexpSequence => {
	const strip = (sexp: Sexp): Sexp => (typeof sexp === 'string' ? MARK : sexp.map(strip));
	return tree.map(strip);
};

/** Is `path` inside the focused subtree (the focus itself counts)? */
const inSubtree = (path: SexpPath, root: SexpPath | null): boolean =>
	root === null || path === root || path.startsWith(root + '.');

// ─── The exercise ─────────────────────────────────────────────────────────────

const SeeTheTree = (properties: ProtoProperties) => {
	const { source, skim, difficulty, views, view, selectView, selectProjection } = properties;
	// Defaulted: the headless gate builds property objects by hand and the axis
	// is newer than it. A missing projection means the original reading.
	const projection = properties.projection ?? 'elements';
	// The harness passes the cons projection to every proto; `ProtoProperties`
	// has not caught up with it yet, and deriving it from the element array
	// would fake dotted tails — so read it, and fall back only if it is absent.
	const consGiven = (properties as { readonly cons?: ConsProjection }).cons;

	const [hovered, setHovered] = useState<SexpPath | null>(null);
	const [pinned, setPinned] = useState<SexpPath | null>(null);
	const [focus, setFocus] = useState<SexpPath | null>(null);
	/** Set when a cons cell the learner touched has no element node at all. */
	const [noCounterpart, setNoCounterpart] = useState(false);
	/** null = "the learner has not touched it", so `difficulty` still drives it. */
	const [skeletonKnob, setSkeletonKnob] = useState<boolean | null>(null);

	const active = hovered ?? pinned;
	const skeleton = skeletonKnob ?? difficulty >= SKELETON_AT;
	const mode: ViewMode = skeleton ? 'skeleton' : 'full';

	useEffect(() => {
		setPinned(null);
		setHovered(null);
		setFocus(null);
	}, [source]);

	const index = useMemo(
		() => indexSource(source, skim.tree, skim.spans),
		[source, skim],
	);

	const segments = useMemo(
		() => segmentSource(source, index, skim.failures),
		[source, index, skim.failures],
	);

	// Depth per path, so "innermost node covering this failure" is one sort away.
	const located = useMemo(() => {
		const entries: Array<{ path: SexpPath; start: number; end: number; depth: number }> = [];
		walkSexps(skim.tree, (_sexp, path, depth) => {
			const span = skim.spans[path];
			if (span) entries.push({ path, start: span.start, end: span.end, depth });
		});
		return entries;
	}, [skim]);

	const innermostCovering = useCallback(
		(start: number, end: number): SexpPath | null => {
			let best: { path: SexpPath; depth: number } | null = null;
			for (const entry of located) {
				if (entry.start > start || entry.end < end) continue;
				if (best === null || entry.depth > best.depth) best = entry;
			}
			return best?.path ?? null;
		},
		[located],
	);

	const sexpByPath = useMemo(() => {
		const map = new Map<SexpPath, Sexp>();
		walkSexps(skim.tree, (sexp, path) => map.set(path, sexp));
		return map;
	}, [skim]);

	// The marks this exercise owns: the innermost form each failure lands in,
	// plus — until every view honours `focus` itself — everything OUTSIDE the
	// focused subtree, dimmed. The view contract's own fallback for a picture
	// that cannot re-root is "emphasise the focus rather than ignore it"; this is
	// that fallback, driven from here so the feel arrives now. It is emphasis,
	// never hiding: nothing is removed from the drawing.
	const marked = useMemo(() => {
		const map = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
		if (focus !== null) {
			for (const entry of located) {
				if (!inSubtree(entry.path, focus)) map.set(entry.path, 'dim');
			}
		}
		for (const failure of skim.failures) {
			if (failure.span.end <= failure.span.start) continue;
			const path = innermostCovering(failure.span.start, failure.span.end);
			if (path) map.set(path, 'wrong');
		}
		return map;
	}, [skim.failures, innermostCovering, focus, located]);

	const activeSexp = active ? sexpByPath.get(active) : undefined;
	const activeSpan = active ? skim.spans[active] : undefined;
	const activeText = activeSpan
		? source.slice(activeSpan.start, activeSpan.end)
		: typeof activeSexp === 'string'
			? activeSexp
			: '';

	/** Click a node → it becomes the picture. Click it again → back to the whole. */
	const onSelect = useCallback((path: SexpPath | null) => {
		setPinned((previous) => (previous === path ? null : path));
		setFocus((previous) => (previous === path ? null : path));
	}, []);

	const navigate = useCallback((path: SexpPath | null) => {
		setFocus(path);
		setPinned(path);
	}, []);

	// ── the projection axis, and the one direction the harness does not carry ──
	//
	// Going DOWN, the harness re-keys everything we hand the view. Coming BACK
	// UP it cannot: `onHover` and `onSelect` fire inside the view, in whatever
	// projection is on screen, and land in this file — which thinks in element
	// paths, because the source pane, the spans and the whole readout do. A cons
	// path can be a syntactically valid element path, so ignoring this does not
	// fail loudly, it lights up the WRONG characters. So translate on the way in.
	//
	// 34.6% of cons paths have no element counterpart, measured — a structural
	// cdr cell stands for a sublist nobody wrote. That is not an error to
	// swallow: it is the lesson, so it is said out loud in the status line.
	// WHICH PROJECTION IS ON SCREEN IS THE VIEW'S ANSWER, NOT THE BENCH'S.
	// `pairs` declares `['cons']` alone, so it draws cons cells even while the
	// bench says `elements` — the harness resolves that per view and this file
	// must resolve it the same way, or the paths coming back up are read in the
	// wrong language exactly where it matters most.
	const showing = (view.projections ?? ['elements']).includes(projection)
		? projection
		: ((view.projections ?? ['elements'])[0] ?? 'elements');
	const asCons = showing === 'cons';

	const consSurface = useMemo(() => {
		if (!asCons) return null;
		const tree = consAsSexp((consGiven ?? { tree: consFromTree(skim.tree) }).tree as never);
		const spans = consSpansAsSpans((consGiven?.spans ?? {}) as never);
		return { tree, spans: spans as SpansByPath };
	}, [asCons, consGiven, skim.tree]);

	const fromView = useCallback(
		(path: SexpPath | null): { path: SexpPath | null; orphan: boolean } => {
			if (path === null || consSurface === null) return { path, orphan: false };
			const moved = translatePath(path, consSurface, { tree: skim.tree, spans: skim.spans });
			return { path: moved, orphan: moved === null };
		},
		[consSurface, skim],
	);

	const onHoverFromView = useCallback(
		(path: SexpPath | null) => {
			const { path: moved, orphan } = fromView(path);
			setNoCounterpart(orphan);
			setHovered(moved);
		},
		[fromView],
	);

	const onSelectFromView = useCallback(
		(path: SexpPath | null) => {
			const { path: moved, orphan } = fromView(path);
			setNoCounterpart(orphan);
			if (orphan) return; // nothing to focus: no element node stands here
			onSelect(moved);
		},
		[fromView, onSelect],
	);

	const viewProperties: ViewProperties = {
		tree: skim.tree,
		spans: skim.spans,
		source,
		failures: skim.failures,
		mode,
		blanks: NO_BLANKS,
		marked,
		hovered,
		selected: pinned,
		onHover: onHoverFromView,
		onSelect: onSelectFromView,
		focus,
	};

	const focusSpan = focus ? skim.spans[focus] : undefined;

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'toggle',
			name: 'skeleton',
			label: 'shape only',
			value: skeleton,
			describe: (on) =>
				on
					? 'every leaf drawn as one identical mark — you read structure, not names'
					: 'leaves drawn with their lexemes',
		},
	];

	const onKnob = (name: string, value: KnobValue) => {
		if (name === 'skeleton') setSkeletonKnob(Boolean(value));
	};

	const feedback: Feedback | null =
		skim.failures.length === 0
			? null
			: {
					tone: 'neutral',
					message: (
						<>
							skim could not read {skim.failures.length} place
							{skim.failures.length === 1 ? '' : 's'} — it built a tree anyway, and the
							picture marks the innermost form each one landed in.
						</>
					),
					detail: (
						<div className="failures">
							{skim.failures.map((failure, position) => (
								<button
									type="button"
									key={position}
									className="failure"
									onMouseEnter={() =>
										setHovered(innermostCovering(failure.span.start, failure.span.end))
									}
									onMouseLeave={() => setHovered(null)}
								>
									<span className="cause">{failure.cause}</span>
									<span className="at">
										{failure.span.startPosition.line}:{failure.span.startPosition.column}
									</span>
									<span className="note">{CAUSE_NOTE[failure.cause] ?? ''}</span>
								</button>
							))}
						</div>
					),
				};

	const status = noCounterpart && asCons ? (
		<span className="cross">
			no element node stands here — a cdr cell holds a sublist nobody wrote, so there is
			nothing in the text to light up
		</span>
	) : active !== undefined && active !== null && activeSexp !== undefined ? (
			<>
				<span className="path">{active}</span>{' '}
				{typeof activeSexp === 'string'
					? 'leaf'
					: `form of ${activeSexp.length}` +
						(activeSexp.length > 0 && typeof activeSexp[0] === 'string'
							? ' · head ' + show(activeSexp[0] as string)
							: '')}
				{activeSpan ? (
					<>
						{' '}
						· [{activeSpan.start},{activeSpan.end}) · line {activeSpan.startPosition.line}:
						{activeSpan.startPosition.column} ·{' '}
						<span className="slice">{show(shorten(activeText, 48))}</span>
					</>
				) : (
					<> · no span</>
				)}
			</>
		) : (
			<>
				{sexpByPath.size} node{sexpByPath.size === 1 ? '' : 's'} ·{' '}
				{skeleton ? 'shape only' : 'lexemes showing'} ·{' '}
				{focus === null ? 'whole source' : 'focused'}
			</>
		);

	const Legend = view.legend;

	return (
		<Exercise
			id="tree-render--proto-1"
			task="Find the text behind the shape: hover a node to light up the exact characters it came from, or hover the characters to find the node."
			status={status}
			trail={
				<PathTrail
					path={focus}
					tree={skeleton ? skeletonize(skim.tree) : skim.tree}
					onNavigate={navigate}
					rootLabel="whole source"
				/>
			}
			feedback={feedback}
			knobs={knobs}
			onKnob={onKnob}
			tools={
				<ViewPicker
					views={views}
					view={view}
					selectView={selectView}
					projection={projection}
					selectProjection={selectProjection}
				/>
			}
			help={
				<>
					<p>
						The two panes are one program. The left is the characters you typed; the
						right is the shape `skim` built from them. Hovering either side lights the
						other, because the only thing joining them is `spans[path]` — a start and an
						end offset per node, and nothing else.
					</p>
					<p>
						<strong>Click a node</strong> and it becomes the picture: the drawing narrows
						to that subtree and the source outside it goes quiet. The trail above the
						stage is how you climb back out — each crumb says what that step IS, not
						just which index, so `head` means the operator position.
					</p>
					<p>
						Wavy red underlines in the source are what `skim` could not read. It still
						returned a tree — that is the leniency rule, and it is why there is always
						something to look at.
					</p>
					<p>
						<strong>shape: cons cells</strong> is a second answer to the same text, not a
						second drawing of the first: `(1 2 3)` is one node with three children in the
						element reading, and a right-leaning chain of pairs here. The link to the
						source survives the switch wherever the two readings agree on a node — and
						where they do not, the status line says so rather than lighting the wrong
						characters. A cdr cell is the usual case: it stands for a sublist nobody ever
						typed, so no run of text belongs to it.
					</p>
					{Legend ? (
						<div className="legend">
							<Legend />
						</div>
					) : null}
				</>
			}
		>
			<div className="see-the-tree">
				<style>{STYLE}</style>

				<div className="panes">
					{/* ── source pane ─────────────────────────────────────────────── */}
					<div className="pane">
						<pre
							className={(active ? 'has-active' : '') + (focusSpan ? ' has-focus' : '')}
							onMouseLeave={() => setHovered(null)}
						>
							{segments.length === 0 ? (
								<span className="seg nobody">{source || ' '}</span>
							) : (
								segments.map((piece) => {
									// Containment, not path prefix: the lit region is every
									// character inside the active form's span, INCLUDING the
									// whitespace and comments no sexp owns. Prefix matching
									// leaves those dark and the highlight comes out speckled.
									const inside =
										active === null
											? false
											: activeSpan
												? piece.start >= activeSpan.start && piece.end <= activeSpan.end
												: piece.path === active || piece.path?.startsWith(active + '.') === true;
									// Focus, in the pane this exercise owns. Nothing is hidden —
									// the text outside the focused span simply stops competing.
									const outside =
										focusSpan !== undefined &&
										(piece.end <= focusSpan.start || piece.start >= focusSpan.end);
									return (
										<span
											key={piece.start + ':' + piece.end}
											className={
												'seg' +
												(piece.path === null ? ' nobody' : '') +
												(piece.broken ? ' broken' : '') +
												(inside ? ' lit' : '') +
												(inside && piece.path === active ? ' exact' : '') +
												(outside ? ' out' : '')
											}
											onMouseEnter={() => setHovered(piece.path)}
											onClick={() => onSelect(piece.path)}
										>
											{piece.text}
										</span>
									);
								})
							)}
						</pre>
					</div>

					{/* ── picture pane: whichever view is selected ─────────────────── */}
					<div className="pane picture">
						<view.render {...viewProperties} />
					</div>
				</div>
			</div>
		</Exercise>
	);
};

// ─── Styling ──────────────────────────────────────────────────────────────────

const STYLE = `
.see-the-tree {
	--line: #8884;
	--soft: #8882;
	--accent: #0e7490;
	--lit-bg: rgba(56,189,248,.22);
	--lit-line: rgba(14,116,144,.95);
	--bad: #d1344b;
	font: 13px/1.5 system-ui, sans-serif;
	container-type: inline-size;
}
@media (prefers-color-scheme: dark) {
	.see-the-tree {
		--accent: #22d3ee; --lit-bg: rgba(34,211,238,.20); --lit-line: rgba(103,232,249,.95);
		--bad: #fb7185;
	}
}

.see-the-tree .panes {
	display: grid; grid-template-columns: minmax(15rem, 24rem) minmax(0, 1fr);
	gap: .6rem; align-items: stretch;
}
@container (max-width: 44rem) {
	.see-the-tree .panes { grid-template-columns: 1fr; }
}

.see-the-tree .pane {
	min-width: 0; border: 1px solid var(--line); border-radius: 10px;
	overflow: auto; max-height: 62vh;
}
.see-the-tree .pane.picture { padding: .5rem .6rem; }

.see-the-tree pre {
	margin: 0; padding: .7rem .6rem; white-space: pre-wrap; word-break: break-word;
	font: 13px/1.85 ui-monospace, monospace; tab-size: 2;
}
.see-the-tree .seg { border-radius: 3px; cursor: pointer; transition: opacity .1s linear; }
.see-the-tree .seg.nobody { opacity: .42; cursor: default; }
.see-the-tree pre.has-active .seg:not(.lit) { opacity: .34; }
.see-the-tree pre.has-active .seg.nobody:not(.lit) { opacity: .2; }
.see-the-tree pre.has-focus .seg.out { opacity: .18; }
.see-the-tree .seg.lit { background: var(--lit-bg); opacity: 1 !important; }
.see-the-tree .seg.exact { box-shadow: inset 0 -2px 0 0 var(--lit-line); }
.see-the-tree .seg.broken {
	text-decoration: underline wavy var(--bad); text-underline-offset: 3px;
}

/* the failure list, inside the feedback's own disclosure */
.sh[data-lens='tree-render--proto-1'] .failures { display: flex; flex-direction: column; }
.sh[data-lens='tree-render--proto-1'] .failure {
	display: flex; gap: .4rem; align-items: baseline; text-align: left; width: 100%;
	background: transparent; border: 0; color: inherit;
	padding: .2rem 0; cursor: pointer; font: 11px/1.4 ui-monospace, monospace;
}
.sh[data-lens='tree-render--proto-1'] .failure:hover { background: #8882; }
.sh[data-lens='tree-render--proto-1'] .failure .cause { color: #d1344b; font-weight: 700; white-space: nowrap; }
.sh[data-lens='tree-render--proto-1'] .failure .at { opacity: .6; }
.sh[data-lens='tree-render--proto-1'] .failure .note { opacity: .7; font-family: system-ui, sans-serif; }

.sh[data-lens='tree-render--proto-1'] .status .cross { opacity: .95; font-style: italic; }
.sh[data-lens='tree-render--proto-1'] .status .path { font-weight: 700; color: #0e7490; }
.sh[data-lens='tree-render--proto-1'] .status .slice {
	background: rgba(56,189,248,.22); padding: .1rem .3rem; border-radius: 3px;
}
@media (prefers-color-scheme: dark) {
	.sh[data-lens='tree-render--proto-1'] .status .path { color: #22d3ee; }
}
`;

const proto: Proto = {
	id: 'tree-render--proto-1',
	label: 'see the tree',
	blurb:
		'Read the program as the shape it is: hover any node to light up the exact text it came from, click one to make it the whole picture, and climb back out by the trail.',
	view: SeeTheTree,
};

export default proto;
