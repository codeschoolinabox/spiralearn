/**
 * @file slot-fill--proto-1 — hide the leaves, keep the skeleton, put them back.
 *
 * The brackets stay. A seeded fraction of the LEXEMES is lifted out into a
 * shuffled bank, and the student puts each one back. Correct placement sticks;
 * a wrong one is refused out loud and the piece stays in the bank.
 *
 * THREE independent axes are being tested here, and they are deliberately three
 * controls rather than one slider:
 *   - the harness slider, which is the FRACTION of leaves blanked;
 *   - the local "show source" toggle, which is the difference between a
 *     transcription exercise (source visible) and a recall one (source hidden);
 *   - the local DECOY count, which adds chips that fit no slot at all.
 *
 * The decoys are NOT folded into `difficulty`. A 0–100 number can only order a
 * space it can order, and "half the leaves are hidden, with no decoys" and "two
 * leaves are hidden, four of the chips are lies" are not two points on one line
 * — they are different exercises. Stacking them would also make the slider
 * un-reportable: a wrong attempt at 70 would no longer mean one thing.
 *
 * Matching is by TEXT, not by identity: `(* x x)` with both `x` blanked accepts
 * either `x` chip in either slot, which is what a student would expect. A decoy
 * therefore has to be a text NO slot wants — that is the only thing that makes
 * it a decoy rather than a spare.
 *
 * WAVE 2: this file no longer draws the skeleton. The blanked tree goes to
 * whichever `View` is chosen, with `blanks` set to the unfilled slot paths —
 * which is precisely what `blanks` is in the view contract for — and the view's
 * own `onSelect` is the click channel that places a chip. Source and spans are
 * passed as `null` on purpose: the exercise hides the text, so no view may have
 * it, and only `!needsSource` views are offered.
 *
 * WAVE 3: the frame is the shell's, and the three axes are DECLARED KNOBS.
 *
 * Wave 2 reported this exercise honestly: the view axis RELOCATED it rather than
 * improving it — the same puzzle drawn somewhere else. What actually made it a
 * harder, better exercise was the decoys, and they were hidden behind an
 * unlabelled row of `off / +2 / +4 / +8` buttons at the bottom of a bar. So the
 * decoy count now sits in the settings beside the other two as a peer, named and
 * described in words, and the task line says out loud when the bank is lying.
 *
 * Three knobs, never one slider: `blanks` (how much is lifted out), `source`
 * (transcription or recall) and `decoys` (how many chips belong nowhere). The
 * harness's `difficulty` seeds `blanks` and then the learner takes over.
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

// ─── crossing to the cons projection ──────────────────────────────────────────
//
// Measured on this exercise, 2026-09-18: NOTHING this board hands down survives
// the crossing. The harness re-keys `blanks`, `marked`, `hovered`, `selected`
// and `focus` by SPAN, and this board passes `spans: null` on purpose — the
// source is withheld, and handing real spans to a tree-drawn view is how a
// blank's width starts leaking the length of the lexeme hiding in it. No spans,
// no translation: every blank is dropped, and a dropped blank means the hidden
// lexemes are drawn in full. That is not thinning, it is the answer on screen.
//
// So the blanking is done to the TREE instead of signalled beside it: the
// picture is blanked whether or not the `blanks` channel survives the crossing.
// Path translation itself is the harness's job in both directions and is left
// there — an exercise that re-implemented it would double-translate.
//
// What is genuinely lost under cons, and is said on screen rather than hidden:
// the placement colouring, and clicks from cells the element tree has no node
// for, which arrive as `null`.

/** What the chosen view will ACTUALLY draw — it keeps its own when it cannot draw the choice. */
const drawnProjection = (view: View | undefined, chosen: Projection): Projection => {
	const draws = view?.projections ?? ['elements'];
	return draws.includes(chosen) ? chosen : draws[0]!;
};


