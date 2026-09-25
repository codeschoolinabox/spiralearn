/**
 * The Report phase (scripts/DOCS.md § Staged-format checker): format
 * outcomes become findings and an exit status. Every unformatted or
 * unparseable path is one `error` finding carrying its fix; a formatted path
 * reports nothing.
 *
 * @typedef {import('./types.mjs').PathOutcome} PathOutcome
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Report} Report
 */

/**
 * @param {PathOutcome[]} outcomes
 * @returns {Report}
 */
export default function assembleReport(outcomes) {
	// 1. Findings: one per path that is not formatted, in listing order.
	const findings = outcomes.filter(isNotFormatted).map(toFinding);

	// 2. Exit status: any error blocks the commit.
	const hasError = findings.some((found) => found.severity === 'error');

	// 3. Text: the findings as printed, one per line.
	const text = findings.map(printFinding).join('\n');

	return { exitCode: hasError ? 1 : 0, findings, text };
}

/**
 * @param {PathOutcome} checked
 * @returns {boolean}
 */
function isNotFormatted(checked) {
	return checked.outcome !== 'formatted';
}

/**
 * @param {PathOutcome} checked
 * @returns {Finding}
 */
function toFinding(checked) {
	return {
		path: checked.path,
		line: null,
		check: 'commit-blob',
		severity: 'error',
		message: describeFix(checked),
	};
}

/**
 * An unformatted blob's fix is prettier's own; an unparseable blob's is its
 * syntax, since prettier cannot format what it cannot parse.
 *
 * @param {PathOutcome} checked
 * @returns {string}
 */
function describeFix({ path, outcome, detail }) {
	if (outcome === 'unparseable') {
		return `prettier cannot parse it: ${detail} — fix its syntax, or add \`${path}\` to .prettierignore if the file is malformed on purpose`;
	}
	return `not formatted — run \`npx prettier --write ${path}\`, then stage it`;
}

/**
 * @param {Finding} found
 * @returns {string}
 */
function printFinding({ path, severity, check, message }) {
	return `${path}: ${severity} [${check}] ${message}`;
}
