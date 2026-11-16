// cspell:ignore skimming scheming sexp sexps

/**
 * @file The skimmer's public entry point — a whole Scheme source string in, the
 * nested arrays it draws as out, plus everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports.
 *
 * It folds the LEXICAL tier's tokens directly. It does not call `reading/` and
 * does not hold a datum: the reader's cons cells and this module's element
 * arrays are two pictures of one source, and converting between them would make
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
 * Structure: DOCS.md § Data flow.
 */

import scan from '../lib/lexing/scan.js';
import type { SourceFailure, SourceSpan, Token } from '../lib/lexing/types.js';

import type { Sexp, SkimResult, SpansByPath } from './types.js';

/**
 * Skim a whole source string into the sequence of forms it contains.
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
 * DIVERGES FROM `reading/` DELIBERATELY, in four places, each documented on the
 * type it affects: a form is an element array rather than a chain of cons
 * cells; a leaf is the verbatim source slice rather than a classified lexeme;
 * `.` is an ordinary leaf rather than a dotted tail; and an abbreviation keeps
 * the character that was typed rather than expanding to a symbol, so `'x` is
 * `["'", 'x']` and not `['quote', 'x']`.
 */
export default function skim(source: string): SkimResult {
	if (typeof source !== 'string') {
		throw new TypeError('skim: source must be a string');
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
 * The structural stage: a token sequence folded into sexps, with every sexp's
 * path and span recorded as it goes, and every structural refusal beside them.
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
	readonly tree: SkimResult['tree'];
	readonly spans: SpansByPath;
	readonly failures: readonly SourceFailure[];
} {
	const spans = Object.create(null) as Record<string, SourceSpan>;
	const root: Frame = {
		elements: [],
		open: null,
		path: '$',
		prefixes: [],
		reach: null,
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
	 */
	function place(sexp: Sexp, span: SourceSpan, subtree?: string): void {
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
		let cursor = `${frame.path}.${frame.elements.length}`;

		for (const prefix of prefixes) {
			spans[cursor] = freezeSpan({
				...prefix.span,
				end: span.end,
				endPosition: span.endPosition,
			});
			spans[`${cursor}.0`] = freezeSpan(prefix.span);
			cursor = `${cursor}.1`;
		}

		spans[cursor] = freezeSpan(span);
		frame.reach = span;

		let value = sexp;

		for (const prefix of prefixes.toReversed()) {
			value = Object.freeze([lexemeOf(prefix), value]);
		}

		frame.elements.push(value);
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
	 * Record one `dangling-prefix` per prefix form left with nothing to attach
	 * to, and discard them. Named for the condition rather than for quote, so a
	 * dangling `,@` is not reported as a dangling quote.
	 */
	function refuseDangling(): void {
		for (const token of pending) {
			structural.push({ cause: 'dangling-prefix', span: token.span });
		}

		pending.length = 0;
	}

	/**
	 * Complete one frame the fold is finished with: refuse every prefix still
	 * waiting inside it, push back the prefixes it captured at open, and place
	 * its form under them, so what the form does not spend waits again in the
	 * parent. A close and the end-of-tokens unwind share it, so a frame left
	 * open is completed as its close would complete it.
	 */
	function completeFrame(frame: OpenFrame, span: SourceSpan): void {
		refuseDangling();
		pending.push(...frame.prefixes);
		place(Object.freeze(frame.elements), span, frame.path);
	}

	/**
	 * Answer one close delimiter: refuse it, or pop the frame it closes and
	 * complete it.
	 *
	 * COMPLETING A FRAME is three steps, in this order: every prefix still
	 * waiting inside it is refused as `'dangling-prefix'`; the prefixes it
	 * captured at open go back on the stack; and its form is placed under them,
	 * so what the form did not spend waits again in the parent. THE
	 * END-OF-TOKENS UNWIND COMPLETES EACH OPEN FRAME THROUGH THE SAME STEPS, and
	 * then refuses what is left at the top level — so in `(#;#;(a` the marker the
	 * completed `(a` left over is refused, not carried up to discard the outer
	 * frame [read: `./README.md` § Edge cases (the refusal map) — "A branch left
	 * open is completed as its close would complete it"].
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
			// `#;(1 2)` discards the `1`. Its path carries one `.1` step per
			// captured prefix, so every path minted under it during the fold is
			// already inside the wrappers that close over it.
			const prefixes = pending.splice(0);

			stack.push({
				elements: [],
				reach: null,
				open: token,
				path: `${frame.path}.${frame.elements.length}${'.1'.repeat(prefixes.length)}`,
				prefixes,
			});
		} else if (token.kind === 'close') {
			closeFrame(token);
		} else if (token.kind === 'abbreviation' || token.kind === DATUM_COMMENT) {
			pending.push(token);
		} else {
			place(lexemeOf(token), token.span);
		}
	}

	// Every frame still open records its own refusal and is THEN placed anyway.
	// That last clause is what makes the mode lenient: a half-typed program still
	// draws. Unwinding reaches the innermost open first, so source order is
	// restored at the merge in `skim` rather than here.
	for (let frame = stack.pop(); frame !== undefined; frame = stack.pop()) {
		const { open, reach } = frame;

		// Spans the open delimiter ALONE. This module never re-reads the source,
		// so it has no position for the end of it.
		structural.push({ cause: 'unclosed-list', span: open.span });
		completeFrame(
			frame,
			reach === null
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
		spans: Object.freeze(spans) as SpansByPath,
		failures: structural,
	};
}

/* eslint-enable functional/immutable-data -- scoped mutation confined to the block above */

/**
 * One branch of the fold: the elements placed into it so far, the delimiter
 * that opened it, and its own path. The root frame has no delimiter -- it is the
 * source, not a form in it -- and is never on the frame stack.
 */
type Frame = {
	elements: Sexp[];
	open: Token | null;
	path: string;
	/**
	 * The prefixes — abbreviations and datum comments, in the order written —
	 * waiting when this frame opened. They resolve against the frame's form when
	 * it completes, and what the form does not spend goes back on the stack.
	 */
	prefixes: readonly Token[];
	/**
	 * The span of the last sexp placed in this frame, or `null` while it is
	 * empty. It is what an unclosed branch's own span reaches to, since there is
	 * no close delimiter to end it.
	 */
	reach: SourceSpan | null;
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
