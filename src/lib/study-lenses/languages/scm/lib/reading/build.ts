/**
 * @file The reader's second stage: tokens folded into datums, with every
 * datum's path and span recorded as it goes.
 *
 * Building READS NO CHARACTERS. Every span it records was measured by lexing,
 * and every atom it builds restates a classification lexing already made; the
 * source string is not among its inputs. The mirror of lexing's constraint,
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
 * @param tokens - Lexing's complete output for one source.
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
 * THE FOLD'S CURRENCY IS A {@link Located}, NOT A {@link Datum}.
 * `DOCS.md` § Execution phases names a path-and-span record carrying each
 * datum's written-or-structural mark as Index's input, and nothing on a datum
 * can carry it: the empty list is `null`, so it cannot key a `WeakMap` — the
 * call throws outright — and every `null` in a graph is the same value, while
 * `(1)`'s SYNTHESIZED terminator and `(1 . ())`'s WRITTEN `()` sit at the same
 * path `$.0.1` with different spans and different marks. Two occurrences of
 * `foo` being distinct objects does not rescue it, and an aliasing argument is
 * false anyway: by `data-model.md` § Identity a path names exactly one datum
 * in both directions.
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
 * wrong kind records `'delimiter-mismatch'` and pops anyway — placing the datum
 * it closed, because reporting less is not building less — so one typo yields
 * one failure. A close with no frame records `'unexpected-close'` and is
 * discarded. Every frame still open when the tokens run out records its own
 * `'unclosed-list'`.
 *
 * ALL FIVE STRUCTURAL CAUSES ARE RECORDED HERE, and the other two follow the
 * same shape: a `.` that could not become a tail records `'misplaced-dot'` and
 * its frame folds PROPER, and a prefix still waiting when its frame closes or
 * when the tokens run out, or one a dot spends, records `'dangling-prefix'` and
 * is dropped. Every one
 * is recorded PER OCCURRENCE — per stray close, per open frame, per waiting
 * prefix — never counted, because a failure's identity is its cause and its span
 * together [read: `data-model.md` § Identity].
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
 * NO TEST IN `by-path` OR `by-offset` FORCES THE DENSITY — `1 in byOffset`
 * lives in `invariants the stages enforce`, and a sparse rewrite scores full
 * marks against by-path and by-offset together [measured: a sparse rewrite,
 * built and run against both]. The named local takes an explicit annotation
 * because `Array.from({ length: n })` infers `unknown[]` without a
 * contextual type.
 *
 * EACH CELL AND EACH ATOM IS FROZEN WHERE IT IS PLACED. The freeze is the
 * published contract's, not the tests' — DOCS.md § Execution phases, Build.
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
 * count and still drop the tail at four elements, a shape of defect that
 * recurs. The same loop for both forecloses it, and gives the dotted path the
 * per-placement freeze for free rather than as a second thing to remember.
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
 * path-keyed index (`../README.md` § Structural constraints): the keys are
 * machine-minted, but a consumer may hold an arbitrary path string — one read
 * out of a DOM attribute, say — and a `Record` lookup is the only published
 * place this module can hand back something it never put there. On a plain
 * object literal `spans['toString']` returns a FUNCTION typed as a
 * {@link SourceSpan}, and the crash lands a frame later on `.start`. The cast is
 * the narrowest available: `Object.create` is typed `any` and there is no other
 * way to give a null-prototype object a `Record` type.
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
	const failures: SourceFailure[] = [];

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
			pending.push({ kind: 'discard', span: token.span });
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
				dotToken: null,
				dotAt: 0,
				spoiled: false,
				prefixes: pending.splice(0),
				open: token,
			});
			continue;
		}

		if (token.kind === 'dot') {
			markDotted(frames, pending, token, failures);
			continue;
		}

		if (token.kind === 'close') {
			placeClosedFrame(roots, frames, pending, token, failures);
			continue;
		}

		placeDatum(
			roots,
			frames,
			locate(buildAtom(token.kind, token.lexeme), token.span, true),
			pending,
		);
	}

	refuseDangling(pending, failures);
	unwindOpenFrames(frames, failures);

	const walk = assignPaths(roots);

	return {
		datums: roots.map((root) => root.datum),
		byPath: spansByPath(walk),
		byOffset: indexByOffset(walk, sourceLength),
		failures: orderFailures(failures),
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
 * The close a given open delimiter is matched by. `delimiter` here is the
 * BRACKET sense, never the token sense.
 *
 * ITS ROWS MUST MATCH `scan.ts`'s delimiter set, and nothing enforces that —
 * the same hand-held coupling {@link EXPANSIONS} carries, named so it is
 * greppable. `skimming/skim-cons.ts` holds an identical table for the identical
 * reason: a peer is not a dependency, so the region states this twice rather
 * than reaching across a module boundary for it.
 */
