/**
 * The Report phase (scripts/DOCS.md § Commit-message checker): findings
 * become text and an exit status. Each finding prints as one line,
 * `<severity> [<check>] <path>: <message>`, in the order given, its path and
 * its message each passed through the shared escape step
 * (`../shared/escape-text.mjs`), since a message can quote the
 * commit message's own text and a path is whatever git passed the hook;
 * every other character prints as it is. Any
 * `error` sets exit 1; an `advisory` is printed and never changes the exit.
 * The findings are handed back as given. So the text holds exactly one line
 * per finding, whatever a path or a message holds: a line break either
 * carries is escaped too.
 *
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Report} Report
 */

import escapeText from '../shared/escape-text.mjs';

/**
 * @param {Finding[]} findings
 * @returns {Report}
 */
export default function assembleReport(findings) {
	const isBlocked = findings.some((found) => found.severity === 'error');
	const text = findings.map(printFinding).join('\n');

	return { exitCode: isBlocked ? 1 : 0, findings, text };
}

/**
 * @param {Finding} found
 * @returns {string}
 */
function printFinding({ path, check, severity, message }) {
	return `${severity} [${check}] ${escapeText(path)}: ${escapeText(message)}`;
}
