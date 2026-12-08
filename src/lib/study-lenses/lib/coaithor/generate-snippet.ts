import type { Snippet } from '../../contracts/snippet/types.js';
import type {
	GenerationFailure,
	GenerationResult,
	LoadedModel,
	LoadFailure,
	LoadProgress,
} from '../local-llm/types.js';
import cloneAndFreeze from '../utils/clone-and-freeze.js';

import parseReply from './parse-reply.js';
import renderPrompt from './render-prompt.js';
import type CoaithorAttempt from './types/coaithor-attempt.js';
import type CoaithorOptions from './types/coaithor-options.js';
import type CoaithorProgress from './types/coaithor-progress.js';
import type CoaithorRequest from './types/coaithor-request.js';
import type CoaithorResult from './types/coaithor-result.js';
import type CoaithorRuntime from './types/coaithor-runtime.js';
import type TranslateSnippet from './types/translate-snippet.js';
import type TranslateText from './types/translate-text.js';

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
 *    A refusal (`{ ok: false }`) passes the part on untranslated, but for the
 *    seed's title where `translateSnippet` translated the seed: the seed that
 *    goes on then keeps the translator's snippet's title, or none. Context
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
 *    it succeeds, its snippet's source is returned with the seed's `extension`
 *    and the translator's snippet's `hl`, and the candidate's title goes
 *    through `translateText(title, 'en', seed.hl)` where both are given. Where
 *    `translateText` is absent or refuses, the title is the candidate's,
 *    untranslated. Otherwise the English candidate is returned.
 * 6. **Success** resolves `{ ok: true, snippet, attempts, resolvedId }`.
 *
 * A signal that fires after bring-up resolves `aborted` with the attempts so
 * far and the resolved id. A call in flight when it fires — a translator, the
 * model or the check — is awaited, not raced; only bring-up is raced (step
 * 3). The signal is also read between a reply and its check, so an attempt
 * joins the attempts once its check resolves, or at once where there is no
 * check. No progress event is relayed after the request settles. The abort
 * listener is detached once the request settles.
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
export default async function generateSnippet(
	request: CoaithorRequest,
	runtime: CoaithorRuntime,
	options: CoaithorOptions = {},
): Promise<CoaithorResult> {
	const settled = new AbortController();
	const { signal, onProgress } = options;
	function relay(progress: CoaithorProgress): void {
		if (!settled.signal.aborted) onProgress?.(progress);
	}
	try {
		const result = await run(request, runtime, {
			signal,
			relay,
			settled: settled.signal,
		});
		return cloneAndFreeze(result);
	} finally {
		settled.abort();
	}
}

const ENGLISH = 'en';
const MAX_ATTEMPTS = 3;
const ABORTED = Symbol('aborted');
type Aborted = typeof ABORTED;

const ABORTED_EARLY: CoaithorResult = { ok: false, cause: 'aborted' };

type Attempts = readonly [CoaithorAttempt, ...CoaithorAttempt[]];

// What every phase shares: the request's signal, the progress relay, and a
// signal that fires once the request settles (it detaches the abort listener
// and silences a late progress event).
type Env = {
	readonly signal: AbortSignal | undefined;
	readonly relay: (progress: CoaithorProgress) => void;
	readonly settled: AbortSignal;
};

type English = { readonly prompt: string; readonly seed: Snippet };

type Loop = {
	readonly request: CoaithorRequest;
	readonly runtime: CoaithorRuntime;
	readonly env: Env;
	readonly english: English;
	readonly model: LoadedModel;
	readonly resolvedId: string;
};

async function run(
	request: CoaithorRequest,
	runtime: CoaithorRuntime,
	env: Env,
): Promise<CoaithorResult> {
	const { signal } = env;
	if (signal?.aborted) return ABORTED_EARLY;

	// Nothing to translate: no await, so `load` is called in this same turn.
	const inbound = pickInbound(request, runtime);
	const english = hasWork(inbound)
		? await translateIn(request, inbound, signal)
		: { prompt: request.prompt, seed: request.seed };
	if (english === ABORTED) return ABORTED_EARLY;
	// The translations' awaits leave a gap before the listener goes on: read the
	// signal again, so an abort in it never waits for the load.
	if (signal?.aborted) return ABORTED_EARLY;

	// The abort listener goes on before `load` runs, and an abort that ties with
	// the load's settling wins.
	const abortion = whenAborted(signal, env.settled);
	const loadResult = await Promise.race([
		abortion,
		runtime.load(request.selection, relayBringUp(env.relay)),
	]);
	if (loadResult === ABORTED) return ABORTED_EARLY;
	if (!loadResult.ok) return loadFailure(loadResult);

	return attempt(
		{
			request,
			runtime,
			env,
			english,
			model: loadResult.model,
			resolvedId: loadResult.resolvedId,
		},
		[],
	);
}

