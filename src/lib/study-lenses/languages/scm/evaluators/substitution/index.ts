import type Evaluator from '../types/evaluator.js';

import type SubstitutionExecution from './types/substitution-execution.js';
import type SubstitutionSpec from './types/substitution-spec.js';

/**
 * The substitution evaluator: SICP's substitution model, run on a read
 * program until it ends, breaks, or meets a bound.
 */
const substitution: Evaluator<SubstitutionSpec, SubstitutionExecution> =
	Object.freeze({
		name: 'substitution',
		applicability: isApplicable,
		main: runProgram,
	});

export default substitution;

/**
 * Whether the substitution evaluator may be offered for this program.
 */
function isApplicable(_spec: SubstitutionSpec): boolean {
	throw new Error('not implemented — its slice writes the rules and tests');
}

/**
 * The handle for a run of the program, or a refusal of the spec.
 */
function runProgram(
	_spec: SubstitutionSpec,
): ReturnType<Evaluator<SubstitutionSpec, SubstitutionExecution>['main']> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
