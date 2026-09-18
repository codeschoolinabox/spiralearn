/**
 * @file skyline — nesting depth as a profile drawn UNDER THE SOURCE, per line.
 *
 * Graduated from the depth ribbon inside `balance--proto-1`, where it was a
 * decoration under one exercise's source panel. Two things changed on the way
 * out.
 *
 * ## The flaw it was promoted with, and the fix
 *
 * The proto's ribbon was ONE row of bars for the WHOLE source, laid under a
 * `white-space: pre` block. On `square` that lines up character for character
 * and reads beautifully. On `factorial` and `SICP 1.3` it is a lie: the source
 * wraps onto five lines, the ribbon does not, and you get a profile floating
 * under nothing in particular. Every claim it makes about "this bar is that
 * character" is false from line 2 onward.
 *
 * **The fix chosen here: align PER LINE.** Each rendered line carries its own
 * ribbon directly beneath it, one bar per character of that line, same
 * monospace advance. The alternative — declare it a standalone profile that
 * does not pretend to align — was rejected because alignment IS the view. This
 * is the on-the-source family: the text is the picture. A profile that has cut
 * itself loose from the text is a different view (a sparkline), and a worse one,
 * because the one question it answers — "how deep am I *here*?" — needs a here.
 *
 * **What the per-line fix costs**, stated plainly: you lose the single
 * continuous silhouette of the whole file. The skyline of `factorial` is now
 * five skylines. Two things buy most of it back:
 *
 * - bars are ABSOLUTE depth, never per-line relative, so heights are
 *   comparable across lines by eye;
 * - faint gridlines sit at every depth level across every ribbon, so "is line 4
 *   deeper than line 2" is answered by reading which gridline the bars reach.
 *
 * ## The levels nobody typed a bracket for (RULINGS 1 and 2)
 *
 * The ribbon's honest embarrassment used to be this: in `(display '(1 2 (3 4)))`
 * the `(` after the quote stands at depth 3, not 2, and a learner counting
 * brackets on screen counts two. The ruling is that the ribbon is RIGHT — `'x`
 * genuinely is the branch `["'", x]`, so it genuinely is a level — and ruling 1
 * gives that level a name. So the view stops hiding the step and starts
 * explaining it:
 *
 * - a bar whose innermost branch was opened by a PREFIX rather than a bracket
 *   is drawn HATCHED. "This level exists and you will find no bracket for it"
 *   is now something you can see rather than something you trip over;
 * - with `expandAbbreviations` on, the caption and the per-bar tooltip NAME it
 *   (`opened by quote`). The source text itself is never rewritten — this is
 *   the on-the-source family, the characters on screen are the characters that
 *   were typed, and the annotation lives entirely in the ribbon, which is the
 *   half of this view that nobody typed.
 *
 * Leaf lexemes in the glyph row are tinted by `kinds` (RULING 2) — `scan`'s
 * verdict, never a regex. Modest on purpose: this view's subject is the
 * profile, and the text is there to give the bars a "here".
 *
 * ## What is owned, corrected 2026-09-18
 *
 * `depth` comes from `indexSource`, which is the salvaged ownership fill from
 * the retired `tree-render--proto-2`: pre-order, innermost wins. This file used
 * to claim that "comments, inter-form whitespace, a dropped `'`" all stay at
 * zero and inert. **That was wrong about the dropped `'`**, and it was measured
 * wrong: in `(a ')` the enclosing branch's span covers index 3, so the `'` is
 * owned by `$.0` and its bar stands at depth 1 like everything else in the
 * form. Only a TOP-LEVEL dropped prefix is inert.
 *
 * So the glyph row now distinguishes three things rather than two: text some
 * sexp IS, text nothing covers (`owner === null` — a comment between forms),
 * and text a form covers but no sexp contains, which is struck through. The
 * ribbon is unaffected: a dropped character really is inside that form, and
 * drawing its bar at zero would be the lie.
 *
 * ## `focus` — narrow the WINDOW, never the SCALE
 *
 * skyline honours `focus`, but only halfway on purpose, and the half it refuses
 * is the one that would cost it its own claim.
 *
 * **What it narrows:** the lines drawn. Only lines the focused span touches are
 * rendered, whole lines rather than cut at the span boundary — cutting mid-line
 * shifts every column and the entire premise is that a bar sits under the
 * character it measures. Characters and bars outside the span stay in place and
 * go faint. On a real program this is the difference between a page of ribbon
 * and the two lines you asked about.
 *
 * **What it refuses to narrow:** the heights. Bars are ABSOLUTE nesting depth —
 * that is this file's stated invariant three sections up, and it is what makes
 * lines comparable to one another by eye. Re-basing so the focused form sat at
 * zero would make a bar mean "depth inside this form", a different quantity that
 * no longer compares to anything outside the focus, and the gridlines would
 * start lying about which level they are. So the floor does not move: instead a
 * brighter FLOOR LINE is drawn across the ribbon at the focused form's own
 * depth, and "how deep am I inside this form" is read from that line up, with
 * "how deep am I in the file" still readable from zero up. One picture, two
 * questions, no lie in either.
 *
 * A focus on a path this tree does not contain draws the whole picture and says
 * so.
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

/** px of ribbon height per level of nesting. */
const UNIT = 7;

