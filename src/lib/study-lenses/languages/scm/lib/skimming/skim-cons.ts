// cspell:ignore skimming scheming sexp sexps

/**
 * @file The cons surface's public entry point — a whole Scheme source string in,
 * the pairs it draws as out, plus everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports. Its sibling `./skim.ts` publishes the same source as element
 * arrays; the two share a posture and not a shape, and `./types.ts` § The cons
 * projection says which is which.
 *
 * It folds the LEXICAL tier's tokens directly. It does not call `../reading/`
 * and does not hold a datum: the reader's cons cells carry classified atoms and
 * this module's carry verbatim lexemes, and converting between them would make
 * one of the two the real answer.
 *
 * It slices the source itself rather than reading `Token.lexeme`, which for a
 * string token is the decoded text with its quotes stripped. A leaf must be the
 * characters that were typed, so the span is the authority and the lexeme is
 * never read — not even for a delimiter.
 *
 * Total: it always reaches the end of the token sequence. A structural fault is
 * recorded and the fold continues, so a caller sees every independent problem
 * rather than one at a time, and keeps the tree built around them.
 *
 * ITS FOLD IS A SECOND COPY of `./skim.ts`'s, not a shared one. The two differ
 * at five points — the cursor formula, the abbreviation wrapper's shape, what a
 * frame close produces, the dot, and where structural spans are minted — so a
 * shared fold would branch at every interesting site inside the subtlest code
 * in the module. Keeping them apart also means a change at one of those points
 * opens one file, and the other's suite stays an untouched proof that its
 * surface did not move.
 * This is recorded duplication, not a claim that it is free: a change to frame,
 * prefix or marker semantics must be made in both files, but for what a dot
 * does, which only this file folds as syntax (DOCS.md § Structural
 * constraints).
 *
 * Structure: DOCS.md § Data flow.
 */

import scan from '../lib/lexing/scan.js';
import type { SourceFailure, SourceSpan, Token } from '../lib/lexing/types.js';

import type { ConsSexp, ConsSpansByPath, SkimConsResult } from './types.js';

/**
 * Skim a whole source string into the cons cells the forms it contains build.
 *
 * @param source - The raw Scheme text, complete.
 * @returns The tree, every sexp's span, and every problem found — in source
 *   order. The tree is present even when the failures are: skimming is LENIENT,
 *   and a half-typed program still draws.
 * @throws {TypeError} If `source` is not a string. A malformed CALL is an
 *   infrastructure fault, and this is the only one the module can meet; every
 *   malformed-source condition is a returned value.
 *
 * @remarks
 * DIVERGES FROM ITS SIBLING `./skim.ts` in three places, each documented on the
 * type it affects: a form is a chain of pairs rather than an element array; `.`
 * is consumed syntax rather than an ordinary leaf, which is what makes
 * `'misplaced-dot'` constructible here; and a path steps by cons slot rather
 * than by element index.
 *
 * DIVERGES FROM `../reading/` in the ways the whole module does: a leaf is the
 * verbatim source slice rather than a classified `{ k, l }` atom, and an
 * abbreviation keeps the character that was typed, so `'x` is `["'", ["x",
 * null]]` and never `(quote x)`.
 */
export default function skimCons(source: string): SkimConsResult {
	if (typeof source !== 'string') {
		throw new TypeError('skimCons: source must be a string');
	}

	const { tokens, failures } = scan(source);
	const folded = fold(source, tokens);
	const merged = orderedFailures(failures, folded.failures);

	return Object.freeze({
		ok: merged.length === 0,
		tree: folded.tree,
		spans: folded.spans,
		failures: Object.freeze(merged.map((failure) => freezeFailure(failure))),
	});
}

/** The token kind of `#;`, which waits on the prefix stack beside abbreviations. */
const DATUM_COMMENT = 'datum-comment';

/** Which close delimiter each open delimiter is answered by. */
const CLOSE_BY_OPEN = new Map([
	['(', ')'],
	['[', ']'],
]);

/**
 * The structural stage: a token sequence folded into cons cells, with every
 * sexp's path and span recorded as it goes, and every structural refusal beside
 * them.
 *
 * TOTAL. It always reaches the end of the token sequence, and every frame left
 * open is recorded AND placed, so a caller sees every independent problem and
 * keeps the tree built around them.
 *
 * Structure: DOCS.md § Execution phases, Fold.
 */
/* eslint-disable functional/immutable-data -- local accumulators, never escape
   until frozen and returned; the same idiom the lexical seam uses */
