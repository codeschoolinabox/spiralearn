import type { DatumSequence } from '../reading/types.js';

import type MachineState from './types/machine-state.js';

/**
 * A program's datums into the machine's first state: before its first form,
 * with the global frame empty and every store but the frames' empty.
 */
export default function loadProgram(_program: DatumSequence): MachineState {
	throw new Error('not implemented — its slice writes the rules and tests');
}
