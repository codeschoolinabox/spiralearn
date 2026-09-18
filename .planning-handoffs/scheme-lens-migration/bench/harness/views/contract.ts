/**
 * @file THE VIEW CONTRACT — the second axis of the family.
 *
 * The eyeball session's finding: **the picture is not the exercise.** Tree,
 * skyline and dots-in-boxes are not three prototypes, they are one dimension;
 * every exercise is the other. So a view is its own pluggable thing, and a
 * learner toggles between them inside any exercise.
 *
 * A view draws A TREE, not a skim. It takes `tree` and `spans` separately
 * because some callers have no source at all — `match the shape` renders
 * generated distractor skeletons that were never typed by anyone. A view that
 * reads `skim.tree` directly cannot serve that caller, so none of them may.
 */

import type { ComponentType } from 'react';

import type {
	Sexp,
	SexpPath,
	SexpSequence,
	SpansByPath,
} from '/skimming/types.js';
import type { SourceFailure } from '/lib/lexing/types.js';

/**
 * `full` draws the lexemes. `skeleton` draws shape alone — every leaf an
 * identical mark — which is what makes one view serve both `see the tree` and
 * `match the shape` instead of needing two.
 */
export type ViewMode = 'full' | 'skeleton';

/**
 * OBLIGATION OF `'skeleton'`, discovered three times in one day and stated here
 * once: a skeleton must be derivable from the TREE ALONE. A view in skeleton
 * mode may not read `spans` or `source` — not for text, and not for geometry or
 * weight either.
 *
 * The reason is not tidiness. `match the shape` draws one real tree among
 * generated distractors that nobody typed; anything a view derives from the
 * real source is a tell that no distractor can have. Measured on `icicle`
 * before this rule was enforced: the same shape drawn from real spans gave
 * 22.22/37.04/22.22/3.70 where the synthetic one gave 16.67/33.33/16.67/16.67 —
 * the answer, readable off the gutters without looking at the shape.
 *
 * `treemap` and `radial` hit it as weight (a long name made a fat box);
 * `icicle` as geometry; every view hits it as text. One rule covers all three.
 */

export type ViewProperties = {
	/** What to draw. NOT necessarily `skim.tree` — may be a generated skeleton. */
	readonly tree: SexpSequence;
	/** Where each sexp's text is, or `null` when this tree has no source. */
	readonly spans: SpansByPath | null;
	/** The text `tree` came from, or `null` for a synthetic tree. */
	readonly source: string | null;
	readonly failures: readonly SourceFailure[];
	readonly mode: ViewMode;
	/**
	 * Paths to draw as an empty slot rather than their content.
	 *
	 * **OBLIGATION: A BLANK MUST NOT LEAK ITS LEXEME'S LENGTH.** Width is an
	 * answer. `slot-fill`'s retired pretty-printer fixed every blank at 5 columns
	 * for exactly this reason, and nothing carried that forward when the drawing
	 * moved into views — so a view free to size a slot from `spans[path]` prints
	 * how long the hidden word is.
	 *
	 * Measured with real spans, `(define x 1)` against
	 * `(define aVeryLongIdentifierName 1)`: **3 of 8 views draw a different slot**
	 * (`icicle` sizes the slab from the span; `rainbow` and `stack-scrub` emit one
	 * glyph per hidden character). The gate reports this as
	 * `blank width neutrality`; it is a note rather than a failure only because
	 * the views have not been fixed yet, not because it is acceptable.
	 *
	 * A blanked BRANCH must also stop drawing its children — its content is its
	 * children, and a slot must not advertise how many things fill it.
	 */
	readonly blanks: ReadonlySet<SexpPath>;
	/** Arbitrary emphasis the exercise owns — a target, a correct pick, a wrong one. */
	readonly marked: ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>;
	readonly hovered: SexpPath | null;
	readonly selected: SexpPath | null;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;

	// ─── The three rulings, 2026-09-18 ──────────────────────────────────────
	/**
	 * RULING 1. When true, render sugar heads by name — `'` as `quote`. Pass
	 * every leaf through {@link displayLeaf}; never substitute ad hoc.
	 */
	readonly expandAbbreviations: boolean;
	/**
	 * RULING 2. Leaf kinds from the real lexer, by path — {@link classifyLeaves}.
	 * EMPTY for a synthetic tree (nothing to lex), so a view must degrade to
	 * structure-only colouring rather than guessing from leaf text. Guessing is
	 * the regex the retired proto was killed for.
	 */
	readonly kinds: ReadonlyMap<SexpPath, LeafKind>;
	/** RULING 3. How a weight-bearing view sizes things. Default `'sexps'`. */
	readonly weightMetric: WeightMetric;

	/**
	 * WHICH PROJECTION `tree` and `spans` are in. A view that declares only one
	 * may ignore it; a view that declares both should say which is on screen,
	 * because the same source draws two different pictures and a learner who
	 * cannot tell which they are looking at learns nothing from the difference.
	 */
	readonly projection: Projection;

	/**
	 * DRAW ONLY THIS SUBTREE, or the whole thing when `null`.
	 *
	 * One mechanism, four problems. It is the information-hiding channel the
	 * family had none of; it is the fix for a drawing that does not fit
	 * (`pairs` measured 994px on `(define (fact n) …)`, and a real program runs
	 * off screen fast); it is contract gap #2, the "reveal this path" channel
	 * `tree-render` lost when its drawing moved into a view; and it is what
	 * makes a breadcrumb load-bearing instead of decorative — the trail is how
	 * a learner gets back out.
	 *
	 * A view that honours it draws the focused sexp as its root. A view that
	 * cannot should draw the whole picture and emphasise the focus rather than
	 * silently ignoring it.
	 */
	readonly focus: SexpPath | null;

	/**
	 * The same source as cons cells, or `null` when this tree has no source.
	 * Only box-and-pointer reads it; every other view draws `tree`.
	 * See {@link ConsProjection} for why it is a second shape and not a
	 * transform, and for the two hazards.
	 */
	readonly cons: ConsProjection | null;
};

