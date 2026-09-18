/**
 * @file stack-scrub — "what am I inside right now", at every offset.
 *
 * Drag the caret through the source (or hover a character) and the column on
 * the right shows the forms that are CURRENTLY OPEN at that offset: outermost
 * at the top, innermost at the bottom, each labelled with its head lexeme and
 * where it opened. That is the left-to-right reading model for Lisp, and it is
 * the mental operation a beginner is actually failing to perform — every other
 * view in the family shows the finished structure, none of them shows the act
 * of reading it.
 *
 * Two things this view refuses to fake:
 *
 * 1. **Open is not the same as covered.** A form is open at caret `k` when the
 *    caret has passed its opener (`span.start < k`) and has NOT yet passed its
 *    closer (`span.end > k`) — except when the form was never closed at all, in
 *    which case it stays open through end of source. `skim` reports that as an
 *    `unclosed-list` failure whose span is the ORPHANED OPENER, so a form is
 *    unclosed exactly when a failure starts where the form starts. This is what
 *    makes `(define (square x) (* x x)` sing: scrub to the end and the column
 *    refuses to empty.
 * 2. **Characters owned by nobody stay owned by nobody.** `indexSource`'s
 *    `owner[]` is `null` over comments and inter-form whitespace; hovering
 *    there reports `null`, never a neighbour's path.
 *
 *    Corrected 2026-09-18, because this file used to add "and text the reader
 *    dropped" to that list and that was measured wrong: in `(a ')` the `'` is
 *    covered by `$.0`'s span, so `owner[3]` is `$.0`, not `null`. Only a
 *    TOP-LEVEL dropped prefix is inert. Reporting `$.0` there is still the
 *    right answer to "what am I inside" — you genuinely are inside that form —
 *    so the strip keeps doing it and marks the character instead: struck
 *    through, meaning *a form covers this text and no sexp is it*.
 *
 * ## The two rulings, and why this view gets the easy version (RULING 1)
 *
 * stack-scrub is the only one of the on-the-source four with a SECOND SURFACE:
 * the frame column is entirely this view's own writing, not a rendering of the
 * learner's characters. So the split is clean and needs no compromise:
 *
 * - the **strip stays verbatim**, always. Not one character is substituted.
 * - the **column expands freely**. With `expandAbbreviations` on, the frame a
 *   `'` opened is headed `quote` — which is not an invention, it is that
 *   frame's actual head leaf read out loud. The frame still shows the literal
 *   `'` as its opener glyph, so the learner can see both at once: this is the
 *   character, that is its name. Sugar frames used to be headed `wraps ⟨list⟩`
 *   because repeating `'` twice said nothing; with the ruling live there is
 *   something to say.
 *
 * And `'x` counting as a frame was never a quirk to apologise for: it IS the
 * branch `["'", x]`, and now it is a frame with a name.
 *
 * RULING 2 gives the column the more interesting half of the lexer's verdict.
 * `kinds` is position-sensitive, so a frame whose head is `define` is drawn as
 * a special form while `(list define)` is not — "you are inside an `if`" is a
 * stronger statement than "you are inside a list whose first element is if",
 * and it is the statement the head position actually licenses.
 *
 * ## `focus` — narrow the WALK, and fold the ancestors rather than hiding them
 *
 * This view's subject is not a shape, it is an act: reading left to right and
 * keeping track of what is open. So `focus` here narrows the act. The strip
 * draws the focused span's characters and the caret travels inside it, which is
 * the literal reading of "draw the focused sexp as its root" for a view whose
 * root is a reading position rather than a node.
 *
 * The part that needed a decision is the column, because at any caret inside a
 * nested form the stack necessarily contains that form's ANCESTORS, and they are
 * outside the focus. Hiding them would be a lie — you genuinely are inside them
 * — and listing them would drown the frames you asked for. So they are FOLDED:
 * one dimmed row saying how many enclosing forms there are, above the frames
 * that belong to the focus. The count is the honest minimum, and the shell's
 * breadcrumb is where the trail back out lives.
 *
 * NOTHING ABOUT THE OPEN-VS-COVERED LOGIC CHANGES. A form is still open at
 * caret `k` when it opened before `k` and has not closed by `k`, and still
 * unclosed exactly when an `unclosed-list` failure starts where it starts. Those
 * are computed from absolute offsets, which narrowing does not touch — so
 * focusing `$.0` of `(define (square x) (* x x)` still refuses to empty the
 * column at the end.
 *
 * A focus on a path this tree does not contain walks the whole source and says
 * so.
 */

