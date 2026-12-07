import type CoaithorProgress from './coaithor-progress.js';

/**
 * Per-request options.
 *
 * @remarks
 * - `signal` — cancels the request: it settles as the value `aborted`, never a
 *   rejection — at once during bring-up, otherwise once the injected call in
 *   flight settles.
 * - `onProgress` — receives each {@link CoaithorProgress} event.
 */
type CoaithorOptions = {
	readonly signal?: AbortSignal;
	readonly onProgress?: (progress: CoaithorProgress) => void;
};

export default CoaithorOptions;