export type View = {
	/** Matches its directory name under `harness/views/`. */
	readonly id: string;
	readonly label: string;
	readonly blurb: string;
	/**
	 * TRUE for views drawn ON the source text (skyline, arcs, rainbow parens):
	 * they are unavailable when `source` is `null`, and an exercise that hides
	 * the source must not offer them. FALSE for views drawn from the tree alone
	 * (tree, boxes, icicle, pairs), which work either way.
	 */
	readonly needsSource: boolean;
	/**
	 * WHICH PROJECTIONS this view can draw. Default: `['elements']` only.
	 *
	 * The generic tree renderers (`tree`, `icicle`, `boxes`) should declare
	 * BOTH — a cons tree is a tree, every pair a two-child node — and that is
	 * what makes the projection toggle worth having: the same drawing style
	 * either side of it, so the difference on screen is the data and nothing
	 * else. `pairs` is `['cons']` alone: box-and-pointer IS the cons projection
	 * drawn, and there is no element-array reading of it.
	 */
	readonly projections?: ReadonlyArray<Projection>;
	readonly render: ComponentType<ViewProperties>;
	/**
	 * HOW TO READ THIS PICTURE — shown in the exercise shell's help disclosure.
	 *
	 * It belongs to the view, not to the eleven exercises. Switch the view and
	 * the legend switches with it; add a view and every exercise explains it for
	 * free. Before this, a legend was whatever each proto happened to write, and
	 * most wrote none — so `pairs` and `icicle` arrived with no way in.
	 *
	 * Keep it to a few lines. It is a legend, not documentation.
	 */
	readonly legend?: ComponentType<Record<string, never>>;
};

// ─── The shared source index ──────────────────────────────────────────────────

export type SourceIndex = {
	/** Innermost sexp owning each source character; `null` where nothing does. */
	readonly owner: ReadonlyArray<SexpPath | null>;
	/** Nesting depth at each source character — the skyline, as a number per char. */
	readonly depth: ReadonlyArray<number>;
	/** Every path in the tree, in pre-order. */
	readonly paths: ReadonlyArray<SexpPath>;
	readonly deepest: number;
};

