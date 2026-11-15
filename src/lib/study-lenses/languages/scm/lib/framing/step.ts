import type MachineState from './types/machine-state.js';
import type StepOutcome from './types/step-outcome.js';

/**
 * One step of the environment machine: the next top-level form taken up, an
 * expression evaluated, or a value handed on. A top-level procedure `define`
 * is handed to `eval-expression`, which makes its closure.
 */
export default function step(_state: MachineState): StepOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