async function attempt(
	loop: Loop,
	previous: readonly CoaithorAttempt[],
): Promise<CoaithorResult> {
	const { request, env, english, resolvedId } = loop;
	const { signal } = env;
	if (signal?.aborted) return abortedAfterBringUp(previous, resolvedId);

	const n = previous.length + 1;
	env.relay({ kind: 'attempt', n });
	const modelPrompt = renderPrompt({
		seed: english.seed,
		prompt: english.prompt,
		context: request.context ?? [],
		...repairOf(previous),
	});
	const outcome = await settle(
		() => loop.model.generate(modelPrompt, signalOption(signal)),
		signal,
	);
	if (outcome === ABORTED) return abortedAfterBringUp(previous, resolvedId);
	if (!outcome.ok) return generationFailure(outcome, previous, resolvedId);

	const candidate = readCandidate(outcome.result, request.seed.extension);
	const findings = await judge(loop, candidate, n);
	if (findings === ABORTED) return abortedAfterBringUp(previous, resolvedId);

	const joined = appended(previous, {
		candidate,
		raw: outcome.result.raw,
		findings: [...findings],
	});
	if (signal?.aborted) return abortedAfterBringUp(joined, resolvedId);
	if (findings.length === 0) return backOut(loop, joined, candidate);
	if (n >= MAX_ATTEMPTS) {
		return {
			ok: false,
			cause: 'attempt-bound-exhausted',
			attempts: joined,
			resolvedId,
		};
	}
	return attempt(loop, joined);
}

async function judge(
	loop: Loop,
	candidate: Snippet,
	n: number,
): Promise<readonly string[] | Aborted> {
	const { check } = loop.runtime;
	if (check === undefined) return [];
	const { signal, relay } = loop.env;
	relay({ kind: 'checking', n });
	return rejectionAsAbort(() => check(candidate, signalOption(signal)), signal);
}

async function backOut(
	loop: Loop,
	attempts: Attempts,
	candidate: Snippet,
): Promise<CoaithorResult> {
	const { request, runtime, env, resolvedId } = loop;
	const { seed } = request;
	const { signal } = env;
	const translateSnippet =
		seed.hl === ENGLISH ? undefined : runtime.translateSnippet;
	if (translateSnippet === undefined) {
		return success(candidate, attempts, resolvedId);
	}

	const back = await settle(() => translateSnippet(candidate, seed.hl), signal);
	if (back === ABORTED) return abortedAfterBringUp(attempts, resolvedId);
	if (!back.ok) return success(candidate, attempts, resolvedId);

	const title =
		candidate.title === undefined
			? undefined
			: await translateProse(
					runtime.translateText,
					candidate.title,
					ENGLISH,
					seed.hl,
					signal,
				);
	if (title === ABORTED) return abortedAfterBringUp(attempts, resolvedId);

	const snippet = withTitle(
		{
			source: back.snippet.source,
			extension: seed.extension,
			hl: back.snippet.hl,
		},
		title ?? candidate.title,
	);
	return success(snippet, attempts, resolvedId);
}

// ─── Into English ─────────────────────────────────────────────────────────────

// The translator each part needs, or undefined where the part stays as it is.
type Inbound = {
	readonly prompt: TranslateText | undefined;
	readonly seed: TranslateSnippet | undefined;
	readonly title: TranslateText | undefined;
};

function pickInbound(
	request: CoaithorRequest,
	runtime: CoaithorRuntime,
): Inbound {
	const { seed } = request;
	const seedIsForeign = seed.hl !== ENGLISH;
	return {
		prompt:
			(request.hl ?? seed.hl) !== ENGLISH && request.prompt !== ''
				? runtime.translateText
				: undefined,
		seed:
			seedIsForeign && seed.source !== ''
				? runtime.translateSnippet
				: undefined,
		title:
			seedIsForeign && (seed.title ?? '') !== ''
				? runtime.translateText
				: undefined,
	};
}

function hasWork(inbound: Inbound): boolean {
	return (
		inbound.prompt !== undefined ||
		inbound.seed !== undefined ||
		inbound.title !== undefined
	);
}

