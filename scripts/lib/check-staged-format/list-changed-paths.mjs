/**
 * The List phase's git half — one half of the hook-index reading both
 * git-hook checkers share (scripts/DOCS.md § Staged-format checker). It asks
 * git, read-only, for the hook index's changed paths against the base tree:
 * HEAD's tree, or the empty tree on a branch with no commit yet. It reads the
 * index git named in `GIT_INDEX_FILE`, or the repository's own outside a
 * hook, and never refreshes it. Covered by the integration tests in
 * `scripts/tests/`, not by the pure-layer tests.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

import { spawnSync } from 'node:child_process';
import parseChangedPaths from './parse-changed-paths.mjs';

/**
 * @returns {ChangedPath[]} In listing order.
 * @throws {Error} When git cannot list — the caller fails closed.
 */
export default function listChangedPaths() {
	const baseTree = resolveBaseTree();
	const listing = runGit(
		['diff-index', '--cached', '--raw', '-z', '--no-renames', baseTree],
		[0],
	);
	return parseChangedPaths(listing.stdout);
}

/**
 * HEAD, or the empty tree when HEAD does not resolve. `rev-parse -q --verify`
 * exits 1 for an unborn branch and 128 outside a repository, so only exit 1
 * reads as "no commit yet"; anything else fails closed. The empty tree is
 * asked of git rather than hardcoded, since a SHA-256 repository names it
 * differently; `hash-object` without `-w` writes nothing.
 *
 * @returns {string}
 */
function resolveBaseTree() {
	const head = runGit(['rev-parse', '-q', '--verify', 'HEAD'], [0, 1]);
	if (head.status === 0) return 'HEAD';
	return runGit(['hash-object', '-t', 'tree', '--stdin'], [0]).stdout.trim();
}

/**
 * @param {string[]} args
 * @param {number[]} acceptedStatuses
 * @returns {{ status: number, stdout: string }}
 */
function runGit(args, acceptedStatuses) {
	// WHY maxBuffer Infinity: spawnSync caps output at 1 MiB by default, and a
	// capped listing would read as a shorter one.
	const result = spawnSync('git', args, {
		input: '',
		encoding: 'utf8',
		maxBuffer: Infinity,
	});
	if (result.error) {
		throw new Error(
			`listChangedPaths: git ${args[0]} could not run: ${result.error.message}`,
		);
	}
	if (result.status === null || !acceptedStatuses.includes(result.status)) {
		throw new Error(
			`listChangedPaths: git ${args[0]} failed: ${result.stderr.trim()}`,
		);
	}
	return { status: result.status, stdout: result.stdout };
}
