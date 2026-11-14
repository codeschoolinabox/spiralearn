/**
 * The settle base every handle widens: awaitable, a memoized result promise
 * that always fulfills, and an idempotent cancel. The same shape as the
 * package contract's, declared in Scheme's own types.
 */
type ExecutionBase<TResult> = PromiseLike<TResult> & {
	/** Resolves when the run settles; the promise `await handle` reaches. */
	readonly result: Promise<TResult>;

	/** Stop the run. Idempotent; before first consumption, settles inert. */
	readonly cancel: () => void;
};

export default ExecutionBase;
