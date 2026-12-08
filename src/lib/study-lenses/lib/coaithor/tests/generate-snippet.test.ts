import { getEventListeners } from 'node:events';

import { assert, describe, expect, it, vi } from 'vitest';

import type { Snippet } from '../../../contracts/snippet/types.js';
import decompose from '../../local-llm/decompose.js';
import type {
	GenerationOutcome,
	LoadedModel,
	LoadFailure,
	LoadResult,
} from '../../local-llm/types.js';
import generateSnippet from '../generate-snippet.js';
import type Check from '../types/check.js';
import type CoaithorProgress from '../types/coaithor-progress.js';
import type CoaithorRuntime from '../types/coaithor-runtime.js';
import type TranslateSnippet from '../types/translate-snippet.js';
import type TranslateText from '../types/translate-text.js';

type Load = CoaithorRuntime['load'];
type Generate = LoadedModel['generate'];

// Doubles for the injected runtime — local-llm's load and model, the check and
// the translators. Each test builds its own; replies go through local-llm's
// real decomposition, as in a real call.

const SEED: Snippet = { source: '(display 1)', extension: 'scm', hl: 'en' };

const FR_SEED: Snippet = {
	source: '(afficher 1)',
	extension: 'scm',
	hl: 'fr',
	title: 'Un',
};

const REPLY_ONE = 'Title: One\n```scm\n(display 1)\n```';
const REPLY_TWO = 'Title: Two\n```scm\n(display 2)\n```';
const REPLY_THREE = 'Title: Three\n```scm\n(display 3)\n```';

function reply(raw: string): GenerationOutcome {
	return { ok: true, result: decompose(raw) };
}

function loaded(generate: Generate, resolvedId = 'model-a'): LoadResult {
	return {
		ok: true,
		model: { generate },
		resolvedId,
		resolvedRuntime: 'webllm',
	};
}

function generating(...raws: readonly string[]) {
	return raws.reduce(
		(mock, raw) => mock.mockResolvedValueOnce(reply(raw)),
		vi.fn<Generate>(),
	);
}

function loading(generate: Generate, resolvedId = 'model-a') {
	return vi.fn<Load>().mockResolvedValue(loaded(generate, resolvedId));
}

function checking(...findings: readonly (readonly string[])[]) {
	return findings.reduce(
		(mock, found) => mock.mockResolvedValueOnce(found),
		vi.fn<Check>(),
	);
}

function tagText(
	text: string,
	_from: string,
	to: string,
): ReturnType<TranslateText> {
	return Promise.resolve({ ok: true, text: `${text} [${to}]` });
}

function tagSnippet(
	snippet: Snippet,
	to: string,
): ReturnType<TranslateSnippet> {
	return Promise.resolve({
		ok: true,
		snippet: { ...snippet, source: `${snippet.source} [${to}]`, hl: to },
	});
}

// Translators that fire the request's signal while in flight, then answer.
function abortingText(controller: AbortController): TranslateText {
	return function abortThenTranslate(text, from, to) {
		controller.abort();
		return tagText(text, from, to);
	};
}

function abortingSnippet(controller: AbortController): TranslateSnippet {
	return function abortThenTranslate(snippet, to) {
		controller.abort();
		return tagSnippet(snippet, to);
	};
}

// A translator that answers, then fires the request's signal `hops` microtask
// turns later: in whatever gap follows the inbound translations.
function abortingLater(
	controller: AbortController,
	hops: number,
): TranslateText {
	return function translateThenAbort(text, from, to) {
		const answer = tagText(text, from, to);
		const later = Array.from({ length: hops }).reduce<Promise<unknown>>(
			(turn) => turn.then(Function.prototype as () => void),
			answer,
		);
		later.then(() => controller.abort(), Function.prototype as () => void);
		return answer;
	};
}

// A load that settles on the next task, after every microtask turn above.
function loadingNextTask(generate: Generate) {
	return vi.fn<Load>().mockImplementation(function loadLater() {
		return new Promise<LoadResult>(function settleLater(resolve) {
			setTimeout(() => resolve(loaded(generate)), 0);
		});
	});
}

const EMPTY_FR_SEED: Snippet = { source: '', extension: 'scm', hl: 'fr' };

// A load that never settles: the request must not wait for it once aborted.
function neverSettling(): Promise<LoadResult> {
	return new Promise<LoadResult>(Function.prototype as () => void);
}

function promptOf(generate: ReturnType<typeof generating>, call: number) {
	return generate.mock.calls[call]?.[0] ?? '';
}

