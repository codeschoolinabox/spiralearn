/**
 * @file arcs — every bracket joined to its partner by an arch over the source.
 *
 * One arc per BRANCH, springing from the character that opened it and landing
 * on the character that closed it. Height is set by depth, outermost highest,
 * so the arcs nest exactly the way the brackets do and never cross. That is the
 * whole claim: balanced source draws a set of arches that all land.
 *
 * ## Why this is the view for `balance the parens`
 *
 * `skim` is lenient, and its leniency hands this view the picture for free:
 *
 * - an `unclosed-list` branch gets a span that runs from its open delimiter to
 *   the END OF THE SOURCE. Drawn as an arc, that is an arch which rises and
 *   then simply leaves the page — **an arc with no landing**. `(((` becomes
 *   three ledges at three heights, not one of them coming down. No diagnostic
 *   text needed; you can see the source did not finish.
 * - an `unexpected-close` produces no branch at all, so there is nothing to
 *   draw an arc from. It gets a dashed stub with a cross on top: a landing
 *   site with no arch above it. `)))` is three of those and zero arcs, which is
 *   precisely what skim built from it — nothing.
 * - `unterminated-string` / `unterminated-block-comment` swallow a RUN, so they
 *   get a dashed rule under the swallowed characters rather than a point mark.
 *
 * ## Multi-line: arcs WRAP, they do not span
 *
 * The honest options were two. (a) One tall SVG over the whole block, arcs
 * leaping from line 1 to line 4 across everything in between. (b) One band per
 * line; a form that crosses a line break is cut at the margin and continues at
 * the same height on the next line.
 *
 * **(b), wrapping, is what this does.** (a) loses immediately on `factorial`:
 * an arc from the `(` on line 1 to the `)` on line 4 has to travel over lines 2
 * and 3, so it either covers the source it is annotating or the band grows tall
 * enough to clear it and the arcs stop being near the text at all. Either way
 * the on-the-source premise is gone.
 *
 * Wrapping keeps every arc inside the line it annotates, and continuity is
 * carried by HEIGHT: a ledge that exits the right margin at level 2 re-enters
 * the left margin at level 2 on the next line. This is the convention a railroad
 * diagram or a wrapped bracket-matcher already uses, so it is a convention a
 * learner can be told once. **What it costs**, plainly: the join between two
 * lines of the same form is inferred from height, not seen. On `SICP 1.3`, where
 * two different top-level forms both sit at level 1, that inference is genuinely
 * ambiguous at the wrap — hovering disambiguates, the picture alone does not.
 * The second cost is vertical: because a level must sit at the same height on
 * every line for the convention to read, every line carries a band tall enough
 * for the DEEPEST nesting anywhere in the source, even a line that only reaches
 * level 1. On `factorial` that is five near-empty bands stacked on four lines.
 *
 * ## The arch nobody typed a bracket for (RULING 1)
 *
 * This view meant to draw quote sugar as a dotted arch, because `'x` really is
 * the branch `["'", x]` and it really does open a level — that was never the
 * apology it looked like. Two things were wrong with the meaning-to.
 *
 * The first was a measured bug, found by rendering rather than by reading: the
 * test for "a prefix opened this" was `!opens && !closes`, and for `'(1 2)` the
 * branch ends on the `)` of the list it wraps, so `closes` was true and the
 * dotted arch was never drawn. Only bare `'x` ever reached it, which is the one
 * shape that almost never appears in real SICP source. It is now `!opens`:
 * whether a prefix opened a form is a question about its FIRST character.
 *
 * The second was that the arch could not say WHAT it is. Ruling 1 supplies the
 * name, and arcs is the easiest of the on-the-source four to land it in,
 * because arcs owns a whole drawing layer that nobody typed:
 *
 * - the **caption** names every prefix in this source (`' = quote`), always
 *   visible, costing no interaction and overlapping nothing;
 * - the **arch itself** gets a floating label when it is hovered or selected.
 *   One at a time, on purpose: `` `(a ,b ,@cs) `` has three sugar arches whose
 *   names are `quasiquote`, `unquote` and `unquote-splicing`, and three labels
 *   at once on a twelve-character line is unreadable mush.
 *
 * The SOURCE TEXT IS NEVER REWRITTEN. The characters on the glyph row are the
 * characters that were typed; every expansion lives in the band or the caption.
 * Both are suppressed in skeleton mode, where a name would be a leaked lexeme —
 * the dotted arch stays, because "no bracket was typed here" is shape.
 *
 * Leaf lexemes are tinted by `kinds` (RULING 2 — `scan`'s verdict, never a
 * regex), and text a form covers but no sexp contains is struck through: in
 * `(a ')` the `'` is owned by `$.0`, not by nobody, so "unowned" alone would
 * not have found it.
 *
 * ## `focus` — arcs NARROWS, and it is the view that wanted it most
 *
 * Of the four on-the-source views this is the one whose measured cost `focus`
 * actually pays off, and the cost is in this file's own docstring two sections
 * up: **every line carries a band tall enough for the deepest nesting anywhere
 * in the source**, because the wrap convention only reads if a given level sits
 * at the same y on every line. The code says the same thing twice —
 * `bandUnits` is `peak + 1` where `peak` is the maximum over the WHOLE source,
 * and `unit` shrinks from 11px to 7px as that global peak grows. So one deeply
 * nested form anywhere in a file squashes every arch everywhere, including the
 * one arch you are looking at.
 *
 * Narrowing fixes both at once, and it is the honest reading of "draw the
 * focused sexp as its root":
 *
 * - **only arcs inside the focus are drawn**, and their levels are RE-BASED so
 *   the focused form is the outermost arch (level 1). `peak` becomes the depth
 *   of that subtree, so the band is as tall as the form needs and no taller,
 *   and `unit` goes back up.
 * - **only lines the focused span touches are rendered.** Whole lines, not cut
 *   at the span boundary: cutting mid-line would shift every column and the
 *   whole premise is that a mark sits over the character it describes.
 *   Characters outside the span are kept in place and DIMMED, so the form is
 *   read where it actually lives rather than lifted out of its line.
 * - **failures outside the span are not drawn**, because a stub under a bracket
 *   you cannot see explains nothing.
 *
 * A focus on a LEAF narrows to that leaf's characters and draws no band at all,
 * which is correct: an atom opens nothing, so there is no arch. A focus on a
 * path this tree does not contain draws the whole picture and says so — the one
 * thing it must never do is silently ignore it.
 */

