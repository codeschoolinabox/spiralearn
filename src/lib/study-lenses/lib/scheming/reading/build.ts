/**
 * @file The reader's second stage: tokens folded into datums, with every
 * datum's path and span recorded as it goes.
 *
 * Building READS NO CHARACTERS. Every span it records was measured by scanning,
 * and every atom it builds restates a classification scanning already made; the
 * source string is not among its inputs. The mirror of scanning's constraint,
 * and load-bearing for the same reason.
 *
 * It also FREEZES each cell and each atom as it places one. Freezing at
 * placement is what lets the result be frozen without anything ever recursing
 * over the finished graph — whose depth is the source's nesting depth, so a
 * freeze there would put a call-stack ceiling on how deeply a source may nest.
 * The spans this stage records are frozen by the entry, with the rest of what
 * it publishes.
 * One consequence follows directly — a frozen pair's slot 1 cannot be patched,
 * so a list is folded from its tail at frame close rather than grown by
 * appending.
 *
 * Total: it always reaches the end of the token sequence. A structural fault is
 * recorded and the build continues, so a caller sees every independent problem
 * rather than one at a time.
 *
 * Structure: DOCS.md § Execution phases, Build and Index.
 */

import type { SourceFailure, SourceSpan, Token } from '../lib/lexing/types.js';

import type {
	Atom,
	AtomKind,
	BuildOutcome,
	Datum,
	DatumPath,
	Pair,
	PathsByOffset,
	SpansByPath,
} from './types.js';

