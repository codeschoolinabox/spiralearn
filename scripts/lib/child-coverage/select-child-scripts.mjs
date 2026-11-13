/**
 * The Read phase's filter (scripts/DOCS.md § Child-process coverage): the child
 * scripts of the parsed child dumps.
 *
 * @param {readonly import('./types.mjs').ProcessCoverage[]} _dumps
 * @param {(path: string) => boolean} _isIncluded Whether the run's include and
 *   exclude admit a file path.
 * @returns {readonly import('./types.mjs').ScriptCoverage[]}
 */
export default function selectChildScripts(_dumps, _isIncluded) {
	throw new Error('selectChildScripts: not implemented');
}
