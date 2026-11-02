#!/usr/bin/env node
/**
 * The commit-message checker's thin entry (scripts/DOCS.md § Commit-message
 * checker): Gate → Load → Clean → Exempt → Read the ruling table → List →
 * Select test files → Read both sides → Count → Trigger → Check → Report. Run
 * by the commit-msg git hook with the message file as its one argument. Every
 * process, git and filesystem touch lives here, in the staged-format checker's
 * hook-index reading or in the security trigger's staged reading; the pure
 * functions live in lib/check-commit-message/ and the security trigger's
 * judgement. Every line it prints passes the shared escape step. Never blocks
 * (S4b-R334): its findings, or the cause when it could not finish, are printed
 * and appended to the message file, and it exits 0.
 */

import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import {
	appendFileSync,
	closeSync,
	constants,
	fstatSync,
	openSync,
	readFileSync,
	readSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import assembleReport from './lib/check-commit-message/assemble-report.mjs';
import checkBodyLines from './lib/check-commit-message/check-body-lines.mjs';
import checkRulingLabels from './lib/check-commit-message/check-ruling-labels.mjs';
import cleanMessage from './lib/check-commit-message/clean-message.mjs';
import detectExemption from './lib/check-commit-message/detect-exemption.mjs';
import countPinMarkers from './lib/check-commit-message/count-pin-markers.mjs';
import findSettingsLine from './lib/check-commit-message/find-settings-line.mjs';
import runChecks from './lib/check-commit-message/run-checks.mjs';
import selectTestFiles from './lib/check-commit-message/select-test-files.mjs';
import listChangedPaths from './lib/check-staged-format/list-changed-paths.mjs';
import readBlob from './lib/check-staged-format/read-blob.mjs';
import judgeTrigger from './lib/security-trigger/judge-trigger.mjs';
import readChange from './lib/security-trigger/read-change.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/** @typedef {import('./lib/check-commit-message/types.mjs').ChangedPath} ChangedPath */
/** @typedef {import('./lib/check-commit-message/types.mjs').CommitMessage} CommitMessage */
/** @typedef {import('./lib/check-commit-message/types.mjs').Finding} Finding */
/** @typedef {import('./lib/check-commit-message/types.mjs').GitState} GitState */
/** @typedef {import('./lib/check-commit-message/types.mjs').Report} Report */
/** @typedef {import('./lib/check-commit-message/types.mjs').TestFileBlobs} TestFileBlobs */
/** @typedef {{ path: string, text: string }} RulingTable */

// WHY above the call: the entry runs as it loads, so a const declared below
// the call would not be initialized yet when the checker reads it.
const RULING_TABLE_VARIABLE = 'GOVERNANCE_RULINGS_TABLE';
const RULING_TABLE_MAX_BYTES = 1024 * 1024;

runChecker();

function runChecker() {
	// 1. Gate: the bypass passes before anything is read.
	if (process.env.SKIP_GOVERNANCE_HOOKS === '1') {
		printLine(
			'check-commit-message: bypassed by SKIP_GOVERNANCE_HOOKS=1, nothing judged',
		);
		return;
	}

	// S4b-R334: the commit always goes through; what the check found rides in
	// its message. The report's text is already escaped line by line, so it is
	// written as it is: escaping it whole would escape the line breaks.
	let text;
	try {
		text = checkMessage(process.argv[2]).text;
	} catch (error) {
		text = escapeText(
			`check-commit-message: could not finish: ${describe(error)}`,
		);
	}
	if (text === '') return;
	process.stderr.write(`${text}\n`);
	appendFindings(process.argv[2], text);
}

/**
 * Appends the findings to the message file once — a hand run before the hook
 * leaves them there, and the hook does not add them twice — and never throws.
 *
 * @param {string | undefined} messageFile
 * @param {string} text
 */
function appendFindings(messageFile, text) {
	if (messageFile === undefined) return;
	try {
		if (readFileSync(messageFile, 'utf8').includes(text)) return;
		appendFileSync(messageFile, `\n${text}\n`);
	} catch (error) {
		printLine(`check-commit-message: could not append: ${describe(error)}`);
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

	// 4. Exempt: decided before any index, the ruling table or the staged
	// change is read.
	if (detectExemption(message, state) !== null) return assembleReport([]);

	// 5. Read the ruling table: a regular file of at most 1 MiB, or none.
	const rulingTable = readRulingTable(process.env[RULING_TABLE_VARIABLE]);

	// 6. List: the hook index's changed paths against the base tree.
	const changedPaths = listChangedPaths();

	// 7. Select test files: pure, deleted ones included.
	const testFiles = selectTestFiles(changedPaths);

	// 8. Read both sides: whole blobs from the object store.
	const testFileBlobs = testFiles.map(readBothSides);

	// 9. Count: pure.
	const pinCount = countPinMarkers(testFileBlobs);

	// 10. Trigger: the staged change, read in the process's own environment
	// as List reads it, so the hook index is the one judged.
	const triggerResult = judgeTrigger(readChange({ kind: 'staged' }));

	// 11. Check and 12. Report: pure.
	const findings = [
		...runChecks({ message, pinCount, messageFile }),
		...judgeRulingLabels(message, rulingTable, messageFile),
		...checkBodyLines({
			body: message.body,
			settingsLine: findSettingsLine(message.body),
			triggerResult,
			messageFile,
		}),
	];
	return assembleReport(findings);
}

/**
 * Writes one line on stderr through the shared escape step.
 *
 * @param {string} line
 */
function printLine(line) {
	process.stderr.write(`${escapeText(line)}\n`);
}

/**
 * The read takes one byte past the size the opened file reported, so a file
 * grown after `fstat` is caught rather than read short. Opened non-blocking,
 * so a FIFO cannot hang the open; its kind and size come from the opened file
 * itself, so the path cannot change between the check and the read.
 *
 * @param {string | undefined} variable The ruling-table variable's value.
 * @returns {RulingTable | null} `null` when the variable is unset or empty.
 * @throws {Error} Naming the path, when it is no regular file of at most
 *   1 MiB or cannot be read.
 */
function readRulingTable(variable) {
	if (variable === undefined || variable === '') return null;

	const tablePath = path.resolve(resolveWorktreeRoot(), variable);
	const descriptor = openRulingTable(tablePath);
	try {
		const { size, isRegularFile } = readKindAndSize(descriptor);
		if (!isRegularFile) {
			throw new Error(`the ruling table ${tablePath} is not a regular file`);
		}
		if (size > RULING_TABLE_MAX_BYTES) {
			throw new Error(
				`the ruling table ${tablePath} is ${size} bytes, above the ${RULING_TABLE_MAX_BYTES}-byte cap`,
			);
		}

		const buffer = Buffer.alloc(size + 1);
		const bytesRead = readUntilFullOrEnd(descriptor, buffer);
		if (bytesRead > size) {
			throw new Error(
				`the ruling table ${tablePath} grew past the ${size} bytes it reported while it was read`,
			);
		}
		return { path: tablePath, text: buffer.toString('utf8', 0, bytesRead) };
	} finally {
		closeSync(descriptor);
	}
}

/**
 * @param {string} tablePath
 * @returns {number} The open file descriptor.
 */
function openRulingTable(tablePath) {
	try {
		return openSync(tablePath, constants.O_RDONLY | constants.O_NONBLOCK);
	} catch (error) {
		throw new Error(
			`the ruling table ${tablePath} could not be read: ${describe(error)}`,
		);
	}
}

/**
 * @param {number} descriptor
 * @returns {{ size: number, isRegularFile: boolean }}
 */
function readKindAndSize(descriptor) {
	const stats = fstatSync(descriptor);
	return { size: stats.size, isRegularFile: stats.isFile() };
}

/**
 * A single `readSync` may return fewer bytes than asked, so it reads until
 * the buffer is full or the file ends.
 *
 * @param {number} descriptor
 * @param {Buffer} buffer
 * @returns {number} The bytes read.
 */
function readUntilFullOrEnd(descriptor, buffer) {
	let bytesRead = 0;
	while (bytesRead < buffer.length) {
		const chunk = readSync(
			descriptor,
			buffer,
			bytesRead,
			buffer.length - bytesRead,
			null,
		);
		if (chunk === 0) break;
		bytesRead += chunk;
	}
	return bytesRead;
}

/**
 * The ruling-label check throws when the table holds no ruling row; the
 * entry adds the table's path to that cause. With no table it throws
 * nothing: it reports its one advisory.
 *
 * @param {CommitMessage} message
 * @param {RulingTable | null} rulingTable
 * @param {string} messageFile
 * @returns {Finding[]}
 */
function judgeRulingLabels(message, rulingTable, messageFile) {
	const { body } = message;
	if (rulingTable === null) {
		return checkRulingLabels({ body, rulingTableText: null, messageFile });
	}

	try {
		return checkRulingLabels({
			body,
			rulingTableText: rulingTable.text,
			messageFile,
		});
	} catch (error) {
		throw new Error(
			`could not judge the ruling labels against ${rulingTable.path}: ${describe(error)}`,
		);
	}
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function describe(error) {
	return error instanceof Error ? error.message : String(error);
}

/**
 * @param {ChangedPath} testFile
 * @returns {TestFileBlobs} A side the path does not have reads as `null`.
 */
function readBothSides({ path: testPath, base, index }) {
	return {
		path: testPath,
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

/**
 * A relative ruling-table path resolves here, wherever the checker was
 * started inside the worktree.
 *
 * @returns {string}
 */
function resolveWorktreeRoot() {
	const result = spawnSync('git', ['rev-parse', '--show-toplevel'], {
		encoding: 'utf8',
	});
	if (result.error) {
		throw new Error(`git rev-parse could not run: ${result.error.message}`);
	}
	if (result.status !== 0) {
		throw new Error(
			`git rev-parse --show-toplevel failed: ${result.stderr.trim()}`,
		);
	}
	// Only the one line break git ends its output with goes: a worktree path
	// may itself end in whitespace.
	return result.stdout.slice(0, -1);
}
