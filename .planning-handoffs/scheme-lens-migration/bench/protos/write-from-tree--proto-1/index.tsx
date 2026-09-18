/**
 * @file write-from-tree — the source is hidden, the TREE is the prompt.
 *
 * Every other proto in the wave shows the student some Scheme and asks a
 * question about it. This one inverts the arrow: the student sees only the tree
 * `skim()` drew from the hidden source, and types Scheme until their own text
 * skims to the same tree.
 *
 * The whole value is the LIVE DIVERGENCE READOUT. Their half-typed text is
 * failing most of the time — that is the normal state here, not an error — so
 * the surface never says "wrong", it says WHERE the two trees part company and
 * what sits there instead.
 *
 * `difficulty` masks leaves: 0 is transcription (every leaf legible), 100 is
 * skeleton-only synthesis (shape and arity, nothing else). `seed` decides WHICH
 * leaves, stably, so raising the slider only ever masks more.
 *
 * WAVE 2, two changes.
 *
 * 1. BOTH trees are drawn by whichever `View` is chosen — the target and the
 *    student's own live skim, in the same picture, because the entire task is
 *    comparing them and two different pictures cannot be compared. Masked
 *    leaves are handed over as `blanks`; the four comparison statuses are handed
 *    over as `marked`; hover is shared, so pointing at a node in one tree
 *    highlights the same address in the other.
 *
 * 2. PREFIX LENIENCY NOW FOLLOWS THE CARET, not the end of the text. The
 *    previous version only forgave a half-typed leaf when it was the last thing
 *    in the textarea, which meant going back to fix a symbol in the middle —
 *    the single most common edit — painted a hard red divergence on every
 *    keystroke. The caret position is read from the textarea itself and the leaf
 *    containing it is the one allowed to be incomplete.
 *
 * WAVE 3, the frame. Everything above is untouched — the caret window, the
 * comparison, the masking — and everything around it is the shell's now.
 *
 *   · the banner, the meter and the two divergence cards were four surfaces
 *     saying one thing; they are the shell's ONE feedback slot, with the long
 *     explanation behind its `why`;
 *   · the divergence readout names a path, and a path is what `<PathTrail>` is.
 *     It was always trying to be a breadcrumb — `breadcrumb()` in this file drew
 *     one out of arrows — so it is one now, and it is fed a MASKED tree, because
 *     a trail that peeks the lexeme at each crumb would print the hidden answer;
 *   · `difficulty` seeds a named `hidden` knob whose `describe` says what the
 *     two ends of the slider MEAN: 0 is transcription, 100 is synthesis from
 *     shape alone.
 */

import { useEffect, useMemo, useState } from 'react';

