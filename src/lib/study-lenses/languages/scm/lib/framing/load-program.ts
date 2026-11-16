import type { DatumSequence } from '../reading/types.js';

import type EnvironmentValue from './types/environment-value.js';
import type Frame from './types/frame.js';
import type MachineState from './types/machine-state.js';

/**
 * A program's datums into the machine's first state: before its first form,
 * with the global frame empty and every store but the frames' empty.
 *
 * @remarks
 * The rules — loading checks nothing and steps nothing; the first step takes
 * up the first form:
 *
 * - `program` is the sequence passed in, the same object, not copied.
 * - `formIndex` is `-1`; `control` and `stack` are `null`.
 * - `frames` is a new array holding one frame, the global frame:
 *   `{ id: 0, parent: null, bindings }`, its `bindings` a new, empty record
 *   with a `null` prototype — so no inherited name such as `toString` reads as
 *   bound — the frame and its bindings frozen.
 * - `promises` and `heap` are new, empty arrays.
 * - `frames`, `promises` and `heap` are the run's own stores, appended to and
 *   written at an id as it runs, so never frozen
 *   ([`README.md`](./README.md) § Stated limits); two loads share no store and
 *   no global frame.
 * - `nextProcedureId` is `0`.
 * - The state object itself is frozen.
 *
 * @remarks No property tests: other: its output is one fixed shape for every
 * program, so the examples, run over several programs, already state all
 * there is.
 */
export default function loadProgram(program: DatumSequence): MachineState {
	const globalFrame: Frame = Object.freeze<Frame>({
		id: 0,
		parent: null,
		bindings: Object.freeze(
			Object.create(null) as Record<string, EnvironmentValue>,
		),
	});
	return Object.freeze<MachineState>({
		program,
		formIndex: -1,
		control: null,
		stack: null,
		frames: [globalFrame],
		promises: [],
		heap: [],
		nextProcedureId: 0,
	});
}
