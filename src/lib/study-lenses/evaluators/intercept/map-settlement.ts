/**
 * @file The seam: translate one engine settlement onto intercept's result.
 *
 * TOTAL by a precedence rule over the CARRIED DATA plus exactly one
 * evaluator-owned classification input — intercept's io flag — never a
 * switch on the outcome label: the engine reports five outcomes, but which
 * of them a settlement *is* answers less than what it *carries*
 * (README.md § The seam, step 0 plus run's steps 1–6 mirrored). Step 0
 * splits on the consumer's stop: the cancel route settles `'cancel'`
 * (HR-7's structural drain-cancel arrives on this route too, carrying the
 * events delivered before the unanswered ask), and the fail route settles
 * `'fail'` with the consumer's reason — the machinery's `'failed'`
 * settlement is REAL for intercept because the fail door speaks the
 * engine's own `fail`, so the reason is carried data
 * (`EngineSettlement.failReason`, by reference); the closure-side fail
 * record feeds the pre-ignition inert thunk instead, which never reaches
 * this mapper (DOCS.md § Decisions, the fail-door bullet). The
 * worker-authored halt payload crosses the wire untyped and is narrowed
 * exactly ONCE, here: the natural arm enforces the union's pinned empty
 * members — `loc: null` included — and the throw arm requires the
 * engine's two-value phase and a `null`-or-span-shaped attributed call
 * site whose four position leaves are FINITE NUMBERS — deliberately
 * deeper than the deprecated port's positions-as-objects depth and than
 * run's trip check (the I5 ar-3 round's deepening, human ruling
 * 2026-09-02: this loc has no upstream verb vouching for its leaves, so
 * the record path's leaf-finiteness depth applies); anything less routes
 * to the defensive defect arm rather than being read field by field.
 *
 * WHICH SIDE authored a payload is read from `haltOrigin` and never from
 * the payload's shape (HR-25, and `engine/DOCS.md § Structural
 * constraints` forbids the alternative). An engine-authored record — the
 * creation gate refusing the source intercept posed, on the thread,
 * before any worker existed — is a second record with a second author,
 * and it carries its own single narrowing at its own step, ahead of this
 * one. Intercept is level-blind and serves BOTH execution axes
 * (README.md § The evaluator object, human ruling 2026-08-12), so the
 * gate's `'module'` path is intercept's too; what keeps the arm
 * unreached today is that the gate is unimplemented, never the axis.
 *
 * Engine spellings never reach the result as intercept's OWN words — no
 * engine outcome value is ever an intercept outcome. Quoting is not
 * answering, and the mapper quotes: the machinery's error text rides the
 * timeout and defect arms unreworded, and both defect messages name the
 * settlement's raw outcome, because those two report on a settlement
 * rather than on a program (run's rule, mirrored).
 *
 * This is also where intercept's result-side joins are assembled from the
 * DELIVERED events (HR-12): `visitCounts` counts RECORDS (a console call
 * or an answered dialog — never an ask, never an in-stream error event —
 * so the number is mock-independent) and `eventsByNode` joins EVERY
 * event, asks included, because a join is not a count. Both are keyed by
 * the enriched `nodePath`, and a null-attribution event mints no key —
 * the decided null-key policy: an honest absence over a sentinel bucket,
 * the event itself still riding `events` with its `loc: null`.
 *
 * And this is where intercept's deep freeze lands (the machinery freezes
 * only its own floor). The interior asymmetries are deliberate: the trip
 * and halt crossed a structured clone, so they are fresh allocations
 * nobody else holds — ours to freeze; the io flag arrives already frozen
 * at the io seam and rides the arm unchanged; `events`, `options`, and
 * `entwined` were frozen by their authors, so the deep pass crossing into
 * them is idempotent and preserves the carried references (the
 * non-enumerable graph accessors sit outside the walk by construction —
 * `freezeInPlace` reads enumerable members only, so no accessor is ever
 * invoked here); and the fail arm's `reason` is frozen through — the
 * reference's own behavior (the quarry's fail arm deep-freezes the whole
 * result, reason included).
 */

import freezeInPlace from '@utils/freeze-in-place.js';