async function translateIn(
	request: CoaithorRequest,
	inbound: Inbound,
	signal: AbortSignal | undefined,
): Promise<English | Aborted> {
	const { seed } = request;
	const prompt = await translateProse(
		inbound.prompt,
		request.prompt,
		request.hl ?? seed.hl,
		ENGLISH,
		signal,
	);
	if (prompt === ABORTED) return ABORTED;

	const translator = inbound.seed;
	const translated =
		translator === undefined
			? undefined
			: await settle(() => translator(seed, ENGLISH), signal);
	if (translated === ABORTED) return ABORTED;
	const seedGoingOn =
		translated?.ok === true
			? { ...translated.snippet, extension: seed.extension }
			: seed;

	const title = await translateProse(
		inbound.title,
		seed.title ?? '',
		seed.hl,
		ENGLISH,
		signal,
	);
	if (title === ABORTED) return ABORTED;

	return {
		prompt: prompt ?? request.prompt,
		seed: withTitle(seedGoingOn, title),
	};
}

// The translated text; undefined where there is no translator or it refused.
async function translateProse(
	translator: TranslateText | undefined,
	text: string,
	from: string,
	to: string,
	signal: AbortSignal | undefined,
): Promise<string | undefined | Aborted> {
	if (translator === undefined) return undefined;
	const outcome = await settle(
		() => translator(text, from, to, signalOption(signal)),
		signal,
	);
	if (outcome === ABORTED) return ABORTED;
	return outcome.ok ? outcome.text : undefined;
}

// ─── Calls and the signal ─────────────────────────────────────────────────────

// A call in flight is awaited, never raced. A fired signal is read once it
// settles; a rejection that comes after the signal fired counts as the abort.
async function settle<T>(
	make: () => Promise<T>,
	signal: AbortSignal | undefined,
): Promise<T | Aborted> {
	const value = await rejectionAsAbort(make, signal);
	return signal?.aborted ? ABORTED : value;
}

async function rejectionAsAbort<T>(
	make: () => Promise<T>,
	signal: AbortSignal | undefined,
): Promise<T | Aborted> {
	try {
		return await make();
	} catch (fault) {
		if (signal?.aborted) return ABORTED;
		throw fault;
	}
}

function whenAborted(
	signal: AbortSignal | undefined,
	settled: AbortSignal,
): Promise<Aborted> {
	return new Promise<Aborted>(function listen(resolve) {
		signal?.addEventListener('abort', () => resolve(ABORTED), {
			once: true,
			signal: settled,
		});
	});
}

function signalOption(signal: AbortSignal | undefined): {
	readonly signal?: AbortSignal;
} {
	return signal === undefined ? {} : { signal };
}

function relayBringUp(
	relay: (progress: CoaithorProgress) => void,
): (progress: LoadProgress) => void {
	return function relayLoad(progress) {
		relay(
			progress.ratio === undefined
				? { kind: 'bring-up', text: progress.text }
				: { kind: 'bring-up', text: progress.text, ratio: progress.ratio },
		);
	};
}

// ─── Values ───────────────────────────────────────────────────────────────────

function repairOf(previous: readonly CoaithorAttempt[]): {
	readonly repair?: {
		readonly candidate: Snippet;
		readonly findings: readonly string[];
	};
} {
	const last = previous[previous.length - 1];
	return last === undefined
		? {}
		: { repair: { candidate: last.candidate, findings: last.findings } };
}

function readCandidate(reply: GenerationResult, extension: string): Snippet {
	const { source, title } = parseReply(reply);
	return withTitle({ source, extension, hl: ENGLISH }, title);
}

function withTitle(snippet: Snippet, title: string | undefined): Snippet {
	return title === undefined ? snippet : { ...snippet, title };
}

function detailOf(failure: { readonly ok: false; readonly detail?: string }): {
	readonly detail?: string;
} {
	return failure.detail === undefined ? {} : { detail: failure.detail };
}

function loadFailure(failure: LoadFailure): CoaithorResult {
	return { ok: false, cause: failure.cause, ...detailOf(failure) };
}

function generationFailure(
	failure: GenerationFailure,
	attempts: readonly CoaithorAttempt[],
	resolvedId: string,
): CoaithorResult {
	return {
		ok: false,
		cause: failure.cause,
		attempts,
		resolvedId,
		...detailOf(failure),
	};
}

function abortedAfterBringUp(
	attempts: readonly CoaithorAttempt[],
	resolvedId: string,
): CoaithorResult {
	return { ok: false, cause: 'aborted', attempts, resolvedId };
}

function success(
	snippet: Snippet,
	attempts: Attempts,
	resolvedId: string,
): CoaithorResult {
	// A copy: `cloneAndFreeze` reads a reference met twice as a cycle, and the
	// snippet may be the last attempt's candidate itself.
	return { ok: true, snippet: { ...snippet }, attempts, resolvedId };
}

function appended(
	previous: readonly CoaithorAttempt[],
	last: CoaithorAttempt,
): Attempts {
	const [first, ...rest] = previous;
	return first === undefined ? [last] : [first, ...rest, last];
}
