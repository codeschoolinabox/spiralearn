/**
 * The make command's Hook plan (scripts/DOCS.md § Agent worktrees): the shared
 * tree's `core.hooksPath` and the regular files in the folder it names into
 * whether the agent worktree gets a copy of that folder. Pure: it reads its
 * arguments and changes nothing.
 *
 * The README's rule (scripts/README.md § Agent worktrees, **hooks copy**): git
 * reads a relative `core.hooksPath` against the top level of the worktree a
 * command runs in, and the folder it names — husky's `.husky/_` — is generated
 * and ignored, so an agent worktree has none and no git hook runs there until
 * make copies it. Exactly:
 *
 * - `hooksPath` `null` (unset), or starting with `/` or `~` (git reads both
 *   against no worktree) → `{ kind: 'none' }`: the hooks already run.
 * - `hooksPath` relative but not a plain path inside the worktree — empty, or
 *   holding an empty, `.` or `..` segment once a trailing `/` is dropped →
 *   `{ kind: 'uncopied', notice }`, the `outside` notice below.
 * - `hooksPath` a plain relative path, `entries` `null` (no folder there in the
 *   shared tree) → `{ kind: 'uncopied', notice }`, the `missing` notice below.
 * - `hooksPath` a plain relative path, `entries` a list (empty included) →
 *   `{ kind: 'copy', folder, entries }`: `folder` the path with any trailing `/`
 *   dropped, `entries` as given, in order, none dropped, merged or sorted.
 *
 * An entry that is not one path segment — the empty string, `.`, `..`, or one
 * holding `/` or a NUL character — throws a `TypeError` whose message is
 * exactly `the entry <json> is not one path segment`, `<json>` the entry as
 * `JSON.stringify` writes it, before any plan is returned, as the link plan
 * does.
 *
 * The notices, exactly (`<hooksPath>` as given; the caller escapes every line
 * it prints):
 *
 * - `outside` — `notice: git hooks will not run in this worktree: core.hooksPath, <hooksPath>, is relative but holds an empty, "." or ".." segment, so make copies nothing (scripts/README.md § Agent worktrees, hooks copy)`
 * - `missing` — `notice: git hooks will not run in this worktree: core.hooksPath, <hooksPath>, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)`
 *
 * @typedef {import('./types.mjs').HookCopy} HookCopy
 */

/**
 * @param {string | null} hooksPath The shared tree's `core.hooksPath`, as git
 *   prints it; `null` when unset.
 * @param {readonly string[] | null} entries The names of the regular files
 *   directly in the folder it names, in the shared tree; `null` when there is
 *   no such folder or the path is not relative.
 * @returns {HookCopy}
 */
export default function planHookCopy(hooksPath, entries) {
	const bad = entries?.find((entry) => !isOnePathSegment(entry));
	if (bad !== undefined) {
		throw new TypeError(
			`the entry ${JSON.stringify(bad)} is not one path segment`,
		);
	}

	if (
		hooksPath === null ||
		hooksPath.startsWith('/') ||
		hooksPath.startsWith('~')
	) {
		return { kind: 'none' };
	}

	const folder = hooksPath.endsWith('/') ? hooksPath.slice(0, -1) : hooksPath;

	if (!folder.split('/').every(isNamedSegment)) {
		return {
			kind: 'uncopied',
			notice: `notice: git hooks will not run in this worktree: core.hooksPath, ${hooksPath}, is relative but holds an empty, "." or ".." segment, so make copies nothing (scripts/README.md § Agent worktrees, hooks copy)`,
		};
	}

	if (entries === null) {
		return {
			kind: 'uncopied',
			notice: `notice: git hooks will not run in this worktree: core.hooksPath, ${hooksPath}, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)`,
		};
	}

	return { kind: 'copy', folder, entries };
}

/**
 * @param {string} segment
 * @returns {boolean}
 */
function isNamedSegment(segment) {
	return segment !== '' && segment !== '.' && segment !== '..';
}

/**
 * @param {string} entry
 * @returns {boolean}
 */
function isOnePathSegment(entry) {
	return (
		entry !== '' &&
		entry !== '.' &&
		entry !== '..' &&
		!entry.includes('/') &&
		!entry.includes('\u0000')
	);
}
