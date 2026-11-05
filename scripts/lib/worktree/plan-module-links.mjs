/**
 * The make command's Link plan (scripts/DOCS.md § Agent worktrees): the base's
 * `node_modules/` entry names into the folder of links to make.
 *
 * @typedef {import('./types.mjs').ModuleLinks} ModuleLinks
 */

/**
 * @param {readonly string[]} _entries The names directly under the base's
 *   `node_modules/`.
 * @returns {ModuleLinks}
 */
export default function planModuleLinks(_entries) {
	throw new Error('planModuleLinks: not implemented');
}
