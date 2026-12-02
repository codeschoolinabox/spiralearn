/**
 * The prose lint's Report phase (scripts/DOCS.md § Prose lint): the findings
 * into the lines the lint prints, with no prefix (the entry adds
 * `lint-prose: ` and escapes each). Pure: it reads its arguments and changes
 * nothing.
 *
 * Lines, exactly:
 *
 * - one per finding, in the order given:
 *   `<path>:<line>: <level>: <words> words: <opening>…`;
 * - then one total line:
 *   `<b> block, <w> warn in <f> files (warn above <warn> words, block above <block>)`,
 *   `<b>` and `<w>` the findings of each level, `<f>` the file count, and the
 *   thresholds from lint-settings.mjs.
 *
 * No findings → the total line alone.
 *
 * @typedef {import('./types.mjs').Finding} Finding
 */

import LINT_SETTINGS from './lint-settings.mjs';

/**
 * @param {readonly Finding[]} findings Every file's, in the order the files
 *   were given, then by line.
 * @param {number} fileCount How many files were given.
 * @returns {string[]}
 */
export default function renderReport(findings, fileCount) {
	const lines = findings.map(renderFinding);
	const blocks = findings.filter(isBlock).length;
	const warns = findings.length - blocks;
	lines.push(
		`${blocks} block, ${warns} warn in ${fileCount} files (warn above ${LINT_SETTINGS.warn} words, block above ${LINT_SETTINGS.block})`,
	);
	return lines;
}

/** @param {Finding} finding */
function isBlock(finding) {
	return finding.level === 'block';
}

/** @param {Finding} finding */
function renderFinding(finding) {
	return `${finding.path}:${finding.line}: ${finding.level}: ${finding.words} words: ${finding.opening}…`;
}