type Line = { readonly no: number; readonly start: number; readonly end: number };

/** Half-open [start, end); `end` is the index of the `\n`, or the source length. */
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

/** Is `path` the root itself or somewhere inside it? `$.1` must not match `$.10`. */
const within = (path: SexpPath | null, root: SexpPath | null): boolean =>
	path !== null && root !== null && (path === root || path.startsWith(root + '.'));

const depthOfPath = (path: SexpPath): number => path.split('.').length - 1;

const Skyline = ({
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
	/** Skeleton mode promises every leaf an identical mark; class and name are
	 *  both lexeme-level facts, so both are off there. Hatching is not — "no
	 *  bracket was typed for this level" is shape. */
	const lexical = mode !== 'skeleton';

	// `needsSource: true` means the bench never offers this view without a
	// source. Belt and braces anyway: a view must never throw or blank.
	const text = source ?? '';
	const byPath: SpansByPath = spans ?? {};

	/**
	 * `narrowed` draws the focused form's lines; `stray` is a focus on a path
	 * this tree does not contain, which draws everything and says why. The one
	 * thing the contract forbids is ignoring `focus` in silence.
	 */
	const focusSpan = focus === null ? undefined : byPath[focus];
	const narrowed = focus !== null && focusSpan !== undefined;
	const stray = focus !== null && focusSpan === undefined;
	const inFocus = (at: number): boolean =>
		!narrowed || (at >= focusSpan!.start && at < focusSpan!.end);

	const index = useMemo(
		() => indexSource(text, tree as SexpSequence, byPath),
		[text, tree, byPath],
	);

	const lines = useMemo(() => linesOf(text), [text]);

	/** The lines actually drawn. Whole lines — a ribbon cut mid-line would put
	 *  its bars under the wrong characters, which is the one thing this view may
	 *  not do. Never empty: a blank stage fails the wave's hard rule. */
	const shownLines = useMemo(() => {
		if (!narrowed) return lines;
		const kept = lines.filter(
			(line) => line.start < focusSpan!.end && line.end >= focusSpan!.start,
		);
		return kept.length === 0 ? lines : kept;
	}, [lines, narrowed, focusSpan]);

	/** Branch geometry: which characters are real delimiters, what never closes. */
	const { structural, unclosed, peak } = useMemo(() => {
		const delimiters = new Set<number>();
		const openStarts = new Set(
			failures.filter((failure) => failure.cause === 'unclosed-list').map((failure) => failure.span.start),
		);
		const never = new Array<boolean>(text.length).fill(false);

		for (const path of index.paths) {
			const sexp = sexpAt(tree as SexpSequence, path);
			if (sexp === undefined || typeof sexp === 'string') continue;
			const span = byPath[path];
			if (!span) continue;
			// Quote sugar builds a branch with NO brackets (`'x` → ["'", "x"]), so
			// only count a delimiter when one was actually typed.
			if ('([{'.includes(text[span.start] ?? '')) delimiters.add(span.start);
			if (')]}'.includes(text[span.end - 1] ?? '')) delimiters.add(span.end - 1);
			if (openStarts.has(span.start)) {
				for (let at = span.start; at < Math.min(span.end, text.length); at += 1) never[at] = true;
			}
		}

		let highest = 0;
		for (const value of index.depth) if (value > highest) highest = value;
		return { structural: delimiters, unclosed: never, peak: highest };
	}, [index, tree, byPath, text, failures]);

	/**
	 * Which BRANCH set each character's bar height, and whether that branch was
	 * opened by a prefix rather than a bracket.
	 *
	 * `index.paths` is pre-order and `indexSource` fills `depth[]` in exactly the
	 * same order, so repeating the fill here with branch paths reproduces the
	 * innermost-wins result the bars are already drawn from. That is the whole
	 * trick: the hatch and the height are guaranteed to agree because they come
	 * from one traversal order.
	 */
	const { sugarBar, sugarNames, droppedAt } = useMemo(() => {
		const owning = new Array<SexpPath | null>(text.length).fill(null);
		const hatched = new Array<boolean>(text.length).fill(false);
		const names = new Map<string, number>();

		for (const path of index.paths) {
			const sexp = sexpAt(tree as SexpSequence, path);
			if (sexp === undefined || typeof sexp === 'string') continue;
			const span = byPath[path];
			if (!span) continue;
			const bracketed = '([{'.includes(text[span.start] ?? '');
			if (!bracketed) {
				const head = byPath[path + '.0'];
				const lexeme = head ? text.slice(head.start, head.end) : '';
				if (lexeme !== '') names.set(lexeme, (names.get(lexeme) ?? 0) + 1);
			}
			for (let at = span.start; at < Math.min(span.end, text.length); at += 1) {
				owning[at] = path;
				hatched[at] = !bracketed;
			}
		}

		// Text a form covers that no sexp IS — see the docstring's correction.
		const dropped = new Array<boolean>(text.length).fill(false);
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
			dropped[at] = true;
		}

		return { sugarBar: hatched, sugarNames: names, droppedAt: dropped };
	}, [index, tree, byPath, text]);

	const markAt = useMemo(() => {
		const out = new Array<string | undefined>(text.length).fill(undefined);
		// Outermost first, so an inner mark paints over its container's.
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
			// A zero-width failure still deserves one character of ink.
			for (let at = start; at < Math.min(Math.max(end, start + 1), text.length); at += 1) {
				if (out[at] === undefined) out[at] = failure.cause;
			}
		}
		return out;
	}, [failures, text]);

	/**
	 * How tall the ribbon has to be. Only the drawn lines decide it, so narrowing
	 * gives back the vertical space the file's deepest corner was reserving on
	 * every single line — WITHOUT changing one bar's height, because the scale is
	 * untouched. The saving is whitespace, not meaning.
	 */
	const shownPeak = useMemo(() => {
		if (!narrowed) return peak;
		let highest = 0;
		for (const line of shownLines) {
			for (let at = line.start; at < line.end; at += 1) {
				const level = index.depth[at] ?? 0;
				if (level > highest) highest = level;
			}
		}
		return highest;
	}, [narrowed, peak, shownLines, index]);

	/** The focused form's own depth — where its floor line is drawn. */
	const floor = narrowed ? (index.depth[focusSpan!.start] ?? 0) : 0;

	const classOf = (at: number): string => {
		const owner = index.owner[at] ?? null;
		const parts: string[] = [];
		if (!inFocus(at)) parts.push('outside');
		if (within(owner, hovered)) parts.push('hot');
		if (within(owner, selected)) parts.push('sel');
		const mark = markAt[at];
		if (mark) parts.push('mark-' + mark);
		if (failAt[at]) parts.push('bad');
		return parts.join(' ');
	};

	/** Glyph-row only. The bars must stay one uniform material: they measure
	 *  depth, and tinting them by what a leaf happens to be would say nothing. */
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

	/** In skeleton mode everything but whitespace and typed delimiters is blocked out. */
	const isMass = (at: number): boolean => {
		if (mode !== 'skeleton') return false;
		const character = text[at] ?? '';
		if (character === ' ' || character === '\t' || character === '\r') return false;
		return !structural.has(at);
	};

	const renderLine = (line: Line): ReactNode => {
		const glyphs: ReactNode[] = [];
		const bars: ReactNode[] = [];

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
			};

			glyphs.push(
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

			for (let bar = at; bar < run; bar += 1) {
				const level = index.depth[bar] ?? 0;
				const prefixed = sugarBar[bar] === true;
				bars.push(
					<i
						key={bar}
						className={
							(unclosed[bar] ? 'open ' : '') + (prefixed ? 'prefixed ' : '') + classes
						}
						style={{ height: level * UNIT + 1 + 'px' }}
						title={
							'depth ' +
							level +
							(prefixed
								? ' — opened by a prefix, not a bracket' +
									(lexical && expandAbbreviations ? ' (read as quote sugar)' : '')
								: '')
						}
					/>,
				);
			}

			at = run;
		}

		return (
			<div className="line" key={line.no}>
				<span className="no">{line.no}</span>
				<div className="stack">
					<div className="glyphs">{glyphs.length === 0 ? <span className="ch"> </span> : glyphs}</div>
					<div className="ribbon" style={{ height: Math.max(shownPeak, 1) * UNIT + 3 + 'px' }}>
						{/* The floor of the focused form. The scale does NOT move — this
						    line says where the form's own depth sits on it, so depth in
						    the file reads from zero and depth in the form reads from here. */}
						{narrowed && floor > 0 && (
							<i className="floor" style={{ bottom: floor * UNIT + 'px' }} aria-hidden="true" />
						)}
						{bars}
					</div>
				</div>
			</div>
		);
	};

	const caption = (): string => {
		if (text.trim() === '') return 'Nothing typed. An empty source is a sequence of zero forms — a real answer, not a failure.';
		const openCount = failures.filter((failure) => failure.cause === 'unclosed-list').length;
		if (peak === 0) {
			if (tree.length === 0) {
				return 'The ribbon never leaves the ground, because nothing bracketed was built at all — every bar is depth zero.';
			}
			return 'Flat at depth zero the whole way: these are bare atoms side by side, not one form. A sequence of ' + tree.length + ', in fact.';
		}
		if (openCount > 0) {
			return (
				'The profile climbs to ' + peak + ' and never comes back down — ' +
				openCount + ' bracket' + (openCount === 1 ? ' is' : 's are') +
				' still open when the source runs out. Those bars are drawn in the warning colour.'
			);
		}
		return 'Deepest nesting: ' + peak + '. The profile climbs and returns all the way to zero, which is what balance looks like from the side.';
	};

	/** What `focus` did, in one line — honoured or dropped, never silent. */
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
			'Narrowed to ' + focus + '. ' +
			(hidden > 0
				? hidden + ' line' + (hidden === 1 ? '' : 's') + ' the form does not touch ' +
					(hidden === 1 ? 'is' : 'are') + ' not drawn, and text'
				: 'Text') +
			' outside it is faint but still in place. Bar heights did NOT change: they are absolute ' +
			'depth in the file, as always. ' +
			(floor > 0
				? 'The brighter line at depth ' + floor +
					' is this form’s own floor — read upward from it for depth inside the form, ' +
					'and from zero for depth in the file.'
				: 'This form sits at top level, so its floor is the ground line.')
		);
	};

	/**
	 * RULING 1, stated in the ribbon's own words. Suppressed in skeleton mode:
	 * the names ARE lexemes, and skeleton mode may not leak one.
	 */
	const sugarNote = (): string | null => {
		if (!lexical || sugarNames.size === 0) return null;
		const total = [...sugarNames.values()].reduce((sum, count) => sum + count, 0);
		const named = [...sugarNames.entries()]
			.map(([lexeme, count]) =>
				expandAbbreviations
					? lexeme + ' = ' + displayLeaf(lexeme, true) + (count > 1 ? ' ×' + count : '')
					: lexeme + (count > 1 ? ' ×' + count : ''),
			)
			.join(' · ');
		return (
			'Hatched bars: ' + (total === 1 ? 'one level here was' : total + ' levels here were') +
			' opened by a prefix, so you will find no bracket for ' +
			(total === 1 ? 'it' : 'them') +
			' on screen — and the step in the profile is correct, not a glitch. ' +
			named +
			(expandAbbreviations ? '' : ' (turn on “expand sugar” to see what these are read as.)')
		);
	};

	return (
		<div className="view-skyline" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>
			{source === null || spans === null ? (
				<p className="note">
					skyline is drawn on the source text, and this tree has none. (The bench should not
					have offered it — <code>needsSource: true</code>.)
				</p>
			) : (
				<>
					<div className="scroll" onClick={() => onSelect(null)}>
						{shownLines.map(renderLine)}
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
.view-skyline { --bad: #c2560b; --line: #8884; font: 13px/1.5 system-ui, sans-serif; min-width: 0; }
@media (prefers-color-scheme: dark) { .view-skyline { --bad: #f4a261; } }

.view-skyline .scroll { overflow-x: auto; padding: .2rem 0 .4rem; }
.view-skyline .line { display: flex; align-items: stretch; gap: .6rem; width: max-content; min-width: 100%; }
.view-skyline .no {
	font: 10px/1.9 ui-monospace, monospace; opacity: .35; min-width: 2ch; text-align: right;
	position: sticky; left: 0; flex: 0 0 auto; user-select: none;
}
.view-skyline .stack { min-width: 0; }

.view-skyline .glyphs { font: 14px/1.9 ui-monospace, monospace; white-space: pre; }
.view-skyline .ch { border-radius: 3px; }

/* RULING 2 — leaf class from scan, on the glyph row only. Deliberately quiet:
   this view's subject is the profile. */
.view-skyline .k-special-form { font-weight: 700; }
.view-skyline .k-integer, .view-skyline .k-decimal, .view-skyline .k-boolean { opacity: .62; }
.view-skyline .k-string { opacity: .62; background: color-mix(in srgb, currentColor 8%, transparent); border-radius: 2px; }
.view-skyline .k-abbreviation { font-weight: 700; text-decoration: underline dotted; text-underline-offset: 3px; }
.view-skyline .k-dot { font-weight: 700; }

/* Two different kinds of residue, and they are not the same thing. */
.view-skyline .nobodys { opacity: .4; font-style: italic; }
.view-skyline .dropped { text-decoration: line-through; text-decoration-thickness: 1px; opacity: .6; }
.view-skyline .mass, .view-skyline .slot {
	display: inline-block; height: .85em; vertical-align: -.05em; border-radius: 2px;
}
.view-skyline .mass { background: currentColor; opacity: .32; }
.view-skyline .slot { border: 1px dashed currentColor; opacity: .5; }

.view-skyline .ribbon {
	position: relative;
	display: flex; align-items: flex-end; white-space: nowrap;
	background-image: repeating-linear-gradient(to top, #8883 0 1px, transparent 1px ${UNIT}px);
	margin-bottom: .25rem;
}
.view-skyline .ribbon i {
	display: inline-block; width: 1ch; flex: 0 0 1ch; background: currentColor; opacity: .25;
	border-radius: 1px 1px 0 0;
}
.view-skyline .ribbon i.open { background: var(--bad); opacity: .85; }
/* A level with no bracket behind it: same height, different material. */
.view-skyline .ribbon i.prefixed {
	background: repeating-linear-gradient(
		45deg, currentColor 0 1px, transparent 1px 3px
	);
	opacity: .5;
}
.view-skyline .ribbon i.prefixed.open { background: var(--bad); opacity: .85; }

.view-skyline .hot { background: #8883; }
.view-skyline .ribbon i.hot { opacity: .7; }
.view-skyline .sel { outline: 1px solid currentColor; outline-offset: -1px; }
.view-skyline .bad { color: var(--bad); text-decoration: underline dotted var(--bad); }
.view-skyline .ribbon i.bad { background: var(--bad); opacity: .9; text-decoration: none; }
.view-skyline .mark-target { background: color-mix(in srgb, currentColor 14%, transparent); outline: 1px dashed currentColor; }
.view-skyline .mark-right { background: #2a855555; }
.view-skyline .mark-wrong { background: #d5555555; }
.view-skyline .mark-dim { opacity: .3; }
.view-skyline .ribbon i.mark-dim { opacity: .1; }

/* focus — the window narrows, the scale does not. */
.view-skyline .outside { opacity: .3; }
.view-skyline .ribbon i.outside { opacity: .08; }
.view-skyline .ribbon .floor {
	position: absolute; inset-inline: 0; height: 0; width: auto; flex: none;
	border-top: 1px solid currentColor; opacity: .5; background: none; pointer-events: none;
}

.view-skyline .note { margin: .5rem 0 0; max-width: 64ch; opacity: .85; }
.view-skyline .note.dim { opacity: .5; font-size: 11px; }
.view-skyline .note.sugar { font-size: 12px; opacity: .78; }
.view-skyline .note.focus { font-size: 12px; opacity: .78; }
.view-skyline .legend-skyline ul { margin: 0; padding-inline-start: 1.1rem; max-width: 64ch; }
.view-skyline .legend-skyline li { margin: 0 0 .25rem; }
.view-skyline .legend-skyline .sample {
	display: inline-block; width: 10px; height: 10px; vertical-align: -1px;
	background: currentColor; opacity: .25; border-radius: 1px 1px 0 0;
}
.view-skyline .legend-skyline .sample.hatch {
	background: repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 3px);
	opacity: .7;
}
.view-skyline .legend-skyline .sample.open { background: var(--bad); opacity: .85; }
`;

/**
 * HOW TO READ THIS PICTURE.
 *
 * The one mark nobody can guess is the HATCHED bar. A learner counting brackets
 * on screen counts two levels where the ribbon shows three, concludes the
 * picture is broken, and stops trusting it. The hatch is the answer — that level
 * was opened by a prefix and has no bracket to find — but only if someone says
 * so, which is what this is for.
 */
const SkylineLegend = () => (
	<div className="view-skyline legend-skyline">
		<style>{STYLE}</style>
		<ul>
			<li>
				<b>One bar per character</b>, directly under that character, on every line. Bar height is
				<b> absolute nesting depth</b>; the gridlines are the levels, so any two lines are
				comparable by eye.
			</li>
			<li>
				<span className="sample hatch" /> <b>hatched bar</b> — this level was opened by a{' '}
				<em>prefix</em>, not a bracket. <code>{"'x"}</code> really is a form, so the step in the
				profile is correct; you will simply find no bracket for it on screen.
			</li>
			<li>
				<span className="sample open" /> <b>warning-coloured bar</b> — inside a form that was
				opened and never closed.
			</li>
			<li>
				Struck-through text is covered by a form but is <em>not</em> in the tree; faint italic
				text is outside every form. Its bar still stands at the depth it is really at.
			</li>
		</ul>
	</div>
);

const view: View = {
	id: 'skyline',
	label: 'skyline',
	blurb:
		'Nesting depth as a profile under each line of the source — one bar per character, hatched where no bracket was typed.',
	needsSource: true,
	render: Skyline,
	legend: SkylineLegend,
};

export default view;
