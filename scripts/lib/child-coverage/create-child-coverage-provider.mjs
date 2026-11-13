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
 *   the instance as before.
 * - **`initialize(ctx)`** — runs the stock `initialize` with `ctx`, then sets
 *   the carrier (`child-coverage-carrier.mjs`) in `process.env` to the
 *   child-dump folder: `child-v8` inside the instance's
 *   `coverageFilesDirectory` (`<reportsDirectory>/.tmp`, or
 *   `.tmp-<i>-<n>` under `--shard`), whatever the carrier held before.
 * - **`generateCoverage(options)`**, in this order:
 *   1. the child scripts — `read-child-scripts.mjs` over that same folder
 *      (the instance's own, never re-read from `process.env`), with
 *      `isIncluded` = the instance's `testExclude.shouldInstrument`;
 *   2. the child coverage map — the stock `convertCoverage` of
 *      `{ result: <the child scripts> }` with a project whose `vitenode` has
 *      an empty `fetchCache` and a `transformRequest` that resolves to
 *      `undefined`, and no transform mode (never `'browser'`, whose branch
 *      writes each entry's `url` and would throw on the frozen child
 *      scripts), so each file is read from disk: the raw conversion;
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
 *   whatever the stock methods throw, unchanged.
 *
 * @remarks No property tests: I/O glue.
 * @returns {import('@vitest/coverage-v8/dist/provider.js').V8CoverageProvider}
 */
export default function createChildCoverageProvider() {
	throw new Error('createChildCoverageProvider: not implemented');
}
