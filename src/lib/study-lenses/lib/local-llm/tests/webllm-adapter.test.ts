import { afterEach, describe, expect, it, vi } from 'vitest';

import type { LoadProgress, RuntimeLoad } from '../types.js';
import makeWebllmAdapter from '../webllm-adapter.js';

// Inline fake WebLLM (single consumer — stays out of fakes.ts). Records the
// modelIds brought up and the chat requests sent, and drives the
// initProgressCallback with a fetch-phase then a load-phase report. Cast through
// `unknown` to the real web-llm seam types — a deliberate test-fixture cast.
type RealCreateEngine = typeof import('@mlc-ai/web-llm').CreateMLCEngine;
type RealAppConfig = typeof import('@mlc-ai/web-llm').prebuiltAppConfig;

type FakeRequest = {
	messages: readonly { role: string; content: string }[];
	temperature?: number;
	max_tokens?: number;
	stream?: boolean;
	extra_body?: { enable_thinking?: boolean };
};

const webllmLoad = (modelId: string): RuntimeLoad => ({
	runtime: 'webllm',
	modelId,
	quant: 'q4f16_1',
});

// The fake streams every reply the way the measured real backend does: the
// content is split across chunks AT LINE BOUNDARIES (a fenced reply straddles
// chunks, so a keep-one-chunk or wrong-join accumulator breaks decomposition)
// and every stream ends with a mandatory TERMINAL chunk whose delta has NO
// content key — the real engine's unconditional last chunk; an accumulator
// checking content === null instead of ?? '' leaks the string "undefined".
function* streamOfChunks(reply: string | null) {
	const pieces = reply === null || reply === '' ? [] : reply.split(/(?<=\n)/);
	for (const piece of pieces) {
		yield { choices: [{ delta: { content: piece }, index: 0 }] };
	}
	yield { choices: [{ delta: {}, finish_reason: 'stop', index: 0 }] };
}

const createFakeWebllm = (
	options: { reply?: string | null; modelIds?: readonly string[] } = {},
) => {
	const reply = options.reply === undefined ? '' : options.reply;
	const modelIds = options.modelIds ?? ['known-model-MLC'];
	const engineCalls: string[] = [];
	const requests: FakeRequest[] = [];
	const interrupts: number[] = [];

	const create = (request: FakeRequest) => {
		requests.push(request);
		return Promise.resolve(streamOfChunks(reply));
	};
	const interruptGenerate = () => {
		interrupts.push(interrupts.length + 1);
	};

	const createEngine = ((
		modelId: string,
		config?: {
			initProgressCallback?: (report: {
				progress: number;
				text: string;
				timeElapsed: number;
			}) => void;
		},
	) => {
		engineCalls.push(modelId);
		config?.initProgressCallback?.({
			progress: 0.5,
			text: 'Fetching params',
			timeElapsed: 0,
		});
		config?.initProgressCallback?.({
			progress: 1,
			text: 'Loading model to GPU',
			timeElapsed: 0,
		});
		return Promise.resolve({
			chat: { completions: { create } },
			interruptGenerate,
		});
	}) as unknown as RealCreateEngine;

	const appConfig = {
		model_list: modelIds.map((modelId) => ({ model_id: modelId })),
	} as unknown as RealAppConfig;

	return { createEngine, appConfig, engineCalls, requests, interrupts };
};

const makeAdapter = (fake: ReturnType<typeof createFakeWebllm>) =>
	makeWebllmAdapter({
		createEngine: fake.createEngine,
		appConfig: fake.appConfig,
	});