import { useMemo } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { displayLeaf, indexSource, sexpAt } from '../contract.js';
import type { SexpPath, SexpSequence, SpansByPath } from '../../contract.js';

/**
 * A view MUST NOT THROW — the wave's hard rule, and `check.mjs` crosses every
 * proto with every view to enforce it.
 *
 * `kinds` can be absent two ways. By contract it is EMPTY for a synthetic tree,
 * because a tree nobody typed cannot be lexed and guessing from the leaf text
 * is the regex the retired proto was killed for. It was briefly UNDEFINED as
 * well, because protos predate the rulings and forwarded no such field; the
 * harness now injects it (`withRulings`), so that hole is closed upstream. This
 * default stays anyway: both absences must degrade to "no lexical channel", and
 * a view that crashes when a caller is one version behind is a view that takes
 * the bench down with it.
 */
const NO_KINDS: ReadonlyMap<SexpPath, LeafKind> = new Map();

type Line = { readonly no: number; readonly start: number; readonly end: number };

const linesOf = (source: string): ReadonlyArray<Line> => {
	const out: Line[] = [];
	let start = 0;
	let no = 1;
	for (let index = 0; index <= source.length; index += 1) {
		if (index === source.length || source[index] === '\n') {
			out.push({ no, start, end: index });
			start = index + 1;
			no += 1;
			if (index === source.length) break;
		}
	}
	return out;
};

const within = (path: SexpPath | null, root: SexpPath | null): boolean =>
	path !== null && root !== null && (path === root || path.startsWith(root + '.'));

const depthOfPath = (path: SexpPath): number => path.split('.').length - 1;

/** Causes that mark one spot; the rest swallow a run of text. */
const POINT_CAUSES = new Set([
	'unexpected-close',
	'delimiter-mismatch',
	'dangling-prefix',
	'misplaced-dot',
	'unreadable-token',
	'invalid-escape',
]);

type Arc = {
	readonly path: SexpPath;
	readonly level: number;
	readonly start: number;
	readonly end: number;
	readonly open: boolean;
	readonly sugar: boolean;
	/** The prefix lexeme that opened it (`'`, `,@`, …), or '' when brackets did. */
	readonly prefix: string;
};