import type {
	Entwined,
	NodePath,
} from '../../languages/js/embodiments/js/types.js';
import type {
	EngineError,
	EngineHalt,
	EngineSettlement,
} from '../../languages/js/lib/engine/types.js';

import type {
	InterceptEvent,
	InterceptHalt,
	InterceptIoFlag,
	InterceptLoc,
	InterceptResult,
	MachineryDefectError,
	ResolvedInterceptOptions,
	TimeoutResultError,
} from './types.js';

/**
 * Map one engine settlement onto intercept's result.
 *
 * The precedence, in order: the consumer's stop settles first, whatever
 * else happened — the cancel route as `'cancel'` (the machinery's
 * first-write-wins cancel discards a halt; HR-7's structural drain-cancel
 * is this route) and the fail route as `'fail'` carrying the consumer's
 * reason — outranking even the io flag in both directions (run's step-0
 * ruling 2026-08-19, mirrored). The io flag answers next: an io failure
 * reaches the machinery as its generic causes, so without this step the
 * `'io'` arm would be unreachable. Then an ENGINE-authored stop record,
 * read from `haltOrigin` before any shape-narrowing of the payload: the
 * creation gate refused the source intercept posed, so no worker ever
 * ran. Then a well-formed worker halt recording a throw — the guard's
 * trip when present (structural, never a message match), else the
 * program's own throw with its attributed call site. Then an engine-made
 * error — the budget when that is its structured cause, the machinery
 * defect otherwise. Then a completed run
 * carrying its natural halt is `'complete'` with the run total. Every
 * remaining combination is the defensive defect arm with cause
 * `'unreachable-outcome'`.
 *
 * The engine step's subordination to step 0 and the io flag is deliberate
 * and governed: those precedences are ruled (human ruling 2026-08-19,
 * run's step-0 ruling mirrored) and this seam holds no ruling to reorder
 * them. It is NOT justified by the collision being unreachable — that
 * reasoning is what let both mappers fall a contract behind.
 *
 * Every arm carries the common record: the delivered `events` (the one
 * archive), the `code` and `options` echoes, the result-side `entwined`
 * echo, and the two joins assembled here from the events.
 *
 * @param settlement - The engine's settlement, with whatever it carried.
 * @param ioFlag - intercept's closure-side io classification record, or
 *   `null` when no io failure was recorded; precedence step 1 rides it
 *   onto the `'io'` arm unchanged and re-derives nothing.
 * @param events - Every delivered event, in worker order — carried by
 *   reference onto every arm, and the joins' one input.
 * @param code - The learner's own text, the result echo.
 * @param options - The resolved options echo; its `seconds` feeds only
 *   the timeout arm's `limit`, never the arm selection.
 * @param entwined - The facts' entwined record, gate-guaranteed — echoed
 *   on every arm by reference.
 * @returns intercept's result, deep-frozen through its interior.
 */
