/**
 * The worktree registered at `.worktrees/<branch>`, read from git's `-z`
 * listing for the remove command's Inspect (scripts/DOCS.md § Agent
 * worktrees). Pure: it reads its arguments and changes nothing.
 *
 * **The listing**, read as the oracle's condenser reads it
 * (lib/repo-facts/condense-worktrees.mjs): git's `-z` form, split at NUL only,
 * and no attribute is trimmed, so a `\n` or `\r` stays part of its attribute —
 * a path holding a line break, or a `locked` reason, which `-z` leaves
 * unquoted. An attribute starting `worktree ` opens a record, its path the rest
 * of that attribute; each later attribute up to the next such one belongs to
 * that record; attributes before the first are ignored.
 *
 * **The record** is the first whose path is exactly `<topLevel>/.worktrees/<branch>`,
 * compared as strings, case for case — never a prefix, another top level's
 * `.worktrees/` or a path below it. Where none is, the result is
 * `{ isRegistered: false, worktreeBranchRef: null, lockReason: null }`.
 * Otherwise:
 *
 * - `isRegistered` — `true`;
 * - `worktreeBranchRef` — the rest of the record's first attribute starting
 *   `branch `, a full ref as git writes it; `null` where it has none (the
 *   worktree is detached);
 * - `lockReason` — from the record's first attribute that is exactly
 *   `locked` or starts `locked `: the rest after `locked ` (a reason, whatever
 *   it holds, a line break included), `''` for a bare `locked` or `locked `;
 *   `null` where it has none.
 *
 * Every other attribute — `HEAD <sha>`, `bare`, `detached`, `prunable` with or
 * without its reason, the empty one git writes after each record — is ignored:
 * a prunable worktree is registered.
 *
 * @typedef {import('./types.mjs').RegisteredWorktree} RegisteredWorktree
 */

/**
 * @param {string} listing The stdout of `git worktree list --porcelain -z`.
 * @param {string} topLevel The shared tree's top level, absolute.
 * @param {string} branch The branch name, as given.
 * @returns {RegisteredWorktree}
 */
export default function readRegisteredWorktree(listing, topLevel, branch) {
	const attributes = listing.split('\u0000');
	const start = attributes.indexOf(`worktree ${topLevel}/.worktrees/${branch}`);

	if (start === -1) {
		return { isRegistered: false, worktreeBranchRef: null, lockReason: null };
	}

	const afterOpener = attributes.slice(start + 1);
	const next = afterOpener.findIndex(isRecordOpener);
	const record = next === -1 ? afterOpener : afterOpener.slice(0, next);
	const branchAttribute = record.find(isBranchAttribute);
	const lockedAttribute = record.find(isLockedAttribute);

	return {
		isRegistered: true,
		worktreeBranchRef:
			branchAttribute === undefined
				? null
				: branchAttribute.slice('branch '.length),
		lockReason:
			lockedAttribute === undefined
				? null
				: lockedAttribute.slice('locked '.length),
	};
}

/**
 * @param {string} attribute
 * @returns {boolean}
 */
function isRecordOpener(attribute) {
	return attribute.startsWith('worktree ');
}

/**
 * @param {string} attribute
 * @returns {boolean}
 */
function isBranchAttribute(attribute) {
	return attribute.startsWith('branch ');
}

/**
 * @param {string} attribute
 * @returns {boolean}
 */
function isLockedAttribute(attribute) {
	return attribute === 'locked' || attribute.startsWith('locked ');
}
