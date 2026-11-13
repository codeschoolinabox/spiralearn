/**
 * The Read phase's I/O (scripts/DOCS.md § Child-process coverage): the child
 * scripts of every child dump in the child-dump folder, each dump parsed and
 * filtered in turn by `select-child-scripts.mjs`. A missing folder holds none;
 * a dump that is not JSON, or holds no `result` list, throws, naming the dump.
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