export default function mapSettlement(
	settlement: EngineSettlement,
	ioFlag: InterceptIoFlag | null,
	events: readonly InterceptEvent[],
	code: string,
	options: ResolvedInterceptOptions,
	entwined: Entwined,
): InterceptResult {
	const base = { events, code, options, entwined, ...buildJoins(events) };

	// 0. the consumer's stop settles first, the io flag included: the
	// cancel route (first-write-wins; a riding halt is discarded), then
	// the fail route with the carried reason
	if (settlement.outcome === 'cancelled') {
		return freezeInPlace<InterceptResult>({
			...base,
			outcome: 'cancel',
			ok: true,
		});
	}
	if (settlement.outcome === 'failed') {
		return freezeInPlace<InterceptResult>({
			...base,
			outcome: 'fail',
			ok: true,
			reason: settlement.failReason,
		});
	}

	// 1. the io flag answers next, riding the arm unchanged
	if (ioFlag !== null) {
		return freezeInPlace<InterceptResult>({
			...base,
			outcome: 'error',
			ok: false,
			error: ioFlag,
		});
	}

	// 2. a stop record the ENGINE authored — read the origin, never the
	// payload's shape (HR-25); the gate refused the posed source before any
	// worker existed to author one
	if (settlement.haltOrigin === 'engine') {
		return posedSourceRefused(settlement, base);
	}

	// 3. a well-formed worker halt recording a throw — the guard's trip
	// when present (structural, never a message match), else the program's
	// own throw carrying its attributed call site
	const halt = narrowHalt(settlement.halt);
	if (halt !== null && !halt.natural) {
		return freezeInPlace<InterceptResult>(
			halt.trip === null
				? {
						...base,
						outcome: 'error',
						ok: false,
						error: {
							kind: 'javascript',
							name: halt.errorName,
							message: halt.message,
							loc: halt.loc,
							phase: halt.phase,
							iterationCount: halt.iterationCount,
						},
					}
				: {
						...base,
						outcome: 'iteration-limit',
						ok: false,
						error: {
							kind: 'iteration-limit',
							name: halt.errorName,
							message: halt.message,
							iterationCount: halt.iterationCount,
							trip: halt.trip,
						},
					},
		);
	}

	// 4. an engine-made error — the budget when that is its structured
	// cause, the machinery defect otherwise
	if (settlement.error !== undefined) {
		const error = fromEngineError(
			settlement.error,
			options.seconds,
			settlement.durationMs,
		);
		return freezeInPlace<InterceptResult>(
			error.kind === 'timeout'
				? { ...base, outcome: 'timeout', ok: false, error }
				: { ...base, outcome: 'error', ok: false, error },
		);
	}

	// 5. a completed run carrying its natural halt
	if (settlement.outcome === 'completed' && halt !== null) {
		return freezeInPlace<InterceptResult>({
			...base,
			outcome: 'complete',
			ok: true,
			iterationCount: halt.iterationCount,
		});
	}

	// 6. every remaining combination is the defensive defect arm
	return unreachableOutcome(settlement.outcome, base);
}

/**
 * The common record every arm carries, assembled once per settlement —
 * the mirror of `types.ts`'s private `InterceptResultBase`, restated
 * structurally because that base is deliberately unexported (the result
 * union is the contract; its base is plumbing).
 */
type AssembledBase = {
	readonly events: readonly InterceptEvent[];
	readonly code: string;
	readonly options: ResolvedInterceptOptions;
	readonly entwined: Entwined;
	readonly visitCounts: Readonly<Record<NodePath, number>>;
	readonly eventsByNode: Readonly<Record<NodePath, readonly InterceptEvent[]>>;
};

/**
 * The two result-side joins, assembled in one pass over the delivered
 * events (HR-12). `visitCounts` counts RECORDS — a console call or an
 * answered dialog (README.md § Glossary), never a pending ask and never
 * an in-stream error event — so the number is mock-independent: an
 * unmocked dialog's ask and record are two events but one count.
 * `eventsByNode` joins EVERY event, asks and error events included,
 * because a join is not a count. Both are keyed by the enriched
 * `nodePath`; a null-attribution event mints no key in either (the
 * decided null-key policy — the event still rides `events`).
 */
function buildJoins(events: readonly InterceptEvent[]): {
	visitCounts: Record<NodePath, number>;
	eventsByNode: Record<NodePath, readonly InterceptEvent[]>;
} {
	const visitCounts: Record<NodePath, number> = {};
	const eventsByNode: Record<NodePath, InterceptEvent[]> = {};

	for (const event of events) {
		if (event.nodePath === null) {
			continue;
		}
		const joined = eventsByNode[event.nodePath] ?? [];
		// eslint-disable-next-line functional/immutable-data -- the join list grows per delivered event; frozen with the result
		joined.push(event);
		// eslint-disable-next-line functional/immutable-data -- a local accumulator for this one pass; frozen with the result
		eventsByNode[event.nodePath] = joined;
		if (isRecord(event)) {
			// eslint-disable-next-line functional/immutable-data -- a local accumulator for this one pass; frozen with the result
			visitCounts[event.nodePath] = (visitCounts[event.nodePath] ?? 0) + 1;
		}
	}

	return { visitCounts, eventsByNode };
}

/**
 * A RECORD is a completed moment — a console call or an answered dialog
 * (README.md § Glossary). The pending ask and the in-stream error arm
 * are moments but not records, and `visitCounts` counts records only.
 */
function isRecord(event: InterceptEvent): boolean {
	return (
		event.event === 'console' ||
		event.event === 'prompt' ||
		event.event === 'alert' ||
		event.event === 'confirm'
	);
}

