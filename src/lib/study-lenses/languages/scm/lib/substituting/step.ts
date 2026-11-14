import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step of the substitution machine.
 */
export default function step(_state: MachineState): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
