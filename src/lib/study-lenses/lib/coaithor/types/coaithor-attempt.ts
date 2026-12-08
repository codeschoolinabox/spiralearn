import type { Snippet } from '../../../contracts/snippet/types.js';

/**
 * One attempt: one model call that produced a reply, and its check.
 *
 * @remarks
 * - `candidate` — the program read from the reply, as a snippet in English
 *   (`hl` is `en`), with the seed's `extension` and the title the reply gave.
 * - `raw` — the model's reply, byte-exact.
 * - `findings` — the check's findings; empty when it accepted the candidate or
 *   when there is no check.
 */
type CoaithorAttempt = {
	readonly candidate: Snippet;
	readonly raw: string;
	readonly findings: readonly string[];
};

export default CoaithorAttempt;