/**
 * The deliberate arm for a stop record the ENGINE authored: its creation
 * gate refused the source intercept posed — thread-side, before any
 * worker existed, so no `serializeHalt` of intercept's ever ran. Chosen
 * by reading `settlement.haltOrigin` structurally (HR-25), never by
 * inspecting the payload. run's arm, mirrored with its reasoning intact:
 *
 * `name` is the machinery's own, as on every other defect record — never
 * the engine record's, because a `'SyntaxError'` sitting in a result's
 * `name` reads as the learner's own error, and the refused text is the
 * INSTRUMENTED source, wrapped call expressions and all. The engine's
 * `name` and `message` ride the message as quoted evidence, and `phase`
 * goes unread — the origin already answered what it would have been
 * consulted for. Note that intercept's own deeper narrowing has no
 * business here either: the worker record's call-site check gates a
 * different field on a different record.
 *
 * The POSITION is carried structurally as `posedPosition` (run's rule,
 * mirrored), because HR-25 rejected discarding position at the one place
 * the engine can report it structurally. It matters more here than on
 * run: every call expression is wrapped, so a column on line 1 can sit far
 * from where the learner's own text has it — which makes labelling the
 * coordinate space the difference between data a renderer can convert and
 * a number that quietly lies. The redundant rendering is removed from the
 * quoted words for the same reason; see {@link withoutStatedPosition}.
 *
 * What is NOT yet done, and is named rather than hidden: intercept could
 * go further than run here. The assembly site already builds a per-line
 * column delta table, and extending it across the wrap as well as the
 * guard splice would let this arm report in the LEARNER's own
 * coordinates — which is what HR-25 was for. That is its own increment;
 * mirroring run's shape today imports run's constraint (no wrap, no delta
 * table) into the module that does not have it.
 *
 * The warn stays, because the arm is defect-kinded and the region wants a
 * broken machine loud — but it names what to CHECK rather than what
 * broke, because this route has two possible origins the seam cannot tell
 * apart: instrumentation that mangled the source, or a lens posing an
 * execution axis the facts' own parse goal does not match.
 *
 * The cause names the EVENT, never the blame — the arm's `kind` already
 * carries that. Attribution would be a claim this seam cannot make: the
 * region holds instrumentation assumed-sound (human ruling 2026-08-12),
 * and a lens may pose an axis the facts' own goal does not match, which
 * refuses a learner's own program for the learner's own reason.
 *
 * A payload claiming `'engine'` that is not an `EngineHalt` is a
 * settlement the mapper genuinely cannot answer — the defensive arm,
 * whose message is then true.
 */
function posedSourceRefused(
	settlement: EngineSettlement,
	base: AssembledBase,
): InterceptResult {
	const record = narrowEngineHalt(settlement.halt);
	if (record === null) {
		return unreachableOutcome(settlement.outcome, base);
	}

	console.warn(
		`intercept: the engine refused the source intercept posed (outcome "${settlement.outcome}"). Check the wrap and the guard splice, and check that the posed execution axis matches the facts' parse goal.`,
	);
	const words = `${record.name}: ${withoutStatedPosition(record.message, record.position)}`;
	return freezeInPlace<InterceptResult>({
		...base,
		outcome: 'error',
		ok: false,
		error: {
			kind: 'defect',
			name: 'Error',
			message: `intercept posed a source the engine refused before any worker ran (outcome "${settlement.outcome}") — ${words}`,
			cause: 'posed-source-refused',
			...(record.position === null ? {} : { posedPosition: record.position }),
		},
	});
}

/**
 * The engine's words with a position rendering removed, when the removed
 * text is provably the SAME position the arm carries structurally (run's
 * rule, mirrored). Acorn writes its coordinate into its own message, so
 * quoting verbatim beside a structured `posedPosition` would show one
 * position twice — once labelled with its coordinate space, once bare —
 * and the bare copy is the one HR-25 was opened to prevent. It matters
 * more here than on run: the wrap moves columns on every line it touches.
 *
 * This is NOT the message-matching the engine forbids, which is about
 * RECOVERING data from prose for want of a structured carriage. The
 * carriage is what we hold, and the match is the test — a parenthetical
 * saying anything else survives untouched.
 */
