/**
 * @file The sandbox page's thread-side driver: resolves the page's
 * options, instruments the learner's text, builds the engine light-case
 * spec (the collector inputs riding clone-safe on workerConfig), and
 * returns the live handle beside the instrumented text for the page's
 * source view. Dev infrastructure OUTSIDE the library's import surface —
 * the HOST stand-in; no step-instrumentation module imports a sandbox-*
 * file (the module README's carve-out: the sandbox MAY import the engine
 * and the library).
 *
 * Light case per the engine README: code, a worker entry, a few thread
 * hooks — no kind contract. The thread logic passes every worker message
 * through as a yielded item (the console records); the trace events ride
 * the halt payload instead — the worker's serializeHalt closes over the
 * collector, so a throwing program still delivers everything it
 * accumulated, and no per-emit pause fees apply. Dialogs stay unmocked.
 */

import evaluate from '../../../languages/js/lib/engine/evaluate.js';
import type {
	EngineHandle,
	ThreadLogic,
} from '../../../languages/js/lib/engine/types.js';

import instrument from './instrument.js';
import resolveOptions from './resolve-options.js';
import type { StepInstrumentationOptions } from './types.js';

export default function sandboxDriver(input: SandboxRunInput): SandboxRun {
	const { code, seconds, parseGoal, options } = input;

	const resolved = resolveOptions(options);
	const program = instrument({
		code,
		sourceType: parseGoal,
		options: resolved,
	});

	return {
		instrumentedCode: program.code,
		handle: evaluate({
			code: program.code,
			// One syntactically adjacent expression, `{ type: 'module' }` kept —
			// both load-bearing (engine types.ts, the workerFactory contract).
			workerFactory: () =>
				// eslint-disable-next-line unicorn/relative-url-style -- './sandbox-worker-entry.ts' is the literal form the engine's workerFactory contract pins; a same-directory worker/entry pair (run's ar-4 precedent) — dropping the prefix is untested territory for webpack's static specifier detection
				new Worker(new URL('./sandbox-worker-entry.ts', import.meta.url), {
					type: 'module',
				}),
			threadLogic: PASS_THROUGH_LOGIC,
			// The collector's inputs, clone-safe, drawn from the SAME
			// resolution the text was baked from — the caller's half of the
			// pairing obligation (types.ts, ResidualOptions).
			workerConfig: {
				namespace: program.namespace,
				programStamp: program.programStamp,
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
				caps: { maxSites: null, maxTime: null, maxIterations: null },
			},
			// A script goal is POSED on the engine's 'function' path (the
			// run/intercept pages' own posing): the genuine 'script' path
			// needs importScripts — a classic worker — which Vite dev cannot
			// serve.
			execution: parseGoal === 'module' ? 'module' : 'function',
			// Strictness rides the learner's text (the module's ruled
			// posture, B4 2026-09-06): the engine's strict prefix is
			// declined, so the program's own directive prologue — and
			// nothing else — decides. Modules are strict by the language's
			// own rule.
			strict: false,
			...(seconds === undefined ? {} : { seconds }),
		}),
	};
}

type SandboxRunInput = {
	readonly code: string;
	/** Empty rides the engine default (5s). */
	readonly seconds?: number;
	/** The snippet's own parse goal — the module's vocabulary (klve-075). */
	readonly parseGoal: 'script' | 'module';
	/** The page's toggles, as raw options — the seam resolves them. */
	readonly options: StepInstrumentationOptions;
};

type SandboxRun = {
	readonly handle: EngineHandle;
	/** The transform's output, for the page's instrumented-source view. */
	readonly instrumentedCode: string;
};

const PASS_THROUGH_LOGIC: ThreadLogic = Object.freeze({
	onMessage(message: unknown): unknown {
		return message;
	},
});
