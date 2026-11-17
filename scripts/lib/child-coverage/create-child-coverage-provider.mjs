import path from 'node:path';
// Not the bare name: vite resolves it to dist/lib/index.mjs, whose
// extensionless imports node cannot load; this is the CommonJS file node
// loads for it.
import {
	cloneScriptCov,
	mergeProcessCovs,
} from '@bcoe/v8-coverage/dist/lib/index.js';
import { V8CoverageProvider } from '@vitest/coverage-v8/dist/provider.js';
import CHILD_COVERAGE_CARRIER from './child-coverage-carrier.mjs';
import readChildScripts from './read-child-scripts.mjs';

/**
 * @typedef {object} ChildConversion The private `convertCoverage`'s shape, as
 *   far as this context calls it.
 * @property {(
 *   coverage: { result: readonly import('./types.mjs').ScriptCoverage[] },
 *   project: object,
 * ) => Promise<import('istanbul-lib-coverage').CoverageMap>} convertCoverage
 */

/**
 * The provider (scripts/DOCS.md § Child-process coverage, Carry, Convert and
 * Fill): a stock v8 coverage provider whose `initialize` and
 * `generateCoverage` are replaced on the instance by named functions, each
 * calling the stock method through `V8CoverageProvider.prototype`, so that a
 * coverage run's report replaces each child-only file's entry with its child
 * coverage. Each stock method is read from `V8CoverageProvider.prototype` at
 * each call, never captured when the module loads, so a test's spy on the
 * prototype is the method called. The private `convertCoverage` is reached by
 * bracket access, typed by a local typedef of its shape. Its tests stub the
 * carrier with `vi.stubEnv`, since `initialize` writes `process.env`.
 *
 * - **The instance** — a `V8CoverageProvider` (`instanceof` holds), its own
 *   `initialize` and `generateCoverage` replacing the prototype's; every other
 *   method is the stock one, and the stock `generateCoverage` calls them on
 *   the instance as before. Its own `name` is `'custom'`, set before
 *   `initialize`: vitest rebuilds the run's `coverage.provider` from the
 *   provider's `name` after `initialize` (`resolveOptions`) and sends that to
 *   the test workers, which load the stock module for `'v8'` and this
 *   context's module only for `'custom'`.
 * - **`initialize(ctx)`** — runs the stock `initialize` with `ctx`, then sets
 *   the carrier (`child-coverage-carrier.mjs`) in `process.env` to the
 *   child-dump folder: `child-v8` inside the instance's
 *   `coverageFilesDirectory` (`<reportsDirectory>/.tmp`, or
 *   `.tmp-<i>-<n>` under `--shard`), whatever the carrier held before.
 * - **`generateCoverage(options)`**, in this order:
 *   1. the child scripts — `read-child-scripts.mjs` over that same folder
 *      (the instance's own, never re-read from `process.env`), with
 *      `isIncluded` = the instance's `testExclude.shouldInstrument`;
 *   2. the child coverage map — the child scripts, copied unfrozen
 *      (`mergeProcessCovs` sorts and writes what it is given, even a single
 *      script), merged by `url` with `@bcoe/v8-coverage`'s
 *      `mergeProcessCovs`, as the stock `generateCoverage` merges the
 *      workers' dumps: one script per URL, every child's counts added.
 *      Converted unmerged, each child's branch map is merged by istanbul, and
 *      a branch that no child ran can count as run. Then the stock
 *      `convertCoverage` of `{ result: <the merged scripts> }` with a project
 *      whose `vitenode` has an empty `fetchCache` and a `transformRequest`
 *      that resolves to `undefined`, and no transform mode (never
 *      `'browser'`, whose branch rewrites each entry's `url` under the
 *      project root), so each file is read from disk: the raw conversion;
 *   3. the stock map — the stock `generateCoverage` with `options`;
 *   4. the child-only files — each file of the child map that the stock map
 *      lacks, or holds with every statement count zero (`s`; an entry with no
 *      statements counts as all zero, and is replaced by an equally empty
 *      one);
 *   5. the result — the stock map with each child-only file's entry removed
 *      and the child map's entry for it added. Every other file keeps the
 *      stock map's entry, unchanged: in-process coverage wins.
 * - **No child-dump folder, or no child script** — the stock map, unchanged.
 * - **Throws** — whatever `read-child-scripts.mjs` throws (a dump not JSON, or
 *   with no `result` list, named), before the stock map is built; and
 *   whatever the stock methods throw, unchanged; and whatever
 *   `mergeProcessCovs` throws on an entry node did not write.
 *
 * @remarks No property tests: I/O glue.
 * @returns {import('@vitest/coverage-v8/dist/provider.js').V8CoverageProvider}
 */
export default function createChildCoverageProvider() {
	// Library boundary: vitest's instance and istanbul's map are not ours and
	// stay unfrozen and mutable; our own code holds no `this`, class or `let`.
	const provider = new V8CoverageProvider();
	Object.assign(provider, { name: 'custom', initialize, generateCoverage });
	return provider;

	/** @param {Parameters<V8CoverageProvider['initialize']>[0]} ctx */
	function initialize(ctx) {
		stock().initialize.call(provider, ctx);
		process.env[CHILD_COVERAGE_CARRIER] = childFolder();
	}

	/** @param {Parameters<V8CoverageProvider['generateCoverage']>[0]} options */
	async function generateCoverage(options) {
		const scripts = readChildScripts(childFolder(), isIncluded);
		const converter = /** @type {ChildConversion} */ (
			/** @type {unknown} */ (stock())
		);
		const childMap = await converter.convertCoverage.call(
			provider,
			{ result: mergedByUrl(scripts) },
			RAW_PROJECT,
		);
		const map = await stock().generateCoverage.call(provider, options);
		const childOnly = childMap.files().filter((file) => isChildOnly(map, file));
		map.filter((file) => !childOnly.includes(file));
		for (const file of childOnly) {
			map.addFileCoverage(childMap.fileCoverageFor(file));
		}
		return map;
	}

	// Read at each call, so a spy on the prototype is the method called.
	function stock() {
		return V8CoverageProvider.prototype;
	}

	function childFolder() {
		return path.join(provider.coverageFilesDirectory, 'child-v8');
	}

	/** @param {readonly import('./types.mjs').ScriptCoverage[]} scripts */
	function mergedByUrl(scripts) {
		// `mergeProcessCovs` sorts and writes what it is given; the child scripts
		// are frozen.
		return mergeProcessCovs([
			{ result: scripts.map((script) => cloneScriptCov(script)) },
		]).result;
	}

	/** @param {string} file */
	function isIncluded(file) {
		return provider.testExclude.shouldInstrument(file);
	}
}

// No `transformCoverage`, no source maps: child files are raw, read from disk.
// `transformRequest` resolves to nothing: `convertCoverage`'s `onTransform` is
// async, so any result lands in `getSources`' `.catch`. The Map's entries
// cannot be frozen; the Map itself is empty and only read.
const RAW_PROJECT = Object.freeze({
	vitenode: Object.freeze({
		fetchCache: new Map(),
		transformRequest() {
			return Promise.resolve(undefined);
		},
	}),
});

/**
 * @param {import('istanbul-lib-coverage').CoverageMap} map
 * @param {string} file
 */
function isChildOnly(map, file) {
	return (
		!map.files().includes(file) ||
		Object.values(map.fileCoverageFor(file).s).every((count) => count === 0)
	);
}