/**
 * Build the source↔tree index every view and exercise needs.
 *
 * Salvaged from `tree-render--proto-2` before it was retired: fill a
 * per-character array in PRE-ORDER, so a child overwrites its parent and each
 * slot ends up holding the INNERMOST owner. Characters owned by nobody stay
 * `null` and must render inert rather than being attributed to a neighbour.
 *
 * WHAT IS ACTUALLY UNOWNED, measured 2026-09-18 — narrower than first written
 * here, and the correction matters to every on-the-source view:
 *
 * - comments and the whitespace between top-level forms ARE `null`
 *   (`'(a b) ; note'` → indices 5..11 unowned)
 * - a dropped `'` prefix is NOT `null` when it sits inside a form, because the
 *   enclosing branch's span covers it: `"(a ')"` gives index 3 to `$.0`.
 *   Only a TOP-LEVEL dropped prefix is inert. A view that draws unowned text
 *   as "the reader kept nothing here" will under-report inside a form.
 *
 * `depth` COUNTS ABBREVIATION FORMS, which have no delimiters of their own.
 * In `"(display '(1 2 (3 4)))"` the `(` after the quote is depth 3, not 2 —
 * `'x` is the two-element branch `["'", x]` and a real level of the tree.
 * Honest to `skimming`, and visibly odd on screen. It hits every depth-driven
 * view identically (rainbow, skyline, icicle), so if it is to be smoothed it
 * wants ONE human ruling here, not a fudge per view. Unresolved on purpose.
 */
export const indexSource = (
	source: string,
	tree: SexpSequence,
	spans: SpansByPath,
): SourceIndex => {
	const owner: Array<SexpPath | null> = new Array(source.length).fill(null);
	const depth: Array<number> = new Array(source.length).fill(0);
	const paths: Array<SexpPath> = [];
	let deepest = 0;

	const step = (sexp: Sexp, path: SexpPath, level: number): void => {
		paths.push(path);
		if (level > deepest) deepest = level;

		const span = spans[path];
		if (span) {
			for (let index = span.start; index < span.end; index += 1) {
				owner[index] = path;
				if (typeof sexp !== 'string') depth[index] = level + 1;
			}
		}

		if (typeof sexp === 'string') return;
		sexp.forEach((child, position) => step(child, path + '.' + position, level + 1));
	};

	tree.forEach((sexp, position) => step(sexp, '$.' + position, 0));

	return { owner, depth, paths, deepest };
};

/** One run of source text with a single innermost owner and a single verdict. */
export type SourceSegment = {
	readonly start: number;
	readonly end: number;
	readonly text: string;
	/** The innermost sexp covering this run, or `null` when nobody owns it. */
	readonly path: SexpPath | null;
	/** Covered by a `SourceFailure` span. */
	readonly broken: boolean;
};

/**
 * Cut the source into the fewest runs a DOM can render.
 *
 * Moved here out of `tree-render--proto-1`, which needed it for its source pane
 * and is not the only thing that will: every `needsSource: true` view (skyline,
 * arcs, rainbow parens) and every exercise that shows the text needs the same
 * span → DOM mapping, and three hand-rolled copies would disagree.
 *
 * The proto cut at every span boundary and then searched the whole span list
 * for each run's innermost owner — correct, but O(runs × sexps). `indexSource`
 * has already decided the innermost owner of every character, so this is just a
 * run-length encoding of `owner[]` (plus a per-character `broken` flag, which
 * adds its own cuts). Linear, and it emits FEWER segments, because two adjacent
 * runs with the same owner merge instead of being split by a boundary that
 * changed nothing.
 */
export const segmentSource = (
	source: string,
	index: SourceIndex,
	failures: readonly SourceFailure[],
): ReadonlyArray<SourceSegment> => {
	if (source.length === 0) return [];

	const broken: boolean[] = new Array(source.length).fill(false);
	for (const failure of failures) {
		const start = Math.max(0, Math.min(source.length, failure.span.start));
		const end = Math.max(start, Math.min(source.length, failure.span.end));
		for (let position = start; position < end; position += 1) broken[position] = true;
	}

	const segments: SourceSegment[] = [];
	let start = 0;
	for (let position = 1; position <= source.length; position += 1) {
		const boundary =
			position === source.length ||
			index.owner[position] !== index.owner[start] ||
			broken[position] !== broken[start];
		if (!boundary) continue;
		segments.push({
			start,
			end: position,
			text: source.slice(start, position),
			path: index.owner[start] ?? null,
			broken: broken[start] === true,
		});
		start = position;
	}
	return segments;
};

