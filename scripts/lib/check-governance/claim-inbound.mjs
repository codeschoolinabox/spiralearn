/**
 * The review packet's claim-inbound listing (scripts/README.md § Scope of
 * each check): a sentence that claims something of a section whose own text
 * the change rewrote. It judges nothing. Pure; the inputs are not changed.
 * Text before or after a link is read in its block's `codeBlanked`; a whole
 * word has no letter (`\p{L}`), digit (`\p{N}`) or `_` directly before or
 * after it; words match in any case; whitespace is one or more whitespace
 * characters, a space inside a listed phrase (`stated once`) stands for it,
 * and "any whitespace" allows none.
 *
 * - **Rewritten** — a working section is rewritten when the baseline has no
 *   document of its document's path, or none of that document's sections has
 *   its `slug`, or that section's `ownProse` differs from its own.
 * - **Candidates** — each link of any block whose `resolution.status` is
 *   `'section'` and whose target section (the section at
 *   `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`) is rewritten.
 * - **A claim** — the text after the link opens with `'s` or `’s` with no
 *   letter, digit or `_` directly after it, or with any whitespace and then
 *   one of the whole words `says`, `states`, `requires`, `names`, `lists`,
 *   `carries`, `holds`, `argues`, `defines`, `rules`, `calls`, `puts`,
 *   `above`, `below`; or the text before the link ends with one of the whole
 *   words `argued`, `stated`, `stated once`, `lives`, `live`, `canonical`,
 *   `defined`, `recorded`, `kept`, `listed`, `named`, `carried` — `stated`
 *   and `stated once` with an optional `,` directly after — then whitespace,
 *   `in`, `at` or `by`, then any whitespace; or with the whole word `as` or
 *   `per`, then any whitespace; or a quoted span of the block starts within
 *   five characters of the link's `end`, or ends within five characters of
 *   its `start` — on either side (the distance between the two offsets is
 *   under six).
 * - **Skip** (named, deliberate): a link from inside the section it claims
 *   about — its document is the target's and its block's `sectionIndex` is
 *   the target section's index.
 * - **Finding** — advisory, check `claim-inbound`, the claiming document's
 *   path and the link's line; message `"<excerpt>" claims something of
 *   <path>#<slug>, which this change rewrote; it now opens: "<opening>…" —
 *   re-read the claim against the section as it now reads`, the target's
 *   path and slug, the opening the first 160 characters of the target
 *   section's `ownProse`. The **excerpt** is the 50 characters of the block's
 *   `text` before the link's `start` and the 70 from it, each whitespace run
 *   read as one space, opened with `…` when it starts after the text's start
 *   and closed with `…` when it ends before the text's end. Findings come in
 *   reading order: documents as given, then blocks, then links.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listClaimInbound(_docs, _baselineDocs) {
	throw new Error('listClaimInbound: not implemented');
}
