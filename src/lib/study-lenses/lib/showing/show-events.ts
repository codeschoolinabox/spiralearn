import type { Execution } from '../../contracts/evaluators/types.js';
import type { MachineEvent } from '../../contracts/nm/types.js';

import type ShowingContext from './types/showing-context.js';
import type WrappedHandle from './types/wrapped-handle.js';

/** Wraps a run's handle so that it delivers shown events — each label resolved, each event's written span added — and carries through what the handle adds beside the streaming handle. */
export default function showEvents<
	THandle extends Execution<MachineEvent, unknown>,
>(_handle: THandle, _context: ShowingContext): WrappedHandle<THandle> {
	throw new Error('showEvents: not implemented');
}
