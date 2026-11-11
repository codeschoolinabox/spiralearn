/**
 * A link target to a repo-relative path and fragment, written from the
 * folder of the document the link will sit in — the form a finding's fix
 * suggests. Pure.
 *
 * - **The same document** (`toPath` equals `fromPath`) — `#<fragment>`, or,
 *   with no fragment, `./<its file name>`.
 * - **Another document** — the POSIX relative path from `fromPath`'s folder
 *   to `toPath`, opening with `./` unless it opens with `../`, then
 *   `#<fragment>` when there is one.
 * - A fragment that is null or empty adds nothing. Paths are repo-relative,
 *   with no `.` or `..` segment and no leading or trailing `/`.
 *
 * @param {string} fromPath The document the link will sit in.
 * @param {string} toPath The repo-relative path it points at.
 * @param {string | null} fragment Without its `#`.
 * @returns {string}
 */
export default function relativeLink(fromPath, toPath, fragment) {
	const hasFragment = fragment !== null && fragment !== '';
	if (toPath === fromPath && hasFragment) return `#${fragment}`;

	// A document's own path, written from its own folder, is `./<its file
	// name>`, so the same document with no fragment needs no case of its own.
	const path = writeRelativePath(fromPath, toPath);
	return hasFragment ? `${path}#${fragment}` : path;
}

/**
 * @param {string} fromPath
 * @param {string} toPath
 * @returns {string}
 */
function writeRelativePath(fromPath, toPath) {
	const fromFolders = fromPath.split('/').slice(0, -1);
	const toSegments = toPath.split('/');
	const shared = countSharedFolders(fromFolders, toSegments);

	const climbs = fromFolders.slice(shared).map(() => '..');
	const path = [...climbs, ...toSegments.slice(shared)].join('/');
	return path.startsWith('../') ? path : `./${path}`;
}

/**
 * @param {string[]} fromFolders
 * @param {string[]} toSegments
 * @returns {number}
 */
function countSharedFolders(fromFolders, toSegments) {
	// Past the end of toSegments, toSegments[index] is undefined, which no
	// folder name equals, so the count stops there.
	const firstDifferent = fromFolders.findIndex(
		(folder, index) => folder !== toSegments[index],
	);
	return firstDifferent === -1 ? fromFolders.length : firstDifferent;
}
