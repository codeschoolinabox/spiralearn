import type { SourceSpan } from '../../lib/lib/lexing/types.js';
import type { DatumPath } from '../../lib/reading/types.js';

/**
 * The fields every event of every Scheme evaluator carries, whatever its
 * vocabulary: its place among the emitted events, its name, and the source
 * datum it is about.
 *
 * @remarks
 * `datumPath` and `span` are `null` together, for an event about no written
 * datum — a value computed at run time has none. One path fires many times in
 * a run: a procedure's body is the same datum at every call.
 */
type EventStamp<TEvent extends string> = {
	/** 1-based among the events emitted, contiguous; minted after the gates. */
	readonly step: number;

	/** The event's name in its evaluator's vocabulary. */
	readonly event: TEvent;

	/** The reader's path of the datum the event is about, or `null`. */
	readonly datumPath: DatumPath | null;

	/** That datum's span in the source, or `null` exactly when the path is. */
	readonly span: SourceSpan | null;
};

export default EventStamp;
