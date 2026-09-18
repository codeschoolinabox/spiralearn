/**
 * @file rainbow — the source itself, coloured by nesting depth.
 *
 * The minimal bridge between "this is code" and "this is a shape". Nothing
 * moves, nothing is re-laid-out, no glyph is added or removed: the text is
 * exactly what was typed, and COLOUR carries the whole structure. It is the
 * cheapest view that still teaches, which is the reason to keep it.
 *
 * ## Three channels, three different sources of truth
 *
 * The kill question put to this view was "is it one CSS rule wide?" — depth-hue
 * on a `<pre>` and nothing else, which the learner's editor already does better.
 * The answer is that it now carries THREE independent channels at once, and no
 * editor carries the second or the third:
 *
 * 1. **HUE = nesting depth.** One ramp, `indexSource`'s `depth[]`. An editor's
 *    rainbow-parens plugin colours the BRACKETS by depth; this colours every
 *    CHARACTER by the depth of the form it is inside, which is a different and
 *    stronger claim — you can read the nesting of a line with no brackets on it.
 * 2. **TYPOGRAPHY = lexical class**, from `kinds`, which is `scan`'s own
 *    verdict (RULING 2). Never a regex — the retired proto was killed for
 *    guessing, and the reason stands. Class modulates weight/chroma WITHIN the
 *    depth hue rather than taking a palette of its own, so the two channels
 *    cannot fight: a `define` is a heavier, fuller version of its own depth
 *    colour. And because `'special-form'` is position-sensitive, `(define x 1)`
 *    is marked where `(list define)` is not — an editor's tokenizer marks both.
 * 3. **RESIDUE = what the reader kept.** This is the channel no editor has, and
 *    it is the whole reason the view belongs to `skimming` rather than to a
 *    syntax highlighter. Three states, not two:
 *      - **owned** — some sexp in the tree IS this text;
 *      - **inert** (`owner === null`) — nothing covers it at all: comments
 *        between forms, inter-form whitespace, an unterminated string's body;
 *      - **dropped** — covered by a form's span, but no sexp is this text. The
 *        correction that forced this third state, measured 2026-09-18: a `'`
 *        the reader dropped is NOT unowned when it sits inside a form, because
 *        the enclosing branch's span covers it (`"(a ')"` gives index 3 to
 *        `$.0`). Drawing only `owner === null` as "the reader kept nothing
 *        here" UNDER-REPORTS exactly there. So `dropped` is computed directly:
 *        a character whose innermost owner is a BRANCH, which is not that
 *        branch's own delimiter and not whitespace, is text inside a form that
 *        the tree does not contain.
 *
 * Delimiters are found STRUCTURALLY, not by regex: a character is an opener
 * when its index is its owning branch's `span.start`, a closer when it is
 * `span.end - 1`. An unclosed `(` gets no closer at all, which is visible as
 * the missing partner rather than explained in prose.
 *
 * ## Quote sugar (RULING 1) — annotated, never rewritten
 *
 * This view's premise is that the characters on screen are the characters that
 * were typed. So it does NOT substitute `quote` for `'` in the sheet; that
 * would break the premise for the sake of one word. Instead the `'` keeps its
 * glyph and gains an annotation: a permanent dotted underline (it is an
 * abbreviation leaf — `kinds` says so), a floating gloss naming it when that
 * leaf is hovered or selected, and a footer inventory of every abbreviation in
 * this source with its name. The gloss is absolutely positioned, so nothing in
 * the monospace grid moves. Measured note: the structural `sugar` arm below is
 * nearly always dead, because the `'` is covered by the ABBREVIATION LEAF's own
 * span, so `owner[]` hands back a leaf rather than the branch. `kinds` is what
 * actually finds sugar here; the structural arm survives only as a fallback for
 * a leaf with no span.
 *
 * Depth counts `'x` as a level, and that is CORRECT, not a quirk — `'x` really
 * is the branch `["'", x]`. With ruling 1 live that level has a name, so there
 * is nothing left to apologise for and no apology below.
 *
 * Colour: ONE hue ramp. Depth picks a hue, and lightness/chroma come from
 * custom properties that flip under `prefers-color-scheme`, so both themes are
 * the same ramp seen at two lightnesses rather than two hardcoded palettes.
 *
 * SKELETON MODE turns channels 2 and 3's lexical half OFF: `mode: 'skeleton'`
 * promises every leaf an identical mark, and colouring blocks by lexical class
 * would make them distinguishable again. Shape channels (hue, delimiters,
 * residue) stay, because they are shape.
 *
 * ## `focus` — this view REFUSES to narrow, and the refusal is the point
 *
 * The contract's own words: "a view that cannot draw the focused sexp as its
 * root should draw the whole picture and emphasise the focus rather than
 * silently ignoring it." rainbow is that view, and it is not a limitation — it
 * is the only view in the family whose premise is *nothing is added, removed or
 * re-laid-out; the characters on screen are the characters that were typed*.
 * Crop the sheet to a span and that sentence is false. What is left is a
 * different view: a code snippet with syntax colour, which the learner's editor
 * already does.
 *
 * Three concrete things cropping would break, not one:
 *
 * 1. **The residue channel dies.** `inert` means *nothing in the tree covers
 *    this text*, and the examples are a comment BETWEEN forms and the
 *    whitespace between them — text that by definition lives outside every
 *    form, so a crop to one form's span can never contain it. The channel that
 *    is the whole case for this view existing would read zero on every focus.
 * 2. **Depth hue loses its scale.** Hue is absolute depth from a fixed base, so
 *    a focused form still shows the colour of the level it is really at. Crop
 *    and re-base and the same form is a different colour depending on what you
 *    focused, which makes the ramp in the footer meaningless.
 * 3. **`)))` and `"foo (bar` have nothing to crop TO.** The samples where this
 *    view says the most are the ones whose tree is empty.
 *
 * So `focus` here drives EMPHASIS: every character outside the focused span
 * goes quiet, the focus keeps its full colour, and the footer names the focus
 * and counts it. Nothing moves. A focus on a path this tree does not contain
 * says so and changes nothing else.
 */

