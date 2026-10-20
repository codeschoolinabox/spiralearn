/**
 * The body-line checks (scripts/README.md § Commit-message checker): a body
 * carries at least one review line, a `checklist 6` review line run `fresh` —
 * or a re-verify of checklist 6 or 8 run `fresh` — where the commit changes a
 * governance document, no line under a retired review name, and a pass line
 * where the security trigger fired.
 *
 * - **Judged** — any settings line given: a `null` one gets no finding here,
 *   since it is the settings-line check's; a `ceremony:` line is judged like
 *   any other, its retired key being the settings-line check's error.
 * - **Security level** — the `security:` dial key, matched whole after a
 *   separator (`·`, `,`, `;` or whitespace); then, leading whitespace
 *   skipped, its value up to the next separator or whitespace: `off`, `diff`
 *   or `trace`. A line with no such key reads `off`, the default, so
 *   `nosecurity: trace` sets nothing. Any other value, an empty one included →
 *   one `pass-line` `error` naming the value and `off`, `diff` and `trace`,
 *   and no pass line is then required, the level being unknown. A line
 *   carrying the key more than once has no level either, whatever the values —
 *   `off` then `trace`, or `trace` twice: one key per line — → one
 *   `pass-line` `error` naming the repeated key, and no pass line is then
 *   required.
 * - **Review line** — a body line, read as written, whose first non-blank
 *   text is a review's name — `checklist` and a digit from 1 to 8 followed
 *   by a non-digit, or `re-verify of ` and such a checklist (a **re-verify
 *   line**) — and on which, after the name, the first whole word `fresh` or
 *   `self` (its **run**) comes before a colon, a space, `PROCEED`,
 *   `CONSIDER` or `PAUSE`, a space, digits and `%`:
 *   `checklist 6, fresh: PROCEED 88%`,
 *   `checklist 6, fresh (with its security item): PROCEED 88%`,
 *   `checklist 7, fresh (with checklist 6's items): PROCEED 90%`,
 *   `checklist 6, fresh (sonnet): PROCEED 88%`,
 *   `checklist 6, fresh (with checklists 3 and 4): PROCEED 90%`,
 *   `re-verify of checklist 8, fresh: PROCEED 90%`, or a multi-round line
 *   such as
 *   `checklist 6, fresh: CONSIDER 80%: 5 IMPORTANT + 4 MINOR, all fixed → PROCEED 88%: none`.
 *   Text between the run and the colon is not read. Its review is the
 *   checklist its name gives — a re-verify line's, the checklist after
 *   `re-verify of ` — so the checklist 7 line above is no checklist 6 line,
 *   and `checklist 6, self (fresh unavailable): …` is run `self`. A combined
 *   line such as `checklist 1–3, fresh: PROCEED 88%` is checklist 1's: it is
 *   a review line, never a checklist 6 line. Not review lines: `checklist 0
 *   …` and `checklist 10 …`; prose that starts with a review's name
 *   (`checklist 2's …`) or with a retired review name
 *   (`implementation audit's focus areas …`); a `full review, <SHAs>: …` or
 *   `full review: …` line; a line starting `re-verify of ` that names no
 *   checklist (`re-verify of the full review, fresh: …`,
 *   `re-verify of security trace, fresh: …`); a security line; a verdict
 *   wrapped onto the next body line.
 * - **Retired review line** — a body line that would be a review line if
 *   one of the **retired review names** — `design challenge`,
 *   `architectural sketch`, `test strategy`, `implementation audit` — stood
 *   in a checklist's place, `re-verify of ` before it or not:
 *   `implementation audit, fresh: PROCEED 92%`,
 *   `architectural sketch challenge, fresh: PROCEED 88%`,
 *   `re-verify of test strategy, self: PROCEED 90%`. Its checklist is the
 *   one that replaces its name — `design challenge` 1,
 *   `architectural sketch` 2, `test strategy` 3, `implementation audit` 4.
 *   It is never a review line.
 * - **Pass line** — a body line whose first non-blank text is
 *   `security diff (staged)` or `security trace (staged)`, optionally
 *   followed by `, fresh`, then a colon, a space, a verdict as above, a
 *   space, digits and `%`; and naming no SHA — no run of seven or more
 *   hexadecimal characters, either case, bounded by non-alphanumerics
 *   (`/\b[0-9a-f]{7,}\b/i`), anywhere on the line, so `(71761f8b)` and
 *   `71761f8b's` each name one. So
 *   `security diff (staged), fresh: CONSIDER 80%` counts; a session's line
 *   (`security diff, session, 329082ed …: CONSIDER 85%`), a line with no
 *   `(staged)` (`security trace: PROCEED 93%`), one with other text before
 *   its colon (`security diff (staged), first instance, …`) and a later
 *   commit's carried line naming a SHA never count, while a run of six
 *   hexadecimal characters names no SHA. Its level is the one it names;
 *   `trace` covers `diff`.
 * - **Judged**, in this order:
 *   1. no review line → `review-line` `error`, its fix a line per review
 *      that fired, `<review>, fresh: <verdict> <n>%` — a commit no review
 *      node covers owes `checklist 6, fresh`;
 *   2. `triggerResult.governanceDocuments` non-empty and no review line whose
 *      review is `checklist 6` and whose run is `fresh`, and no re-verify
 *      line whose review is `checklist 6` or `checklist 8` and whose run is
 *      `fresh` → `review-line` `error`, naming every governance document,
 *      its fix `checklist 6, fresh: <verdict> <n>%` — or, on a commit that
 *      only answers a checklist 6 or 8 review's findings,
 *      `re-verify of checklist 6, fresh: <verdict> <n>%` or
 *      `re-verify of checklist 8, fresh: <verdict> <n>%`;
 *   3. each retired review line, in body order → one `review-line` `error`
 *      naming its retired review name and the checklist that replaces it,
 *      its fix `checklist <its checklist>, <its run>: <verdict> <n>%`, with
 *      `re-verify of ` before it where the retired line had it — so
 *      `implementation audit, self: PROCEED 92%` gets
 *      `checklist 4, self: <verdict> <n>%`;
 *   4. the security level's own `error`, above, when its value is unknown or
 *      its key repeated;
 *   5. `triggerResult.reasons` non-empty, the level `diff` or `trace`, and no
 *      pass line at that level or above → `pass-line` `error`, naming each
 *      reason's kind and path, its fix `security <level> (staged): <verdict>
 *      <n>%` with the level filled in, and pointing to
 *      `npm run check:security-trigger`, which prints why the trigger fired.
 *      At `off`, or with no reason, no pass line is required.
 *
 * Every finding names the message file, with no line, and carries its fix.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').TriggerResult} TriggerResult
 *
 * @typedef {object} SecurityReading
 * @property {'diff' | 'trace' | null} level The level that owes a pass line
 *   when the trigger fires; `null` at `off`, and when the value is unknown or
 *   the key repeated.
 * @property {string | null} error The finding's message when the value is
 *   unknown or the key repeated.
 *
 * @typedef {object} ReviewLine
 * @property {string} review The checklist its name gives: `checklist 6`, …;
 *   a re-verify line's, the checklist after `re-verify of `.
 * @property {'fresh' | 'self'} run
 * @property {boolean} reVerify Whether its first text is `re-verify of `.
 */

