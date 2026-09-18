/**
 * @file boxes — nesting drawn as ENCLOSURE: a branch is a box holding its
 * children's boxes, a leaf is a mark (skeleton) or its own lexeme (full).
 *
 * Lifted out of `shape-match--proto-1`, which had been drawing exactly this for
 * its candidate skeletons — dots in nested rounded boxes, a dashed outer box for
 * the sequence, which is not a form — and generalised to the whole view
 * contract. The skeleton rendering is the part `match the shape` depends on and
 * is deliberately unchanged in look; `full` mode is what is new here.
 *
 * Two deliberate choices worth knowing about:
 *
 * 1. **Skeleton mode never touches `spans` or `source`.** Everything drawn in
 *    skeleton mode is a function of SHAPE ALONE. If it were not, a skeleton
 *    drawn from real source would carry a tell that a generated distractor
 *    cannot have — and `match the shape` would be giving away its own answer.
 *    `kinds` is source-derived, so it obeys the same rule: NO leaf colour in
 *    skeleton mode. Depth shading is shape-derived and stays on.
 * 2. The whole view is phrasing content (`span`s, no `div`/`p`), so an exercise
 *    can drop it inside a `<button>` card without producing invalid HTML.
 *    `shape-match` does exactly that.
 *
 * THE THREE CHANNELS (rulings of 2026-09-18): hue on the lexeme chip is the
 * leaf's kind, bold+underline is `special-form`, and the box tint steps with
 * nesting depth. Three facts, three different visual properties, no overlap.
 */

import type { CSSProperties, ReactNode } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { displayLeaf, sexpAt } from '../contract.js';
import type { Sexp, SexpPath, SexpSequence, SpansByPath } from '../../contract.js';

/** Depth beyond this stops tinting; past five nested boxes the eye has lost count anyway. */
const DEPTH_CAP = 5;

// ─── focus ────────────────────────────────────────────────────────────────────

/**
 * WHAT `focus` MEANS HERE: the focused sexp becomes the root and this view draws
 * IT — not the whole tree with a highlight on one box. Enclosure is the idiom,
 * so a focused drawing is literally the outermost box and its contents.
 *
 * TWO THINGS THAT DO NOT CHANGE, and both matter more than they look:
 *
 * 1. PATHS STAY REAL. The recursion is re-rooted, not re-indexed: it starts at
 *    `(sexpAt(tree, focus), focus)` and keeps appending, so every path this view
 *    emits still addresses the WHOLE tree. `blanks`, `marked`, `hovered`,
 *    `selected` and `onSelect` keep working across a focus change without the
 *    caller translating anything. Rebuilding `[sexp]` as a fresh sequence would
 *    have renumbered every path to `$.0…` and silently broken all five.
 * 2. DEPTH REBASES TO 0. The wash says how deep you are IN THIS PICTURE, and
 *    the picture's root is the focus. The shell's breadcrumb is what says where
 *    the focus itself sits; a view that also tried to say it would be the
 *    duplicated chrome this wave exists to delete.
 */
type Rooted = {
	/** The `(sexp, path)` pairs this drawing starts from. */
	readonly roots: ReadonlyArray<readonly [Sexp, SexpPath]>;
	/** The focus actually in force, or `null` when the whole tree is drawn. */
	readonly at: SexpPath | null;
	/** A focus was asked for and is not in this tree. */
	readonly missed: boolean;
};

const wholeOf = (tree: SexpSequence): ReadonlyArray<readonly [Sexp, SexpPath]> =>
	tree.map((sexp, index) => [sexp, '$.' + index] as const);

/**
 * Resolve `focus` against `tree`.
 *
 * A path that misses — a stale focus, a path from another tree, a generated
 * distractor that never had that node — draws the WHOLE picture and says so,
 * rather than throwing or blanking the stage. Leniency is the house rule and it
 * applies to the view contract too, not just to `skim`.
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

/** Nodes in a subtree, counting the subtree itself. The out-of-focus remainder. */
const countNodes = (sexp: Sexp): number =>
	typeof sexp === 'string'
		? 1
		: sexp.reduce((total: number, child) => total + countNodes(child), 1);