/**
 * Fold a token sequence into datums, their spans, and both projections.
 *
 * @param tokens - Scanning's complete output for one source.
 * @param sourceLength - The source's character count, which sizes the offset
 *   index. Taken as a number rather than re-derived, because this stage never
 *   sees the source — and a source ending in whitespace or a comment ends in a
 *   hole, so an index sized from the last datum would stop short.
 * @returns The datum graph, both span projections, and every structural
 *   failure, the failures in source order — span start, then span end — not in
 *   the order the fold found them. The datums are PROVISIONAL — settling
 *   discards them whenever `failures` is non-empty.
 *
 * @remarks
 * THE FOLD'S CURRENCY IS A {@link Located}, NOT A {@link Datum} (human ruling
 * 2026-09-18, deferred at the increment that built the fold and taken here).
 * `DOCS.md` § Execution phases names a path-and-span record carrying each
 * datum's written-or-structural mark as Index's input, and nothing on a datum
 * can carry it: the empty list is `null`, so it cannot key a `WeakMap` — the
 * call throws outright — and every `null` in a graph is the same value, while
 * `(1)`'s SYNTHESIZED terminator and `(1 . ())`'s WRITTEN `()` sit at the same
 * path `$.0.1` with different spans and different marks. Two occurrences of
 * `foo` being distinct objects does not rescue it, and the aliasing argument an
 * earlier draft gave is false anyway: `data-model.md` § Identity was reversed on
 * 2026-09-17 and a path now names exactly one datum in both directions.
 *
 * The record CARRIES its datum rather than sitting beside one. A shadow tree
 * threaded in parallel would be two objects to keep in step at every placement
 * site, and NO TEST IN THIS MODULE WOULD SEE A DRIFT — every source under test
 * is small and every queried path sits on the easy side of the fold. One object
 * forecloses that by construction. It is internal and unfrozen, it holds a
 * reference to the frozen graph only until this function returns, and it
 * crosses no published boundary: `BuildOutcome` is spans keyed by path, and
 * nothing more.
 *
 * Frames: an open delimiter pushes one, a matching close pops it. A close of the
 * wrong kind records `'delimiter-mismatch'` and pops anyway, so one typo yields
 * one failure. A close with no frame records `'unexpected-close'` and is
 * discarded. Every frame still open when the tokens run out records its own
 * `'unclosed-list'`.
 *
 * An atom is built AT THE MOMENT IT IS PLACED, by copying its token's kind and
 * lexeme — five kinds straight through, plus the four abbreviation symbols,
 * which are minted from a fixed expansion table because their token is an
 * `'abbreviation'` whose lexeme is the prefix character. Nothing is transformed:
 * `42` stays the text `'42'` under the kind `'integer'`.
 *
 * Spans: a written datum spans its own text; a structural one spans what it
 * contains, and a SYNTHESIZED terminating empty list is zero-width at the end
 * of its sibling `car` — never at the closing delimiter, which an abbreviation
 * has none of, and never at the end of its parent's span, which is the same
 * offset except in a one-element list. A literally written `()` in tail
 * position, as in `(1 . ())`, is a written datum and keeps its own two
 * characters. Only written datums enter the offset index.
 *
 * EVERY SPAN IS ASSEMBLED BY COPYING FIELD PAIRS, never by arithmetic. A
 * {@link SourceSpan} carries four fields, not two — `start`, `end` and a
 * {@link SourcePosition} for each end — so `spanFrom` takes the offset AND the
 * position from each endpoint, and a zero-width span takes both from the same
 * one. Computing a position here would be reading characters by another name.
 *
 * THE HEAD PAIR IS RE-MARKED AFTER THE FOLD, not special-cased inside it.
 * `foldFromTail` builds every cell as a structural suffix — its own `car`'s
 * start through the content end — and `foldFrame` then gives the cell that
 * comes back the frame's own delimiters and the written mark. An EMPTY frame
 * folds to its seed, so the same line is what makes `()` a written empty list
 * spanning both its characters; splitting that into two cases is what would
 * make `(1 . ())` hard.
 *
 * An `'unclosed-list'` failure spans its open delimiter alone: this stage reads
 * no characters, so it has no position for the end of the source.
 *
 * The offset index is seeded DENSE and SIZED FROM THE SOURCE —
 * `Array.from({ length: sourceLength })` in {@link indexByOffset}. Two
 * properties, not one: a literal `[]` would be the wrong length, and
 * `new Array(n)` the wrong density, since `map` and `forEach` skip its holes.
 * THE DENSITY IS FORCED BY NO TEST IN THE CLUSTERS THAT BROUGHT THIS INDEX LIVE
 * — `1 in byOffset` lives in `invariants the stages enforce`, and a sparse
 * rewrite scores full marks against by-path and by-offset together [measured:
 * ar-3 at increment 22, which built one]. The named local takes an explicit
 * annotation because `Array.from({ length: n })` infers `unknown[]` without a
 * contextual type.
 *
 * EACH CELL AND EACH ATOM IS FROZEN WHERE IT IS PLACED, and no test in the
 * cluster that introduced the fold asserts it. The freeze is the published
 * contract's, not the tests' — DOCS.md § Execution phases, Build.
 *
 * ITS ORACLE IS THREE TESTS IN `atoms — kind and lexeme`, NOT ONE, and the
 * third of them is the point: `an atom is frozen where it was placed` reaches
 * only a TOP-LEVEL atom on the copy path, so freezing solely at `frames.length
 * === 0` passes it, and so does leaving the mint site's symbol bare. `an atom
 * inside a list is frozen where it was placed` and `a synthesized symbol is
 * frozen where it was minted` close those two, and each is the only test in the
 * module that does. THERE ARE TWO CONSTRUCTION SITES — the copy below and the
 * mint in `applyPending` — and a freeze written at one of them is not a freeze
 * at both. This is the cell-level warning on `foldFromTail` recurring one level
 * down, for atoms.
 *
 * **Only cells and atoms**: the containers this function returns are frozen by
 * the entry at Settle, and freezing them here would take a responsibility the
 * sketch draws elsewhere.
 *
 * A list is therefore folded FROM ITS TAIL at frame close — a frozen pair's
 * slot 1 cannot be patched, so a list cannot be grown by appending to the cell
 * before it.
 *
 * A DOTTED FRAME DIFFERS FROM A PROPER ONE IN ITS SEED AND NOWHERE ELSE. A
 * proper frame folds from a synthesized terminator; a dotted frame folds from
 * its own last element's record, so `(1 2 . 3)` is `[1, [2, 3]]` and `(1 . ())`
 * is the proper list `[1, null]` whose `$.0.1` is the WRITTEN `()` — the seed
 * keeps its own span, which is the whole of the seam between the two span
 * rules. ONE FOLD SERVES BOTH, deliberately: a separate dotted helper can
 * satisfy every test in the `dotted pairs` cluster by dispatching on element
 * count and still drop the tail at four elements, which is the shape of defect
 * this campaign has now found three times in three increments. The same loop
 * for both forecloses it, and gives the dotted path the per-placement freeze
 * for free rather than as a second thing to remember.
 *
 * `dotted` is read once, at close, and is PER FRAME. `(1 . (2 . 3))` has two
 * frames open at once and each needs its own answer, so a single flag on the
 * fold would be wrong rather than merely smaller.
 *
 * PATHS ARE NOT ASSIGNED DURING THE FOLD. A frame's elements cannot know their
 * paths until the frame itself is placed, and the frame's own path is not known
 * until its parent is — so a during-fold scheme re-prefixes every descendant at
 * every close, which is quadratic. {@link assignPaths} walks the finished
 * records once, iteratively, building each path from its parent's.
 *
 * THE BY-PATH INDEX IS BUILT ON A NULL PROTOTYPE, `Object.create(null)`, and
 * only its emptiness is asserted. The region requires it of every published
 * path-keyed index (`scheming/DOCS.md` § Structural constraints, human ruling
 * 2026-09-17): the keys are machine-minted, but a consumer may hold an
 * arbitrary path string — one read out of a DOM attribute, say — and a `Record`
 * lookup is the only published place this module can hand back something it
 * never put there. On a plain object literal `spans['toString']` returns a
 * FUNCTION typed as a {@link SourceSpan}, and the crash lands a frame later on
 * `.start`. The cast is the narrowest available: `Object.create` is typed `any`
 * and there is no other way to give a null-prototype object a `Record` type.
 *
 * The atom copy narrows BY EXHAUSTION over the ten token kinds rather than by a
 * membership test or a table: the five structural kinds are handled or deferred
 * above, and what remains is `AtomKind`. `DOCS.md` § Structural constraints
 * requires a token kind to flow visibly into an {@link AtomKind}, so a rename in
 * either vocabulary — or an eleventh token kind — is a compile error at the copy
 * site. A cast, a string-keyed table, an `includes` check or a `kind is AtomKind`
 * type guard would each silence that, the guard most quietly of all: its
 * assertion is unchecked, so it keeps compiling while becoming wrong.
 */
