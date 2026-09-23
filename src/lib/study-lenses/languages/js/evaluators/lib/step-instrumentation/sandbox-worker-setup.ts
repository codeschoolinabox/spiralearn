/**
 * @file The sandbox page's worker logic: the setup the engine's bootstrap
 * invokes once at worker start. Dev infrastructure OUTSIDE the library's
 * import surface (see sandbox-worker-entry.ts) — and, since the
 * instrumented increments, the first real two-realm consumer: it creates
 * the collector IN the worker (the program realm — the correct import
 * direction) and injects its global under the baked namespace beside the
 * console trap.
 *
 * The console trap forwards each call thread-ward as an emitted record
 * (through the latched binding, never the bare global: on the `'module'`
 * execution path the engine installs the injected globals onto the
 * worker's `globalThis` before the learner's code runs, so an unlatched
 * `console` reference inside the trap would resolve to the trap itself
 * and recurse; latching at module load is the engine's own discipline,
 * inherited). This is sandbox plumbing so the page can SHOW output — it
 * is NOT the library's `data.logs` capability.
 *
 * The trace events ride the HALT payload: `serializeHalt` closes over the
 * collector and fires on every worker-side stop, so a throwing program
 * still delivers everything it accumulated — batch-at-halt, no per-emit
 * pause fees. Console args are made clone-safe BEFORE emit (a throw
 * inside the trap would surface inside the learner's program — changing
 * what runs, which a trap must never do); the conversion is guarded end
 * to end, so a value hostile enough to defeat every fallback (a Proxy
 * whose traps throw) collapses to a bare literal marker.
 */

import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';
import type {
	SerializeHalt,
	WorkerApi,
	WorkerSetupResult,
} from '../../../lib/engine/types.js';

import createCollector from './runtime/create-collector.js';
import type { ProgramStamp, ResidualOptions } from './types.js';

export default function sandboxWorkerSetup(
	api: WorkerApi,
	workerConfig: unknown,
): WorkerSetupResult {
	const trappedConsole = Object.fromEntries(
		TRAPPED_METHODS.map((method) => [
			method,
			function trap(...callArguments: unknown[]): void {
				NATIVE_CONSOLE[method](...callArguments);
				api.emit({
					event: 'console',
					method,
					args: representArguments(callArguments),
				});
			},
		]),
	);

	// WHY the cast: workerConfig is clone-transported and contractually
	// unknown at the engine boundary; the shape is the sandbox driver's
	// own, validated by use (the reference worker setup's own precedent).
	const config = workerConfig as SandboxWorkerConfig | undefined;
	if (!config?.namespace) {
		return freezeInPlace({ globals: { console: trappedConsole } });
	}

	const collector = createCollector({
		namespace: config.namespace,
		programStamp: config.programStamp,
		residual: config.residual,
		maxSites: config.caps.maxSites,
		maxTime: config.caps.maxTime,
		maxIterations: config.caps.maxIterations,
	});

	const serializeHalt: SerializeHalt = function serializeHaltWithEvents(
		kind,
		rawError,
		phase,
	) {
		const halt = describeHalt(kind, rawError);
		return {
			kind,
			name: halt.name,
			message: halt.message,
			...(phase === undefined ? {} : { phase }),
			events: collector.events(),
		};
	};

	return freezeInPlace({
		globals: {
			console: trappedConsole,
			[config.namespace]: collector.global,
		},
		serializeHalt,
	});
}

type SandboxWorkerConfig = {
	readonly namespace: string;
	readonly programStamp: ProgramStamp;
	readonly residual: ResidualOptions;
	readonly caps: {
		readonly maxSites: number | null;
		readonly maxTime: number | null;
		readonly maxIterations: number | null;
	};
};

// Latched at module load, before any execution path can install the trap
// onto globalThis (the 'module' path does, via the bootstrap's globals
// install, before learner code runs).
const NATIVE_CONSOLE = console;

const TRAPPED_METHODS = ['log', 'warn', 'error', 'info'] as const;

function representArguments(
	callArguments: readonly unknown[],
): readonly unknown[] {
	try {
		return callArguments.map((argument) => toCloneSafe(argument));
	} catch {
		return ['[arguments unrepresentable]'];
	}
}

function toCloneSafe(value: unknown): unknown {
	if (typeof value === 'function') {
		return `[function ${value.name === '' ? '(anonymous)' : value.name}]`;
	}
	if (typeof value === 'symbol') {
		return String(value);
	}
	try {
		return structuredClone(value);
	} catch {
		return `[unclonable: ${describeSafely(value)}]`;
	}
}

/** The engine's default halt vocabulary, kept — plus nothing: the events
 * member is the serializer's whole reason to exist. */
function describeHalt(
	kind: 'natural-end' | 'throw',
	rawError: unknown,
): { readonly name: string; readonly message: string } {
	if (kind === 'natural-end') {
		return { name: 'natural-end', message: '' };
	}
	if (rawError instanceof Error) {
		return { name: rawError.name, message: rawError.message };
	}
	return { name: 'Error', message: describeSafely(rawError) };
}

function describeSafely(value: unknown): string {
	try {
		return String(value);
	} catch {
		return Object.prototype.toString.call(value);
	}
}