/**
 * @param {object} input
 * @param {CommitMessage['body']} input.body
 * @param {string | null} input.settingsLine The recognized settings line,
 *   flattened; `null` when the body has none.
 * @param {TriggerResult} input.triggerResult The security trigger's
 *   judgement of the staged change.
 * @param {string} input.messageFile The path every finding names.
 * @returns {Finding[]} Review-line findings, then pass-line ones; empty when
 *   the body carries every line it owes.
 */
export default function checkBodyLines(input) {
	const { body, settingsLine, triggerResult, messageFile } = input;
	if (settingsLine === null) return [];

	const reviewLines = body.map(readReviewLine).filter(isReviewLine);
	const retiredLines = body.map(readRetiredLine).filter(isRetiredLine);
	const security = readSecurityLevel(settingsLine);

	/** @type {Finding[]} */
	const findings = [];

	// 1. Every commit owes a review line.
	if (reviewLines.length === 0) {
		findings.push(createFinding(messageFile, 'review-line', REVIEW_LINE_FIX));
	}

	// 2. A governance document owes checklist 6 run fresh, or a re-verify of
	// checklist 6 or 8 run fresh.
	const { governanceDocuments, reasons } = triggerResult;
	if (
		governanceDocuments.length > 0 &&
		!reviewLines.some(coversGovernanceDocument)
	) {
		findings.push(
			createFinding(
				messageFile,
				'review-line',
				describeGovernanceFix(governanceDocuments),
			),
		);
	}

	// 3. Each retired review line, in body order, names the checklist that
	// replaces it.
	for (const retiredLine of retiredLines) {
		findings.push(
			createFinding(
				messageFile,
				'review-line',
				describeRetiredFix(retiredLine),
			),
		);
	}

	// 4. A security value that sets no level is its own error.
	if (security.error !== null) {
		findings.push(createFinding(messageFile, 'pass-line', security.error));
	}

	// 5. A fired trigger at diff or trace owes a pass line at that level or above.
	const level = security.level;
	if (reasons.length > 0 && level !== null) {
		const passLevels = body.map(readPassLevel);
		if (!passLevels.some((passLevel) => covers(passLevel, level))) {
			findings.push(
				createFinding(
					messageFile,
					'pass-line',
					describePassFix(reasons, level),
				),
			);
		}
	}

	return findings;
}