/* eslint-disable functional/immutable-data -- local accumulator, never escapes until returned */
export default function build(
	tokens: readonly Token[],
	sourceLength: number,
): BuildOutcome {
	const roots: Located[] = [];
	const frames: Frame[] = [];
	const pending: Pending[] = [];

	for (const token of tokens) {
		if (token.kind === 'abbreviation') {
			pending.push({
				kind: 'wrap',
				expansion: EXPANSIONS[token.lexeme],
				span: token.span,
			});
			continue;
		}

		if (token.kind === 'datum-comment') {
			// WHY: the FIFTH prefix form, and it joins the same stack the four
			// abbreviations use. It differs only in what it does with the datum it
			// takes: a wrap produces one, a discard produces nothing.
			pending.push({ kind: 'discard' });
			continue;
		}

		if (token.kind === 'open') {
			// WHY: the frame ADOPTS whatever is pending, and the pending stack
			// starts empty inside it. Without that, `'(1 2)` would apply the quote
			// to `1` — the first datum to complete after the prefix — rather than
			// to the list the prefix is actually in front of. It keeps its own
			// token's span so an unclosed frame can point at the delimiter that
			// opened it, AND so the head pair it folds to can be given the open
			// delimiter's start at close.
			frames.push({
				elements: [],
				dotted: false,
				prefixes: pending.splice(0),
				span: token.span,
			});
			continue;
		}

		if (token.kind === 'dot') {
			markDotted(frames);
			continue;
		}

		if (token.kind === 'close') {
			placeClosedFrame(roots, frames, pending, token);
			continue;
		}

		placeDatum(
			roots,
			frames,
			locate(buildAtom(token.kind, token.lexeme), token.span, true),
			pending,
		);
	}

	const walk = assignPaths(roots);

	return {
		datums: roots.map((root) => root.datum),
		byPath: spansByPath(walk),
		byOffset: indexByOffset(walk, sourceLength),
		failures: unwindOpenFrames(frames),
	};
}