const Arcs = ({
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
	expandAbbreviations = false,
	kinds = NO_KINDS,
	focus = null,
}: ViewProperties) => {
	/** Skeleton mode promises every leaf an identical mark. Names and lexical
	 *  tinting are both lexeme-level, so both are off; the dotted arch is not. */
	const lexical = mode !== 'skeleton';

	const text = source ?? '';
	const byPath: SpansByPath = spans ?? {};

	/**
	 * A focus with no span is a focus on a path this tree does not contain. The
	 * contract's rule is that a view may not silently ignore `focus`, so the two
	 * cases are kept apart: `narrowed` draws the subtree, `stray` draws
	 * everything and says why.
	 */
	const focusSpan = focus === null ? undefined : byPath[focus];
	const narrowed = focus !== null && focusSpan !== undefined;
	const stray = focus !== null && focusSpan === undefined;
	const focusLevel = focus === null ? 0 : depthOfPath(focus);
	const inFocus = (at: number): boolean =>
		!narrowed || (at >= focusSpan!.start && at < focusSpan!.end);

	const index = useMemo(
		() => indexSource(text, tree as SexpSequence, byPath),
		[text, tree, byPath],
	);

	const lines = useMemo(() => linesOf(text), [text]);

	/**
	 * WHICH lines are drawn. Indices into `lines`, never a re-cut array: every
	 * arc's geometry is keyed by line index, so the full list has to stay the
	 * coordinate system even when only part of it is on screen.
	 */
	const shownLines = useMemo(() => {
		const all = lines.map((_, position) => position);
		if (!narrowed) return all;
		const kept = all.filter(
			(position) =>
				lines[position]!.start < focusSpan!.end && lines[position]!.end >= focusSpan!.start,
		);
		// A span that touches no line at all should still draw something rather
		// than a blank stage — the wave's hard rule.
		return kept.length === 0 ? all : kept;
	}, [lines, narrowed, focusSpan]);

	const lineOf = useMemo(() => {
		const out = new Array<number>(Math.max(text.length, 1)).fill(0);
		lines.forEach((line, position) => {
			for (let at = line.start; at <= line.end && at < text.length; at += 1) out[at] = position;
		});
		return out;
	}, [lines, text]);

	const cols = useMemo(
		() => Math.max(1, ...shownLines.map((position) => lines[position]!.end - lines[position]!.start)),
		[lines, shownLines],
	);

	/** Every bracketed form, as an arc. Leaves get nothing: they are the ground. */
	const { arcs, structural, peak } = useMemo(() => {
		const found: Arc[] = [];
		const delimiters = new Set<number>();
		const openStarts = new Set(
			failures.filter((failure) => failure.cause === 'unclosed-list').map((failure) => failure.span.start),
		);

		for (const path of index.paths) {
			const sexp = sexpAt(tree as SexpSequence, path);
			if (sexp === undefined || typeof sexp === 'string') continue;
			const span = byPath[path];
			if (!span || span.end <= span.start) continue;

			const opens = '([{'.includes(text[span.start] ?? '');
			const closes = ')]}'.includes(text[span.end - 1] ?? '');
			if (opens) delimiters.add(span.start);
			if (closes) delimiters.add(span.end - 1);

			/**
			 * A branch a PREFIX opened, not a bracket. Measured 2026-09-18, and it
			 * is a repair: this used to read `!opens && !closes`, which is wrong
			 * for the overwhelmingly common shape `'(1 2)`. That branch runs from
			 * the `'` to the `)` of the list it wraps, so `closes` is true — the
			 * branch ends on a bracket it does not own — and the dotted arch was
			 * silently never drawn for any sugar wrapping a list. Only `'x`, bare
			 * sugar on a symbol, ever reached it. Whether a form was opened by a
			 * prefix is a question about its FIRST character alone.
			 */
			const sugar = !opens;
			const head = byPath[path + '.0'];

			/**
			 * NARROWING, after the delimiter bookkeeping above and not before it:
			 * `structural` decides what skeleton mode blocks out, and a bracket
			 * outside the focus is still a bracket on a line we may be drawing.
			 * Only the ARC is dropped. Levels are re-based so the focused form is
			 * the outermost arch — this is what takes the band down from "deepest
			 * anywhere in the file" to "deep as this form".
			 */
			if (narrowed && !within(path, focus)) continue;

			found.push({
				path,
				level: depthOfPath(path) - focusLevel + (narrowed ? 1 : 0),
				start: span.start,
				end: Math.min(span.end, text.length),
				open: openStarts.has(span.start),
				sugar,
				prefix: sugar && head ? text.slice(head.start, head.end) : '',
			});
		}

		found.sort((a, b) => a.level - b.level);
		const highest = found.reduce((most, arc) => Math.max(most, arc.level), 0);
		return { arcs: found, structural: delimiters, peak: highest };
	}, [index, tree, byPath, text, failures, narrowed, focus, focusLevel]);

	/**
	 * Failures the focused span does not touch are not drawn: a stub planted
	 * under a bracket that is no longer on screen explains nothing, and it would
	 * hold the band open for a form that has nothing wrong with it.
	 */
	const shownFailures = useMemo(() => {
		if (!narrowed) return failures;
		return failures.filter((failure) => {
			const from = failure.span.start;
			const to = Math.max(failure.span.end, from + 1);
			return to > focusSpan!.start && from < focusSpan!.end;
		});
	}, [failures, narrowed, focusSpan]);

	// The band is one row per nesting level plus the ground the text stands on.
	// Nothing to draw at all (bare atoms, comments) → no band, no wasted height.
	const bandUnits = peak === 0 && shownFailures.length === 0 ? 0 : Math.max(peak, 1) + 1;
	// Every line carries a FULL-height band: the wrap convention only reads if a
	// given level is at the same y on every line, so the band cannot be trimmed
	// per line. Shrink the unit instead as the source gets deeper.
	const unit = peak > 5 ? 7 : peak > 3 ? 9 : 11;
	const bandPx = bandUnits * unit;
	const base = bandUnits - 0.1;
	const yOf = (level: number): number => level - 0.5;

	const markAt = useMemo(() => {
		const out = new Array<string | undefined>(text.length).fill(undefined);
		const entries = [...marked.entries()].sort((a, b) => depthOfPath(a[0]) - depthOfPath(b[0]));
		for (const [path, kind] of entries) {
			const span = byPath[path];
			if (!span) continue;
			for (let at = span.start; at < Math.min(span.end, text.length); at += 1) out[at] = kind;
		}
		return out;
	}, [marked, byPath, text]);

	const blankAt = useMemo(() => {
		const out = new Array<boolean>(text.length).fill(false);
		for (const path of blanks) {
			const span = byPath[path];
			if (!span) continue;
			for (let at = span.start; at < Math.min(span.end, text.length); at += 1) out[at] = true;
		}
		return out;
	}, [blanks, byPath, text]);

	const failAt = useMemo(() => {
		const out = new Array<string | undefined>(text.length).fill(undefined);
		for (const failure of failures) {
			const { start, end } = failure.span;
			for (let at = start; at < Math.min(Math.max(end, start + 1), text.length); at += 1) {
				if (out[at] === undefined) out[at] = failure.cause;
			}
		}
		return out;
	}, [failures, text]);

	/**
	 * Text a form's span COVERS that no sexp IS. Measured 2026-09-18: `(a ')`
	 * hands index 3 to `$.0`, so the reader-dropped `'` is not `owner === null`
	 * and a view that only draws unowned text as "kept nothing" misses it.
	 */
	const droppedAt = useMemo(() => {
		const out = new Array<boolean>(text.length).fill(false);
		for (let at = 0; at < text.length; at += 1) {
			const owner = index.owner[at] ?? null;
			if (owner === null) continue;
			const character = text[at] ?? '';
			if (character.trim() === '') continue;
			if (typeof sexpAt(tree as SexpSequence, owner) === 'string') continue;
			const span = byPath[owner];
			if (!span) continue;
			if (at === span.start && '([{'.includes(character)) continue;
			if (at === span.end - 1 && ')]}'.includes(character)) continue;
			out[at] = true;
		}
		return out;
	}, [index, tree, byPath, text]);

	const classOf = (at: number): string => {
		const owner = index.owner[at] ?? null;
		const parts: string[] = [];
		// Kept in place, not cut out: the focused form is read where it lives.
		if (!inFocus(at)) parts.push('outside');
		if (within(owner, hovered)) parts.push('hot');
		if (within(owner, selected)) parts.push('sel');
		const mark = markAt[at];
		if (mark) parts.push('mark-' + mark);
		if (failAt[at]) parts.push('bad');
		return parts.join(' ');
	};

	/** Glyph-row only — the band draws structure and must not carry lexical ink. */
	const inkOf = (at: number): string => {
		const parts: string[] = [];
		const owner = index.owner[at] ?? null;
		if (owner === null) parts.push('nobodys');
		else if (droppedAt[at]) parts.push('dropped');
		if (lexical && owner !== null) {
			const kind = kinds.get(owner);
			if (kind !== undefined && kind !== 'unknown') parts.push('k-' + kind);
		}
		return parts.join(' ');
	};

	const isMass = (at: number): boolean => {
		if (mode !== 'skeleton') return false;
		const character = text[at] ?? '';
		if (character === ' ' || character === '\t' || character === '\r') return false;
		return !structural.has(at);
	};

	// ─── the arcs, cut at every line break ─────────────────────────────────────

	const segmentsFor = (position: number): ReactNode[] => {
		const line = lines[position]!;
		const out: ReactNode[] = [];

		for (const arc of arcs) {
			const first = lineOf[arc.start] ?? 0;
			const last = lineOf[Math.max(arc.end - 1, arc.start)] ?? first;
			if (position < first || position > last) continue;

			const from = position === first ? arc.start - line.start : null;
			const lands = !arc.open && position === last;
			const to = lands ? arc.end - 1 - line.start : null;
			const terminal = arc.open && position === last;

			const y = yOf(arc.level);
			const xs = from === null ? 0 : Math.min(from, cols - 1) + 0.5;
			const xe = to === null ? cols : Math.min(to, cols - 1) + 0.5;
			const width = Math.max(xe - xs, 0.02);
			const radius = Math.min(1.2, width / 2);

			let d = 'M ' + xs + ' ' + (from === null ? y : base);
			if (from !== null) d += ' C ' + xs + ' ' + y + ' ' + xs + ' ' + y + ' ' + (xs + radius) + ' ' + y;
			d += ' L ' + (to === null ? xe : xe - radius) + ' ' + y;
			if (to !== null) d += ' C ' + xe + ' ' + y + ' ' + xe + ' ' + y + ' ' + xe + ' ' + base;

			const classes = [
				'arc',
				arc.open ? 'open' : '',
				arc.sugar ? 'sugar' : '',
				within(hovered, arc.path) || within(arc.path, hovered) ? 'hot' : '',
				arc.path === selected ? 'sel' : '',
				marked.get(arc.path) ? 'mark-' + marked.get(arc.path) : '',
			]
				.filter(Boolean)
				.join(' ');

			const key = arc.path + '@' + position;
			out.push(
				<g
					key={key}
					onMouseEnter={() => onHover(arc.path)}
					onClick={(event: ReactMouseEvent) => {
						event.stopPropagation();
						onSelect(arc.path);
					}}
				>
					<path className="hit" d={d} vectorEffect="non-scaling-stroke" />
					<path className={classes} d={d} vectorEffect="non-scaling-stroke" />
					{terminal ? (
						<path
							className="chevron"
							d={
								'M ' + (cols - 0.7) + ' ' + (y - 0.45) +
								' L ' + (cols - 0.05) + ' ' + y +
								' L ' + (cols - 0.7) + ' ' + (y + 0.45)
							}
							vectorEffect="non-scaling-stroke"
						/>
					) : null}
					<title>
						{arc.path +
							(arc.open
								? ' — opened here and never closed; this arc runs off the end'
								: arc.sugar
									? ' — a form a prefix built: no brackets were typed' +
										(lexical && expandAbbreviations && arc.prefix !== ''
											? ' (' + arc.prefix + ' = ' + displayLeaf(arc.prefix, true) + ')'
											: '')
									: ' — depth ' + arc.level)}
					</title>
				</g>,
			);
		}

		// Failures that never became a branch: nothing to arc, so mark the ground.
		shownFailures.forEach((failure, ordinal) => {
			const { start, end } = failure.span;
			const stop = Math.max(end, start + 1);
			const first = lineOf[Math.min(start, Math.max(text.length - 1, 0))] ?? 0;
			const last = lineOf[Math.min(stop - 1, Math.max(text.length - 1, 0))] ?? first;
			if (position < first || position > last) return;
			if (failure.cause === 'unclosed-list') return; // already drawn as an open arc

			const point = POINT_CAUSES.has(failure.cause);
			const left = position === first ? start - line.start : 0;
			const right = position === last ? stop - 1 - line.start : line.end - line.start - 1;
			const x = Math.min(Math.max(left, 0), cols - 1) + 0.5;

			if (point) {
				out.push(
					<g key={'f' + ordinal + '@' + position} className="flaw">
						<path className="stub" d={'M ' + x + ' ' + base + ' L ' + x + ' ' + (base - 0.85)} vectorEffect="non-scaling-stroke" />
						<path
							className="cross"
							d={
								'M ' + (x - 0.35) + ' ' + (base - 1.3) + ' L ' + (x + 0.35) + ' ' + (base - 0.85) +
								' M ' + (x - 0.35) + ' ' + (base - 0.85) + ' L ' + (x + 0.35) + ' ' + (base - 1.3)
							}
							vectorEffect="non-scaling-stroke"
						/>
						<title>{failure.cause + ' — nothing here for an arc to land on'}</title>
					</g>,
				);
			} else {
				const x2 = Math.min(Math.max(right, left), cols - 1) + 0.5;
				out.push(
					<g key={'f' + ordinal + '@' + position} className="flaw">
						<path className="run" d={'M ' + x + ' ' + (base - 0.5) + ' L ' + x2 + ' ' + (base - 0.5)} vectorEffect="non-scaling-stroke" />
						<title>{failure.cause + ' — this run swallowed the source, so no form was built from it'}</title>
					</g>,
				);
			}
		});

		return out;
	};

	/**
	 * RULING 1, on the picture. HTML rather than an SVG `<text>`: the band uses
	 * `preserveAspectRatio="none"`, so anything drawn inside it is stretched
	 * horizontally by whatever ratio the line happens to have, and stretched
	 * type is unreadable. An absolutely positioned label in the same `ch` grid
	 * is exact and stays upright.
	 *
	 * ONE at a time — hovered or selected. Three names over a twelve-character
	 * line is mush, and the caption already carries the full inventory.
	 */
	const glossesFor = (position: number): ReactNode[] => {
		if (!lexical || !expandAbbreviations) return [];
		const line = lines[position]!;
		const out: ReactNode[] = [];
		for (const arc of arcs) {
			if (!arc.sugar || arc.prefix === '') continue;
			if ((lineOf[arc.start] ?? 0) !== position) continue;
			const lit = within(hovered, arc.path) || within(selected, arc.path);
			if (!lit) continue;
			const name = displayLeaf(arc.prefix, true);
			if (name === arc.prefix) continue;
			out.push(
				<span
					key={'g' + arc.path}
					className="gloss"
					style={{
						insetInlineStart: Math.max(arc.start - line.start, 0) + 'ch',
						top: yOf(arc.level) * unit + 'px',
					}}
				>
					{name}
				</span>,
			);
		}
		return out;
	};

	// ─── the source itself ─────────────────────────────────────────────────────

	const glyphsFor = (line: Line): ReactNode[] => {
		const out: ReactNode[] = [];
		let at = line.start;
		while (at < line.end) {
			const classes = classOf(at);
			const ink = inkOf(at);
			const blanked = blankAt[at] ?? false;
			const mass = isMass(at);
			const owner = index.owner[at] ?? null;

			let run = at + 1;
			while (
				run < line.end &&
				(index.owner[run] ?? null) === owner &&
				classOf(run) === classes &&
				inkOf(run) === ink &&
				(blankAt[run] ?? false) === blanked &&
				isMass(run) === mass
			) {
				run += 1;
			}

			const width = run - at;
			const from = at;
			const shared = {
				onMouseEnter: () => onHover(owner),
				onClick: (event: ReactMouseEvent) => {
					event.stopPropagation();
					onSelect(owner);
				},
				title: failAt[from],
			};

			out.push(
				blanked ? (
					<span key={from} className={'slot ' + classes} style={{ width: width + 'ch' }} {...shared} />
				) : mass ? (
					<span key={from} className={'mass ' + classes} style={{ width: width + 'ch' }} {...shared} />
				) : (
					<span key={from} className={'ch ' + classes + ' ' + ink} {...shared}>
						{text.slice(from, run)}
					</span>
				),
			);
			at = run;
		}
		return out;
	};

	const caption = (): string => {
		if (text.trim() === '') return 'Nothing typed, so nothing opened and nothing to close.';
		const openCount = arcs.filter((arc) => arc.open).length;
		const closeCount = shownFailures.filter((failure) => failure.cause === 'unexpected-close').length;
		if (narrowed && focus !== null && arcs.length === 0) {
			return typeof sexpAt(tree as SexpSequence, focus) === 'string'
				? 'Focused on a leaf — an atom opens nothing, so there is no arch to draw. ' +
					'The characters are still here, in the line they were typed on.'
				: 'Focused on a form with no span to draw an arch over. Its characters are below.';
		}
		if (arcs.length === 0) {
			if (closeCount > 0) {
				return (
					'No arcs at all. ' + closeCount + ' closing bracket' + (closeCount === 1 ? '' : 's') +
					' with nothing open — each one is a landing site with no arch above it. A close on its own builds nothing.'
				);
			}
			if (failures.length > 0) {
				return 'No arcs: the marked run swallowed the source before any bracket could open a form.';
			}
			return 'No arcs, and that is correct — nothing here is bracketed. ' + tree.length + ' bare atom' + (tree.length === 1 ? '' : 's') + ', no form.';
		}
		if (openCount > 0) {
			return (
				openCount + ' of these ' + arcs.length + ' arc' + (arcs.length === 1 ? '' : 's') +
				' never lands: it rises, runs to the end of the source, and goes off the edge. That is the unclosed bracket, drawn.'
			);
		}
		// "Every arch coming down is a bracket you closed" stops being true the
		// moment a prefix opened one of them, and on `` `(a ,b ,@cs) `` three of
		// the four are prefixes.
		const prefixed = arcs.filter((arc) => arc.sugar).length;
		return (
			'All ' + arcs.length + ' arc' + (arcs.length === 1 ? ' lands' : 's land') +
			', nesting ' + peak + ' deep. ' +
			(prefixed === 0
				? 'Every arch coming down is a bracket you closed.'
				: 'Every SOLID arch coming down is a bracket you closed; the dotted ones were opened by something else.')
		);
	};

	/**
	 * What `focus` did to this picture, in one line. A view may not honour the
	 * focus silently and it may not drop it silently either, so both outcomes
	 * are said out loud.
	 */
	const focusNote = (): string | null => {
		if (stray) {
			return (
				'Focus ' + focus + ' is not a path in this tree, so nothing was narrowed — ' +
				'the whole source is drawn.'
			);
		}
		if (!narrowed) return null;
		const hidden = lines.length - shownLines.length;
		return (
			'Narrowed to ' + focus + '. The band is ' + Math.max(peak, 1) +
			' level' + (Math.max(peak, 1) === 1 ? '' : 's') +
			' tall — how deep THIS form goes, not how deep the file goes. ' +
			(hidden > 0
				? hidden + ' line' + (hidden === 1 ? '' : 's') + ' the form does not touch ' +
					(hidden === 1 ? 'is' : 'are') + ' not drawn; '
				: '') +
			'text outside it stays in place, dimmed, so the form is read where it was typed.'
		);
	};

	/** RULING 1's always-visible half. Off in skeleton mode: names are lexemes. */
	const sugarNote = (): string | null => {
		if (!lexical) return null;
		const counts = new Map<string, number>();
		for (const arc of arcs) {
			if (!arc.sugar || arc.prefix === '') continue;
			counts.set(arc.prefix, (counts.get(arc.prefix) ?? 0) + 1);
		}
		if (counts.size === 0) return null;
		const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
		const named = [...counts.entries()]
			.map(([prefix, count]) =>
				(expandAbbreviations ? prefix + ' = ' + displayLeaf(prefix, true) : prefix) +
				(count > 1 ? ' ×' + count : ''),
			)
			.join(' · ');
		return (
			(total === 1 ? 'One of these arches was' : total + ' of these arches were') +
			' opened by a prefix rather than a bracket, which is why you will find no bracket under ' +
			(total === 1 ? 'it' : 'them') + ': ' + named + '. ' +
			(expandAbbreviations
				? (total === 1 ? 'Hover it' : 'Hover one') +
					' to see its name on the arch. The text below is untouched — the name is drawn, not typed.'
				: 'Turn on “expand sugar” to see what the reader calls them.')
		);
	};

	return (
		<div className="view-arcs" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>
			{source === null || spans === null ? (
				<p className="note">
					arcs is drawn on the source text, and this tree has none. (The bench should not have
					offered it — <code>needsSource: true</code>.)
				</p>
			) : (
				<>
					<div className="scroll" onClick={() => onSelect(null)}>
						{shownLines.map((position) => {
							const line = lines[position]!;
							return (
							<div className="line" key={line.no}>
								<span className="no">{line.no}</span>
								<div className="stack" style={{ width: cols + 'ch' }}>
									{bandUnits === 0 ? null : (
									<svg
										className="band"
										width="100%"
										height={bandPx}
										viewBox={'0 0 ' + cols + ' ' + bandUnits}
										preserveAspectRatio="none"
									>
										{segmentsFor(position)}
									</svg>
									)}
									<div className="glyphs">{glyphsFor(line)}</div>
									{glossesFor(position)}
								</div>
							</div>
							);
						})}
					</div>
					<p className="note">{caption()}</p>
					{focusNote() !== null && <p className="note focus">{focusNote()}</p>}
					{sugarNote() !== null && <p className="note sugar">{sugarNote()}</p>}
				</>
			)}
		</div>
	);
};

