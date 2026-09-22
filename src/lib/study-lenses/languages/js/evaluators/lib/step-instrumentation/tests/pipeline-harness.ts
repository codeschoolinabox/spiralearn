/**
 * The suites' one in-file-style harness (node host): resolve → instrument →
 * createCollector → execute the instrumented text with the collector's
 * global injected → answer the run's surfaces. A TEST host — the library
 * never executes; this file is suite infrastructure, not module surface.
 */
import instrument from '../instrument.js';
import resolveOptions from '../resolve-options.js';
import createCollector from '../runtime/create-collector.js';
import type {
	Collector,
	DeclinedSite,
	StepInstrumentationOptions,
	TraceEvent,
} from '../types.js';

type TraceRun = {
	readonly events: readonly TraceEvent[];
	readonly visitCounts: Readonly<Record<string, number>>;
	readonly declines: readonly DeclinedSite[];
	readonly collector: Collector;
	readonly thrown: unknown;
};

/** One variant field's value union, distributed over TraceEvent —
 * optional fields included (`arrow?`, `reason?`), undefined excluded. */
type FieldOf<Event, Key extends PropertyKey> = Event extends unknown
	? Key extends keyof Event
		? Exclude<Event[Key], undefined>
		: never
	: never;

/**
 * The typed discriminant query (the AR-5 counter-proposal's helper): every
 * value is drawn from the union's own literal types, so a renamed or
 * removed discriminant fails un-skipped rows in tsc the moment the union
 * shifts — the coupling the structural `as` casts could not give.
 */
type EventQuery = {
	readonly semantics?: TraceEvent['semantics'];
	readonly category?: FieldOf<TraceEvent, 'category'>;
	readonly event?: FieldOf<TraceEvent, 'event'>;
	readonly kind?: FieldOf<TraceEvent, 'kind'>;
	readonly subkind?: FieldOf<TraceEvent, 'subkind'>;
	readonly reason?: FieldOf<TraceEvent, 'reason'>;
	readonly target?: FieldOf<TraceEvent, 'target'>;
	readonly phase?: FieldOf<TraceEvent, 'phase'>;
	readonly arrow?: FieldOf<TraceEvent, 'arrow'>;
	readonly name?: string;
};

/** True when every query field equals the event's — the suite's predicate
 * form for filter/find/some, non-throwing by design (predicates legally
 * test non-matching events). */
export function matchesEvent(
	candidate: TraceEvent,
	query: EventQuery,
): boolean {
	return Object.entries(query).every(
		([key, value]) => (candidate as Record<string, unknown>)[key] === value,
	);
}

/**
 * Narrows one event by its discriminants, THROWING on absence or mismatch
 * with the expectation named — never a silent undefined (a chained `?.` on
 * a silently-undefined narrow would pass a mismatched-union assertion
 * vacuously). The return type is the union member(s) the query selects, so
 * field reads after a narrow are compile-checked against the contract.
 */
/** The structural discriminants the RETURN type narrows on; the other
 * query keys (reason/target/arrow/name/phase) are runtime filters only —
 * several are optional or data-typed on their variants, and narrowing on
 * them would collapse Extract to never. */
type NarrowingKey = 'semantics' | 'category' | 'event' | 'kind' | 'subkind';
type Narrowed<Query extends EventQuery> = Extract<
	TraceEvent,
	Pick<Query, Extract<keyof Query, NarrowingKey>>
>;

export function narrowEvent<Query extends EventQuery>(
	candidate: TraceEvent | undefined,
	query: Query,
): Narrowed<Query> {
	if (candidate === undefined) {
		throw new Error(
			`no event to narrow — expected ${JSON.stringify(query)}, got undefined`,
		);
	}
	if (!matchesEvent(candidate, query)) {
		throw new Error(
			`event mismatch — expected ${JSON.stringify(query)}, got step ${String(
				candidate.step,
			)} (${candidate.semantics}/${candidate.nodePath})`,
		);
	}
	return candidate as Narrowed<Query>;
}

export default function traceInNode(
	code: string,
	options: StepInstrumentationOptions = {},
	caps: {
		readonly maxSites?: number | null;
		readonly maxTime?: number | null;
		readonly maxIterations?: number | null;
	} = {},
	sourceType: 'script' | 'module' = 'script',
): TraceRun {
	const resolved = resolveOptions(options);
	const program = instrument({ code, sourceType, options: resolved });
	const collector = createCollector({
		namespace: program.namespace,
		programStamp: program.programStamp,
		// The residual bundle is drawn from the SAME resolution the text was
		// baked from — the caller's half of the pairing obligation.
		residual: {
			filters: {
				expression: {
					variables: resolved.expression.variables.filter,
					operators: resolved.expression.operators.filter,
					properties: resolved.expression.properties.filter,
					functions: resolved.expression.functions.filter,
				},
				statements: {
					variables: resolved.statements.variables.filter,
				},
			},
			range: resolved.range,
			data: { logs: resolved.data.logs, dt: resolved.data.dt },
		},
		maxSites: caps.maxSites ?? null,
		maxTime: caps.maxTime ?? null,
		maxIterations: caps.maxIterations ?? null,
	});
	let thrown: unknown;
	try {
		// eslint-disable-next-line @typescript-eslint/no-implied-eval, sonarjs/code-eval -- the TEST host executes the module's own instrumented output over inline corpus strings; the library never executes
		const executor = new Function(program.namespace, program.code);
		// eslint-disable-next-line sonarjs/code-eval -- invoking that same suite-host executor
		executor(collector.global);
	} catch (error) {
		thrown = error;
	}
	return {
		events: collector.events(),
		visitCounts: collector.visitCounts(),
		declines: program.declines,
		collector,
		thrown,
	};
}
