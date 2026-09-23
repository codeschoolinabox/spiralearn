/**
 * @file The constructed runtime's public surface (MakeLocalLlm, types.ts) — the
 * facade that wires the pure selection core (feasibility.ts) to the impure
 * lifecycle: probe → resolve pick → bring up via the registered adapter with
 * load-once + in-flight dedup → report the resolved pick. The which-model /
 * which-runtime resolution is internal behind the one `load` verb.
 */

/* eslint-disable functional/immutable-data -- this module's declared mutable cores:
   the load-once cache (a Map) and the per-load attempts ledger (an array); every
   write is in this file */

import freezeInPlace from '../utils/freeze-in-place.js';

import DEFAULT_CATALOG from './catalog.js';
import classifyLoadError from './classify-load-error.js';
import selectFeasible from './feasibility.js';
import probeCapabilities from './probe-capabilities.js';
import promoteTerminal from './promote-terminal-cause.js';
import type {
	AdapterModel,
	DeviceCapabilities,
	GenerationFailure,
	GenerationOutcome,
	GenerationResult,
	GenerationSuccess,
	LoadAttempt,
	LoadedModel,
	LoadProgress,
	LoadResult,
	LocalLlm,
	LocalLlmConfig,
	Selection,
} from './types.js';

/**
 * Builds a {@link LocalLlm} from its construction config: the host injects the
 * {@link LocalLlmConfig.adapters} it ships; `catalog`, `capabilityProbe`, and the
 * runtime `preference` order default to the module's own (browser-first).
 *
 * @param config - The construction config.
 * @returns The constructed runtime surface (deep-frozen).
 */
export default function makeLocalLlm(config: LocalLlmConfig): LocalLlm {
	const {
		adapters,
		catalog = DEFAULT_CATALOG,
		capabilityProbe = probeCapabilities,
		preference,
	} = config;

	// SEAM 1: the load-once cache — one in-flight/settled bring-up per resolved id.
	// Caching the PROMISE (not the model) is what lets concurrent loads share one
	// bring-up; a rejected promise is evicted (catch, below) so a retry re-attempts.
	const cache = new Map<string, Promise<LoadedModel>>();

	// The pure selection core backs all three reader needs; omit the optional keys
	// when absent (exactOptionalPropertyTypes), so `preference` undefined falls
	// through to feasibility's own browser-first default (one source of truth).
	function select(capabilities: DeviceCapabilities, selection?: Selection) {
		return selectFeasible({
			catalog,
			capabilities,
			adapters,
			...(preference === undefined ? {} : { preference }),
			...(selection === undefined ? {} : { selection }),
		});
	}

	async function load(
		selection?: Selection,
		onProgress?: (progress: LoadProgress) => void,
	): Promise<LoadResult> {
		const capabilities = await capabilityProbe();
		// Pre-flight refusals, membership first (a typo never masquerades as a
		// device limit — the report is decided before any feasibility reasoning),
		// then the empty feasible set. The chain never runs for either; neither
		// carries an attempts ledger.
		const { chosen, feasible, rejections, chain, unknownModelId } = select(
			capabilities,
			selection,
		);
		if (unknownModelId !== null) {
			return freezeInPlace({
				ok: false,
				cause: 'unknown-model',
				detail: `unknown model id "${unknownModelId}" (not in the catalog)`,
			});
		}
		if (chosen === null) {
			return freezeInPlace({
				ok: false,
				cause: 'no-feasible-model',
				detail: noFeasibleDetail(feasible.length, rejections),
			});
		}

		// Descend the chain: the cost-aware default first, then its smaller / CPU
		// siblings. The FIRST candidate that brings up wins and is reported honestly
		// (resolvedId names the artifact that actually ran, across a runtime switch).
		// A failure is intermediate — evict its rejected promise and try the next
		// rung; the learner never opts into the fallback, the descent is silent.
		const attempts: LoadAttempt[] = [];
		// One calm narrative for the whole descent — wrap the listener ONCE and pass
		// the same wrapper to every candidate, so no per-candidate text ever leaks.
		const reportProgress = relabelProgress(onProgress);
		for (const candidate of chain) {
			const adapter = adapters[candidate.runtime];
			if (adapter === undefined) {
				// Unreachable: selectFeasible only chains a runtime present in the
				// adapter map. The guard satisfies the partial AdapterMap type and
				// surfaces a broken invariant loudly rather than skipping silently.
				throw new Error(
					`makeLocalLlm: chained runtime "${candidate.runtime}" has no adapter for "${candidate.entry.id}"`,
				);
			}

			// Cache per the candidate's catalog id (unique across the chain — each
			// entry appears at most once). The get-then-set is synchronous (no await
			// between), so concurrent loads arriving together dedup to one bring-up
			// under the JS single-thread model; an await inserted here would break it.
			// The WRAPPED model is what the cache holds: wrapping inside the cached
			// promise is what gives every holder of one id the same LoadedModel
			// instance (the shared-instance premise), not a fresh wrapper per load().
			const inFlight = cache.get(candidate.entry.id);
			const bringUp =
				inFlight ??
				adapter(candidate.load, candidate.fetchUrl, reportProgress).then(
					wrapAdapterModel,
				);
			if (inFlight === undefined) cache.set(candidate.entry.id, bringUp);

			try {
				// Sequential by design: await this rung, and only on its failure
				// attempt the next — the descent never fetches candidates in parallel.
				const model = await bringUp;
				return freezeInPlace({
					ok: true,
					model,
					resolvedId: candidate.entry.id,
					resolvedRuntime: candidate.runtime,
				});
			} catch (error) {
				// Drop the failed promise so a retry re-attempts; record the attempt in
				// the ledger and descend. Delete only if the cache still holds THIS
				// promise (a late joiner of a failed bring-up must not evict a fresh
				// retry already in flight).
				if (cache.get(candidate.entry.id) === bringUp) {
					cache.delete(candidate.entry.id);
				}
				attempts.push({
					id: candidate.entry.id,
					runtime: candidate.runtime,
					...classifyLoadError(error),
				});
			}
		}

		// The chain is exhausted — every candidate failed. The ledger is non-empty (a
		// non-null `chosen` guarantees ≥1 chain rung, and a success returns inside the
		// loop), so promoteTerminal folds it to the honest terminal cause while the
		// refusal carries the full diagnostic ledger.
		const [first, ...rest] = attempts;
		if (first === undefined) {
			// Unreachable: selectFeasible guarantees chosen !== null ⇒ the chain is
			// headed by that chosen entry (length ≥ 1), so the loop ran ≥1 rung and
			// reaching here means every rung failed — the ledger has ≥1 attempt. The
			// guard narrows it to the contract's non-empty tuple.
			throw new Error(
				'makeLocalLlm: exhausted chain produced no attempts (broken invariant)',
			);
		}
		const ledger: readonly [LoadAttempt, ...LoadAttempt[]] = [first, ...rest];
		return freezeInPlace({
			ok: false,
			cause: promoteTerminal(ledger),
			attempts: ledger,
		});
	}

	// freezeInPlace freezes only the returned surface; the cache Map lives in the
	// closure (unreachable here), so the load-once state stays mutable by design.
	return freezeInPlace({
		canRun: capabilityProbe,
		feasibleModels: (capabilities: DeviceCapabilities) =>
			select(capabilities).feasible,
		recommendedModel: (
			capabilities: DeviceCapabilities,
			selection?: Selection,
		) => select(capabilities, selection).chosen,
		load,
	});
}