function withoutStatedPosition(
	message: string,
	position: { line: number; column: number } | null,
): string {
	if (position === null) {
		return message;
	}
	const stated = ` (${position.line}:${position.column})`;
	return message.endsWith(stated) ? message.slice(0, -stated.length) : message;
}

/**
 * The ENGINE record's narrowing — a second site, and not a second reading
 * of the same data: {@link narrowHalt} owns the worker-authored stop
 * record, which crosses the wire, while this one is authored thread-side
 * and never clones. `haltOrigin` has already classified; this validates
 * only what the arm reads — the two words, and the finiteness of the
 * position when one is there — so a malformed payload can never put
 * `undefined` machine words in front of a learner. `phase` goes
 * unchecked because it goes unread; `line` and `column` are read, so their
 * finiteness is checked. Any field that merely LOOKS like the worker
 * record's attributed call site goes unread and unchecked alike.
 *
 * It returns a PROJECTION and never `EngineHalt` itself, deliberately
 * (run's rule, mirrored): promising all five while verifying fewer
 * would hand back a `phase: 'nonsense'` typed as sound, on a seam whose
 * one certainty is that a second consumer arrives when the gate lands.
 */
function narrowEngineHalt(payload: unknown): NarrowedEngineHalt | null {
	if (typeof payload !== 'object' || payload === null) {
		return null;
	}
	const { name, message, line, column } = payload as Partial<EngineHalt>;
	if (typeof name !== 'string' || typeof message !== 'string') {
		return null;
	}
	const hasPosition = Number.isFinite(line) && Number.isFinite(column);
	return {
		name,
		message,
		position: hasPosition
			? { line: line as number, column: column as number }
			: null,
	};
}

/**
 * What the arm gets from an engine record: the two words it always has,
 * and the position when the parser reached a verdict with one. A
 * projection, never `EngineHalt` itself (run's rule, mirrored). `null`
 * rather than absent purely defensively — a total narrowing must answer
 * for an absent optional. HR-26's abstain routes an undecided parse AWAY
 * from this arm, authoring no record at all, and it declined a
 * positionless engine halt by name. The optionality of `line`/`column`
 * belongs to the worker-side default author, whose records never reach
 * here; HR-26 noted the shape also absorbs a positionless payload at no
 * extra cost, while barring the gate from emitting one. A gate-authored
 * record without a position would therefore be a contract violation,
 * handled rather than trusted.
 */
type NarrowedEngineHalt = {
	readonly name: string;
	readonly message: string;
	readonly position: { readonly line: number; readonly column: number } | null;
};

/**
 * The engine's own error, in the reference vocabulary. The budget answers
 * as the timeout arm's error — the resolved budget echoed as `limit`, the
 * consumed budget the machinery already computed as `durationMs`
 * (`EngineSettlement.durationMs`); every machinery cause mirrors
 * structurally onto the defect arm. The engine's timeout cause is
 * deliberately not mirrored into {@link MachineryDefectError} — the
 * timeout kind already says it, and a second copy of one fact is what
 * this contract avoids (run's rule, mirrored).
 */
function fromEngineError(
	error: EngineError,
	seconds: number,
	durationMs: number,
): TimeoutResultError | MachineryDefectError {
	if (error.cause === 'timeout') {
		return {
			kind: 'timeout',
			name: error.name,
			message: error.message,
			limit: seconds,
			durationMs,
		};
	}
	return {
		kind: 'defect',
		name: error.name,
		message: error.message,
		cause: error.cause,
	};
}

/**
 * The defensive arm: a combination intercept's surface cannot produce
 * reached the mapper — a completed settlement missing its halt, a payload
 * that failed the narrowing, or an outcome nothing above claimed. Loud in
 * development and well-formed at the learner — never `undefined` machine
 * words — because the honest answer to "this cannot happen" is to say
 * so, not to guess which arm was meant (run's rule, mirrored: no machine
 * ran → no machinery cause is honest).
 */
function unreachableOutcome(
	outcome: EngineSettlement['outcome'],
	base: AssembledBase,
): InterceptResult {
	console.warn(
		`intercept: unreachable engine settlement reached map-settlement (outcome "${outcome}"). This is a machinery defect, not a learner error.`,
	);
	return freezeInPlace<InterceptResult>({
		...base,
		outcome: 'error',
		ok: false,
		error: {
			kind: 'defect',
			name: 'Error',
			message: `intercept received an engine settlement it cannot map (outcome "${outcome}")`,
			cause: 'unreachable-outcome',
		},
	});
}