describe('makeWebllmAdapter', () => {
	describe('runtime narrowing', () => {
		it('throws when the load is not a webllm load', async () => {
			const fake = createFakeWebllm();
			const adapter = makeAdapter(fake);
			const notWebllm = {
				runtime: 'transformers-js',
				repoId: 'x',
				preferredDtype: 'q4',
				availableDtypes: ['q4'],
			} as unknown as RuntimeLoad;
			await expect(adapter(notWebllm, 'url')).rejects.toThrow();
		});

		it('brings no engine up for a non-webllm load whose modelId is in the app config', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const notWebllm = {
				runtime: 'wllama',
				modelId: 'm-MLC',
			} as unknown as RuntimeLoad;
			await expect(makeAdapter(fake)(notWebllm, 'url')).rejects.toThrow();
			expect(fake.engineCalls).toEqual([]);
		});
	});

	describe('prompt delivery', () => {
		it('sends the prompt as a single user message (no system role)', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			await model.generate('hello');
			expect(fake.requests[0]?.messages).toEqual([
				{ role: 'user', content: 'hello' },
			]);
		});

		it('echoes a different prompt into the user message content', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			await model.generate('a totally different prompt');
			expect(fake.requests[0]?.messages).toEqual([
				{ role: 'user', content: 'a totally different prompt' },
			]);
		});
	});

	describe('model membership', () => {
		it('throws when the modelId is absent from the app config (id in message)', async () => {
			const fake = createFakeWebllm({ modelIds: ['known-MLC'] });
			await expect(
				makeAdapter(fake)(webllmLoad('ghost-MLC'), 'url'),
			).rejects.toThrow('ghost-MLC');
		});

		it('accepts a modelId that is one of several in the app config', async () => {
			const fake = createFakeWebllm({ modelIds: ['other-MLC', 'known-MLC'] });
			await expect(
				makeAdapter(fake)(webllmLoad('known-MLC'), 'url'),
			).resolves.toBeDefined();
		});
	});

	describe('per-family sampling defaults', () => {
		it('a coder modelId forwards the coder temperature', async () => {
			const id = 'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.temperature).toBe(0.2);
		});

		it('a coder modelId forwards the coder max_tokens', async () => {
			const id = 'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.max_tokens).toBe(1024);
		});

		it('an unknown-family modelId forwards the global fallback temperature', async () => {
			const id = 'some-unknown-model-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.temperature).toBe(0.4);
		});

		it('an unknown-family modelId forwards the global fallback max_tokens', async () => {
			const id = 'some-unknown-model-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.max_tokens).toBe(512);
		});
	});

	// Qwen3.5 reasons unless told not to, and only it is told (measured, WebLLM 0.2.84).
	describe('per-family request defaults — Qwen3.5 and the thinking switch', () => {
		const QWEN35 = 'Qwen3.5-2B-q4f16_1-MLC';

		it('a Qwen3.5 modelId sends enable_thinking: false', async () => {
			const fake = createFakeWebllm({ modelIds: [QWEN35] });
			const model = await makeAdapter(fake)(webllmLoad(QWEN35), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.extra_body).toEqual({ enable_thinking: false });
		});

		it('a Qwen3.5 modelId forwards max_tokens 1024', async () => {
			const fake = createFakeWebllm({ modelIds: [QWEN35] });
			const model = await makeAdapter(fake)(webllmLoad(QWEN35), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.max_tokens).toBe(1024);
		});

		it('a Qwen3.5 modelId forwards temperature 0.4', async () => {
			const fake = createFakeWebllm({ modelIds: [QWEN35] });
			const model = await makeAdapter(fake)(webllmLoad(QWEN35), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.temperature).toBe(0.4);
		});

		it('matches the family case-insensitively, at any size', async () => {
			const id = 'qwen3.5-0.8b-q4f16_1-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.extra_body).toEqual({ enable_thinking: false });
		});

		it('a coder modelId sends no extra_body', async () => {
			const id = 'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.extra_body).toBeUndefined();
		});

		it('an unknown-family modelId sends no extra_body', async () => {
			const id = 'some-unknown-model-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.extra_body).toBeUndefined();
		});

		it('a Qwen3 (not 3.5) modelId is not the Qwen3.5 family', async () => {
			const id = 'Qwen3-4B-q4f16_1-MLC';
			const fake = createFakeWebllm({ modelIds: [id] });
			const model = await makeAdapter(fake)(webllmLoad(id), 'url');
			await model.generate('x');
			expect(fake.requests[0]?.max_tokens).toBe(512);
			expect(fake.requests[0]?.extra_body).toBeUndefined();
		});

		it('decomposes the measured Qwen3.5 reply: the empty think block apart, the fenced code extracted', async () => {
			// A measured reply, verbatim (Qwen3.5-2B, enable_thinking: false, WebLLM 0.2.84).
			const reply =
				'<think>\n\n</think>\n\nTitle: Sum of Five Numbers\n\n```python\nnumbers = [1, 2, 3, 4, 5]\ntotal = sum(numbers)\nprint(total)\n```';
			const fake = createFakeWebllm({ modelIds: [QWEN35], reply });
			const model = await makeAdapter(fake)(webllmLoad(QWEN35), 'url');
			const result = await model.generate('x');
			expect(result).toEqual({
				raw: reply,
				code: 'numbers = [1, 2, 3, 4, 5]\ntotal = sum(numbers)\nprint(total)\n',
				thinkTrace: '\n\n',
			});
		});
	});

	describe('backend consumption', () => {
		it('sends the request with stream true', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			await model.generate('hello');
			expect(fake.requests[0]?.stream).toBe(true);
		});

		it('a content-less terminal chunk does not leak into the assembled result', async () => {
			const fake = createFakeWebllm({
				modelIds: ['m-MLC'],
				reply: 'clean tail',
			});
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const result = await model.generate('x');
			expect(result.raw).toBe('clean tail');
		});
	});

	describe('cooperative abort', () => {
		it('an aborted signal calls interruptGenerate', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const controller = new AbortController();
			const pending = model.generate('x', controller.signal);
			controller.abort();
			await pending;
			expect(fake.interrupts.length).toBe(1);
		});

		it('an abort after the call settled does not fire interruptGenerate', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const controller = new AbortController();
			await model.generate('x', controller.signal);
			controller.abort();
			expect(fake.interrupts.length).toBe(0);
		});

		it('sequential calls with their own signals interrupt independently', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const first = new AbortController();
			await model.generate('one', first.signal);
			const second = new AbortController();
			const pending = model.generate('two', second.signal);
			second.abort();
			await pending;
			first.abort();
			expect(fake.interrupts.length).toBe(1);
		});
	});

	describe('one-time fetch progress', () => {
		it('maps the first report to a full fetch-phase LoadProgress', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const events: LoadProgress[] = [];
			await makeAdapter(fake)(webllmLoad('m-MLC'), 'url', (progress) =>
				events.push(progress),
			);
			expect(events[0]).toEqual({
				phase: 'fetch',
				text: 'Fetching params',
				ratio: 0.5,
			});
		});

		it('maps the second report to a full load-phase LoadProgress', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const events: LoadProgress[] = [];
			await makeAdapter(fake)(webllmLoad('m-MLC'), 'url', (progress) =>
				events.push(progress),
			);
			expect(events[1]).toEqual({
				phase: 'load',
				text: 'Loading model to GPU',
				ratio: 1,
			});
		});

		it('does not throw when onProgress is omitted', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			await expect(
				makeAdapter(fake)(webllmLoad('m-MLC'), 'url'),
			).resolves.toBeDefined();
		});
	});

	describe('statelessness', () => {
		it('builds a fresh engine on each call (no internal caching)', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const adapter = makeAdapter(fake);
			await adapter(webllmLoad('m-MLC'), 'url');
			await adapter(webllmLoad('m-MLC'), 'url');
			expect(fake.engineCalls.length).toBe(2);
		});
	});

	// Importing the adapter costs nothing: the backend loads at its first call.
	describe('lazy backend import', () => {
		afterEach(() => {
			vi.doUnmock('@mlc-ai/web-llm');
			vi.resetModules();
		});

		// Stands the fake in for @mlc-ai/web-llm and counts the module's loads.
		const mockWebllm = (fake: ReturnType<typeof createFakeWebllm>) => {
			const loads: number[] = [];
			vi.resetModules();
			vi.doMock('@mlc-ai/web-llm', () => {
				loads.push(loads.length + 1);
				return {
					CreateMLCEngine: fake.createEngine,
					prebuiltAppConfig: fake.appConfig,
				};
			});
			return loads;
		};

		const importFreshAdapter = async () =>
			(await import('../webllm-adapter.js')).default;

		it('importing the module and building the adapter load no @mlc-ai/web-llm', async () => {
			const loads = mockWebllm(createFakeWebllm({ modelIds: ['m-MLC'] }));
			const freshMakeWebllmAdapter = await importFreshAdapter();
			freshMakeWebllmAdapter();
			await vi.dynamicImportSettled();
			expect(loads.length).toBe(0);
		});

		describe('the first call with no injected seams', () => {
			it('loads it once', async () => {
				const loads = mockWebllm(createFakeWebllm({ modelIds: ['m-MLC'] }));
				const freshMakeWebllmAdapter = await importFreshAdapter();
				await freshMakeWebllmAdapter()(webllmLoad('m-MLC'), 'url');
				expect(loads.length).toBe(1);
			});

			it('brings the model up through the loaded module', async () => {
				const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
				mockWebllm(fake);
				const freshMakeWebllmAdapter = await importFreshAdapter();
				await freshMakeWebllmAdapter()(webllmLoad('m-MLC'), 'url');
				expect(fake.engineCalls).toEqual(['m-MLC']);
			});
		});

		it('with both seams injected, a call never loads it', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'] });
			const loads = mockWebllm(fake);
			const freshMakeWebllmAdapter = await importFreshAdapter();
			await freshMakeWebllmAdapter({
				createEngine: fake.createEngine,
				appConfig: fake.appConfig,
			})(webllmLoad('m-MLC'), 'url');
			await vi.dynamicImportSettled();
			expect(loads.length).toBe(0);
		});

		it('with only createEngine injected, a call loads it for the app config and brings the model up through the injected engine', async () => {
			mockWebllm(createFakeWebllm({ modelIds: ['m-MLC'] }));
			const injected = createFakeWebllm({ modelIds: [] });
			const freshMakeWebllmAdapter = await importFreshAdapter();
			await freshMakeWebllmAdapter({ createEngine: injected.createEngine })(
				webllmLoad('m-MLC'),
				'url',
			);
			expect(injected.engineCalls).toEqual(['m-MLC']);
		});

		it('with only appConfig injected, a call loads it for the engine and checks the model against the injected config', async () => {
			const backend = createFakeWebllm({ modelIds: [] });
			mockWebllm(backend);
			const injected = createFakeWebllm({ modelIds: ['m-MLC'] });
			const freshMakeWebllmAdapter = await importFreshAdapter();
			await freshMakeWebllmAdapter({ appConfig: injected.appConfig })(
				webllmLoad('m-MLC'),
				'url',
			);
			expect(backend.engineCalls).toEqual(['m-MLC']);
		});
	});

	describe('reply decomposition', () => {
		it('returns the decomposed code of a fenced reply', async () => {
			const fake = createFakeWebllm({
				modelIds: ['m-MLC'],
				reply: '```js\nconst x = 1;\n```',
			});
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const result = await model.generate('x');
			expect(result.code).toBe('const x = 1;\n');
		});

		it('a null reply content yields an empty code without throwing', async () => {
			const fake = createFakeWebllm({ modelIds: ['m-MLC'], reply: null });
			const model = await makeAdapter(fake)(webllmLoad('m-MLC'), 'url');
			const result = await model.generate('x');
			expect(result.code).toBe('');
		});
	});
});
