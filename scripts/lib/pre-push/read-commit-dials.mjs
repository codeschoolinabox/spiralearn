/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a cleaned body's settings lines into what they say of the
 * commit's security review, read exactly as the commit-message hook reads
 * them — its code, not README § Recognition contract's item 3 where the two
 * differ (merge blocker (a): two `work:` lines in one paragraph count once
 * here, as in the hook). Pure. The first that applies:
 *
 * 1. `no-settings-line` — no settings line is recognized.
 * 2. `several` — more than one. Counted as the hook's settings-line check
 *    counts: each start line — a body line whose first non-blank text is
 *    `work:` — is handed to `findSettingsLine` (the commit-message checker's
 *    finder, imported) with only the lines from it up to the next start line;
 *    each result that is not `null` is one recognized line.
 * 3. `retired` — the one recognized line, as that count found it, holds the
 *    whole `ceremony:` key after a separator (`·`, `,`, `;` or whitespace), so
 *    `preceremony:` is no key.
 * 4. `no-level` or `{ kind: 'level', level }` — the level read as the hook's
 *    pass-line check reads it, from `findSettingsLine(body)` over the whole
 *    body: the `security:` key matched whole after a separator, so
 *    `nosecurity:` is no key; no key → `off`; the key more than once →
 *    `no-level`, whatever the values; once → its value, leading whitespace
 *    skipped, up to the next separator or whitespace: `off`, `diff` or
 *    `trace` → that level, anything else, an empty value included →
 *    `no-level`.
 *
 * @typedef {import('./types.mjs').DialReading} DialReading
 */

/**
 * @param {readonly string[]} _body A cleaned message's body
 *   (`cleanMessage(…).body`).
 * @returns {DialReading}
 */
export default function readCommitDials(_body) {
	throw new Error('readCommitDials: not implemented');
}
