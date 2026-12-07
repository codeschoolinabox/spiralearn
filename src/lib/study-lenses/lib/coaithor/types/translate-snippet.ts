import type {
	HumanLanguageId,
	Snippet,
} from '../../../contracts/snippet/types.js';

/**
 * Provisional: the injected translator of code — a snippet's keywords and
 * builtins — into another human language, snippet in and snippet out. Held
 * open for the translator (`lib/translate-pl/`), whose own contract may
 * replace it.
 *
 * @remarks
 * `{ ok: false }` is a refusal: coaithor goes on with the snippet
 * untranslated. A rejection is an infrastructure fault: the request rejects
 * with it, unless the request's signal fired first; then it resolves
 * `aborted`.
 */
type TranslateSnippet = (
	snippet: Snippet,
	to: HumanLanguageId,
) => Promise<
	| { readonly ok: true; readonly snippet: Snippet }
	| { readonly ok: false; readonly cause: 'unsupported' | 'failed' }
>;

export default TranslateSnippet;
