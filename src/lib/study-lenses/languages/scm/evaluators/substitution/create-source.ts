import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';

import type ResolvedSubstitutionOptions from './types/resolved-substitution-options.js';
import type RunBounds from './types/run-bounds.js';
import type SubstitutionEvent from './types/substitution-event.js';
import type SubstitutionResult from './types/substitution-result.js';
import type SubstitutionSpec from './types/substitution-spec.js';

/**
 * The run behind a substitution handle: the machine stepped, its steps gated
 * into events, within the budget and the cap.
 */
export default function createSource(
	_spec: SubstitutionSpec,
	_options: ResolvedSubstitutionOptions,
	_bounds: RunBounds,
): StreamingSource<SubstitutionEvent, SubstitutionResult> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
