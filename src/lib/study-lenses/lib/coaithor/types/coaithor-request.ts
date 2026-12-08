import type {
	HumanLanguageId,
	Snippet,
} from '../../../contracts/snippet/types.js';
import type { Selection } from '../../local-llm/types.js';

import type ContextSection from './context-section.js';

/**
 * What a caller asks coaithor for: a program written from a seed, a prompt and
 * the caller's context.
 *
 * @remarks
 * - `seed` — the snippet to vary. An empty `source` asks for a new program; its
 *   `extension` and `hl` still name the notation and the code HL wanted back.
 * - `prompt` — what the caller wants, in prose, in the human language `hl`
 *   names; may be empty.
 * - `hl` — the prompt HL: the prompt's human language; absent, the seed's
 *   `hl`.
 * - `context` — titled sections rendered into the model prompt in order; absent,
 *   none.
 * - `selection` — the model preference handed to local-llm's `load` unchanged;
 *   absent, local-llm's default pick.
 */
type CoaithorRequest = {
	readonly seed: Snippet;
	readonly prompt: string;
	readonly hl?: HumanLanguageId;
	readonly context?: readonly ContextSection[];
	readonly selection?: Selection;
};

export default CoaithorRequest;