// The single learner-facing progress label across the whole descent — candidate-
// and runtime-agnostic by design (the fallback is silent). The trailing
// character is a real ellipsis (…), not periods.
const SETUP_NARRATIVE = 'Setting up your local AI…';

/**
 * Wrap the adapter's model into the public {@link LoadedModel}. Outcome
 * construction lives HERE, in one place, never per adapter (DOCS § Structural
 * constraints): the adapter resolves the raw decomposed reply and lets faults
 * escape; the wrapper turns the reply into the `ok` outcome union.
 */
function wrapAdapterModel(adapterModel: AdapterModel): LoadedModel {
	return freezeInPlace({
		async generate(prompt, options) {
			const signal = options?.signal;
			// A signal already aborted at call time settles before the adapter is
			// ever engaged — `aborted` is deliberately bare (no detail; the aborter
			// already knows why).
			if (signal?.aborted) {
				return freezeInPlace({
					ok: false,
					cause: 'aborted',
				} satisfies GenerationFailure);
			}
			if (signal === undefined) {
				try {
					const result = await adapterModel.generate(prompt);
					return freezeInPlace({
						ok: true,
						result,
					} satisfies GenerationSuccess);
				} catch (error) {
					return classifyGenerationError(error);
				}
			}
			return raceAdapterAgainstAbort(adapterModel, prompt, signal);
		},
	});
}

/**
 * Classify an escaped adapter fault into the generation-failure vocabulary —
 * the generation-side sibling of the load chain's error classification, and a
 * reuse of its duck-typing: a GPU drop stays `device-lost`; every other fault
 * is the undiscriminated `generation-failed`, with the classifier's bounded
 * `detail` carried through. Runs only for faults with no fired signal (a
 * fired signal already settled `aborted`). Never throws for any input — both
 * call sites depend on that (a throw from the raced path's rejection handler
 * would hang the call, not reject it).
 */
function classifyGenerationError(error: unknown): GenerationFailure {
	const { cause, detail } = classifyLoadError(error);
	return freezeInPlace({
		ok: false,
		cause: cause === 'device-lost' ? 'device-lost' : 'generation-failed',
		...(detail === undefined ? {} : { detail }),
	} satisfies GenerationFailure);
}