describe('generateSnippet', () => {
	describe('zero — aborted before it starts', () => {
		it('resolves aborted', async () => {
			const controller = new AbortController();
			controller.abort();
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
				{ signal: controller.signal },
			);
			expect(result).toEqual({ ok: false, cause: 'aborted' });
		});

		it('calls nothing', async () => {
			const controller = new AbortController();
			controller.abort();
			const load = loading(generating(REPLY_ONE));
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load },
				{ signal: controller.signal },
			);
			expect(load).not.toHaveBeenCalled();
		});
	});

	describe('one — one reply, no check, nothing to translate', () => {
		it('succeeds', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: 'Count.' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			expect(result.ok).toBe(true);
		});

		it('the snippet is the program read from the reply', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: 'Count.' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			assert(result.ok);
			expect(result.snippet).toEqual({
				source: '(display 1)\n',
				extension: 'scm',
				hl: 'en',
				title: 'One',
			});
		});

		it('a reply with no title gives a snippet with no title', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating('```scm\n(display 1)\n```')) },
			);
			assert(result.ok);
			expect(result.snippet).not.toHaveProperty('title');
		});

		it('names the model that ran', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			assert(result.ok);
			expect(result.resolvedId).toBe('model-a');
		});

		it('names another model that ran', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE), 'model-b') },
			);
			assert(result.ok);
			expect(result.resolvedId).toBe('model-b');
		});

		it('the model is handed the signal', async () => {
			const controller = new AbortController();
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate) },
				{ signal: controller.signal },
			);
			expect(generate.mock.calls[0]?.[1]).toEqual({
				signal: controller.signal,
			});
		});

		it('records the one attempt, its reply byte-exact and no findings', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			assert(result.ok);
			expect(result.attempts).toEqual([
				{
					candidate: {
						source: '(display 1)\n',
						extension: 'scm',
						hl: 'en',
						title: 'One',
					},
					raw: REPLY_ONE,
					findings: [],
				},
			]);
		});

		it('asks the model once', async () => {
			const generate = generating(REPLY_ONE, REPLY_TWO);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate) },
			);
			expect(generate).toHaveBeenCalledTimes(1);
		});

		it('hands the selection to load unchanged', async () => {
			const load = loading(generating(REPLY_ONE));
			await generateSnippet(
				{ seed: SEED, prompt: '', selection: { sizeClass: 'tiny' } },
				{ load },
			);
			expect(load.mock.calls[0]?.[0]).toEqual({ sizeClass: 'tiny' });
		});

		it("the model prompt carries the caller's prompt", async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: 'Count to three.' },
				{ load: loading(generate) },
			);
			expect(promptOf(generate, 0)).toContain('Count to three.');
		});

		it('the model prompt carries the context', async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{
					seed: SEED,
					prompt: '',
					context: [{ title: 'Language', content: 'Scheme' }],
				},
				{ load: loading(generate) },
			);
			expect(promptOf(generate, 0)).toContain('## Language\nScheme');
		});
	});

	describe('many — a check and its repairs', () => {
		it('findings, then none: succeeds on the second attempt', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO)),
					check: checking(['too short'], []),
				},
			);
			assert(result.ok);
			expect(result.attempts).toHaveLength(2);
		});

		it('the accepted snippet is the second candidate', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO)),
					check: checking(['too short'], []),
				},
			);
			assert(result.ok);
			expect(result.snippet.title).toBe('Two');
		});

		it('the first attempt keeps its findings', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO)),
					check: checking(['too short'], []),
				},
			);
			assert(result.ok);
			expect(result.attempts[0].findings).toEqual(['too short']);
		});

		it("the repair turn's model prompt carries the finding", async () => {
			const generate = generating(REPLY_ONE, REPLY_TWO);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check: checking(['uses set!'], []) },
			);
			expect(promptOf(generate, 1)).toContain('- uses set!');
		});

		it("the repair turn's model prompt carries the last attempt's candidate", async () => {
			const generate = generating(REPLY_ONE, REPLY_TWO, REPLY_THREE);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check: checking(['a'], ['b'], []) },
			);
			expect(promptOf(generate, 2)).toContain('(display 2)');
		});

		it('the check sees the English candidate', async () => {
			const check = checking([]);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), check },
			);
			expect(check.mock.calls[0]?.[0]).toEqual({
				source: '(display 1)\n',
				extension: 'scm',
				hl: 'en',
				title: 'One',
			});
		});

		it('the check receives the signal', async () => {
			const controller = new AbortController();
			const check = checking([]);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), check },
				{ signal: controller.signal },
			);
			expect(check.mock.calls[0]?.[1]).toEqual({ signal: controller.signal });
		});

		it('findings three times: the bound is exhausted', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO, REPLY_THREE)),
					check: checking(['a'], ['b'], ['c']),
				},
			);
			expect(result).toMatchObject({
				ok: false,
				cause: 'attempt-bound-exhausted',
				resolvedId: 'model-a',
			});
		});

		it('the exhausted result carries all three attempts and their findings', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO, REPLY_THREE)),
					check: checking(['a'], ['b'], ['c']),
				},
			);
			assert(!result.ok && 'attempts' in result);
			expect(result.attempts.map((attempt) => attempt.findings)).toEqual([
				['a'],
				['b'],
				['c'],
			]);
		});
	});

	describe('boundaries — the attempt bound', () => {
		it('never asks the model a fourth time', async () => {
			const generate = generating(REPLY_ONE, REPLY_TWO, REPLY_THREE, REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generate),
					check: checking(['a'], ['b'], ['c'], []),
				},
			);
			expect(generate).toHaveBeenCalledTimes(3);
		});

		it('accepted on the third attempt: succeeds', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO, REPLY_THREE)),
					check: checking(['a'], ['b'], []),
				},
			);
			assert(result.ok);
			expect(result.attempts).toHaveLength(3);
		});
	});

	describe('interfaces — failures, progress and freezing', () => {
		const LOAD_FAILURES: readonly LoadFailure[] = [
			{ ok: false, cause: 'no-feasible-model', detail: 'd' },
			{ ok: false, cause: 'unknown-model', detail: 'd' },
			{
				ok: false,
				cause: 'all-candidates-exhausted',
				detail: 'd',
				attempts: [{ id: 'model-a', runtime: 'webllm', cause: 'device-lost' }],
			},
			{
				ok: false,
				cause: 'fetch-failed',
				detail: 'd',
				attempts: [{ id: 'model-a', runtime: 'webllm', cause: 'fetch-failed' }],
			},
			{
				ok: false,
				cause: 'storage-quota',
				detail: 'd',
				attempts: [
					{ id: 'model-a', runtime: 'webllm', cause: 'storage-quota' },
				],
			},
			{
				ok: false,
				cause: 'cache-evicted',
				detail: 'd',
				attempts: [
					{ id: 'model-a', runtime: 'webllm', cause: 'cache-evicted' },
				],
			},
		];

		it.each(LOAD_FAILURES)(
			'a load failure $cause passes through with its detail',
			async (failure) => {
				const result = await generateSnippet(
					{ seed: SEED, prompt: '' },
					{ load: vi.fn<Load>().mockResolvedValue(failure) },
				);
				expect(result).toEqual({
					ok: false,
					cause: failure.cause,
					detail: 'd',
				});
			},
		);

		it('a load failure without a detail gives none', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: vi
						.fn<Load>()
						.mockResolvedValue({ ok: false, cause: 'no-feasible-model' }),
				},
			);
			expect(result).toEqual({ ok: false, cause: 'no-feasible-model' });
		});

		it('another load detail passes through as given', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: vi.fn<Load>().mockResolvedValue({
						ok: false,
						cause: 'unknown-model',
						detail: 'e',
					}),
				},
			);
			expect(result).toEqual({
				ok: false,
				cause: 'unknown-model',
				detail: 'e',
			});
		});

		it('another generation detail and model pass through as given', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(
						vi.fn<Generate>().mockResolvedValue({
							ok: false,
							cause: 'generation-failed',
							detail: 'e',
						}),
						'model-b',
					),
				},
			);
			expect(result).toEqual({
				ok: false,
				cause: 'generation-failed',
				attempts: [],
				resolvedId: 'model-b',
				detail: 'e',
			});
		});

		it.each(['device-lost', 'generation-failed'] as const)(
			'a generation failure %s passes through with its detail',
			async (cause) => {
				const result = await generateSnippet(
					{ seed: SEED, prompt: '' },
					{
						load: loading(
							vi
								.fn<Generate>()
								.mockResolvedValue({ ok: false, cause, detail: 'd' }),
						),
					},
				);
				expect(result).toEqual({
					ok: false,
					cause,
					attempts: [],
					resolvedId: 'model-a',
					detail: 'd',
				});
			},
		);

		it('an aborted generation resolves aborted', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(
						vi
							.fn<Generate>()
							.mockResolvedValue({ ok: false, cause: 'aborted' }),
					),
				},
			);
			expect(result).toEqual({
				ok: false,
				cause: 'aborted',
				attempts: [],
				resolvedId: 'model-a',
			});
		});

		it('a generation failure on the second attempt keeps the first', async () => {
			const generate = generating(REPLY_ONE).mockResolvedValueOnce({
				ok: false,
				cause: 'generation-failed',
			});
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check: checking(['a']) },
			);
			assert(!result.ok && 'attempts' in result);
			expect(result.attempts).toHaveLength(1);
		});

		it('device-lost is not repaired', async () => {
			const generate = vi
				.fn<Generate>()
				.mockResolvedValueOnce({ ok: false, cause: 'device-lost' })
				.mockResolvedValueOnce(reply(REPLY_ONE));
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check: checking([]) },
			);
			expect(generate).toHaveBeenCalledTimes(1);
		});

		it('progress: bring-up, then each attempt and its check, in order', async () => {
			const events: CoaithorProgress[] = [];
			const generate = generating(REPLY_ONE, REPLY_TWO);
			const load = vi
				.fn<Load>()
				.mockImplementation(function reportFetch(_selection, onProgress) {
					onProgress?.({ phase: 'fetch', text: 'fetching', ratio: 0.5 });
					return Promise.resolve(loaded(generate));
				});
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load, check: checking(['a'], []) },
				{ onProgress: (event) => events.push(event) },
			);
			expect(events).toEqual([
				{ kind: 'bring-up', text: 'fetching', ratio: 0.5 },
				{ kind: 'attempt', n: 1 },
				{ kind: 'checking', n: 1 },
				{ kind: 'attempt', n: 2 },
				{ kind: 'checking', n: 2 },
			]);
		});

		it('progress: a load progress with no ratio gives an event with none', async () => {
			const events: CoaithorProgress[] = [];
			const generate = generating(REPLY_ONE);
			const load = vi
				.fn<Load>()
				.mockImplementation(function reportLoad(_selection, onProgress) {
					onProgress?.({ phase: 'load', text: 'loading' });
					return Promise.resolve(loaded(generate));
				});
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load },
				{ onProgress: (event) => events.push(event) },
			);
			expect(events[0]).toEqual({ kind: 'bring-up', text: 'loading' });
		});

		it('progress: a load progress with no ratio gives an event without a ratio', async () => {
			const events: CoaithorProgress[] = [];
			const generate = generating(REPLY_ONE);
			const load = vi
				.fn<Load>()
				.mockImplementation(function reportLoad(_selection, onProgress) {
					onProgress?.({ phase: 'load', text: 'loading' });
					return Promise.resolve(loaded(generate));
				});
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load },
				{ onProgress: (event) => events.push(event) },
			);
			expect(events[0]).not.toHaveProperty('ratio');
		});

		it('a load failure without a detail gives a result without a detail', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: vi
						.fn<Load>()
						.mockResolvedValue({ ok: false, cause: 'no-feasible-model' }),
				},
			);
			expect(result).not.toHaveProperty('detail');
		});

		it('the abort listener is detached once the request settles', async () => {
			const controller = new AbortController();
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
				{ signal: controller.signal },
			);
			expect(getEventListeners(controller.signal, 'abort')).toHaveLength(0);
		});

		it('the result is frozen', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			expect(Object.isFrozen(result)).toBe(true);
		});

		it('a check that answers one array every time: each attempt keeps its findings', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE, REPLY_TWO, REPLY_THREE)),
					check: vi.fn<Check>().mockResolvedValue(['same']),
				},
			);
			assert(!result.ok && 'attempts' in result);
			expect(result.attempts.map((attempt) => attempt.findings)).toEqual([
				['same'],
				['same'],
				['same'],
			]);
		});

		it('the attempts are frozen, deep', async () => {
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			assert(result.ok);
			expect(Object.isFrozen(result.attempts[0].candidate)).toBe(true);
		});
	});

	describe('exceptions — infrastructure faults reject, an abort settles', () => {
		it('a rejected load rejects', async () => {
			const fault = new Error('probe failed');
			await expect(
				generateSnippet(
					{ seed: SEED, prompt: '' },
					{ load: vi.fn<Load>().mockRejectedValue(fault) },
				),
			).rejects.toBe(fault);
		});

		it('a rejected check rejects', async () => {
			const fault = new Error('check failed');
			await expect(
				generateSnippet(
					{ seed: SEED, prompt: '' },
					{
						load: loading(generating(REPLY_ONE)),
						check: vi.fn<Check>().mockRejectedValue(fault),
					},
				),
			).rejects.toBe(fault);
		});

		it('a rejected translateText rejects', async () => {
			const fault = new Error('translator down');
			await expect(
				generateSnippet(
					{ seed: FR_SEED, prompt: 'Compte.' },
					{
						load: loading(generating(REPLY_ONE)),
						translateText: vi.fn<TranslateText>().mockRejectedValue(fault),
					},
				),
			).rejects.toBe(fault);
		});

		it('a rejected translateSnippet rejects', async () => {
			const fault = new Error('translator down');
			await expect(
				generateSnippet(
					{ seed: FR_SEED, prompt: '' },
					{
						load: loading(generating(REPLY_ONE)),
						translateSnippet: vi
							.fn<TranslateSnippet>()
							.mockRejectedValue(fault),
					},
				),
			).rejects.toBe(fault);
		});

		it('an abort during bring-up resolves aborted at once', async () => {
			const controller = new AbortController();
			const pending = generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: vi.fn<Load>().mockReturnValue(neverSettling()),
				},
				{ signal: controller.signal },
			);
			controller.abort();
			await expect(pending).resolves.toEqual({ ok: false, cause: 'aborted' });
		});

		it('an abort during a check resolves aborted with that attempt', async () => {
			const controller = new AbortController();
			const check = vi
				.fn<Check>()
				.mockImplementation(function abortWhileChecking() {
					controller.abort();
					return Promise.resolve(['late']);
				});
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE, REPLY_TWO)), check },
				{ signal: controller.signal },
			);
			expect(result).toMatchObject({
				ok: false,
				cause: 'aborted',
				attempts: [{ findings: ['late'] }],
				resolvedId: 'model-a',
			});
		});

		it('an abort after the accepting check resolves aborted', async () => {
			const controller = new AbortController();
			const check = vi
				.fn<Check>()
				.mockImplementation(function abortThenAccept() {
					controller.abort();
					return Promise.resolve([]);
				});
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), check },
				{ signal: controller.signal },
			);
			expect(result).toMatchObject({ ok: false, cause: 'aborted' });
		});

		it('a check that honours the abort by rejecting resolves aborted', async () => {
			const controller = new AbortController();
			const check = vi
				.fn<Check>()
				.mockImplementation(function abortThenReject() {
					controller.abort();
					return Promise.reject(
						new DOMException('The check was aborted.', 'AbortError'),
					);
				});
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), check },
				{ signal: controller.signal },
			);
			expect(result).toEqual({
				ok: false,
				cause: 'aborted',
				attempts: [],
				resolvedId: 'model-a',
			});
		});

		it('an abort between a reply and its check: the check is not called', async () => {
			const controller = new AbortController();
			const generate = vi
				.fn<Generate>()
				.mockImplementation(function abortThenReply() {
					controller.abort();
					return Promise.resolve(reply(REPLY_ONE));
				});
			const check = checking([]);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check },
				{ signal: controller.signal },
			);
			expect(check).not.toHaveBeenCalled();
		});

		it('an abort between a reply and its check: no attempt joins', async () => {
			const controller = new AbortController();
			const generate = vi
				.fn<Generate>()
				.mockImplementation(function abortThenReply() {
					controller.abort();
					return Promise.resolve(reply(REPLY_ONE));
				});
			const result = await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load: loading(generate), check: checking([]) },
				{ signal: controller.signal },
			);
			expect(result).toEqual({
				ok: false,
				cause: 'aborted',
				attempts: [],
				resolvedId: 'model-a',
			});
		});

		it('no progress is relayed after an aborted bring-up settles', async () => {
			const controller = new AbortController();
			const events: CoaithorProgress[] = [];
			const load = vi.fn<Load>().mockReturnValue(neverSettling());
			const pending = generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load },
				{
					signal: controller.signal,
					onProgress: (event) => events.push(event),
				},
			);
			controller.abort();
			await pending;
			const relayLoad = load.mock.calls[0]?.[1];
			assert(relayLoad !== undefined);
			relayLoad({ phase: 'fetch', text: 'late' });
			expect(events).toEqual([]);
		});

		it('an abort while an inbound seed translation is in flight resolves aborted', async () => {
			const controller = new AbortController();
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>(
						abortingSnippet(controller),
					),
				},
				{ signal: controller.signal },
			);
			expect(result).toEqual({ ok: false, cause: 'aborted' });
		});

		it('an abort while an inbound seed translation is in flight: load is not called', async () => {
			const controller = new AbortController();
			const load = loading(generating(REPLY_ONE));
			await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load,
					translateSnippet: vi.fn<TranslateSnippet>(
						abortingSnippet(controller),
					),
				},
				{ signal: controller.signal },
			);
			expect(load).not.toHaveBeenCalled();
		});

		it('aborted at call time: no translator is called', async () => {
			const controller = new AbortController();
			controller.abort();
			const translateText = vi.fn<TranslateText>(tagText);
			const translateSnippet = vi.fn<TranslateSnippet>(tagSnippet);
			await generateSnippet(
				{ seed: FR_SEED, prompt: 'Compte.' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText,
					translateSnippet,
				},
				{ signal: controller.signal },
			);
			expect([
				...translateText.mock.calls,
				...translateSnippet.mock.calls,
			]).toEqual([]);
		});

		it('an abort while the inbound prompt translation is in flight: the seed is not translated', async () => {
			const controller = new AbortController();
			const translateSnippet = vi.fn<TranslateSnippet>(tagSnippet);
			await generateSnippet(
				{ seed: FR_SEED, prompt: 'Compte.' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(abortingText(controller)),
					translateSnippet,
				},
				{ signal: controller.signal },
			);
			expect(translateSnippet).not.toHaveBeenCalled();
		});

		it("an abort while the inbound seed translation is in flight: the seed's title is not translated", async () => {
			const controller = new AbortController();
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText,
					translateSnippet: vi.fn<TranslateSnippet>(
						abortingSnippet(controller),
					),
				},
				{ signal: controller.signal },
			);
			expect(translateText).not.toHaveBeenCalled();
		});

		it('an abort while an inbound prompt translation is in flight resolves aborted', async () => {
			const controller = new AbortController();
			const result = await generateSnippet(
				{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(abortingText(controller)),
				},
				{ signal: controller.signal },
			);
			expect(result).toEqual({ ok: false, cause: 'aborted' });
		});

		it('an abort while an inbound title translation is in flight resolves aborted', async () => {
			const controller = new AbortController();
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(abortingText(controller)),
				},
				{ signal: controller.signal },
			);
			expect(result).toEqual({ ok: false, cause: 'aborted' });
		});

		it('an abort while the translation back is in flight resolves aborted with the attempts', async () => {
			const controller = new AbortController();
			const result = await generateSnippet(
				{ seed: EMPTY_FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>(
						abortingSnippet(controller),
					),
				},
				{ signal: controller.signal },
			);
			expect(result).toMatchObject({
				ok: false,
				cause: 'aborted',
				attempts: [{ raw: REPLY_ONE }],
				resolvedId: 'model-a',
			});
		});

		it('an abort while the title translation back is in flight resolves aborted with the attempts', async () => {
			const controller = new AbortController();
			const result = await generateSnippet(
				{ seed: EMPTY_FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(abortingText(controller)),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
				{ signal: controller.signal },
			);
			expect(result).toMatchObject({
				ok: false,
				cause: 'aborted',
				attempts: [{ raw: REPLY_ONE }],
				resolvedId: 'model-a',
			});
		});

		it('a signal that fires as the load resolves: the model is not asked', async () => {
			const controller = new AbortController();
			const generate = generating(REPLY_ONE);
			const load = vi.fn<Load>().mockImplementation(function abortNextTurn() {
				return Promise.resolve(loaded(generate)).then(
					function schedule(result) {
						queueMicrotask(() => controller.abort());
						return result;
					},
				);
			});
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{ load },
				{ signal: controller.signal },
			);
			expect(generate).not.toHaveBeenCalled();
		});

		it.each(Array.from({ length: 12 }, (_, hops) => hops))(
			'a signal that fires %i turns after the inbound translation resolves aborted, with no attempts',
			async (hops) => {
				const controller = new AbortController();
				const result = await generateSnippet(
					{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
					{
						load: loadingNextTask(generating(REPLY_ONE)),
						translateText: vi.fn<TranslateText>(
							abortingLater(controller, hops),
						),
					},
					{ signal: controller.signal },
				);
				expect(result).toEqual({ ok: false, cause: 'aborted' });
			},
		);
	});

	describe('simple scenarios — translation in and out', () => {
		it('no translator: a French seed comes back in English', async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)) },
			);
			assert(result.ok);
			expect(result.snippet.hl).toBe('en');
		});

		it('translated back: a translator answering the seed hl gives the snippet that hl', async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
			);
			assert(result.ok);
			expect(result.snippet.hl).toBe('fr');
		});

		it("translated back: the snippet's source is the translator's", async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
			);
			assert(result.ok);
			expect(result.snippet.source).toBe('(display 1)\n [fr]');
		});

		it('the seed goes to the translator first, into English', async () => {
			const translateSnippet = vi.fn<TranslateSnippet>(tagSnippet);
			await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), translateSnippet },
			);
			expect(translateSnippet.mock.calls[0]).toEqual([FR_SEED, 'en']);
		});

		it('the model prompt carries the translated seed', async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generate),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
			);
			expect(promptOf(generate, 0)).toContain('(afficher 1) [en]');
		});

		it("the model prompt carries the seed's translated title", async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generate),
					translateText: vi.fn<TranslateText>(tagText),
				},
			);
			expect(promptOf(generate, 0)).toContain('Title: Un [en]');
		});

		it('the prompt is translated from the seed hl when the request names none', async () => {
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{
					seed: { source: '(afficher 1)', extension: 'scm', hl: 'fr' },
					prompt: 'Compte.',
				},
				{ load: loading(generating(REPLY_ONE)), translateText },
			);
			expect(translateText.mock.calls[0]?.slice(0, 3)).toEqual([
				'Compte.',
				'fr',
				'en',
			]);
		});

		it("the prompt is translated from the request's hl", async () => {
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
				{ load: loading(generating(REPLY_ONE)), translateText },
			);
			expect(translateText.mock.calls[0]?.slice(0, 3)).toEqual([
				'Zähle.',
				'de',
				'en',
			]);
		});

		it('the model prompt carries the translated prompt', async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
				{
					load: loading(generate),
					translateText: vi.fn<TranslateText>(tagText),
				},
			);
			expect(promptOf(generate, 0)).toContain('Zähle. [en]');
		});

		it('a refused prompt passes through as it is', async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
				{
					load: loading(generate),
					translateText: vi
						.fn<TranslateText>()
						.mockResolvedValue({ ok: false, cause: 'failed' }),
				},
			);
			expect(promptOf(generate, 0)).toContain('Zähle.');
		});

		it('translateText is handed the signal', async () => {
			const controller = new AbortController();
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{ seed: SEED, prompt: 'Zähle.', hl: 'de' },
				{ load: loading(generating(REPLY_ONE)), translateText },
				{ signal: controller.signal },
			);
			expect(translateText.mock.calls[0]?.[3]).toEqual({
				signal: controller.signal,
			});
		});

		it('an English request calls no translator', async () => {
			const translateText = vi.fn<TranslateText>(tagText);
			const translateSnippet = vi.fn<TranslateSnippet>(tagSnippet);
			await generateSnippet(
				{ seed: { ...SEED, title: 'One' }, prompt: 'Count.' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText,
					translateSnippet,
				},
			);
			expect([
				...translateText.mock.calls,
				...translateSnippet.mock.calls,
			]).toEqual([]);
		});

		it('an empty French seed is not translated in', async () => {
			const translateSnippet = vi.fn<TranslateSnippet>(tagSnippet);
			await generateSnippet(
				{ seed: { source: '', extension: 'scm', hl: 'fr' }, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), translateSnippet },
			);
			expect(translateSnippet.mock.calls.map((call) => call[1])).toEqual([
				'fr',
			]);
		});

		it('an empty French prompt is not translated', async () => {
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{ seed: { source: '', extension: 'scm', hl: 'fr' }, prompt: '' },
				{ load: loading(generating(REPLY_ONE)), translateText },
			);
			expect(translateText).not.toHaveBeenCalledWith(
				'',
				'fr',
				'en',
				expect.anything(),
			);
		});

		it("an empty French seed's title is translated and rides the model prompt", async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{
					seed: { source: '', extension: 'scm', hl: 'fr', title: 'Un' },
					prompt: '',
				},
				{
					load: loading(generate),
					translateText: vi.fn<TranslateText>(tagText),
				},
			);
			expect(promptOf(generate, 0)).toContain('Title: Un [en]');
		});

		it("translated back: the title follows into the seed's hl", async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(tagText),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
			);
			assert(result.ok);
			expect(result.snippet.title).toBe('One [fr]');
		});

		it('refused back: the English candidate, its title untranslated', async () => {
			const translateSnippet = vi
				.fn<TranslateSnippet>(tagSnippet)
				.mockResolvedValueOnce({ ok: true, snippet: { ...FR_SEED, hl: 'en' } })
				.mockResolvedValueOnce({ ok: false, cause: 'unsupported' });
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateText: vi.fn<TranslateText>(tagText),
					translateSnippet,
				},
			);
			assert(result.ok);
			expect(result.snippet).toEqual({
				source: '(display 1)\n',
				extension: 'scm',
				hl: 'en',
				title: 'One',
			});
		});

		it("translated back: the extension stays the seed's", async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>().mockResolvedValue({
						ok: true,
						snippet: { source: 'x', extension: 'other', hl: 'fr' },
					}),
				},
			);
			assert(result.ok);
			expect(result.snippet.extension).toBe('scm');
		});

		it('context sections are never translated', async () => {
			const translateText = vi.fn<TranslateText>(tagText);
			await generateSnippet(
				{
					seed: FR_SEED,
					prompt: 'Compte.',
					context: [{ title: 'Langage', content: 'Scheme' }],
				},
				{ load: loading(generating(REPLY_ONE)), translateText },
			);
			expect(translateText.mock.calls.map((call) => call[0])).not.toContain(
				'Scheme',
			);
		});

		it("an inbound translator that answers another extension: the model prompt names the seed's", async () => {
			const generate = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: { ...FR_SEED, extension: 'py' }, prompt: '' },
				{
					load: loading(generate),
					translateSnippet: vi.fn<TranslateSnippet>().mockResolvedValue({
						ok: true,
						snippet: { source: '(x)', extension: 'scm', hl: 'en' },
					}),
				},
			);
			expect(promptOf(generate, 0)).toContain('file extension is .py');
		});

		it("an inbound translator that answers another extension: the candidate's extension is the seed's", async () => {
			const result = await generateSnippet(
				{ seed: { ...FR_SEED, extension: 'py' }, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>().mockResolvedValue({
						ok: true,
						snippet: { source: '(x)', extension: 'scm', hl: 'en' },
					}),
				},
			);
			assert(result.ok);
			expect(result.attempts[0].candidate.extension).toBe('py');
		});

		it("translated back: another seed's extension stays the seed's", async () => {
			const result = await generateSnippet(
				{ seed: { ...FR_SEED, extension: 'py' }, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi.fn<TranslateSnippet>().mockResolvedValue({
						ok: true,
						snippet: { source: 'x', extension: 'scm', hl: 'fr' },
					}),
				},
			);
			assert(result.ok);
			expect(result.snippet.extension).toBe('py');
		});

		it("translated back with no translateText: the title is the candidate's, not the translator's", async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi
						.fn<TranslateSnippet>(tagSnippet)
						.mockResolvedValueOnce({ ok: false, cause: 'failed' })
						.mockResolvedValueOnce({
							ok: true,
							snippet: { source: 'x', extension: 'scm', hl: 'fr', title: 'Un' },
						}),
				},
			);
			assert(result.ok);
			expect(result.snippet.title).toBe('One');
		});

		it("translated back: the snippet's hl is the translator's", async () => {
			const result = await generateSnippet(
				{ seed: FR_SEED, prompt: '' },
				{
					load: loading(generating(REPLY_ONE)),
					translateSnippet: vi
						.fn<TranslateSnippet>()
						.mockResolvedValueOnce({ ok: false, cause: 'failed' })
						.mockResolvedValueOnce({
							ok: true,
							snippet: { source: 'x', extension: 'scm', hl: 'fr-BE' },
						}),
				},
			);
			assert(result.ok);
			expect(result.snippet.hl).toBe('fr-BE');
		});

		it('translated back: a reply with no title gives a snippet with no title', async () => {
			const result = await generateSnippet(
				{ seed: EMPTY_FR_SEED, prompt: '' },
				{
					load: loading(generating('```scm\n(display 1)\n```')),
					translateText: vi.fn<TranslateText>(tagText),
					translateSnippet: vi.fn<TranslateSnippet>(tagSnippet),
				},
			);
			assert(result.ok);
			expect(result.snippet).not.toHaveProperty('title');
		});

		it('no context renders the same model prompt as an empty context', async () => {
			const absent = generating(REPLY_ONE);
			const empty = generating(REPLY_ONE);
			await generateSnippet(
				{ seed: SEED, prompt: 'Count.' },
				{ load: loading(absent) },
			);
			await generateSnippet(
				{ seed: SEED, prompt: 'Count.', context: [] },
				{ load: loading(empty) },
			);
			expect(promptOf(absent, 0)).toBe(promptOf(empty, 0));
		});

		it("a repair turn's model prompt carries only the latest findings", async () => {
			const generate = generating(REPLY_ONE, REPLY_TWO, REPLY_THREE);
			await generateSnippet(
				{ seed: SEED, prompt: '' },
				{
					load: loading(generate),
					check: checking(['alpha'], ['beta'], []),
				},
			);
			expect(promptOf(generate, 2)).not.toContain('- alpha');
		});
	});
});
