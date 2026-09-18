/**
 * @file The bench frame: one source, one skim, every proto, one picker.
 *
 * It owns the shared inputs (source text, difficulty, seed) so that switching
 * protos changes exactly one variable — the proto. Everything else holds still,
 * which is what makes the comparison mean anything.
 *
 * Each proto is mounted behind an error boundary. Eight vibe-coded surfaces in
 * one page and no boundary means the first `undefined.map` takes the bench down
 * with it, and the bench is the thing that must not break.
 */

import { Component, StrictMode, useMemo, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import skim from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';
import skimCons from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim-cons.js';
import type { Proto, ProtoProperties, View, WeightMetric, LeafKind } from './contract.js';
import { classifyLeaves } from './contract.js';
import type { ViewProperties, ConsProjection } from './contract.js';
import {
	consFromTree,
	consAsSexp,
	consSpansAsSpans,
	translatePath,
	structuralToCons,
	structuralToElements,
} from './contract.js';
import type { Projection } from './contract.js';
import samples from './sample-sources.js';

class ProtoBoundary extends Component<
	{ readonly protoId: string; readonly children: ReactNode },
	{ readonly error: Error | null }
> {
	state = { error: null as Error | null };

	static getDerivedStateFromError(error: Error) {
		return { error };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		console.error('proto threw:', this.props.protoId, error, info);
	}

	componentDidUpdate(previous: { readonly protoId: string }) {
		if (previous.protoId !== this.props.protoId && this.state.error) {
			this.setState({ error: null });
		}
	}

	render() {
		const { error } = this.state;
		if (!error) return this.props.children;
		return (
			<div className="blew-up">
				<strong>{this.props.protoId} threw.</strong>
				<pre>{error.stack ?? String(error)}</pre>
				<p>The bench is fine — pick another proto, or fix this one and save.</p>
			</div>
		);
	}
}


/**
 * Inject the three 2026-09-18 rulings into every view render, wherever it
 * happens.
 *
 * Protos thread view properties down through their own sub-components, so a
 * proto written before the rulings cannot forward `expandAbbreviations`,
 * `kinds` or `weightMetric` without being rewritten end to end. Rather than
 * touch eight exercises, the harness wraps `view.render`: a proto that says
 * nothing gets the human's current choice, and a proto that passes a value
 * explicitly still wins.
 *
 * `kinds` is the one that needs care. It is lexed from the REAL source, so its
 * paths address the real tree and nothing else. A proto drawing a synthetic
 * tree — a distractor skeleton, a learner's half-built construction — passes
 * `spans: null`, and handing it real kinds would colour the wrong nodes and
 * leak the answer's shape. So it is forwarded only when the view is drawing
 * something that actually came from this source.
 */
export const withRulings = (
	view: View,
	expandAbbreviations: boolean,
	weightMetric: WeightMetric,
	kinds: ReadonlyMap<string, LeafKind>,
	cons: ConsProjection,
	projection: Projection,
): View => {
	const Inner = view.render;
	const draws: ReadonlyArray<Projection> = view.projections ?? ['elements'];
	const Wrapped = (properties: ViewProperties) => {
		// WHICH ANSWER IS ON SCREEN. A view that cannot draw the chosen
		// projection keeps its own; the picker greys it out rather than lying.
		const showing: Projection = draws.includes(projection) ? projection : draws[0]!;

		// Substituting the tree is not enough — every path the exercise handed
		// down (hover, selection, focus, marks, blanks) is in the OTHER
		// projection's terms. Translate them by span+kind, and DROP what has no
		// counterpart rather than guessing: the `.` leaf has no cons node, and a
		// structural cdr cell has no element node. Dropping is honest; guessing
		// would put a learner's target on the wrong cell.
		const asCons = showing === 'cons';
		// RESOLVE THE PROJECTION ONCE, and resolve it the same way the injected
		// `cons` prop does. Reading only `properties.cons` was a real bug: no
		// proto passes it, so this always fell back to the derived projection
		// with empty spans — and with a REAL source that is wrong twice over. It
		// loses the dotted tail (the one thing the cons projection exists for),
		// and it forces structural translation onto a tree where `.` is real and
		// only spans can tell the truth about it.
		const real = properties.spans !== null && properties.source !== null;
		const resolvedCons =
			properties.cons ??
			(real && properties.mode !== 'skeleton'
				? cons
				: { tree: consFromTree(properties.tree), spans: {}, ok: true });
		const effective = asCons
			? {
					tree: consAsSexp(resolvedCons.tree),
					spans: consSpansAsSpans(resolvedCons.spans as never),
				}
			: { tree: properties.tree, spans: properties.spans ?? {} };

		const here = { tree: properties.tree, spans: properties.spans ?? {} };
		// No spans means a tree nobody typed, which is a proper list by
		// construction — so the crossing is exact structurally and span matching
		// would refuse everything. Getting this wrong leaked hidden lexemes
		// through the `blanks` channel and killed every click under cons.
		const structural = Object.keys(effective.spans).length === 0;
		const move = (path: string | null): string | null =>
			!asCons || path === null
				? path
				: structural
					? structuralToCons(path as never)
					: translatePath(path as never, here, effective as never);

		const movedMarks = new Map<string, 'target' | 'right' | 'wrong' | 'dim'>();
		for (const [path, mark] of properties.marked ?? new Map()) {
			const moved = move(path);
			if (moved !== null) movedMarks.set(moved, mark);
		}
		// `kinds` is keyed on element paths like everything else, and was the one
		// channel left untranslated — so under cons a branch asked for a head
		// path that does not exist (no colour), or worse, one that coincides in
		// the other path language (WRONG colour). Same rule as the rest: move it
		// or drop it, never leave it pointing at the other grammar.
		// Resolve the fallback FIRST, then translate it. Translating
		// `properties.kinds` directly was wrong for exactly the callers this
		// injector exists for: a legacy proto passes no kinds at all, so there
		// was nothing to re-key and a cons-drawing view lost its colour entirely.
		const baseKinds =
			properties.kinds ??
			(properties.spans !== null && properties.source !== null ? kinds : EMPTY_KINDS);
		const movedKinds = new Map<string, LeafKind>();
		if (asCons) {
			for (const [path, kind] of baseKinds) {
				const moved = move(path);
				if (moved !== null) movedKinds.set(moved, kind);
			}
		}

		const movedBlanks = new Set<string>();
		for (const path of properties.blanks ?? new Set()) {
			const moved = move(path);
			if (moved !== null) movedBlanks.add(moved);
		}

		// AND BACK UP AGAIN. Translating only downward was a real bug, caught in
		// review: a view draws in ITS projection, not the bench's — `pairs`
		// declares `['cons']` alone, so it hands back cons paths even while the
		// bench says elements. Every exercise reading `onSelect`/`onHover` would
		// have had to replicate this rule, and would each have got it wrong
		// differently. It belongs here, once, where the substitution happened.
		const back = (path: string | null): string | null =>
			!asCons || path === null
				? path
				: structural
					? structuralToElements(path as never)
					: translatePath(path as never, effective as never, here);

		return (
		<Inner
			{...properties}
			projection={showing}
			tree={asCons ? (effective.tree as never) : properties.tree}
			spans={asCons ? (effective.spans as never) : properties.spans}
			marked={asCons ? (movedMarks as never) : properties.marked}
			blanks={asCons ? (movedBlanks as never) : properties.blanks}
			hovered={asCons ? (move(properties.hovered) as never) : properties.hovered}
			selected={asCons ? (move(properties.selected) as never) : properties.selected}
			onHover={(path) => properties.onHover(back(path) as never)}
			onSelect={(path) => properties.onSelect(back(path) as never)}
			expandAbbreviations={properties.expandAbbreviations ?? expandAbbreviations}
			weightMetric={properties.weightMetric ?? weightMetric}
			kinds={asCons ? (movedKinds as never) : baseKinds}
			focus={asCons ? (move(properties.focus ?? null) as never) : (properties.focus ?? null)}
			cons={resolvedCons}
		/>
		);
	};
	return { ...view, render: Wrapped };
};

const EMPTY_KINDS: ReadonlyMap<string, LeafKind> = new Map();

const Bench = ({
	protos,
	views,
}: {
	readonly protos: ReadonlyArray<Proto>;
	readonly views: ReadonlyArray<View>;
}) => {
	const [source, setSource] = useState(samples[0]!.source);
	const [protoId, setProtoId] = useState(protos[0]?.id ?? '');
	const [difficulty, setDifficulty] = useState(50);
	const [seed, setSeed] = useState(1);
	const [viewId, setViewId] = useState(views[0]?.id ?? '');
	const [projection, setProjection] = useState<Projection>('elements');
	const [expandAbbreviations, setExpand] = useState(true);
	const [weightMetric, setWeight] = useState<WeightMetric>('sexps');

	const result = useMemo(() => skim(source), [source]);
	const proto = protos.find((candidate) => candidate.id === protoId) ?? protos[0];

	const kinds = useMemo(
		() => classifyLeaves(source, result.tree, result.spans),
		[source, result],
	);
	const cons = useMemo<ConsProjection>(() => {
		const result = skimCons(source);
		return { tree: result.tree, spans: result.spans, ok: result.ok };
	}, [source]);
	const dressed = useMemo(
		() =>
			views.map((candidate) =>
				withRulings(candidate, expandAbbreviations, weightMetric, kinds, cons, projection),
			),
		[views, expandAbbreviations, weightMetric, kinds, cons, projection],
	);
	const view = dressed.find((candidate) => candidate.id === viewId) ?? dressed[0]!;
	const properties: ProtoProperties = {
		source,
		skim: result,
		difficulty,
		seed,
		views: dressed,
		view,
		selectView: setViewId,
		projection,
		selectProjection: setProjection,
		expandAbbreviations,
		weightMetric,
		kinds,
		cons,
	};
	const applies = proto?.applicability ? proto.applicability(result) : true;

	return (
		<div className="bench">
			<header>
				<span className="brand">lensing for me</span>
				<span className={result.ok ? 'tag ok' : 'tag bad'}>
					{result.ok ? 'ok' : `${result.failures.length} failure${result.failures.length === 1 ? '' : 's'}`}
				</span>
				<span className="tag">{result.tree.length} form{result.tree.length === 1 ? '' : 's'}</span>
				<span className="tag">{Object.keys(result.spans).length} spans</span>
				{!result.ok && (
					<span className="causes">
						{[...new Set(result.failures.map((failure) => failure.cause))].join(' · ')}
					</span>
				)}
			</header>

			<main>
				<section className="inputs">
					<label>
						sample
						<select
							value=""
							onChange={(event) => {
								const found = samples.find((entry) => entry.label === event.target.value);
								if (found) setSource(found.source);
							}}
						>
							<option value="">pick one…</option>
							{samples.map((entry) => (
								<option key={entry.label} value={entry.label}>
									{entry.label}
								</option>
							))}
						</select>
					</label>

					<textarea
						spellCheck={false}
						value={source}
						onChange={(event) => setSource(event.target.value)}
					/>

					<label>
						difficulty <output>{difficulty}</output>
						<input
							type="range"
							min={0}
							max={100}
							value={difficulty}
							onChange={(event) => setDifficulty(Number(event.target.value))}
						/>
					</label>

					<label>
						<input
							type="checkbox"
							checked={expandAbbreviations}
							onChange={(event) => setExpand(event.target.checked)}
						/>
						expand sugar {expandAbbreviations ? "(' → quote)" : "(' as typed)"}
					</label>

					<label>
						weight
						<select
							value={weightMetric}
							onChange={(event) => setWeight(event.target.value as WeightMetric)}
						>
							<option value="sexps">sexps</option>
							<option value="leaves">leaves</option>
							<option value="chars">chars</option>
						</select>
					</label>

					<label>
						seed <output>{seed}</output>
						<button type="button" onClick={() => setSeed((previous) => previous + 1)}>
							re-roll
						</button>
					</label>
				</section>

				<section className="stage-wrap">
					<nav>
						{protos.map((candidate) => (
							<button
								key={candidate.id}
								type="button"
								aria-pressed={candidate.id === proto?.id}
								onClick={() => setProtoId(candidate.id)}
							>
								{candidate.label}
							</button>
						))}
					</nav>
					<p className="blurb">{proto?.blurb ?? 'no protos yet — add one under protos/'}</p>

					<nav className="views">
						<span className="axis">shape</span>
						{(['elements', 'cons'] as const).map((candidate) => (
							<button
								key={candidate}
								type="button"
								aria-pressed={candidate === projection}
								title={
									candidate === 'elements'
										? 'skim() — a form is an array of its elements'
										: 'skimCons() — a form is a chain of pairs; dotted tails are real'
								}
								onClick={() => setProjection(candidate)}
							>
								{candidate === 'elements' ? 'elements' : 'cons cells'}
							</button>
						))}
					</nav>

					<nav className="views">
						<span className="axis">view</span>
						{dressed.map((candidate) => (
							<button
								key={candidate.id}
								type="button"
								aria-pressed={candidate.id === view?.id}
								disabled={!(candidate.projections ?? ['elements']).includes(projection)}
								title={
									(candidate.projections ?? ['elements']).includes(projection)
										? candidate.blurb
										: `${candidate.label} cannot draw ${projection}`
								}
								onClick={() => setViewId(candidate.id)}
							>
								{candidate.label}
							</button>
						))}
					</nav>

					<div className="stage">
						{!proto ? null : applies ? (
							<ProtoBoundary protoId={proto.id}>
								<proto.view {...properties} />
							</ProtoBoundary>
						) : (
							<div className="refused">
								<strong>{proto.label} does not apply to this source.</strong>
								<p>{proto.refusal ?? 'Its gate refused.'}</p>
								<p className="hint">
									This is the proto's <code>applicability</code> gate — the same
									predicate that becomes <code>Lens.applicability</code> later. Pick a
									source it accepts.
								</p>
							</div>
						)}
					</div>
				</section>
			</main>
		</div>
	);
};

const STYLE = `
.bench { display: flex; flex-direction: column; height: 100vh; }
.bench header { display: flex; gap: .5rem; align-items: center; padding: .5rem .75rem;
	border-bottom: 1px solid #8884; flex-wrap: wrap; }
.bench .brand { font-weight: 700; letter-spacing: .02em; margin-right: .5rem; }
.bench .tag { font: 12px/1 ui-monospace, monospace; padding: .3rem .5rem;
	border: 1px solid #8886; border-radius: 999px; }
.bench .tag.ok { border-color: #2a8; color: #2a8; }
.bench .tag.bad { border-color: #d55; color: #d55; }
.bench .causes { font: 12px/1 ui-monospace, monospace; opacity: .7; }
.bench main { display: flex; flex: 1; min-height: 0; }
.bench .inputs { width: 24rem; min-width: 16rem; display: flex; flex-direction: column;
	gap: .6rem; padding: .75rem; border-right: 1px solid #8884; overflow: auto; }
.bench .inputs label { display: flex; gap: .5rem; align-items: center;
	font: 12px/1 ui-monospace, monospace; text-transform: uppercase; opacity: .75; }
.bench textarea { flex: 1; min-height: 12rem; resize: vertical; padding: .6rem;
	font: 13px/1.6 ui-monospace, monospace; border: 1px solid #8886; border-radius: 6px;
	background: transparent; color: inherit; }
.bench .stage-wrap { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.bench nav { display: flex; gap: .35rem; flex-wrap: wrap; padding: .6rem .75rem 0; }
.bench nav button { font: 12px/1 system-ui, sans-serif; padding: .4rem .6rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit; }
.bench nav button[aria-pressed='true'] { background: #8883; font-weight: 700; }
.bench nav button:disabled { opacity: .35; cursor: not-allowed; }
.bench .blurb { margin: .5rem .75rem 0; font-size: 12px; opacity: .7; }
.bench .stage { flex: 1; overflow: auto; padding: .75rem; min-height: 0; }
.bench nav.views { border-top: 1px solid #8884; margin-top: .5rem; padding-top: .5rem;
	align-items: center; }
.bench nav.views .axis { font: 11px/1 ui-monospace, monospace; text-transform: uppercase;
	opacity: .55; margin-right: .25rem; }
.refused { max-width: 34rem; font-size: 13px; }
.refused strong { display: block; margin-bottom: .4rem; }
.refused .hint { opacity: .65; font-size: 12px; }
.blew-up { font: 12px/1.5 ui-monospace, monospace; color: #d55; }
.blew-up pre { white-space: pre-wrap; opacity: .8; }
`;

/** Called by the generated entry with every proto the server globbed. */
export const mount = (
	protos: ReadonlyArray<Proto>,
	views: ReadonlyArray<View>,
): void => {
	const style = document.createElement('style');
	style.textContent = STYLE;
	document.head.append(style);

	const host = document.querySelector('#root');
	if (!host) throw new Error('harness: #root is missing from index.html');

	createRoot(host).render(
		<StrictMode>
			<Bench protos={protos} views={views} />
		</StrictMode>,
	);
};