/** The blanked lexemes, put into the tree itself, for the crossing that loses `blanks`. */
const SLOT_MARK = '▁';
const blankOut = (tree: SexpSequence, blanks: ReadonlySet<SexpPath>): SexpSequence => {
	if (blanks.size === 0) return tree;
	const step = (sexp: Sexp, path: SexpPath): Sexp =>
		blanks.has(path)
			? SLOT_MARK
			: typeof sexp === 'string'
				? sexp
				: sexp.map((child, index) => step(child, path + '.' + index));
	return tree.map((sexp, index) => step(sexp, '$.' + index));
};

type Slot = { readonly path: SexpPath; readonly text: string };
/** `decoy` is never shown until the board is solved — that is the whole point. */
type Chip = { readonly id: string; readonly text: string; readonly decoy: boolean };

type Puzzle = {
	readonly key: string;
	readonly tree: SexpSequence;
	readonly slots: readonly Slot[];
	readonly bank: readonly Chip[];
	readonly leafCount: number;
	/** How many decoys were actually MADE — a tiny program may not afford the ask. */
	readonly decoys: number;
};

/** Fisher-Yates, in place, off one seeded stream. */
const shuffle = <T,>(items: T[], random: () => number): T[] => {
	for (let index = items.length - 1; index > 0; index -= 1) {
		const other = Math.floor(random() * (index + 1));
		const held = items[index]!;
		items[index] = items[other]!;
		items[other] = held;
	}
	return items;
};

// ─── decoys ───────────────────────────────────────────────────────────────────

/** How many decoys the chrome offers. Not a slider: four named settings. */
const DECOY_STEPS = [0, 2, 4, 8] as const;

/**
 * Lexeme pairs a learner actually confuses. Deliberately Scheme-flavoured and
 * deliberately small: a decoy is only useful if it is the thing you might have
 * written, and a random symbol is not that.
 */
const SWAPS: Readonly<Record<string, string>> = {
	define: 'defun',
	lambda: 'lamda',
	let: 'let*',
	'let*': 'let',
	letrec: 'letrec*',
	if: 'when',
	cond: 'case',
	else: 'otherwise',
	begin: 'block',
	'set!': 'setq',
	car: 'cdr',
	cdr: 'car',
	cons: 'list',
	list: 'cons',
	append: 'concat',
	'null?': 'nil?',
	'eq?': 'eqv?',
	'eqv?': 'eq?',
	'equal?': 'eq?',
	'pair?': 'list?',
	display: 'print',
	newline: 'endl',
	quote: 'quasiquote',
	'#t': '#f',
	'#f': '#t',
	'+': '-',
	'-': '+',
	'*': '/',
	'/': '*',
	'<': '>',
	'>': '<',
	'=': 'eq?',
};

/**
 * Near misses of one real lexeme, most plausible first. The caller takes the
 * first that is not already a real leaf's text and not already banked, so this
 * is allowed to return collisions.
 */
const nearMisses = (text: string): string[] => {
	const out: string[] = [];
	const swap = SWAPS[text];
	if (swap) out.push(swap);

	if (/^[a-z]$/.test(text)) {
		out.push(String.fromCharCode(((text.charCodeAt(0) - 97 + 1) % 26) + 97));
		out.push(String.fromCharCode(((text.charCodeAt(0) - 97 + 25) % 26) + 97));
	}
	if (/^-?\d+$/.test(text)) {
		const value = Number(text);
		out.push(String(value + 1), String(value - 1), String(value === 0 ? 1 : 0));
	}
	if (text.startsWith('"') && text.endsWith('"') && text.length >= 3) {
		const inner = text.slice(1, -1);
		out.push('"' + inner + '!"');
		if (inner.length > 1) out.push('"' + inner.slice(0, -1) + '"');
	} else if (text.length >= 2) {
		const characters = [...text];
		const last = characters[characters.length - 1]!;
		const previous = characters[characters.length - 2]!;
		if (last !== previous) {
			out.push(characters.slice(0, -2).join('') + last + previous);
		}
		out.push(text.slice(0, -1));
		out.push(text + '?');
	}

	out.push(text + "'");
	return out.filter((candidate) => candidate.length > 0 && candidate !== text);
};

