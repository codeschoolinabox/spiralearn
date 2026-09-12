/**
 * Real-transport-only evidence: the `execution: 'script'` path end to end
 * through evaluate() — a genuine Script Record delivered by
 * `importScripts`, globals delivered on globalThis, and the setup-time
 * capability probe. The fake runs `new Function` whatever the spec says
 * and cannot reproduce Script semantics, so a green fake says nothing
 * about these rows.
 *
 * SEVENTEEN ROWS ARE COMMITTED SKIPPED, and they split two ways. The
 * thirteen that RUN a script wait on the classic-worker test tier: only a
 * classic worker can call `importScripts`, and this project's workers are
 * module workers. The four probe rows wait on nothing but Phase 1. TWO of
 * them ('settles worker-error when the host cannot run scripts', 'yields
 * no items when the probe refuses the host') need a host that REFUSES
 * scripts — exactly the module-worker tier that exists today; the other
 * two assert the probe stays quiet on the module and function paths,
 * which any tier can prove. Un-skipping them proves the execution path
 * reaches setup at all: the cheapest first increment, and the
 * self-catching check on `SetupMessage.execution`, a field no compiler
 * enforces at its construction sites.
 *
 * The one live row measures the platform fact the probe rests on, and it
 * runs on today's tier precisely because today's tier is the mismatching
 * one.
 *
 * ⚠ When the classic tier lands, repointing `scriptRun` is NOT the whole
 * flip. The two refusing probe rows above ride the same helper and need
 * a module worker FOREVER: give them their own module-worker helper or a
 * `workerFactory` override (`scriptRun` spreads `...overrides` last, so
 * an override wins) BEFORE `scriptRun` repoints, or they become
 * unsatisfiable while skipped and never say so. The ordering constraint
 * of record is `.planning-handoffs/engine-script-axis/BRIEF.md` § 12's
 * pin bullet. The thirteen script-running rows do all go through
 * `scriptRun`, and none of them names a worker entry, a bundling
 * strategy, or a tier-specific path.
 */

import { describe, expect, it } from 'vitest';

import evaluate from '../../../evaluate.js';
import REFERENCE_THREAD_LOGIC from '../../../testing/reference-thread-logic.js';
import type { EvaluateSpec, HaltPhase } from '../../../types.js';

function scriptRun(code: string, overrides: Partial<EvaluateSpec> = {}) {
	const spec: EvaluateSpec = {
		code,
		// Inline `new Worker(new URL(...))` — keep the adjacency Vite's own
		// rewrite needs, the same reason every sibling file inlines its factory.
		//
		// WHY `{ type: 'classic' }` where README § Public API and `types.ts`'s
		// `workerFactory` JSDoc both call `{ type: 'module' }` unconditional:
		// that imperative rests on a disjunction — the worker must EITHER be a
		// module worker OR load an artifact a bundler has already inlined. This
		// URL names the second, satisfied here by esbuild ahead of time rather
		// than by webpack. Restoring `{ type: 'module' }` makes `importScripts`
		// throw, which is the exact failure the probe rows prove; the value is
		// deliberate, not a forgotten option.
		workerFactory: () =>
			new Worker(
				new URL(
					'../../../testing/test-worker-entry.bundle.js',
					import.meta.url,
				),
				{ type: 'classic' },
			),
		threadLogic: REFERENCE_THREAD_LOGIC,
		execution: 'script',
		...overrides,
	};
	return evaluate(spec);
}

// The refusal rows need a host that REFUSES scripts — a module worker,
// FOREVER, even after `scriptRun` repoints at the classic tier: the
// override wins because `scriptRun` spreads `...overrides` last, and
// `moduleRun` cannot serve them (it hardcodes `execution: 'module'`).
// The ordering constraint of record is BRIEF § 12's pin bullet — this
// helper must exist BEFORE the flip, or the rows become unsatisfiable.
function refusingHostRun(code: string) {
	return scriptRun(code, {
		// Inline `new Worker(new URL(...))` — same adjacency rule as above.
		workerFactory: () =>
			new Worker(
				new URL('../../../testing/test-worker-entry.ts', import.meta.url),
				{ type: 'module' },
			),
	});
}

function moduleRun(code: string) {
	const spec: EvaluateSpec = {
		code,
		workerFactory: () =>
			new Worker(
				new URL('../../../testing/test-worker-entry.ts', import.meta.url),
				{ type: 'module' },
			),
		threadLogic: REFERENCE_THREAD_LOGIC,
		execution: 'module',
	};
	return evaluate(spec);
}

