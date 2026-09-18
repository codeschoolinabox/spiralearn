/**
 * @file The shell's components. One anatomy, one visual language, one place a
 * learner's eye lands. See `./types.ts` for the anatomy and why.
 */

import { useState } from 'react';
import type { ReactNode } from 'react';

import type { Projection, SexpPath, SexpSequence, View } from '../contract.js';
import { sexpAt } from '../contract.js';
import type { ExerciseProperties, Feedback, Knob, KnobValue } from './types.js';

export type { Knob, KnobValue, Feedback, ExerciseProperties } from './types.js';

// ─── Breadcrumbs ──────────────────────────────────────────────────────────────

/**
 * A `SexpPath` as something a person can read, and click.
 *
 * `$.0.2.1` is not navigation, it is an address. Measured before this existed: 7
 * of 11 protos dealt in paths and not one showed them the same way — some as raw
 * `$.0.2.1`, some as prose, most not at all.
 *
 * It says what each step IS, not just which index: a head position is called the
 * head, because in Scheme position is meaning and element 0 of a form is the
 * operator. That distinction is the single most useful thing a trail can carry.
 */
export const PathTrail = ({
	path,
	tree,
	onNavigate,
	rootLabel = 'whole source',
}: {
	readonly path: SexpPath | null | undefined;
	readonly tree: SexpSequence;
	readonly onNavigate?: (path: SexpPath | null) => void;
	readonly rootLabel?: string;
}) => {
	// Tolerates `undefined` as well as `null`. A peer crashed three protos with
	// `Cannot read properties of undefined (reading 'split')` because a path that
	// is simply absent is as ordinary as one that is explicitly empty, and a
	// shared component may not be picky about which.
	const steps = path == null ? [] : path.split('.').slice(1);
	const crumbs = steps.map((step, index) => {
		const here = '$.' + steps.slice(0, index + 1).join('.');
		const sexp = sexpAt(tree, here);
		const position = Number(step);
		const label =
			index === 0
				? ordinal(position + 1) + ' form'
				: position === 0
					? 'head'
					: ordinal(position + 1) + ' element';
		return { here, label, sexp };
	});

	return (
		<nav className="sh-trail" aria-label="path">
			<button
				type="button"
				className="crumb root"
				disabled={path == null}
				onClick={() => onNavigate?.(null)}
			>
				{rootLabel}
			</button>
			{crumbs.map((crumb, index) => (
				<span key={crumb.here} className="crumb-wrap">
					<span className="sep" aria-hidden="true">
						›
					</span>
					<button
						type="button"
						className={'crumb' + (index === crumbs.length - 1 ? ' here' : '')}
						onClick={() => onNavigate?.(crumb.here)}
						title={crumb.here}
					>
						{crumb.label}
						{typeof crumb.sexp === 'string' ? (
							<code className="peek">{crumb.sexp}</code>
						) : Array.isArray(crumb.sexp) ? (
							<span className="peek dim">{crumb.sexp.length}</span>
						) : null}
					</button>
				</span>
			))}
		</nav>
	);
};