/** The ancestor chain of a path, outermost first, including the path itself. */
export const chainOf = (
	path: SexpPath | null | undefined,
): ReadonlyArray<SexpPath> => {
	if (path == null) return [];
	const steps = path.split('.');
	return steps.slice(1).map((_, index) => steps.slice(0, index + 2).join('.'));
};

/** Read a sexp out of a tree by its path, or `undefined` if the path misses. */
export const sexpAt = (tree: SexpSequence, path: SexpPath): Sexp | undefined => {
	const steps = path.split('.').slice(1).map(Number);
	let current: Sexp | undefined = tree[steps[0]!];
	for (const step of steps.slice(1)) {
		if (current === undefined || typeof current === 'string') return undefined;
		current = current[step];
	}
	return current;
};

// ─── Human rulings, 2026-09-18 ────────────────────────────────────────────────
//
// Three decisions the eyeball session made, implemented ONCE here so all eleven
// views agree rather than each inventing its own answer.

import scan from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/lib/lexing/scan.js';

/**
 * RULING 1 — a view MAY expand quote sugar.
 *
 * `skim` keeps the abbreviation as typed: `'()` is `["'", []]`. Measured, that
 * is already the SAME SHAPE as `(quote ())` → `["quote", []]` — a two-element
 * branch either way. So expanding is a one-lexeme substitution on the head, not
 * a structural invention, and the human ruled it allowed.
 *
 * Corollary worth keeping: because `'x` really is a branch, `depth` counting it
 * as a level is CORRECT, not a quirk. Once a view prints `quote`, the depth it
 * shows stops looking odd.
 */
export const ABBREVIATION_NAMES: Readonly<Record<string, string>> = Object.freeze({
	"'": 'quote',
	'`': 'quasiquote',
	',': 'unquote',
	',@': 'unquote-splicing',
});

/** Substitute a leaf for display. Identity for everything that is not sugar. */
export const displayLeaf = (leaf: string, expand: boolean): string =>
	expand ? (ABBREVIATION_NAMES[leaf] ?? leaf) : leaf;

/**
 * RULING 2 — leaf colouring is wanted, and it comes from `scan`, never a regex.
 *
 * The retired proto was killed for classifying leaves with a hand-rolled regex.
 * The ruling's REASON stands — do not invent a classification — but the lexer
 * already publishes one, authoritatively, for the same characters. So we ask it.
 * Three channels, three different sources of truth, kept apart on purpose:
 *
 *   'lexical'      → `scan`'s own `TokenKind`. Authoritative; cannot drift.
 *   'special-form' → the list below. NOT lexical — `scan` calls `define` a
 *                    plain symbol, because whether a symbol is a keyword is a
 *                    question about a dialect, not about characters. This list
 *                    is a stated editorial judgement, which is why it is here,
 *                    named, and not hidden inside a view.
 *   depth shading  → `indexSource`'s `depth`. Structural, free, already exact.
 */
export type LeafKind =
	| 'symbol'
	| 'special-form'
	| 'integer'
	| 'decimal'
	| 'string'
	| 'boolean'
	| 'abbreviation'
	| 'dot'
	| 'unknown';

/**
 * Symbols drawn as special forms. SICP's core plus the obvious neighbours.
 * An editorial list, deliberately short, deliberately visible.
 */
export const SPECIAL_FORMS: ReadonlySet<string> = new Set([
	'define', 'lambda', 'let', 'let*', 'letrec', 'if', 'cond', 'case', 'else',
	'and', 'or', 'not', 'begin', 'set!', 'quote', 'quasiquote', 'unquote',
	'unquote-splicing', 'delay', 'cons-stream', 'define-syntax', 'named-lambda',
	'do', 'when', 'unless',
]);

/**
 * Classify every LEAF in the tree by asking the real lexer.
 *
 * Maps each token's span back to the leaf path that owns it. A leaf in HEAD
 * position (index 0 of its branch) whose text is in {@link SPECIAL_FORMS} is
 * reported as `'special-form'` rather than `'symbol'` — position matters, so
 * `(define x 1)` marks `define` and `(list define)` does not.
 *
 * Returns an empty map when there is no source (a synthetic tree cannot be
 * lexed, and guessing from the leaf text would be the retired regex again).
 */