function fold(
	source: string,
	tokens: readonly Token[],
): {
	readonly tree: SkimConsResult['tree'];
	readonly spans: ConsSpansByPath;
	readonly failures: readonly SourceFailure[];
} {
	const spans = Object.create(null) as Record<string, SourceSpan>;
	const root: Frame = {
		dotAt: 0,
		dotToken: null,
		elements: [],
		elementSpans: [],
		open: null,
		path: '$',
		prefixes: [],
		spoiled: false,
	};
	const stack: OpenFrame[] = [];
	const pending: Token[] = [];
	const structural: SourceFailure[] = [];

	const lexemeOf = (token: Token): string =>
		source.slice(token.span.start, token.span.end);

	function openFrame(): Frame {
		return stack.at(-1) ?? root;
	}

	/**
	 * Where the next sexp placed into a frame goes.
	 *
	 * TWO GRAMMARS IN ONE FUNCTION, and the root is the one that is not a list.
	 * The sequence is a JS array, so its members are addressed by index — `$.0`,
	 * `$.1`, `$.2`. A frame is a cons chain, so its members are addressed by
	 * slot: element `i` is reached by `i` cdrs and then one car.
	 *
	 * It mints the PROPER-list address even inside a frame a dot has already
	 * marked. Which element is the dotted tail is not knowable here — the tail is
	 * the last one, and nothing at placement time knows whether another follows —
	 * so a dotted frame corrects its last element's address once, at close, by
	 * moving that one subtree up a level.
	 */
	function cursorFor(frame: Frame): string {
		if (frame.open === null) {
			return `${frame.path}.${frame.elements.length}`;
		}

		return `${frame.path}${'.1'.repeat(frame.elements.length)}.0`;
	}

	/** A zero-width span at the end of another one. */
	function endOf(span: SourceSpan): SourceSpan {
		return {
			start: span.end,
			end: span.end,
			startPosition: span.endPosition,
			endPosition: span.endPosition,
		};
	}

	/**
	 * Place one sexp in the open frame, after the prefixes waiting on it have
	 * had their turn.
	 *
	 * THE PREFIXES WAIT ON ONE STACK, in the order written, and the sexp spends
	 * it from the top: each abbreviation wraps it and hands the result to the
	 * prefix below, and the first datum comment reached discards it and STOPS,
	 * so whatever lies below keeps waiting for the next sexp — the reader's rule
	 * [read: `../reading/build.ts` § applyPending — "A WRAP CASCADES AND A
	 * DISCARD STOPS"]. `'#;a b` quotes `b`, and `' #; ' a b` spends the inner
	 * quote on the discarded `a` and the outer on `b`. A discarded sexp places
	 * nothing and records no span, and a discarded branch's subtree is dropped.
	 *
	 * A FRAME'S CAPTURED STACK IS ALL OR NOTHING FOR ITS FORM: with a datum
	 * comment anywhere in it the cascade reaches that comment and the form is
	 * discarded, and without one every captured prefix wraps the form. That is
	 * why a frame's path, minted at open with one step per captured prefix, is
	 * right either way — the wrappers it counted all arrive, or the subtree
	 * minted under it is dropped before any later sibling mints at that index.
	 *
	 * The value is built INNER-OUT and the paths are walked OUTER-IN, because a
	 * wrapper's address is only knowable from its parent's index down while its
	 * value is only buildable from the sexp it wraps outward. Two passes over the
	 * abbreviations it takes, never recursion -- the chain's length is the
	 * source's.
	 *
	 * AN ABBREVIATION IS A PROPER TWO-ELEMENT LIST HERE, so one prefix mints four
	 * addresses rather than two: the written head pair, the prefix leaf in its
	 * car, the structural pair in its cdr, and that pair's synthesized
	 * terminator. `'x` is `["'", ["x", null]]`.
	 */
	function place(sexp: ConsSexp, span: SourceSpan, subtree?: string): void {
		const cut = pending.findLastIndex((token) => token.kind === DATUM_COMMENT);

		if (cut !== -1) {
			// The datum comment discards the next sexp COMPLETED, so the decision
			// lands here rather than at the comment. `#;'(1 2)` discards the quoted
			// form and not the apostrophe because the quote, written after the `#;`,
			// sits above it on the stack and is spent on the form first. The cut
			// takes the comment and every abbreviation above it: all of them are
			// spent on the discarded sexp. Nothing is placed and no span is
			// recorded: a discarded sexp leaves no address behind.
			pending.splice(cut);

			// A branch's contents minted their paths as they were placed, before
			// anything knew the branch itself would be discarded. Those keys are
			// now addresses of nothing -- and worse, a later sibling reusing this
			// index inherits them as children it does not have. Drop the subtree.
			dropSubtree(subtree);

			return;
		}

		const prefixes = pending.splice(0);
		const frame = openFrame();

		// The span of the value at nesting level `i`: level `prefixes.length` is
		// the sexp itself, and every level above it starts at its own prefix
		// character and reaches the same end.
		function spanAt(level: number): SourceSpan {
			const prefix = prefixes[level];

			return prefix === undefined
				? span
				: {
						...prefix.span,
						end: span.end,
						endPosition: span.endPosition,
					};
		}

		let cursor = cursorFor(frame);

		for (const [level, prefix] of prefixes.entries()) {
			const inner = spanAt(level + 1);

			spans[cursor] = freezeSpan(spanAt(level));
			spans[`${cursor}.0`] = freezeSpan(prefix.span);
			spans[`${cursor}.1`] = freezeSpan(inner);
			spans[`${cursor}.1.1`] = freezeSpan(endOf(inner));
			cursor = `${cursor}.1.0`;
		}

		spans[cursor] = freezeSpan(span);

		let value = sexp;

		for (const prefix of prefixes.toReversed()) {
			value = Object.freeze([
				lexemeOf(prefix),
				Object.freeze([value, null]) as ConsSexp,
			]) as ConsSexp;
		}

		frame.elements.push(value);
		frame.elementSpans.push(spanAt(0));
	}

	/** Forget every address at or under one path. */
	function dropSubtree(subtree: string | undefined): void {
		if (subtree === undefined) {
			return;
		}

		for (const key of Object.keys(spans)) {
			if (key === subtree || key.startsWith(`${subtree}.`)) {
				delete spans[key];
			}
		}
	}

	/**
	 * Re-address every key at or under one path, to a path one level shallower.
	 *
	 * The ONE correction the fold makes to an address it already minted, and it
	 * is made only for a dotted frame's tail: placed at `P.1…1.0` as a proper
	 * list's last car, it belongs at `P.1…1` as the chain's final cdr.
	 *
	 * EVERY OLD KEY GOES BEFORE ANY NEW ONE ARRIVES, and the two loops are not a
	 * style. The destination is a PREFIX of the source -- `$.0.1` of `$.0.1.0` --
	 * so the ranges overlap and one subtree's new address is another's old one.
	 * Writing as it walked, this moved `(a . (b c))`'s inner `b` onto the very
	 * key holding the inner list's own span, then erased it on reaching it: the
	 * tree was right and one node had no address left [measured: the
	 * `no node goes unlocated` check, which is what found it].
	 */
	function raiseSubtree(from: string, to: string): void {
		const moved: [string, SourceSpan][] = [];

		for (const key of Object.keys(spans)) {
			if (key === from || key.startsWith(`${from}.`)) {
				moved.push([`${to}${key.slice(from.length)}`, spans[key]]);
				delete spans[key];
			}
		}

		for (const [key, span] of moved) {
			spans[key] = span;
		}
	}

	/**
	 * Record one `dangling-prefix` per prefix form left with nothing to attach
	 * to, and discard them. Named for the condition rather than for quote, so a
	 * dangling `,@` is not reported as a dangling quote.
	 */
	function refuseDangling(): void {
		for (const token of pending) {
			refuseDanglingToken(token);
		}

		pending.length = 0;
	}

	/** Record one `dangling-prefix` at the token that had nothing to attach to. */
	function refuseDanglingToken(token: Token): void {
		structural.push({ cause: 'dangling-prefix', span: token.span });
	}

	/**
	 * Answer a `dot` token: mark the open frame, or refuse the dot outright.
	 *
	 * A dot at TOP LEVEL has no frame to make improper and is refused where it
	 * stands. A SECOND dot in one frame is refused at the second — the first has
	 * already been consumed and the frame cannot have two tails — and spoils the
	 * frame, so it folds proper like every other frame a dot went wrong in.
	 *
	 * A DOT REACHED WHILE A PREFIX WAITS is refused where it stands, before any
	 * of that is asked: the next sexp completed was due to the waiting prefixes,
	 * and a `.` is no sexp. Waiting means on the stack when the dot arrives —
	 * what a frame captured when it opened is not waiting inside it, so
	 * `'( . a)` is the plain `(. a)` refusal. The dot SPENDS THE STACK AS A SEXP
	 * WOULD, AND FAILS, the reader's rule [read: `../reading/build.ts`
	 * § markDotted — "it spends the stack as a datum would"]: popped from the
	 * top, each abbreviation is refused as `'dangling-prefix'` and the cascade
	 * goes on; the first datum comment reached is refused the same way and the
	 * cascade STOPS, so whatever lies below it keeps waiting — `#; #; . a b` is
	 * `['b']`, and `' #; . a` still quotes `a`. Inside a frame the dot then takes
	 * the frame's dot slot if it is free and spoils the frame, so the frame
	 * folds proper, its close stays silent, and every later dot is refused where
	 * it stands — never dropped. At top level there is no frame state to touch.
	 */
	function markDotted(token: Token): void {
		const frame = openFrame();

		if (pending.length > 0) {
			for (let top = pending.pop(); top !== undefined; top = pending.pop()) {
				refuseDanglingToken(top);

				if (top.kind === DATUM_COMMENT) {
					break;
				}
			}

			refuseDot(token);

			if (frame.open !== null) {
				frame.dotToken ??= token;
				frame.spoiled = true;
			}

			return;
		}

		if (frame.open === null) {
			refuseDot(token);

			return;
		}

		if (frame.dotToken !== null) {
			refuseDot(token);
			frame.spoiled = true;

			return;
		}

		frame.dotToken = token;
		frame.dotAt = frame.elements.length;
	}

	/** Refuse one `.` that could not become a tail. */
	function refuseDot(token: Token): void {
		structural.push({ cause: 'misplaced-dot', span: token.span });
	}

	/**
	 * Fold one finished frame into a cons chain, mint the addresses of the cells
	 * the source never wrote, and refuse a dot that could not become a tail.
	 *
	 * A DOTTED FRAME DIFFERS FROM A PROPER ONE IN ITS SEED AND NOWHERE ELSE: a
	 * proper frame folds from the empty list, a dotted one from its own last
	 * element [read: `../reading/build.ts` § foldFrame]. One loop serves both,
	 * deliberately — a separate dotted helper can satisfy every dotted test by
	 * dispatching on element count and still drop the tail at four elements.
	 *
	 * A DOT IS WELL PLACED ONLY WHEN EXACTLY ONE SEXP FOLLOWS IT AND AT LEAST ONE
	 * PRECEDES IT. Anything else — `(a . )`, `(. a)`, `(a . b c)`, a second dot —
	 * is a `.` where a dotted tail cannot go, which is what `'misplaced-dot'`
	 * means, and the frame folds PROPER. That is uniform across all four, and
	 * across the two refused where they stand — a dot at top level and a dot a
	 * prefix was waiting at ({@link markDotted}) — so the dot is never a node and
	 * never has a span, well placed or not, and a refusal never shifts a
	 * sibling's address. `../reading/` APPLIES THE SAME PREDICATE to all of these,
	 * with the one difference `./types.ts` § SkimConsResult names. It could
	 * afford to let `(a . b c)` migrate the dot to `(a b . c)` silently, because it
	 * discards its datums whenever a failure is recorded while this module
	 * publishes its tree beside them; it refuses instead, since one rule across
	 * the region is worth more than the saved branch. The two folds agree here;
	 * only their reasons for caring do not transfer, and this one's is the
	 * stronger.
	 */
	function closeCells(frame: Frame): ConsSexp {
		const { dotAt, dotToken, elements, elementSpans, path, spoiled } = frame;
		const dotted =
			dotToken !== null &&
			!spoiled &&
			dotAt >= 1 &&
			elements.length === dotAt + 1;

		if (dotToken !== null && !spoiled && !dotted) {
			refuseDot(dotToken);
		}

		const last = elements.length - 1;

		if (dotted) {
			raiseSubtree(
				`${path}${'.1'.repeat(last)}.0`,
				`${path}${'.1'.repeat(last)}`,
			);
		}

		// The cells the source never wrote. A structural pair spans WHAT IT
		// CONTAINS -- from its own car through the last element -- and the
		// terminator a close delimiter synthesizes is ZERO-WIDTH AT THE END OF ITS
		// SIBLING CAR [read: `./types.ts` § ConsSpansByPath, rules 2 and 3].
		const reach = elementSpans.at(-1);

		if (reach !== undefined) {
			const cells = dotted ? last : elements.length;

			for (let step = 1; step < cells; step += 1) {
				spans[`${path}${'.1'.repeat(step)}`] = freezeSpan({
					...elementSpans[step],
					end: reach.end,
					endPosition: reach.endPosition,
				});
			}

			// An improper chain has no terminator: its last element IS the final
			// cdr. An EMPTY frame has none either -- it folded to the empty list
			// itself, which is the node at `path` and already located by `place`.
			if (!dotted) {
				spans[`${path}${'.1'.repeat(elements.length)}`] = freezeSpan(
					endOf(reach),
				);
			}
		}

		return foldFromTail(
			dotted ? elements.slice(0, -1) : elements,
			dotted ? (elements.at(-1) as ConsSexp) : null,
		);
	}

	/**
	 * Complete one frame the fold is finished with: refuse every prefix still
	 * waiting inside it, push back the prefixes it captured at open, and place
	 * its cells under them, so what the form does not spend waits again in the
	 * parent. A close and the end-of-tokens unwind share it, so a frame left
	 * open is completed as its close would complete it.
	 */
	function completeFrame(frame: OpenFrame, span: SourceSpan): void {
		refuseDangling();
		pending.push(...frame.prefixes);
		place(closeCells(frame), span, frame.path);
	}

	/**
	 * Answer one close delimiter: refuse it, or pop the frame it closes and
	 * complete it.
	 *
	 * COMPLETING A FRAME is three steps, in this order: every prefix still
	 * waiting inside it is refused as `'dangling-prefix'`; the prefixes it
	 * captured at open go back on the stack; and its cells are placed under
	 * them, so what the form did not spend waits again in the parent. THE
	 * END-OF-TOKENS UNWIND COMPLETES EACH OPEN FRAME THROUGH THE SAME STEPS, and
	 * then refuses what is left at the top level — so in `(#;#;(a` the marker the
	 * completed `(a` left over is refused, not carried up to discard the outer
	 * frame [read: `./types.ts` § SkimConsResult — "COMPLETED here as its close
	 * would complete it"].
	 */
	function closeFrame(token: Token): void {
		const frame = stack.pop();

		if (frame === undefined) {
			// A close with no frame to close: recorded, and the token discarded.
			// `)))` yields three.
			structural.push({ cause: 'unexpected-close', span: token.span });

			return;
		}

		const { open } = frame;

		if (CLOSE_BY_OPEN.get(lexemeOf(open)) !== lexemeOf(token)) {
			// A close of the wrong kind CONSUMES the frame, so one typo yields one
			// failure rather than a mismatch plus an unclosed list.
			structural.push({ cause: 'delimiter-mismatch', span: token.span });
		}

		completeFrame(frame, {
			...open.span,
			end: token.span.end,
			endPosition: token.span.endPosition,
		});
	}

	for (const token of tokens) {
		if (token.kind === 'open') {
			const frame = openFrame();

			// The frame CAPTURES the whole pending stack, abbreviations and datum
			// comments alike. It belongs to the branch about to open, not to
			// whatever lands inside it first -- without this `'(1 2)` folds to
			// `[['\'', '1'], '2']`, quoting the head instead of the list, and
			// `#;(1 2)` discards the `1`. Its path carries one `.1.0` step per
			// captured prefix, so every path minted under it during the fold is
			// already inside the wrappers that close over it.
			const prefixes = pending.splice(0);

			stack.push({
				dotAt: 0,
				dotToken: null,
				elements: [],
				elementSpans: [],
				open: token,
				path: `${cursorFor(frame)}${'.1.0'.repeat(prefixes.length)}`,
				prefixes,
				spoiled: false,
			});
		} else if (token.kind === 'close') {
			closeFrame(token);
		} else if (token.kind === 'abbreviation' || token.kind === DATUM_COMMENT) {
			pending.push(token);
		} else if (token.kind === 'dot') {
			markDotted(token);
		} else {
			place(lexemeOf(token), token.span);
		}
	}

	// Every frame still open records its own refusal and is THEN placed anyway.
	// That last clause is what makes the mode lenient: a half-typed program still
	// draws. Unwinding reaches the innermost open first, so source order is
	// restored at the merge in `skimCons` rather than here.
	for (let frame = stack.pop(); frame !== undefined; frame = stack.pop()) {
		const { elementSpans, open } = frame;

		// Spans the open delimiter ALONE. This module never re-reads the source,
		// so it has no position for the end of it.
		structural.push({ cause: 'unclosed-list', span: open.span });

		const reach = elementSpans.at(-1);

		completeFrame(
			frame,
			reach === undefined
				? open.span
				: {
						...open.span,
						end: reach.end,
						endPosition: reach.endPosition,
					},
		);
	}

	// Each frame's completion refused what waited inside it, so only what waits
	// at the top level is left to refuse here: `(#;#;(a` refuses the marker the
	// completed `(a` handed up, rather than discarding the outer frame with it.
	refuseDangling();

	return {
		tree: Object.freeze(root.elements),
		spans: Object.freeze(spans) as unknown as ConsSpansByPath,
		failures: structural,
	};
}

