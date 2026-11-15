import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';

import type EnvironmentEvent from './types/environment-event.js';
import type EnvironmentResult from './types/environment-result.js';
import type EnvironmentSpec from './types/environment-spec.js';
import type ResolvedEnvironmentOptions from './types/resolved-environment-options.js';
import type RunBounds from './types/run-bounds.js';

/**
 * The run behind an environment handle: the machine stepped, its moments
 * gated into events, within the budget and the cap.
 */
export default function createSource(
	_spec: EnvironmentSpec,
	_options: ResolvedEnvironmentOptions,
	_bounds: RunBounds,
): StreamingSource<EnvironmentEvent, EnvironmentResult> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
