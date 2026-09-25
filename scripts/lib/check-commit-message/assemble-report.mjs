/**
 * The Report phase (scripts/DOCS.md § Commit-message checker): findings
 * become text and an exit status. Any `error` sets exit 1; an `advisory` is
 * printed and never changes the exit.
 *
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Report} Report
 */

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
	return `${severity} [${check}] ${path}: ${message}`;
}