import type {
	Projection,
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	SexpSequence,
	SkimResult,
	View,
} from '../../harness/contract.js';
import { makeRandom, walkSexps } from '../../harness/contract.js';
import { Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';

import skimSource from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';

const ID = 'write-from-tree--proto-1';

const EMPTY_SKIM: SkimResult = { ok: true, tree: [], spans: {}, failures: [] };

/** `skim` throws only on a non-string, but the bench must never blank out. */
const safeSkim = (text: string): SkimResult => {
	try {
		return skimSource(text);
	} catch {
		return EMPTY_SKIM;
	}
};

// ─── comparing two trees ──────────────────────────────────────────────────────

type Status = 'ok' | 'typing' | 'missing' | 'wrong';

type Divergence =
	| { readonly kind: 'leaf'; readonly path: string; readonly expected: string; readonly actual: string }
	| { readonly kind: 'shape'; readonly path: string; readonly expected: Sexp; readonly actual: Sexp }
	| { readonly kind: 'extra'; readonly path: string; readonly actual: Sexp };

type Report = {
	readonly statuses: ReadonlyMap<string, Status>;
	readonly divergence: Divergence | null;
	readonly solved: boolean;
	readonly nextPath: string | null;
	readonly matched: number;
	readonly total: number;
};

const rank: Record<Status, number> = { ok: 0, missing: 1, typing: 1, wrong: 2 };

/**
 * Structural deep-equal with two deliberate leniencies, because the student is
 * MID-KEYSTROKE nearly always:
 *   - a target element they have not reached yet is `missing`, never `wrong`;
 *   - a leaf that is a PREFIX of the target leaf is `typing` — but only when it
 *     is the leaf the caret is sitting in, which their own `spans` can prove.
 */
const compareTrees = (
	target: SexpSequence,
	actual: SexpSequence,
	isCaretLeaf: (path: string) => boolean,
): Report => {
	const statuses = new Map<string, Status>();
	let divergence: Divergence | null = null;

	const markAll = (sexp: Sexp, path: string, status: Status): void => {
		statuses.set(path, status);
		if (typeof sexp !== 'string') sexp.forEach((child, index) => markAll(child, path + '.' + index, status));
	};

	const compareSexp = (wanted: Sexp, written: Sexp, path: string): Status => {
		if (typeof wanted === 'string' && typeof written === 'string') {
			if (wanted === written) {
				statuses.set(path, 'ok');
				return 'ok';
			}
			if (wanted.startsWith(written) && isCaretLeaf(path)) {
				statuses.set(path, 'typing');
				return 'typing';
			}
			if (!divergence) divergence = { kind: 'leaf', path, expected: wanted, actual: written };
			statuses.set(path, 'wrong');
			return 'wrong';
		}
		if (typeof wanted !== 'string' && typeof written !== 'string') {
			const status = compareSequence(wanted, written, path);
			statuses.set(path, status);
			return status;
		}
		if (!divergence) divergence = { kind: 'shape', path, expected: wanted, actual: written };
		markAll(wanted, path, 'missing');
		statuses.set(path, 'wrong');
		return 'wrong';
	};

	const compareSequence = (wanted: SexpSequence, written: SexpSequence, path: string): Status => {
		let worst: Status = 'ok';
		wanted.forEach((child, index) => {
			const childPath = path + '.' + index;
			let status: Status;
			if (divergence || index >= written.length) {
				markAll(child, childPath, 'missing');
				status = 'missing';
			} else {
				status = compareSexp(child, written[index]!, childPath);
			}
			if (rank[status] > rank[worst]) worst = status;
		});
		if (!divergence && written.length > wanted.length) {
			divergence = { kind: 'extra', path: path + '.' + wanted.length, actual: written[wanted.length]! };
			worst = 'wrong';
		}
		return worst === 'missing' ? 'typing' : worst;
	};

	const rootStatus = compareSequence(target, actual, '$');

	// The most useful "what now?" is the first sexp not written AT ALL — the
	// enclosing form is `typing` too, and naming it would just point at the
	// parenthesis they already typed.
	let firstMissing: string | null = null;
	let firstTyping: string | null = null;
	let matched = 0;
	let total = 0;
	walkSexps(target, (_sexp, path) => {
		total += 1;
		const status = statuses.get(path);
		if (status === 'ok') matched += 1;
		if (firstMissing === null && status === 'missing') firstMissing = path;
		if (firstTyping === null && status === 'typing') firstTyping = path;
	});

	return {
		statuses,
		divergence,
		solved: rootStatus === 'ok' && divergence === null,
		nextPath: firstMissing ?? firstTyping,
		matched,
		total,
	};
};

// ─── little describers ────────────────────────────────────────────────────────

const describe = (sexp: Sexp): string =>
	typeof sexp === 'string'
		? 'a leaf'
		: sexp.length === 0
			? 'an empty form ()'
			: `a form of ${sexp.length}`;

// `breadcrumb()` used to live here, turning `$.0.2.1` into `1st form → 3rd
// element → 2nd element`. It was one of seven private breadcrumbs across eleven
// protos; `<PathTrail>` is that idea, once, and it is clickable besides.

const flatten = (sexp: Sexp): string =>
	typeof sexp === 'string' ? sexp : '(' + sexp.map(flatten).join(' ') + ')';

// ─── the picture, which this file no longer draws ─────────────────────────────

const NO_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();
const NO_MARKS: ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'> = new Map();
const IGNORE = (): void => {};

/**
 * The four comparison statuses, said in the contract's own four words. `typing`
 * becomes `target` because that is exactly what it is — the node currently being
 * aimed at — and `missing` becomes `dim` because it is not wrong, only unwritten.
 */
const MARK_OF: Record<Status, 'target' | 'right' | 'wrong' | 'dim'> = {
	ok: 'right',
	typing: 'target',
	missing: 'dim',
	wrong: 'wrong',
};

/**
 * THE LENIENCY WINDOW. A leaf may be an incomplete prefix when the caret is
 * inside it — including either edge, so a caret just before or just after the
 * text being extended counts — or when it is the last thing in the box, which
 * keeps plain forward typing lenient across a trailing space.
 *
 * Hoisted out of the component because it is the fix this rewire exists for and
 * it is the one piece of it that can be exercised without a DOM.
 */
export const caretLeafPredicate =
	(mine: SkimResult, typed: string, caret: number) =>
	(path: string): boolean => {
		const span = mine.spans[path];
		if (!span) return false;
		if (span.end === typed.trimEnd().length) return true;
		const at = Math.min(Math.max(caret, 0), typed.length);
		return at >= span.start && at <= span.end;
	};

// ─── crossing to the cons projection ──────────────────────────────────────────
//
// The cons prompt is the better prompt here — `(1 2 3)` as a right-leaning chain
// of three pairs is SICP chapter 2 almost verbatim, and reproducing it from
// source is a genuinely harder ask than reproducing a flat three-child node.
//
// But the crossing costs something, and it is measured rather than guessed: the
// harness re-keys every path an exercise hands down (`blanks`, `marked`,
// `hovered`, `selected`) by SPAN, and this exercise hands its views `spans:
// null` because the source is hidden — a picture given real spans can size a
// masked leaf by the length of the word hiding in it. No spans, no translation,
// so under cons the masks and the four comparison colours are dropped whole.
//
// Dropping the COLOURS is a loss and it is said out loud. Dropping the MASKS
// would be a leak — the hidden leaves would simply be drawn — so the masking is
// done to the tree itself instead, and the picture stays honest either way.

/** What the chosen view will ACTUALLY draw — it keeps its own when it cannot draw the choice. */
const drawnProjection = (view: View | undefined, chosen: Projection): Projection => {
	const draws = view?.projections ?? ['elements'];
	return draws.includes(chosen) ? chosen : draws[0]!;
};

/** A leaf the difficulty is hiding, drawn into the tree rather than signalled beside it. */
const MASK = '▢';

const maskTree = (tree: SexpSequence, masked: ReadonlySet<SexpPath>): SexpSequence => {
	if (masked.size === 0) return tree;
	const step = (sexp: Sexp, path: SexpPath): Sexp =>
		masked.has(path)
			? MASK
			: typeof sexp === 'string'
				? sexp
				: sexp.map((child, index) => step(child, path + '.' + index));
	return tree.map((sexp, index) => step(sexp, '$.' + index));
};


const marksFrom = (
	statuses: ReadonlyMap<string, Status>,
): ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'> => {
	const marks = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
	for (const [path, status] of statuses) {
		if (path === '$') continue;
		marks.set(path, MARK_OF[status]);
	}
	return marks;
};

