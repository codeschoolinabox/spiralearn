#!/usr/bin/env node
/**
 * The security trigger's thin entry (scripts/DOCS.md § Security trigger):
 * `node scripts/security-trigger.mjs [--sha <sha>] [-- <path>…]`, run by hand
 * or as `npm run check:security-trigger`. Every process and git touch lives
 * here and in lib/security-trigger/read-change.mjs; the judgement is pure.
 *
 * 1. Load — reads its arguments: none (the staged change), `--sha <sha>` once
 *    (one commit against its parent), and `--` followed by at least one
 *    repo-relative path (only those paths); any other argument, `--sha`
 *    without a value or given twice, or `--` with no path after it, is
 *    refused. Then `readChange` reads the change, from the process's working
 *    directory and in its environment — inside a git hook, the hook index;
 *    a given path that matches no listed record is refused there.
 * 2. Judge — `judgeTrigger` turns the change into the trigger result.
 * 3. Report — on stdout, one `fired: <kind> <path>[:<line>] — <detail>` line
 *    per reason (`:<line>` only for a reason with a line), one `governance
 *    document: <path> — checklist 6, fresh, with its security item` line per
 *    governance document, then `trigger: fired (<n>)`, `<n>` the number of
 *    reasons, or `trigger: not fired`. Exit status 3 when the trigger fired,
 *    0 when it did not — set from the trigger result, never read back from
 *    the printed text, so an added line holding `trigger: not fired` still
 *    exits 3.
 *
 * Every line it prints, on stdout or stderr, passes `escapeText`
 * (lib/shared/escape-text.mjs). It fails closed: anything that
 * stops it from finishing — a refused argument, a refused sha or path, a
 * merge commit, a failing git call, a patch that does not pair with its
 * listing or its numstat — prints `security-trigger: <cause>` on stderr and
 * sets exit status 1, never printing `trigger: not fired`. It catches every
 * error, and sets `process.exitCode` rather than calling `process.exit()`, so
 * nothing it has written is cut off.
 */

import process from 'node:process';
import judgeTrigger from './lib/security-trigger/judge-trigger.mjs';
import readChange from './lib/security-trigger/read-change.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/** @typedef {import('./lib/security-trigger/types.mjs').ChangeSource} ChangeSource */
/** @typedef {import('./lib/security-trigger/types.mjs').TriggerReason} TriggerReason */
/** @typedef {import('./lib/security-trigger/types.mjs').TriggerResult} TriggerResult */
/** @typedef {{ source: ChangeSource, paths: string[] }} TriggerArguments */

// WHY above the call: the entry runs as it loads, so a const declared below
// the call would not be initialized yet when the trigger reads it.
const NOT_FIRED = 0;
const COULD_NOT_FINISH = 1;
const FIRED = 3;
const GOVERNANCE_DOCUMENT_OWES = 'checklist 6, fresh, with its security item';

runTrigger();

function runTrigger() {
	// Fails closed from the first argument read: nothing is printed on stdout
	// until the whole change has been read and judged.
	try {
		// 1. Load: the arguments, then the change they name.
		const { source, paths } = parseArguments(process.argv.slice(2));
		const change = readChange(source, { paths });

		// 2. Judge: pure.
		const result = judgeTrigger(change);

		// 3. Report: every line escaped; the status from the result alone.
		process.stdout.write(formatReport(result));
		process.exitCode = result.reasons.length > 0 ? FIRED : NOT_FIRED;
	} catch (error) {
		const cause = error instanceof Error ? error.message : String(error);
		process.stderr.write(`${escapeText(`security-trigger: ${cause}`)}\n`);
		process.exitCode = COULD_NOT_FINISH;
	}
}

/**
 * Everything before a `--` is an option, everything after it a path. An
 * option after `--sha` is `--sha` without a value, never a sha.
 *
 * @param {string[]} args The arguments after the script's own path.
 * @returns {TriggerArguments}
 * @throws {Error} On an argument other than one `--sha <sha>`, or a `--`
 *   with no path after it.
 */
function parseArguments(args) {
	const separator = args.indexOf('--');
	const options = separator === -1 ? args : args.slice(0, separator);
	const paths = separator === -1 ? [] : args.slice(separator + 1);

	if (separator !== -1 && paths.length === 0) {
		throw new Error('-- must be followed by at least one path');
	}
	if (options.length === 0) return { source: { kind: 'staged' }, paths };
	if (
		options.length === 2 &&
		options[0] === '--sha' &&
		!options[1].startsWith('--')
	) {
		return { source: { kind: 'commit', sha: options[1] }, paths };
	}
	throw new Error(
		`refused the arguments ${options.join(' ')}: expected none, or --sha <sha> once`,
	);
}

/**
 * @param {TriggerResult} result
 * @returns {string} Every line escaped, each ending in a newline.
 */
function formatReport({ reasons, governanceDocuments }) {
	const verdict =
		reasons.length > 0
			? `trigger: fired (${reasons.length})`
			: 'trigger: not fired';
	const lines = [
		...reasons.map(formatReason),
		...governanceDocuments.map(
			(document) =>
				`governance document: ${document} — ${GOVERNANCE_DOCUMENT_OWES}`,
		),
		verdict,
	];
	return lines.map((line) => `${escapeText(line)}\n`).join('');
}

/**
 * @param {TriggerReason} reason
 * @returns {string}
 */
function formatReason({ kind, path, line, detail }) {
	const place = line === null ? path : `${path}:${line}`;
	return `fired: ${kind} ${place} — ${detail}`;
}
