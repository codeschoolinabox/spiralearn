import type {
	Execution,
	ExecutionBase,
} from '../../contracts/evaluators/types.js';
import type { MachineEvent } from '../../contracts/nm/types.js';

import type ShowingContext from './types/showing-context.js';
import type WrappedHandle from './types/wrapped-handle.js';

type StreamingRun = Execution<MachineEvent, unknown>;

type SettleOnlyRun = ExecutionBase<{
	readonly events: ReadonlyArray<MachineEvent>;
}> & { readonly [Symbol.asyncIterator]?: never };

/** Wraps a run's handle so that its events arrive shown — each label resolved, each event's written span added, on the stream where the handle streams and on its result's events — and carries through what the handle adds beside the evaluator kind's own handle. */
export default function showEvents<
	THandle extends StreamingRun | SettleOnlyRun,
>(_handle: THandle, _context: ShowingContext): WrappedHandle<THandle> {
	throw new Error('showEvents: not implemented');
}