/** The verbatim text of a leaf: the span is the authority, the string the fallback. */
const lexemeOf = (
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

/**
 * A branch whose span does not end on a closing delimiter was never closed —
 * `(a b` spans to the end of the text with nothing to shut it. Drawn as an open
 * right edge, which is the one thing a box can say that a bracket says better.
 * Only ever consulted in `full` mode (see the file header).
 */
const looksUnclosed = (
	path: SexpPath,
	spans: SpansByPath | null,
	source: string | null,
): boolean => {
	const span = spans?.[path];
	if (!span || source === null || span.end <= span.start) return false;
	const last = source[span.end - 1];
	return last !== ')' && last !== ']' && last !== '}';
};

const Boxes = ({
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
	const skeleton = mode === 'skeleton';
	const rooted = rootsOf(tree, focus);

	/**
	 * RULING 2 — the kind comes from the lexer or it does not come at all.
	 * `kinds` is EMPTY for a synthetic tree, and a blank or a skeleton mark must
	 * carry no lexical tell; all three cases degrade to structure-only colour.
	 */
	const kindOf = (path: SexpPath): LeafKind | null =>
		skeleton || blanks.has(path) ? null : (kinds?.get(path) ?? null);

	const render = (sexp: Sexp, path: SexpPath, depth: number): ReactNode => {
		const mark = marked.get(path);
		const blanked = blanks.has(path);
		const leaf = typeof sexp === 'string';
		const open = !skeleton && !blanked && !leaf && looksUnclosed(path, spans, source);
		const kind = leaf ? kindOf(path) : null;

		const classes = [
			'node',
			blanked ? 'slot' : leaf ? (skeleton ? 'dot' : 'lex') : 'branch',
			kind ? 'k k-' + kind : '',
			open ? 'unclosed' : '',
			hovered === path ? 'hovered' : '',
			selected === path ? 'selected' : '',
			mark ? `mark-${mark}` : '',
		]
			.filter(Boolean)
			.join(' ');

		const body: ReactNode = blanked ? null : leaf ? (
			skeleton ? null : (
				// RULING 1: the span is the authority for the text, and then every
				// lexeme goes through `displayLeaf` — `'` prints as `quote` when the
				// caller asked for it, and nowhere does this file substitute by hand.
				displayLeaf(lexemeOf(sexp as string, path, spans, source), expandAbbreviations)
			)
		) : (sexp as ReadonlyArray<Sexp>).length === 0 ? (
			<span className="void">empty</span>
		) : (
			(sexp as ReadonlyArray<Sexp>).map((child, index) =>
				render(child, path + '.' + index, depth + 1),
			)
		);

		return (
			<span
				key={path}
				className={classes}
				style={{ '--d': Math.min(depth, DEPTH_CAP) } as CSSProperties}
				title={blanked ? 'a blank to fill' : open ? 'never closed' : undefined}
				onMouseOver={(event) => {
					event.stopPropagation();
					onHover(path);
				}}
				onClick={(event) => {
					event.stopPropagation();
					onSelect(path);
				}}
			>
				{body}
			</span>
		);
	};

	const causes = [...new Set(failures.map((failure) => failure.cause))];

	/**
	 * THE CONTEXT STRIP — shown only when there is something to say.
	 *
	 * Two facts and no more: which PROJECTION is on screen (the toggle is above
	 * views now, and a learner who cannot tell whether they are reading elements
	 * or pairs learns nothing from the comparison), and, when a focus is in
	 * force, HOW MUCH IS NOT DRAWN.
	 *
	 * "How much" is a COUNT, deliberately, and not a stub of the surrounding
	 * shape: a partial enclosure drawn around the root would read as a real box
	 * — this view's one idiom is that a box is a form — and a ghost box would be
	 * a form that is not there. A count cannot be mistaken for the picture.
	 *
	 * Silent in the default case (`elements`, no focus), so the markup an
	 * exercise embeds is byte-for-byte what it was before this wave, and so
	 * `shape-match`'s four candidate cards do not each grow a line of chrome.
	 *
	 * NO CONTROLS HERE, unlike the other three views. This whole view is
	 * phrasing content — `shape-match` drops it inside a `<button>` — and a
	 * button inside a button is invalid HTML. See the file header.
	 */
	const shown = rooted.at === null ? null : countNodes(rooted.roots[0]![0]);
	const total = tree.reduce((sum: number, sexp) => sum + countNodes(sexp), 0);
	const strip =
		projection !== 'cons' && rooted.at === null && !rooted.missed ? null : (
			<span className="ctx">
				{projection === 'cons' ? <span className="proj">cons cells</span> : null}
				{rooted.missed ? (
					<span className="miss">that focus is not in this tree — drawing all of it</span>
				) : shown === null ? null : (
					<span className="count">
						showing {shown} of {total} nodes
					</span>
				)}
			</span>
		);

	return (
		<span className="view-boxes" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>
			{strip}
			{tree.length === 0 ? (
				<span className="empty">
					<span className="seq">
						<span className="void">empty sequence</span>
					</span>
					<span className="note">
						No forms at all — nothing here opened a bracket that stayed open.
						{causes.length > 0 ? ` (${causes.join(' · ')})` : ''}
					</span>
				</span>
			) : (
				// The dashed outer box means "the sequence, which is not a form". Under
				// focus the root IS a form, so the dashes come off rather than telling
				// the learner a lie the legend has just taught them to read.
				<span className={'seq' + (rooted.at === null ? '' : ' rooted')}>
					{rooted.roots.map(([sexp, path]) => render(sexp, path, 0))}
				</span>
			)}
		</span>
	);
};

/**
 * HOW TO READ THIS PICTURE. A few lines, and it belongs to the view: switch the
 * picture and this switches with it.
 */
const Legend = () => (
	<span className="legend-boxes">
		<style>{LEGEND_STYLE}</style>
		<span>
			<span className="lg branch" /> a form, holding its parts
		</span>
		<span>
			<span className="lg lex">x</span> an atom, as written
		</span>
		<span>
			<span className="lg dot" /> an atom with its lexeme hidden
		</span>
		<span>
			<span className="lg slot" /> a blank to fill
		</span>
		<span>
			<span className="lg seq" /> the whole source — a sequence, not a form
		</span>
		<span className="line">
			Deeper forms sit on a greyer wash. A form whose right edge is dashed and
			orange was never closed.
		</span>
	</span>
);

const LEGEND_STYLE = `
.legend-boxes { display: flex; flex-wrap: wrap; gap: .3rem .9rem; align-items: center;
	font: 11px/1.5 system-ui, sans-serif; opacity: .85; }
.legend-boxes > span { display: inline-flex; gap: .35rem; align-items: center; }
.legend-boxes .line { flex-basis: 100%; opacity: .75; }
.legend-boxes .lg { display: inline-block; }
.legend-boxes .branch { width: 20px; height: 13px; border: 1px solid #8886; border-radius: 4px;
	background: rgb(128 128 128 / .09); }
.legend-boxes .seq { width: 20px; height: 13px; border: 1px dashed #8888; border-radius: 5px; }
.legend-boxes .lex { padding: 0 3px; border-radius: 3px; background: #80808018;
	font: 10px/1.3 ui-monospace, monospace; }
.legend-boxes .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: .55; }
.legend-boxes .slot { width: 16px; height: 12px; border-radius: 3px; border: 1px dashed currentColor; opacity: .6; }
`;

/**
 * ONE RAMP, three channels.
 *
 * `--ramp-h` is the only hue and `--ramp-step` the only interval: a kind's hue
 * is `anchor + index × step`, never a hand-picked colour. `symbol` sits off the
 * ramp at saturation 0 because it is the commonest leaf and colouring it would
 * leave nothing standing out.
 *
 * Depth is the one channel that is NOT a colour from the ramp: it is a neutral
 * grey wash whose alpha steps per level, which reads identically on white and on
 * black and cannot be confused with a kind.
 */
const STYLE = `
.view-boxes {
	--ramp-h: 265; --ramp-step: 40; --ramp-s: 58%;
	--ink-l: 34%; --depth-l: 7%; --depth-a: .035;
	display: inline-flex; flex-direction: column; gap: .5rem;
	font: 13px/1.4 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
	.view-boxes { --ramp-s: 70%; --ink-l: 74%; --depth-l: -7%; --depth-a: .045; }
}
.view-boxes .seq { display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
	padding: 5px; border: 1px dashed #8888; border-radius: 9px; min-height: 1.4rem; }
.view-boxes .seq.rooted { border-color: transparent; padding: 0; }

.view-boxes .ctx { display: inline-flex; flex-wrap: wrap; gap: .45rem; align-items: center;
	font: 11px/1.4 system-ui, sans-serif; }
.view-boxes .ctx .proj { padding: 0 .3rem; border: 1px solid #8886; border-radius: 3px;
	font: 10px/1.5 ui-monospace, monospace; letter-spacing: .03em; opacity: .8; }
.view-boxes .ctx .count { opacity: .6; }
.view-boxes .ctx .miss { color: #cc8822; }

/* CHANNEL 3 — depth, as a neutral wash that steps one level at a time. */
.view-boxes .branch { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px;
	padding: 3px 5px; border: 1px solid #8886; border-radius: 7px;
	background: rgb(128 128 128 / calc(.04 + var(--depth-a) * var(--d, 0))); }

.view-boxes .dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%;
	background: currentColor; opacity: .55; }
.view-boxes .lex { display: inline-block; padding: 1px 4px; border-radius: 4px;
	background: #80808018; font: 12px/1.4 ui-monospace, monospace; white-space: pre; }

/* CHANNELS 1 + 2 — hue is the kind, bold+underline is the special form. */
.view-boxes .k {
	color: hsl(
		calc(var(--ramp-h) + var(--k, 0) * var(--ramp-step))
		var(--k-s, var(--ramp-s))
		calc(var(--ink-l) + var(--depth-l) * var(--d, 0))
	);
}
.view-boxes .k-symbol { --k-s: 0%; }
.view-boxes .k-special-form {
	--k: 0; font-weight: 700; text-decoration: underline; text-underline-offset: 2px;
}
.view-boxes .k-integer { --k: 1; }
.view-boxes .k-decimal { --k: 2; }
.view-boxes .k-string { --k: 3; }
.view-boxes .k-boolean { --k: 4; }
.view-boxes .k-abbreviation { --k: 5; }
.view-boxes .k-dot { --k: 6; }
.view-boxes .k-unknown { --k: 7; --k-s: 26%; }

.view-boxes .slot { display: inline-block; min-width: 18px; height: 14px; border-radius: 4px;
	border: 1px dashed currentColor; opacity: .6; }
.view-boxes .void { font: 9px/1 ui-monospace, monospace; opacity: .45; padding: 0 2px;
	text-transform: uppercase; letter-spacing: .06em; }
.view-boxes .unclosed { border-right-style: dashed; border-right-color: #cc8822;
	border-top-right-radius: 0; border-bottom-right-radius: 0; }
.view-boxes .node:hover { cursor: pointer; }
.view-boxes .branch:hover, .view-boxes .lex:hover { border-color: currentColor; }
.view-boxes .hovered { box-shadow: 0 0 0 1px currentColor; }
.view-boxes .dot.hovered { opacity: 1; }
.view-boxes .selected { outline: 2px solid currentColor; outline-offset: 1px; border-radius: 7px; }
.view-boxes .mark-target { outline: 2px dashed currentColor; outline-offset: 1px; border-radius: 7px; }
.view-boxes .mark-right { border-color: #22aa88; background: #22aa8826; }
.view-boxes .dot.mark-right { background: #22aa88; opacity: 1; }
.view-boxes .mark-wrong { border-color: #dd5555; background: #dd555522; }
.view-boxes .dot.mark-wrong { background: #dd5555; opacity: 1; }
.view-boxes .mark-dim { opacity: .35; }
.view-boxes .empty { display: inline-flex; flex-direction: column; gap: .4rem; max-width: 34rem; }
.view-boxes .note { opacity: .7; font-size: 12px; }
`;

const view: View = {
	id: 'boxes',
	label: 'boxes',
	blurb: 'Nesting as enclosure: every form a box holding its parts, every atom a mark inside it.',
	needsSource: false,
	// A cons tree is a tree: `consAsSexp` makes every pair a two-element branch,
	// which this renderer draws unchanged. Enclosure is the idiom that shows the
	// difference most bluntly — `(1 2 3)` goes from one box holding three marks
	// to three boxes nested inside each other.
	projections: ['elements', 'cons'],
	render: Boxes,
	legend: Legend,
};

export default view;
