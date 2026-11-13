/**
 * The data vocabulary of the Scheme shape helpers: the words in this region's
 * ubiquitous language that have a shape, expressed as types.
 *
 * @remarks
 * Every name here is React-free and every one is plain JSON-carryable data — no
 * classes, no cycles, nothing a `JSON.stringify` cannot carry into a worker.
 * That rules out `Map` and `Set` in a published shape, which is why leaf classes
 * arrive as a record rather than a map.
 *
 * The DRAWING contract is not here: it names a React component, so it belongs to
 * the drawings, `../../lenses/components/drawings/types.ts`.
 *
 * VOCABULARY, aligned with the reader and skimmer beside it. `../README.md` calls
 * `skimming/` *"a projection of `read`, in two shapes"* — so a **projection** is
 * a whole member directory, and the elements-versus-cons axis is a **shape**.
 * This file uses the upstream words. It does NOT use `refusal`: upstream states
 * that *"failure and refusal are one concept, not two"*, and the lens region
 * uses it for a third thing, so a crossing that finds no counterpart **declines**
 * instead.
 *
 * Declared file-locally and exported once at the bottom, matching
 * `../skimming/types.ts`.
 *
 * Region docs: ./README.md (what this is, and its glossary) · ./DOCS.md
 * (architecture and data flow).
 */

import type { TokenKind } from '../lib/lexing/types.js';
import type {
	ConsSequence,
	ConsSpansByPath,
	SexpPath,
	SexpSequence,
	SpansByPath,
} from '../skimming/types.js';

/**
 * Whether a drawing shows the lexemes or the shape alone.
 *
 * @remarks
 * `full` draws the lexemes. `skeleton` draws shape alone — every leaf an
 * identical mark — which is what lets one drawing serve both *see the tree* and
 * *match the shape* instead of needing two.
 *
 * OBLIGATION OF `'skeleton'`, discovered three times in one day: **a skeleton
 * must be derivable from the TREE ALONE.** A drawing in skeleton mode may not
 * read spans or source — not for text, and not for geometry or weight either.
 *
 * The reason is not tidiness. An exercise that hides one real tree among
 * synthetic ones gives away the answer if anything in the picture is derived
 * from the real source, because no synthetic tree can have it. Measured before
 * the rule was enforced: the same shape drawn from real spans gave
 * `22.22/37.04/22.22/3.70` where the synthetic one gave
 * `16.67/33.33/16.67/16.67` — the answer, readable off the gutters without
 * looking at the shape.
 *
 * ⚠ Named `DrawingMode`, not `ViewMode`: `lenses/writeme/types.ts` already
 * publishes a live `ViewMode`, and the lens region uses *view* for what a whole
 * lens renders.
 */
type DrawingMode = 'full' | 'skeleton';

/**
 * What a character of the source IS, relative to the tree read from it.
 *
 * @remarks
 * Three states, and they are genuinely three:
 *
 * - `'sexp'` — the reader accounted for this character: a leaf's own text, a
 *   branch's delimiters, or the whitespace that separates what it kept.
 * - `'inert'` — it lies outside every form: whitespace between top-level forms,
 *   a top-level comment, a top-level dropped prefix.
 * - `'dropped'` — it lies INSIDE a branch's span, so a branch owns it, and the
 *   reader kept nothing of it: an inner comment, a prefix with no datum.
 *
 * **Whitespace inherits its surroundings**: it is discarded only when what
 * stands on BOTH sides of it was discarded. A blank separating two kept sexps
 * is accounted for; the blanks inside a comment are not. That is what makes a
 * comment ONE run rather than a run with holes punched through it, and it is
 * why nine lenses do not each have to merge runs themselves. Measured:
 * `(a ; kept nothing\n b)` is **14 dropped and 0 inert** — the comment entire, and
 * neither blank flanking it. `(a b)` is **0 dropped**.
 *
 * ⚠ **`'dropped'` is not the complement of owned, and the three are not
 * disjoint sets of owners:** a dropped character's owner is the enclosing
 * branch, exactly as a bracket's is. `"(a ')"` gives index 3 to `$.0` and it is
 * still dropped. Ownership answers *whose span covers this?*; residue answers
 * *did the reader keep it?* Two questions, two channels — which is why this one
 * exists rather than being read off the other.
 *
 * It exists because four drawings made over the text each computed it for
 * themselves, which is the duplication this module is for. An inner comment was
 * invisible to every drawing before the third state had a name.
 */
type Residue = 'sexp' | 'inert' | 'dropped';

/**
 * The source↔tree index: which sexp owns each character, how deep it sits, and
 * whether the reader kept it.
 *
 * @remarks
 * Filled in PRE-ORDER so a child overwrites its parent and each slot ends up
 * holding the INNERMOST owner. Characters owned by nobody stay `null`.
 *
 * Highlighting from this index is by **offset containment, not path prefix**.
 * Prefix happens to work for inner whitespace; containment is the honest rule.
 *
 * `depth` advances only for branches, so a leaf's characters carry the depth of
 * the form enclosing them.
 *
 * ⚠ **`depth` COUNTS ABBREVIATION FORMS, which have no delimiters of their own.**
 * In `(display '(1 2 (3 4)))` the paren after the quote is depth 3, not 2. It
 * hits every depth-driven drawing identically, so if it is to be smoothed it
 * wants ONE ruling for the family rather than a fudge per drawing. **Unresolved
 * on purpose.**
 */