// ─── the surface ──────────────────────────────────────────────────────────────

const WriteFromTree = ({
	source,
	skim: target,
	difficulty,
	seed,
	views,
	view,
	selectView,
	projection,
	selectProjection,
}: ProtoProperties) => {
	const [typed, setTyped] = useState('');
	const [caret, setCaret] = useState(0);
	const [peeked, setPeeked] = useState<ReadonlySet<string>>(() => new Set<string>());
	const [surrendered, setSurrendered] = useState(false);
	const [hovered, setHovered] = useState<SexpPath | null>(null);
	/**
	 * The harness slider seeds the knob and then hands it over. Masking MORE mid
	 * attempt is fair — the rolls are stable, so nothing already visible moves —
	 * so this deliberately does not reset the attempt.
	 */
	const [maskRatio, setMaskRatio] = useState(difficulty);
	useEffect(() => setMaskRatio(difficulty), [difficulty]);

	// A new target is a new exercise: the old attempt and its peeks mean nothing.
	useEffect(() => {
		setTyped('');
		setCaret(0);
		setPeeked(new Set<string>());
		setSurrendered(false);
		setHovered(null);
	}, [source, seed]);

	const mine = useMemo(() => safeSkim(typed), [typed]);

	// The source is hidden, so a view drawn ON the text cannot be offered — and
	// the target tree is handed over with `source: null` besides.
	const shapeViews = views.filter((candidate) => !candidate.needsSource);
	const drawn = shapeViews.find((candidate) => candidate.id === view?.id) ?? shapeViews[0];
	const Render = drawn?.render;
	const asCons = drawnProjection(drawn, projection ?? 'elements') === 'cons';

	/**
	 * One stable random per target leaf, so raising `difficulty` only ever masks
	 * MORE — a slider that reshuffled the hidden set on every notch would be
	 * unreadable as a gradient.
	 */
	const leafRolls = useMemo(() => {
		const random = makeRandom(seed);
		const rolls = new Map<string, number>();
		walkSexps(target.tree, (sexp, path) => {
			if (typeof sexp === 'string') rolls.set(path, random());
		});
		return rolls;
	}, [target.tree, seed]);

	const threshold = maskRatio / 100;
	const isMasked = (path: string): boolean =>
		!peeked.has(path) && (leafRolls.get(path) ?? 1) < threshold;
	const peek = (path: string): void =>
		setPeeked((previous) => new Set([...previous, path]));

	const caretAt = Math.min(Math.max(caret, 0), typed.length);
	const report = useMemo(
		() => compareTrees(target.tree, mine.tree, caretLeafPredicate(mine, typed, caretAt)),
		[target.tree, mine, typed, caretAt],
	);

	const started = typed.trim().length > 0;
	// An empty target tree is solved by an empty textarea, which teaches nothing —
	// so `)))` and `; note` still demand that the student write something.
	const solved = report.solved && started;
	const leafCount = leafRolls.size;
	const maskedPaths = new Set([...leafRolls.keys()].filter((path) => isMasked(path)));
	const identical = typed === source;

	const divergence = report.divergence;

	const noteCaret = (
		element: HTMLTextAreaElement | null,
	): void => {
		if (!element) return;
		setCaret(element.selectionStart ?? element.value.length);
	};

	/**
	 * THE PROMPT AS IT IS ALLOWED TO BE SEEN. The masked leaves are hidden IN the
	 * tree, not merely signalled beside it, so nothing downstream — a view that
	 * ignores `blanks`, a breadcrumb that peeks a lexeme, a projection that drops
	 * path-keyed channels — can print a leaf the difficulty is withholding.
	 */
	const promptTree = maskTree(target.tree, maskedPaths);

	const nodeAt = (path: string): Sexp | undefined => {
		const steps = path.split('.').slice(1).map(Number);
		let node: Sexp | undefined = target.tree[steps[0]!];
		for (const step of steps.slice(1)) {
			if (node === undefined || typeof node === 'string') return undefined;
			node = node[step];
		}
		return node;
	};

	// The harness translates paths in BOTH directions now — a view draws in its
	// own projection and `withRulings` hands what comes back to this exercise in
	// this exercise's terms. A cell with no counterpart arrives as `null`.

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'range',
			name: 'hidden',
			label: 'hidden leaves',
			min: 0,
			max: 100,
			value: maskRatio,
			describe: (value) =>
				leafCount === 0
					? 'this tree has no leaves to hide'
					: value === 0
						? 'transcription — every leaf legible, you are copying a tree you can read'
						: value >= 100
							? 'synthesis — every leaf withheld, shape and arity are the whole prompt'
							: `${maskedPaths.size} of ${leafCount} leaves withheld — the rest are legible`,
		},
	];

	const onKnob = (name: string, value: KnobValue): void => {
		if (name === 'hidden') setMaskRatio(Number(value));
	};

	const task = `Type Scheme until your text skims to the ${asCons ? 'chain of pairs' : 'tree'} on the left.`;

	const status = (
		<>
			{report.matched}/{report.total} matched
			{leafCount === 0 ? '' : ` · ${maskedPaths.size}/${leafCount} leaves hidden`}
			{peeked.size > 0 ? ` · ${peeked.size} peeked` : ''}
			{asCons ? ' · cons: no colouring' : ''}
			{surrendered ? ' · revealed' : ''}
		</>
	);

	const feedback: Feedback | null = solved
		? {
				tone: 'right',
				message: identical
					? 'Solved — and character-for-character the hidden source.'
					: 'Solved — your text is not the hidden source, and it did not need to be.',
				detail: (
					<>
						<p>
							{identical
								? 'Try it again with different brackets or line breaks: the tree will not budge.'
								: 'Both skim to the same tree, which is the only thing a skim can see.'}
						</p>
						<div className="side-by-side">
							<div>
								<h5>you wrote</h5>
								<pre>{typed}</pre>
							</div>
							<div>
								<h5>the hidden source was</h5>
								<pre>{source}</pre>
							</div>
						</div>
					</>
				),
			}
		: divergence
			? {
					tone: 'wrong',
					message:
						divergence.kind === 'extra'
							? 'One element too many — the tree ends before this.'
							: divergence.kind === 'shape'
								? `You wrote ${describe(divergence.actual)} where the tree wants ${describe(divergence.expected)}.`
								: isMasked(divergence.path)
									? 'That leaf is not the one hiding here.'
									: `You wrote “${divergence.actual}”; the tree wants “${divergence.expected}”.`,
					detail:
						divergence.kind === 'extra' ? (
							<p>
								You have {describe(divergence.actual)} <code>{flatten(divergence.actual)}</code> at
								this address and the tree has nothing there.
							</p>
						) : divergence.kind === 'shape' ? (
							<p>
								You wrote {describe(divergence.actual)} <code>{flatten(divergence.actual)}</code>,
								the tree wants {describe(divergence.expected)}
								{typeof divergence.expected === 'string' ? '' : ' there'}.
							</p>
						) : (
							<p>
								You wrote the leaf <code className="bad">{divergence.actual}</code>, the tree wants{' '}
								{isMasked(divergence.path) ? (
									<>
										<code>{MASK}</code> — a leaf hidden at this difficulty{' '}
										<button type="button" onClick={() => peek(divergence.path)}>
											peek
										</button>
									</>
								) : (
									<code className="good">{divergence.expected}</code>
								)}
								. If you are part-way through retyping it, put the caret back inside it — a prefix
								under the caret counts as in progress, not as wrong.
							</p>
						),
				}
			: !started
				? {
						tone: 'neutral',
						message: 'The picture on the left is the whole prompt — start typing.',
						detail: (
							<p>
								Brackets and whitespace are invisible to a skim. <code>(a b)</code>,{' '}
								<code>[a b]</code> and <code>(a{'\n'}   b)</code> are the same tree — there is no
								formatting to get wrong here, only shape.
							</p>
						),
					}
				: {
						tone: 'progress',
						message: 'On track — nothing you have typed contradicts the tree yet.',
						detail: report.nextPath ? (
							<p>
								Next unwritten piece:{' '}
								<strong>
									{(() => {
										const node = nodeAt(report.nextPath);
										return node === undefined
											? 'something'
											: maskedPaths.has(report.nextPath)
												? 'a leaf, hidden at this difficulty'
												: describe(node);
									})()}
								</strong>
								.
							</p>
						) : undefined,
					};

	return (
		<div className={ID}>
			<style>{STYLE}</style>
			<Exercise
				id={ID}
				task={task}
				status={status}
				view={drawn}
				feedback={feedback}
				knobs={knobs}
				onKnob={onKnob}
				trail={
					/**
					 * THE DIVERGENCE READOUT, AS THE BREADCRUMB IT ALWAYS WAS. It is fed
					 * `promptTree` rather than the target: `PathTrail` peeks the lexeme at
					 * each crumb, and the crumb that matters is exactly the one the
					 * difficulty may be hiding.
					 */
					<PathTrail
						path={divergence?.path ?? report.nextPath ?? null}
						tree={promptTree}
						rootLabel="whole tree"
						onNavigate={(path) => {
							if (path !== null && isMasked(path)) peek(path);
						}}
					/>
				}
				tools={
					<>
						{drawn ? (
							<ViewPicker
								views={views}
								view={drawn}
								selectView={selectView}
								projection={projection ?? 'elements'}
								selectProjection={selectProjection}
								hideSource
							/>
						) : null}
						{!solved && !surrendered && (
							<button type="button" className="tool" onClick={() => setSurrendered(true)}>
								give up and show the source
							</button>
						)}
					</>
				}
				help={
					<div className="help">
						<p>
							Both trees are drawn the same way, which is the only reason they can be compared —
							hover a node and the same address lights up in the other one. The left picture is the
							prompt; the right one is your own text, skimmed again on every keystroke.
						</p>
						<p>
							Brackets and whitespace are invisible to a skim. <code>(a b)</code>, <code>[a b]</code>{' '}
							and <code>(a b)</code> split over two lines are the same tree — there is no formatting
							to get wrong here, only shape. A <code>{MASK}</code> is a leaf the difficulty is
							hiding: click it to peek.
						</p>
						<p>
							Half-typed is the normal state, not an error: a leaf that is a PREFIX of the one the
							tree wants counts as in progress while the caret is inside it. That is why fixing a
							symbol in the middle of what you have written does not paint everything red.
						</p>
						<p>
							Under <strong>cons cells</strong> the same prompt is a chain of pairs — the harder and
							more honest ask, and the SICP chapter 2 exercise almost verbatim. What it cannot carry
							is the colouring: the harness re-keys paths by span to cross between the two answers,
							this exercise withholds spans so that no picture can size a hidden leaf by the length
							of the word in it, and so the four comparison colours are dropped on the way over. The
							hidden leaves are drawn into the tree instead of signalled beside it, so nothing leaks;
							the readout below the picture still names the first divergence either way.
						</p>
					</div>
				}
			>
				<div className="cols">
					<section className="col">
						<h4>the tree to produce</h4>
						<div className="panel">
							{target.tree.length === 0 ? (
								<p className="hollow">
									This source draws NOTHING — an empty tree. Comments and discarded datums leave no
									shape behind, so write something that also vanishes: <code>; a note</code>,{' '}
									<code>#|block|#</code>, or <code>#;(a form)</code>.
								</p>
							) : Render ? (
								<Render
									tree={promptTree}
									spans={null}
									source={null}
									failures={[]}
									mode="full"
									blanks={asCons ? NO_BLANKS : maskedPaths}
									marked={asCons ? NO_MARKS : marksFrom(report.statuses)}
									hovered={hovered}
									selected={null}
									focus={null}
									onHover={setHovered}
									onSelect={(path) => {
										if (path !== null && isMasked(path)) peek(path);
									}}
								/>
							) : (
								<p className="hollow">No tree-only view is installed — add one under harness/views/.</p>
							)}
						</div>
					</section>

					<section className="col">
						<h4>your Scheme</h4>
						<textarea
							spellCheck={false}
							placeholder="( …"
							value={typed}
							onChange={(event) => {
								setTyped(event.target.value);
								noteCaret(event.currentTarget);
							}}
							onSelect={(event) => noteCaret(event.currentTarget)}
							onKeyUp={(event) => noteCaret(event.currentTarget)}
							onClick={(event) => noteCaret(event.currentTarget)}
							onFocus={(event) => noteCaret(event.currentTarget)}
						/>

						<h4>
							what you are producing
							<span className="sub">
								{mine.tree.length} form{mine.tree.length === 1 ? '' : 's'}
								{mine.failures.length > 0
									? ` · ${[...new Set(mine.failures.map((failure) => failure.cause))].join(' · ')} (normal while typing)`
									: ''}
							</span>
						</h4>
						<div className="panel mirror">
							{mine.tree.length === 0 ? (
								<p className="hollow">nothing yet — an empty tree</p>
							) : Render ? (
								/**
								 * SPANS AND SOURCE ARE WITHHELD HERE TOO, and not out of tidiness.
								 * The harness injects the BENCH SOURCE's cons projection into any
								 * view handed real spans and a real source — which, for this panel,
								 * is the hidden answer. Drawn from the tree alone, the mirror can
								 * only ever show what the learner actually typed.
								 */
								<Render
									tree={mine.tree}
									spans={null}
									source={null}
									failures={mine.failures}
									mode="full"
									blanks={NO_BLANKS}
									marked={NO_MARKS}
									hovered={hovered}
									selected={null}
									focus={null}
									onHover={setHovered}
									onSelect={IGNORE}
								/>
							) : (
								<p className="hollow">{mine.tree.map(flatten).join(' ')}</p>
							)}
						</div>
					</section>
				</div>

				{surrendered && !solved && (
					<div className="revealed">
						<h5>revealed — this attempt no longer counts</h5>
						<pre>{source}</pre>
					</div>
				)}
			</Exercise>
		</div>
	);
};

