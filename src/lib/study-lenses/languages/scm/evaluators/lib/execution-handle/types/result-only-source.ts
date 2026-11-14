import type SourceBase from './source-base.js';

/** A source with no event seam; its handle is the settle base alone. */
type ResultOnlySource<TResult> = SourceBase<TResult> & {
	readonly events?: never;
};

export default ResultOnlySource;