/**
 * Chips that belong to NO slot.
 *
 * Preference order matters pedagogically. A lexeme taken from elsewhere in the
 * same program is the strong decoy: it is this program's own vocabulary, it is
 * sitting in plain sight two lines up, and it still fits nowhere — so rejecting
 * it takes reading the shape, not recognising a typo. Only when the program is
 * too small to lend one does this fall back to inventing a near miss.
 */
const makeDecoys = (
	count: number,
	leaves: readonly Slot[],
	slots: readonly Slot[],
	random: () => number,
): string[] => {
	if (count <= 0 || slots.length === 0) return [];

	const wanted = new Set(slots.map((slot) => slot.text));
	const taken = new Set(wanted);
	const made: string[] = [];

	const elsewhere = shuffle(
		[...new Set(leaves.map((leaf) => leaf.text))].filter((text) => !wanted.has(text)),
		random,
	);
	for (const text of elsewhere) {
		if (made.length >= count) break;
		made.push(text);
		taken.add(text);
	}

	const donors = shuffle(
		leaves.map((leaf) => leaf.text),
		random,
	);
	for (let attempt = 0; made.length < count && attempt < 400; attempt += 1) {
		const donor = donors.length === 0 ? 'x' : donors[attempt % donors.length]!;
		const found = nearMisses(donor).find((candidate) => !taken.has(candidate));
		if (found === undefined) continue;
		taken.add(found);
		made.push(found);
	}

	return made;
};

// ─── the puzzle ───────────────────────────────────────────────────────────────

const buildPuzzle = (
	source: string,
	skim: SkimResult,
	/** The `blanks` knob, 0..100 — seeded from the harness slider, then the learner's. */
	blankRatio: number,
	seed: number,
	decoyCount: number,
): Puzzle => {
	// `spans` is the authority for displayed text; the leaf is the fallback.
	const textAt = (path: SexpPath, leaf: string): string => {
		const span = skim.spans[path];
		return span ? source.slice(span.start, span.end) : leaf;
	};

	const leaves: Slot[] = [];
	walkSexps(skim.tree, (sexp, path) => {
		if (typeof sexp === 'string') leaves.push({ path, text: textAt(path, sexp) });
	});

	const random = makeRandom(seed);
	const wanted =
		blankRatio <= 0
			? 0
			: Math.min(leaves.length, Math.max(1, Math.round((blankRatio / 100) * leaves.length)));
	// The blanking draws FIRST off the stream, so changing the decoy count never
	// moves a blank — the two axes stay independent in fact, not just in prose.
	const picked = shuffle(
		leaves.map((_, index) => index),
		random,
	).slice(0, wanted);
	const blanked = new Set(picked.map((index) => leaves[index]!.path));
	const slots = leaves.filter((leaf) => blanked.has(leaf.path));

	const decoys = makeDecoys(decoyCount, leaves, slots, random);
	const bank = shuffle(
		[
			...slots.map((slot, index) => ({ id: 'chip-' + index, text: slot.text, decoy: false })),
			...decoys.map((text, index) => ({ id: 'decoy-' + index, text, decoy: true })),
		],
		random,
	);

	return {
		key: seed + '|' + blankRatio + '|' + decoyCount + '|' + source,
		tree: skim.tree,
		slots,
		bank,
		leafCount: leaves.length,
		decoys: decoys.length,
	};
};

// ─── the board ────────────────────────────────────────────────────────────────