/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/**
 * Fold elements into a chain of pairs, right to left, freezing each cell as it
 * is made. The seed becomes the final `cdr`: the empty list for a proper list,
 * or the dotted tail for an improper one. AN EMPTY FRAME FOLDS TO ITS SEED,
 * which is what makes `()` the empty list rather than an empty cell.
 *
 * Iterative, and that is a constraint rather than a preference: the chain's
 * length is the source's longest list, so a recursive fold would put a call
 * stack ceiling on how many elements a form may have.
 */
function foldFromTail(elements: readonly ConsSexp[], seed: ConsSexp): ConsSexp {
	let tail: ConsSexp = seed;

	for (const car of elements.toReversed()) {
		tail = Object.freeze([car, tail]) as ConsSexp;
	}

	return tail;
}

/**
 * One branch of the fold: the elements placed into it so far, the delimiter
 * that opened it, and its own path. The root frame has no delimiter -- it is the
 * source, not a form in it, and is the one frame a dot can never mark -- and is
 * never on the frame stack.
 */
type Frame = {
	/** How many elements stood in this frame when its first `dot` arrived. */
	dotAt: number;
	/**
	 * The first `dot` token in this frame, which a close either honours or
	 * refuses — or a dot already refused where it stood because a prefix was
	 * waiting at it, which took the slot so that every later dot is refused.
	 */
	dotToken: Token | null;
	elements: ConsSexp[];
	/**
	 * Each placed element's span, in the same order -- what a structural pair
	 * spans, what a terminator sits at the end of, and what an unclosed branch's
	 * own span reaches to, since there is no close delimiter to end it.
	 */
	elementSpans: SourceSpan[];
	open: Token | null;
	path: string;
	/**
	 * The prefixes — abbreviations and datum comments, in the order written —
	 * waiting when this frame opened. They resolve against the frame's form when
	 * it completes, and what the form does not spend goes back on the stack.
	 */
	prefixes: readonly Token[];
	/**
	 * Set by a dot refused where it stands — a SECOND dot, or one a prefix was
	 * waiting at: the frame folds proper whatever its first dot asked, and its
	 * close reports nothing more about it.
	 */
	spoiled: boolean;
};

