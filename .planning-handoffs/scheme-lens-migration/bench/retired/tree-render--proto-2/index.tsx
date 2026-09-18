/**
 * @file tree-render--proto-2 — the same tree, with NO SVG.
 *
 * The claim: for s-expressions, NESTING IS ALREADY THE PICTURE. A node-link
 * diagram spends its pixels re-drawing containment as edges; a box-in-box
 * outline just *is* containment, and gets real text layout for free — the leaf
 * text is selectable, long atoms wrap, a small form stays on one line the way a
 * pretty-printer would set it, and a subtree folds away without a relayout of
 * the whole drawing.
 *
 * Two panes, one bidirectional hover link through `spans`. Hover a tree node →
 * its exact source region lights up, parens included. Hover (or click to pin) a
 * source character → the innermost sexp covering that offset lights up, and if
 * it is hidden inside a fold, the fold that hides it lights up instead.
 *
 * `difficulty` is the LAYOUT knob, not a quiz knob: it sets how many characters
 * of source may stay on one inline line. 0 = read it as code (deeply inlined),
 * 100 = read it as a tree (every bracket on its own row). `seed` is unused —
 * nothing here is blanked or shuffled.
 */

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import type { Proto, ProtoProperties, Sexp, SexpPath } from '../../harness/contract.js';
import { walkSexps } from '../../harness/contract.js';

const MAX_DRAW_DEPTH = 40;