/**
 * What each abbreviation prefix expands to. THE ONLY ATOMS BUILT FROM NO ATOM
 * TOKEN: an abbreviation's token carries the prefix character as its lexeme, so
 * the symbol has no source text of its own and is minted here. `DOCS.md`
 * § Execution phases calls for exactly this fixed table.
 *
 * ITS KEYS MUST MATCH `scan.ts`'s `ABBREVIATION_PREFIXES`, and nothing enforces
 * that. The agreement is by hand, not by type: a fifth prefix added there
 * without a row here would index to `undefined` and mint `{ k: 'symbol', l:
 * undefined }` rather than failing to compile. Named so the coupling is
 * greppable. R7RS's four abbreviations are a closed set, which is why this is a
 * cross-reference and not a shared constant.
 */
const EXPANSIONS: Readonly<Record<string, string>> = Object.freeze({
	"'": 'quote',
	'`': 'quasiquote',
	',': 'unquote',
	',@': 'unquote-splicing',
});

/**
 * Mark the innermost frame as dotted. A dot with no open frame marks nothing —
 * `misplaced-dot` belongs to the `exceptions` cluster.
 */
function markDotted(frames: Frame[]): void {
	const frame = frames.at(-1);

	if (frame !== undefined) {
		frame.dotted = true;
	}
}

/**
 * Pop the innermost frame and place the datum it closes, under the prefixes the
 * frame adopted when it opened, returning any that did not get their turn. A
 * close with no open frame places nothing; recording it as `unexpected-close`
 * belongs to the `exceptions` cluster.
 *
 * It needs the CLOSE TOKEN, not only the frame, because a head pair is written
 * and spans from its open delimiter THROUGH ITS CLOSE — the one span in the
 * module assembled from two tokens the fold saw at different times.
 */
function placeClosedFrame(
	roots: Located[],
	frames: Frame[],
	pending: Pending[],
	close: Token,
): void {
	const frame = frames.pop();

	if (frame === undefined) {
		return;
	}

	placeDatum(roots, frames, foldFrame(frame, close), frame.prefixes);

	// WHY: a discard among the adopted prefixes STOPS the cascade, so any prefix
	// outside it is still waiting and must go back on the stack. Without this
	// `#;#;(a)(b) c` keeps `(b)` — the outer marker dies with the frame instead
	// of taking the next datum. `applyPending` pops from the end, so what is left
	// is the outer prefixes in their original order.
	pending.push(...frame.prefixes);
}

/**
 * Place one completed record, after the prefixes waiting on it have had their
 * turn. DRAINS those prefixes, and places nothing at all when one of them
 * discards.
 */
function placeDatum(
	roots: Located[],
	frames: Frame[],
	located: Located,
	prefixes: Pending[],
): void {
	const resolved = applyPending(located, prefixes);

	if (resolved === undefined) {
		return;
	}

	placeInto(roots, frames).push(resolved);
}

