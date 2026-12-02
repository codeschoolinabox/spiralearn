#!/usr/bin/env node
/**
 * The prose lint's thin entry (scripts/DOCS.md § Prose lint): Read → Admit →
 * Read the base → Existing → Read the files → Added → Judge → Report. Every
 * process and file-system touch lives here; the pure functions live in
 * lib/lint-prose/. It catches every error it did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `lint-prose: `; its text passes whole through
 *   the escape step (lib/shared/escape-text.mjs), then a line feed is added.
 *   Findings, the total and a refusal go to stdout; the cause of exit 2 to
 *   stderr. Exit status is set (`process.exitCode`), never forced.
 * - **Read** — `parseLintArguments(process.argv.slice(2))`; a refusal prints
 *   `refused: <its text>`, exit 3, before git is asked anything.
 * - **Admit** — first `git rev-parse --local-env-vars`, run bare with the
 *   inherited environment, its output split on whitespace the names for
 *   `isolateGitEnvironment(process.env, names)`
 *   (lib/ci-act/isolate-git-environment.mjs); every later git call runs as
 *   `git --no-replace-objects -c core.fsmonitor=false <args…>` by argument
 *   list in that environment, at `git rev-parse
 *   --show-toplevel`'s first line. Each path, joined to the top level, must be
 *   a regular file (`lstat`), else `refused: not a regular file: <path>`,
 *   exit 3. The base is `git rev-parse --verify --quiet --end-of-options
 *   <base>^{commit}`: exit 1 → `refused: not a commit: <base>`, exit 3; its
 *   output's first line is the base's full object name, which every later
 *   call names.
 * - **Read the base** — `git ls-tree -r -z --full-tree <object>`; of its
 *   entries, each blob of mode 100644 or 100755 whose path ends in `.md`; their
 *   texts from one `git cat-file --batch`, as UTF-8.
 * - **Existing** — the texts of every blob's `extractSentences` sentences, in
 *   one set.
 * - **Read the files** — each path's working-tree file, joined to the top
 *   level, as UTF-8.
 * - **Added and Judge** — per path, in the order given:
 *   `judgeSentences(path, findAddedSentences(text, existing))`, concatenated.
 * - **Report** — `renderReport(findings, paths.length)`, each line printed;
 *   exit 1 where a finding's level is `block`, else 0.
 * - **A failed git call** — any status but the base check's 1, or a signal —
 *   and every other error it did not expect print `could not run: <cause>` on
 *   stderr, exit 2: for a git call, `git <its arguments after the two
 *   options, joined by spaces> failed: <the first line of its stderr>`, or
 *   where that line is empty `signal <its name>`, the spawn error's message or
 *   `exit status <n>`; for any other error, the first line of its message.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import process from 'node:process';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import extractSentences from './lib/lint-prose/extract-sentences.mjs';
import findAddedSentences from './lib/lint-prose/find-added-sentences.mjs';
import judgeSentences from './lib/lint-prose/judge-sentences.mjs';
import parseLintArguments from './lib/lint-prose/parse-lint-arguments.mjs';
import renderReport from './lib/lint-prose/render-report.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/**
 * @typedef {object} GitContext
 * @property {string | undefined} cwd
 * @property {Record<string, string | undefined>} environment
 */

// WHY above the call: an entry runs at load, and a const read by a function
// it calls must already be initialised.
const GIT_PREFIX = Object.freeze([
	'--no-replace-objects',
	'-c',
	'core.fsmonitor=false',
]);

// WHY large: a git call's output is captured whole, and spawnSync's default
// buffer would end a big listing as a failed call.
const MAX_BUFFER = 256 * 1024 * 1024;

main();

function main() {
	try {
		process.exitCode = runLint(process.argv.slice(2));
	} catch (error) {
		printCouldNotRun(error);
		process.exitCode = 2;
	}
}

/**
 * @param {readonly string[]} args
 * @returns {0 | 1 | 3}
 */
function runLint(args) {
	const invocation = parseLintArguments(args);
	if ('refusal' in invocation) {
		return refuse(invocation.refusal);
	}
	const environment = isolateGitEnvironment(
		process.env,
		readLocalVariableNames(),
	);
	const topLevel = firstLine(
		runGit(['rev-parse', '--show-toplevel'], { cwd: undefined, environment }),
	);
	const context = { cwd: topLevel, environment };

	const { paths, base } = invocation;
	const notRegular = paths.find(
		(file) => !isRegularFile(`${topLevel}/${file}`),
	);
	if (notRegular !== undefined) {
		return refuse(`not a regular file: ${notRegular}`);
	}
	const object = resolveCommit(base, context);
	if (object === undefined) {
		return refuse(`not a commit: ${base}`);
	}

	const existing = new Set(
		readBaseMarkdown(object, context).flatMap((text) =>
			extractSentences(text).map((sentence) => sentence.text),
		),
	);
	const findings = paths.flatMap((file) =>
		judgeSentences(
			file,
			findAddedSentences(readFileSync(`${topLevel}/${file}`, 'utf8'), existing),
		),
	);
	renderReport(findings, paths.length).forEach(printLine);
	return findings.some((finding) => finding.level === 'block') ? 1 : 0;
}

/**
 * @param {string} refusal
 * @returns {3}
 */
function refuse(refusal) {
	printLine(`refused: ${refusal}`);
	return 3;
}