// The key counts only after a separator, so `nosecurity:` is no key.
const SECURITY_KEY = /(?<=[·,;\s])security:/g;

// A value ends at the next separator or whitespace.
const SECURITY_VALUE_END = /[·,;\s]/;

const REVIEW_NAME = /^\s*(re-verify of )?(checklist [1-8])(?=\D)/;

const RETIRED_NAME =
	/^\s*(re-verify of )?(design challenge|architectural sketch|test strategy|implementation audit)/;

/** @type {Record<string, string>} */
const REPLACING_CHECKLIST = {
	'design challenge': 'checklist 1',
	'architectural sketch': 'checklist 2',
	'test strategy': 'checklist 3',
	'implementation audit': 'checklist 4',
};

const GOVERNANCE_REVERIFIES = ['checklist 6', 'checklist 8'];

const RUN = /\b(fresh|self)\b/;

const VERDICT = /: (?:PROCEED|CONSIDER|PAUSE) \d+%/;

const PASS_LINE =
	/^\s*security (diff|trace) \(staged\)(?:, fresh)?: (?:PROCEED|CONSIDER|PAUSE) \d+%/;

const SHA = /\b[0-9a-f]{7,}\b/i;

const REVIEW_LINE_FIX =
	'no review line in the body; add one line per review that fired: <review>, fresh: <verdict> <n>% (a commit no review node covers owes checklist 6, fresh: <verdict> <n>%)';

/**
 * @param {string} path
 * @param {'review-line' | 'pass-line'} check
 * @param {string} message
 * @returns {Finding}
 */
function createFinding(path, check, message) {
	return { path, line: null, check, severity: 'error', message };
}

/**
 * A line whose first non-blank text is a review's name, `re-verify of `
 * before it or not, then — after the name — the first whole word `fresh` or
 * `self`, then a verdict and a percentage after a colon.
 *
 * @param {string} line
 * @returns {ReviewLine | null}
 */
function readReviewLine(line) {
	const name = REVIEW_NAME.exec(line);
	if (name === null) return null;

	const run = readRun(line);
	if (run === null) return null;

	return { review: name[2], run, reVerify: name[1] !== undefined };
}

/**
 * A line that would be a review line with a retired review name in a
 * checklist's place.
 *
 * @typedef {ReviewLine & { retiredName: string }} RetiredLine Its review is
 *   the checklist that replaces its retired name.
 *
 * @param {string} line
 * @returns {RetiredLine | null}
 */
function readRetiredLine(line) {
	const name = RETIRED_NAME.exec(line);
	if (name === null) return null;

	const run = readRun(line);
	if (run === null) return null;

	return {
		review: REPLACING_CHECKLIST[name[2]],
		run,
		reVerify: name[1] !== undefined,
		retiredName: name[2],
	};
}

/**
 * @param {string} line A line already known to start with a review's name.
 * @returns {ReviewLine['run'] | null} The first whole word `fresh` or `self`,
 *   when a verdict and a percentage follow it after a colon.
 */