const STYLE = `
.view-arcs { --bad: #c2560b; font: 13px/1.5 system-ui, sans-serif; min-width: 0; }
@media (prefers-color-scheme: dark) { .view-arcs { --bad: #f4a261; } }

.view-arcs .scroll { overflow-x: auto; padding: .2rem 0 .4rem; }
.view-arcs .line { display: flex; align-items: flex-end; gap: .6rem; width: max-content; min-width: 100%; }
.view-arcs .no {
	font: 10px/1.9 ui-monospace, monospace; opacity: .35; min-width: 2ch; text-align: right;
	position: sticky; left: 0; flex: 0 0 auto; user-select: none; align-self: flex-end;
}
.view-arcs .stack { min-width: 0; position: relative; }
.view-arcs .band { display: block; overflow: visible; }

.view-arcs .gloss {
	position: absolute;
	transform: translateY(-50%);
	font: 600 9px/1 system-ui, sans-serif;
	letter-spacing: .02em;
	white-space: nowrap;
	pointer-events: none;
	padding: 1px 3px;
	border-radius: 3px;
	background: color-mix(in srgb, currentColor 14%, transparent);
	backdrop-filter: blur(2px);
}

.view-arcs .glyphs { font: 14px/1.6 ui-monospace, monospace; white-space: pre; }
.view-arcs .ch { border-radius: 3px; }

/* RULING 2 — leaf class from scan, glyph row only. */
.view-arcs .k-special-form { font-weight: 700; }
.view-arcs .k-integer, .view-arcs .k-decimal, .view-arcs .k-boolean { opacity: .62; }
.view-arcs .k-string { opacity: .62; background: color-mix(in srgb, currentColor 8%, transparent); border-radius: 2px; }
.view-arcs .k-abbreviation { font-weight: 700; text-decoration: underline dotted; text-underline-offset: 3px; }
.view-arcs .k-dot { font-weight: 700; }
.view-arcs .nobodys { opacity: .4; font-style: italic; }
.view-arcs .dropped { text-decoration: line-through; text-decoration-thickness: 1px; opacity: .6; }
.view-arcs .mass, .view-arcs .slot { display: inline-block; height: .85em; vertical-align: -.05em; border-radius: 2px; }
.view-arcs .mass { background: currentColor; opacity: .32; }
.view-arcs .slot { border: 1px dashed currentColor; opacity: .5; }

.view-arcs path { fill: none; }
.view-arcs .arc { stroke: currentColor; stroke-width: 1.4; opacity: .42; stroke-linecap: round; }
.view-arcs .arc.sugar { stroke-dasharray: 1 3; opacity: .55; }
.view-arcs .arc.open { stroke: var(--bad); stroke-dasharray: 5 3; opacity: .95; stroke-width: 1.8; }
.view-arcs .arc.hot { opacity: 1; stroke-width: 2.4; }
.view-arcs .arc.sel { opacity: 1; stroke-width: 2.4; }
.view-arcs .arc.mark-target { stroke-dasharray: 4 2; opacity: 1; }
.view-arcs .arc.mark-right { stroke: #2a8555; opacity: 1; }
.view-arcs .arc.mark-wrong { stroke: #d55555; opacity: 1; }
.view-arcs .arc.mark-dim { opacity: .12; }
.view-arcs .chevron { stroke: var(--bad); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.view-arcs .hit { stroke: transparent; stroke-width: 9; pointer-events: stroke; cursor: pointer; }
.view-arcs .stub { stroke: var(--bad); stroke-width: 1.5; stroke-dasharray: 3 2; }
.view-arcs .cross { stroke: var(--bad); stroke-width: 1.6; stroke-linecap: round; }
.view-arcs .run { stroke: var(--bad); stroke-width: 1.5; stroke-dasharray: 2 3; }

.view-arcs .hot { background: #8883; }
.view-arcs span.sel { outline: 1px solid currentColor; outline-offset: -1px; }
.view-arcs span.bad { color: var(--bad); text-decoration: underline dotted var(--bad); }
.view-arcs span.mark-target { background: color-mix(in srgb, currentColor 14%, transparent); outline: 1px dashed currentColor; }
.view-arcs span.mark-right { background: #2a855555; }
.view-arcs span.mark-wrong { background: #d5555555; }
.view-arcs span.mark-dim { opacity: .3; }

/* focus — kept in place and dimmed, never cut out of its line. */
.view-arcs .outside { opacity: .26; }
.view-arcs .outside.hot, .view-arcs .outside.sel { opacity: .6; }

.view-arcs .note { margin: .5rem 0 0; max-width: 72ch; opacity: .85; }
.view-arcs .note.dim { opacity: .6; font-size: 11px; }
.view-arcs .note.sugar { font-size: 12px; opacity: .78; }
.view-arcs .note.focus { font-size: 12px; opacity: .78; }
.view-arcs .note.dim b { font-weight: 600; }
.view-arcs .k-open, .view-arcs .k-bad { color: var(--bad); }
.view-arcs .k-sugar { opacity: .8; }
`;

