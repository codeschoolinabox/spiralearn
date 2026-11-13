import type { DatumSequence } from '../reading/types.js';

import type MachineState from './types/machine-state.js';

/**
 * The machine's state before its first step over a program.
 */
export default function loadProgram(_program: DatumSequence): MachineState {
	throw new Error('not implemented — its slice writes the rules and tests');
}