export const classifyLeaves = (
	source: string | null,
	tree: SexpSequence,
	spans: SpansByPath | null,
): ReadonlyMap<SexpPath, LeafKind> => {
	const kinds = new Map<SexpPath, LeafKind>();
	if (source === null || spans === null) return kinds;

	const byStart = new Map<number, string>();
	for (const token of scan(source).tokens) byStart.set(token.span.start, token.kind);

	const step = (sexp: Sexp, path: SexpPath, isHead: boolean): void => {
		if (typeof sexp === 'string') {
			const span = spans[path];
			const lexical = span ? byStart.get(span.start) : undefined;
			kinds.set(
				path,
				isHead && SPECIAL_FORMS.has(sexp)
					? 'special-form'
					: ((lexical as LeafKind) ?? 'unknown'),
			);
			return;
		}
		sexp.forEach((child, index) => step(child, path + '.' + index, index === 0));
	};

	tree.forEach((sexp, index) => step(sexp, '$.' + index, false));
	return kinds;
};

/**
 * RULING 3 — treemap weight must not be identifier length.
 *
 * Weighting by span length means `sum-of-squares` dominates its siblings because
 * the NAME is long, not because the subtree is big — the picture measures how
 * much you typed. `'sexps'` counts nodes instead, so renaming a variable cannot
 * change the drawing.
 *
 * THE TEST, for any weight-bearing view: rename a variable and look. If the
 * picture changes, the metric is measuring typing.
 *
 * `'chars'` stays available because "how much source lives in this form" is a
 * legitimate question — just not the default one.
 */
export type WeightMetric = 'sexps' | 'leaves' | 'chars';

export const weighSexp = (
	sexp: Sexp,
	path: SexpPath,
	spans: SpansByPath | null,
	metric: WeightMetric,
): number => {
	if (metric === 'chars' && spans) {
		const span = spans[path];
		if (span) return Math.max(1, span.end - span.start);
	}
	if (typeof sexp === 'string') return 1;
	if (metric === 'leaves') {
		let total = 0;
		sexp.forEach((child, index) => {
			total += weighSexp(child, path + '.' + index, spans, 'leaves');
		});
		return Math.max(1, total);
	}
	let total = 1;
	sexp.forEach((child, index) => {
		total += weighSexp(child, path + '.' + index, spans, 'sexps');
	});
	return total;
};

/**
 * Shorten a long lexeme for a small box, initials-style: `sum-of-squares` →
 * `s-o-s`. Display only — it must never feed a weight, or the metric becomes
 * "how short is your abbreviation".
 */
export const abbreviateLeaf = (leaf: string, maxLength: number): string => {
	if (leaf.length <= maxLength) return leaf;
	const parts = leaf.split(/[-_>/]/).filter(Boolean);
	if (parts.length > 1) {
		const initials = parts.map((part) => part[0]).join('-');
		if (initials.length <= maxLength) return initials;
	}
	return leaf.slice(0, Math.max(1, maxLength - 1)) + '…';
};

// ─── The cons projection ──────────────────────────────────────────────────────

import type {
	ConsSexp,
	ConsSequence,
	ConsPath,
	ConsSpansByPath,
} from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/types.js';

export type { ConsSexp, ConsSequence, ConsPath, ConsSpansByPath };

/**
 * The same source as CONS CELLS, for box-and-pointer — SICP's own diagram.
 *
 * A second shape, not a replacement: `tree` stays the element array every other
 * view draws. `skimCons` is a separate entry point beside `skim`, folding the
 * same tokens a second time, so this is one more answer to the source rather
 * than a transform of another view's answer.
 *
 * WHY IT IS WORTH A SECOND PROJECTION — the dotted tail, measured:
 *   (1 2 3)    → ["1",["2",["3",null]]]   proper; the last cdr is null
 *   (1 2 . 3)  → ["1",["2","3"]]          IMPROPER; the last cdr is an atom
 * In `tree` the second is `['1','2','.','3']` — the `.` is an ordinary leaf and
 * the structure is a convention, not a shape. Only here is it a shape.
 *
 * TWO HAZARDS, both real:
 *  1. `ConsPath` steps by CONS SLOT (0 = car, 1 = cdr); `SexpPath` steps by
 *     element index. Same syntax, different meaning — but `ConsPath` is BRANDED,
 *     so the compiler refuses the mix-up that `skimming/types.ts` warns neither
 *     path can detect at runtime. Never cast between them.
 *  2. Hover and selection are keyed on `SexpPath`. A cons-drawing view cannot
 *     share the family's highlight channel without a translation, and there
 *     isn't one — a pair has no element index. It links through SPANS instead:
 *     two nodes correspond when their spans do.
 */
