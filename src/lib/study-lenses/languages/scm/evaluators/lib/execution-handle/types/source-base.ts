import type ExecutionMode from './execution-mode.js';

/**
 * What every source supplies. `start` runs at most once, at ignition; `stop`
 * at most once, on a cancel after ignition; `result` always fulfills for a
 * started run; the two thunks shape the settle for an inert cancel and for a
 * source that broke.
 */
type SourceBase<TResult> = {
	readonly start: (mode: ExecutionMode) => void;
	readonly stop: () => void;
	readonly result: Promise<TResult>;
	readonly inertCancelResult: () => TResult;
	readonly sourceDefectResult: (cause: unknown) => TResult;
};

export default SourceBase;
