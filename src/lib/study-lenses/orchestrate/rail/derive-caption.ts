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

import type { StageCause } from '../../languages/js/embodiments/js/types.js';
import deepFreezeExcept from '../../lib/utils/deep-freeze-except.js';
import freezeInPlace from '../../lib/utils/freeze-in-place.js';
import type { Caption, EmptyCount, Station, UnreachedCount } from '../types.js';

export default function deriveCaption(
	stations: ReadonlyArray<Station>,
	cause: StageCause | null,
): Caption {
	// Every arm is annotated `: Caption` before it is returned. That annotation
	// is what makes a stray field an excess-property error: `freezeInPlace`
	// infers its own type parameter from whatever it is handed and validates
	// nothing, and the annotation reaches literals only — a spread of the same
	// wrong shape type-checks clean.
	// The cause arm is chosen FIRST, and the empty count is computed only after
	// it is ruled out — a barred rail never counts bare stations it discards.
	const unreached = stations.filter(
		(station) => station.standing === 'waiting',
	).length;

	if (unreached > 0) {
		// Unreachable by contract, on the same footing as the two count
		// narrowings below: a barring edge implies a drawn cause, so a caller
		// holding waiting stations without one has broken that pairing.
		if (cause === null) {
			throw new Error(
				'deriveCaption: a barring edge is drawn and no cause arrived to name it',
			);
		}

		const barred: Caption = {
			holds: 'cause',
			cause,
			unreached: narrowUnreachedCount(unreached),
		};
		// The cause is the caller's and is frozen upstream; freezing it here
		// would reach outside what this deriver owns.
		return deepFreezeExcept(barred, new Set([cause]));
	}

	// The other half of the pairing rule the guard above enforces: past this
	// point no station waits, so a cause that still arrived means the standings
	// and the barring geometry disagree. It sits ABOVE the `empty` binding
	// because an unbarred rail carrying a cause is a defect rather than a rail
	// with a count to take.
	if (cause !== null) {
		throw new Error(
			'deriveCaption: a cause arrived where every phase is reachable',
		);
	}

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

// The count line's domain, as a value: `EmptyCount`'s own members. WHY a
// runtime test guards this and the type system cannot: `satisfies` checks that
// every ELEMENT here is a member, never that every MEMBER is present — a
// dropped or duplicated entry compiles clean, so only an assertion over each
// value catches one.
const EMPTY_COUNTS = [
	1, 2, 3, 4, 5,
] as const satisfies ReadonlyArray<EmptyCount>;

// The unreached count's domain, on the same footing and guarded the same way:
// a suffix of exactly two or three phases waits — `tokens` bars three, `ast`
// and `entwined` bar two, `environment` bars nothing.
const UNREACHED_COUNTS = [
	2, 3,
] as const satisfies ReadonlyArray<UnreachedCount>;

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

// The unreached count's own narrowing, on the same contract as the empty
// count's: reaching its throw means the standings and the barring geometry
// disagree.
function narrowUnreachedCount(count: number): UnreachedCount {
	const withinDomain = UNREACHED_COUNTS.find(
		(candidate) => candidate === count,
	);
	if (withinDomain === undefined) {
		throw new Error(
			`deriveCaption: ${count} waiting phases is outside the unreached count's domain`,
		);
	}

	return withinDomain;
}
