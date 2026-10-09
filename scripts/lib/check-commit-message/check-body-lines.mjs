/**
 * The body-line checks (scripts/README.md § Commit-message checker): a body
 * carries at least one review line, a `checklist 6` review line run `fresh`
 * where the commit changes a governance document, and a pass line where the
 * security trigger fired.
 *
 * - **Judged** — any settings line given: a `null` one gets no finding here,
 *   since it is the settings-line check's; a `ceremony:` line is judged like
 *   any other, its retired key being the settings-line check's error.
 * - **Security level** — the `security:` dial key, matched whole after a
 *   separator (`·`, `,`, `;` or whitespace); then, leading whitespace
 *   skipped, its value up to the next separator or whitespace: `off`, `diff`
 *   or `trace`. A line with no such key reads `trace`, the default, so
 *   `nosecurity: off` sets nothing. Any other value, an empty one included →
 *   one `pass-line` `error` naming the value and `off`, `diff` and `trace`,
 *   and no pass line is then required, the level being unknown. A line
 *   carrying the key more than once has no level either, whatever the values —
 *   `off` then `trace`, or `trace` twice: one key per line — → one
 *   `pass-line` `error` naming the repeated key, and no pass line is then
 *   required.
 * - **Review line** — a body line, read as written, whose first non-blank
 *   text is a review's name — `checklist` and a digit from 1 to 8 followed
 *   by a non-digit, `implementation audit`, `test strategy`,
 *   `architectural sketch` or `design challenge` — and on which, after the
 *   name, the first whole word `fresh` or `self` (its **run**) comes before
 *   a colon, a space, `PROCEED`, `CONSIDER` or `PAUSE`, a space, digits and
 *   `%`: `checklist 6, fresh: PROCEED 88%`,
 *   `checklist 6, fresh (with its security item): PROCEED 88%`,
 *   `checklist 7, fresh (with checklist 6's items): PROCEED 90%`, or a
 *   multi-round line such as
 *   `checklist 6, fresh: CONSIDER 80%: 5 IMPORTANT + 4 MINOR, all fixed → PROCEED 88%: none`.
 *   Its review is the one its name gives, so the checklist 7 line above is
 *   no checklist 6 line, and `checklist 6, self (fresh unavailable): …` is
 *   run `self`. Not review lines: `checklist 0 …` and `checklist 10 …`;
 *   prose that starts with a review's name (`checklist 2's …`); a
 *   `full review, <SHAs>: …` line; a security line; a verdict wrapped onto
 *   the next body line.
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
 *      review is `checklist 6` and whose run is `fresh` → `review-line`
 *      `error`, naming every governance document, its fix
 *      `checklist 6, fresh: <verdict> <n>%`;
 *   3. the security level's own `error`, above, when its value is unknown or
 *      its key repeated;
 *   4. `triggerResult.reasons` non-empty, the level `diff` or `trace`, and no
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
 */

/**
 * @param {object} _input
 * @param {CommitMessage['body']} _input.body
 * @param {string | null} _input.settingsLine The recognized settings line,
 *   flattened; `null` when the body has none.
 * @param {TriggerResult} _input.triggerResult The security trigger's
 *   judgement of the staged change.
 * @param {string} _input.messageFile The path every finding names.
 * @returns {Finding[]} Review-line findings, then pass-line ones; empty when
 *   the body carries every line it owes.
 */
export default function checkBodyLines(_input) {
	throw new Error('checkBodyLines: not implemented');
}