const Board = ({
	puzzle,
	note,
	view,
	views,
	selectView,
	projection,
	selectProjection,
	knobs,
	onKnob,
	showSource,
	source,
	causes,
}: {
	readonly puzzle: Puzzle;
	readonly note: string;
	/** The view actually drawn — already filtered to one that needs no source. */
	readonly view: View | undefined;
	readonly views: ReadonlyArray<View>;
	readonly selectView: (id: string) => void;
	readonly projection: Projection;
	readonly selectProjection: (projection: Projection) => void;
	readonly knobs: ReadonlyArray<Knob>;
	readonly onKnob: (name: string, value: KnobValue) => void;
	readonly showSource: boolean;
	readonly source: string;
	readonly causes: string;
}) => {
	const [held, setHeld] = useState<string | null>(null);
	/** A slot clicked with no chip in hand: the board works in both orders. */
	const [aimed, setAimed] = useState<SexpPath | null>(null);
	const [hovered, setHovered] = useState<SexpPath | null>(null);
	const [filled, setFilled] = useState<Record<string, string>>({});
	const [spent, setSpent] = useState<Record<string, true>>({});
	const [wrong, setWrong] = useState(0);
	const [flash, setFlash] = useState<{ readonly path: string; readonly nonce: number } | null>(null);
	/** One transient line, and whether it is a refusal — the shell's feedback slot. */
	const [said, setSaid] = useState<{ readonly tone: 'wrong' | 'neutral'; readonly text: string } | null>(
		null,
	);

	useEffect(() => {
		if (!flash) return undefined;
		const timer = setTimeout(() => setFlash(null), 460);
		return () => clearTimeout(timer);
	}, [flash]);

	const placedCount = Object.keys(filled).length;
	const solved = puzzle.slots.length > 0 && placedCount === puzzle.slots.length;
	const slotsByPath = new Map(puzzle.slots.map((slot) => [slot.path, slot]));

	const place = (chipId: string, slotPath: SexpPath): void => {
		const chip = puzzle.bank.find((candidate) => candidate.id === chipId);
		if (!chip || spent[chipId]) return;
		if (filled[slotPath] !== undefined) {
			setSaid({ tone: 'neutral', text: 'that slot is already filled' });
			return;
		}
		const slot = slotsByPath.get(slotPath);
		if (!slot) return;
		if (slot.text === chip.text) {
			setFilled((previous) => ({ ...previous, [slotPath]: chip.text }));
			setSpent((previous) => ({ ...previous, [chipId]: true }));
			setHeld(null);
			setAimed(null);
			setSaid(null);
		} else {
			setWrong((count) => count + 1);
			setFlash({ path: slotPath, nonce: Date.now() });
			setSaid({ tone: 'wrong', text: chip.text + ' does not go there — it is still in the bank' });
		}
	};

	const restart = (): void => {
		setHeld(null);
		setAimed(null);
		setFilled({});
		setSpent({});
		setWrong(0);
		setFlash(null);
		setSaid(null);
	};

	/** The view's click channel. Every path in the tree arrives here. */
	const onSelect = (path: SexpPath | null): void => {
		if (path === null) return;
		if (!slotsByPath.has(path)) {
			setSaid({
				tone: 'neutral',
				text: 'that is not a blank — the empty slots are the only places a chip goes',
			});
			return;
		}
		if (filled[path] !== undefined) {
			setSaid({ tone: 'neutral', text: 'that slot is already filled with ' + filled[path] });
			return;
		}
		if (held) {
			place(held, path);
			return;
		}
		setAimed((current) => (current === path ? null : path));
		setSaid({ tone: 'neutral', text: 'slot aimed — now click the lexeme that goes in it' });
	};

	const onChip = (chip: Chip): void => {
		if (spent[chip.id]) return;
		setSaid(null);
		if (aimed) {
			place(chip.id, aimed);
			return;
		}
		setHeld((current) => (current === chip.id ? null : chip.id));
	};

	const blanks = new Set(
		puzzle.slots.filter((slot) => filled[slot.path] === undefined).map((slot) => slot.path),
	);
	const marked = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
	for (const path of Object.keys(filled)) marked.set(path, 'right');
	if (flash) marked.set(flash.path, 'wrong');

	const leftovers = puzzle.bank.filter((chip) => !spent[chip.id]);
	const Render = view?.render;

	// THE CROSSING. Under cons the blanks are drawn INTO the tree, because the
	// `blanks` channel does not survive a span-keyed translation from a board
	// that has no spans. The harness owns both directions of path translation —
	// it wraps `onSelect`/`onHover` and hands paths back in this exercise's own
	// terms — so nothing here second-guesses it; a path that has no counterpart
	// arrives as `null` and is answered rather than silently swallowed.
	const asCons = drawnProjection(view, projection) === 'cons';
	const drawnTree = asCons ? blankOut(puzzle.tree, blanks) : puzzle.tree;
	const drawnBlanks = asCons ? NO_BLANKS : blanks;
	const clicked = (path: SexpPath | null): void => {
		if (asCons && path === null) {
			setSaid({
				tone: 'neutral',
				text: 'that cell has no counterpart in the element tree this board is built on — aim from the elements picture, or click a blank that does',
			});
			return;
		}
		onSelect(path);
	};

	/**
	 * ONE imperative sentence, and it must not lie: with decoys switched off
	 * every chip really does have a slot, and saying otherwise would teach the
	 * learner to distrust a bank that is honest.
	 */
	const task =
		puzzle.slots.length === 0
			? 'Nothing is hidden yet — open settings and raise the blanks knob.'
			: puzzle.decoys > 0
				? 'Put each lexeme back in its slot — and leave the chips that belong to no slot in the bank.'
				: 'Put each lexeme back in the slot it was lifted out of.';

	const status = (
		<>
			{placedCount}/{puzzle.slots.length} placed · {wrong} refused
			{puzzle.decoys > 0 ? ` · ${puzzle.decoys} decoy${puzzle.decoys === 1 ? '' : 's'} banked` : ''}
			{asCons ? ' · cons: no colouring' : ''}
			{causes === '' ? '' : ' · ' + causes}
		</>
	);

	const feedback: Feedback | null = solved
		? {
				tone: 'right',
				message: `Solved — ${puzzle.slots.length} lexeme${puzzle.slots.length === 1 ? '' : 's'} back in place, ${wrong} refused along the way.`,
				detail:
					leftovers.length > 0 ? (
						<p>
							{leftovers.length} chip{leftovers.length === 1 ? '' : 's'} never had a slot:{' '}
							<strong>{leftovers.map((chip) => chip.text).join(', ')}</strong>. Those came from
							elsewhere in this program, or were built to look like something in it.
						</p>
					) : undefined,
			}
		: said
			? { tone: said.tone, message: said.text }
			: note !== ''
				? { tone: 'neutral', message: note }
				: null;

	return (
		<Exercise
			id="slot-fill--proto-1"
			task={task}
			status={status}
			view={view}
			feedback={feedback}
			knobs={knobs}
			onKnob={onKnob}
			trail={
				/**
				 * THE TRAIL IS BLANKED TOO. `PathTrail` peeks the lexeme at each
				 * crumb, and the aimed crumb IS the slot — so handing it the real
				 * tree would print the answer in the breadcrumb.
				 */
				<PathTrail
					path={aimed}
					tree={blankOut(puzzle.tree, blanks)}
					rootLabel="no slot aimed"
					onNavigate={(path) => {
						if (path === null || !slotsByPath.has(path) || filled[path] !== undefined) {
							setAimed(null);
							return;
						}
						setAimed(path);
					}}
				/>
			}
			tools={
				<>
					{view ? (
						<ViewPicker
							views={views}
							view={view}
							selectView={selectView}
							projection={projection}
							selectProjection={selectProjection}
							hideSource
						/>
					) : null}
					<button type="button" className="tool" onClick={restart}>
						start over
					</button>
				</>
			}
			help={
				<div className="help">
					<p>
						The brackets are the program&rsquo;s shape and they never move. A dashed slot is a lexeme
						that was lifted out; the bank holds the lexemes. Click a chip then its slot, or a slot
						then its chip — the board works in both orders, and a wrong placement is refused out loud
						rather than scored.
					</p>
					<p>
						Matching is by TEXT, not by identity: with both <code>x</code>s hidden in{' '}
						<code>(* x x)</code>, either chip goes in either slot. A decoy is therefore a text no slot
						wants — it is the chip you might plausibly have written, taken from elsewhere in this same
						program when the program is big enough to lend one.
					</p>
					<p>
						The source stays hidden unless you ask for it, so no picture drawn ON the text is offered
						here — those views would print the answer.
					</p>
					<p>
						Under <strong>cons cells</strong> the same program is a chain of pairs, and a slot is
						still a leaf — but the harness crosses between the two answers by SPAN, and this board
						withholds spans on purpose so that no picture can size a blank by the length of the word
						hiding in it. So the blanks are drawn into the tree instead, which keeps the picture
						honest either way. What does not come across is the colouring — a placed lexeme is not
						painted green under cons — and a click on a cell the element tree has no node for is
						refused rather than guessed at.
					</p>
				</div>
			}
		>
			{showSource && <pre className="src">{source === '' ? '(empty)' : source}</pre>}

			<div className="panes">
				<div className="picture">
					{Render ? (
						<Render
							tree={drawnTree}
							spans={null}
							source={null}
							failures={[]}
							mode="full"
							blanks={drawnBlanks}
							marked={marked}
							hovered={hovered}
							selected={aimed}
							focus={null}
							onHover={setHovered}
							onSelect={clicked}
						/>
					) : (
						<p className="faint">
							No tree-only view is installed, so there is nothing to click. Add one under{' '}
							<code>harness/views/</code>.
						</p>
					)}
				</div>

				<div className="bank">
					<h4>
						bank
						<span className="faint">
							{puzzle.decoys > 0
								? 'click one, then click its slot — not all of these have one'
								: 'click one, then click its slot'}
						</span>
					</h4>
					{puzzle.bank.length === 0 ? (
						<p className="faint">empty — nothing is hidden</p>
					) : (
						<div className="chips">
							{puzzle.bank.map((chip) => {
								const used = spent[chip.id] === true;
								return (
									<button
										type="button"
										key={chip.id}
										className={
											'chip' + (used ? ' spent' : '') + (solved && chip.decoy ? ' decoy' : '')
										}
										aria-pressed={held === chip.id}
										disabled={used}
										onClick={() => onChip(chip)}
									>
										{chip.text}
									</button>
								);
							})}
						</div>
					)}
				</div>
			</div>
		</Exercise>
	);
};

