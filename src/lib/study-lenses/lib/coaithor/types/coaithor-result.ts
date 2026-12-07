import type { Snippet } from '../../../contracts/snippet/types.js';
import type { LoadFailureCause } from '../../local-llm/types.js';

import type CoaithorAttempt from './coaithor-attempt.js';

/**
 * What a request resolves to — always a value; `ok` is the discriminant.
 *
 * @remarks
 * - Success: `snippet` is the program, with the seed's `extension`, `hl` the
 *   translator's where it was translated back and `en` otherwise, and the
 *   model's title where it gave one. `attempts` ends with the accepted one.
 * - A bring-up failure: local-llm's load cause, unchanged, with its `detail`.
 *   local-llm's own per-candidate `attempts` are not carried. No model call
 *   ran, so there are no attempts.
 * - `aborted` before a model was brought up: no attempts.
 * - A failure after bring-up: `attempts` holds every attempt whose reply was
 *   checked, or taken where there is no check, and `resolvedId` names the
 *   model that ran.
 *   `attempt-bound-exhausted` — every attempt's candidate had findings.
 *   `aborted` — the signal fired. `device-lost` and `generation-failed` —
 *   local-llm's generation causes, unchanged, with its `detail`.
 */
type CoaithorResult =
	| {
			readonly ok: true;
			readonly snippet: Snippet;
			readonly attempts: readonly [CoaithorAttempt, ...CoaithorAttempt[]];
			readonly resolvedId: string;
	  }
	| {
			readonly ok: false;
			readonly cause: LoadFailureCause;
			readonly detail?: string;
	  }
	| { readonly ok: false; readonly cause: 'aborted' }
	| {
			readonly ok: false;
			readonly cause: 'attempt-bound-exhausted';
			readonly attempts: readonly [CoaithorAttempt, ...CoaithorAttempt[]];
			readonly resolvedId: string;
	  }
	| {
			readonly ok: false;
			readonly cause: 'aborted';
			readonly attempts: readonly CoaithorAttempt[];
			readonly resolvedId: string;
	  }
	| {
			readonly ok: false;
			readonly cause: 'device-lost' | 'generation-failed';
			readonly attempts: readonly CoaithorAttempt[];
			readonly resolvedId: string;
			readonly detail?: string;
	  };

export default CoaithorResult;