type SourceIndex = {
	/** Innermost sexp owning each source character; `null` where nothing does. */
	readonly owner: ReadonlyArray<SexpPath | null>;
	/** Nesting depth at each character — the skyline, as a number per char. */
	readonly depth: ReadonlyArray<number>;
	/** What the reader made of each character. */
	readonly residue: ReadonlyArray<Residue>;
	/** Every path in the tree, in pre-order. */
	readonly paths: ReadonlyArray<SexpPath>;
	/** The greatest depth reached anywhere in the source. */
	readonly deepest: number;
};

/**
 * One run of source text with a single innermost owner and a single verdict —
 * the span→DOM seam.
 *
 * @remarks
 * A run-length encoding of the ownership index, plus the fault flag and the
 * residue verdict, each of which adds its own cuts. The prototype this replaces
 * cut at every span boundary and then searched the whole span list for each
 * run's innermost owner — correct, but O(runs × sexps). Here the index has
 * already decided every character, so this is linear, and it emits FEWER runs
 * because two adjacent runs that agree on everything merge instead of being
 * split by a boundary that changed nothing.
 *
 * Verified across the whole fixture corpus: the runs cover the source exactly —
 * no gaps, no overlaps, and concatenating their text reproduces the source.
 */
type SourceSegment = {
	readonly start: number;
	readonly end: number;
	readonly text: string;
	/** The innermost sexp covering this run, or `null` when nobody owns it. */
	readonly path: SexpPath | null;
	/** What the reader made of this run. */
	readonly residue: Residue;
	/** Covered by a source failure's span. */
	readonly broken: boolean;
};

/**
 * What a leaf is — two orthogonal channels, kept apart because they answer to
 * different authorities.
 *
 * @remarks
 * ⚠ **Fused into one flat union, these lose information:** a leaf reported as a
 * special form no longer says that it is also a symbol, so a drawing colouring
 * by lexical class while separately marking special forms cannot do both.
 * Splitting them is free now and a nine-lens change later.
 *
 * - `lexical` is the lexer's own answer, passed through unchanged and untyped
 *   down. Authoritative; cannot drift.
 * - `special` is an EDITORIAL judgement and position-sensitive: true only for a
 *   leaf in head position whose text is on this module's short, visible list.
 *   The lexer calls `define` a plain symbol and is right to — whether a symbol is
 *   a keyword is a question about a dialect, not about characters.
 *
 * A third channel, depth shading, is structural and comes from the index rather
 * than from here.
 */
type LeafClass = {
	readonly lexical: TokenKind;
	readonly special: boolean;
};

/**
 * Every leaf's class, by path.
 *
 * @remarks
 * A record rather than a `Map`, so it survives `JSON.stringify` into a worker or
 * a saved session, matching how the reader publishes its spans. Built on a NULL
 * PROTOTYPE, which is what makes an unknown path a miss rather than an inherited
 * member: a plain object literal would hand a consumer `toString` typed as a
 * leaf class and crash it one frame later.
 *
 * **Empty where there is no source.** A synthetic tree cannot be lexed, and
 * guessing from leaf text is the retired regex again.
 */
type LeavesByPath = Readonly<Record<SexpPath, LeafClass | undefined>>;

/**
 * How a weight-bearing drawing sizes a sexp.
 *
 * @remarks
 * Weighting by span length means a form dominates its siblings because its NAME
 * is long, not because its subtree is big — the picture measures how much you
 * typed. Measured on `(define (square x) (* x x))`: under `'chars'`, renaming
 * `square` to `sq` moved **29 of 29** rectangles and grew the `define` wedge six
 * points; under `'sexps'`, **0 of 29** moved.
 *
 * THE TEST, for any weight-bearing drawing: rename a variable and look. If the
 * picture changes, the metric is measuring typing.
 *
 * `'chars'` stays available because *how much source lives in this form* is a
 * legitimate question — just not the default one. A drawing whose whole premise
 * is that question should ignore the metric and say so, rather than honouring a
 * setting that would make it a different chart.
 */
type WeightMetric = 'sexps' | 'leaves' | 'chars';

/**
 * WHICH SHAPE of the same source is on screen — the axis above drawings.
 *
 * @remarks
 * Upstream's word, deliberately. `../README.md` publishes `skimming/` as *"a
 * projection of `read`, in two shapes: flat n-ary arrays, and cons cells"* — so
 * the projection is the member, and this is the shape.
 *
 * Getting the axis wrong is costly: box-and-pointer treated as one drawing
 * among twelve misses that cons is not a way of DRAWING — it is a second answer
 * to the same text. The reader folds one token stream into two shapes, and
 * every generic tree renderer can draw either.
 *
 * What that buys, and it is the point: `(1 2 3)` as a flat three-child node
 * beside the same source as a right-leaning chain of pairs, IN THE SAME DRAWING
 * STYLE. That comparison is the substance of SICP chapter 2 and no single
 * drawing can show it.
 */