import { useMemo } from 'react';
import type { CSSProperties } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { ABBREVIATION_NAMES, chainOf, displayLeaf, indexSource, sexpAt } from '../contract.js';
import type { SexpPath } from '../../contract.js';

// ─── The ramp ─────────────────────────────────────────────────────────────────

/** One ramp, sampled at a fixed rotation per level. 47° keeps neighbouring
 *  depths clearly apart and takes ~7.7 levels to come back around. */
const HUE_BASE = 265;
const HUE_STEP = 47;
const hueOf = (depth: number): number => (HUE_BASE + depth * HUE_STEP) % 360;

// ─── One character's verdict ──────────────────────────────────────────────────

type Cell = {
	readonly char: string;
	readonly owner: SexpPath | null;
	readonly depth: number;
	readonly blank: boolean;
	readonly mark: string | null;
	readonly lit: boolean; // on the hovered path's chain
	readonly picked: boolean; // on the selected path's chain
	readonly delim: 'open' | 'close' | 'sugar' | null;
	readonly orphan: boolean; // an opener that is never closed
	readonly broken: boolean; // inside a failure's span
	/** RULING 2 — `scan`'s verdict for the leaf owning this character. */
	readonly kind: LeafKind | null;
	/** Inside a form, but no sexp is this text. See the docstring's channel 3. */
	readonly dropped: boolean;
	/** RULING 1 — the name this abbreviation expands to, when asked and shown. */
	readonly gloss: string | null;
	/** Outside the focused span. Quietened, never removed — see the header. */
	readonly outside: boolean;
};

