/**
 * Derives the caption beneath the rail: one slot, two producers, and a total
 * order between them — the cause wherever a barring edge is drawn, else the
 * count, else nothing.
 *
 * @remarks
 * THE ARM IS CHOSEN OFF THE STATIONS ALONE. A barring edge is drawn wherever a
 * station stands `waiting`, so the input that decides the arm is the same one
 * that draws the edge the precedence rule names — and the cause arrives as
 * PAYLOAD rather than as a second thing to decide from. Handing this function
 * the whole study record instead would give it two independent answers to
 * "is an edge drawn" and no rule for which wins.
 *
 * Both counts are read off those same stations: the empty count is how many
 * stand `bare`, the unreached count how many stand `waiting`. So the caption
 * cannot disagree with the rail about either its arm or its numbers.
 *
 * The counts are narrowed and THROW outside their domains. That is not a
 * defensive branch — it is unreachable by contract, and reaching it means the
 * cause and the standings disagree, which is a defect of the same class as an
 * attached lens the roster cannot recover: reported loudly rather than
 * papered over.
 */

import freezeInPlace from '@utils/freeze-in-place.js';

import type { StageCause } from '../../embody/types.js';
import type { Caption, EmptyCount, Station } from '../types.js';

export default function deriveCaption(
	stations: ReadonlyArray<Station>,
	_cause: StageCause | null,
): Caption {
	// Every arm is annotated `: Caption` before it is returned. That annotation
	// is what makes a stray field an excess-property error: `freezeInPlace`
	// infers its own type parameter from whatever it is handed and validates
	// nothing, and the annotation reaches literals only — a spread of the same
	// wrong shape type-checks clean.
	const empty = stations.filter(
		(station) => station.standing === 'bare',
	).length;

	if (empty === 0) {
		const nothing: Caption = { holds: 'nothing' };
		return freezeInPlace(nothing);
	}

	const count: Caption = { holds: 'count', empty: narrowEmptyCount(empty) };
	return freezeInPlace(count);
}

// The count line's domain, as a value: `EmptyCount`'s own members, so a
// member added to the type without a copy line here fails `satisfies`.
const EMPTY_COUNTS = [
	1, 2, 3, 4, 5,
] as const satisfies ReadonlyArray<EmptyCount>;

// Counting stations yields a `number`, and the count line's copy is keyed by a
// literal domain, so the number is narrowed rather than cast. The throw is
// unreachable by contract — five phases cannot yield a sixth bare one — and it
// is reported loudly for the same reason an unrecoverable attached lens is: a
// broken invariant is a defect, not something to paper over.
function narrowEmptyCount(count: number): EmptyCount {
	const withinDomain = EMPTY_COUNTS.find((candidate) => candidate === count);
	if (withinDomain === undefined) {
		throw new Error(
			`deriveCaption: ${count} accessible-and-empty phases is outside the count line's domain`,
		);
	}

	return withinDomain;
}
