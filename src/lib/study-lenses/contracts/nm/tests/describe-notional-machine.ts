import { describe } from 'vitest';

import type { MachineEvent, NotionalMachine } from '../types.js';

/**
 * What a machine's own tests hand the suite: runs of the machine, each a
 * state to start from and the events that follow it, and configurations to
 * expand.
 *
 * @remarks
 * Each of `runs` was produced under a configuration that tracks state.
 * `tracking` are configurations under which every diff is still emitted,
 * `untracking` ones that leave a diff out, and `refused` values `configure`
 * must refuse.
 */
type NotionalMachineCases<Event extends MachineEvent, State, Filter> = {
	readonly runs: ReadonlyArray<{
		readonly initialState: State;
		readonly events: ReadonlyArray<Event>;
	}>;
	readonly tracking: ReadonlyArray<Filter>;
	readonly untracking: ReadonlyArray<Filter>;
	readonly refused: ReadonlyArray<unknown>;
};

/** Registers the notional-machine kind's conformance suite for one machine. */
export default function describeNotionalMachine<
	Event extends MachineEvent,
	State,
	Filter,
>(
	_machine: NotionalMachine<Event, State, Filter>,
	_cases: NotionalMachineCases<Event, State, Filter>,
): void {
	describe.todo('notional machine conformance');
}