export type ConsProjection = {
	readonly tree: ConsSequence;
	readonly spans: ConsSpansByPath;
	readonly ok: boolean;
};

/**
 * Derive cons cells from an element array, for a tree that has no source.
 *
 * A synthetic tree — a generated distractor, a learner's half-built
 * construction — was never typed, so `skimCons` has nothing to fold. Every such
 * tree is a PROPER list by construction (an element array cannot express a
 * dotted tail), so the right-nested derivation is exact for them.
 *
 * It is also what `mode: 'skeleton'` must use even when a source exists: a
 * skeleton derived from the real cons projection would carry spans the
 * distractors cannot have. See {@link ViewMode}.
 */
export const consFromTree = (tree: SexpSequence): ConsSequence => {
	const cell = (sexp: Sexp): ConsSexp => {
		if (typeof sexp === 'string') return sexp;
		let tail: ConsSexp = null;
		for (let index = sexp.length - 1; index >= 0; index -= 1) {
			tail = [cell(sexp[index]!), tail] as ConsSexp;
		}
		return tail;
	};
	return tree.map(cell);
};

/** True for a pair — the only `ConsSexp` with structure. Narrows. */
export const isConsPair = (
	sexp: ConsSexp,
): sexp is readonly [ConsSexp, ConsSexp] => Array.isArray(sexp);

// ─── Projections ──────────────────────────────────────────────────────────────

/**
 * WHICH ANSWER about the source a view is drawing.
 *
 * This is the axis above views, and getting it wrong cost a wave: `pairs` was
 * shipped as one view among twelve, when cons is not a way of DRAWING — it is a
 * different answer to the same text. `skim` and `skimCons` fold the same tokens
 * into two shapes, and every generic tree renderer can draw either.
 *
 * What that buys, and it is the point: `(1 2 3)` as a flat three-child node
 * beside the same source as a right-leaning chain of pairs, IN THE SAME DRAWING
 * STYLE. That comparison is the substance of SICP chapter 2 and no single view
 * can show it.
 */
export type Projection = 'elements' | 'cons';

/**
 * A cons tree in the shape every generic view already draws.
 *
 * A pair becomes the two-element branch `[car, cdr]`, so element-index paths
 * over the result ARE cons paths — step 0 is the car, step 1 the cdr. The empty
 * list becomes the leaf `'()'`, because a view needs something to draw and
 * `null` is not a `Sexp`.
 *
 * THE BRAND IS NOT BEING DEFEATED HERE. `ConsPath`'s brand exists to stop the
 * two path languages being MIXED. Everything in one render — tree, spans,
 * hovered, marked, blanks — is in one projection's terms, chosen together. It is
 * crossing them that is forbidden, not choosing one.
 */
export const consAsSexp = (cons: ConsSequence): SexpSequence => {
	const shape = (sexp: ConsSexp): Sexp => {
		if (sexp === null) return '()';
		if (typeof sexp === 'string') return sexp;
		return [shape(sexp[0]), shape(sexp[1])];
	};
	return cons.map(shape);
};

/** The cons projection's spans, re-keyed as ordinary paths over {@link consAsSexp}. */
export const consSpansAsSpans = (spans: ConsSpansByPath): SpansByPath =>
	Object.fromEntries(Object.entries(spans)) as SpansByPath;

