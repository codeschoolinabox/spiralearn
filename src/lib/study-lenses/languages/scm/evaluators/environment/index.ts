import type Evaluator from '../types/evaluator.js';

import type EnvironmentExecution from './types/environment-execution.js';
import type EnvironmentSpec from './types/environment-spec.js';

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
 */
function isApplicable(_spec: EnvironmentSpec): boolean {
	throw new Error('not implemented — its slice writes the rules and tests');
}

/**
 * The handle for a run of the program, or a refusal of the spec.
 */
function runProgram(
	_spec: EnvironmentSpec,
): ReturnType<Evaluator<EnvironmentSpec, EnvironmentExecution>['main']> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