const keyOf = (cell: Cell): string =>
	[
		cell.owner ?? '-',
		cell.depth,
		cell.blank ? 'b' : '',
		cell.mark ?? '',
		cell.lit ? 'h' : '',
		cell.picked ? 's' : '',
		cell.delim ?? '',
		cell.orphan ? 'o' : '',
		cell.broken ? 'x' : '',
		cell.outside ? 'f' : '',
	].join('|');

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

const BLOCK = '█'; // skeleton mode: every visible glyph becomes this
const SLOT = '▁'; // a blanked character

const Rainbow = ({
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
	/**
	 * Skeleton mode promises every leaf an identical mark, so the lexical and
	 * expansion channels are off there — a coloured block is not an identical
	 * block, and a gloss reading `quote` is a lexeme.
	 */
	const lexical = mode !== 'skeleton';

	const index = useMemo(
		() => (source === null || spans === null ? null : indexSource(source, tree, spans)),
		[source, spans, tree],
	);

	/**
	 * `focus` as EMPHASIS, never as a crop. `emphasised` means a focus landed;
	 * `stray` means it named a path this tree does not contain. Both are said out
	 * loud in the footer, because ignoring a focus in silence is the one thing
	 * the contract forbids.
	 */
	const focusSpan = focus === null || spans === null ? undefined : spans[focus];
	const emphasised = focus !== null && focusSpan !== undefined;
	const stray = focus !== null && focusSpan === undefined;

	const cells = useMemo((): ReadonlyArray<Cell> => {
		if (source === null || spans === null || index === null) return [];

		const unclosed = new Set(
			failures.filter((f) => f.cause === 'unclosed-list').map((f) => f.span.start),
		);
		const hoveredChain = new Set(hovered === null ? [] : chainOf(hovered));
		const selectedChain = new Set(selected === null ? [] : chainOf(selected));

		// chain lookups are the hot path; one cache keyed by owner path.
		const cache = new Map<SexpPath, { blank: boolean; mark: string | null; branch: boolean }>();
		const verdict = (path: SexpPath) => {
			const hit = cache.get(path);
			if (hit) return hit;
			let blank = false;
			let mark: string | null = null;
			for (const step of chainOf(path)) {
				if (blanks.has(step)) blank = true;
				const found = marked.get(step);
				if (found) mark = found; // innermost mark wins
			}
			const made = { blank, mark, branch: typeof sexpAt(tree, path) !== 'string' };
			cache.set(path, made);
			return made;
		};

		return [...source].map((char, position): Cell => {
			const owner = index.owner[position] ?? null;
			const span = owner === null ? undefined : spans[owner];
			const seen = owner === null ? null : verdict(owner);

			let delim: Cell['delim'] = null;
			let orphan = false;
			if (owner !== null && span && seen?.branch) {
				if (position === span.start) {
					// The 'sugar' arm is a FALLBACK. Measured: the `'` is covered by
					// the abbreviation leaf's own span, so `owner[]` normally hands
					// back that leaf and this branch is never reached. `kinds` below
					// is what actually finds sugar.
					delim = char === '(' || char === '[' ? 'open' : 'sugar';
					orphan = unclosed.has(span.start);
				} else if (position === span.end - 1 && !unclosed.has(span.start)) {
					if (char === ')' || char === ']') delim = 'close';
				}
			}

			/**
			 * CHANNEL 3, the third state. Covered by a form, represented by
			 * nothing: the innermost owner is a BRANCH, the character is neither
			 * that branch's own opener nor its own closer, and it is not
			 * whitespace. `(a ')` lands here at index 3, where `owner === null`
			 * would have said nothing at all.
			 */
			const dropped =
				owner !== null &&
				span !== undefined &&
				seen?.branch === true &&
				char.trim() !== '' &&
				!(position === span.start && '([{'.includes(char)) &&
				!(position === span.end - 1 && ')]}'.includes(char));

			const kind = lexical && owner !== null ? (kinds.get(owner) ?? null) : null;
			// The LEAF's text, not this one character: `,@` is a two-character
			// abbreviation and `,` alone would gloss it as `unquote`.
			const lexeme = kind === 'abbreviation' && span ? source.slice(span.start, span.end) : '';
			const expanded = displayLeaf(lexeme, true);
			const name = lexeme !== '' && expanded !== lexeme ? expanded : undefined;

			const blank = seen?.blank ?? false;
			const mark = seen?.mark ?? null;

			return {
				char,
				owner,
				depth: index.depth[position] ?? 0,
				blank,
				mark,
				lit: owner !== null && hoveredChain.has(owner),
				picked: owner !== null && selectedChain.has(owner),
				delim,
				orphan,
				broken: failures.some(
					(f) => f.span.end > f.span.start && position >= f.span.start && position < f.span.end,
				),
				kind,
				dropped,
				// Shown only on the hovered/selected leaf: three glosses stacked over
				// `` `(a ,b ,@cs) `` would overlap each other into mush.
				gloss:
					expandAbbreviations && !blank && name !== undefined && owner !== null &&
					(hoveredChain.has(owner) || selectedChain.has(owner))
						? name
						: null,
				outside:
					emphasised && (position < focusSpan!.start || position >= focusSpan!.end),
			};
		});
	}, [
		source,
		spans,
		index,
		tree,
		failures,
		blanks,
		marked,
		hovered,
		selected,
		lexical,
		kinds,
		expandAbbreviations,
		emphasised,
		focusSpan,
	]);

	// Runs: consecutive characters agreeing on everything but their glyph.
	const runs = useMemo(() => {
		const out: Array<{ key: string; cell: Cell; text: string }> = [];
		for (const cell of cells) {
			const key = keyOf(cell);
			const last = out[out.length - 1];
			const glyph = cell.blank
				? SLOT
				: mode === 'skeleton' && cell.char.trim() !== ''
					? BLOCK
					: cell.char;
			if (last && last.key === key) last.text += glyph;
			else out.push({ key, cell, text: glyph });
		}
		return out;
	}, [cells, mode]);

	if (source === null || spans === null || index === null) {
		return (
			<div className="view-rainbow">
				<style>{STYLE}</style>
				<p className="aside">
					rainbow is drawn <em>on the text</em>. This tree has no source behind it, so there is
					nothing to colour — pick a view that draws from the tree alone.
				</p>
			</div>
		);
	}

	const counted = new Map<number, number>();
	const seenKinds = new Set<LeafKind>();
	const sugars = new Map<string, number>(); // lexeme → how many times it appears
	let inert = 0;
	let dropped = 0;
	for (const cell of cells) {
		if (cell.owner === null) {
			if (cell.char.trim() !== '') inert += 1;
			continue;
		}
		if (cell.dropped) dropped += 1;
		if (cell.kind !== null) seenKinds.add(cell.kind);
		counted.set(cell.depth, (counted.get(cell.depth) ?? 0) + 1);
	}
	if (lexical && spans !== null) {
		// One entry per abbreviation LEAF, not per character: `,@` is one.
		for (const [path, kind] of kinds) {
			if (kind !== 'abbreviation') continue;
			const span = spans[path];
			if (!span) continue;
			const lexeme = source.slice(span.start, span.end);
			sugars.set(lexeme, (sugars.get(lexeme) ?? 0) + 1);
		}
	}
	const levels = [...counted.keys()].sort((a, b) => a - b);

	return (
		<div className="view-rainbow" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>

			<pre className="sheet">
				{source.length === 0 ? (
					<span className="inert">(empty source)</span>
				) : (
					runs.map((run, position) => (
						<span
							key={position}
							title={
								run.cell.owner === null
									? 'owned by nobody — this text is outside every form, so no sexp covers it'
									: run.cell.dropped
										? `inside ${run.cell.owner}, but no sexp IS this text — the reader kept nothing from it`
										: `${run.cell.owner} · depth ${run.cell.depth}` +
											(run.cell.kind ? ` · ${run.cell.kind}` : '')
							}
							className={[
								run.cell.owner === null ? 'inert' : 'owned',
								run.cell.dropped ? 'dropped' : '',
								run.cell.kind ? `k-${run.cell.kind}` : '',
								run.cell.delim ? `delim delim-${run.cell.delim}` : '',
								run.cell.orphan ? 'orphan' : '',
								run.cell.broken ? 'broken' : '',
								run.cell.blank ? 'blank' : '',
								run.cell.outside ? 'outside' : '',
								run.cell.lit ? 'lit' : '',
								run.cell.picked ? 'picked' : '',
								run.cell.mark ? `mark-${run.cell.mark}` : '',
							]
								.filter(Boolean)
								.join(' ')}
							style={{ '--h': hueOf(run.cell.depth) } as CSSProperties}
							onMouseEnter={() => onHover(run.cell.owner)}
							onClick={(event) => {
								event.stopPropagation();
								onSelect(run.cell.owner);
							}}
						>
							{run.text}
							{run.cell.gloss !== null && <b className="gloss">{run.cell.gloss}</b>}
						</span>
					))
				)}
			</pre>

			<footer>
				<span className="ramp">
					{levels.length === 0 ? (
						<span className="aside">no character here belongs to any form</span>
					) : (
						levels.map((level) => (
							<span
								key={level}
								className="swatch owned"
								style={{ '--h': hueOf(level) } as CSSProperties}
								title={`depth ${level} — ${counted.get(level)} characters`}
							>
								{BLOCK}
								<small>{level}</small>
							</span>
						))
					)}
				</span>
				{inert > 0 && (
					<span className="aside" title="outside every form — comments, inter-form space, an unterminated string">
						<span className="inert">{BLOCK}</span> {inert} outside every form
					</span>
				)}
				{dropped > 0 && (
					<span
						className="aside"
						title="covered by a form's span, but no sexp is this text — a dropped prefix, or a comment inside a form"
					>
						<span className="dropped owned">{BLOCK}</span> {dropped} inside a form the tree does
						not contain
					</span>
				)}
				{lexical && seenKinds.size > 0 && (
					<span className="aside legend">
						{[...seenKinds]
							.filter((kind) => kind !== 'unknown')
							.sort()
							.map((kind) => (
								<em key={kind} className={`owned k-${kind}`} style={{ '--h': hueOf(1) } as CSSProperties}>
									{kind}
								</em>
							))}
					</span>
				)}
				{lexical && expandAbbreviations && sugars.size > 0 && (
					<span className="aside sugars" title="RULING 1 — the sheet keeps the characters that were typed; the name is an annotation, not a substitution">
						{[...sugars].map(([lexeme, count]) => (
							<em key={lexeme}>
								<code>{lexeme}</code> = {ABBREVIATION_NAMES[lexeme] ?? lexeme}
								{count > 1 ? ` ×${count}` : ''}
							</em>
						))}
					</span>
				)}
				{emphasised && (
					<span
						className="aside focus"
						title="rainbow does not crop: the whole text stays, and the focus is what stays bright"
					>
						focus <code>{focus}</code> — {focusSpan!.end - focusSpan!.start} characters lit, the
						rest kept and dimmed
					</span>
				)}
				{stray && (
					<span className="aside focus" title="a focus this tree does not contain">
						focus <code>{focus}</code> is not a path in this tree — nothing emphasised
					</span>
				)}
				{failures.length > 0 && (
					<span className="aside bad">
						{[...new Set(failures.map((f) => f.cause))].join(' · ')}
					</span>
				)}
			</footer>
		</div>
	);
};

const STYLE = `
.view-rainbow {
	--ink-l: 42%;
	--ink-c: .14;
	--delim-l: 34%;
	/* the lexical channel: a MUTED and a FULL version of the same depth hue, so
	   class never introduces a colour that depth did not already choose. */
	--mute-l: 52%;
	--mute-c: .04;
	--full-c: .19;
	font: 13px/1.65 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
	.view-rainbow {
		--ink-l: 82%; --ink-c: .13; --delim-l: 90%;
		--mute-l: 70%; --mute-c: .035; --full-c: .17;
	}
}
.view-rainbow .sheet {
	font: 14px/1.7 ui-monospace, monospace;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	margin: 0 0 12px;
	padding: 12px 14px;
	border: 1px solid #8884;
	border-radius: 8px;
	tab-size: 2;
}
.view-rainbow .owned { color: oklch(var(--ink-l) var(--ink-c) var(--h)); }
.view-rainbow .inert { color: currentColor; opacity: .34; }

/* CHANNEL 2 — lexical class, always inside the depth hue (var(--h)). */
.view-rainbow .k-special-form { font-weight: 700; color: oklch(var(--ink-l) var(--full-c) var(--h)); }
.view-rainbow .k-integer,
.view-rainbow .k-decimal { color: oklch(var(--mute-l) var(--mute-c) var(--h)); }
.view-rainbow .k-boolean { color: oklch(var(--mute-l) var(--mute-c) var(--h)); font-weight: 600; }
.view-rainbow .k-string {
	color: oklch(var(--mute-l) var(--mute-c) var(--h));
	background: color-mix(in srgb, currentColor 9%, transparent);
	border-radius: 2px;
}
.view-rainbow .k-dot { font-weight: 700; }
.view-rainbow .k-abbreviation,
.view-rainbow .delim-sugar {
	font-weight: 700;
	text-decoration: underline dotted;
	text-underline-offset: 3px;
}

/* CHANNEL 3 — dropped: covered by a form, contained in no sexp. */
.view-rainbow .dropped {
	text-decoration: line-through;
	text-decoration-thickness: 1px;
	opacity: .6;
}

.view-rainbow .delim { font-weight: 700; color: oklch(var(--delim-l) var(--ink-c) var(--h)); }
.view-rainbow .orphan {
	text-decoration: underline wavy;
	text-underline-offset: 4px;
	background: color-mix(in srgb, currentColor 10%, transparent);
	border-radius: 2px;
}
.view-rainbow .broken { background: #d5553a; background: color-mix(in srgb, #d55 26%, transparent); }
.view-rainbow .blank { opacity: .55; }
/* focus — EMPHASIS, not a crop. Nothing is removed and nothing moves. */
.view-rainbow .outside { opacity: .3; }
.view-rainbow .outside.lit, .view-rainbow .outside.picked { opacity: .65; }
.view-rainbow .owned:hover { background: #8882; }
.view-rainbow .lit { background: #8883; }
.view-rainbow .picked { box-shadow: inset 0 -2px 0 currentColor; }
.view-rainbow .mark-target { outline: 1px dashed currentColor; outline-offset: 1px; }
.view-rainbow .mark-right { background: #2a85; }
.view-rainbow .mark-wrong { background: #d555; }
.view-rainbow .mark-dim { opacity: .3; }
.view-rainbow footer { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.view-rainbow .ramp { display: inline-flex; gap: 2px; align-items: flex-end; }
.view-rainbow .swatch { font: 15px/1 ui-monospace, monospace; display: inline-flex; flex-direction: column; align-items: center; gap: 2px; }
.view-rainbow .swatch small { font: 10px/1 system-ui, sans-serif; opacity: .6; color: currentColor; }
/* RULING 1 — absolutely positioned, so the monospace grid never moves. */
.view-rainbow .sheet span { position: relative; }
.view-rainbow .gloss {
	position: absolute;
	inset-inline-start: 0;
	top: -.95em;
	font: 600 9px/1 system-ui, sans-serif;
	letter-spacing: .02em;
	white-space: nowrap;
	pointer-events: none;
	padding: 0 2px;
	border-radius: 2px;
	background: color-mix(in srgb, currentColor 12%, transparent);
	text-decoration: none;
}
.view-rainbow .aside { opacity: .72; }
.view-rainbow .legend, .view-rainbow .sugars { display: inline-flex; gap: 8px; flex-wrap: wrap; }
.view-rainbow .legend em, .view-rainbow .sugars em { font-style: normal; font-size: 11px; }
.view-rainbow .sugars code { font: 12px/1 ui-monospace, monospace; }
.view-rainbow .aside.bad { color: #d55; opacity: .9; }
.view-rainbow .aside.focus code { font: 12px/1 ui-monospace, monospace; }
.view-rainbow p.aside { margin: 0; max-width: 46ch; }
.view-rainbow .legend-rainbow ul { margin: 0; padding-inline-start: 1.1rem; max-width: 60ch; }
.view-rainbow .legend-rainbow li { margin: 0 0 .3rem; }
.view-rainbow .legend-rainbow code { font: 12px/1 ui-monospace, monospace; }
`;

/**
 * HOW TO READ THIS PICTURE.
 *
 * The three-state residue is the reason this view exists rather than being one
 * CSS rule an editor already ships — and until now NOTHING ON SCREEN EXPLAINED
 * IT. The footer counted "N outside every form" and "N inside a form the tree
 * does not contain" with no way for a reader to know those are two different
 * facts, let alone which one a struck-through `'` is. Three states, named:
 *
 *   owned    some sexp in the tree IS this text
 *   inert    nothing in the tree covers it — a comment between forms
 *   dropped  a form covers it, but no sexp is it — the reader kept nothing
 *
 * `dropped` is the one that has to be said, because it is invisible reasoning:
 * in `(a ')` the `'` is INSIDE `$.0`'s span, so it is not "unowned" and a reader
 * looking only for unowned text would never find it.
 */
const RainbowLegend = () => (
	<div className="view-rainbow legend-rainbow">
		<style>{STYLE}</style>
		<ul>
			<li>
				<b>Hue is nesting depth</b> — every character, not just the brackets, so you can read the
				nesting of a line that has no bracket on it. The footer swatches are the levels present.
			</li>
			<li>
				<b>Weight and chroma are lexical class</b>, inside the depth hue: a special form is a
				heavier version of its own depth colour, never a colour of its own.
			</li>
			<li>
				<b>Three kinds of text, and the difference is the point:</b>
				<ul>
					<li>
						<span className="owned" style={{ '--h': hueOf(1) } as CSSProperties}>coloured</span> —{' '}
						<b>owned</b>: a sexp in the tree <em>is</em> this text.
					</li>
					<li>
						<span className="inert">faint</span> — <b>inert</b>: nothing in the tree covers it at
						all. A comment between forms, the space between them.
					</li>
					<li>
						<span className="dropped owned" style={{ '--h': hueOf(1) } as CSSProperties}>
							struck through
						</span>{' '}
						— <b>dropped</b>: a form <em>does</em> cover it, but no sexp is it. The reader kept
						nothing from those characters. In <code>{"(a ')"}</code> the <code>{"'"}</code> is
						here, not inert — it sits inside the form.
					</li>
				</ul>
			</li>
			<li>
				A wavy underline is an opener that never got a partner. Nothing here is ever re-laid-out:
				the characters are the characters that were typed, including <code>{"'"}</code>, which is
				named on hover rather than rewritten.
			</li>
		</ul>
	</div>
);

const view: View = {
	id: 'rainbow',
	label: 'rainbow',
	blurb:
		'The source exactly as typed: hue is nesting depth, weight is lexical class, and text the tree does not contain is struck through.',
	needsSource: true,
	render: Rainbow,
	legend: RainbowLegend,
};

export default view;
