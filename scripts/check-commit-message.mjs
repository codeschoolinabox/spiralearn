#!/usr/bin/env node
/**
 * The commit-message checker's thin entry (scripts/DOCS.md § Commit-message
 * checker): Gate → Load → Clean → Exempt → List → Select test files → Read
 * both sides → Count → Check → Report. Run by the commit-msg git hook with the
 * message file as its one argument. Every process, git and filesystem touch
 * lives here or in the staged-format checker's hook-index reading; the pure functions live
 * in lib/check-commit-message/. Fails closed: anything that stops it from
 * finishing exits 1 with the cause.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import assembleReport from './lib/check-commit-message/assemble-report.mjs';
import cleanMessage from './lib/check-commit-message/clean-message.mjs';
import detectExemption from './lib/check-commit-message/detect-exemption.mjs';
import countPinMarkers from './lib/check-commit-message/count-pin-markers.mjs';
import runChecks from './lib/check-commit-message/run-checks.mjs';
import selectTestFiles from './lib/check-commit-message/select-test-files.mjs';
import listChangedPaths from './lib/check-staged-format/list-changed-paths.mjs';
import readBlob from './lib/check-staged-format/read-blob.mjs';

/** @typedef {import('./lib/check-commit-message/types.mjs').ChangedPath} ChangedPath */
/** @typedef {import('./lib/check-commit-message/types.mjs').GitState} GitState */
/** @typedef {import('./lib/check-commit-message/types.mjs').Report} Report */
/** @typedef {import('./lib/check-commit-message/types.mjs').TestFileBlobs} TestFileBlobs */

runChecker();

function runChecker() {
	// 1. Gate: the bypass passes before anything is read.
	if (process.env.SKIP_GOVERNANCE_HOOKS === '1') {
		process.stderr.write(
			'check-commit-message: bypassed by SKIP_GOVERNANCE_HOOKS=1, nothing judged\n',
		);
		return;
	}

	// From here on the checker fails closed: whatever stops it blocks the commit.
	try {
		const report = checkMessage(process.argv[2]);
		if (report.text !== '') process.stderr.write(`${report.text}\n`);
		process.exitCode = report.exitCode;
	} catch (error) {
		const cause = error instanceof Error ? error.message : String(error);
		process.stderr.write(
			`check-commit-message: could not finish, so the commit is blocked: ${cause}\n`,
		);
		process.exitCode = 1;
	}
}

/**
 * @param {string | undefined} messageFile Git passes it as the hook's first
 *   argument.
 * @returns {Report}
 */
function checkMessage(messageFile) {
	if (messageFile === undefined) {
		throw new Error('no message file was given as the first argument');
	}

	// 2. Load: the message file, then git's merge and revert state.
	const messageText = readFileSync(messageFile, 'utf8');
	const state = readGitState();

	// 3. Clean: pure.
	const message = cleanMessage(messageText);

	// 4. Exempt: decided before any index is read.
	if (detectExemption(message, state) !== null) return assembleReport([]);

	// 5. List: the hook index's changed paths against the base tree.
	const changedPaths = listChangedPaths();

	// 6. Select test files: pure, deleted ones included.
	const testFiles = selectTestFiles(changedPaths);

	// 7. Read both sides: whole blobs from the object store.
	const testFileBlobs = testFiles.map(readBothSides);

	// 8. Count: pure.
	const pinCount = countPinMarkers(testFileBlobs);

	// 9. Check and 10. Report: pure.
	const findings = runChecks({ message, pinCount, messageFile });
	return assembleReport(findings);
}

/**
 * @param {ChangedPath} testFile
 * @returns {TestFileBlobs} A side the path does not have reads as `null`.
 */
function readBothSides({ path, base, index }) {
	return {
		path,
		baseText: base === null ? null : readBlob(base.objectId),
		indexText: index === null ? null : readBlob(index.objectId),
	};
}

/**
 * Asked of git rather than read from `.git/`, which is a file in a linked
 * worktree.
 *
 * @returns {GitState}
 */
function readGitState() {
	return {
		isMerging: resolvePseudoref('MERGE_HEAD') !== null,
		revertTarget: resolvePseudoref('REVERT_HEAD'),
	};
}

/**
 * `rev-parse -q --verify` exits 1 when the ref does not exist and 128
 * outside a repository, so only exit 1 reads as "absent"; anything else
 * fails closed.
 *
 * @param {string} ref
 * @returns {string | null} The full object name the ref points to.
 */
function resolvePseudoref(ref) {
	const result = spawnSync('git', ['rev-parse', '-q', '--verify', ref], {
		encoding: 'utf8',
	});
	if (result.error) {
		throw new Error(`git rev-parse could not run: ${result.error.message}`);
	}
	if (result.status === 1) return null;
	if (result.status !== 0) {
		throw new Error(`git rev-parse ${ref} failed: ${result.stderr.trim()}`);
	}
	return result.stdout.trim();
}
