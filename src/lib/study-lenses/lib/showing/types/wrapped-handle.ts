import type {
	Execution,
	ExecutionBase,
} from '../../../contracts/evaluators/types.js';
import type { MachineEvent, ShownEvent } from '../../../contracts/nm/types.js';

import type ShownResult from './shown-result.js';

/**
 * The handle `showEvents` returns for an evaluator's handle: the same run,
 * its events shown, carrying whatever the evaluator's own handle adds beside
 * the evaluator kind's own handle.
 *
 * @remarks
 * It has two forms, and the handle's own type picks one. A streaming handle
 * of a machine's events delivers shown events and settles with a shown
 * result. A settle-only handle whose result lists a machine's events under
 * `events` settles with a shown result, and gains no iterator. The evaluator
 * kind's own members — `then`, `result`, `cancel`, and the iterator where the
 * handle streams — are the wrapper's; every other member of the evaluator's
 * handle is carried through as the evaluator made it. Any other handle is
 * `never`:
 * one that streams anything but a machine's events, so that an iterator is
 * never carried through unshown, and a settle-only one whose result has no
 * `events` of its machine's events, which has nothing to show.
 */
type WrappedHandle<THandle> =
	THandle extends Execution<infer TEvent extends MachineEvent, infer TResult>
		? Omit<THandle, keyof Execution<unknown, unknown>> &
				Execution<ShownEvent<TEvent>, ShownResult<TResult>>
		: THandle extends ExecutionBase<
					infer TResult extends {
						readonly events: ReadonlyArray<MachineEvent>;
					}
			  > & { readonly [Symbol.asyncIterator]?: never }
			? Omit<THandle, keyof Execution<unknown, unknown>> &
					ExecutionBase<ShownResult<TResult>>
			: never;

export default WrappedHandle;
