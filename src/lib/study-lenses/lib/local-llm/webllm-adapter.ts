/**
 * @file The WebLLM runtime adapter (DOCS § Execution phases, phases 3-4 — the
 * load-once seam's backend driver + the generation/decomposition tail). A
 * factory with injectable, real-defaulted seams: production loads the real
 * `CreateMLCEngine` + `prebuiltAppConfig` lazily, at the adapter's first call,
 * so importing this file pulls in none of `@mlc-ai/web-llm`; tests inject a
 * fake. The returned
 * closure IS the RuntimeAdapter contract. Stateless per call — load-once/dedup is
 * the facade's (make-local-llm.ts), not the adapter's.
 */

import type { CreateMLCEngine, prebuiltAppConfig } from '@mlc-ai/web-llm';

import freezeInPlace from '../utils/freeze-in-place.js';

import decompose from './decompose.js';
import type { AdapterModel, LoadProgress, RuntimeAdapter } from './types.js';

type MakeWebllmAdapterDeps = {
	readonly createEngine?: typeof CreateMLCEngine;
	readonly appConfig?: typeof prebuiltAppConfig;
};

/** Per-model generation defaults — running the model well, owned here so consumers carry no sampling concern. */
type Sampling = {
	readonly temperature: number;
	readonly max_tokens: number;
	readonly extra_body?: { readonly enable_thinking: boolean };
};

/**
 * Builds the WebLLM {@link RuntimeAdapter}: it validates a webllm load against
 * the app config, brings the model up via `CreateMLCEngine` (reporting the
 * one-time fetch through `onProgress`), and returns an {@link AdapterModel}
 * whose `generate` sends the finished prompt as a single user message (no
 * system prompt) with the per-family sampling defaults, then resolves the
 * decomposed reply — the raw seam the module wraps into the public
 * LoadedModel (outcome construction is the wrapper's, not this adapter's).
 *
 * @param deps - Injectable seams; default to the real WebLLM engine + app config.
 * @returns A {@link RuntimeAdapter} for the `webllm` runtime kind.
 *
 * @remarks
 * Per-family request defaults, by a case-insensitive substring of the
 * modelId, first match wins:
 * - `qwen2.5-coder` — temperature 0.2, max_tokens 1024, no `extra_body`.
 * - `qwen3.5` — temperature 0.4, max_tokens 1024, and
 *   `extra_body: { enable_thinking: false }`: left to its default, a small
 *   Qwen3.5 can spend the whole token budget reasoning inside `<think>` and
 *   write no answer (measured, WebLLM 0.2.84). The reply still opens with an
 *   empty `<think>` block, which decomposition separates as usual.
 * - every other modelId — temperature 0.4, max_tokens 512, no `extra_body`.
 *   `enable_thinking` is never sent to another family: sent to
 *   Qwen2.5-Coder-1.5B it prepends an empty `<think>` block, and in one small
 *   run the model then dropped the instructed title line (0/9 with it, 1/1
 *   without; WebLLM 0.2.84).
 *
 * `@mlc-ai/web-llm` is loaded lazily: importing this file and calling
 * `makeWebllmAdapter` load none of it. The returned adapter loads it with a
 * dynamic `import()` on its first call, and only where `createEngine` or
 * `appConfig` was not injected; with both injected it is never loaded. Either
 * seam may be injected alone; the other then comes from the loaded module. A
 * failed import rejects that call, as any other bring-up fault does. In a
 * bundled host the backend can become a chunk of its own, fetched at that
 * first call; offline use then needs it cached like the host's other code.
 *
 * @remarks No property tests: I/O glue.
 */