/** Purely a display heuristic — `skim` classifies nothing. */
const kindOf = (leaf: string): string => {
	if (leaf === '') return 'k-sym';
	if (leaf.startsWith('"')) return 'k-str';
	if (/^[+-]?(\d|\.\d)/.test(leaf) || /^#[bodxei]/i.test(leaf)) return 'k-num';
	if (/^(['`]|,@?|#['`])/.test(leaf)) return 'k-sug';
	if (/^#(t|f|\\)/.test(leaf)) return 'k-lit';
	if (leaf === '.') return 'k-dot';
	return 'k-sym';
};

const countSexps = (sexp: Sexp): number =>
	typeof sexp === 'string' ? 1 : 1 + sexp.reduce((sum: number, child) => sum + countSexps(child), 0);

/** '$.0.1.2' → ['$.0', '$.0.1', '$.0.1.2'] */
const prefixesOf = (path: SexpPath): SexpPath[] => {
	const parts = path.split('.');
	const out: SexpPath[] = [];
	for (let index = 2; index <= parts.length; index += 1) out.push(parts.slice(0, index).join('.'));
	return out;
};

const isInside = (path: SexpPath, root: SexpPath | null): boolean =>
	root !== null && path.startsWith(root + '.');

const depthStyle = (depth: number): CSSProperties =>
	({ '--d': depth } as unknown as CSSProperties);

const clip = (text: string, max: number): string =>
	text.length <= max ? text : text.slice(0, max - 1) + '…';

/** What a folded branch still tells you it holds. */
const skeleton = (branch: readonly Sexp[]): string =>
	clip(
		branch
			.map((child) => (typeof child === 'string' ? clip(child, 13) : `(…${child.length})`))
			.join(' '),
		46,
	);

const View = ({ source, skim, difficulty }: ProtoProperties) => {
	const [hover, setHover] = useState<SexpPath | null>(null);
	const [pinned, setPinned] = useState<SexpPath | null>(null);
	const [manual, setManual] = useState<Record<SexpPath, 'shut' | 'open'>>({});

	useEffect(() => {
		setManual({});
		setPinned(null);
		setHover(null);
	}, [source]);

	// How much source may stay on one inline line. 0 chars = everything explodes.
	const budget = Math.round(((100 - difficulty) / 100) * 56);

	const index = useMemo(() => {
		const byPath = new Map<SexpPath, { readonly sexp: Sexp; readonly depth: number }>();
		const branches: SexpPath[] = [];
		const owner: Array<SexpPath | null> = new Array(source.length).fill(null);
		let deepest = 0;
		let count = 0;

		// Pre-order, so a child overwrites its parent and `owner[i]` ends up innermost.
		walkSexps(skim.tree, (sexp, path, depth) => {
			byPath.set(path, { sexp, depth });
			count += 1;
			if (typeof sexp !== 'string') branches.push(path);
			if (depth > deepest) deepest = depth;
			const span = skim.spans[path];
			if (!span) return;
			const from = Math.max(0, span.start);
			const to = Math.min(source.length, span.end);
			for (let i = from; i < to; i += 1) owner[i] = path;
		});

		const bad: boolean[] = new Array(source.length).fill(false);
		const warned = new Map<SexpPath, string[]>();
		skim.failures.forEach((failure) => {
			if (source.length === 0) return;
			const from = Math.max(0, Math.min(source.length - 1, failure.span.start));
			const to = Math.max(from + 1, Math.min(source.length, failure.span.end));
			for (let i = from; i < to; i += 1) bad[i] = true;
			const at = owner[from];
			if (at) warned.set(at, [...(warned.get(at) ?? []), failure.cause]);
		});

		return { byPath, branches, owner, bad, warned, deepest, count };
	}, [source, skim]);

	const lines = useMemo(() => {
		type Run = { path: SexpPath | null; bad: boolean; ws: boolean; text: string; start: number };
		const out: Array<{ readonly number: number; readonly runs: Run[] }> = [];
		let offset = 0;
		source.split('\n').forEach((text, lineIndex) => {
			const runs: Run[] = [];
			for (let i = 0; i < text.length; i += 1) {
				const path = index.owner[offset + i] ?? null;
				const bad = index.bad[offset + i] ?? false;
				const character = text[i] as string;
				// A run of unowned NON-whitespace is source that produced no sexp at all.
				const ws = path === null && /\s/.test(character);
				const last = runs[runs.length - 1];
				if (last && last.path === path && last.bad === bad && last.ws === ws) last.text += character;
				else runs.push({ path, bad, ws, text: character, start: offset + i });
			}
			out.push({ number: lineIndex + 1, runs });
			offset += text.length + 1;
		});
		return out;
	}, [source, index]);

	const active = hover ?? pinned;
	// A node hidden inside a fold cannot light up — the fold hiding it does.
	const activeInTree =
		active === null
			? null
			: prefixesOf(active)
					.slice(0, -1)
					.find((ancestor) => manual[ancestor] === 'shut') ?? active;

	// Opening a nested form must break every compact ancestor holding it, or the
	// click would have no visible effect: an inline branch draws its whole subtree.
	const openedInside = (path: SexpPath): boolean =>
		Object.keys(manual).some((key) => manual[key] === 'open' && key.startsWith(path + '.'));

	const modeOf = (path: SexpPath, spanLength: number, depth: number): 'shut' | 'open' | 'inline' => {
		const set = manual[path];
		if (set === 'shut') return 'shut';
		if (set === 'open') return 'open';
		// Top-level forms never inline: a file's shape should be visible at rest.
		return depth > 0 && spanLength <= budget && !openedInside(path) ? 'inline' : 'open';
	};

	const cycle = (path: SexpPath): void => {
		setManual((previous) => {
			const next = { ...previous };
			const span = skim.spans[path];
			const node = index.byPath.get(path);
			const length = span ? span.end - span.start : 9999;
			const mode = modeOf(path, length, node ? node.depth : 0);
			if (mode === 'shut') delete next[path];
			else if (mode === 'open') next[path] = 'shut';
			else next[path] = 'open';
			return next;
		});
	};

	const all = (state: 'shut' | 'open' | null): void => {
		if (state === null) setManual({});
		else setManual(Object.fromEntries(index.branches.map((path) => [path, state])));
	};

	const chipOf = (leaf: string, path: SexpPath, isHead: boolean): ReactNode => (
		<span
			key={path}
			className={
				'lf ' +
				kindOf(leaf) +
				(isHead ? ' k-op' : '') +
				(path === activeInTree ? ' hot' : '') +
				(index.warned.has(path) ? ' warn' : '')
			}
			data-path={path}
		>
			{leaf}
		</span>
	);

	const drawInline = (sexp: Sexp, path: SexpPath, depth: number, isHead = false): ReactNode => {
		if (typeof sexp === 'string') return chipOf(sexp, path, isHead);
		return (
			<span
				className={'ib' + (path === activeInTree ? ' hot' : '')}
				data-path={path}
				data-fold={sexp.length > 0 ? path : undefined}
				style={depthStyle(depth)}
			>
				<span className="paren">(</span>
				{sexp.map((child, childIndex) => (
					<span key={childIndex}>
						{childIndex > 0 ? ' ' : ''}
						{drawInline(child, path + '.' + childIndex, depth + 1, childIndex === 0)}
					</span>
				))}
				<span className="paren">)</span>
			</span>
		);
	};

	const draw = (sexp: Sexp, path: SexpPath, depth: number): ReactNode => {
		if (typeof sexp === 'string') {
			return (
				<div className="row leafrow" key={path}>
					{chipOf(sexp, path, false)}
				</div>
			);
		}
		if (depth > MAX_DRAW_DEPTH) {
			return (
				<div className="row deep" key={path}>
					… {countSexps(sexp)} sexps nested deeper than this view draws
				</div>
			);
		}

		const span = skim.spans[path];
		const length = span ? span.end - span.start : 9999;
		const mode = sexp.length === 0 ? 'inline' : modeOf(path, length, depth);

		if (mode === 'inline') {
			return (
				<div className="row" key={path}>
					{drawInline(sexp, path, depth)}
				</div>
			);
		}

		const hoisted = typeof sexp[0] === 'string' ? (sexp[0] as string) : null;
		const rest = hoisted === null ? sexp : sexp.slice(1);
		const base = hoisted === null ? 0 : 1;
		const hot = path === activeInTree;
		const onPath = activeInTree !== null && isInside(activeInTree, path);
		const causes = index.warned.get(path);

		if (mode === 'shut') {
			return (
				<div
					key={path}
					className={'node shut' + (hot ? ' hot' : '')}
					data-path={path}
					style={depthStyle(depth)}
				>
					<div className="row head" data-fold={path}>
						<button className="disc" type="button" data-fold={path} aria-expanded={false}>
							▸
						</button>
						<span className="paren">(</span>
						{hoisted !== null ? <span className="lf k-op k-sym">{hoisted}</span> : null}
						<span className="skel">{skeleton(rest)}</span>
						<span className="paren">)</span>
						<span className="badge">{countSexps(sexp)} sexps</span>
						{causes ? <span className="flag">⚠ {causes[0]}</span> : null}
					</div>
				</div>
			);
		}

		return (
			<div
				key={path}
				className={'node' + (hot ? ' hot' : '') + (onPath ? ' onpath' : '')}
				data-path={path}
				style={depthStyle(depth)}
			>
				<div className="row head">
					<button className="disc" type="button" data-fold={path} aria-expanded>
						▾
					</button>
					<span className="paren">(</span>
					{hoisted !== null ? chipOf(hoisted, path + '.0', true) : null}
					{causes ? <span className="flag">⚠ {causes.join(' · ')}</span> : null}
				</div>
				<div className="kids">
					{rest.map((child, childIndex) => draw(child, path + '.' + (childIndex + base), depth + 1))}
				</div>
				<div className="row tail">
					<span className="paren">)</span>
				</div>
			</div>
		);
	};

	const pathFrom = (target: EventTarget): SexpPath | null => {
		const element = (target as HTMLElement).closest?.('[data-path]');
		return element ? element.getAttribute('data-path') : null;
	};

	const activeInfo = active === null ? undefined : index.byPath.get(active);
	const activeSpan = active === null ? undefined : skim.spans[active];

	const emptyReason =
		skim.failures.length > 0
			? `${skim.failures.length} failure${skim.failures.length === 1 ? '' : 's'} — ${[
					...new Set(skim.failures.map((failure) => failure.cause)),
				].join(', ')}. Nothing ever closed into a form.`
			: source.trim() === ''
				? 'Nothing typed yet. Type a bracket and the box appears as you go.'
				: 'Every character here is comment or whitespace, and comments leave nothing behind — the tree is genuinely empty, not broken.';

	return (
		<div className="tree-render--proto-2">
			<style>{STYLE}</style>

			<section className="pane">
				<header>
					<strong>source</strong>
					<span className="dim">
						{source.length} chars · {lines.length} line{lines.length === 1 ? '' : 's'}
					</span>
					<span className="spacer" />
					{pinned !== null ? (
						<button className="mini" type="button" onClick={() => setPinned(null)}>
							unpin
						</button>
					) : (
						<span className="dim">click to pin</span>
					)}
				</header>
				<div
					className="body text"
					onMouseOver={(event) => setHover(pathFrom(event.target))}
					onMouseLeave={() => setHover(null)}
					onClick={(event) => {
						const path = pathFrom(event.target);
						setPinned((previous) => (path !== null && previous === path ? null : path));
					}}
				>
					{lines.map((line) => (
						<div className="line" key={line.number}>
							<span className="ln">{line.number}</span>
							<span className="lt">
								{line.runs.length === 0
									? '​'
									: line.runs.map((run) => (
											<span
												key={run.start}
												title={
													run.path === null && !run.ws
														? 'no sexp covers this — comments and whitespace leave nothing behind'
														: undefined
												}
												className={
													'run' +
													(run.bad ? ' bad' : '') +
													(run.path === null && !run.ws ? ' dropped' : '') +
													(run.path !== null && run.path === active ? ' hot-self' : '') +
													(isInside(run.path ?? '', active) ? ' hot-kid' : '') +
													(run.path !== null && (run.path === pinned || isInside(run.path, pinned))
														? ' pinned'
														: '')
												}
												data-path={run.path ?? undefined}
											>
												{run.text}
											</span>
										))}
							</span>
						</div>
					))}
				</div>
				{skim.failures.length > 0 ? (
					<footer className="fails">
						{skim.failures.map((failure, failureIndex) => (
							<span className="fail" key={failureIndex}>
								⚠ {failure.cause}
								<span className="dim">
									{' '}
									L{failure.span.startPosition.line}:{failure.span.startPosition.column}
								</span>
							</span>
						))}
					</footer>
				) : null}
			</section>

			<section className="pane">
				<header>
					<strong>tree</strong>
					<span className="dim">
						{skim.tree.length} form{skim.tree.length === 1 ? '' : 's'} · {index.count} sexps · depth{' '}
						{index.deepest + 1}
					</span>
					<span className="spacer" />
					<button className="mini" type="button" onClick={() => all('open')}>
						expand
					</button>
					<button className="mini" type="button" onClick={() => all('shut')}>
						fold
					</button>
					<button className="mini" type="button" onClick={() => all(null)}>
						auto
					</button>
					<span className="dim" title="driven by the difficulty slider">
						inline ≤ {budget}ch
					</span>
				</header>
				<div
					className="body tree"
					onMouseOver={(event) => setHover(pathFrom(event.target))}
					onMouseLeave={() => setHover(null)}
					onClick={(event) => {
						const fold = (event.target as HTMLElement).closest?.('[data-fold]');
						if (fold) {
							const path = fold.getAttribute('data-fold');
							if (path) cycle(path);
							return;
						}
						const path = pathFrom(event.target);
						if (path) setPinned((previous) => (previous === path ? null : path));
					}}
				>
					{skim.tree.length === 0 ? (
						<div className="empty">
							<strong>no forms</strong>
							<p>{emptyReason}</p>
							<p className="dim">
								The source pane still holds every character — hover it to see what skim kept and what it
								refused.
							</p>
						</div>
					) : (
						skim.tree.map((sexp, formIndex) => (
							<div className="form" key={formIndex}>
								{draw(sexp, '$.' + formIndex, 0)}
							</div>
						))
					)}
				</div>
			</section>

			<footer className="status">
				{active !== null && activeInfo ? (
					<>
						<code className="pathchip">{active}</code>
						<span>
							{typeof activeInfo.sexp === 'string'
								? 'leaf'
								: `branch · ${activeInfo.sexp.length} element${activeInfo.sexp.length === 1 ? '' : 's'}`}
						</span>
						<span className="dim">depth {activeInfo.depth}</span>
						{activeSpan ? (
							<>
								<span className="dim">
									L{activeSpan.startPosition.line}:{activeSpan.startPosition.column}–L
									{activeSpan.endPosition.line}:{activeSpan.endPosition.column}
								</span>
								<span className="dim">
									[{activeSpan.start}, {activeSpan.end})
								</span>
								<code className="slice">
									{clip(JSON.stringify(source.slice(activeSpan.start, activeSpan.end)), 64)}
								</code>
							</>
						) : (
							<span className="dim">no span for this path</span>
						)}
					</>
				) : (
					<span className="dim">
						hover either pane — they are the same tree · click source text to pin a region · click ▾ to fold a
						branch, click a compact form to open it
					</span>
				)}
			</footer>
		</div>
	);
};

const STYLE = `
.tree-render--proto-2 {
	--hair: #8884;
	--hot: #1d4ed8;
	--hot-line: #1d4ed899;
	--hot-bg: #1d4ed814;
	--hot-bg-strong: #1d4ed82e;
	--pin: #a21caf;
	--warn: #c2410c;
	--num: #b45309;
	--str: #0f766e;
	--sug: #7e22ce;
	--lit: #0369a1;
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
	grid-template-rows: minmax(0, 1fr) auto;
	gap: .6rem;
	height: 100%;
	min-height: 26rem;
	font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
}
@media (prefers-color-scheme: dark) {
	.tree-render--proto-2 {
		--hot: #93c5fd;
		--hot-line: #93c5fdaa;
		--hot-bg: #93c5fd1f;
		--hot-bg-strong: #93c5fd3d;
		--pin: #e879f9;
		--warn: #fb923c;
		--num: #e0b062;
		--str: #5eead4;
		--sug: #d8b4fe;
		--lit: #7dd3fc;
	}
}
@media (max-width: 860px) {
	.tree-render--proto-2 { grid-template-columns: minmax(0, 1fr); grid-template-rows: 20rem 1fr auto; }
}

.tree-render--proto-2 .pane {
	display: flex; flex-direction: column; min-width: 0; min-height: 0;
	border: 1px solid var(--hair); border-radius: 8px; overflow: hidden;
}
.tree-render--proto-2 .pane > header,
.tree-render--proto-2 .status {
	display: flex; align-items: center; gap: .5rem; flex-wrap: wrap;
	padding: .3rem .5rem; font: 11px/1.5 system-ui, sans-serif;
	letter-spacing: .04em; text-transform: uppercase;
}
.tree-render--proto-2 .pane > header { border-bottom: 1px solid var(--hair); }
.tree-render--proto-2 .spacer { flex: 1; }
.tree-render--proto-2 .dim { opacity: .55; text-transform: none; letter-spacing: 0; }
.tree-render--proto-2 .body { flex: 1; overflow: auto; padding: .45rem .5rem .8rem; }

.tree-render--proto-2 .mini {
	font: 11px/1 system-ui, sans-serif; padding: .25rem .4rem; cursor: pointer;
	border: 1px solid var(--hair); border-radius: 5px; background: transparent; color: inherit;
}
.tree-render--proto-2 .mini:hover { background: #8882; }

/* ── source pane ───────────────────────────────────────────────── */
.tree-render--proto-2 .line { display: flex; gap: .6rem; }
.tree-render--proto-2 .ln {
	flex: 0 0 auto; min-width: 2ch; text-align: right; opacity: .3;
	user-select: none; font-size: 11px;
}
.tree-render--proto-2 .lt { flex: 1; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.tree-render--proto-2 .run { border-radius: 2px; }
.tree-render--proto-2 .run.hot-kid { background: var(--hot-bg); }
.tree-render--proto-2 .run.hot-self { background: var(--hot-bg-strong); color: var(--hot); font-weight: 700; }
.tree-render--proto-2 .run.pinned { box-shadow: inset 0 -2px 0 var(--pin); }
.tree-render--proto-2 .run.dropped {
	opacity: .42; text-decoration: underline dotted #8886; text-underline-offset: 3px;
}
.tree-render--proto-2 .run.bad {
	text-decoration: underline wavy var(--warn); text-underline-offset: 3px;
}
.tree-render--proto-2 .fails {
	display: flex; flex-wrap: wrap; gap: .4rem; padding: .35rem .5rem;
	border-top: 1px solid var(--hair); font: 11px/1.4 ui-monospace, monospace; color: var(--warn);
}

/* ── tree pane ─────────────────────────────────────────────────── */
.tree-render--proto-2 .form { margin-bottom: .5rem; }
.tree-render--proto-2 .row {
	display: flex; align-items: baseline; gap: .25rem; min-width: 0;
	padding-left: .1rem; overflow-wrap: anywhere;
}
.tree-render--proto-2 .row.tail { line-height: 1; opacity: .5; padding-left: .5em; }
.tree-render--proto-2 .row.deep { opacity: .6; font-size: 11px; }
.tree-render--proto-2 .node { border-radius: 6px; }
.tree-render--proto-2 .node.hot,
.tree-render--proto-2 .ib.hot,
.tree-render--proto-2 .lf.hot {
	background: var(--hot-bg); box-shadow: inset 0 0 0 1px var(--hot-line);
}
.tree-render--proto-2 .node.hot > .row.tail { opacity: 1; color: var(--hot); }
.tree-render--proto-2 .kids {
	margin-left: .45em; padding-left: .7em;
	border-left: 2px solid hsl(calc(var(--d, 0) * 57deg + 205deg) 58% 52% / .45);
}
.tree-render--proto-2 .node.onpath > .kids { border-left-color: var(--hot-line); }
.tree-render--proto-2 .node.hot > .kids { border-left-color: var(--hot); }

.tree-render--proto-2 .disc {
	flex: 0 0 auto; width: 1em; padding: 0; border: 0; background: none; color: inherit;
	font: inherit; line-height: 1; cursor: pointer; opacity: .45;
}
.tree-render--proto-2 .disc:hover { opacity: 1; }
.tree-render--proto-2 .paren { opacity: .45; }
.tree-render--proto-2 .ib { border-radius: 4px; padding: 0 .1em; }
.tree-render--proto-2 .ib:hover { background: #8882; }
.tree-render--proto-2 .lf { border-radius: 3px; padding: 0 .1em; }
.tree-render--proto-2 .lf.k-op { font-weight: 700; }
.tree-render--proto-2 .k-num { color: var(--num); }
.tree-render--proto-2 .k-str { color: var(--str); }
.tree-render--proto-2 .k-sug { color: var(--sug); }
.tree-render--proto-2 .k-lit { color: var(--lit); }
.tree-render--proto-2 .k-dot { opacity: .6; }
.tree-render--proto-2 .lf.warn { text-decoration: underline wavy var(--warn); text-underline-offset: 3px; }

.tree-render--proto-2 .skel { opacity: .5; font-size: 12px; }
.tree-render--proto-2 .badge, .tree-render--proto-2 .flag {
	font: 10px/1.4 system-ui, sans-serif; padding: .05rem .3rem; border-radius: 999px;
	border: 1px solid var(--hair); opacity: .7; white-space: nowrap;
}
.tree-render--proto-2 .flag { color: var(--warn); border-color: var(--warn); opacity: 1; }
.tree-render--proto-2 .node.shut .row.head { cursor: pointer; }

.tree-render--proto-2 .empty { max-width: 42ch; padding: .5rem; font-family: system-ui, sans-serif; }
.tree-render--proto-2 .empty strong { display: block; font-size: 15px; margin-bottom: .3rem; }
.tree-render--proto-2 .empty p { margin: .3rem 0; line-height: 1.5; }

/* ── status ────────────────────────────────────────────────────── */
.tree-render--proto-2 .status {
	grid-column: 1 / -1; border: 1px solid var(--hair); border-radius: 8px;
	min-height: 2rem; text-transform: none; letter-spacing: 0;
	font: 11px/1.5 ui-monospace, monospace;
}
.tree-render--proto-2 .pathchip {
	padding: .1rem .35rem; border-radius: 4px; background: var(--hot-bg-strong); color: var(--hot);
}
.tree-render--proto-2 .slice { opacity: .8; overflow-wrap: anywhere; }
`;

const proto: Proto = {
	id: 'tree-render--proto-2',
	label: 'read the nesting',
	blurb:
		'Fold the program open box by box — every row is a bracket, and hovering either pane lights the same sexp in the other.',
	view: View,
};

export default proto;
