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
	Pair,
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
 * An `'unclosed-list'` failure spans its open delimiter alone: this stage reads
 * no characters, so it has no position for the end of the source.
 *
 * The offset index is seeded DENSE and SIZED FROM THE SOURCE —
 * `Array.from({ length: sourceLength })`. Two properties, not one: a literal
 * `[]` would be the wrong length, and `new Array(n)` the wrong density, since
 * `map` and `forEach` skip its holes. Both are published in
 * {@link PathsByOffset}. Seeded inline where the outcome is returned, because
 * `Array.from({ length: n })` infers `unknown[]` unless a contextual type fixes
 * its element; a named local needs the annotation.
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
 * before it. An empty frame folds to its seed, which is what makes `()` read as
 * `null` rather than as an empty cell.
 *
 * A DOTTED FRAME DIFFERS FROM A PROPER ONE IN ITS SEED AND NOWHERE ELSE. A
 * proper frame folds from the empty list; a dotted frame folds from its own
 * last element, so `(1 2 . 3)` is `[1, [2, 3]]` and `(1 . ())` is the proper
 * list `[1, null]` — the written `()` is simply the seed. ONE FOLD SERVES BOTH,
 * deliberately: a separate dotted helper can satisfy every test in the `dotted
 * pairs` cluster by dispatching on element count and still drop the tail at four
 * elements, which is the shape of defect this campaign has now found three times
 * in three increments. The same loop for both forecloses it, and gives the
 * dotted path the per-placement freeze for free rather than as a second thing to
 * remember.
 *
 * `dotted` is read once, at close, and is PER FRAME. `(1 . (2 . 3))` has two
 * frames open at once and each needs its own answer, so a single flag on the
 * fold would be wrong rather than merely smaller.
 *
 * THE BY-PATH INDEX IS BUILT ON A NULL PROTOTYPE, `Object.create(null)`, and
 * no test in this module asserts it. The region requires it of every published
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
	const datums: Datum[] = [];
	const frames: Frame[] = [];
	const pending: Pending[] = [];

	for (const token of tokens) {
		if (token.kind === 'abbreviation') {
			pending.push({ kind: 'wrap', expansion: EXPANSIONS[token.lexeme] });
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
			// opened it.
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
			placeClosedFrame(datums, frames, pending);
			continue;
		}

		placeDatum(datums, frames, buildAtom(token.kind, token.lexeme), pending);
	}

	return {
		datums,
		byPath: Object.create(null) as SpansByPath,
		byOffset: Array.from({ length: sourceLength }),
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
 */
function placeClosedFrame(
	datums: Datum[],
	frames: Frame[],
	pending: Pending[],
): void {
	const frame = frames.pop();

	if (frame === undefined) {
		return;
	}

	placeDatum(datums, frames, foldFrame(frame), frame.prefixes);

	// WHY: a discard among the adopted prefixes STOPS the cascade, so any prefix
	// outside it is still waiting and must go back on the stack. Without this
	// `#;#;(a)(b) c` keeps `(b)` — the outer marker dies with the frame instead
	// of taking the next datum. `applyPending` pops from the end, so what is left
	// is the outer prefixes in their original order.
	pending.push(...frame.prefixes);
}

/**
 * Place one completed datum, after the prefixes waiting on it have had their
 * turn. DRAINS those prefixes, and places nothing at all when one of them
 * discards.
 */
function placeDatum(
	datums: Datum[],
	frames: Frame[],
	datum: Datum,
	prefixes: Pending[],
): void {
	const resolved = applyPending(datum, prefixes);

	if (resolved === undefined) {
		return;
	}

	placeInto(datums, frames).push(resolved);
}

/**
 * Apply the prefixes waiting on a completed datum, innermost first, and say what
 * survives. `undefined` means a discard consumed it and nothing is placed.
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
 */
function applyPending(datum: Datum, prefixes: Pending[]): Datum | undefined {
	let wrapped: Datum = datum;

	while (prefixes.length > 0) {
		const prefix = prefixes.pop();

		if (prefix === undefined || prefix.kind === 'discard') {
			return undefined;
		}

		const tail: Pair = [wrapped, null];
		const cell: Pair = [
			buildAtom('symbol', prefix.expansion),
			Object.freeze(tail),
		];
		wrapped = Object.freeze(cell);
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

/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/** Where the next datum goes: the innermost open frame, or the top level. */
function placeInto(datums: Datum[], frames: Frame[]): Datum[] {
	return frames.at(-1)?.elements ?? datums;
}

/**
 * Fold a frame into one datum. A DOTTED frame's last element is the tail the
 * fold starts from; a proper one starts from the empty list. That is the only
 * difference between the two, which is why there is one fold and not two — a
 * second helper for the dotted case could pass this cluster's tests by
 * dispatching on element count and would silently drop the tail past three.
 */
function foldFrame(frame: Frame): Datum {
	if (!frame.dotted) {
		return foldFromTail(frame.elements);
	}

	return foldFromTail(
		frame.elements.slice(0, -1),
		frame.elements.at(-1) ?? null,
	);
}

/**
 * Fold elements into a list, right to left, freezing each cell as it is made.
 * The seed becomes the final `cdr`: the empty list for a proper list, or the
 * dotted tail for an improper one. An empty frame folds to its seed, which is
 * what makes `()` read as `null` and `(1 . ())` a proper one-element list.
 */
function foldFromTail(elements: readonly Datum[], seed: Datum = null): Datum {
	let tail: Datum = seed;

	for (const car of elements.toReversed()) {
		const cell: Pair = [car, tail];
		tail = Object.freeze(cell);
	}

	return tail;
}

/**
 * One open delimiter the fold is still collecting into. `dotted` is set by a
 * `dot` token and read once, at close. It is PER FRAME rather than a single
 * flag on the fold, because nested dotted structures like `(1 . (2 . 3))` have
 * two frames open at once and each needs its own answer.
 */
type Frame = {
	elements: Datum[];
	dotted: boolean;
	prefixes: Pending[];
	span: SourceSpan;
};

/**
 * One prefix waiting for the datum it sits in front of. Five forms, two
 * behaviours: the four abbreviations WRAP what they take into a two-element
 * list, and `#;` DISCARDS it.
 */
type Pending =
	| { readonly kind: 'wrap'; readonly expansion: string }
	| { readonly kind: 'discard' };

/** One atom, frozen where it is placed. A copy of its token, never a re-reading. */
function buildAtom(k: AtomKind, l: string): Atom {
	const atom: Atom = { k, l };
	return Object.freeze(atom);
}
