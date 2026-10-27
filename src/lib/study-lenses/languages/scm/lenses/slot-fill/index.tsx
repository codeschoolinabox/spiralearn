import type {
	Embodiment,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import type {
	GenericLens,
	GenericLensProperties,
} from '../../../../contracts/lenses/types.js';

import readSettings from './read-settings.js';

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
	_embodiment?: Embodiment,
): boolean {
	throw new Error('isSlotFillApplicable: not implemented');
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
 * `[data-lens="slot-fill"]` and which holds no at-rule; it makes a `break` end
 * the line and a button with `aria-pressed="true"` look pressed — layout jsdom
 * cannot see, checked by eye on the demo page.
 *
 * No property tests: UI component — its rules are the core's and the four lens
 * functions', each property-tested in its own file.
 */
function SlotFill(_properties: GenericLensProperties): never {
	throw new Error('SlotFill: not implemented');
}

export default slotFillLens;
