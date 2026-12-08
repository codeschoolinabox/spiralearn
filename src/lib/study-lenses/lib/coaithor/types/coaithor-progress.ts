/**
 * One progress event of a request, in the order a request meets them.
 *
 * @remarks
 * - `bring-up` — local-llm's load reported progress; `text` and `ratio` are its
 *   own, the ratio present when the backend reports one.
 * - `attempt` — attempt `n` (from 1) is about to ask the model.
 * - `checking` — attempt `n`'s candidate is about to be checked.
 */
type CoaithorProgress =
	| {
			readonly kind: 'bring-up';
			readonly text: string;
			readonly ratio?: number;
	  }
	| { readonly kind: 'attempt'; readonly n: number }
	| { readonly kind: 'checking'; readonly n: number };

export default CoaithorProgress;
