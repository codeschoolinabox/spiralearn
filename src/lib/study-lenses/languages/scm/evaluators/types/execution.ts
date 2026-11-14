import type ExecutionBase from './execution-base.js';

/**
 * The streaming handle: the settle base plus live events. Inert until the
 * first of three touches — an iterator pull, an `await`/`.then`, a `.result`
 * read — and one-shot: a settled handle does not replay its events.
 */
type Execution<TEvent, TResult> = AsyncIterable<TEvent> &
	ExecutionBase<TResult>;

export default Execution;
