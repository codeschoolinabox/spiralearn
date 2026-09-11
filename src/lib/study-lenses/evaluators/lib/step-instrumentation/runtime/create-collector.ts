/**
 * One run's collector (program realm): the injectable global, the four
 * counting concerns (sites — text-derived observation points, anchor
 * family contributing its one ratified count; emission ordinals;
 * per-loop-entry iteration counters; per-nodePath visit counts), VR at
 * capture, latched intrinsics, log parking, the three caps as marked
 * throws, and the lifecycle-anchor family minted from the programStamp.
 *
 * Adapts the klve collector protocol (Kelley van Evert, jsviz.klve.nl)
 * and the semantics tracer's emit discipline (count → gate → number →
 * stamp → freeze).
 *
 * @param input - namespace + programStamp + the residual runtime options
 *   + the caps.
 * @returns The collector: the injectable `global`, `events()`,
 *   `visitCounts()`.
 */
import type {
	Collector,
	CollectorInput,
	LifecyclePhase,
	TraceEvent,
} from '../types.js';

export default function createCollector(input: CollectorInput): Collector {
	const { programStamp } = input;

	// CREATION is its own moment (DOCS § Structural constraints: arming
	// precedes execution) — everything below runs before any learner code
	// can execute or redefine.

	// 1. Latch — the intrinsics the collector relies on, captured before
	//    learner code runs (the engine's own discipline; binding, not
	//    object). Grows as later increments need more reads — Date.now
	//    joins when the maxTime clock's t0 lands with the counting rows,
	//    and the site counter's seed-at-1 (the anchor family's one
	//    ratified contribution, the B1 ruling) lands there too: a seeded
	//    counter nothing reads yet cannot exist under noUnusedLocals. The
	//    caps (maxSites/maxTime/maxIterations) are accepted on the input
	//    and land with the same counting increment's tripping mechanism.
	//    WHY not @utils/freeze-in-place here: its internals call raw,
	//    un-latched Object.freeze/Object.values — reusing it would undo
	//    exactly the defense this latch exists for.
	const latched = {
		freeze: Object.freeze.bind(Object),
		// The uncurried slice — array copies without consulting the live
		// Array.prototype[Symbol.iterator] a learner may have replaced
		// (spread would).
		slice: Function.prototype.call.bind(Array.prototype.slice) as (
			array: readonly TraceEvent[],
		) => TraceEvent[],
	};

	// 2. Seed the run's record — the emission ordinal and the per-run
	//    accumulators (the module's declared mutable-state exception,
	//    README § Glossary).
	let nextStep = 0;
	const recorded: TraceEvent[] = [];
	const visitCounts: Record<string, number> = {};

	// 3. Mint the anchor family from the stamp — asserted lifecycle
	//    markers (source → tokens → ast → environment), each at nodePath
	//    '$' with the whole-program stamp, passing every residual gate by
	//    design (klve-081's capability re-homed).
	for (const phase of ANCHOR_PHASES) {
		emit({
			semantics: 'lifecycle',
			category: 'lifecycle',
			phase,
			nodePath: '$',
			type: 'Program',
			loc: programStamp.loc,
			start: programStamp.start,
			end: programStamp.end,
			source: programStamp.source,
		});
	}

	/** The emit discipline's tail — gate → number → stamp → freeze. The
	 * residual gates arrive with their feature increments; every emission
	 * today is an anchor, which passes every gate by design. */
	function emit(event: Unstamped<TraceEvent>): void {
		nextStep = nextStep + 1;
		// WHY the cast: the spread widens the union member, and TS cannot
		// re-associate {...event, step} back to its own branch — a known
		// expressiveness gap, not a validation hole; each call site's
		// literal is compile-checked against Unstamped<TraceEvent> first.
		const numbered = latched.freeze({ ...event, step: nextStep }) as TraceEvent;
		// eslint-disable-next-line functional/immutable-data -- accumulating into the per-run record IS the collector's job (the declared exception)
		recorded.push(numbered);
	}

	return latched.freeze({
		// The injected surface is machinery, not consumer API — it grows
		// the baked report/count members with the first capture wraps; the
		// anchors need nothing injected.
		global: latched.freeze({}),
		events: function events(): readonly TraceEvent[] {
			return latched.freeze(latched.slice(recorded));
		},
		visitCounts: function readVisitCounts(): Readonly<Record<string, number>> {
			return latched.freeze({ ...visitCounts });
		},
	});
}

const ANCHOR_PHASES: readonly LifecyclePhase[] = [
	'source',
	'tokens',
	'ast',
	'environment',
];

/** An event before its ordinal — Omit distributed over the union (a bare
 * Omit<TraceEvent, 'step'> collapses to the common keys only). */
type Unstamped<Event> = Event extends unknown ? Omit<Event, 'step'> : never;