/**
 * HOW TO READ THIS PICTURE.
 *
 * Four marks, and the two a reader cannot guess are both about the arches that
 * DO NOT close: the dashed arch that runs off the edge, and `)))`, which draws
 * ZERO arcs and three stubs. That second one is the view's sharpest moment and
 * also its most confusing — "nothing was drawn" looks like a broken renderer
 * until you are told that a close on its own builds nothing, so there is
 * genuinely no form for an arc to spring from.
 *
 * This used to be a paragraph inside the picture. It lives here now because
 * switching the view should switch the legend, and eleven exercises should not
 * each re-explain the same four marks.
 */
const ArcsLegend = () => (
	<div className="view-arcs legend-arcs">
		<style>{STYLE}</style>
		<ul>
			<li>
				<b>solid arch</b> — a form that opens and closes. Height is depth: outermost highest,
				so arches nest the way the brackets do and never cross.
			</li>
			<li>
				<b className="k-open">dashed arch, running off the right edge</b> — a form that never
				closes. It rises, reaches the end of the source, and has nothing to land on.
			</li>
			<li>
				<b className="k-sugar">dotted arch</b> — a form a <em>prefix</em> opened. No bracket was
				typed for it, so do not go looking for one.
			</li>
			<li>
				<b className="k-bad">✕ on a stub</b> — a closing bracket with nothing open. It builds no
				form, so it gets no arch: <code>{')))'}</code> draws <b>zero arcs and three stubs</b>.
				An empty band there is the answer, not a failure to draw.
			</li>
			<li>
				Arcs <b>wrap, they do not span</b>: a form crossing a line break leaves the right margin
				and re-enters the left margin <em>at the same height</em>.
			</li>
		</ul>
	</div>
);

const view: View = {
	id: 'arcs',
	label: 'arcs',
	blurb: 'An arch over the source from every open bracket to its close — the unclosed ones never land.',
	needsSource: true,
	render: Arcs,
	legend: ArcsLegend,
};

export default view;
