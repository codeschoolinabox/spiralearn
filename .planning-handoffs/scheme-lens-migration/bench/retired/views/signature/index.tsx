/**
 * @file The reference view: the tree as ONE LINE of text.
 *
 * It exists first because it is the cheapest possible thing that satisfies the
 * whole view contract — modes, blanks, marks, hover, selection, no source — so
 * the contract is proved before the expensive views are written against it.
 *
 * It is also a real member of the family, not a stub. A shape written as
 * `[[•,[•,•],[•,•,•]]]` is comparable at a glance and diffable by eye, which is
 * exactly what `match the shape` is testing and what no drawn view gives you.
 *
 * THE THREE CHANNELS (rulings of 2026-09-18) land here as three typographic
 * facts that do not collide: HUE is the leaf's kind from `kinds`, UNDERLINE +
 * BOLD is `special-form`, and LIGHTNESS is nesting depth. See the ramp at the
 * head of the style block: one anchor hue, one step, every kind an index on it.
 */

import type { CSSProperties, ReactNode } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { displayLeaf } from '../contract.js';
import type { Sexp, SexpPath } from '../../contract.js';

/** Depth beyond this stops darkening; five steps is all a ramp can carry. */
const DEPTH_CAP = 5;

const Signature = ({
	tree,
	mode,
	blanks,
	marked,
	hovered,
	selected,
	onHover,
	onSelect,
	expandAbbreviations,
	kinds,
}: ViewProperties) => {
	/**
	 * RULING 2, with its two refusals kept: nothing in `skeleton` mode and
	 * nothing in a blanked slot may carry a kind, because a hue IS lexical
	 * information — a skeleton that showed it would hand `match the shape` a tell
	 * no generated distractor can have. And `kinds` may simply be empty (a
	 * synthetic tree cannot be lexed); then every leaf falls back to neutral.
	 */
	const kindOf = (path: SexpPath): LeafKind | null =>
		mode === 'skeleton' || blanks.has(path) ? null : (kinds?.get(path) ?? null);

	const render = (sexp: Sexp, path: SexpPath, depth: number): ReactNode => {
		const mark = marked.get(path);
		const kind = typeof sexp === 'string' ? kindOf(path) : null;
		const classes = [
			'node',
			typeof sexp === 'string' ? 'leaf' : 'branch',
			kind ? 'k k-' + kind : '',
			hovered === path ? 'hovered' : '',
			selected === path ? 'selected' : '',
			mark ? `mark-${mark}` : '',
		]
			.filter(Boolean)
			.join(' ');

		const body =
			typeof sexp === 'string' ? (
				blanks.has(path) ? '▁' : mode === 'skeleton' ? '•' : (
					// RULING 1: every displayed lexeme goes through `displayLeaf`,
					// never through a substitution invented here.
					displayLeaf(sexp, expandAbbreviations)
				)
			) : (
				<>
					{'['}
					{sexp.map((child, index) => (
						<span key={index}>
							{index > 0 ? ',' : ''}
							{render(child, path + '.' + index, depth + 1)}
						</span>
					))}
					{']'}
				</>
			);

		return (
			<span
				className={classes}
				style={{ '--d': Math.min(depth, DEPTH_CAP) } as CSSProperties}
				onMouseEnter={() => onHover(path)}
				onMouseLeave={() => onHover(null)}
				onClick={(event) => {
					event.stopPropagation();
					onSelect(path);
				}}
			>
				{body}
			</span>
		);
	};

	return (
		<div className="view-signature" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>
			{tree.length === 0 ? (
				<p className="empty">
					<code>[]</code> — this source draws no forms at all.
				</p>
			) : (
				<code className="line">
					{tree.map((sexp, index) => (
						<span key={index}>
							{index > 0 ? ' ' : ''}
							{render(sexp, '$.' + index, 0)}
						</span>
					))}
				</code>
			)}
		</div>
	);
};

/**
 * ONE RAMP, three channels.
 *
 * `--ramp-h` is the only hue in the file and `--ramp-step` the only interval: a
 * kind's hue is `anchor + index × step`, so the palette cannot drift into a set
 * of hand-picked colours. `symbol` is deliberately OFF the ramp (saturation 0) —
 * it is the commonest leaf by far, and colouring it would turn the line into a
 * rainbow in which nothing stands out.
 *
 * Light and dark differ only in the two lightness anchors and the saturation:
 * `--ink-l` starts dark on white and light on black, and `--depth-l` walks in
 * the opposite direction each time, so deeper is always further from the page.
 */
const STYLE = `
.view-signature {
	--ramp-h: 265; --ramp-step: 40; --ramp-s: 58%;
	--ink-l: 34%; --depth-l: 7%;
	font: 13px/1.9 ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) {
	.view-signature { --ramp-s: 70%; --ink-l: 74%; --depth-l: -7%; }
}
.view-signature .line { overflow-wrap: anywhere; }
.view-signature .empty { opacity: .7; font-family: system-ui, sans-serif; }
.view-signature .node { border-radius: 3px; padding: 1px 0; }

/* CHANNEL 3 — depth, on the brackets too, so shape alone still shades. */
.view-signature .branch {
	color: hsl(0 0% calc(var(--ink-l) + var(--depth-l) * var(--d, 0)));
}

/* CHANNELS 1 + 2 — hue is the kind, weight+underline is the special form. */
.view-signature .k {
	color: hsl(
		calc(var(--ramp-h) + var(--k, 0) * var(--ramp-step))
		var(--k-s, var(--ramp-s))
		calc(var(--ink-l) + var(--depth-l) * var(--d, 0))
	);
}
.view-signature .k-symbol { --k-s: 0%; }
.view-signature .k-special-form {
	--k: 0; font-weight: 700; text-decoration: underline; text-underline-offset: 2px;
}
.view-signature .k-integer { --k: 1; }
.view-signature .k-decimal { --k: 2; }
.view-signature .k-string { --k: 3; }
.view-signature .k-boolean { --k: 4; }
.view-signature .k-abbreviation { --k: 5; }
.view-signature .k-dot { --k: 6; }
.view-signature .k-unknown { --k: 7; --k-s: 26%; }

.view-signature .node:hover { background: #8882; }
.view-signature .hovered { background: #8883; }
.view-signature .selected { outline: 1px solid currentColor; }
.view-signature .mark-target { background: color-mix(in srgb, currentColor 14%, transparent); outline: 1px dashed currentColor; }
.view-signature .mark-right { background: #2a85; }
.view-signature .mark-wrong { background: #d555; }
.view-signature .mark-dim { opacity: .35; }
`;

const view: View = {
	id: 'signature',
	label: 'signature',
	blurb: 'The shape as one line of text — comparable at a glance, diffable by eye.',
	needsSource: false,
	render: Signature,
};

export default view;