/**
 * WAVE 3: the banner, the meter, the two divergence cards and the picture bar
 * are gone — the shell draws the frame, the feedback and the controls. What is
 * left is the stage: two panels, a textarea, and the reveal.
 */
const STYLE = `
.${ID} { font: 13px/1.55 system-ui, sans-serif; display: flex; flex-direction: column; }
.${ID} h4 { margin: 0 0 .35rem; font-size: 12px; text-transform: uppercase; letter-spacing: .04em;
	opacity: .8; display: flex; gap: .5rem; align-items: baseline; flex-wrap: wrap; }
.${ID} h4 .sub { text-transform: none; letter-spacing: 0; font-weight: 400; opacity: .65;
	font-size: 11px; font-family: ui-monospace, monospace; }
.${ID} h5 { margin: 0 0 .25rem; font-size: 11px; text-transform: uppercase; opacity: .6; }

.${ID} .tool { font: 12px/1 system-ui, sans-serif; padding: .32rem .55rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit; }
.${ID} .tool:hover { border-color: currentColor; }
.${ID} .help p { margin: 0 0 .4rem; max-width: 46rem; }

.${ID} .cols { display: flex; gap: 1rem; align-items: flex-start; flex-wrap: wrap; }
.${ID} .col { flex: 1 1 22rem; min-width: 17rem; display: flex; flex-direction: column; gap: .5rem; }
.${ID} .panel { border: 1px solid #8884; border-radius: 8px; padding: .6rem .7rem; overflow: auto;
	font: 13px/1.5 ui-monospace, monospace; min-height: 3rem; }
.${ID} .panel.mirror { opacity: .9; }
.${ID} .hollow { margin: 0; font: 12px/1.5 system-ui, sans-serif; opacity: .7; }
.${ID} code, .${ID} .hollow code {
	font-family: ui-monospace, monospace; background: #8882; padding: 0 .25em; border-radius: 3px; }

.${ID} textarea { min-height: 7rem; resize: vertical; padding: .55rem .6rem; width: 100%;
	box-sizing: border-box; font: 13px/1.6 ui-monospace, monospace; border: 1px solid #8886;
	border-radius: 8px; background: transparent; color: inherit; }

.${ID} code.bad { color: #e05252; }
.${ID} code.good { color: #2ba676; }
.${ID} button { font: 11px/1 system-ui, sans-serif; padding: .3rem .5rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit; }

.${ID} .side-by-side { display: flex; gap: 1rem; flex-wrap: wrap; }
.${ID} .side-by-side > div { flex: 1 1 14rem; min-width: 12rem; }
.${ID} pre { margin: 0; padding: .5rem .6rem; border: 1px solid #8884; border-radius: 6px;
	font: 12px/1.5 ui-monospace, monospace; white-space: pre-wrap; overflow: auto; }
.${ID} .revealed { margin-top: .6rem; }
`;

const proto: Proto = {
	id: ID,
	label: 'write from the tree',
	blurb:
		'The source is hidden — only its tree is shown, in whichever view you pick. Type Scheme until your text skims to the same tree; your own live tree is drawn beside it in the same picture, and the readout names the first path where the two differ.',
	view: WriteFromTree,
};

export default proto;
