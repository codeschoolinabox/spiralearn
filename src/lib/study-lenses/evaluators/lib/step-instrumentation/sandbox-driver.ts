/**
 * @file The sandbox page's thread-side driver: builds the engine light-case
 * spec and returns the live handle. Dev infrastructure OUTSIDE the
 * library's import surface — the HOST stand-in the page imports; no
 * step-instrumentation module imports any sandbox-* file, so the library's
 * no-engine-imports rule holds by import direction (the module README's
 * own carve-out: the sandbox page MAY import the engine).
 *
 * Light case per the engine README: code, a worker entry, a few thread
 * hooks — no kind contract, no ceremony. The page speaks the MODULE's
 * vocabulary — a parse goal, `script | module` (klve-075: explicit, never
 * inferred) — and this driver owns the mapping onto the engine's execution
 * paths. The thread logic passes every worker message through as a yielded
 * item (increment 0's only messages are the worker setup's console
 * records); dialogs are deliberately not mocked — a program calling
 * `prompt` in a worker meets the platform's own truth (no dialogs exist
 * there).
 */

import evaluate from '../../../lib/engine/evaluate.js';
import type { EngineHandle, ThreadLogic } from '../../../lib/engine/types.js';

export default function sandboxDriver(input: SandboxRunInput): EngineHandle {
	const { code, seconds, parseGoal } = input;
	return evaluate({
		code,
		// One syntactically adjacent expression, `{ type: 'module' }` kept —
		// both load-bearing (engine types.ts, the workerFactory contract).
		workerFactory: () =>
			// eslint-disable-next-line unicorn/relative-url-style -- './sandbox-worker-entry.ts' is the literal form the engine's workerFactory contract pins; a same-directory worker/entry pair (run's ar-4 precedent) — dropping the prefix is untested territory for webpack's static specifier detection
			new Worker(new URL('./sandbox-worker-entry.ts', import.meta.url), {
				type: 'module',
			}),
		threadLogic: PASS_THROUGH_LOGIC,
		// A script goal is POSED on the engine's 'function' path (the
		// run/intercept pages' own posing): the genuine 'script' path needs
		// importScripts — a classic worker — which Vite dev cannot serve.
		execution: parseGoal === 'module' ? 'module' : 'function',
		// Strictness rides the learner's text (the module's ruled posture,
		// B4 2026-09-06): the engine's strict prefix is declined, so the
		// program's own directive prologue — and nothing else — decides.
		// Modules are strict by the language's own rule.
		strict: false,
		...(seconds === undefined ? {} : { seconds }),
	});
}

type SandboxRunInput = {
	readonly code: string;
	/** Empty rides the engine default (5s). */
	readonly seconds?: number;
	/** The snippet's own parse goal — the module's vocabulary (klve-075). */
	readonly parseGoal: 'script' | 'module';
};

const PASS_THROUGH_LOGIC: ThreadLogic = Object.freeze({
	onMessage(message: unknown): unknown {
		return message;
	},
});
