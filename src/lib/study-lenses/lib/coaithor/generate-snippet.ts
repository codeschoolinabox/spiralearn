import type CoaithorOptions from './types/coaithor-options.js';
import type CoaithorRequest from './types/coaithor-request.js';
import type CoaithorResult from './types/coaithor-result.js';
import type CoaithorRuntime from './types/coaithor-runtime.js';

/**
 * Writes a program from a seed, a prompt and the caller's context on a local
 * model, checks it where the caller gave a check, and hands it back as a
 * snippet, or a failure, as a value.
 *
 * @remarks
 * A request goes through these steps, in order. The signal is read before each
 * step and handed to each call that takes one.
 *
 * 1. **Aborted already.** A signal aborted at call time resolves
 *    `{ ok: false, cause: 'aborted' }`; no runtime function is called.
 * 2. **Into English.** The prompt HL is `request.hl`, or the seed's `hl` where
 *    it is absent. Each part below is translated only where its language is
 *    not `en`, the part is not empty and the translator is given:
 *    - the prompt, through `translateText(prompt, promptHl, 'en')`;
 *    - the seed, through `translateSnippet(seed, 'en')`, which keeps the seed's
 *      `extension`;
 *    - the seed's title, through `translateText(title, seed.hl, 'en')`, which
 *      replaces the title of whichever seed goes on.
 *
 *    A refusal (`{ ok: false }`) passes the part on untranslated. Context
 *    sections are never translated.
 * 3. **Bring-up.** `load(request.selection, …)`, each load progress relayed
 *    as a `bring-up` event with its `text` and any `ratio`. A load failure
 *    resolves `{ ok: false, cause, detail }`, local-llm's cause and detail
 *    unchanged, `detail` omitted where local-llm gave none. A signal that fires
 *    first resolves `{ ok: false, cause: 'aborted' }` at once; the load is not
 *    cancelled, since local-llm's `load` takes no signal.
 * 4. **Attempts**, at most three model calls. Attempt `n` emits `attempt n`,
 *    renders the model prompt (`renderPrompt`) and calls the loaded model's
 *    `generate`. From the second attempt the model prompt carries the last
 *    attempt's candidate and findings.
 *    - A generation failure resolves its cause — `aborted`, `device-lost` or
 *      `generation-failed` — with the attempts so far, the resolved id and
 *      local-llm's detail where it gave one. Nothing is retried.
 *    - A reply becomes the candidate: `parseReply`'s source and title, the
 *      seed's `extension`, `hl` `en`.
 *    - With no check the candidate is accepted, its findings empty.
 *    - With a check, attempt `n` emits `checking n` and awaits
 *      `check(candidate, { signal })`. No findings accepts the candidate.
 *      Findings after the third attempt resolve `attempt-bound-exhausted` with
 *      all three attempts.
 * 5. **Back out of English.** Only where the seed's `hl` is not `en` and
 *    `translateSnippet` is given: `translateSnippet(candidate, seed.hl)`. Where
 *    it succeeds, its snippet is returned with the seed's `extension`, and the
 *    candidate's title goes through `translateText(title, 'en', seed.hl)`
 *    where both are given. Where `translateText` is absent or refuses, the
 *    title is the candidate's, untranslated; the `hl` is the translator's
 *    snippet's. Otherwise the English candidate is returned.
 * 6. **Success** resolves `{ ok: true, snippet, attempts, resolvedId }`.
 *
 * A signal that fires after bring-up resolves `aborted` with the attempts so
 * far and the resolved id. A call in flight when it fires — a translator, the
 * model or the check — is awaited, not raced; only bring-up is raced (step
 * 3). The signal is also read between a reply and its check, so an attempt
 * joins the attempts once its check resolves, or at once where there is no
 * check. No progress event is relayed after the request settles.
 *
 * A rejection of `load` (a failed capability probe), of `check`, or of either
 * translator is an infrastructure fault: the request rejects with it. One that
 * comes after the signal fired resolves `aborted` instead. Every returned
 * value is deep-frozen.
 *
 * @remarks No property tests: other: the attempt bound's cases are finite, and
 * each has an example row; the pure phases are property-tested in their own
 * files.
 */
export default function generateSnippet(
	_request: CoaithorRequest,
	_runtime: CoaithorRuntime,
	_options: CoaithorOptions = {},
): Promise<CoaithorResult> {
	throw new Error('generateSnippet: not implemented');
}
