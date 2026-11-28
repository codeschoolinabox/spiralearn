import type { Execution } from '../../contracts/evaluators/types.js';
import type { MachineEvent, ShownEvent } from '../../contracts/nm/types.js';

import type ShowingContext from './types/showing-context.js';
import type ShownResult from './types/shown-result.js';

/** Wraps a run's handle so that it delivers shown events: each label resolved, each event's own span projected. */
export default function showEvents<TEvent extends MachineEvent, TResult>(
	_handle: Execution<TEvent, TResult>,
	_context: ShowingContext,
): Execution<ShownEvent<TEvent>, ShownResult<TResult>> {
	throw new Error('showEvents: not implemented');
}
