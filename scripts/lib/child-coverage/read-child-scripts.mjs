/**
 * The Read phase's I/O (scripts/DOCS.md § Child-process coverage): the child
 * scripts of every child dump in the child-dump folder.
 *
 * - **Dumps** — the folder's entries whose name starts with `coverage-` and
 *   ends with `.json` (node names them `coverage-<pid>-<time>-<n>.json`;
 *   `coverage-.json` matches too), read in name order — JavaScript's default
 *   string order, code unit by code unit, so `coverage-10-…` comes before
 *   `coverage-2-…`; every other entry is left unread.
 * - **Each dump** — parsed as JSON, then filtered by `select-child-scripts.mjs`
 *   with `isIncluded`, one dump at a time, so only the kept child scripts are
 *   held, never every dump at once.
 * - **Output** — a frozen array: each dump's child scripts, in name order.
 * - **A missing folder** (`ENOENT`) holds no dump: a frozen empty array — a
 *   coverage run whose tests spawned no child.
 * - **Throws** — an `Error` whose message holds the dump's path, where a dump
 *   is not JSON (a dump cut short included) or is not an object holding a
 *   `result` array; and any other error reading the folder or a dump, as node
 *   raised it, its `code` kept (`ENOTDIR` for a path that is a file). The
 *   entries inside `result` are not checked: node writes them.
 *
 * @remarks No property tests: I/O glue.
 * @param {string} _directory The child-dump folder.
 * @param {(path: string) => boolean} _isIncluded Whether the run's include and
 *   exclude admit a file path.
 * @returns {readonly import('./types.mjs').ScriptCoverage[]}
 */
export default function readChildScripts(_directory, _isIncluded) {
	throw new Error('readChildScripts: not implemented');
}