/**
 * Apply the prefixes waiting on a completed record, innermost first, and say
 * what survives. `undefined` means a discard consumed it and nothing is placed.
 *
 * A WRAP CASCADES AND A DISCARD STOPS, which is the whole difference between the
 * two: `''a` applies both quotes to one datum, while `#;#;a b` discards `a` AND
 * `b` — two datums, not one twice. A wrap produces a new datum for the next
 * prefix to take; a discard produces nothing, so the prefixes still on the stack
 * keep waiting for whatever completes next.
 *
 * THIS RULE IS STATED IN NO DOCUMENT, and the suite does not force it either —
 * an independent wrap stack beside a discard COUNTER satisfies both tests, since
 * discarding is idempotent and order-free. What recommends the shared stack is
 * that it is the minimal extension of the mechanism already here, and that it
 * lands on sensible answers where nothing is tested: `('#;a b)` reads as
 * `(quote b)`, the prefix skipping the commented datum the way R7RS treats a
 * datum comment as atmosphere. That is a probed property, not a specified one.
 *
 * A WRAP BUILDS TWO PAIRS AND THREE RECORDS, not one. `'(1 2)` is
 * `[quote, [operand, null]]`, and the three spans differ: the minted symbol
 * takes the PREFIX token's span alone, the inner suffix is structural over its
 * own operand, and only the outer pair runs prefix-start through operand-end.
 * README.md § Glossary's "both halves of an abbreviation" names the symbol and
 * THE PAIR IT CREATES — two things, so the inner suffix is structural like any
 * other and stays out of the offset index.
 */
function applyPending(
	located: Located,
	prefixes: Pending[],
): Located | undefined {
	let wrapped: Located = located;

	while (prefixes.length > 0) {
		const prefix = prefixes.pop();

		if (prefix === undefined || prefix.kind === 'discard') {
			return undefined;
		}

		const symbol = locate(
			buildAtom('symbol', prefix.expansion),
			prefix.span,
			true,
		);
		const terminator = synthesizeTerminator(wrapped.span);
		const tail = locate(
			Object.freeze([wrapped.datum, null] as Pair),
			spanFrom(wrapped.span, wrapped.span),
			false,
			[wrapped, terminator],
		);

		wrapped = locate(
			Object.freeze([symbol.datum, tail.datum] as Pair),
			spanFrom(prefix.span, wrapped.span),
			true,
			[symbol, tail],
		);
	}

	return wrapped;
}

/**
 * One `unclosed-list` per frame still open when the tokens ran out, IN SOURCE
 * ORDER — and the order is free rather than restored. Frames are pushed
 * outermost first, so a stack that is never popped on this path already holds
 * them at ascending offsets and `map` keeps that; `(((` reports 0, 1, 2. THERE
 * IS NO REVERSAL HERE AND NONE IS MISSING: reaching for one would invert
 * correct output. Each failure spans its own open delimiter alone, copied from
 * the token — this stage reads no characters and has no position for the end of
 * the source.
 */
function unwindOpenFrames(frames: readonly Frame[]): readonly SourceFailure[] {
	return frames.map((frame) =>
		Object.freeze({
			cause: 'unclosed-list' as const,
			span: frame.span,
		}),
	);
}

/**
 * Every record in pre-order, each paired with the path it answers to: `$.<i>`
 * for a top-level datum, then a `.0` step into a `car` and a `.1` into a `cdr`.
 *
 * ITERATIVE, with an explicit stack — `DOCS.md` § Structural constraints puts
 * the depth ceiling in memory rather than in the call stack, and NO TEST CAN SEE
 * A VIOLATION: a recursive walk passes the whole suite. The `cdr` is pushed
 * before the `car` so the `car` pops first, which is what makes the order
 * pre-order rather than merely depth-first.
 *
 * PRE-ORDER IS WHAT MAKES DEEPEST-WINS FREE downstream. A later record is never
 * an ancestor of an earlier one and siblings are disjoint, so the last write at
 * any offset is the deepest cover and {@link indexByOffset} needs no depth
 * comparison to know it.
 */
