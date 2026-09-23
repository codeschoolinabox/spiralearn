/**
 * @file The seam: translate one engine settlement onto run's result.
 *
 * TOTAL by a precedence rule over the CARRIED DATA plus exactly one
 * evaluator-owned classification input — run's io flag — never a switch
 * on the outcome label: the engine reports five outcomes, but which of
 * them a settlement *is* answers less than what it *carries*
 * (README.md § The seam, steps 0-6). The worker-authored halt payload
 * crosses the wire untyped and is narrowed exactly ONCE, here; anything
 * failing the narrowing routes to the defensive defect arm rather than
 * being read field by field. WHICH payload a settlement carries is read
 * from `haltOrigin` and never from the payload's shape (HR-25): a stop
 * record the engine authored on the thread is a second, separately
 * narrowed record, and its step precedes the worker record's narrowing.
 * Engine spellings never reach the result as run's OWN words — no engine
 * outcome value is ever a run outcome (T1's composition). Quoting is not
 * answering, and the mapper quotes: the machinery's error text rides the
 * timeout and defect arms unreworded, and both defect messages name the
 * settlement's raw outcome, because those two report on a settlement
 * rather than on a program.
 *
 * This is also where run's deep freeze lands (the machinery freezes only
 * its own floor). The interior asymmetries are deliberate: the trip
 * crossed a structured clone, so it is a fresh allocation nobody else
 * holds — ours to freeze; the io flag arrives already frozen at run's io
 * seam and rides the arm unchanged; and the ast echo was frozen by the
 * embodiment (freeze-what-you-own), so the deep pass crossing into it is
 * idempotent and preserves the gate-guaranteed reference.
 */

import type { Program } from 'acorn';

import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type {
	EngineError,
	EngineHalt,
	EngineSettlement,
} from '../../lib/engine/types.js';

import type {
	LimitTrip,
	MachineryDefectError,
	RunHalt,
	RunIoFlag,
	RunResult,
	TimeoutResultError,
} from './types.js';

/**
 * Map one engine settlement onto run's result.
 *
 * The precedence, in order: a consumer-ended run settles `'cancel'`,
 * whatever else happened — the explicit stop outranks even the io flag
 * (human ruling 2026-08-19). The io flag answers next: an io failure
 * reaches the machinery as its generic call-error cause, so without this
 * step the `'io'` arm would be unreachable. Then an ENGINE-authored stop
 * record, read from `haltOrigin` before any shape-narrowing of the
 * payload: the creation gate refused the source run posed, so no worker
 * ever ran. Then a well-formed worker halt recording a throw — the
 * guard's trip when present (structural, never a message match), else the
 * program's own throw. Then an engine-made error — the budget when that
 * is its structured cause, the machinery defect otherwise. Then a
 * completed run carrying its natural halt is `'complete'`. Every
 * remaining combination is the defensive defect arm with cause
 * `'unreachable-outcome'` — including the machinery's `'failed'` outcome,
 * which run's surface cannot produce.
 *
 * The engine step's subordination to steps 0 and 1 is deliberate and
 * governed: those precedences are ruled (human ruling 2026-08-19) and this
 * seam holds no ruling to reorder them. It is NOT justified by the
 * collision being unreachable — that reasoning is what let this mapper
 * fall behind the settlement contract in the first place.
 *
 * @param settlement - The engine's settlement, with whatever it carried.
 * @param ioFlag - run's closure-side io classification record, or `null`
 *   when no io failure was recorded; precedence step 1 rides it onto the
 *   `'io'` arm unchanged and re-derives nothing.
 * @param ast - The facts' parsed root, gate-guaranteed — echoed on every
 *   arm by reference.
 * @param seconds - The resolved budget the handle echoes; it feeds only
 *   the timeout arm's `limit` echo, never the arm selection — the io
 *   flag stays the mapper's one evaluator-owned classification input.
 * @returns run's result, deep-frozen through its interior.
 */
