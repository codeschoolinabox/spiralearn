/**
 * The Read phase's filter (scripts/DOCS.md § Child-process coverage): the child
 * scripts of the parsed child dumps.
 *
 * - **Kept** — a script entry whose `url` starts with `file:///` (a file on
 *   disk, no host — `file://localhost/…` included among the dropped), which
 *   `fileURLToPath` turns into a path, whose path holds no `node_modules`
 *   segment, and for which `isIncluded(path)` is true.
 * - **Dropped** — every other entry: node's own `node:` scripts, an empty or
 *   other-scheme `url`, a `file://` URL with a host, a `file:///` URL that
 *   `fileURLToPath` refuses (an encoded `/`, a malformed `%` escape), a
 *   dependency's file, and a path the run's include and exclude refuse.
 *   `isIncluded` is called only for a `file:///` URL `fileURLToPath` accepts,
 *   outside `node_modules`.
 * - **Order and repeats** — dumps in the order given, each dump's entries in
 *   its own order; the same file in many dumps is kept once per dump, since
 *   each child's counts add up.
 * - **Output** — a frozen array of frozen deep copies of the kept entries; the
 *   dumps given are never written or frozen, at any depth.
 * - **Never throws** on a dump of the `ProcessCoverage` shape.
 *
 * @param {readonly import('./types.mjs').ProcessCoverage[]} _dumps
 * @param {(path: string) => boolean} _isIncluded Whether the run's include and
 *   exclude admit a file path.
 * @returns {readonly import('./types.mjs').ScriptCoverage[]}
 */
export default function selectChildScripts(_dumps, _isIncluded) {
	throw new Error('selectChildScripts: not implemented');
}