/**
 * The halt payload's ONE narrowing site. It crossed the wire as untyped
 * clone data; anything failing the full discriminated shape is `null`,
 * which routes to the defensive arm rather than being read field by
 * field. The natural arm enforces the union's pinned empty members —
 * `loc: null` included, intercept's own fifth pin (run's strict-natural
 * ruling 2026-08-26, extended to the loc member this unit adds); the
 * throw arm requires the engine's two-value phase, so the mapper reads
 * an `ErrorPhase`, never a fabricated default, and an attributed call
 * site that is `null` or a span at leaf depth.
 */
function narrowHalt(payload: unknown): InterceptHalt | null {
	if (typeof payload !== 'object' || payload === null) {
		return null;
	}
	const { natural, errorName, message, trip, iterationCount, phase, loc } =
		payload as Partial<InterceptHalt>;
	if (typeof natural !== 'boolean' || typeof iterationCount !== 'number') {
		return null;
	}
	if (natural) {
		const wordsArePinnedEmpty = errorName === '' && message === '';
		const attributionIsPinnedNull =
			trip === null && phase === null && loc === null;
		return wordsArePinnedEmpty && attributionIsPinnedNull
			? (payload as InterceptHalt)
			: null;
	}
	const wordsAreSound =
		typeof errorName === 'string' && typeof message === 'string';
	const phaseIsSound = phase === 'creation' || phase === 'evaluation';
	const attributionIsSound = isTripShaped(trip) && isLocShaped(loc);
	return wordsAreSound && phaseIsSound && attributionIsSound
		? (payload as InterceptHalt)
		: null;
}

/**
 * `null`, or a trip carrying its two named parts down to the span's two
 * positions. The leaf finiteness checks stay iteration-guard's:
 * `readLimitTrip` accepts a trip at full depth worker-side before it is
 * ever stamped onto a halt, so duplicating that predicate here would put
 * its acceptance rule in two places (run's depth, mirrored with its
 * AR-4 2026-08-26 deepening). What this owns is that the field arriving
 * over the wire is trip-SHAPED at all — an empty object, and an empty
 * `loc`, must not reach a consumer typed to read `trip.loc.start.line`.
 */
function isTripShaped(trip: unknown): boolean {
	if (trip === null) {
		return true;
	}
	if (typeof trip !== 'object') {
		return false;
	}
	const { loopIndex, loc } = trip as { loopIndex?: unknown; loc?: unknown };
	if (
		typeof loopIndex !== 'number' ||
		typeof loc !== 'object' ||
		loc === null
	) {
		return false;
	}
	const { start, end } = loc as { start?: unknown; end?: unknown };
	return (
		typeof start === 'object' &&
		start !== null &&
		typeof end === 'object' &&
		end !== null
	);
}

/**
 * `null`, or a span whose four position leaves are FINITE NUMBERS — the
 * record path's leaf-finiteness depth, deliberately DEEPER than the
 * deprecated port's positions-as-objects check and than `isTripShaped`
 * beside it (the I5 ar-3 round's deepening, human ruling 2026-09-02): a
 * trip's leaves were validated worker-side by iteration-guard's own verb
 * before the stamp, but the halt's attributed call site has no upstream
 * verb vouching for its leaves — this site is its only gate, so a forged
 * or empty leaf must not ride the `'javascript'` arm to a consumer typed
 * to read `error.loc.start.line`. An absent key fails (the halt declares
 * `loc` required); `null` passes as the stated no-attribution arm.
 */
function isLocShaped(loc: unknown): boolean {
	if (loc === null) {
		return true;
	}
	if (typeof loc !== 'object') {
		return false;
	}
	const { start, end } = loc as Partial<InterceptLoc>;
	return isPositionShaped(start) && isPositionShaped(end);
}

/** A position at leaf depth: `line` and `column` both finite numbers. */
function isPositionShaped(position: unknown): boolean {
	if (typeof position !== 'object' || position === null) {
		return false;
	}
	const { line, column } = position as { line?: unknown; column?: unknown };
	return Number.isFinite(line) && Number.isFinite(column);
}
