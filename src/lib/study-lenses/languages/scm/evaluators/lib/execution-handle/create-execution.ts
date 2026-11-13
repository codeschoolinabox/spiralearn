import type BuildExtras from './types/build-extras.js';
import type ResultOnlySource from './types/result-only-source.js';
import type StreamingSource from './types/streaming-source.js';
import type WidenedExecutionBase from './types/widened-execution-base.js';
import type WidenedExecution from './types/widened-execution.js';

/**
 * Wrap an evaluator's source into a handle that keeps the kind's laws.
 */
export default function createExecution<
	TEvent,
	TResult,
	TExtras extends object = Record<never, never>,
>(
	source: StreamingSource<TEvent, TResult>,
	buildExtras?: BuildExtras<TExtras>,
): WidenedExecution<TEvent, TResult, TExtras>;
export default function createExecution<
	TResult,
	TExtras extends object = Record<never, never>,
>(
	source: ResultOnlySource<TResult>,
	buildExtras?: BuildExtras<TExtras>,
): WidenedExecutionBase<TResult, TExtras>;
export default function createExecution<
	TEvent,
	TResult,
	TExtras extends object = Record<never, never>,
>(
	_source: StreamingSource<TEvent, TResult> | ResultOnlySource<TResult>,
	_buildExtras?: BuildExtras<TExtras>,
): WidenedExecution<TEvent, TResult, TExtras> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