// ─── the lens ─────────────────────────────────────────────────────────────────

const NO_BLANKS: ReadonlySet<SexpPath> = new Set();

const SlotFill = ({
	source,
	skim,
	difficulty,
	seed,
	views,
	view,
	selectView,
	projection,
	selectProjection,
}: ProtoProperties) => {
	const [showSource, setShowSource] = useState(false);
	const [decoyCount, setDecoyCount] = useState(0);
	/**
	 * The harness slider seeds this knob and then stops owning it — which is the
	 * whole point of declaring knobs. Drag the bench's `difficulty` and the blank
	 * ratio follows again; touch the knob and it is yours.
	 */
	const [blankRatio, setBlankRatio] = useState(difficulty);
	useEffect(() => setBlankRatio(difficulty), [difficulty]);

	const puzzle = useMemo(
		() => buildPuzzle(source, skim, blankRatio, seed, decoyCount),
		[source, skim, blankRatio, seed, decoyCount],
	);

	// The board hides the source by design, so a view drawn ON the text cannot
	// serve it — and is not offered. `source` is handed to the view as `null`
	// besides, so nothing it does could leak a blanked lexeme.
	const shapeViews = views.filter((candidate) => !candidate.needsSource);
	const drawn = shapeViews.find((candidate) => candidate.id === view?.id) ?? shapeViews[0];

	const note =
		puzzle.leafCount === 0
			? 'This source has no lexemes — only brackets. The skeleton is the whole program; there is nothing to put back.'
			: blankRatio <= 0
				? 'Nothing is hidden at 0 blanks. Open settings and raise it to lift lexemes out of the skeleton.'
				: !skim.ok
					? 'This board is built from the partial tree skim returned anyway — a broken source is still worth putting back together.'
					: '';

	const causes = [...new Set(skim.failures.map((failure) => failure.cause))].join(' · ');

	/**
	 * THREE AXES, THREE KNOBS — never one slider. `blanks` says how much is lifted
	 * out, `source` says whether this is transcription or recall, and `decoys` says
	 * how many chips are lies. "Half the leaves hidden, no decoys" and "two leaves
	 * hidden, four chips lying" are not two points on one line; they are different
	 * exercises, and a single number cannot order them.
	 */
	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'range',
			name: 'blanks',
			label: 'blanks',
			min: 0,
			max: 100,
			value: blankRatio,
			describe: (value) =>
				puzzle.leafCount === 0
					? 'this source has no lexemes to hide'
					: value === 0
						? 'nothing hidden — the whole program is drawn'
						: `${value}% of the lexemes lifted out — ${puzzle.slots.length} of ${puzzle.leafCount}`,
		},
		{
			kind: 'toggle',
			name: 'source',
			label: 'show source',
			value: showSource,
			describe: (value) =>
				value
					? 'transcription — the answer is on screen, you are copying'
					: 'recall — the text is hidden, you are remembering',
		},
		{
			kind: 'choice',
			name: 'decoys',
			label: 'decoys',
			value: String(decoyCount),
			options: DECOY_STEPS.map((step) => ({
				value: String(step),
				label: step === 0 ? 'off' : '+' + step,
			})),
			describe: () =>
				decoyCount === 0
					? 'every chip has a slot — a placement can only be mis-aimed, never a lie'
					: puzzle.decoys === 0
						? 'this source is too small to lend or invent a decoy'
						: `${puzzle.decoys} chip${puzzle.decoys === 1 ? '' : 's'} in the bank belong to no slot — the strong ones are this program's own vocabulary, sitting two lines up and fitting nowhere`,
		},
	];

	const onKnob = (name: string, value: KnobValue): void => {
		if (name === 'blanks') setBlankRatio(Number(value));
		else if (name === 'source') setShowSource(Boolean(value));
		else if (name === 'decoys') setDecoyCount(Number(value));
	};

	if (skim.tree.length === 0) {
		return (
			<div className="slot-fill-proto-1">
			<style>{CSS}</style>
			<Exercise
				id="slot-fill--proto-1"
				task="Nothing to put back — type a bracketed form in the source box."
				status={causes === '' ? 'empty tree' : 'empty tree · ' + causes}
				knobs={knobs}
				onKnob={onKnob}
			>
				<div className="empty">
					<p>
						<code>skim</code> read this source and came back with an empty tree, so there is no
						skeleton and no bank.
						{skim.failures.length > 0
							? ' It reported ' + causes + ' — the text never closed into anything placeable.'
							: ' Nothing here survives reading: comments and datum-comments leave no sexp behind.'}
					</p>
					<p className="faint">
						Even an unfinished form like <code>(a b</code> gives a board — <code>skim</code> is
						lenient and hands back a tree either way.
					</p>
				</div>
			</Exercise>
			</div>
		);
	}

	return (
		<div className="slot-fill-proto-1">
			<style>{CSS}</style>
			<Board
				key={puzzle.key}
				puzzle={puzzle}
				note={note}
				view={drawn}
				views={views}
				selectView={selectView}
				projection={projection ?? 'elements'}
				selectProjection={selectProjection}
				knobs={knobs}
				onKnob={onKnob}
				showSource={showSource}
				source={source}
				causes={causes}
			/>
		</div>
	);
};