type Shape = 'elements' | 'cons';

/**
 * The same source as CONS CELLS — SICP's own diagram.
 *
 * @remarks
 * A second shape, not a replacement: the element tree stays what every other
 * drawing reads. The cons reader is a separate entry point beside the element
 * one, folding the same tokens a second time, so neither is derived from the
 * other **where a source exists**. A tree nobody typed has only the derived
 * route, and there it is exact — an element array cannot express an improper
 * tail, so every list it describes is proper.
 *
 * WHY IT IS WORTH A SECOND SHAPE — the dotted tail:
 *
 * ```text
 * (1 2 3)    → ["1",["2",["3",null]]]   proper; the last cdr is the empty list
 * (1 2 . 3)  → ["1",["2","3"]]          IMPROPER; the last cdr is an atom
 * ```
 *
 * In the element grammar the second is `['1','2','.','3']` — the dot is an
 * ordinary leaf and the structure is a convention, not a shape. Only here is it
 * a shape.
 *
 * TWO HAZARDS, both real:
 *
 * 1. A cons path steps by CONS SLOT (0 = car, 1 = cdr); a sexp path steps by
 *    element index. Same syntax, different meaning — but `ConsPath` is BRANDED,
 *    so the compiler refuses the mix-up that `skimming/types.ts` warns neither
 *    path can detect at runtime. **The structural crossings carry the brand**:
 *    one mints a `ConsPath`, the other accepts only
 *    one, so a crossing's output cannot reach an element-grammar consumer by
 *    accident. ⚠ It guards one direction only — upstream measured that
 *    `sexpSpans[consPath]` compiles clean — and it does not reach the
 *    span-matching crossing, which works over a re-shaped cons tree in element
 *    terms on both sides by construction.
 * 2. Hover and selection are keyed on `SexpPath`, and a pair has no element
 *    index. The link is by span AND kind together: in `'x` the cons pair and the
 *    element leaf both span `[1,2)`, and without the kind test a cell would light
 *    the wrong node with nothing reporting a fault.
 */
type ConsShape = {
	readonly tree: ConsSequence;
	readonly spans: ConsSpansByPath;
	readonly ok: boolean;
};

/**
 * One side of a crossing: a tree in one shape, with each sexp's span.
 *
 * @remarks
 * Named so the two crossings cannot drift apart in what they accept. The cons
 * side is the cons tree re-shaped for a generic drawing, in element terms.
 */
type CrossingSide = {
	readonly tree: SexpSequence;
	readonly spans: SpansByPath;
};

/**
 * Why a crossing found no node in the other shape, named for what a learner
 * is told.
 *
 * @remarks
 * A decline is a result, not a fault — but a result of nothing cannot be
 * announced: a learner shown *"that target cannot be drawn here"* with no
 * reason cannot tell *this drawing has no cell for it* from *I did something
 * wrong*. Four reasons, **tested in this order**, so no two overlap:
 *
 * 1. `'absent'` — no sexp stands at the path on the side it crosses from: the
 *    path is stale.
 * 2. `'unanchored'` — a sexp is there and has no span: a tree nobody typed.
 *    The structural crossings serve it instead.
 * 3. `'dot'` — the sexp is the dot of an improper list, which the cons grammar
 *    consumes as syntax and gives no node.
 * 4. `'unwritten'` — the sexp is a node nobody wrote, so no element node spans
 *    it: a structural pair standing for a sublist (an abbreviation's tail
 *    among them), or the terminator a close delimiter synthesizes, whose span
 *    is zero-width.
 *
 * The four are exhaustive: a crossing that declines returns exactly one.
 *
 * The empty list is NOT a decline: it is a branch under one shape and a leaf
 * under the other, and the crossing matches it as its own node class. The
 * exact rules are the crossing's own (`./cross-path.ts`).
 */
type DeclineReason = 'absent' | 'unanchored' | 'dot' | 'unwritten';

/**
 * What a crossing returns: the path in the other shape, or a decline with its
 * reason.
 *
 * @remarks
 * Never a guess. A mistranslated mark puts a learner's target on the wrong cell
 * silently, which is worse than an absent one; an absent one with no reason is
 * the same failure in a different coat, which is why a decline carries one.
 */
type Crossing =
	| { readonly kind: 'crossed'; readonly path: SexpPath }
	| { readonly kind: 'declined'; readonly reason: DeclineReason };

export type {
	DrawingMode,
	Residue,
	SourceIndex,
	SourceSegment,
	LeafClass,
	LeavesByPath,
	WeightMetric,
	Shape,
	ConsShape,
	CrossingSide,
	DeclineReason,
	Crossing,
};
