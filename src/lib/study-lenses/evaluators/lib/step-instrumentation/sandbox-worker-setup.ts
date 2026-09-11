/**
 * @file The sandbox page's worker logic: the setup the engine's bootstrap
 * invokes once at worker start. Dev infrastructure OUTSIDE the library's
 * import surface (see sandbox-worker-entry.ts).
 *
 * Increment 0 injects exactly ONE global: a `console` trap that forwards
 * each call thread-ward as an emitted record (and writes through to the
 * worker's NATIVE console for devtools — through the latched binding,
 * never the bare global: on the `'module'` execution path the engine
 * installs the injected globals onto the worker's `globalThis` before the
 * learner's code runs, so an unlatched `console` reference inside the trap
 * would resolve to the trap itself and recurse; latching at module load is
 * the engine's own discipline, inherited). This is sandbox plumbing so the
 * page can SHOW output — it is NOT the library's `data.logs` capability;
 * the collector's log parking replaces nothing here and arrives with its
 * own increment. Nothing else is trapped, and no `serializeHalt` is
 * registered — the engine's default halt payload is what the settlement
 * panel renders.
 *
 * Args are made clone-safe BEFORE emit: `api.emit` structured-clones its
 * message, and a throw inside the trap would surface inside the learner's
 * program — changing what runs, which a trap must never do. Depth-one
 * conversion is deliberate (a dev page, not a value codec): a function or
 * symbol arg becomes a marker string; an arg whose interior defeats
 * structured clone falls back to a marker (`String(array)` throws on a
 * nested symbol — guarded), and the whole conversion is guarded once more
 * at the call site, so a value hostile enough to defeat every fallback (a
 * Proxy whose traps throw) collapses to a bare literal marker instead of
 * throwing into the learner's program.
 */

import freezeInPlace from '@utils/freeze-in-place.js';

import type {
	WorkerApi,
	WorkerSetupResult,
} from '../../../lib/engine/types.js';

export default function sandboxWorkerSetup(
	api: WorkerApi,
	_workerConfig: unknown,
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

	return freezeInPlace({
		globals: { console: trappedConsole },
	});
}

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

function describeSafely(value: unknown): string {
	try {
		return String(value);
	} catch {
		return Object.prototype.toString.call(value);
	}
}