const CLOSE_BY_OPEN: ReadonlyMap<string, string> = new Map([
	['(', ')'],
	['[', ']'],
]);

/**
 * Answer a `dot` token: remember where it fell, or refuse it where it stands.
 *
 * A dot at TOP LEVEL has no frame to make improper and is refused immediately.
 * A SECOND dot in one frame is refused AT THE SECOND — the first has already
 * been taken and a frame cannot have two tails — and SPOILS the frame, which is
 * what stops {@link placeClosedFrame} reporting the same typo twice.
 *
 * Whether the remembered dot is well placed cannot be known here: it depends on
 * how many elements follow it, and that is not settled until the frame closes.
 * {@link isDotWellPlaced} answers it there.
 *
 * A DOT REACHED WHILE A PREFIX WAITS is refused where it stands, before any of
 * that is asked, and the pending stack is its input too. Waiting means on the
 * pending stack when the dot arrives — a prefix a frame ADOPTED when it opened
 * is not waiting inside it, so `'( . a)` is the plain `(. a)` refusal. A dot is
 * no datum, so it spends the stack as a datum would, and fails, under
 * {@link applyPending}'s rule: popped from the top, each wrap is refused as
 * `'dangling-prefix'` and the cascade goes on; the first discard reached is
 * refused the same way and the cascade STOPS, so whatever lies below it keeps
 * waiting — `#; #; . a b` refuses the second marker and the first takes `a`,
 * and `' #; . a` refuses the marker and the quote takes `a`, as it reaches past
 * `#;a` in `('#;a b)` (`data-model.md` § A wrap cascades and a discard stops).
 * Then the dot itself records `'misplaced-dot'`. Inside a frame it takes the
 * frame's dot slot if no earlier dot has, and SPOILS the frame, so the frame
 * folds proper, its close says nothing more about it, and every later dot is
 * refused where it stands; at top level there is no frame state to touch.
 */
function markDotted(
	frames: Frame[],
	pending: Pending[],
	token: Token,
	failures: SourceFailure[],
): void {
	const frame = frames.at(-1);

	if (pending.length === 0 && frame?.dotToken === null) {
		frame.dotToken = token;
		frame.dotAt = frame.elements.length;
		return;
	}

	// WHY: popped in the loop header, not the body, so no branch inside handles
	// an empty stack the header has already ruled out; with nothing waiting the
	// body never runs.
	for (
		let prefix = pending.pop();
		prefix !== undefined;
		prefix = pending.pop()
	) {
		failures.push(refusal('dangling-prefix', prefix.span));

		if (prefix.kind === 'discard') {
			break;
		}
	}

	// WHY: the refusals are ONE refusal. A dot with no frame, a dot in a frame
	// that already has one, and a dot a prefix waited at are all a `.` that
	// cannot become a tail, and all are reported where they stand rather than at
	// a close. Only a dot in a frame has a frame to spoil; the slot goes to the
	// first dot the frame sees, refused or not, so the guard above refuses every
	// later dot — only the close of a spoiled frame never reads it.
	failures.push(refusal('misplaced-dot', token.span));

	if (frame !== undefined) {
		frame.dotToken ??= token;
		frame.spoiled = true;
	}
}

/**
 * Refuse every prefix still waiting with nothing to attach to, and drop them.
 *
 * ONE FAILURE PER WAITING ENTRY, not one per stack: `''` with nothing after it
 * is two dangling prefixes, the way `((` is two unclosed lists. Named for the
 * condition rather than for quote, so a dangling `,@` is not reported as a
 * dangling quote and a dangling `#;` is reported at all.
 *
 * Called at each frame close as well as when the tokens run out, because
 * `(a ')` is a prefix with nothing after it just as surely as a lone `'` is;
 * dropping it there would be silent. `'(a` is NOT caught by this: that prefix
 * was ADOPTED by the frame when it opened and left the pending stack, so it
 * waits inside a frame whose own `unclosed-list` is the true report.
 */
function refuseDangling(pending: Pending[], failures: SourceFailure[]): void {
	for (const prefix of pending) {
		failures.push(refusal('dangling-prefix', prefix.span));
	}

	pending.length = 0;
}

