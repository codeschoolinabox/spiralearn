import type { LocalLlm } from '../../local-llm/types.js';

import type Check from './check.js';
import type TranslateSnippet from './translate-snippet.js';
import type TranslateText from './translate-text.js';

/**
 * Everything coaithor's effects come through, injected by the caller.
 *
 * @remarks
 * - `load` — local-llm's `load`: a constructed local-llm satisfies this type,
 *   and so may any later runtime with the same shape.
 * - `check` — absent, the first candidate is the answer.
 * - `translateText`, `translateSnippet` — absent, text and code pass through
 *   untranslated, but for the seed's title where `translateSnippet` translated
 *   the seed: it is then the translator's snippet's, or none.
 */
type CoaithorRuntime = {
	readonly load: LocalLlm['load'];
	readonly check?: Check;
	readonly translateText?: TranslateText;
	readonly translateSnippet?: TranslateSnippet;
};

export default CoaithorRuntime;