import { useEffect, useMemo, useState } from 'react';

import type { LeafKind, View, ViewProperties } from '../contract.js';
import { chainOf, displayLeaf, indexSource, sexpAt } from '../contract.js';
import type { Sexp, SexpPath, SourceSpan } from '../../contract.js';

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

const BLOCK = '█'; // skeleton mode: one identical mark, no lexeme leaks
const SLOT = '▁'; // a blanked path
const MAX_HEAD = 16;

type Frame = {
	readonly path: SexpPath;
	readonly span: SourceSpan;
	readonly head: string; // verbatim head lexeme, or '' when the head is itself a list
	readonly opener: string; // '(' / '[' / the sugar character that opened it
	/** Opened by a prefix rather than a bracket (`'x` is a form in this tree). */
	readonly sugar: boolean;
	readonly arity: number;
	readonly at: number; // which element the caret is in, 1-based; 0 = before the first
	readonly unclosed: boolean;
	readonly blank: boolean;
	readonly mark: string | null;
	/** RULING 2 — what `scan` (plus the head-position rule) calls this frame's head. */
	readonly kind: LeafKind | null;
	/** RULING 1 — the head read out loud, when the frame was opened by a prefix. */
	readonly expanded: string | null;
};

/** Is `path` the root itself or somewhere inside it? `$.1` must not match `$.10`. */
const within = (path: SexpPath | null, root: SexpPath | null): boolean =>
	path !== null && root !== null && (path === root || path.startsWith(root + '.'));

const shorten = (text: string): string =>
	text.length <= MAX_HEAD ? text : text.slice(0, MAX_HEAD - 1) + '…';

const showChar = (char: string): string =>
	char === '\n' ? '␊' : char === '\t' ? '␉' : char;