/**
 * Translate a path from one projection to the other, or `null` when it has no
 * counterpart. **Honest by construction: it never guesses.**
 *
 * Matching is by SPAN plus KIND agreement, the rule `pairs` arrived at and
 * measured. Kind is load-bearing rather than decorative: in `'x` the cons pair
 * and the element leaf both span `[1,2)`, and without the kind test a mark would
 * silently land on the wrong node.
 *
 * MEASURED COVERAGE (23 sources): elements→cons **94.3%**, cons→elements
 * **65.4%**. Neither number is a defect to fix.
 *  - The 5.7% is the `.` leaf alone: the cons surface consumes the dot as
 *    syntax and gives it no node.
 *  - The 34.6% is structural pairs: `(1 2 3)`'s cdr cell stands for the sublist
 *    `(2 3)`, which nobody wrote and no element node spans.
 * The second is the whole lesson — the element grammar simply has fewer nodes.
 *
 * A caller that marks or blanks a path must handle `null` by SAYING SO, not by
 * dropping the mark silently: a learner who switches projection and loses their
 * target without explanation has been lied to.
 */
export const translatePath = (
	path: SexpPath,
	from: { readonly tree: SexpSequence; readonly spans: SpansByPath },
	to: { readonly tree: SexpSequence; readonly spans: SpansByPath },
): SexpPath | null => {
	const span = from.spans[path];
	if (!span) return null;
	const source = sexpAt(from.tree, path);
	const wantBranch = typeof source !== 'string';

	let best: SexpPath | null = null;
	for (const [candidate, candidateSpan] of Object.entries(to.spans)) {
		if (!candidateSpan) continue;
		if (candidateSpan.start !== span.start || candidateSpan.end !== span.end) continue;
		const target = sexpAt(to.tree, candidate);
		if (target === undefined) continue;
		if (typeof target !== 'string' !== wantBranch) continue;
		// Two nodes can share one span — in `(a (b c))` the structural tail and
		// the written head pair both span `(b c)`. The LONGEST path wins: it is
		// always the written node, since a structural pair is an ancestor of
		// what it stands for and therefore shorter.
		if (best === null || candidate.length > best.length) best = candidate as SexpPath;
	}
	return best;
};

/**
 * Translate a path between projections **structurally**, with no spans at all.
 *
 * WHY IT MUST EXIST: {@link translatePath} matches by span, and an exercise that
 * hides the source passes `spans: null` ON PURPOSE — that is its whole conceit.
 * So every path it handed down was refused, measured in the worst possible
 * direction: `blanks` were dropped and four views drew the hidden lexeme in
 * full. A slot that vanishes is not a thinner picture, it is the answer.
 * Upward, every click was dropped too (5/5 measured), so clicking the picture
 * was simply dead under cons.
 *
 * WHY IT IS EXACT HERE, and only here: a tree with no spans was never typed, so
 * it is a PROPER list by construction — an element array cannot express a dotted
 * tail. Element index `i` inside a form is therefore `i` cdr steps then a car:
 *
 *     elements  $.0.2        →  cons  $.0.1.1.0
 *     elements  $.0.2.1      →  cons  $.0.1.1.0.1.0
 *
 * Going back, a run of cdr steps ending in a car is an element index; a path
 * that ENDS on cdr steps is a structural cell standing for a sublist nobody
 * wrote, and gets `null` rather than a plausible neighbour.
 *
 * Do not reach for this when spans exist: there, `.` and dotted tails are real
 * and only spans can tell the truth about them.
 */
export const structuralToCons = (path: SexpPath): SexpPath => {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return path;
	const out: string[] = [steps[0]!];
	for (const step of steps.slice(1)) {
		for (let index = 0; index < Number(step); index += 1) out.push('1');
		out.push('0');
	}
	return ('$.' + out.join('.')) as SexpPath;
};

export const structuralToElements = (path: SexpPath): SexpPath | null => {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return path;
	const out: string[] = [steps[0]!];
	let cdrs = 0;
	for (const step of steps.slice(1)) {
		if (step === '1') {
			cdrs += 1;
			continue;
		}
		out.push(String(cdrs));
		cdrs = 0;
	}
	// Trailing cdr steps mean a structural cell — the cdr of `(1 2 3)`'s first
	// pair stands for the sublist `(2 3)`, which no element node spans.
	if (cdrs > 0) return null;
	return ('$.' + out.join('.')) as SexpPath;
};