/**
 * WAVE 3: the pills, bars, axis labels and notes that used to live here are
 * GONE — the shell draws the frame now. What is left is the stage: the picture,
 * the bank, the chips, and the source when it is asked for.
 */
const CSS = `
.slot-fill-proto-1 { font: 13px/1.6 system-ui, sans-serif; display: flex; flex-direction: column; }
.slot-fill-proto-1 .faint { opacity: .6; font-size: 12px; }
.slot-fill-proto-1 .tool { font: 12px/1 system-ui, sans-serif; padding: .32rem .55rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit; }
.slot-fill-proto-1 .tool:hover { border-color: currentColor; }
.slot-fill-proto-1 .help p { margin: 0 0 .4rem; max-width: 46rem; }
.slot-fill-proto-1 .src { margin: 0 0 .6rem; padding: .6rem .75rem; border: 1px solid #8884;
	border-radius: 8px; background: #8881; font: 12px/1.6 ui-monospace, monospace; white-space: pre;
	overflow-x: auto; }

.slot-fill-proto-1 .panes { display: flex; gap: 1rem; align-items: flex-start; flex-wrap: wrap; }
.slot-fill-proto-1 .picture { flex: 1 1 24rem; min-width: 0; overflow: auto;
	padding: .8rem .9rem; border: 1px solid #8884; border-radius: 8px; background: #8881; }
.slot-fill-proto-1 .picture p { margin: 0; }

.slot-fill-proto-1 .bank { flex: 0 1 15rem; min-width: 11rem; padding: .7rem .8rem;
	border: 1px solid #8884; border-radius: 8px; }
.slot-fill-proto-1 .bank h4 { margin: 0 0 .5rem; font-size: 12px; text-transform: uppercase;
	letter-spacing: .04em; display: flex; flex-direction: column; gap: .15rem; }
.slot-fill-proto-1 .bank .faint { text-transform: none; letter-spacing: 0; font-weight: 400; }
.slot-fill-proto-1 .chips { display: flex; flex-wrap: wrap; gap: .4rem; }
.slot-fill-proto-1 .chip { font: 13px/1 ui-monospace, monospace; padding: .42rem .5rem;
	border: 1px solid #8888; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; }
.slot-fill-proto-1 .chip:hover:not(:disabled) { border-color: currentColor; background: #8882; }
.slot-fill-proto-1 .chip[aria-pressed='true'] { background: #8884; border-color: currentColor;
	box-shadow: 0 0 0 2px #8885; font-weight: 700; }
.slot-fill-proto-1 .chip.spent { opacity: .25; text-decoration: line-through; cursor: default; }
.slot-fill-proto-1 .chip.decoy { border-color: #c82; color: #c82; border-style: dashed; }

.slot-fill-proto-1 .empty { padding: 1rem 1.1rem; border: 1px dashed #8886; border-radius: 8px; max-width: 40rem; }
.slot-fill-proto-1 .empty p { margin: 0 0 .4rem; }
.slot-fill-proto-1 code { font: 12px/1 ui-monospace, monospace; padding: .1rem .25rem;
	border: 1px solid #8884; border-radius: 4px; }
`;

const proto: Proto = {
	id: 'slot-fill--proto-1',
	label: 'fill the slots',
	blurb:
		'The brackets stay; a seeded fraction of the lexemes is lifted into a bank and the student puts each one back — source visible (transcription) or hidden (recall), with optional decoy chips that fit no slot at all.',
	view: SlotFill,
};

export default proto;
