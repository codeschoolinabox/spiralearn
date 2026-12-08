import type { HumanLanguageId } from '../../../contracts/snippet/types.js';

/**
 * Provisional: the injected translator of prose — the prompt and the titles —
 * from one human language to another. Held open for the translator
 * (`lib/translate-pl/`), whose own contract may replace it.
 *
 * @remarks
 * `{ ok: false }` is a refusal: coaithor passes the text on untranslated, but
 * for the seed's title where `translateSnippet` translated the seed: the seed
 * that goes on then keeps the translator's snippet's title, or none. A
 * rejection is an infrastructure fault: the request rejects with it, unless
 * the request's signal fired first; then it resolves `aborted`.
 */
type TranslateText = (
	text: string,
	from: HumanLanguageId,
	to: HumanLanguageId,
	options: { readonly signal?: AbortSignal },
) => Promise<
	| { readonly ok: true; readonly text: string }
	| { readonly ok: false; readonly cause: 'unsupported' | 'failed' }
>;

export default TranslateText;
