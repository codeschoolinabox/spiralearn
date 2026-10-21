/**
 * The push coverage check's Report phase (scripts/DOCS.md § Push coverage
 * check): the result and the range judged into the lines printed — the
 * header, the listed and owed commits, the lines that cover nothing, then the
 * result line. Pure.
 *
 * The report is its lines joined with `\n`, with no trailing newline. Every
 * line opens `push coverage: ` and is passed whole through the escape step
 * (`lib/shared/escape-text.mjs`). A **cut** text is its first line (up to its
 * first `\n` — a `\r` is kept, and escaped), then, when that holds more than
 * 200 code points, its first 200 and `…`; it is cut before it is escaped.
 * Subjects, causes and the texts of lines that cover nothing are cut. The
 * counts printed are `result.counts`'s; a group's `(<count>)` is how many of
 * `result.commits` (or `result.uncoveringLines`) it prints. In order (`<…>`
 * filled as named):
 *
 * 1. `push coverage: base <baseRef> at <baseSha>, HEAD at <headSha>, <n> commits`
 *    — `<n>` the length of `result.commits`; `1 commit` when it is one.
 * 2. `push coverage: <covered> covered, <unlisted> unlisted, <listed> listed, <owed> owed`
 * 3. For each group of listed commits that has any, in this order, a header
 *    line `push coverage: listed — <label> (<count>):` and then, for each of
 *    its commits in result order, `push coverage:   <sha> <cut subject>` (three
 *    spaces after the colon), followed for `fired` by
 *    ` — fired: <reasons>`, the first five reasons as `<kind> <path>` joined by
 *    `, `, then `, and <m> more` when there are more; and for
 *    `trigger-failed` by ` — the trigger could not finish: <cut cause>`.
 *    Groups and labels: `merge` — `merge commits, whose messages no hook
 *    judged`; `no-settings-line` — `no settings line`; `several` — `more than
 *    one settings line`; `retired` — `a retired ceremony key`; `no-level` —
 *    `no readable security level`; `fired` — `at off, the security trigger
 *    fires`; `trigger-failed` — `at off, the security trigger could not
 *    finish`.
 * 4. When any commit is owed: `push coverage: owed a security review (<count>):`
 *    and then, for each in result order,
 *    `push coverage:   <sha> <cut subject> — at <level>`.
 * 5. When any line covers nothing:
 *    `push coverage: lines that cover nothing (<count>):` and then, for each,
 *    `push coverage:   <sha> <cut text>`.
 * 6. The result line: `push coverage: <listed> listed, <owed> owed — put them
 *    to the human before the push` when either count is above zero; else
 *    `push coverage: 0 listed, 0 owed — nothing to put to the human`.
 *
 * @typedef {import('./types.mjs').CoverageResult} CoverageResult
 * @typedef {import('./types.mjs').CoverageRange} CoverageRange
 * @typedef {import('./types.mjs').CommitCoverage} CommitCoverage
 * @typedef {import('./types.mjs').ListedWhy} ListedWhy
 */

import escapeText from '../shared/escape-text.mjs';

/**
 * @param {CoverageResult} result
 * @param {CoverageRange} range
 * @returns {string}
 */
export default function renderCoverageReport(result, range) {
	const { commits, counts, uncoveringLines } = result;
	const lines = [
		renderHeader(commits.length, range),
		`${counts.covered} covered, ${counts.unlisted} unlisted, ${counts.listed} listed, ${counts.owed} owed`,
		...LISTED_GROUPS.flatMap((group) => renderListedGroup(group, commits)),
		...renderOwedGroup(commits),
		...renderUncoveringGroup(uncoveringLines),
		renderResultLine(counts),
	];
	return lines.map(toReportLine).join('\n');
}

const MAX_CUT_CODE_POINTS = 200;
const MAX_REASONS = 5;
const REPORT_PREFIX = 'push coverage: ';

