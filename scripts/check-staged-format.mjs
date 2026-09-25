#!/usr/bin/env node
/**
 * The staged-format checker's thin entry (scripts/DOCS.md § Staged-format
 * checker): Gate → List → Select → Screen → Read → Judge → Report. Run by the
 * pre-commit and pre-merge-commit git hooks, or standalone against the
 * repository's own index. Every process, git and prettier touch lives here or
 * in the hook-index reading; the pure functions live in
 * lib/check-staged-format/. Fails closed: anything that stops it from
 * finishing exits 1 with the cause.
 */

import path from 'node:path';
import process from 'node:process';
import assembleReport from './lib/check-staged-format/assemble-report.mjs';
import listChangedPaths from './lib/check-staged-format/list-changed-paths.mjs';
import readBlob from './lib/check-staged-format/read-blob.mjs';
import selectRegularFiles from './lib/check-staged-format/select-regular-files.mjs';

/** @typedef {import('./lib/check-staged-format/types.mjs').ChangedPath} ChangedPath */
/** @typedef {import('./lib/check-staged-format/types.mjs').PathOutcome} PathOutcome */
/** @typedef {import('./lib/check-staged-format/types.mjs').Report} Report */
/** @typedef {typeof import('prettier')} Prettier */
/** @typedef {{ path: string, source: string }} CommitBlob */

await runChecker();

async function runChecker() {
	// 1. Gate: the bypass passes before anything is read.
	if (process.env.SKIP_GOVERNANCE_HOOKS === '1') {
		process.stderr.write(
			'check-staged-format: bypassed by SKIP_GOVERNANCE_HOOKS=1, nothing judged\n',
		);
		return;
	}

	// From here on the checker fails closed: whatever stops it blocks the commit.
	try {
		const report = await checkCommitBlobs();
		if (report.text !== '') process.stderr.write(`${report.text}\n`);
		process.exitCode = report.exitCode;
	} catch (error) {
		const cause = error instanceof Error ? error.message : String(error);
		process.stderr.write(
			`check-staged-format: could not finish, so the commit is blocked: ${cause}\n`,
		);
		process.exitCode = 1;
	}
}

/**
 * @returns {Promise<Report>}
 */
async function checkCommitBlobs() {
	// WHY a dynamic import: inside the fail-closed boundary, a missing install
	// reads as this checker's message rather than a module-loader trace.
	const prettier = await import('prettier');
	const root = process.cwd();

	// 2. List: the hook index's changed paths against the base tree.
	const changedPaths = listChangedPaths();

	// 3. Select: commit paths whose hook-index side is a regular file.
	const selectedPaths = selectRegularFiles(changedPaths);

	// 4. Screen: by path alone, drop prettier-ignored and parserless paths.
	const checkedPaths = await screenPaths(prettier, root, selectedPaths);

	// 5. Read: each checked path's commit blob, whole, from the object store.
	const commitBlobs = checkedPaths.map(readCommitBlob);

	// 6. Judge: every format outcome settled before any exit status is set.
	/** @type {PathOutcome[]} */
	const outcomes = [];
	for (const commitBlob of commitBlobs) {
		outcomes.push(await judgeCommitBlob(prettier, root, commitBlob));
	}

	// 7. Report: pure.
	return assembleReport(outcomes);
}

/**
 * @param {Prettier} prettier
 * @param {string} root
 * @param {ChangedPath[]} selectedPaths
 * @returns {Promise<ChangedPath[]>} The checked paths, in listing order.
 */
async function screenPaths(prettier, root, selectedPaths) {
	const ignorePath = [
		path.join(root, '.gitignore'),
		path.join(root, '.prettierignore'),
	];
	/** @type {ChangedPath[]} */
	const checkedPaths = [];
	for (const selected of selectedPaths) {
		const fileInfo = await prettier.getFileInfo(
			path.join(root, selected.path),
			{
				ignorePath,
				resolveConfig: true,
			},
		);
		if (!fileInfo.ignored && fileInfo.inferredParser !== null) {
			checkedPaths.push(selected);
		}
	}
	return checkedPaths;
}

/**
 * @param {ChangedPath} checkedPath A commit path, so its index side is set.
 * @returns {CommitBlob}
 */
function readCommitBlob({ path: filePath, index }) {
	if (index === null) {
		throw new Error(`${filePath} has no hook-index side to read`);
	}
	return { path: filePath, source: readBlob(index.objectId) };
}

/**
 * Only prettier's parse errors — those carrying `loc` — are an `unparseable`
 * outcome; a configuration or plugin failure propagates, and the checker
 * cannot finish.
 *
 * @param {Prettier} prettier
 * @param {string} root
 * @param {CommitBlob} commitBlob
 * @returns {Promise<PathOutcome>}
 */
async function judgeCommitBlob(prettier, root, { path: filePath, source }) {
	const filepath = path.join(root, filePath);
	const config = await prettier.resolveConfig(filepath, { editorconfig: true });
	try {
		const isFormatted = await prettier.check(source, { ...config, filepath });
		return {
			path: filePath,
			outcome: isFormatted ? 'formatted' : 'unformatted',
			detail: null,
		};
	} catch (error) {
		if (!isParseError(error)) throw error;
		return {
			path: filePath,
			outcome: 'unparseable',
			detail: error.message.split('\n')[0],
		};
	}
}

/**
 * @param {unknown} error
 * @returns {error is Error & { loc: unknown }}
 */
function isParseError(error) {
	return error instanceof Error && 'loc' in error;
}