const StackScrub = ({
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
	/** Skeleton mode promises every leaf an identical mark: no class, no name. */
	const lexical = mode !== 'skeleton';

	const [caret, setCaret] = useState<number | null>(null);
	const [traced, setTraced] = useState<SexpPath | null>(null);

	// A new source invalidates any offset the learner had parked on. So does a
	// new focus: the caret would otherwise stay parked outside the window.
	useEffect(() => {
		setCaret(null);
		setTraced(null);
	}, [source, focus]);

	const index = useMemo(
		() => (source === null || spans === null ? null : indexSource(source, tree, spans)),
		[source, spans, tree],
	);

	const unclosedStarts = useMemo(
		() =>
			new Set(failures.filter((f) => f.cause === 'unclosed-list').map((f) => f.span.start)),
		[failures],
	);

	/**
	 * THE WALK'S WINDOW. Unfocused it is the whole source; focused it is the
	 * focused form's span, and the caret cannot leave it. Offsets stay ABSOLUTE
	 * throughout — every span comparison below is against the real source, so
	 * nothing about open-vs-covered or never-closed changes when the window does.
	 */
	const focusSpan = focus === null || spans === null ? undefined : spans[focus];
	const narrowed = focus !== null && focusSpan !== undefined;
	const stray = focus !== null && focusSpan === undefined;
	const length = source === null ? 0 : source.length;
	const from = narrowed ? Math.max(0, Math.min(focusSpan!.start, length)) : 0;
	const to = narrowed ? Math.max(from, Math.min(focusSpan!.end, length)) : length;

	/**
	 * Where the caret sits before anyone touches it. If something was never
	 * closed, open AT THE END of the window — that is the case worth showing
	 * first. Otherwise open at the deepest character in the window, where the
	 * column is tallest; and when there is no nesting at all, at the end, where
	 * "nothing open" is a finished reading rather than an arbitrary stop.
	 */
	const restingCaret = useMemo(() => {
		if (source === null || index === null) return from;
		/**
		 * "Something was never closed" has to be asked ABOUT THE WINDOW, not about
		 * the file. Measured: focusing `(square x)` inside
		 * `(define (square x) (* x x)` parked the caret at the end of the window
		 * because the enclosing `define` is unclosed — so a perfectly balanced
		 * form opened on a column reading "nothing open in this form". The
		 * unclosed opener has to be inside the window to be the case worth
		 * showing first.
		 */
		const unclosedHere = [...unclosedStarts].some((start) => start >= from && start < to);
		if (unclosedHere) return to;
		let best = from;
		let deepest = 0;
		for (let at = from; at < to; at += 1) {
			const level = index.depth[at] ?? 0;
			if (level > deepest) {
				deepest = level;
				best = at;
			}
		}
		// No nesting in the window at all: rest at the end, where "nothing open"
		// is a finished reading rather than an arbitrary stop.
		return deepest === 0 ? to : Math.min(best + 1, to);
	}, [source, index, unclosedStarts, from, to]);

	const position = Math.max(from, Math.min(caret ?? restingCaret, to));

	const stack = useMemo((): ReadonlyArray<Frame> => {
		if (source === null || spans === null || index === null) return [];

		const open = index.paths.filter((path) => {
			const span = spans[path];
			if (!span) return false;
			if (typeof sexpAt(tree, path) === 'string') return false;
			if (span.start >= position) return false;
			return unclosedStarts.has(span.start) ? true : span.end > position;
		});

		open.sort((left, right) => {
			const a = spans[left]!;
			const b = spans[right]!;
			return a.start - b.start || b.end - a.end || left.length - right.length;
		});

		return open.map((path): Frame => {
			const span = spans[path]!;
			const sexp = sexpAt(tree, path);
			const children: ReadonlyArray<Sexp> = typeof sexp === 'string' || sexp === undefined ? [] : sexp;
			const first = children[0];
			const firstSpan = spans[path + '.0'];
			/**
			 * Quote sugar is a form whose HEAD IS ITS OPENER — `'(1 2)` is
			 * `["'", ["1","2"]]` starting at the `'`. Repeating that character as
			 * both opener and head said nothing, so such a frame used to be
			 * labelled by what it wraps. RULING 1 gives it a better label: the
			 * head read out loud. Falls back to "wraps …" when expansion is off.
			 */
			const opener = source.slice(span.start, span.start + 1) || '(';
			const sugar =
				firstSpan !== undefined && firstSpan.start === span.start && opener !== '(' && opener !== '[';
			const prefix = sugar && firstSpan ? source.slice(firstSpan.start, firstSpan.end) : '';
			const spoken = prefix === '' ? null : displayLeaf(prefix, true);
			const expanded = spoken !== null && spoken !== prefix ? spoken : null;
			const labelled = sugar ? children[1] : first;
			const labelledSpan = spans[path + (sugar ? '.1' : '.0')];
			const head =
				typeof labelled === 'string'
					? labelledSpan
						? source.slice(labelledSpan.start, labelledSpan.end)
						: labelled
					: '';

			let at = 0;
			children.forEach((_, element) => {
				const childSpan = spans[path + '.' + element];
				if (childSpan && childSpan.start < position) at = element + 1;
			});

			let blank = false;
			let mark: string | null = null;
			for (const step of chainOf(path)) {
				if (blanks.has(step)) blank = true;
				const found = marked.get(step);
				if (found) mark = found;
			}

			return {
				path,
				span,
				head,
				opener,
				sugar,
				arity: children.length,
				at,
				unclosed: unclosedStarts.has(span.start),
				blank,
				mark,
				// The head's own path is `<frame>.0` — including for sugar, where
				// the head IS the prefix leaf.
				kind: lexical ? (kinds.get(path + '.0') ?? null) : null,
				expanded,
			};
		});
	}, [source, spans, index, tree, position, unclosedStarts, blanks, marked, lexical, kinds]);

	if (source === null || spans === null || index === null) {
		return (
			<div className="view-stack-scrub">
				<style>{STYLE}</style>
				<p className="aside">
					stack-scrub reads a caret <em>through the text</em>. This tree has no source behind it,
					so there is no left-to-right to walk — pick a view drawn from the tree alone.
				</p>
			</div>
		);
	}

	const innermost = stack[stack.length - 1] ?? null;

	/**
	 * The frames the focus does not own are the focused form's ANCESTORS — you
	 * really are inside them, so they are not dropped; they are folded into one
	 * count. Unfocused, `outer` is empty and `inner` is the whole stack, so every
	 * branch below reads the same as it did before `focus` existed.
	 */
	const outer = narrowed ? stack.filter((frame) => !within(frame.path, focus)) : [];
	const inner = narrowed ? stack.filter((frame) => within(frame.path, focus)) : stack;
	const tracedSpan = traced === null ? undefined : spans[traced];
	const hoveredChain = new Set(hovered === null ? [] : chainOf(hovered));
	const selectedChain = new Set(selected === null ? [] : chainOf(selected));

	const closesNothing =
		position > 0 &&
		failures.some(
			(failure) => failure.cause === 'unexpected-close' && failure.span.start === position - 1,
		);

	const label = (frame: Frame): string => {
		if (frame.blank) return SLOT + SLOT;
		// FIRST, unconditionally: skeleton mode may not leak a lexeme, and every
		// branch below this line returns one.
		if (mode === 'skeleton') return BLOCK;
		// RULING 1 — a prefix-opened frame is headed by its head, said out loud.
		if (frame.sugar && expandAbbreviations && frame.expanded !== null) return frame.expanded;
		if (frame.head !== '') return shorten(frame.head);
		if (frame.arity === 0) return 'empty form';
		return frame.sugar ? 'wraps ⟨list⟩' : '⟨list⟩';
	};

	/**
	 * Text a form's span covers that no sexp IS — see the docstring's correction.
	 * `(a ')` puts the `'` here, where `owner === null` would have found nothing.
	 */
	const droppedAt = (offset: number, owner: SexpPath | null): boolean => {
		if (owner === null || source === null || spans === null) return false;
		const character = source[offset] ?? '';
		if (character.trim() === '') return false;
		if (typeof sexpAt(tree, owner) === 'string') return false;
		const span = spans[owner];
		if (!span) return false;
		if (offset === span.start && '([{'.includes(character)) return false;
		if (offset === span.end - 1 && ')]}'.includes(character)) return false;
		return true;
	};

	/** Has ANY form opened before this offset? `)))` has not, and saying
	 *  "everything you opened is closed" there would be a lie by omission. */
	const anyOpened = index.paths.some((path) => {
		const span = spans[path];
		return span !== undefined && span.start < position && typeof sexpAt(tree, path) !== 'string';
	});

	return (
		<div className="view-stack-scrub" onMouseLeave={() => onHover(null)}>
			<style>{STYLE}</style>

			<div className="split">
				<div className="text-side">
					<pre className="strip">
						{length === 0 || to === from ? (
							<span className="nothing">
								{length === 0 ? '(empty source)' : '(this form covers no characters)'}
							</span>
						) : (
							// The window, never a re-sliced string: offsets stay absolute so
							// every span comparison keeps meaning what it meant.
							Array.from({ length: to - from }, (_, step) => from + step).map((offset) => {
								const char = source[offset] ?? '';
								const owner = index.owner[offset] ?? null;
								let blank = false;
								let mark: string | null = null;
								if (owner !== null) {
									for (const step of chainOf(owner)) {
										if (blanks.has(step)) blank = true;
										const found = marked.get(step);
										if (found) mark = found;
									}
								}
								const glyph = blank
									? SLOT
									: mode === 'skeleton' && char.trim() !== ''
										? BLOCK
										: showChar(char);
								const kind = lexical && owner !== null ? kinds.get(owner) : undefined;
								const classes = [
									'ch',
									offset >= position ? 'future' : 'read',
									owner === null ? 'nobodys' : '',
									droppedAt(offset, owner) ? 'dropped' : '',
									kind !== undefined && kind !== 'unknown' ? `k-${kind}` : '',
									offset === position ? 'at-caret' : '',
									innermost && offset >= innermost.span.start && offset < innermost.span.end
										? 'in-inner'
										: '',
									tracedSpan && offset >= tracedSpan.start && offset < tracedSpan.end
										? 'in-traced'
										: '',
									owner !== null && hoveredChain.has(owner) ? 'lit' : '',
									owner !== null && selectedChain.has(owner) ? 'picked' : '',
									mark ? `mark-${mark}` : '',
									failures.some(
										(f) => f.span.end > f.span.start && offset >= f.span.start && offset < f.span.end,
									)
										? 'failing'
										: '',
								]
									.filter(Boolean)
									.join(' ');
								return (
									<span
										key={offset}
										className={classes}
										onMouseEnter={() => {
											setCaret(offset + 1);
											onHover(owner);
										}}
										onClick={(event) => {
											event.stopPropagation();
											setCaret(offset + 1);
											onSelect(owner);
										}}
									>
										{char === '\n' ? glyph + '\n' : glyph}
									</span>
								);
							})
						)}
						{to > from && position === to && <span className="ch at-caret eof" />}
					</pre>

					<div className="scrub">
						<input
							type="range"
							min={from}
							max={Math.max(to, from + 1)}
							step={1}
							value={position}
							disabled={to === from}
							aria-label="caret offset"
							onChange={(event) => setCaret(Number(event.target.value))}
						/>
						<span className="readout">
							offset <b>{position}</b>/{length} · depth <b>{stack.length}</b>
						</span>
					</div>
				</div>

				<div className="stack-side">
					<p className="heading">
						{inner.length === 0
							? narrowed
								? 'nothing open in this form'
								: 'nothing open'
							: `inside ${inner.length} form${inner.length === 1 ? '' : 's'}`}
					</p>

					{outer.length > 0 && (
						<p
							className="folded"
							title={outer.map((frame) => frame.path).join(' › ')}
						>
							{outer.length} enclosing form{outer.length === 1 ? '' : 's'} outside the focus —
							you are inside {outer.length === 1 ? 'it' : 'them'} too
						</p>
					)}

					<ol className="stack">
						{inner.map((frame, level) => (
							<li
								key={frame.path}
								className={[
									'frame',
									frame.sugar ? 'sugar' : '',
									frame.kind !== null && frame.kind !== 'unknown' ? `k-${frame.kind}` : '',
									frame.unclosed ? 'unclosed' : '',
									hoveredChain.has(frame.path) ? 'lit' : '',
									selected === frame.path ? 'picked' : '',
									frame.mark ? `mark-${frame.mark}` : '',
									level === inner.length - 1 ? 'innermost' : '',
								]
									.filter(Boolean)
									.join(' ')}
								style={{ marginInlineStart: `${Math.min(level, 6) * 10}px` }}
								onMouseEnter={() => {
									setTraced(frame.path);
									onHover(frame.path);
								}}
								onMouseLeave={() => setTraced(null)}
								onClick={(event) => {
									event.stopPropagation();
									onSelect(frame.path);
								}}
								title={
									`${frame.path} — element ${frame.at} of ${frame.arity}` +
									(lexical && frame.kind === 'special-form'
										? ' · a special form: this head is in head position'
										: '') +
									(lexical && frame.sugar && frame.expanded !== null && expandAbbreviations
										? ` · opened by ${frame.opener}, read as ${frame.expanded}`
										: '')
								}
							>
								<span className="opener">{mode === 'skeleton' ? BLOCK : frame.opener}</span>
								<span className="head">{label(frame)}</span>
								<span
									className="where"
									title={`opened at line ${frame.span.startPosition.line}, column ${frame.span.startPosition.column} (columns are 0-based), offset ${frame.span.start}`}
								>
									opened {frame.span.startPosition.line}:{frame.span.startPosition.column}
								</span>
								<span className="slot">
									{frame.at}/{frame.arity}
								</span>
								{frame.unclosed && <span className="never">never closed</span>}
							</li>
						))}
					</ol>

					{inner.length === 0 && (
						<p className="aside">
							{position === from
								? narrowed
									? 'the caret is at the very start of this form — it has not been entered yet.'
									: 'the caret is before the first character — nothing has been opened yet.'
								: narrowed
									? 'this form has closed: at this offset you are back outside it.'
									: anyOpened
										? 'at this offset you are at top level: every form opened so far has also been closed.'
										: 'at this offset you are at top level, and no form has opened yet.'}
						</p>
					)}

					{position === to && inner.length > 0 && (
						<p className="verdict">
							{narrowed ? 'End of this form' : 'End of source'} reached with {inner.length} form
							{inner.length === 1 ? '' : 's'} still open.{' '}
							{inner.filter((frame) => frame.unclosed).length} opener
							{inner.filter((frame) => frame.unclosed).length === 1 ? '' : 's'} never got a
							partner.
						</p>
					)}

					{closesNothing && (
						<p className="verdict">
							That closer closes nothing — the stack was already empty when the reader met it.
						</p>
					)}

					{stray && (
						<p className="aside">
							Focus <code>{focus}</code> is not a path in this tree, so the caret walks the whole
							source.
						</p>
					)}
				</div>
			</div>
		</div>
	);
};

const STYLE = `
.view-stack-scrub { font: 13px/1.55 system-ui, sans-serif; }
.view-stack-scrub .split { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
.view-stack-scrub .text-side { flex: 1 1 320px; min-width: 260px; }
.view-stack-scrub .stack-side { flex: 1 1 260px; min-width: 240px; }

.view-stack-scrub .strip {
	font: 14px/1.8 ui-monospace, monospace;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	margin: 0;
	padding: 10px 12px;
	border: 1px solid #8884;
	border-radius: 8px;
	cursor: text;
}
.view-stack-scrub .ch { position: relative; }
.view-stack-scrub .future { opacity: .34; }
.view-stack-scrub .nobodys { font-style: italic; opacity: .45; }
/* Covered by a form, contained in no sexp — NOT the same as owned by nobody. */
.view-stack-scrub .dropped { text-decoration: line-through; text-decoration-thickness: 1px; }

/* RULING 2 — leaf class from scan, on the strip and on each frame's head. */
.view-stack-scrub .ch.k-special-form { font-weight: 700; }
.view-stack-scrub .ch.k-integer, .view-stack-scrub .ch.k-decimal, .view-stack-scrub .ch.k-boolean { opacity: .62; }
.view-stack-scrub .ch.k-string { opacity: .62; background: color-mix(in srgb, currentColor 8%, transparent); border-radius: 2px; }
.view-stack-scrub .ch.k-abbreviation { font-weight: 700; text-decoration: underline dotted; text-underline-offset: 3px; }
.view-stack-scrub .ch.k-dot { font-weight: 700; }
.view-stack-scrub .frame.k-special-form { border-inline-start-width: 4px; }
.view-stack-scrub .frame.k-special-form .head { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 2px; }
.view-stack-scrub .in-inner { background: color-mix(in srgb, currentColor 12%, transparent); }
.view-stack-scrub .in-traced { box-shadow: inset 0 -2px 0 currentColor; }
.view-stack-scrub .lit { background: #8883; }
.view-stack-scrub .picked { outline: 1px solid #8886; }
.view-stack-scrub .failing { background: color-mix(in srgb, #d55 26%, transparent); }
.view-stack-scrub .mark-target { outline: 1px dashed currentColor; }
.view-stack-scrub .mark-right { background: #2a85; }
.view-stack-scrub .mark-wrong { background: #d555; }
.view-stack-scrub .mark-dim { opacity: .3; }
.view-stack-scrub .at-caret::before {
	content: '';
	position: absolute;
	inset-block: -2px;
	inset-inline-start: -1px;
	width: 2px;
	background: currentColor;
}
.view-stack-scrub .eof { display: inline-block; width: 1px; }
.view-stack-scrub .nothing { opacity: .6; }

.view-stack-scrub .scrub { display: flex; gap: 10px; align-items: center; margin-top: 8px; }
.view-stack-scrub .scrub input { flex: 1 1 auto; accent-color: currentColor; }
.view-stack-scrub .readout { font: 12px/1 ui-monospace, monospace; opacity: .75; white-space: nowrap; }

.view-stack-scrub .heading { margin: 0 0 8px; font-weight: 600; }
.view-stack-scrub .stack { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.view-stack-scrub .frame {
	display: flex;
	gap: 8px;
	align-items: baseline;
	padding: 4px 8px;
	border: 1px solid #8884;
	border-inline-start: 3px solid #8886;
	border-radius: 6px;
	cursor: pointer;
}
.view-stack-scrub .frame.innermost { border-inline-start-color: currentColor; background: #8881; }
.view-stack-scrub .frame:hover, .view-stack-scrub .frame.lit { background: #8882; }
.view-stack-scrub .frame.picked { outline: 1px solid currentColor; }
.view-stack-scrub .frame.unclosed { border-color: #d558; border-inline-start-color: #d55; }
.view-stack-scrub .frame.sugar { border-style: dashed; }
.view-stack-scrub .frame.sugar .opener { font-weight: 700; opacity: 1; }
.view-stack-scrub .opener { font: 15px/1 ui-monospace, monospace; opacity: .75; }
.view-stack-scrub .head { font: 13px/1.3 ui-monospace, monospace; font-weight: 600; }
.view-stack-scrub .where, .view-stack-scrub .slot { font: 11px/1 ui-monospace, monospace; opacity: .6; margin-inline-start: auto; }
.view-stack-scrub .slot { margin-inline-start: 0; }
.view-stack-scrub .never { font: 11px/1 system-ui, sans-serif; color: #d55; }
.view-stack-scrub .verdict {
	margin: 10px 0 0;
	padding: 8px 10px;
	border: 1px dashed #8886;
	border-radius: 6px;
	max-width: 44ch;
}
.view-stack-scrub .aside { opacity: .72; margin: 8px 0 0; max-width: 44ch; }
.view-stack-scrub .aside code { font: 12px/1 ui-monospace, monospace; }

/* focus — the ancestors you are still inside, folded rather than hidden. */
.view-stack-scrub .folded {
	margin: 0 0 8px;
	font: 11px/1.4 system-ui, sans-serif;
	opacity: .6;
	padding: 3px 8px;
	border: 1px dashed #8886;
	border-radius: 6px;
	max-width: 44ch;
}

.view-stack-scrub .legend-stack-scrub ul { margin: 0; padding-inline-start: 1.1rem; max-width: 56ch; }
.view-stack-scrub .legend-stack-scrub li { margin: 0 0 .3rem; }
.view-stack-scrub .legend-stack-scrub code { font: 12px/1 ui-monospace, monospace; }
`;

/**
 * HOW TO READ THIS PICTURE.
 *
 * Two things a reader cannot guess, and both produce a "that's a bug" reaction
 * when they are not said:
 *
 * 1. **The caret lands AFTER the character.** Hovering a `(` sets the caret to
 *    `offset + 1`, so the form that bracket opened is already in the column. Say
 *    "before the character" and the whole column reads one step stale.
 * 2. **"never closed" is not the same as "not closed yet."** The badge is not
 *    inferred from the caret not having reached the closer — it is read off the
 *    `unclosed-list` failure, which means `skim` found no closer at all. A form
 *    still open at the end of the source without the badge simply has more text
 *    to go; a form WITH it never gets one.
 */
const StackScrubLegend = () => (
	<div className="view-stack-scrub legend-stack-scrub">
		<style>{STYLE}</style>
		<ul>
			<li>
				The column is what is <b>open right now</b>: outermost at the top, innermost at the
				bottom. Each frame shows its opener, its head, where it opened and{' '}
				<code>element/arity</code> — which element of that form the caret is in.
			</li>
			<li>
				<b>The caret lands after the character you point at.</b> Touch a <code>(</code> and the
				form it opens is already in the column, because the reader has just passed it.
			</li>
			<li>
				<b>“never closed”</b> means <em>no closer exists anywhere</em> — it is read off the
				failure <code>skim</code> reported, not guessed from the caret. A form open at the end of
				the source <em>without</em> the badge just has more text to come; one <em>with</em> it
				never gets a partner.
			</li>
			<li>
				A dashed frame was opened by a <em>prefix</em>, not a bracket. Struck-through text in the
				strip is covered by a form but is not in the tree; faint italic text is outside every form.
			</li>
		</ul>
	</div>
);

const view: View = {
	id: 'stack-scrub',
	label: 'stack scrub',
	blurb:
		'Drag a caret through the source and watch the column of forms you are currently inside — each named, and marked when it is a special form.',
	needsSource: true,
	render: StackScrub,
	legend: StackScrubLegend,
};

export default view;