export default function makeWebllmAdapter(
	deps: MakeWebllmAdapterDeps = {},
): RuntimeAdapter {
	return async function loadWebllm(
		load,
		_fetchUrl,
		onProgress,
	): Promise<AdapterModel> {
		// fetchUrl is unused: WebLLM resolves weights from its app config by
		// modelId, so the catalog's per-runtime URL is not consumed here.
		if (load.runtime !== 'webllm') {
			throw new Error(
				`webllm-adapter: expected a webllm load, received "${load.runtime}"`,
			);
		}
		const { createEngine, appConfig } = await resolveSeams(deps);
		assertModelExists(load.modelId, appConfig);
		const { modelId } = load;
		const sampling = samplingFor(modelId);

		const engine = await createEngine(modelId, {
			initProgressCallback: (report) =>
				onProgress?.({
					phase: inferPhase(report.text),
					text: report.text,
					ratio: report.progress,
				}),
		});

		// Honor the per-call signal with the backend's one cooperative lever.
		// Fire-and-forget by design (worker-mode interruptGenerate crosses
		// postMessage); {once} plus the finally-removal keeps a late abort from
		// arming the engine-global flag with nothing in flight. A signal already
		// aborted at entry is deliberately unhandled: pre-aborted calls settle in
		// the wrapper without engaging any adapter (the LoadedModel contract).
		function interrupt() {
			void engine.interruptGenerate();
		}

		return freezeInPlace({
			async generate(prompt, signal) {
				signal?.addEventListener('abort', interrupt, { once: true });
				try {
					// Always stream from the backend: WebLLM's cooperative interrupt is
					// one engine-global flag that only a STREAMING entry clears
					// unconditionally — the non-streaming path checks it before entry
					// and can never clear it, so a single interrupt would poison every
					// later non-streaming call. Streaming internally keeps each call
					// self-healing; nothing of the stream crosses this boundary.
					const chunks = await engine.chat.completions.create({
						messages: [{ role: 'user', content: prompt }],
						temperature: sampling.temperature,
						max_tokens: sampling.max_tokens,
						stream: true,
						...(sampling.extra_body && { extra_body: sampling.extra_body }),
					});
					// ?? '' guards BOTH the explicit-null content and the terminal
					// chunk whose delta has no content key at all (the engine's
					// mandatory last chunk) — a null-only check would concatenate
					// "undefined". The loop DRAINS to the stream's (possibly
					// interrupt-shortened) natural end, never breaking early: the
					// backend releases its per-model lock only at that natural end, so
					// an early break would hang every later call on this model.
					let raw = '';
					for await (const chunk of chunks) {
						raw += chunk.choices[0]?.delta.content ?? '';
					}
					return decompose(raw);
				} finally {
					signal?.removeEventListener('abort', interrupt);
				}
			},
		});
	};
}

// Code generation wants determinism + headroom; everything else takes the
// general-purpose fallback. Seed a family only when its defaults differ (so the
// `?? GLOBAL_SAMPLING` is the load-bearing fallback for every other family).
const FAMILY_SAMPLING: Partial<
	Record<'coder' | 'qwen35' | 'default', Sampling>
> = freezeInPlace({
	coder: { temperature: 0.2, max_tokens: 1024 },
	qwen35: {
		temperature: 0.4,
		max_tokens: 1024,
		extra_body: { enable_thinking: false },
	},
});
const GLOBAL_SAMPLING: Sampling = freezeInPlace({
	temperature: 0.4,
	max_tokens: 512,
});
const FETCH_HINTS: readonly string[] = freezeInPlace([
	'fetch',
	'download',
	'cache',
]);

/** Throws if the modelId is not in the app config's model list (a programmer error, not a refusal). */
function assertModelExists(
	modelId: string,
	appConfig: typeof prebuiltAppConfig,
): void {
	const known = appConfig.model_list.some(
		(record) => record.model_id === modelId,
	);
	if (!known) {
		throw new Error(
			`webllm-adapter: model id not in the WebLLM app config: "${modelId}"`,
		);
	}
}

function samplingFor(modelId: string): Sampling {
	return FAMILY_SAMPLING[detectFamily(modelId)] ?? GLOBAL_SAMPLING;
}

/** Maps a modelId to a sampling family — only families whose defaults diverge from the global fallback. */
function detectFamily(modelId: string): 'coder' | 'qwen35' | 'default' {
	const id = modelId.toLowerCase();
	if (id.includes('qwen2.5-coder')) return 'coder';
	if (id.includes('qwen3.5')) return 'qwen35';
	return 'default';
}

/** Injected seams are used as given; whichever is missing comes from a dynamic import of the backend, made only then. */
async function resolveSeams({
	createEngine,
	appConfig,
}: MakeWebllmAdapterDeps): Promise<{
	createEngine: typeof CreateMLCEngine;
	appConfig: typeof prebuiltAppConfig;
}> {
	if (createEngine && appConfig) return { createEngine, appConfig };
	const backend = await import('@mlc-ai/web-llm');
	return {
		createEngine: createEngine ?? backend.CreateMLCEngine,
		appConfig: appConfig ?? backend.prebuiltAppConfig,
	};
}

function inferPhase(text: string): LoadProgress['phase'] {
	const lower = text.toLowerCase();
	return FETCH_HINTS.some((hint) => lower.includes(hint)) ? 'fetch' : 'load';
}
