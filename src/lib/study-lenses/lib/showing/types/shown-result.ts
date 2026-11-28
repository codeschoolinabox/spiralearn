import type { MachineEvent, ShownEvent } from '../../../contracts/nm/types.js';

type ShowEach<T> =
	T extends ReadonlyArray<infer TEvent extends MachineEvent>
		? ReadonlyArray<ShownEvent<TEvent>>
		: T;

/**
 * A run's result as a wrapped handle settles with it: its `events`, where it
 * carries them, shown; every other member untouched but typed
 * readonly.
 *
 * @remarks
 * A result with no `events` member is itself. Its events are shown as the
 * delivered ones are, in the result's own order.
 */
type ShownResult<TResult> = TResult extends object
	? 'events' extends keyof TResult
		? {
				readonly [K in keyof TResult]: K extends 'events'
					? ShowEach<TResult[K]>
					: TResult[K];
			}
		: TResult
	: TResult;

export default ShownResult;