export default function mapSettlement(
	settlement: EngineSettlement,
	ioFlag: RunIoFlag | null,
	ast: Program,
	seconds: number,
): RunResult {
	// 0. the consumer's explicit stop outranks everything, the io flag
	// included; the machinery's first-write-wins cancel discards any halt
	if (settlement.outcome === 'cancelled') {
		return freezeInPlace<RunResult>({ outcome: 'cancel', ok: false, ast });
	}

	// 1. the io flag answers next, riding the arm unchanged
	if (ioFlag !== null) {
		return freezeInPlace<RunResult>({
			outcome: 'error',
			ok: false,
			ast,
			error: ioFlag,
		});
	}

	// 2. a stop record the ENGINE authored — read the origin, never the
	// payload's shape (HR-25); the gate refused the posed source before any
	// worker existed to author one
	if (settlement.haltOrigin === 'engine') {
		return posedSourceRefused(settlement, ast);
	}

	// 3. a well-formed worker halt recording a throw — the guard's trip when
	// present (structural, never a message match), else the program's own
	const halt = narrowHalt(settlement.halt);
	if (halt !== null && !halt.natural) {
		return freezeInPlace<RunResult>(
			halt.trip === null
				? {
						outcome: 'error',
						ok: false,
						ast,
						error: {
							kind: 'javascript',
							name: halt.errorName,
							message: halt.message,
							phase: halt.phase,
							iterationCount: halt.iterationCount,
						},
					}
				: {
						outcome: 'iteration-limit',
						ok: false,
						ast,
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
			seconds,
			settlement.durationMs,
		);
		return freezeInPlace<RunResult>(
			error.kind === 'timeout'
				? { outcome: 'timeout', ok: false, ast, error }
				: { outcome: 'error', ok: false, ast, error },
		);
	}

	// 5. a completed run carrying its natural halt
	if (settlement.outcome === 'completed' && halt !== null) {
		return freezeInPlace<RunResult>({
			outcome: 'complete',
			ok: true,
			ast,
			iterationCount: halt.iterationCount,
		});
	}

	// 6. every remaining combination is the defensive defect arm
	return unreachableOutcome(settlement.outcome, ast);
}

/**
 * The deliberate arm for a stop record the ENGINE authored: its creation
 * gate refused the source run posed — thread-side, before any worker
 * existed, so no `serializeHalt` of run's ever ran. Chosen by reading
 * `settlement.haltOrigin` structurally (HR-25), never by inspecting the
 * payload, which is the technique `engine/DOCS.md § Structural
 * constraints` forbids.
 *
 * The words are split by what the arm may honestly claim. `name` is the
 * machinery's own, as on every other defect record — never the engine
 * record's, because a `'SyntaxError'` sitting in a result's `name` reads
 * as the learner's own error, and the refused text is the INSTRUMENTED
 * source. The engine's `name` and `message` ride the message instead, as
 * quoted evidence, and `phase` goes unread — the origin already answered
 * what it would have been consulted for.
 *
 * The POSITION is carried, structurally, as `posedPosition`, and that is
 * HR-25's own instruction rather than a concession to it: "the axis exists
 * to fix a POSITION defect — today a learner's syntax error is reported
 * against a brace the learner never typed — so discarding position at the
 * one place the engine can report it structurally was rejected". An
 * earlier revision of this arm read no position and quoted acorn's message
 * whole, which discarded the recoverable half and shipped the unrecoverable
 * half: the coordinate still reached the reader, as prose, unlabelled, with
 * no way for a renderer to convert or suppress it. Labelled data a consumer
 * can act on is the honest form; a caveat sentence beside a bare `(1:8)` is
 * not. The redundant rendering is removed from the quoted words for that
 * reason — see {@link withoutStatedPosition}.
 *
 * The warn stays, because the arm is defect-kinded and the region wants a
 * broken machine loud — but it names what to CHECK rather than what
 * broke, because this route has two possible origins and the seam cannot
 * tell them apart: instrumentation that mangled the source, or a lens
 * posing an execution axis the facts' own parse goal does not match.
 *
 * The cause names the EVENT, never the blame — the arm's `kind` already
 * carries that. Attribution would be a claim this seam cannot make: the
 * region holds instrumentation assumed-sound (human ruling 2026-08-12),
 * and a lens may pose an axis the facts' own goal does not match, which
 * refuses a learner's own program for the learner's own reason.
 *
 * A payload claiming `'engine'` that is not an `EngineHalt` is a
 * settlement the mapper genuinely cannot answer — the defensive arm, whose
 * message is then true.
 */
function posedSourceRefused(
	settlement: EngineSettlement,
	ast: Program,
): RunResult {
	const record = narrowEngineHalt(settlement.halt);
	if (record === null) {
		return unreachableOutcome(settlement.outcome, ast);
	}

	console.warn(
		`run: the engine refused the source run posed (outcome "${settlement.outcome}"). Check the instrumentation, and check that the posed execution axis matches the facts' parse goal.`,
	);
	const words = `${record.name}: ${withoutStatedPosition(record.message, record.position)}`;
	return freezeInPlace<RunResult>({
		outcome: 'error',
		ok: false,
		ast,
		error: {
			kind: 'defect',
			name: 'Error',
			message: `run posed a source the engine refused before any worker ran (outcome "${settlement.outcome}") — ${words}`,
			cause: 'posed-source-refused',
			...(record.position === null ? {} : { posedPosition: record.position }),
		},
	});
}

/**
 * The engine's words with a position rendering removed, when the removed
 * text is provably the SAME position the arm carries structurally.
 *
 * Acorn writes its coordinate into its own message as a trailing
 * `(line:column)`, so quoting the message verbatim beside a structured
 * `posedPosition` would put one position in front of a reader twice — once
 * labelled with the coordinate space it belongs to, once bare. The bare
 * one is the harmful copy: HR-25 exists because a learner pointed at a
 * position in text they never wrote is the defect the whole axis was
 * opened to fix.
 *
 * This is NOT the message-matching the engine forbids. That prohibition
 * is about RECOVERING data from a string — reading a position out of prose
 * because no structured carriage exists. Here the structured carriage is
 * what we already hold, and the match is the test: the rendering is
 * removed only when its numbers equal the ones the record declared, so a
 * message whose parenthetical says something else survives untouched.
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
 * of the same data: {@link narrowHalt} owns the worker-authored payload,
 * which crosses the wire, while this one is authored thread-side and never
 * clones. `haltOrigin` has already classified; this validates only what the arm
 * reads — the two words, and the finiteness of the position when one is
 * there — so a malformed payload can never put `undefined` machine words
 * in front of a learner.
 *
 * It returns a PROJECTION and never `EngineHalt` itself, deliberately.
 * `phase` goes unchecked because it goes unread; `line` and `column` are
 * read, so their finiteness is checked. A function that promised all five
 * while verifying fewer would hand back a `phase: 'nonsense'` typed as
 * sound, and this is a seam whose one certainty is that a second consumer
 * arrives when the gate lands. Narrowing the return keeps every member the arm
 * does NOT read — `phase` above all — out of reach without the checks
 * that would earn it, which is the right order.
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
 * What the arm actually gets from an engine record: the two words it
 * always has, and the position when the parser reached a verdict with one.
 * A projection, never `EngineHalt` itself — promising five members while
 * checking some of them is the trust this seam declines to extend, and
 * `phase` stays unread because the origin already said everything the
 * classification needed.
 *
 * `position` is `null` rather than absent purely defensively — a total
 * narrowing must answer for an absent optional. It is NOT a case HR-26's
 * abstain rule produces: an undecided parse authors no engine record at
 * all and the run proceeds to the worker as though the path were ungated,
 * so that rule routes the undecided AWAY from this arm rather than into
 * it. HR-26 went further and CONSIDERED a positionless engine halt
 * explicitly, declining it — "Two alternatives were posed and declined — a
 * positionless engine halt (refuses a program it never judged) and a
 * `worker-error` engine defect" — so this is a quotation rather than an
 * inference. The optionality of `line`/`column` belongs to the worker-side
 * default author, which leaves them unfilled and stamps
 * `haltOrigin: 'worker'`, so its records never reach here; HR-26 noted the
 * shape also absorbs a positionless payload at no extra cost, while barring
 * the gate from emitting one. A gate-authored record without a position
 * would therefore be a contract violation; this handles it rather than
 * trusting it.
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
 * this contract avoids.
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
 * The defensive arm: a combination run's surface cannot produce reached
 * the mapper — the machinery's `'failed'` outcome (run installs no
 * `fail`), a completed settlement missing its halt, or a payload that
 * failed the narrowing. Loud in development and well-formed at the
 * learner — never `undefined` machine words — because the honest answer
 * to "this cannot happen" is to say so, not to guess which arm was meant
 * (pin run:289: no machine ran → no machinery cause is honest).
 */
function unreachableOutcome(
	outcome: EngineSettlement['outcome'],
	ast: Program,
): RunResult {
	console.warn(
		`run: unreachable engine settlement reached map-settlement (outcome "${outcome}"). This is a machinery defect, not a learner error.`,
	);
	return freezeInPlace<RunResult>({
		outcome: 'error',
		ok: false,
		ast,
		error: {
			kind: 'defect',
			name: 'Error',
			message: `run received an engine settlement it cannot map (outcome "${outcome}")`,
			cause: 'unreachable-outcome',
		},
	});
}

/**
 * The halt payload's ONE narrowing site. It crossed the wire as untyped
 * clone data; anything failing the full discriminated shape is `null`,
 * which routes to the defensive arm rather than being read field by
 * field. The natural arm enforces the union's pinned empty members —
 * a human ruling 2026-08-26 (relayed via the orchestrator), stricter
 * than the deprecated port's narrowing, because the committed type says
 * no impossible state is representable; the throw arm requires the
 * engine's two-value phase, so the mapper reads an `ErrorPhase`, never a
 * fabricated default.
 */
function narrowHalt(payload: unknown): RunHalt | null {
	if (typeof payload !== 'object' || payload === null) {
		return null;
	}
	const { natural, errorName, message, trip, iterationCount, phase } =
		payload as Partial<RunHalt>;
	if (typeof natural !== 'boolean' || typeof iterationCount !== 'number') {
		return null;
	}
	if (natural) {
		const pinsHold =
			errorName === '' && message === '' && trip === null && phase === null;
		return pinsHold ? (payload as RunHalt) : null;
	}
	const wordsAreSound =
		typeof errorName === 'string' && typeof message === 'string';
	const phaseIsSound = phase === 'creation' || phase === 'evaluation';
	return wordsAreSound && phaseIsSound && isTripShaped(trip)
		? (payload as RunHalt)
		: null;
}

/**
 * `null`, or a trip carrying its two named parts down to the span's two
 * positions. The leaf finiteness checks stay iteration-guard's:
 * `readLimitTrip` accepts a trip at full depth worker-side before it is
 * ever stamped onto a halt, so duplicating that predicate here would put
 * its acceptance rule in two places. What this owns is that the field
 * arriving over the wire is trip-SHAPED at all — an empty object, and an
 * empty `loc`, must not reach a consumer typed to read
 * `trip.loc.start.line` (AR-4 2026-08-26: the shallow `loc` check
 * inherited from the deprecated port left that consumer unprotected).
 */
function isTripShaped(trip: unknown): boolean {
	if (trip === null) {
		return true;
	}
	if (typeof trip !== 'object') {
		return false;
	}
	const { loopIndex, loc } = trip as Partial<LimitTrip>;
	if (
		typeof loopIndex !== 'number' ||
		typeof loc !== 'object' ||
		loc === null
	) {
		return false;
	}
	const { start, end } = loc as Partial<LimitTrip['loc']>;
	return (
		typeof start === 'object' &&
		start !== null &&
		typeof end === 'object' &&
		end !== null
	);
}
