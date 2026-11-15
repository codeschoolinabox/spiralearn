import type EnvironmentValue from './types/environment-value.js';
import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step handing a value to the work on top of the stack: the work takes it
 * and goes on with its next sub-expression, binds, assigns or remembers it, makes a `let`'s frame, builds a
 * `cons-stream`'s pair and its promise, returns it
 * to a caller, or — a combination's last value in — applies.
 */
export default function continueWith(
	_state: MachineState,
	_value: EnvironmentValue,
): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
