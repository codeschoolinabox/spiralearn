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
 * @param {CommitMessage} message
 * @param {GitState} state
 * @returns {Exemption | null} `merge` wins when both states exist.
 */
export default function detectExemption(message, state) {
	if (state.isMerging) return 'merge';

	const target = state.revertTarget;
	if (target === null) return null;

	const isTargetNamed = message.body.some((line) =>
		isRevertLineFor(line, target),
	);
	return isTargetNamed ? 'revert' : null;
}

const REVERT_LINE = /^This reverts commit ([0-9a-f]+)/;

/**
 * Git writes the revert line at column 0; the whole hex run is captured, so
 * an abbreviated name and a longer one that merely begins with the target
 * both miss.
 *
 * @param {string} line
 * @param {string} target
 * @returns {boolean}
 */
function isRevertLineFor(line, target) {
	const match = REVERT_LINE.exec(line);
	return match !== null && match[1] === target;
}
