import React from 'react';

import type {
	Embodiment,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import type {
	GenericLens,
	GenericLensProperties,
} from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import seededRandom from '../../../../lib/utils/seeded-random.js';
import schemeModule from '../../embodiments/scm/index.js';

import blankTree from './blank-tree.js';
import BLANK from './blank.js';
import buildPuzzle from './build-puzzle.js';
import describeBoard from './describe-board.js';
import EMPTY_PROGRESS from './empty-progress.js';
import isSolved from './is-solved.js';
import layOutBoard from './lay-out-board.js';
import placeChip from './place-chip.js';
import readSettings from './read-settings.js';
import readSkim from './read-skim.js';
import type BoardItem from './types/board-item.js';
import type Chip from './types/chip.js';
import type LastMove from './types/last-move.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';
import type Settings from './types/settings.js';
import './slot-fill.css';

/** What the learner has done on one mount; the first four fields are the controls. */
type BoardState = {
	readonly fraction: number;
	readonly decoys: number;
	readonly seed: number;
	readonly showSource: boolean;
	readonly progress: Progress;
	/** The held chip's id; never set while a slot is aimed. */
	readonly held: string | undefined;
	/** The aimed slot's path; never set while a chip is held. */
	readonly aimed: string | undefined;
	readonly last: LastMove | undefined;
};

type ProgramProperties = {
	readonly items: readonly BoardItem[];
	readonly aimed: string | undefined;
	readonly onPick: (path: string) => void;
};

type ProgramItemProperties = {
	readonly item: BoardItem;
	readonly previous: BoardItem | undefined;
	readonly aimed: string | undefined;
	readonly onPick: (path: string) => void;
};

type BankProperties = {
	readonly chips: readonly Chip[];
	readonly held: string | undefined;
	readonly solved: boolean;
	readonly leftover: readonly string[];
	readonly onPick: (chip: Chip) => void;
};

type ControlsProperties = {
	readonly fraction: number;
	readonly decoys: number;
	readonly decoyChoices: readonly number[];
	readonly showSource: boolean;
	readonly lifted: string;
	readonly onFraction: (fraction: number) => void;
	readonly onDecoys: (decoys: number) => void;
	readonly onShowSource: (show: boolean) => void;
	readonly onNewPuzzle: () => void;
	readonly onStartOver: () => void;
};

/**
 * The slot-fill lens: a Scheme program with a fraction of its leaves lifted
 * into a bank, for the learner to put back.
 */
const slotFillLens: GenericLens = Object.freeze({
	name: 'slot-fill',
	label: 'put the pieces back',
	phase: 'source',
	applicability: isSlotFillApplicable,
	config: readSettings,
	main: SlotFill,
});

/**
 * Whether the pair is a Scheme program's: an embodiment the Scheme module built.
 *
 * @remarks
 * True exactly when the embodiment is present and the Scheme module's guard
 * accepts its facts — so never for facts that only inherit the mark, nor for
 * `null` facts — a broken program's embodiment included. Reads the embodiment
 * alone — never the snippet, so a snippet's `lang` neither admits nor refuses
 * it.
 *
 * Property-tested over arbitrary facts: true exactly when the guard is.
 */
function isSlotFillApplicable(
	_snippet: Snippet,
	embodiment?: Embodiment,
): boolean {
	return embodiment !== undefined && schemeModule.guard(embodiment.facts);
}

/**
 * The board: the program with its blanks, the bank, the feedback and the
 * controls, over the pair the gate admitted.
 *
 * @remarks
 * **Mount.** The settings are `readSettings(config)`, read once: a later
 * `config` changes nothing (a host remounts the lens for a new snippet). The
 * skim is `readSkim(embodiment)` — its `TypeError` for a pair the gate refused
 * is not caught. The puzzle is `buildPuzzle(skim.tree, { fraction, decoys },
 * (index) => seededRandom(seed, index))`, built again only when the fraction,
 * the decoy count or the seed changes; whenever it is, the progress returns to
 * `EMPTY_PROGRESS` and the pick and the last move to none. The words are
 * `describeBoard(puzzle, progress, last, { complete: skim.ok, decoysAsked })`,
 * `decoysAsked` the current decoy count — the one the choice shows, not the one
 * given at mount.
 *
 * **Markup.** One element carrying `data-lens="slot-fill"` holds the regions,
 * each an element carrying `data-region`, in this order: `task` (the words'
 * task), `status`, `notes` (one child element per note, none when there is none
 * — the region itself always drawn), `stage`, `feedback` (`aria-live="polite"`,
 * the words' feedback, empty without one) and `controls`. The `stage` holds, in
 * order, `source` (only while show source is on, the snippet's source exactly,
 * whitespace included, else not drawn at all), `program` and `bank` — the
 * region names of DOCS § The board.
 *
 * **The drawn program** maps `layOutBoard(blankTree(puzzle, progress), open,
 * filled)` — `open` the paths of the slots the progress has not filled,
 * `filled` the paths it fills — in order, one element per board item, each
 * carrying its kind as `data-item`: `open` draws `(`, `close` `)`, `leaf` its
 * text, `filled` (a filled slot) its text, `break` nothing; an open slot is a
 * `<button type="button" data-item="slot" aria-label="blank" aria-pressed>`
 * whose text is `BLANK`, every open slot the same markup but for
 * `aria-pressed`. Between two items of one form sits one space, but after
 * `open`, before `close`, and after a leaf or filled slot whose text is an
 * abbreviation's marker (`'`, `` ` ``, `,`, `,@` — the rule reads the text);
 * none around a `break`. So with nothing hidden, a one-line program spaced the
 * same way — one space between items, none inside a bracket's edge or after a
 * marker — reads as written.
 *
 * **The bank** draws each chip no slot holds, in the puzzle's bank order, as a
 * `<button type="button" data-item="chip" aria-pressed>` whose text is the
 * chip's. Once solved it draws no chip: it holds `These never had a place: <the
 * words' leftover, in its order, joined by ", ">.` when the leftover is not
 * empty, and no text at all otherwise — the region itself still drawn.
 *
 * **The two-pick move** (DOCS § The two-pick move): picking a chip holds it —
 * that one chip, never every chip of its text — the held chip again releases
 * it, another chip moves the hold; picking an open slot with a chip held, or a
 * chip with a slot aimed, makes the move — `placeChip` — and records it as the
 * last move; with nothing held, picking an open slot aims it, the aimed slot
 * again releases it, another moves the aim. After any move — placed or refused,
 * chip first or slot first — the pick is none, and so it is after a puzzle
 * change and after `Start over`. The held chip and the aimed slot carry
 * `aria-pressed="true"`, every other chip and open slot `"false"`.
 *
 * **The controls**, each named for a learner: a slider whose whole accessible
 * name is `Pieces hidden` (`type="range"`, `min="0"`, `max="1"`, `step="any"`,
 * its value the fraction, read back as a number — `0.5` is a half), with the
 * words' lifted beside it, outside its name; a choice named `Wrong pieces` (a
 * `<select>`, its value the decoy count) whose options are `0`/`none`,
 * `2`/`two`, `4`/`four`, `8`/`eight` and, when the count the settings gave at
 * mount is none of these, that count, its text the numeral — offered for the
 * whole mount, whatever is chosen after — in ascending numeric order; a switch
 * named `Show the source` (a checkbox with `role="switch"`, checked exactly
 * while show source is on); and the buttons `New puzzle` (the current seed plus
 * one, `Number.MIN_SAFE_INTEGER` after `Number.MAX_SAFE_INTEGER`; the fraction
 * and the decoy count kept) and `Start over` (the progress, the pick and the
 * last move to empty; the puzzle and show source kept). Show source changes
 * nothing else. Every button is `type="button"`. No name drawn needs the
 * package's glossary; `puzzle` is the learner's own word for the board here
 * (journey 9).
 *
 * Every text drawn — leaf, filled slot, chip, source, the words, the leftover
 * sentence — is text, never markup. The board maps a flat list and never
 * recurses over the tree, so a program of any depth draws; a React key is never
 * repeated. Imports `./slot-fill.css`, every selector of which begins
 * `[data-lens='slot-fill']`, single-quoted as prettier writes it, and which
 * holds no at-rule; it makes a `break` end the line and a button with
 * `aria-pressed="true"` look pressed — layout jsdom cannot see, checked by eye
 * on the demo page.
 *
 * No property tests: UI component — its rules are the core's and the four lens
 * functions', each property-tested in its own file.
 */
function SlotFill(properties: GenericLensProperties): React.JSX.Element {
	const skim = readSkim(properties.embodiment);
	const [settings] = React.useState(() => readSettings(properties.config));
	const [state, setState] = React.useState(() => startFrom(settings));
	const { fraction, decoys, seed, showSource, progress, held, aimed, last } =
		state;
	const puzzle = React.useMemo(
		() =>
			buildPuzzle(skim.tree, { fraction, decoys }, (index) =>
				seededRandom(seed, index),
			),
		[skim.tree, fraction, decoys, seed],
	);
	const items = React.useMemo(
		() => drawBoard(puzzle, progress),
		[puzzle, progress],
	);
	const copy = describeBoard(puzzle, progress, last, {
		complete: skim.ok,
		decoysAsked: decoys,
	});
	return (
		<div data-lens="slot-fill">
			<p data-region="task">{copy.task}</p>
			<p data-region="status">{copy.status}</p>
			<div data-region="notes">
				{copy.notes.map((note) => (
					<p key={note}>{note}</p>
				))}
			</div>
			<div data-region="stage">
				{showSource ? (
					<pre data-region="source">{properties.snippet.source}</pre>
				) : null}
				<Program
					items={items}
					aimed={aimed}
					onPick={(path) =>
						setState((current) => pickSlot(current, puzzle, path))
					}
				/>
				<Bank
					chips={listUnplaced(puzzle, progress)}
					held={held}
					solved={isSolved(puzzle, progress)}
					leftover={copy.leftover}
					onPick={(chip) =>
						setState((current) => pickChip(current, puzzle, chip))
					}
				/>
			</div>
			<p data-region="feedback" aria-live="polite">
				{copy.feedback}
			</p>
			<Controls
				fraction={fraction}
				decoys={decoys}
				decoyChoices={listDecoyChoices(settings.decoys)}
				showSource={showSource}
				lifted={copy.lifted}
				onFraction={(value) =>
					setState((current) => changePuzzle(current, { fraction: value }))
				}
				onDecoys={(value) =>
					setState((current) => changePuzzle(current, { decoys: value }))
				}
				onShowSource={(show) =>
					setState((current) => ({ ...current, showSource: show }))
				}
				onNewPuzzle={() =>
					setState((current) =>
						changePuzzle(current, { seed: nextSeed(current.seed) }),
					)
				}
				onStartOver={() => setState(startOver)}
			/>
		</div>
	);
}

const SOURCE_MARKERS: ReadonlySet<string> = new Set(["'", '`', ',', ',@']);

// The standard decoy counts, ascending, each with the word a learner reads.
const DECOY_WORDS: readonly (readonly [number, string])[] = freezeInPlace([
	[0, 'none'],
	[2, 'two'],
	[4, 'four'],
	[8, 'eight'],
] satisfies [number, string][]);

// What a changed puzzle and "start over" both return the working state to.
const EMPTY_WORK = freezeInPlace({
	progress: EMPTY_PROGRESS,
	held: undefined,
	aimed: undefined,
	last: undefined,
} satisfies Partial<BoardState>);

/** The program, one element per board item, spaced as it is written. */
function Program({
	items,
	aimed,
	onPick,
}: ProgramProperties): React.JSX.Element {
	return (
		<div data-region="program">
			{items.map((item, index) => (
				<ProgramItem
					key={keyOf(item, index)}
					item={item}
					previous={items[index - 1]}
					aimed={aimed}
					onPick={onPick}
				/>
			))}
		</div>
	);
}

function ProgramItem({
	item,
	previous,
	aimed,
	onPick,
}: ProgramItemProperties): React.JSX.Element {
	return (
		<>
			{needsGap(previous, item) ? ' ' : null}
			{drawItem(item, aimed, onPick)}
		</>
	);
}

/** The chips no slot holds; once solved, the sentence naming the ones left over. */
function Bank({
	chips,
	held,
	solved,
	leftover,
	onPick,
}: BankProperties): React.JSX.Element {
	return (
		<div data-region="bank">
			{solved
				? drawLeftover(leftover)
				: chips.map((chip) => (
						<button
							key={chip.id}
							type="button"
							data-item="chip"
							aria-pressed={held === chip.id}
							onClick={() => onPick(chip)}
						>
							{chip.text}
						</button>
					))}
		</div>
	);
}

/** The three controls and the two buttons, each named for a learner. */
function Controls({
	fraction,
	decoys,
	decoyChoices,
	showSource,
	lifted,
	onFraction,
	onDecoys,
	onShowSource,
	onNewPuzzle,
	onStartOver,
}: ControlsProperties): React.JSX.Element {
	const sliderId = React.useId();
	const choiceId = React.useId();
	const switchId = React.useId();
	return (
		<div data-region="controls">
			<div>
				<label htmlFor={sliderId}>Pieces hidden</label>
				<input
					id={sliderId}
					type="range"
					min="0"
					max="1"
					step="any"
					value={fraction}
					onChange={(event) => onFraction(Number(event.currentTarget.value))}
				/>
				<span>{lifted}</span>
			</div>
			<div>
				<label htmlFor={choiceId}>Wrong pieces</label>
				<select
					id={choiceId}
					value={decoys}
					onChange={(event) => onDecoys(Number(event.currentTarget.value))}
				>
					{decoyChoices.map((count) => (
						<option key={count} value={count}>
							{nameDecoyCount(count)}
						</option>
					))}
				</select>
			</div>
			<div>
				<input
					id={switchId}
					type="checkbox"
					role="switch"
					checked={showSource}
					onChange={(event) => onShowSource(event.currentTarget.checked)}
				/>
				<label htmlFor={switchId}>Show the source</label>
			</div>
			<button type="button" onClick={onNewPuzzle}>
				New puzzle
			</button>
			<button type="button" onClick={onStartOver}>
				Start over
			</button>
		</div>
	);
}

// The controls the mount's settings gave, an empty board, and nothing picked.
function startFrom(settings: Settings): BoardState {
	return {
		fraction: settings.fraction,
		decoys: settings.decoys,
		seed: settings.seed,
		showSource: settings.showSource,
		progress: EMPTY_PROGRESS,
		held: undefined,
		aimed: undefined,
		last: undefined,
	};
}

// The one rule that clears the working state: a changed puzzle starts empty.
function changePuzzle(
	state: BoardState,
	changes: Partial<Pick<BoardState, 'fraction' | 'decoys' | 'seed'>>,
): BoardState {
	return { ...state, ...changes, ...EMPTY_WORK };
}

function startOver(state: BoardState): BoardState {
	return { ...state, ...EMPTY_WORK };
}

// The seed after the largest safe one wraps to the smallest, so it stays safe.
function nextSeed(seed: number): number {
	return seed === Number.MAX_SAFE_INTEGER ? Number.MIN_SAFE_INTEGER : seed + 1;
}

// With a chip held, a slot makes the move; with nothing held, it is aimed, or
// released if it already was.
function pickSlot(state: BoardState, puzzle: Puzzle, path: string): BoardState {
	const heldChip = puzzle.bank.find((chip) => chip.id === state.held);
	if (heldChip !== undefined) return makeMove(state, puzzle, heldChip, path);
	return { ...state, aimed: state.aimed === path ? undefined : path };
}

// With a slot aimed, a chip makes the move; otherwise it is held, moved or
// released.
function pickChip(state: BoardState, puzzle: Puzzle, chip: Chip): BoardState {
	if (state.aimed !== undefined) {
		return makeMove(state, puzzle, chip, state.aimed);
	}
	return { ...state, held: state.held === chip.id ? undefined : chip.id };
}

// Whatever the outcome, the pick ends and the outcome becomes the feedback.
function makeMove(
	state: BoardState,
	puzzle: Puzzle,
	chip: Chip,
	path: string,
): BoardState {
	const placement = placeChip(puzzle, state.progress, chip.id, path);
	return {
		...state,
		progress: placement.progress,
		held: undefined,
		aimed: undefined,
		last: { chip, placement },
	};
}

// The blanked tree, laid out with each slot known by its path.
function drawBoard(puzzle: Puzzle, progress: Progress): readonly BoardItem[] {
	const paths = puzzle.slots.map((slot) => slot.path);
	return layOutBoard(
		blankTree(puzzle, progress),
		paths.filter((path) => !Object.hasOwn(progress.filled, path)),
		paths.filter((path) => Object.hasOwn(progress.filled, path)),
	);
}

function listUnplaced(puzzle: Puzzle, progress: Progress): readonly Chip[] {
	const placed = new Set(Object.values(progress.filled));
	return freezeInPlace(puzzle.bank.filter((chip) => !placed.has(chip.id)));
}

// The standard counts, and the count the mount's settings gave if it is none
// of them — in ascending order.
function listDecoyChoices(mounted: number): readonly number[] {
	const standard = DECOY_WORDS.map(([count]) => count);
	return freezeInPlace(
		standard.includes(mounted)
			? standard
			: [...standard, mounted].toSorted((a, b) => a - b),
	);
}

// The standard counts read as words, any other count as its numeral.
function nameDecoyCount(count: number): string {
	const standard = DECOY_WORDS.find(([known]) => known === count);
	return standard === undefined ? String(count) : standard[1];
}

// A space between two items of one form, but none inside a bracket's edge,
// around a line's end, or after a marker, which sits against its datum.
function needsGap(previous: BoardItem | undefined, item: BoardItem): boolean {
	if (previous === undefined) return false;
	if (previous.kind === 'open' || previous.kind === 'break') return false;
	if (item.kind === 'close' || item.kind === 'break') return false;
	return !isMarker(previous);
}

function isMarker(item: BoardItem): boolean {
	return 'text' in item && SOURCE_MARKERS.has(item.text);
}

// Two brackets share a path and a break has none, so a key is the kind with
// the path, or with the index for a break.
function keyOf(item: BoardItem, index: number): string {
	return 'path' in item ? `${item.kind}:${item.path}` : `break:${index}`;
}

// An open slot is one markup whatever it hides: the text is never read.
function drawItem(
	item: BoardItem,
	aimed: string | undefined,
	onPick: (path: string) => void,
): React.JSX.Element {
	if (item.kind === 'break') return <span data-item="break" />;
	if (item.kind === 'leaf') return <span data-item="leaf">{item.text}</span>;
	if (item.kind === 'slot' && item.filled) {
		return <span data-item="filled">{item.text}</span>;
	}
	if (item.kind === 'slot') {
		return (
			<button
				type="button"
				data-item="slot"
				aria-label="blank"
				aria-pressed={aimed === item.path}
				onClick={() => onPick(item.path)}
			>
				{BLANK}
			</button>
		);
	}
	return <span data-item={item.kind}>{item.kind === 'open' ? '(' : ')'}</span>;
}

function drawLeftover(leftover: readonly string[]): React.JSX.Element | null {
	return leftover.length === 0 ? null : (
		<p>{`These never had a place: ${leftover.join(', ')}.`}</p>
	);
}

export default slotFillLens;
