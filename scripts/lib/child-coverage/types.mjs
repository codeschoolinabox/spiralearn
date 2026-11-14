/**
 * Single typedef home for child-process coverage (see scripts/DOCS.md §
 * Child-process coverage and scripts/README.md § Child-process coverage): the
 * part of v8's precise-coverage shape this context reads.
 *
 * @typedef {object} CoverageRange One counted range of a function.
 * @property {number} startOffset
 * @property {number} endOffset
 * @property {number} count
 *
 * @typedef {object} FunctionCoverage One function's ranges.
 * @property {string} functionName
 * @property {CoverageRange[]} ranges
 * @property {boolean} isBlockCoverage
 *
 * @typedef {object} ScriptCoverage One script a process ran.
 * @property {string} scriptId
 * @property {string} url A `file://` URL for a file on disk; `node:` and other
 *   schemes for node's own scripts.
 * @property {FunctionCoverage[]} functions
 *
 * @typedef {object} ProcessCoverage One child dump, parsed.
 * @property {ScriptCoverage[]} result
 */

export {};