/**
 * Pop the innermost frame and place the datum it closes, under the prefixes the
 * frame adopted when it opened, returning any that did not get their turn — and
 * record every structural fault the close reveals.
 *
 * THREE CAUSES MEET HERE, and each is the frame's last chance to report.
 *
 * A close with no open frame is an `'unexpected-close'`: recorded PER TOKEN and
 * discarded, so `)))` is three failures at three offsets rather than one fault
 * counted three times.
 *
 * A close of the WRONG KIND is a `'delimiter-mismatch'` and CONSUMES the frame
 * anyway — everything below this runs exactly as a matching close would, so
 * `(a]` yields one failure AND still places `(a)`. Reporting a mismatch and then
 * an unclosed list for the same typo would carry no information the first did
 * not, and dropping the datum would lose a list the fold had already built. This
 * is the one place the machine deliberately reports less than it could
 * [read: `notional-machine.md` § How the machine recovers].
 *
 * A dot that never became a tail is a `'misplaced-dot'`, reported HERE rather
 * than where it was read, because well-placedness depends on what followed it.
 * A SPOILED frame is silent: a dot in it was already refused where it stood — a
 * second dot, or one a prefix was waiting at — and the close does not report it
 * again.
 *
 * The verdict is computed here and handed down rather than recomputed inside
 * {@link foldFrame}, which keeps every accumulator mutation on this side of the
 * file's `functional/immutable-data` block and leaves the fold pure.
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
	failures: SourceFailure[],
): void {
	const frame = frames.pop();

	if (frame === undefined) {
		failures.push(refusal('unexpected-close', close.span));
		return;
	}

	if (CLOSE_BY_OPEN.get(frame.open.lexeme) !== close.lexeme) {
		failures.push(refusal('delimiter-mismatch', close.span));
	}

	refuseDangling(pending, failures);

	const dotted = isDotWellPlaced(frame);

	if (frame.dotToken !== null && !frame.spoiled && !dotted) {
		failures.push(refusal('misplaced-dot', frame.dotToken.span));
	}

	placeDatum(roots, frames, foldFrame(frame, close, dotted), frame.prefixes);

	// WHY: a discard among the adopted prefixes STOPS the cascade, so any prefix
	// outside it is still waiting and must go back on the stack. Without this
	// `#;#;(a)(b) c` keeps `(b)` — the outer marker dies with the frame instead
	// of taking the next datum. `applyPending` pops from the end, so what is left
	// is the outer prefixes in their original order. It runs AFTER
	// `refuseDangling`, which clears only what was waiting INSIDE this frame.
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
 * THE RULE IS STATED in `data-model.md` § A wrap cascades and a discard stops
 * (human ruling 2026-09-18). No datum the suite places forces it — an
 * independent wrap stack beside a discard COUNTER satisfies every test that
 * places one, since discarding is idempotent and order-free — but a dot reached
 * while prefixes wait spends them in stack order ({@link markDotted}), and the
 * `exceptions — a dot reached while a prefix waits` tests tell the two apart.
 * What recommends the shared stack is that it is the minimal extension of the
 * mechanism already here, and that it lands on R7RS's answer: `('#;a b)` reads
 * as `(quote b)`, the prefix skipping the commented datum the way R7RS treats a
 * datum comment as atmosphere.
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
 * One `unclosed-list` per frame still open when the tokens ran out. Each failure
 * spans its own open delimiter ALONE, copied from the token — this stage reads
 * no characters and has no position for the end of the source.
 *
 * THERE IS NO REVERSAL HERE AND NONE IS MISSING. Frames are pushed outermost
 * first, so a stack never popped on this path already holds them at ascending
 * offsets and this loop keeps that; `(((` reports 0, 1, 2. Reaching for a
 * reversal would invert correct output, and {@link orderFailures} would then
 * put it back — the sort is what guarantees the published order, so a reversal
 * here would be wrong AND invisible.
 */
