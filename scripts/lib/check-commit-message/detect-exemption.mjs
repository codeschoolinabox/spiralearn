/**
 * The Exempt phase (scripts/DOCS.md § Commit-message checker), decided before
 * any index is read. A merge is exempt whenever git's merge state exists. A
 * revert is exempt only when git's revert state exists AND the body carries a
 * line starting `This reverts commit` followed by the full name of the commit
 * that state points to — the state alone is not enough, since git lets
 * another session's pathspec commit through while a revert is pending.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 * @typedef {import('./types.mjs').GitState} GitState
 * @typedef {import('./types.mjs').Exemption} Exemption
 */

/**
 * @param {CommitMessage} _message
 * @param {GitState} _state
 * @returns {Exemption | null} `merge` wins when both states exist.
 */
export default function detectExemption(_message, _state) {
	throw new Error('detectExemption: not implemented');
}
