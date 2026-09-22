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
	BakedSite,
	Collector,
	CollectorInput,
	LifecyclePhase,
	TraceEvent,
} from '../types.js';

import buildExpressionStatementEvent from './events/build-expression-statement-event.js';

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
		// The uncurried slice/push — array work without consulting the live
		// Array.prototype members a learner may have replaced (spread and a
		// plain .push would); push matters because emissions happen DURING
		// learner execution.
		slice: Function.prototype.call.bind(Array.prototype.slice) as (
			array: readonly TraceEvent[],
		) => TraceEvent[],
		push: Function.prototype.call.bind(Array.prototype.push) as (
			array: TraceEvent[],
			entry: TraceEvent,
		) => number,
	};

	// 2. Seed the run's record — the emission ordinal and the per-run
	//    accumulators (the module's declared mutable-state exception,
	//    README § Glossary).
	let nextStep = 0;
	const recorded: TraceEvent[] = [];
	const visitCounts: Record<string, number> = {};
	let sites: readonly BakedSite[] = [];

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
	 * residual gates arrive with their feature increments; today's two
	 * emission sources both pass ungated by design — anchors pass every
	 * gate by ruling, and es() feeds the statement layer no residual gate
	 * exists for yet (name/range/data gating is its own later increment). */
	function emit(event: Unstamped<TraceEvent>): void {
		nextStep = nextStep + 1;
		// WHY the cast: the spread widens the union member, and TS cannot
		// re-associate {...event, step} back to its own branch — a known
		// expressiveness gap, not a validation hole; each call site's
		// literal is compile-checked against Unstamped<TraceEvent> first.
		const numbered = latched.freeze({ ...event, step: nextStep }) as TraceEvent;
		latched.push(recorded, numbered);
	}

	return latched.freeze({
		// The injected surface is machinery, not consumer API (the baked
		// coupling types.ts deliberately leaves untyped): register decodes
		// the site table the transform baked as the program's first body
		// statement (it runs BEFORE any learner statement, so live array
		// methods are safe by timing there); es reports a captured site —
		// visit count bumped once per evaluation at entry, pre-residual-gate
		// — and c is the gated-off point's meta-control touch, whose site
		// counter lands with the counting increment.
		global: latched.freeze({
			register: function register(tuples: readonly SiteTuple[]): void {
				sites = tuples.map((tuple) => decodeSite(tuple));
			},
			es: function reportExpressionStatement(index: number): void {
				const site = sites[index];
				if (!site) {
					// Unreachable by construction (es indexes and the register
					// table mint from ONE bakeStatementWraps pass) — the loud
					// guard exists for regressions in that coupling. It is an
					// ordinary Error a learner catch CAN swallow; whether it
					// joins the caps' structural-marker discipline is the
					// counting increment's call, where readCapTrip lands.
					throw new Error(
						`collector protocol defect: unregistered site ${String(index)}`,
					);
				}
				// eslint-disable-next-line functional/immutable-data -- the per-run visit record (the declared exception)
				visitCounts[site.nodePath] = (visitCounts[site.nodePath] ?? 0) + 1;
				emit(buildExpressionStatementEvent(site));
			},
			// The touch takes the site index its counter will consume when
			// the counting increment lands; the baked decision structure
			// exists now.
			c: function touchCountOnly(_index: number): void {
				// The count touch's site counter lands with the counting
				// increment.
			},
		}),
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

/** The register call's positional tuple — the transform's baked spelling:
 * [nodePath, type, start, end, l0, c0, l1, c1, source]. */
type SiteTuple = readonly [
	string,
	string,
	number,
	number,
	number,
	number,
	number,
	number,
	string,
];

function decodeSite(tuple: SiteTuple): BakedSite {
	const [nodePath, type, start, end, l0, c0, l1, c1, source] = tuple;
	return {
		nodePath,
		type,
		start,
		end,
		loc: { start: { line: l0, column: c0 }, end: { line: l1, column: c1 } },
		source,
	};
}
