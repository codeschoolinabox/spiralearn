import type SourceBase from './source-base.js';

/** A source with a live event seam: one async iterator, never asked twice. */
type StreamingSource<TEvent, TResult> = SourceBase<TResult> & {
	readonly events: AsyncIterator<TEvent>;
};

export default StreamingSource;