/** @type {readonly { kind: ListedWhy['kind'], label: string }[]} */
const LISTED_GROUPS = [
	{ kind: 'merge', label: 'merge commits, whose messages no hook judged' },
	{ kind: 'no-settings-line', label: 'no settings line' },
	{ kind: 'several', label: 'more than one settings line' },
	{ kind: 'retired', label: 'a retired ceremony key' },
	{ kind: 'no-level', label: 'no readable security level' },
	{ kind: 'fired', label: 'at off, the security trigger fires' },
	{
		kind: 'trigger-failed',
		label: 'at off, the security trigger could not finish',
	},
];

/**
 * @param {string} body The line after the check's own words.
 * @returns {string}
 */
function toReportLine(body) {
	return escapeText(`${REPORT_PREFIX}${body}`);
}

/**
 * @param {number} commitCount
 * @param {CoverageRange} range
 * @returns {string}
 */
function renderHeader(commitCount, range) {
	const noun = commitCount === 1 ? 'commit' : 'commits';
	return `base ${range.baseRef} at ${range.baseSha}, HEAD at ${range.headSha}, ${commitCount} ${noun}`;
}

/**
 * @param {{ kind: ListedWhy['kind'], label: string }} group
 * @param {readonly CommitCoverage[]} commits
 * @returns {string[]}
 */
function renderListedGroup(group, commits) {
	const members = commits.flatMap((commit) =>
		commit.status === 'listed' && commit.why.kind === group.kind
			? [{ commit, why: commit.why }]
			: [],
	);
	if (members.length === 0) {
		return [];
	}
	return [
		`listed — ${group.label} (${members.length}):`,
		...members.map(renderListedCommit),
	];
}

/**
 * @param {{ commit: CommitCoverage, why: ListedWhy }} member
 * @returns {string}
 */
function renderListedCommit({ commit, why }) {
	return `  ${commit.sha} ${cutText(commit.subject)}${renderWhy(why)}`;
}

/**
 * @param {ListedWhy} why
 * @returns {string}
 */
function renderWhy(why) {
	if (why.kind === 'fired') {
		const shown = why.reasons
			.slice(0, MAX_REASONS)
			.map((reason) => `${reason.kind} ${reason.path}`)
			.join(', ');
		const more = why.reasons.length - MAX_REASONS;
		return more > 0
			? ` — fired: ${shown}, and ${more} more`
			: ` — fired: ${shown}`;
	}
	if (why.kind === 'trigger-failed') {
		return ` — the trigger could not finish: ${cutText(why.cause)}`;
	}
	return '';
}

/**
 * @param {readonly CommitCoverage[]} commits
 * @returns {string[]}
 */
function renderOwedGroup(commits) {
	const owed = commits.flatMap((commit) =>
		commit.status === 'owed' ? [commit] : [],
	);
	if (owed.length === 0) {
		return [];
	}
	return [
		`owed a security review (${owed.length}):`,
		...owed.map(
			(commit) =>
				`  ${commit.sha} ${cutText(commit.subject)} — at ${commit.level}`,
		),
	];
}

/**
 * @param {CoverageResult['uncoveringLines']} uncoveringLines
 * @returns {string[]}
 */
function renderUncoveringGroup(uncoveringLines) {
	if (uncoveringLines.length === 0) {
		return [];
	}
	return [
		`lines that cover nothing (${uncoveringLines.length}):`,
		...uncoveringLines.map((line) => `  ${line.sha} ${cutText(line.text)}`),
	];
}

/**
 * @param {CoverageResult['counts']} counts
 * @returns {string}
 */
function renderResultLine({ listed, owed }) {
	return listed > 0 || owed > 0
		? `${listed} listed, ${owed} owed — put them to the human before the push`
		: '0 listed, 0 owed — nothing to put to the human';
}

/**
 * @param {string} text
 * @returns {string} Its first line, and when that holds more than 200 code
 *   points, its first 200 and `…`.
 */
function cutText(text) {
	const lineEnd = text.indexOf('\n');
	const firstLine = lineEnd === -1 ? text : text.slice(0, lineEnd);
	const codePoints = Array.from(firstLine);
	return codePoints.length > MAX_CUT_CODE_POINTS
		? `${codePoints.slice(0, MAX_CUT_CODE_POINTS).join('')}…`
		: firstLine;
}
