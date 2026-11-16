import findUnsupportedForm from '../../lib/substituting/find-unsupported-form.js';
import DEFAULT_SECONDS from '../default-seconds.js';
import DEFAULT_STEPS from '../default-steps.js';
import createExecution from '../lib/execution-handle/create-execution.js';
import type EvaluatorRefusal from '../types/evaluator-refusal.js';
import type Evaluator from '../types/evaluator.js';

import createSource from './create-source.js';
import resolveOptions from './resolve-options.js';
import type EnvironmentExecution from './types/environment-execution.js';
import type EnvironmentSpec from './types/environment-spec.js';
import type RunBounds from './types/run-bounds.js';

/**
 * The environment evaluator: SICP's environment model, run on a read program
 * until it ends or meets a bound.
 */
const environment: Evaluator<EnvironmentSpec, EnvironmentExecution> =
	Object.freeze({
		name: 'environment',
		applicability: isApplicable,
		main: runProgram,
	});

export default environment;

/**
 * Whether the environment evaluator may be offered for this program.
 *
 * @remarks
 * True exactly when
 * [`../../lib/substituting/find-unsupported-form.ts`](../../lib/substituting/find-unsupported-form.ts)
 * answers `null` for `spec.read.datums` — the empty program included; its
 * keyword list and its stated limit (a keyword heading a list counts even
 * where the program binds the name) are that walk's.
 * It is the substitution evaluator's own walk, so the two evaluators are
 * offered for the same programs
 * ([`DOCS.md`](./DOCS.md) § Structural constraints): a program the
 * substitution model breaks on — `set!`, `set-car!`, a body's `define`, a
 * promise — is applicable here as it is there. Pure; reads nothing but
 * `spec.read.datums`, so the bounds and the options play no part.
 */
function isApplicable(spec: EnvironmentSpec): boolean {
	return findUnsupportedForm(spec.read.datums) === null;
}

/**
 * The handle for a run of the program, or a refusal of the spec.
 *
 * @remarks
 * The rules, checked in this order — the first that fails decides, and no
 * handle is built:
 *
 * - **The options** are resolved by [`resolve-options.ts`](./resolve-options.ts);
 *   a string it returns is the refusal's reason, word for word.
 * - **`seconds`** — absent (or `undefined`): `DEFAULT_SECONDS`
 *   ([`../default-seconds.ts`](../default-seconds.ts)). Present: a number,
 *   finite and greater than 0; anything else — `0`, a negative, `NaN`,
 *   `Infinity`, a string, `null` — is refused with
 *   `seconds must be a positive finite number`.
 * - **`steps`** — absent (or `undefined`): `DEFAULT_STEPS`
 *   ([`../default-steps.ts`](../default-steps.ts)). Present: a whole number
 *   greater than 0; anything else — `0`, a negative, `2.5`, `NaN`,
 *   `Infinity`, a string, `null` — is refused with
 *   `steps must be a positive whole number`.
 *
 * A refusal is `{ refused: true, reason }`, frozen, and `main` never throws.
 * `main` does not check applicability: a program using a form the machine
 * has no rule for is run, and ends at that form as an `error` of kind
 * `syntax`.
 *
 * Otherwise the answer is the handle
 * [`../lib/execution-handle/create-execution.ts`](../lib/execution-handle/create-execution.ts)
 * builds over [`create-source.ts`](./create-source.ts) — given the spec, the
 * resolved options and both bounds — with four echoes installed: `source`
 * (the spec's), `options` (the resolved options), `seconds` and `steps` (the
 * bounds as resolved, defaults included). The handle is inert: nothing steps
 * until it is first consumed. The spec is read, never changed.
 */
function runProgram(
	spec: EnvironmentSpec,
): ReturnType<Evaluator<EnvironmentSpec, EnvironmentExecution>['main']> {
	const options = resolveOptions(spec.options);
	if (typeof options === 'string') {
		return refuse(options);
	}
	// The bounds arrive from a consumer, typed or not: read them as unknown.
	const seconds: unknown = spec.seconds;
	const steps: unknown = spec.steps;
	const secondsOrDefault = seconds === undefined ? DEFAULT_SECONDS : seconds;
	if (
		typeof secondsOrDefault !== 'number' ||
		!Number.isFinite(secondsOrDefault) ||
		secondsOrDefault <= 0
	) {
		return refuse('seconds must be a positive finite number');
	}
	const stepsOrDefault = steps === undefined ? DEFAULT_STEPS : steps;
	if (
		typeof stepsOrDefault !== 'number' ||
		!Number.isInteger(stepsOrDefault) ||
		stepsOrDefault <= 0
	) {
		return refuse('steps must be a positive whole number');
	}
	const bounds: RunBounds = {
		seconds: secondsOrDefault,
		steps: stepsOrDefault,
	};
	return createExecution(
		createSource(spec, options, bounds),
		function buildEchoes() {
			return {
				source: spec.source,
				options,
				seconds: bounds.seconds,
				steps: bounds.steps,
			};
		},
	);
}

function refuse(reason: string): EvaluatorRefusal {
	return Object.freeze<EvaluatorRefusal>({ refused: true, reason });
}
