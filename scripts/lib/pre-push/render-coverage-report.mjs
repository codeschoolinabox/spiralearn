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
 */

/**
 * @param {CoverageResult} _result
 * @param {CoverageRange} _range
 * @returns {string}
 */
export default function renderCoverageReport(_result, _range) {
	throw new Error('renderCoverageReport: not implemented');
}
