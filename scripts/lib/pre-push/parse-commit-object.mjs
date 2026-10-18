/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a commit object's text, as `git cat-file commit` prints it,
 * into its parents and its raw message.
 *
 * @typedef {import('./types.mjs').ParsedCommit} ParsedCommit
 */

/**
 * @param {string} _raw
 * @returns {ParsedCommit}
 */
export default function parseCommitObject(_raw) {
	throw new Error('parseCommitObject: not implemented');
}