/**
 * A frame a delimiter opened -- every frame on the stack. The root is kept off
 * it, so a pop that finds nothing IS the close with no frame to close, and no
 * frame popped has to be asked whether it is the root.
 */
type OpenFrame = Frame & { open: Token };

/**
 * Both failure lists in one source order -- by span start.
 *
 * The two are found by different stages, at different times, against different
 * inputs; a consumer sees one list in one order, and this is where that happens.
 *
 * NO TWO FAILURES SHARE A START, so the start alone orders them: every
 * structural failure spans one delimiter, prefix or dot token of its own and
 * each is refused at most once, while no lexical failure starts where such a
 * token does [measured: `./tests/skim-cons.property.test.ts`, "no two failures
 * share a start"]. Were two ever to share one, `toSorted` is stable, so the
 * seam's, which arrive first, would stay first.
 */
function orderedFailures(
	lexical: readonly SourceFailure[],
	structural: readonly SourceFailure[],
): readonly SourceFailure[] {
	return [...lexical, ...structural].toSorted(
		(a, b) => a.span.start - b.span.start,
	);
}

/**
 * A span frozen to the bottom. Its depth is fixed by the type -- two positions,
 * neither of them nested -- which is what makes a recursive freeze safe here
 * and forbidden over the tree.
 */
function freezeSpan(span: SourceSpan): SourceSpan {
	return Object.freeze({
		...span,
		startPosition: Object.freeze({ ...span.startPosition }),
		endPosition: Object.freeze({ ...span.endPosition }),
	});
}

/** A failure frozen to the bottom, span included. */
function freezeFailure(failure: SourceFailure): SourceFailure {
	return Object.freeze({
		cause: failure.cause,
		span: freezeSpan(failure.span),
	});
}