function assignPaths(roots: readonly Located[]): readonly PathEntry[] {
	const walk: PathEntry[] = [];
	const stack: PathEntry[] = roots
		.map((located, index): PathEntry => [`$.${index}`, located])
		.toReversed();

	while (stack.length > 0) {
		const entry = stack.pop();

		if (entry === undefined) {
			break;
		}

		walk.push(entry);

		const [path, located] = entry;

		if (located.children !== undefined) {
			stack.push(
				[`${path}.1`, located.children[1]],
				[`${path}.0`, located.children[0]],
			);
		}
	}

	return walk;
}

/**
 * The published by-path projection: every datum's span, written and structural
 * alike, on a null prototype. Build's own output — `DOCS.md` § Execution phases
 * gives Build "the datum graph, every datum's path and span".
 */
function spansByPath(walk: readonly PathEntry[]): SpansByPath {
	const spans = Object.create(null) as Record<DatumPath, SourceSpan>;

	for (const [path, located] of walk) {
		spans[path] = located.span;
	}

	return spans;
}

/**
 * The Index phase: the record inverted into one slot per source character,
 * holding the deepest WRITTEN datum reaching it or nothing.
 *
 * Only written records are painted. Index them all and deepest-wins starts
 * answering questions nobody asked — `(1 2 3)`'s closing paren would resolve to
 * the suffix `(3)` and the space between `2` and `3` to `(2 3)`, where a human
 * means the list both times.
 */
function indexByOffset(
	walk: readonly PathEntry[],
	sourceLength: number,
): PathsByOffset {
	const paths: (DatumPath | undefined)[] = Array.from({
		length: sourceLength,
	});

	for (const [path, located] of walk) {
		if (!located.written) {
			continue;
		}

		for (
			let offset = located.span.start;
			offset < located.span.end;
			offset += 1
		) {
			paths[offset] = path;
		}
	}

	return paths;
}

/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/** Where the next record goes: the innermost open frame, or the top level. */
function placeInto(roots: Located[], frames: Frame[]): Located[] {
	return frames.at(-1)?.elements ?? roots;
}

/**
 * Fold a frame into one record. A DOTTED frame's last element is the tail the
 * fold starts from; a proper one starts from a synthesized terminator,
 * zero-width at the end of the last element. That is the only difference between
 * the two, which is why there is one fold and not two — a second helper for the
 * dotted case could pass this cluster's tests by dispatching on element count
 * and would silently drop the tail past three.
 *
 * The cell that comes back is then RE-MARKED as the frame's head pair: written,
 * spanning the open delimiter through the close. An empty frame folds to its
 * seed, so the same line gives `()` its two characters and its written mark.
 */
function foldFrame(frame: Frame, close: Token): Located {
	const folded = frame.dotted
		? foldFromTail(frame.elements.slice(0, -1), dottedSeed(frame))
		: foldFromTail(frame.elements, properSeed(frame));

	return locate(
		folded.datum,
		spanFrom(frame.span, close.span),
		true,
		folded.children,
	);
}

/**
 * Fold records into a list, right to left, freezing each cell as it is made.
 * The seed becomes the final `cdr`, and its span is the CONTENT END every cell
 * above it reaches to — fixed once, so only each cell's start moves as the loop
 * walks left. Each cell is a structural suffix: its own `car`'s start through
 * that content end, which is README.md § How a span is assigned's rule 2
 * verbatim.
 */
function foldFromTail(elements: readonly Located[], seed: Located): Located {
	let tail: Located = seed;

	for (const car of elements.toReversed()) {
		tail = locate(
			Object.freeze([car.datum, tail.datum] as Pair),
			spanFrom(car.span, seed.span),
			false,
			[car, tail],
		);
	}

	return tail;
}

/**
 * A proper frame's seed: the terminating empty list, SYNTHESIZED, zero-width at
 * the end of the last element. An empty frame has no last element and no
 * terminator at all — its seed is a placeholder that {@link foldFrame} re-marks
 * into the written `()` the source did write.
 */
function properSeed(frame: Frame): Located {
	const last = frame.elements.at(-1);

	return synthesizeTerminator(last?.span ?? frame.span);
}