/**
 * A fired signal settles `aborted` whatever the adapter's promise then does —
 * a late resolution or rejection OF THAT CALL is discarded alike (the
 * two-argument `then` marks the losing arm handled, so a discarded rejection
 * never surfaces as unhandled; this function's own promise only ever
 * resolves — a non-abort fault becomes a classified value, not a rejection).
 * The abort listener resolves DIRECTLY, with no added microtask hops — that
 * is what makes abort win a same-turn race with the adapter's settlement;
 * `once` plus the explicit removals keeps nothing attached to a long-lived
 * signal after the call settles.
 */
function raceAdapterAgainstAbort(
	adapterModel: AdapterModel,
	prompt: string,
	signal: AbortSignal,
): Promise<GenerationOutcome> {
	return new Promise<GenerationOutcome>(function raceAbort(resolve) {
		function settleAborted() {
			resolve(
				freezeInPlace({
					ok: false,
					cause: 'aborted',
				} satisfies GenerationFailure),
			);
		}
		function settleResolved(result: GenerationResult) {
			signal.removeEventListener('abort', settleAborted);
			resolve(freezeInPlace({ ok: true, result } satisfies GenerationSuccess));
		}
		function settleRejected(error: unknown) {
			signal.removeEventListener('abort', settleAborted);
			// A fired signal already settled `aborted`, making this resolve a
			// no-op — so classification runs exactly for faults with no fired
			// signal, with no explicit fired-check needed.
			resolve(classifyGenerationError(error));
		}
		signal.addEventListener('abort', settleAborted, { once: true });
		adapterModel.generate(prompt, signal).then(settleResolved, settleRejected);
	});
}

// The per-entry rejection diagnosis surfaced by selectFeasible (internal to
// feasibility.ts — derived here rather than imported, keeping that file's
// default-only export). Used only to compose the no-feasible `detail` string.
type EntryRejection = ReturnType<typeof selectFeasible>['rejections'][number];
type RejectionReason = EntryRejection['reasons'][number];

/**
 * The honest reason a load resolved to no model, for the pre-flight refusal's
 * diagnostic `detail` (DDD §5: the reason rides in `detail`). `chosen` is null on
 * two distinct kinds of path, which must NOT be conflated (a teaching tool must
 * never misdescribe the device): a genuinely empty feasible set — answered with a
 * per-entry breakdown of which catalog models were rejected and why — vs. a
 * non-empty feasible set the caller's own selection excluded. Dev/log/instructor-
 * facing; the consumer reads `cause`.
 */
function noFeasibleDetail(
	feasibleCount: number,
	rejections: readonly EntryRejection[],
): string {
	if (feasibleCount > 0) {
		return 'A feasible model exists, but the requested selection (a sizeClass ceiling, or a named model not feasible on this device) excluded every candidate.';
	}
	if (rejections.length === 0) {
		return 'No catalog models were available to evaluate.';
	}
	const lines = rejections.map(
		(rejection) =>
			`  ${rejection.id}: ${rejection.reasons
				.map((reason) => describeReason(reason))
				.join('; ')}`,
	);
	return `No catalog model is feasible on this device:\n${lines.join('\n')}`;
}

/** One rejection reason as a product-neutral, learner/instructor-readable clause. */
function describeReason(reason: RejectionReason): string {
	if (reason.kind === 'no-webgpu') {
		return 'requires WebGPU, which this device reports unavailable';
	}
	if (reason.kind === 'missing-feature') {
		return `requires WebGPU feature(s) not advertised: ${reason.missing.join(', ')}`;
	}
	if (reason.kind === 'vram-too-large') {
		return `needs ~${Math.round(reason.requiredMB)} MB VRAM, over the ~${Math.round(reason.budgetMB)} MB budget`;
	}
	if (reason.kind === 'size-class-too-large') {
		return `size class '${reason.sizeClass}' exceeds the CPU/WASM ceiling '${reason.maxCpu}'`;
	}
	// 'no-adapter' — the only remaining kind. The typed binding is a compile-time
	// exhaustiveness guard: a new RejectionReason kind would fail to narrow here.
	const noAdapter: Extract<RejectionReason, { kind: 'no-adapter' }> = reason;
	return `no registered runtime (needs '${noAdapter.runtime}')`;
}

/**
 * Wrap a caller's progress listener so the descent reports ONE calm,
 * candidate-agnostic narrative: `phase` and `ratio` pass through (the bar still
 * moves), but each candidate's own `text` is replaced by {@link SETUP_NARRATIVE}.
 * The learner never sees "downloading 2 of 3" or a model/runtime name — the silent
 * fallback they never opted into stays silent. A no-op (returns `undefined`) when
 * there is no listener, so the absence spreads straight through to the adapter.
 */
function relabelProgress(
	onProgress?: (progress: LoadProgress) => void,
): ((progress: LoadProgress) => void) | undefined {
	if (onProgress === undefined) return undefined;
	return (progress) => onProgress({ ...progress, text: SETUP_NARRATIVE });
}
