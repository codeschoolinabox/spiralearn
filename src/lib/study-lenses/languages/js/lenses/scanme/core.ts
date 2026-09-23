// cspell:ignore scanme spellme

/**
 * The pure core of the `scanme` lens — the gate, and the phases the
 * surface is a rendering of.
 *
 * @remarks Per the region's two-layer module convention, `core.ts`
 * imports no React. Tests run in vitest without jsdom (see
 * `./tests/core.test.ts`).
 */

import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type { Facts } from '../../embodiments/js/types.js';

import type { Scan, Standing, StepDirection, TailRegions } from './types.js';

/**
 * Whether this lens can serve the embodiment: the tokens stage carries
 * the published input-element sequence, **on either arm**.
 *
 * ⚠ **The arm is deliberately not tested**, which is where this gate
 * parts company with `../spellme/`'s. A failed tokens stage publishes an
 * account — the tokens and comments completed when the failing turn was
 * reached, plus the element sequence over exactly what they reach — and
 * that stopped scan is this lens's subject rather than a reason to
 * decline (human ruling 2026-09-05). Testing `ok` here would decline the
 * case this lens exists to show.
 *
 * What declines is the **absence of the sequence**, on either arm: the
 * enrichment threw, which is embody's own machinery reporting a defect
 * at its own site and never a property of the program. Without the
 * sequence there is nothing to walk.
 *
 * Stays pure: no logging, no side effect. The defect is already
 * reported loudly by the machinery that caused it.
 *
 * No syntax tree is read, so a program that lexes but does not parse is
 * served in full.
 */
function applicability(facts: Facts): boolean {
	return facts.tokens.value?.inputElements !== undefined;
}

/**
 * Derives the scan from the published sequence and the program's own
 * text: every element carrying the fate its kind implies and, where it
 * has one, its mark, plus whether the reading is whole or an account's
 * prefix.
 *
 * On a prefix it also carries the machine's reported **offset** where
 * it gives one, and the machine's own words — the two facts
 * `splitTail` needs, alongside the walk, to divide the text the walk
 * does not cover.
 *
 * ⚠ It does **not** carry the account's boundary. No fact publishes
 * one, and it is derivable without ambiguity from the walk, so
 * `splitTail` derives it there rather than reading a field that would
 * restate it.
 *
 * Derives no input element, and calls nothing — the scanning leaf owns
 * the derivation and its vocabulary, the embodiment publishes the
 * result, and this function reads the published member.
 *
 * Called behind `applicability`, so an unusable embodiment is a caller
 * bug rather than a state to absorb. Applicability has already required
 * the member's presence, but its narrowing does not cross this function
 * boundary, so the check is re-made and a failure **throws**. That throw
 * is unreachable whenever applicability was honored.
 *
 * @throws TypeError when the tokens stage published no input elements on
 *   either arm. The class is the scanning leaf's own for an absent
 *   input: an absent member is a wrong-**kind** case.
 */
function readScan(facts: Facts): Scan {
	const published = facts.tokens.value?.inputElements;
	if (published === undefined) {
		throw new TypeError(
			'scanme readScan: the tokens stage published no input elements; call behind applicability',
		);
	}

	// A stopped scan is refused rather than drawn wrongly
	// (human ruling 2026-09-11, taken at an ar-4 PAUSE): the
	// `reading: 'whole'` below is true only because this guard stands, since
	// it leaves the whole arm as the sole reachable one. No live test reaches
	// this throw, so deleting it reds nothing — which is exactly why it needs
	// saying here.
	if (!facts.tokens.ok) {
		throw new Error('scanme readScan: the partial arm is not implemented');
	}

	// `freezeInPlace`, not `cloneAndFreeze`: the walk and its wrappers are built
	// here, and each `element` it reaches is already frozen by the scanning leaf
	// — whose published elements carry token INDICES, never token objects, so
	// this freeze never reaches a parser token.
	return freezeInPlace({
		reading: 'whole',
		source: facts.source.value,
		walk: published.map((element) => ({
			element,
			fate: 'token-tape',
			marked: false,
		})),
	} satisfies Scan);
}

/**
 * Splits the text the walk does not cover into the two regions a
 * stopped scan draws: what the scanner read but the account cannot
 * represent, and what was reached by nothing.
 *
 * **The account's boundary is derived here, not carried** — no fact
 * publishes it. The bounded sequence tiles the source cut at that
 * boundary, so the boundary is the end of the walk's last element, and
 * `0` on an empty walk.
 *
 * Both regions are slices of the program's text, which is the only
 * source of characters in this lens.
 *
 * **One rule covers every case: the unaccounted read runs from the
 * boundary to the reported offset where one lies past it, and the
 * remainder runs from whichever of the two is later.** So:
 *
 * - a **whole** reading — both empty; the walk covers the program;
 * - a **stopped** scan whose reported offset lies past the boundary —
 *   the unaccounted read is the text between them, always trivia the
 *   scanner completed;
 * - a **stopped** scan with no reported offset, or one whose offset
 *   falls **at or before** the boundary — the unaccounted read is empty
 *   and the remainder runs from the boundary, which is then the
 *   failing turn **plus** whatever trivia the account could not
 *   represent.
 *
 * Stating it as one rule rather than a case list is what keeps the
 * regions tiling on the last two branches, where a fixed
 * `[offset, end)` formula stops tiling or overlaps the walk.
 *
 * This lives in the pure layer rather than in the render because it
 * names two domain regions and carries the degenerate cases above; a
 * render-local formatter would put the module's least obvious
 * derivation where no core test can reach it.
 */
function splitTail(_scan: Scan): TailRegions {
	throw new Error('scanme splitTail: not implemented');
}

/**
 * Moves the position one element forward or back, clamped at both ends
 * so a press with nowhere to go changes nothing.
 *
 * The position **counts elements read**, over one more value than there
 * are elements: `0` is before the scanner has read anything, and the
 * last position is every element read. It is not an index into the walk,
 * and it is not `../spellme/`'s cursor.
 *
 * The only writer of the position. There is no positioning rule beyond
 * the clamp — nothing is skipped, trivia included, because watching
 * whitespace evaporate and a comment lift out is this lens's content.
 *
 * Takes **how many elements there are**, not the walk: the clamp is all
 * it needs, and handing it the whole walk would suggest it reads more.
 */
function step(
	_elementCount: number,
	_position: number,
	_direction: StepDirection,
): number {
	throw new Error('scanme step: not implemented');
}

/**
 * Whether the scanner has read the element at this place in the walk.
 *
 * **Binary.** Which element is *current* is a separate, singleton fact —
 * see `currentIndex` — and it rides `aria-current` on the surface rather
 * than a third value here.
 */
function standingAt(_position: number, _index: number): Standing {
	throw new Error('scanme standingAt: not implemented');
}

/**
 * Which element the scanner **most recently read**, or `null` at
 * position `0`, where nothing has been read and no element is current.
 *
 * The current element is the one whose fate just resolved and the one
 * the learner is looking at — not the one about to be read. That is what
 * makes a press feel like an answer rather than a prompt.
 */
function currentIndex(_position: number): number | null {
	throw new Error('scanme currentIndex: not implemented');
}

// Intentionally unfrozen — `./index.tsx` freezes the composed `Lens`
// object at construction time, the consumer-facing freeze boundary.
const scanmeCore = {
	applicability,
	readScan,
	splitTail,
	step,
	standingAt,
	currentIndex,
};

export default scanmeCore;
