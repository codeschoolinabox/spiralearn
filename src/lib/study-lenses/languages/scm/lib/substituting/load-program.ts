import type { DatumSequence } from '../reading/types.js';

import type MachineState from './types/machine-state.js';
import type SubstitutionValue from './types/substitution-value.js';

/**
 * The machine's state before its first step over a program.
 *
 * @remarks
 * The rules — loading checks nothing and steps nothing; the first step takes
 * the first form:
 *
 * - `program` is the sequence passed in, the same object, not copied.
 * - `formIndex` is `-1`; `expression` and `defining` are `null`.
 * - `globals` is a new, empty record with a `null` prototype, so no inherited
 *   name such as `toString` reads as bound; frozen.
 * - `heap` is a new, empty array — the run's own, appended to as it allocates,
 *   so never frozen: the one mutable store ([`README.md`](./README.md)
 *   § Stated limits).
 * - `nextProcedureId` is `0`.
 * - The state object itself is frozen; two loads of one program share no
 *   heap and no globals.
 *
 * @remarks No property tests: other: its output is one fixed shape for every
 * program, so the examples, run over several programs, already state all
 * there is.
 */
export default function loadProgram(program: DatumSequence): MachineState {
	return Object.freeze({
		program,
		formIndex: -1,
		expression: null,
		defining: null,
		globals: Object.freeze(
			Object.create(null) as Record<string, SubstitutionValue>,
		),
		heap: [],
		nextProcedureId: 0,
	} satisfies MachineState);
}