/**
 * A dotted frame's seed: its own last element's record, span and mark UNTOUCHED.
 * That is what makes `(1 . ())`'s written `()` keep its own two characters at
 * `$.0.1` where `(1)`'s synthesized terminator is zero-width at 2 — the same
 * path, the same `null`, and the reason no side table keyed on the datum can
 * serve.
 */
function dottedSeed(frame: Frame): Located {
	return frame.elements.at(-1) ?? synthesizeTerminator(frame.span);
}

/**
 * The empty list a close delimiter synthesizes: zero-width at the end of its
 * sibling `car`, structural, and absent from the offset index. Both offsets and
 * both positions are copied from the one endpoint — nothing is computed.
 */
function synthesizeTerminator(after: SourceSpan): Located {
	return locate(
		null,
		{
			start: after.end,
			end: after.end,
			startPosition: after.endPosition,
			endPosition: after.endPosition,
		},
		false,
	);
}

/**
 * One span assembled from two: the start and its position from the first, the
 * end and its position from the second. Four copies, no arithmetic — a
 * {@link SourceSpan} carries a {@link SourcePosition} at each end, and building
 * one here would be reading characters by another name.
 */
function spanFrom(from: SourceSpan, to: SourceSpan): SourceSpan {
	return {
		start: from.start,
		end: to.end,
		startPosition: from.startPosition,
		endPosition: to.endPosition,
	};
}

/**
 * One record. THE SINGLE CONSTRUCTION SITE for a {@link Located}, which is what
 * `exactOptionalPropertyTypes` would otherwise split in two: with `children`
 * declared `?: readonly [Located, Located]` alone, passing it `undefined`
 * explicitly is a type error, so a leaf and a cell would need separate literals.
 * Widening the field to `| undefined` keeps them one.
 */
function locate(
	datum: Datum,
	span: SourceSpan,
	written: boolean,
	children?: readonly [Located, Located],
): Located {
	return { datum, span, written, children };
}

/**
 * One open delimiter the fold is still collecting into. `dotted` is set by a
 * `dot` token and read once, at close. It is PER FRAME rather than a single
 * flag on the fold, because nested dotted structures like `(1 . (2 . 3))` have
 * two frames open at once and each needs its own answer.
 */
type Frame = {
	elements: Located[];
	dotted: boolean;
	prefixes: Pending[];
	span: SourceSpan;
};

/**
 * One prefix waiting for the datum it sits in front of. Five forms, two
 * behaviours: the four abbreviations WRAP what they take into a two-element
 * list, and `#;` DISCARDS it.
 *
 * A wrap carries its token's SPAN as well as its expansion. The minted symbol
 * has no source text of its own, so the prefix character's span is the only
 * thing it can be located by, and the pair the wrap creates starts there too.
 */
type Pending =
	| {
			readonly kind: 'wrap';
			readonly expansion: string;
			readonly span: SourceSpan;
	  }
	| { readonly kind: 'discard' };

/**
 * One datum, with everything the stage knows about it and nothing a consumer
 * receives. INTERNAL: the written mark crosses no published boundary, and the
 * whole record is dropped when `build` returns.
 *
 * `children` is positional — a two-element tuple mirroring {@link Pair}'s own
 * spelling — so a path step is a literal index into it rather than a name
 * needing translation, which is the same property `types.ts` § `DatumPath`
 * names for the published paths. Absent on a leaf: an atom and the empty list
 * have no `car` and no `cdr`.
 */
type Located = {
	readonly datum: Datum;
	readonly span: SourceSpan;
	readonly written: boolean;
	readonly children?: readonly [Located, Located] | undefined;
};

/** One record with the path it answers to, as {@link assignPaths} emits it. */
type PathEntry = readonly [DatumPath, Located];

/** One atom, frozen where it is placed. A copy of its token, never a re-reading. */
function buildAtom(k: AtomKind, l: string): Atom {
	const atom: Atom = { k, l };
	return Object.freeze(atom);
}
