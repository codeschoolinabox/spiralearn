import type { Execution } from '../../../contracts/evaluators/types.js';
import type { MachineEvent, ShownEvent } from '../../../contracts/nm/types.js';

import type ShownResult from './shown-result.js';

/**
 * The handle `showEvents` returns for an evaluator's handle: the same run,
 * delivering shown events and settling with a shown result, and carrying
 * whatever the evaluator's own handle adds beside the streaming handle.
 *
 * @remarks
 * The streaming handle's own members — the iterator, `then`, `result`,
 * `cancel` — are the wrapper's; every other member of the evaluator's handle
 * is carried through as the evaluator made it.
 */
type WrappedHandle<THandle> =
	THandle extends Execution<infer TEvent extends MachineEvent, infer TResult>
		? Omit<THandle, keyof Execution<unknown, unknown>> &
				Execution<ShownEvent<TEvent>, ShownResult<TResult>>
		: never;

export default WrappedHandle;