describe('script execution (real transport)', () => {
	it('a module worker exposes importScripts and throws when it is called', async () => {
		const handle = moduleRun(
			"emit(typeof importScripts);try{importScripts('data:text/javascript,');emit('called')}catch(error){emit(error.constructor.name)}",
		);
		const { items } = await handle.result;

		expect(items).toEqual(['function', 'TypeError']);
	});

	it('posts a natural-end halt for an empty script', async () => {
		const handle = scriptRun('');
		const { settlement } = await handle.result;

		expect(settlement.outcome).toBe('completed');
	});

	it('lets a top-level var reach globalThis', async () => {
		const handle = scriptRun('var reached = 1;emit(globalThis.reached);');
		const { items } = await handle.result;

		expect(items).toEqual([1]);
	});

	it('gives top-level this as globalThis', async () => {
		const handle = scriptRun('emit(this === globalThis);');
		const { items } = await handle.result;

		expect(items).toEqual([true]);
	});

	it('gives a script no arguments binding', async () => {
		const handle = scriptRun(
			"try{arguments;emit('bound')}catch(error){emit(error.constructor.name)}",
		);
		const { items } = await handle.result;

		expect(items).toEqual(['ReferenceError']);
	});

	it('runs a program whose first line is a hashbang', async () => {
		const handle = scriptRun('#!/usr/bin/env node\nemit(1);');
		const { items } = await handle.result;

		expect(items).toEqual([1]);
	});

	it('delivers the injected globals on globalThis', async () => {
		const handle = scriptRun('emit(typeof globalThis.emit);');
		const { items } = await handle.result;

		expect(items).toEqual(['function']);
	});

	it('runs sloppy despite the strict default', async () => {
		const handle = scriptRun('undeclared = 1;emit(globalThis.undeclared);', {
			strict: true,
		});
		const { items } = await handle.result;

		expect(items).toEqual([1]);
	});

	it('carries a runtime throw to the halt author as an evaluation phase', async () => {
		const handle = scriptRun("throw new TypeError('boom');");
		const { settlement } = await handle.result;

		expect((settlement.halt as { phase?: HaltPhase }).phase).toBe('evaluation');
	});

	it('stamps the worker as the author of a runtime throw', async () => {
		const handle = scriptRun("throw new TypeError('boom');");
		const { settlement } = await handle.result;

		expect(settlement.haltOrigin).toBe('worker');
	});

	it('settles errored when the script throws', async () => {
		const handle = scriptRun("throw new TypeError('boom');");
		const { settlement } = await handle.result;

		expect([
			settlement.outcome,
			(settlement.halt as { name: string }).name,
		]).toEqual(['errored', 'TypeError']);
	});

	it('settles errored when a script throws after emitting', async () => {
		const handle = scriptRun("emit(1);throw new Error('boom');");
		const { items, settlement } = await handle.result;

		expect([items, settlement.outcome]).toEqual([[1], 'errored']);
	});

	it('names the offending global when one cannot install on globalThis', async () => {
		const handle = scriptRun('', {
			workerConfig: { invalidGlobalKey: 'undefined' },
		});
		const { settlement } = await handle.result;

		expect(settlement.error?.message).toContain('undefined');
	});

	it('lets a top-level var overwrite an injected global', async () => {
		const handle = scriptRun('var emit = 1;emit(2);');
		const { settlement } = await handle.result;

		expect((settlement.halt as { name: string }).name).toBe('TypeError');
	});
});

describe('the script capability probe (real transport)', () => {
	it('settles worker-error when the host cannot run scripts', async () => {
		const handle = refusingHostRun('emit(1);');
		const { settlement } = await handle.result;

		expect([settlement.outcome, settlement.error?.cause]).toEqual([
			'errored',
			'worker-error',
		]);
	});

	it('yields no items when the probe refuses the host', async () => {
		const handle = refusingHostRun('emit(1);');
		const { items } = await handle.result;

		expect(items).toEqual([]);
	});

	it('names the classic-worker requirement when the probe refuses the host', async () => {
		const handle = refusingHostRun('emit(1);');
		const { settlement } = await handle.result;

		expect(settlement.error?.message).toContain('classic worker');
	});

	it('does not fire the probe on the module path', async () => {
		const handle = moduleRun('emit(1);');
		const { settlement } = await handle.result;

		expect(settlement.outcome).toBe('completed');
	});

	it('does not fire the probe on the function path', async () => {
		const handle = scriptRun('emit(1);', { execution: 'function' });
		const { settlement } = await handle.result;

		expect(settlement.outcome).toBe('completed');
	});
});