const ordinal = (n: number): string => {
	const rest = n % 100;
	if (rest >= 11 && rest <= 13) return n + 'th';
	return n + (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
};

// ─── The two-level picker ─────────────────────────────────────────────────────

/**
 * WHICH ANSWER, then HOW IT IS DRAWN. Both levels, one component, every lens.
 *
 * Cons is not a view. It is a PROJECTION — a second answer to the same source —
 * and views are how a projection gets drawn. Shipping `pairs` as one entry in a
 * flat list of twelve hid that, and hid the comparison that matters: `(1 2 3)`
 * as a flat three-child node beside the same source as a right-leaning chain of
 * pairs, IN THE SAME DRAWING STYLE. That is the substance of SICP chapter 2 and
 * no single view can show it.
 *
 * A view that cannot draw the chosen projection is disabled with a reason, never
 * hidden — a learner should be able to see that `box and pointer` exists and
 * that it needs cons cells.
 *
 * `hideSource` is for exercises that withhold the text: they must also withhold
 * every view drawn ON the text, or the picture is the answer key.
 */
export const ViewPicker = ({
	views,
	view,
	selectView,
	projection,
	selectProjection,
	hideSource = false,
}: {
	readonly views: ReadonlyArray<View>;
	readonly view: View;
	readonly selectView: (id: string) => void;
	readonly projection: Projection;
	readonly selectProjection: (projection: Projection) => void;
	readonly hideSource?: boolean;
}) => {
	const offered = hideSource ? views.filter((candidate) => !candidate.needsSource) : views;
	const draws = (candidate: View) =>
		(candidate.projections ?? ['elements']).includes(projection);

	return (
		<div className="sh-picker">
			<div className="row">
				<span className="axis">shape</span>
				{(['elements', 'cons'] as const).map((candidate) => (
					<button
						key={candidate}
						type="button"
						aria-pressed={candidate === projection}
						onClick={() => selectProjection(candidate)}
						title={
							candidate === 'elements'
								? 'a form is an array of its elements'
								: 'a form is a chain of pairs — dotted tails are real structure here'
						}
					>
						{candidate === 'elements' ? 'elements' : 'cons cells'}
					</button>
				))}
			</div>
			<div className="row">
				<span className="axis">view</span>
				{offered.map((candidate) => (
					<button
						key={candidate.id}
						type="button"
						aria-pressed={candidate.id === view.id}
						disabled={!draws(candidate)}
						onClick={() => selectView(candidate.id)}
						title={draws(candidate) ? candidate.blurb : `needs ${projection === 'cons' ? 'elements' : 'cons cells'}`}
					>
						{candidate.label}
					</button>
				))}
			</div>
		</div>
	);
};

// ─── Disclosure ───────────────────────────────────────────────────────────────

/**
 * Collapsed by default, and it REMEMBERS nothing across remounts on purpose —
 * a learner who reopened the help wants it open now, not forever.
 *
 * `<details>` rather than a hand-rolled toggle: it is keyboard- and
 * screen-reader-correct for free, and three protos had already hand-rolled a
 * worse version of it.
 */
export const Disclosure = ({
	summary,
	children,
	open = false,
	tone,
}: {
	readonly summary: ReactNode;
	readonly children: ReactNode;
	readonly open?: boolean;
	readonly tone?: 'quiet' | 'loud';
}) => (
	<details className={'sh-disc' + (tone ? ' ' + tone : '')} open={open}>
		<summary>{summary}</summary>
		<div className="body">{children}</div>
	</details>
);

// ─── Knobs ────────────────────────────────────────────────────────────────────

/**
 * Named controls, drawn by the shell, described in words by the exercise.
 *
 * Every knob carries a `describe` so the learner is never left guessing what
 * "60" means. That is the concrete lesson of finding #1: the number was never
 * the problem, the unexplained number was.
 */
export const Knobs = ({
	knobs,
	onKnob,
}: {
	readonly knobs: ReadonlyArray<Knob>;
	readonly onKnob?: (name: string, value: KnobValue) => void;
}) => (
	<div className="sh-knobs">
		{knobs.map((knob) => (
			<div className="knob" key={knob.name}>
				<label htmlFor={'k-' + knob.name}>{knob.label}</label>
				{knob.kind === 'range' ? (
					<>
						<input
							id={'k-' + knob.name}
							type="range"
							min={knob.min}
							max={knob.max}
							step={knob.step ?? 1}
							value={knob.value}
							onChange={(event) => onKnob?.(knob.name, Number(event.target.value))}
						/>
						<span className="says">{knob.describe(knob.value)}</span>
					</>
				) : knob.kind === 'toggle' ? (
					<>
						<input
							id={'k-' + knob.name}
							type="checkbox"
							checked={knob.value}
							onChange={(event) => onKnob?.(knob.name, event.target.checked)}
						/>
						<span className="says">{knob.describe?.(knob.value) ?? ''}</span>
					</>
				) : (
					<>
						<select
							id={'k-' + knob.name}
							value={knob.value}
							onChange={(event) => onKnob?.(knob.name, event.target.value)}
						>
							{knob.options.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
						<span className="says">{knob.describe?.(knob.value) ?? ''}</span>
					</>
				)}
			</div>
		))}
	</div>
);

// ─── The frame ────────────────────────────────────────────────────────────────

export const Exercise = ({
	id,
	task,
	status,
	children,
	feedback,
	knobs,
	onKnob,
	help,
	tools,
	trail,
	view,
}: ExerciseProperties) => (
	<section className="sh" data-lens={id}>
		<style>{STYLE}</style>

		<header className="sh-task">
			<p className="imperative">{task}</p>
			{status ? <p className="status">{status}</p> : null}
		</header>

		{trail ? <div className="sh-trailwrap">{trail}</div> : null}

		<div className="sh-stage">{children}</div>

		<div className="sh-feedback" aria-live="polite">
			{feedback ? (
				<div className={'note ' + feedback.tone}>
					<span className="msg">{feedback.message}</span>
					{feedback.detail ? (
						<Disclosure summary="why" tone="quiet">
							{feedback.detail}
						</Disclosure>
					) : null}
				</div>
			) : null}
		</div>

		<footer className="sh-controls">
			{tools ? <div className="sh-tools">{tools}</div> : null}
			{knobs && knobs.length > 0 ? (
				<Disclosure summary={<>settings · {knobs.length}</>}>
					<Knobs knobs={knobs} onKnob={onKnob} />
				</Disclosure>
			) : null}
			{view?.legend || help ? (
				<Disclosure summary="how to read this">
					{view?.legend ? (
						<div className="sh-legend">
							<p className="which">
								<strong>{view.label}</strong> — {view.blurb}
							</p>
							<view.legend />
						</div>
					) : null}
					{help}
				</Disclosure>
			) : null}
		</footer>
	</section>
);

const STYLE = `
.sh-picker { display: flex; flex-direction: column; gap: .25rem; }
.sh-picker .row { display: flex; flex-wrap: wrap; gap: .3rem; align-items: center; }
.sh-picker .axis { font: 11px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .05em; opacity: .55; width: 4rem; }
.sh-picker button { font: 12px/1 system-ui, sans-serif; padding: .32rem .55rem; cursor: pointer;
	border: 1px solid var(--sh-line); border-radius: 6px; background: none; color: inherit; }
.sh-picker button[aria-pressed='true'] { background: var(--sh-quiet); font-weight: 650; }
.sh-picker button:disabled { opacity: .35; cursor: not-allowed; }
.sh { display: flex; flex-direction: column; gap: .55rem; min-height: 0;
	font: 13px/1.5 system-ui, sans-serif; --sh-line: #8886; --sh-quiet: #8882; }
.sh-task { display: flex; flex-wrap: wrap; align-items: baseline; gap: .5rem .9rem; }
.sh-task .imperative { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: -.01em; }
.sh-task .status { margin: 0; font: 12px/1 ui-monospace, monospace; opacity: .66; }
.sh-stage { min-height: 0; overflow: auto; }

.sh-trailwrap { min-height: 1.5rem; }
.sh-trail { display: flex; flex-wrap: wrap; align-items: center; gap: .1rem; }
.sh-trail .sep { opacity: .4; padding: 0 .1rem; }
.sh-trail .crumb { font: 12px/1 system-ui, sans-serif; padding: .28rem .45rem; cursor: pointer;
	border: 1px solid transparent; border-radius: 6px; background: none; color: inherit; }
.sh-trail .crumb:hover:not(:disabled) { background: var(--sh-quiet); }
.sh-trail .crumb:disabled { cursor: default; opacity: .55; }
.sh-trail .crumb.here { border-color: var(--sh-line); font-weight: 650; }
.sh-trail .peek { margin-left: .3rem; font: 11px/1 ui-monospace, monospace; opacity: .75; }
.sh-trail .peek.dim { opacity: .45; }

.sh-feedback { min-height: 1.6rem; }
.sh-feedback .note { display: flex; flex-direction: column; gap: .25rem;
	padding: .4rem .6rem; border-left: 3px solid var(--sh-line); border-radius: 0 6px 6px 0; }
.sh-feedback .note.right { border-left-color: #2a8; }
.sh-feedback .note.wrong { border-left-color: #d55; }
.sh-feedback .note.progress { border-left-color: #58c; }
.sh-feedback .msg { font-size: 13px; }

.sh-controls { display: flex; flex-direction: column; gap: .4rem;
	border-top: 1px solid var(--sh-quiet); padding-top: .5rem; margin-top: auto; }
.sh-tools { display: flex; flex-wrap: wrap; gap: .3rem; align-items: center; }

.sh-disc > summary { font: 11px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .05em; opacity: .6; cursor: pointer; padding: .3rem 0; list-style: none; }
.sh-disc > summary::before { content: '▸ '; display: inline-block; transition: transform .12s; }
.sh-disc[open] > summary::before { transform: rotate(90deg); }
.sh-disc > summary:hover { opacity: 1; }
.sh-disc > .body { padding: .35rem 0 .5rem .9rem; border-left: 1px solid var(--sh-quiet); }
.sh-disc.quiet > summary { text-transform: none; letter-spacing: 0; }

.sh-knobs { display: flex; flex-direction: column; gap: .45rem; }
.sh-knobs .knob { display: grid; grid-template-columns: 8rem 10rem 1fr; gap: .5rem;
	align-items: center; }
.sh-knobs label { font: 11px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .04em; opacity: .7; }
.sh-knobs .says { font-size: 12px; opacity: .8; }
.sh-legend { display: flex; flex-direction: column; gap: .4rem; }
.sh-legend .which { margin: 0 0 .2rem; font-size: 12px; opacity: .8; }
@media (max-width: 640px) {
	.sh-knobs .knob { grid-template-columns: 1fr; gap: .2rem; }
}
`;