function readRun(line) {
	// No review's name, retired or not, holds the word `fresh` or `self`, so
	// the line's first one is the first after the name.
	const run = RUN.exec(line);
	if (run === null) return null;

	// The run's own word is no verdict, so the verdict found from its start
	// is the one after it.
	if (!VERDICT.test(line.slice(run.index))) return null;

	return /** @type {ReviewLine['run']} */ (run[1]);
}

/**
 * @param {ReviewLine | null} reviewLine
 * @returns {reviewLine is ReviewLine}
 */
function isReviewLine(reviewLine) {
	return reviewLine !== null;
}

/**
 * @param {RetiredLine | null} retiredLine
 * @returns {retiredLine is RetiredLine}
 */
function isRetiredLine(retiredLine) {
	return retiredLine !== null;
}

/**
 * @param {ReviewLine} reviewLine
 * @returns {boolean} Checklist 6 run fresh, or a re-verify of checklist 6 or
 *   8 run fresh.
 */
function coversGovernanceDocument(reviewLine) {
	if (reviewLine.run !== 'fresh') return false;
	if (reviewLine.reVerify)
		return GOVERNANCE_REVERIFIES.includes(reviewLine.review);
	return reviewLine.review === 'checklist 6';
}

/**
 * @param {string} settingsLine
 * @returns {SecurityReading} No key reads `off`, the default.
 */
function readSecurityLevel(settingsLine) {
	const keys = [...settingsLine.matchAll(SECURITY_KEY)];
	if (keys.length === 0) return { level: null, error: null };

	if (keys.length > 1) {
		return {
			level: null,
			error:
				'the settings line carries the security: key more than once; keep one (one key per line)',
		};
	}

	const [key] = keys;
	const afterKey = settingsLine.slice(key.index + key[0].length);
	const [value] = afterKey.trimStart().split(SECURITY_VALUE_END);
	if (value === 'diff' || value === 'trace')
		return { level: value, error: null };
	if (value === 'off') return { level: null, error: null };

	return {
		level: null,
		error: `the settings line's security: value "${value}" is none of off, diff and trace; write one of them`,
	};
}

/**
 * A line whose first non-blank text is `security diff (staged)` or
 * `security trace (staged)`, optionally `, fresh`, then a verdict and a
 * percentage, naming no SHA anywhere.
 *
 * @param {string} line
 * @returns {'diff' | 'trace' | null}
 */
function readPassLevel(line) {
	const pass = PASS_LINE.exec(line);
	if (pass === null || SHA.test(line)) return null;

	return pass[1] === 'trace' ? 'trace' : 'diff';
}

/**
 * @param {'diff' | 'trace' | null} passLevel
 * @param {'diff' | 'trace'} level
 * @returns {boolean} `trace` covers `diff`.
 */
function covers(passLevel, level) {
	return passLevel === 'trace' || passLevel === level;
}

/**
 * @param {string[]} governanceDocuments
 * @returns {string}
 */
function describeGovernanceFix(governanceDocuments) {
	return `the commit changes governance documents (${governanceDocuments.join(', ')}) and the body has no checklist 6 review line run fresh, nor a re-verify of checklist 6 or 8 run fresh; add: checklist 6, fresh: <verdict> <n>% (or, on a commit that only answers a checklist 6 or 8 review's findings, re-verify of checklist 6, fresh: <verdict> <n>% or re-verify of checklist 8, fresh: <verdict> <n>%)`;
}

/**
 * @param {RetiredLine} retiredLine
 * @returns {string}
 */
function describeRetiredFix(retiredLine) {
	const { retiredName, review, run, reVerify } = retiredLine;
	const prefix = reVerify ? 're-verify of ' : '';
	return `the body names the retired review ${retiredName}, which ${review} now runs; write in its place: ${prefix}${review}, ${run}: <verdict> <n>%`;
}

/**
 * @param {TriggerResult['reasons']} reasons
 * @param {'diff' | 'trace'} level
 * @returns {string}
 */
function describePassFix(reasons, level) {
	const fired = reasons
		.map((reason) => `${reason.kind} ${reason.path}`)
		.join(', ');
	return `the security trigger fired (${fired}) at security: ${level} and the body has no pass line at that level or above; add: security ${level} (staged): <verdict> <n>% (npm run check:security-trigger prints why the trigger fired)`;
}