function unwindOpenFrames(
	frames: readonly Frame[],
	failures: SourceFailure[],
): void {
	for (const frame of frames) {
		failures.push(refusal('unclosed-list', frame.open.span));
	}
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
 * an ancestor of an earlier one and siblings are disjoint, so walked BACKWARDS
 * the first record to reach an offset is its deepest cover, and
 * {@link indexByOffset} needs no depth comparison to know it.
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
 *
 * EACH SLOT IS PAINTED ONCE, which is what keeps the index linear in the
 * source's length at any nesting depth. Painting every written span whole in
 * pre-order — last write wins — gets the same answer, but a list's head pair
 * spans everything inside it, so that costs depth × length: 1.8 s at 4000 deep
 * around a million characters [measured 2026-11-13, before this change].
 * Instead the walk runs BACKWARDS, deepest cover first, and a slot already
 * painted is never painted again — first write wins, which in reverse
 * pre-order is the same deepest cover.
 *
 * `skipTo` is what stops a record re-scanning what its descendants painted:
 * once a record's span is full, `skipTo[start]` holds its end, and a later
 * ancestor's scan landing there jumps straight past it. An entry is written
 * only after every slot it skips is painted, so a jump never passes an empty
 * slot. And because written spans nest or are disjoint (`data-model.md` §
 * Invariants, containment), every slot a scan reaches WITHOUT jumping is still
 * empty, so the paint needs no emptiness check of its own: each slot is painted
 * once and each record is jumped over at most once, by its nearest written
 * ancestor. A `Uint32Array`, because 0 can mean unset —
 * an end is never 0 for a span worth skipping — and it is internal: only
 * `paths` is published, still dense.
 */
function indexByOffset(
	walk: readonly PathEntry[],
	sourceLength: number,
): PathsByOffset {
	const paths: (DatumPath | undefined)[] = Array.from({
		length: sourceLength,
	});
	const skipTo = new Uint32Array(sourceLength);

	for (const [path, located] of walk.toReversed()) {
		if (!located.written) {
			continue;
		}

		const { start, end } = located.span;
		let offset = start;

		while (offset < end) {
			const jump = skipTo[offset];

			if (jump > offset) {
				offset = jump;
				continue;
			}

			paths[offset] = path;
			offset += 1;
		}

		if (end > start) {
			skipTo[start] = end;
		}
	}

	return paths;
}

/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/** Where the next record goes: the innermost open frame, or the top level. */
function placeInto(roots: Located[], frames: Frame[]): Located[] {
	return frames.at(-1)?.elements ?? roots;
}

/** One refusal, frozen where it is made, carrying a span this stage was handed. */
function refusal(
	cause: SourceFailure['cause'],
	span: SourceSpan,
): SourceFailure {
	return Object.freeze({ cause, span });
}

/**
 * The published failure order: by span start, then by span end.
 *
 * THE FOLD DOES NOT FIND FAULTS IN SOURCE ORDER and cannot be made to. A
 * `misplaced-dot` is reported at its frame's CLOSE although its span sits back
 * at the dot, and every `unclosed-list` is discovered after the last token of
 * all. `(a . ) )` finds the stray close first and must publish the dot first.
 *
 * Sorting is stable, so two faults at the same span keep the order the fold
 * found them in. Merging this list with lexing's is SETTLE's, in `read.ts`, and
 * the tie-break it owes — lexing's before building's — cannot be spelled here,
 * where no lexical failure is in scope [read: `DOCS.md` § Execution phases,
 * Settle].
 */
function orderFailures(
	failures: readonly SourceFailure[],
): readonly SourceFailure[] {
	return failures.toSorted(
		(left, right) =>
			left.span.start - right.span.start || left.span.end - right.span.end,
	);
}

/**
 * Whether a frame's dot earned the tail it asked for. A DOT IS WELL PLACED ONLY
 * WHEN EXACTLY ONE SEXP FOLLOWS IT, AT LEAST ONE PRECEDES IT, AND NO PREFIX WAS
 * WAITING AT IT.
 *
 * Anything else is a `.` where a dotted tail cannot go — `(a . )` with nothing
 * after, `(. a)` and `( . )` with nothing before, `(a . b c)` with more than one
 * after, and a second dot or one a prefix was waiting at, either of which
 * spoils the frame outright ({@link markDotted}). That is what
 * `'misplaced-dot'` MEANS [read: `../lib/lexing/types.ts` § SourceFailureCause —
 * "THE DEFINITION GOVERNS, NOT THE LIST"], and the peer applies the same
 * predicate for the same reason (`skimming/skim-cons.ts` § closeCells).
 *
 * `(a . b c)` REFUSES rather than migrating the dot to `(a b . c)`, which would
 * silently publish a structure the learner did not write. This module could
 * afford the migration, since it discards its datums whenever a failure is
 * recorded, but a uniform rule is not worth trading for a saved branch.
 *
 * A REFUSED FRAME FOLDS PROPER, uniformly across all six sources. The dot is
 * never a node and never has a span, well placed or not, so a refusal never
 * shifts a sibling's path.
 */
function isDotWellPlaced(frame: Frame): boolean {
	return (
		frame.dotToken !== null &&
		!frame.spoiled &&
		frame.dotAt >= 1 &&
		frame.elements.length === frame.dotAt + 1
	);
}

/**
 * Fold a frame into one record. A DOTTED frame's last element is the tail the
 * fold starts from; a proper one starts from a synthesized terminator,
 * zero-width at the end of the last element. That is the only difference between
 * the two, which is why there is one fold and not two — a second helper for the
 * dotted case could pass this cluster's tests by dispatching on element count
 * and would silently drop the tail past three.
 *
 * `dotted` is HANDED IN rather than read off the frame, because a frame holding
 * a dot is not the same thing as a frame that earned one: a refused dot folds
 * proper, and {@link isDotWellPlaced} is what decides. Taking the verdict as an
 * argument keeps this function pure.
 *
 * The cell that comes back is then RE-MARKED as the frame's head pair: written,
 * spanning the open delimiter through the close. An empty frame folds to its
 * seed, so the same line gives `()` its two characters and its written mark.
 */
function foldFrame(frame: Frame, close: Token, dotted: boolean): Located {
	const folded = dotted
		? foldFromTail(frame.elements.slice(0, -1), dottedSeed(frame))
		: foldFromTail(frame.elements, properSeed(frame));

	return locate(
		folded.datum,
		spanFrom(frame.open.span, close.span),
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

	return synthesizeTerminator(last?.span ?? frame.open.span);
}

/**
 * A dotted frame's seed: its own last element's record, span and mark UNTOUCHED.
 * That is what makes `(1 . ())`'s written `()` keep its own two characters at
 * `$.0.1` where `(1)`'s synthesized terminator is zero-width at 2 — the same
 * path, the same `null`, and the reason no side table keyed on the datum can
 * serve.
 *
 * The fallback is UNREACHABLE by construction and kept for the type alone: a
 * well-placed dot needs at least one element before it and exactly one after,
 * so a frame that folds dotted holds two elements at minimum.
 */
function dottedSeed(frame: Frame): Located {
	return frame.elements.at(-1) ?? synthesizeTerminator(frame.open.span);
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
 * One open delimiter the fold is still collecting into.
 *
 * THE DOT IS HELD AS ITS TOKEN, not as a flag. Three separate things need it at
 * close and none can be recovered from a boolean: the failure's SPAN is the
 * dot's own, `dotAt` says whether anything preceded it, and `elements.length`
 * against `dotAt` says whether exactly one thing followed. `dotToken` is the
 * frame's FIRST dot — one still to be judged, or one already refused where it
 * stood because a prefix was waiting at it, which took the slot so that every
 * later dot is refused. `spoiled` records that a dot in the frame was already
 * refused where it stood — a SECOND dot, or one a prefix was waiting at — so the
 * close stays silent about a dot that was already reported.
 *
 * All four are PER FRAME rather than single values on the fold, because nested
 * dotted structures like `(1 . (2 . 3))` have two frames open at once and each
 * needs its own answer.
 *
 * `open` is the whole token, not just its span: an unclosed frame points at the
 * delimiter that opened it, the head pair it folds to takes that delimiter's
 * start, AND a mismatched close is detected by comparing the two LEXEMES.
 */
type Frame = {
	elements: Located[];
	dotToken: Token | null;
	dotAt: number;
	spoiled: boolean;
	prefixes: Pending[];
	open: Token;
};

/**
 * One prefix waiting for the datum it sits in front of. Five forms, two
 * behaviours: the four abbreviations WRAP what they take into a two-element
 * list, and `#;` DISCARDS it.
 *
 * BOTH CARRY THEIR TOKEN'S SPAN, for two different reasons. A wrap needs it to
 * LOCATE what it builds: the minted symbol has no source text of its own, so the
 * prefix character's span is the only thing it can be located by, and the pair
 * the wrap creates starts there too. A discard builds nothing and needs it only
 * to REFUSE — a `#;` with nothing after it is a `dangling-prefix` like any other
 * of the five, and a failure without a span could not be reported at all.
 */
type Pending =
	| {
			readonly kind: 'wrap';
			readonly expansion: string;
			readonly span: SourceSpan;
	  }
	| { readonly kind: 'discard'; readonly span: SourceSpan };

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
