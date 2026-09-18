/**
 * @file Unwrap the source from the inside out — nesting read as a DEPENDENCY
 *       ORDER rather than as a picture.
 *
 * The other protos in this wave all ask the same species of question: *what
 * shape is this text?* They hide one of skim's four parts and have the student
 * rebuild it. This one asks a question skim's parts do not decompose into:
 * *what does the shape OBLIGE?* A branch cannot be finished until the branches
 * written inside it are finished, and that single rule is the whole bridge from
 * "parens are noise" to "parens are a plan".
 *
 * NOT AN EVALUATOR, and it must never look like one. No form here ever produces
 * a value; a resolved form collapses into an opaque pebble that says only "this
 * one is done". The order is a fact about the SKELETON — which is exactly why
 * this can be built on top of `skim`, which by its own README does not know
 * that `define` is special.
 *
 * WHICH IS THE LIE THIS LENS MUST TELL ON ITSELF. Inside-out is true of
 * READING and false of RUNNING: `if` runs one branch, `quote` runs none,
 * `lambda` runs its body later or never. So heads that Scheme treats specially
 * are badged, and the help disclosure says so in as many words. Surfacing the
 * exception is the lesson; hiding it would make this proto teach a falsehood.
 *
 * WAVE 3 RE-FRAME. This proto's own report said it is screenshot-hostile: at
 * rest it is plain monospace source, and beside seven drawings it reads as
 * "nothing here". Three shell regions are the fix, and none of them is a new
 * picture:
 *
 *   - `task`   says what to DO before anything has been clicked. That sentence
 *              used to live in a bordered "one rule" box halfway down a rail,
 *              which is exactly where a first-time reader never looked.
 *   - `status` carries the LINEAR-EXTENSION COUNT throughout. It used to appear
 *              only in the closing banner, so the single most surprising number
 *              this lens computes — SICP's `sum-of-squares` has 16 128 legal
 *              inside-out orders — was visible only to someone who had already
 *              finished. It is the payoff; it now sits on screen from the first
 *              frame.
 *   - `help`   carries the reading-versus-running caveat, disclosed rather than
 *              buried at the bottom of a rail in 11px grey.
 *
 * Deleted with the rail: the progress bar and its count (→ status), the "one
 * rule" box (→ task), the stats chips (→ status), the hover peek (→ PathTrail),
 * both caveat paragraphs (→ help), and the note box (→ the shell's feedback
 * slot, which is transient and never stacks).
 */

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import type {
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	ViewProperties,
} from '../../harness/contract.js';
import { makeRandom, walkSexps } from '../../harness/contract.js';
import { Disclosure, Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';

// ─── The forest of branches ──────────────────────────────────────────────────

/** One bracketed form, plus everything the exercise needs to reason about it. */
type Form = {
	readonly path: SexpPath;
	readonly kids: readonly SexpPath[]; // direct children that are themselves forms
	readonly depth: number;
	readonly head: string; // the first element, as written; '' for `()`
	readonly special: boolean;
	readonly size: number; // forms in this subtree, itself included
};

/**
 * Heads Scheme does NOT treat as "evaluate everything inside, then apply".
 * Deliberately a flat list of written lexemes: `skim` hands back the text as
 * typed, and this lens has no binding environment and wants none.
 *
 * Kept local rather than swapped for the harness's `SPECIAL_FORMS`: that set
 * exists to COLOUR a leaf and includes `not`, `begin` and `else`, which are
 * ordinary applicative heads for this question. The overlap is large and the
 * difference is the whole point, so sharing it would quietly change what this
 * lens claims.
 */
const SPECIAL_HEADS: ReadonlySet<string> = new Set([
	"'", '`', ',', ',@',
	'quote', 'quasiquote', 'unquote', 'unquote-splicing',
	'if', 'cond', 'case', 'and', 'or', 'when', 'unless',
	'define', 'define-values', 'define-syntax', 'define-record-type',
	'lambda', 'λ', 'case-lambda', 'named-lambda',
	'let', 'let*', 'letrec', 'letrec*', 'let-values', 'let*-values',
	'let-syntax', 'letrec-syntax', 'syntax-rules',
	'do', 'delay', 'delay-force', 'make-parameter', 'parameterize', 'guard', 'set!',
]);

type Analysis = {
	readonly forms: ReadonlyMap<SexpPath, Form>;
	readonly order: readonly SexpPath[]; // pre-order; parents before children
	readonly atoms: number;
	readonly maxDepth: number;
	readonly legalOrders: bigint;
};

const analyse = (tree: readonly Sexp[]): Analysis => {
	const forms = new Map<SexpPath, Form>();
	const order: SexpPath[] = [];
	let atoms = 0;
	let maxDepth = 0;

	walkSexps(tree, (sexp, path, depth) => {
		if (typeof sexp === 'string') {
			atoms += 1;
			return;
		}
		if (depth > maxDepth) maxDepth = depth;
		const kids: SexpPath[] = [];
		sexp.forEach((child, index) => {
			if (typeof child !== 'string') kids.push(path + '.' + index);
		});
		const first = sexp[0];
		const head = sexp.length === 0 ? '' : typeof first === 'string' ? first : '(…)';
		order.push(path);
		forms.set(path, { path, kids, depth, head, special: SPECIAL_HEADS.has(head), size: 1 });
	});

	// Subtree sizes, children before parents — `order` is pre-order, so reversed
	// it is an order in which every child has already been counted.
	for (let index = order.length - 1; index >= 0; index -= 1) {
		const form = forms.get(order[index]!)!;
		let size = 1;
		for (const kid of form.kids) size += forms.get(kid)?.size ?? 0;
		forms.set(form.path, { ...form, size });
	}

	// Linear extensions of a forest under "children first": n! / ∏ subtree size.
	// The count of DISTINCT legal unwrappings — the number that makes "Scheme
	// does not promise an order among siblings" a quantity instead of a caveat.
	// Brute-force verified against SICP 1.3 `sum-of-squares`: 10 forms, subtree
	// sizes 5·1·3·1·1 and 5·1·3·1·1, so 10!/225 = 16 128.
	let legalOrders = 1n;
	for (let index = 1n; index <= BigInt(order.length); index += 1n) legalOrders *= index;
	for (const form of forms.values()) legalOrders /= BigInt(form.size);

	return { forms, order, atoms, maxDepth, legalOrders };
};

const readNumber = (value: bigint): string => {
	const digits = value.toString();
	if (digits.length <= 15) return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
	return `${digits[0]}.${digits.slice(1, 3)} × 10^${digits.length - 1}`;
};

// ─── The hint tiers ──────────────────────────────────────────────────────────
// A named choice, not a range. Three states with nothing between them: the old
// 0–100 slider was three 33-wide plateaus wearing a continuum's clothes.

type Tier = 'guided' | 'plain' | 'cold';

const TIERS: ReadonlyArray<{ readonly value: Tier; readonly label: string; readonly says: string }> = [
	{ value: 'guided', label: 'guided', says: 'every form that could finish now is ringed for you' },
	{ value: 'plain', label: 'plain', says: 'no rings — a wrong click is explained' },
	{ value: 'cold', label: 'cold', says: 'no rings, no names on the pebbles, terse refusals' },
];

const tierFor = (difficulty: number): Tier =>
	difficulty <= 33 ? 'guided' : difficulty <= 66 ? 'plain' : 'cold';

// ─── The view ────────────────────────────────────────────────────────────────

type Note = { readonly tone: 'good' | 'bad' | 'flat'; readonly text: string };

const EMPTY_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();

const Unwrap = (properties: ProtoProperties) => {
	const { source, skim, difficulty, seed, views, view, selectView } = properties;
	// Read defensively: the projection axis landed after this proto did.
	const projection = properties.projection ?? 'elements';
	const selectProjection = properties.selectProjection ?? (() => {});

	const { forms, order, atoms, maxDepth, legalOrders } = useMemo(
		() => analyse(skim.tree),
		[skim],
	);

	// The harness's shared slider picks the OPENING tier; the knob then owns it.
	const suggested = tierFor(difficulty);
	const [tier, setTier] = useState<Tier>(suggested);
	const lastSuggested = useRef(suggested);
	if (lastSuggested.current !== suggested) {
		lastSuggested.current = suggested;
		setTier(suggested);
	}

	/** A seed-reproducible legal prefix, so re-rolling drops you mid-unwrapping. */
	const opening = useMemo(() => {
		const random = makeRandom(seed);
		const target = Math.floor(random() * (order.length / 2));
		const done = new Set<SexpPath>();
		const picked: SexpPath[] = [];
		while (picked.length < target) {
			const ready = order.filter(
				(path) => !done.has(path) && forms.get(path)!.kids.every((kid) => done.has(kid)),
			);
			if (ready.length === 0) break;
			const choice = ready[Math.floor(random() * ready.length)]!;
			done.add(choice);
			picked.push(choice);
		}
		return picked as readonly SexpPath[];
	}, [forms, order, seed]);

	const [resolved, setResolved] = useState<readonly SexpPath[]>(opening);
	const [note, setNote] = useState<Note | null>(null);
	const [hover, setHover] = useState<SexpPath | null>(null);
	const [pinned, setPinned] = useState<SexpPath | null>(null);
	const [playing, setPlaying] = useState(false);

	// Source or seed changed under us: start the exercise over.
	const lastOpening = useRef(opening);
	if (lastOpening.current !== opening) {
		lastOpening.current = opening;
		setResolved(opening);
		setNote(null);
		setPinned(null);
		setPlaying(false);
	}

	const done = useMemo(() => new Set(resolved), [resolved]);
	const isReady = (path: SexpPath) =>
		!done.has(path) && (forms.get(path)?.kids ?? []).every((kid) => done.has(kid));
	const ready = order.filter(isReady);
	const finished = order.length > 0 && resolved.length === order.length;

	const unwrap = (path: SexpPath) => {
		const form = forms.get(path);
		if (!form) return;
		setResolved((previous) => [...previous, path]);
		setNote(
			form.special
				? {
						tone: 'flat',
						text: `${form.head} is a SPECIAL FORM. Inside-out is how you READ it; at run time Scheme does not simply finish everything written inside it first.`,
					}
				: {
						tone: 'good',
						text: `${form.head || '()'} had nothing open inside it, so it could finish.`,
					},
		);
	};

	const refuse = (path: SexpPath) => {
		const form = forms.get(path)!;
		const closedInside = form.kids
			.filter((kid) => done.has(kid))
			.reduce((total, kid) => total + (forms.get(kid)?.size ?? 0), 0);
		const openInside = form.size - 1 - closedInside;
		setNote(
			tier === 'cold'
				? { tone: 'bad', text: 'Not yet. Something inside it is still open.' }
				: {
						tone: 'bad',
						text: `Not yet — ${form.head || '()'} still has ${openInside} form${openInside === 1 ? '' : 's'} open inside it. A form cannot finish before its own contents do.`,
					},
		);
	};

	const clickSexp = (sexp: Sexp, path: SexpPath) => {
		if (typeof sexp === 'string') {
			setPinned(path);
			setNote({
				tone: 'flat',
				text: `${source.slice(skim.spans[path]?.start ?? 0, skim.spans[path]?.end ?? 0) || sexp} is an atom. It has no inside — it is already as finished as it gets.`,
			});
			return;
		}
		setPinned(path);
		if (isReady(path)) unwrap(path);
		else refuse(path);
	};

	// Autoplay picks RANDOMLY among the ready forms, on purpose: watch it twice
	// and it walks a different legal order. That is the argument-order lesson.
	useEffect(() => {
		if (!playing) return undefined;
		if (finished || order.length === 0) {
			setPlaying(false);
			return undefined;
		}
		const timer = setTimeout(() => {
			const options = order.filter(isReady);
			const choice = options[Math.floor(Math.random() * options.length)];
			if (choice) unwrap(choice);
			else setPlaying(false);
		}, 520);
		return () => clearTimeout(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [playing, resolved, order, finished]);

	// ── drawing the source, with resolved forms swallowed ──────────────────────

	const rank = useMemo(() => new Map(resolved.map((path, index) => [path, index])), [resolved]);

	const drawSexp = (sexp: Sexp, path: SexpPath): ReactNode => {
		const span = skim.spans[path];

		if (rank.has(path)) {
			const form = forms.get(path)!;
			return (
				<span
					className={'pebble' + (form.special ? ' special' : '')}
					title={`${path} — ${span ? source.slice(span.start, span.end) : ''}`}
				>
					<b>{tier === 'cold' ? '·' : form.head.slice(0, 12) || '()'}</b>
					<i>{rank.get(path)! + 1}</i>
				</span>
			);
		}

		if (typeof sexp === 'string') {
			return (
				<span
					className="atom"
					onClick={(event) => {
						event.stopPropagation();
						clickSexp(sexp, path);
					}}
					onMouseOver={(event) => {
						event.stopPropagation();
						setHover(path);
					}}
				>
					{span ? source.slice(span.start, span.end) : sexp}
				</span>
			);
		}

		const pieces: ReactNode[] = [];
		if (!span) {
			sexp.forEach((child, index) => {
				if (index > 0) pieces.push(<span key={'g' + index}> </span>);
				pieces.push(<Fragment key={index}>{drawSexp(child, path + '.' + index)}</Fragment>);
			});
		} else {
			let cursor = span.start;
			sexp.forEach((child, index) => {
				const childPath = path + '.' + index;
				const childSpan = skim.spans[childPath];
				if (childSpan) {
					if (childSpan.start > cursor) {
						pieces.push(
							<span className="gap" key={'g' + index}>
								{source.slice(cursor, childSpan.start)}
							</span>,
						);
					}
					cursor = Math.max(cursor, childSpan.end);
				}
				pieces.push(<Fragment key={index}>{drawSexp(child, childPath)}</Fragment>);
			});
			if (cursor < span.end) {
				pieces.push(
					<span className="gap" key="tail">
						{source.slice(cursor, span.end)}
					</span>,
				);
			}
		}

		const readyNow = isReady(path);
		return (
			<span
				className={
					'form' +
					(readyNow ? ' is-ready' : '') +
					(tier === 'guided' && readyNow ? ' hinted' : '') +
					(hover === path ? ' hovered' : '') +
					(pinned === path ? ' pinned' : '')
				}
				onClick={(event) => {
					event.stopPropagation();
					clickSexp(sexp, path);
				}}
				onMouseOver={(event) => {
					event.stopPropagation();
					setHover(path);
				}}
			>
				{pieces}
			</span>
		);
	};

	const drawSequence = (): ReactNode[] => {
		const pieces: ReactNode[] = [];
		let cursor = 0;
		skim.tree.forEach((sexp, index) => {
			const path = '$.' + index;
			const span = skim.spans[path];
			if (span) {
				if (span.start > cursor) {
					pieces.push(
						<span className="gap" key={'g' + index}>
							{source.slice(cursor, span.start)}
						</span>,
					);
				}
				cursor = Math.max(cursor, span.end);
			}
			pieces.push(<Fragment key={index}>{drawSexp(sexp, path)}</Fragment>);
		});
		if (cursor < source.length) {
			pieces.push(
				<span className="gap" key="tail">
					{source.slice(cursor)}
				</span>,
			);
		}
		if (pieces.length === 0) pieces.push(<span className="gap" key="only">{source}</span>);
		return pieces;
	};

	// ── the same unwrapping, in whichever picture is chosen ────────────────────
	// The picker has to DO something or it is decoration, and this lens had no
	// drawing at all — which is precisely the "screenshot-hostile" complaint in
	// its own report. `marked` is the contract's channel for exactly this: what
	// is finished, what could be clicked next. No new idiom, no second mechanic.

	const markedPaths = useMemo(() => {
		const map = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
		for (const path of resolved) map.set(path, 'dim');
		for (const path of ready) map.set(path, 'target');
		return map;
	}, [resolved, ready]);

	const viewProperties = {
		tree: skim.tree,
		spans: skim.spans,
		source,
		failures: skim.failures,
		mode: 'full',
		blanks: EMPTY_BLANKS,
		marked: markedPaths,
		hovered: hover,
		selected: pinned,
		onHover: (path: SexpPath | null) => setHover(path),
		onSelect: (path: SexpPath | null) => setPinned(path),
		focus: null,
		projection,
	} as unknown as ViewProperties;

	const Picture = view?.render;

	// ── the shell's regions ────────────────────────────────────────────────────

	const orderWord = `${readNumber(legalOrders)} legal order${legalOrders === 1n ? '' : 's'}`;

	const task: ReactNode =
		order.length === 0
			? 'Nothing here sits inside anything — read why below, then try a nested sample.'
			: finished
				? `Rewrap and walk a different one — ${orderWord} existed, and you walked one.`
				: 'Click any form that has nothing unfinished left inside it.';

	const status: ReactNode =
		order.length === 0
			? `0 forms · ${atoms} atom${atoms === 1 ? '' : 's'} · nothing to unwrap`
			: `${resolved.length}/${order.length} unwrapped · ${ready.length} ready · depth ${maxDepth + 1} · ${orderWord}`;

	const feedback: Feedback | null = finished
		? {
				tone: 'right',
				message: (
					<>
						All the way out. {order.length} form{order.length === 1 ? '' : 's'}, nesting{' '}
						{maxDepth + 1} deep, and <b>{readNumber(legalOrders)}</b> legal inside-out order
						{legalOrders === 1n ? '' : 's'} existed.
					</>
				),
				detail: (
					<p>
						Scheme does not promise which order it uses among siblings, and that number is how
						much freedom it is keeping. Press <b>auto</b> twice from a rewrap and watch it take
						two different routes through the same program.
					</p>
				),
			}
		: note
			? {
					tone: note.tone === 'good' ? 'right' : note.tone === 'bad' ? 'wrong' : 'neutral',
					message: note.text,
				}
			: null;

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'choice',
			name: 'hints',
			label: 'hints',
			value: tier,
			options: TIERS.map((entry) => ({ value: entry.value, label: entry.label })),
			describe: (value) => TIERS.find((entry) => entry.value === value)?.says ?? '',
		},
	];

	const onKnob = (name: string, value: KnobValue) => {
		if (name === 'hints') setTier(value as Tier);
	};

	const tools: ReactNode = (
		<>
			<ViewPicker
				views={views}
				view={view}
				selectView={selectView}
				projection={projection}
				selectProjection={selectProjection}
			/>
			<button
				type="button"
				className="wc-btn"
				onClick={() => setPlaying((was) => !was)}
				disabled={finished || order.length === 0}
				title="Unwrap one ready form every half second, picked at random among the ready ones — so two runs walk two different legal orders."
			>
				{playing ? 'pause' : 'auto ▸'}
			</button>
			<button
				type="button"
				className="wc-btn"
				disabled={ready.length === 0}
				onClick={() => {
					const choice = ready[0];
					if (choice) unwrap(choice);
				}}
			>
				step
			</button>
			<button
				type="button"
				className="wc-btn"
				onClick={() => {
					setPlaying(false);
					setResolved([]);
					setNote(null);
				}}
			>
				rewrap
			</button>
		</>
	);

	const help: ReactNode = (
		<div className="wc-help">
			<p>
				<b>Inside-out is true of READING and false of RUNNING.</b> A form cannot be
				finished being read until every form written inside it has been — that is a fact
				about brackets, and it holds for any source, broken ones included. It is not a
				claim about evaluation. <code>if</code> runs one of its branches and skips the
				other; <code>quote</code> runs none of what is inside it; <code>lambda</code> runs
				its body later, or never. Those heads are <span className="wc-badge">badged</span>{' '}
				here for exactly that reason — surfacing the exception is the lesson, and hiding
				it would make this lens teach a falsehood.
			</p>
			<p>
				<b>A pebble is not a value.</b> Nothing here is evaluated. A finished form
				collapses to an opaque mark saying only “this one is done”, plus the position it
				took in your order.
			</p>
			<p>
				<b>The legal-order count in the status line</b> is the number of distinct orders in
				which these forms could legally be unwrapped — linear extensions of the nesting
				forest, <code>n! / ∏ subtree size</code>. SICP 1.3’s <code>sum-of-squares</code>{' '}
				sample has ten forms and <b>16 128</b> of them. Scheme does not promise which one
				it uses among siblings, so that number is the size of the freedom the language is
				keeping — and the reason argument order is not something you may rely on.
			</p>
			<p>
				<b>The picture beside the source</b> is the same unwrapping in whichever view you
				pick. What is finished is drawn <em>dim</em>; what could be clicked next is drawn as
				a <em>target</em>. It is the same two facts as the source side, in a second
				language — useful when the nesting is deeper than a line of text makes obvious.
			</p>
		</div>
	);

	return (
		<Exercise
			id="wildcard--proto-1"
			task={task}
			status={status}
			feedback={feedback}
			knobs={knobs}
			onKnob={onKnob}
			tools={tools}
			view={view}
			help={help}
			trail={
				<PathTrail
					path={hover ?? pinned}
					tree={skim.tree}
					onNavigate={setPinned}
					rootLabel="whole source"
				/>
			}
		>
			<div className="wildcard--proto-1" onMouseLeave={() => setHover(null)}>
				<style>{STYLE}</style>

				<div className="split">
					<pre className="src">{drawSequence()}</pre>
					<div className="picture">
						{Picture ? <Picture {...viewProperties} /> : null}
					</div>
				</div>

				{order.length === 0 && (
					<p className="empty">
						{skim.tree.length === 0
							? 'skim found no forms at all here — nothing to unwrap. An empty tree is a real answer, not a crash.'
							: `${atoms} atom${atoms === 1 ? '' : 's'}, no brackets. Nothing sits inside anything, so there is no inside-out order: every one of these is already finished.`}
					</p>
				)}

				{skim.failures.length > 0 && (
					<Disclosure summary={<>skim complained · {skim.failures.length}</>} tone="quiet">
						<ul className="failures">
							{skim.failures.map((failure, index) => (
								<li key={index}>
									<em>{failure.cause}</em> line {failure.span.startPosition.line}, col{' '}
									{failure.span.startPosition.column}
									<code>{JSON.stringify(source.slice(failure.span.start, failure.span.end))}</code>
								</li>
							))}
							<li className="aside">
								skim is lenient: the source above is what it could still see. Unwrapping works
								on broken source too.
							</li>
						</ul>
					</Disclosure>
				)}

				{resolved.length > 0 && (
					<Disclosure summary={<>the order you walked · {resolved.length}</>} tone="quiet">
						<ol className="ledger">
							{resolved.map((path) => {
								const form = forms.get(path)!;
								return (
									<li key={path} className={form.special ? 'special' : ''}>
										<span style={{ paddingLeft: `${form.depth * 0.5}rem` }}>
											{tier === 'cold' ? path : form.head || '()'}
										</span>
										{form.special && <em>special</em>}
									</li>
								);
							})}
						</ol>
					</Disclosure>
				)}
			</div>
		</Exercise>
	);
};

// ─── Styling ─────────────────────────────────────────────────────────────────

const STYLE = `
.wildcard--proto-1 { font: 13px/1.5 system-ui, sans-serif; min-width: 0; }

.wildcard--proto-1 .split { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
	gap: .8rem; align-items: start; margin-bottom: .5rem; }
@media (max-width: 900px) {
	.wildcard--proto-1 .split { grid-template-columns: minmax(0, 1fr); }
}
.wildcard--proto-1 .picture { min-width: 0; overflow: auto; }

.wildcard--proto-1 .src { font: 15px/2 ui-monospace, monospace; white-space: pre-wrap;
	margin: 0; padding: .85rem; border: 1px solid #8884; border-radius: 8px;
	overflow-x: auto; }
.wildcard--proto-1 .gap { opacity: .45; }
.wildcard--proto-1 .atom { cursor: default; border-radius: 3px; }
.wildcard--proto-1 .atom:hover { background: #8882; }
.wildcard--proto-1 .form { cursor: pointer; border-radius: 4px; }
.wildcard--proto-1 .form.hovered { outline: 1px solid #8887; outline-offset: 1px; }
.wildcard--proto-1 .form.is-ready.hovered { outline-color: #2a8; background: #2a81; }
.wildcard--proto-1 .form.hinted { outline: 1px dashed #2a8a; outline-offset: 1px; }
.wildcard--proto-1 .form.pinned { outline: 1px solid #58c; outline-offset: 2px; }

.wildcard--proto-1 .pebble { display: inline-flex; align-items: baseline; gap: .3rem;
	padding: .05rem .45rem; margin: 0 .05rem; border-radius: 999px; background: #8882;
	border: 1px solid #8885; font: 12px/1.5 ui-monospace, monospace; vertical-align: baseline; }
.wildcard--proto-1 .pebble b { font-weight: 600; }
.wildcard--proto-1 .pebble i { font-style: normal; font-size: 9px; opacity: .55; }
.wildcard--proto-1 .pebble.special { border-color: #c84; background: #c842; }
.wildcard--proto-1 .pebble.special b { color: #c84; }

.wildcard--proto-1 .empty { margin: 0 0 .5rem; padding: .6rem .75rem; border: 1px dashed #8886;
	border-radius: 8px; opacity: .8; max-width: 60ch; }

.wildcard--proto-1 .failures { margin: 0; padding: 0; list-style: none;
	font: 12px/1.7 ui-monospace, monospace; }
.wildcard--proto-1 .failures li { border-left: 2px solid #d55; padding-left: .5rem; margin-bottom: .3rem; }
.wildcard--proto-1 .failures em { color: #d55; font-style: normal; font-weight: 700; margin-right: .4rem; }
.wildcard--proto-1 .failures code { margin-left: .4rem; opacity: .7; }
.wildcard--proto-1 .failures .aside { border-left-color: #8886; opacity: .6; font-family: system-ui, sans-serif; }

.wildcard--proto-1 .ledger { margin: 0; padding: 0 0 0 1.6rem; max-height: 14rem; overflow: auto;
	font: 12px/1.7 ui-monospace, monospace; }
.wildcard--proto-1 .ledger li { opacity: .8; }
.wildcard--proto-1 .ledger li.special { opacity: 1; }
.wildcard--proto-1 .ledger em { font-style: normal; font-size: 9px; color: #c84; margin-left: .4rem;
	text-transform: uppercase; letter-spacing: .05em; }

.wildcard--proto-1 .wc-btn { font: 12px/1 system-ui, sans-serif; padding: .35rem .55rem;
	cursor: pointer; border: 1px solid #8886; border-radius: 6px; background: transparent;
	color: inherit; }
.wildcard--proto-1 .wc-btn:disabled { opacity: .4; cursor: default; }

.wc-help p { margin: 0 0 .5rem; max-width: 64ch; }
.wc-help p:last-child { margin-bottom: 0; }
.wc-help code { font-family: ui-monospace, monospace; font-size: 12px; }
.wc-badge { border: 1px solid #c84; color: #c84; border-radius: 999px; padding: .05rem .35rem;
	font: 10px/1.4 ui-monospace, monospace; }
`;

const proto: Proto = {
	id: 'wildcard--proto-1',
	label: 'unwrap it inside-out',
	blurb:
		'Click the forms that can finish — nothing finishes before what is written inside it — and watch the source collapse from the inside out.',
	view: Unwrap,
};

export default proto;