/**
 * The names git treats as repository-local, read bare: no option before
 * `rev-parse`, and the environment as inherited, since this is what builds the
 * isolated one.
 *
 * @returns {string[]}
 */
function readLocalVariableNames() {
	const args = ['rev-parse', '--local-env-vars'];
	const result = spawnSync('git', args, {
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
	assertGitStatus(result, args);
	return result.stdout.split(/\s+/).filter((name) => name !== '');
}

/**
 * @param {string} fullPath
 * @returns {boolean} Whether a regular file is there; any lstat failure is no.
 */
function isRegularFile(fullPath) {
	try {
		return lstatSync(fullPath).isFile();
	} catch {
		return false;
	}
}

/**
 * @param {string} base
 * @param {GitContext} context
 * @returns {string | undefined} The base's full object name; undefined where
 *   git says (exit 1) it is no commit.
 */
function resolveCommit(base, context) {
	const args = [
		'rev-parse',
		'--verify',
		'--quiet',
		'--end-of-options',
		`${base}^{commit}`,
	];
	const result = spawnGit(args, context);
	if (
		result.error === undefined &&
		result.signal === null &&
		result.status === 1
	) {
		return undefined;
	}
	assertGitStatus(result, args);
	return firstLine(result.stdout);
}

/**
 * @param {string} object
 * @param {GitContext} context
 * @returns {string[]} The text of every `.md` blob of the commit's tree.
 */
function readBaseMarkdown(object, context) {
	const listing = runGit(
		['ls-tree', '-r', '-z', '--full-tree', object],
		context,
	);
	const names = listing
		.split('\0')
		.map(parseTreeEntry)
		.filter((entry) => entry !== undefined)
		.map((entry) => entry.object);
	const args = ['cat-file', '--batch'];
	// WHY no encoding: the batch is split by byte counts, so it stays a Buffer.
	const result = spawnSync('git', [...GIT_PREFIX, ...args], {
		cwd: context.cwd,
		env: context.environment,
		input: `${names.join('\n')}\n`,
		maxBuffer: MAX_BUFFER,
	});
	assertGitStatus(result, args);
	return splitBatch(result.stdout, names.length);
}

/**
 * @param {string} field One `ls-tree -z` entry: `<mode> <type> <object>\t<path>`.
 * @returns {{ object: string } | undefined} The entry where it is a regular
 *   blob ending in `.md`.
 */
function parseTreeEntry(field) {
	const match = /^(100644|100755) blob ([0-9a-f]+)\t(.*)$/s.exec(field);
	return match !== null && match[3].endsWith('.md')
		? { object: match[2] }
		: undefined;
}

/**
 * `cat-file --batch` prints `<object> blob <size>\n`, the blob's bytes, `\n`.
 *
 * @param {Buffer} output
 * @param {number} count
 * @returns {string[]}
 */
function splitBatch(output, count) {
	/** @type {string[]} */
	const texts = [];
	let offset = 0;
	for (let n = 0; n < count; n += 1) {
		const end = output.indexOf(0x0a, offset);
		const header = output.toString('utf8', offset, end).split(' ');
		if (end === -1 || header[1] !== 'blob') {
			throw new Error(`git cat-file --batch gave no blob: ${header.join(' ')}`);
		}
		const start = end + 1;
		const size = Number(header[2]);
		texts.push(output.toString('utf8', start, start + size));
		offset = start + size + 1;
	}
	return texts;
}

/**
 * @param {readonly string[]} args The arguments after git's own fixed options.
 * @param {GitContext} context
 * @returns {string} Git's standard output.
 */
function runGit(args, context) {
	const result = spawnGit(args, context);
	assertGitStatus(result, args);
	return result.stdout;
}

/**
 * @param {readonly string[]} args
 * @param {GitContext} context
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function spawnGit(args, context) {
	return spawnSync('git', [...GIT_PREFIX, ...args], {
		cwd: context.cwd,
		env: context.environment,
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
}

/**
 * A git call that fails — a status other than 0, or a signal — fails closed.
 *
 * @param {import('node:child_process').SpawnSyncReturns<string | Buffer>} result
 * @param {readonly string[]} args
 */
function assertGitStatus(result, args) {
	const isAnswer =
		result.error === undefined && result.signal === null && result.status === 0;
	if (!isAnswer) {
		throw new Error(`git ${args.join(' ')} failed: ${describeFailure(result)}`);
	}
}

/**
 * @param {import('node:child_process').SpawnSyncReturns<string | Buffer>} result
 * @returns {string} The first line of git's stderr; where it wrote none, what
 *   spawnSync knows.
 */
function describeFailure(result) {
	const stderrLine = firstLine(String(result.stderr ?? ''));
	if (stderrLine !== '') {
		return stderrLine;
	}
	// WHY the signal first: a call that overflows `maxBuffer` is killed and
	// returns both its signal and an `ENOBUFS` error; the signal is the cause.
	if (result.signal !== null) {
		return `signal ${result.signal}`;
	}
	return result.error?.message ?? `exit status ${result.status}`;
}

/** @param {string} text */
function printLine(text) {
	process.stdout.write(`${escapeText(`lint-prose: ${text}`)}\n`);
}

/** @param {unknown} error */
function printCouldNotRun(error) {
	const message = String(
		/** @type {{ message?: unknown }} */ (Object(error)).message,
	);
	process.stderr.write(
		`${escapeText(`lint-prose: could not run: ${firstLine(message)}`)}\n`,
	);
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	return text.split('\n')[0];
}
