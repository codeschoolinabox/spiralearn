import type { DatumPath } from '../reading/types.js';

import type EnvironmentValue from './types/environment-value.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step applying a combination whose values are all in: a primitive gives
 * its value; a closure's call makes a frame and goes on with its body there;
 * `apply` applies a procedure to a list's elements; `force` gives a promise's
 * remembered value, or goes on with its expression in its frame. It never
 * evaluates an expression itself.
 */
export default function applyProcedure(
	_state: MachineState,
	_rule: 'call' | 'apply' | 'force',
	_values: readonly EnvironmentValue[],
	_frameId: number,
	_origin: DatumPath,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
