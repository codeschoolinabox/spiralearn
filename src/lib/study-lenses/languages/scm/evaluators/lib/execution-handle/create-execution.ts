import type BuildExtras from './types/build-extras.js';
import type ResultOnlySource from './types/result-only-source.js';
import type StreamingSource from './types/streaming-source.js';
import type WidenedExecutionBase from './types/widened-execution-base.js';
import type WidenedExecution from './types/widened-execution.js';

/**
 * Wrap an evaluator's source into a handle that keeps the kind's laws.
 *
 * @remarks
 * The rules are the JavaScript factory's, law for law, and are stated once,
 * there: [`languages/js/evaluators/lib/execution-handle/README.md`](../../../../js/evaluators/lib/execution-handle/README.md)
 * § The source seam, § Widening, § Consumption modes, and the drainer, and
 * § The laws; this module's [`README.md` § What it guarantees](./README.md#what-it-guarantees)
 * names them. The port's suite is the JavaScript one, transported whole: its
 * cases are this function's contract. The port differs in its types only —
 * the handle shapes are Scheme's own, from `../../types/` — and in nothing a
 * test can see.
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
