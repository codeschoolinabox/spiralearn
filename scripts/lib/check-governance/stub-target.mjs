/**
 * The stub-target check (scripts/README.md § Scope of each check): a link that
 * lands on a forwarding stub. Pure; the input is not changed.
 *
 * - **Candidates** — every link of every block whose `resolution.status` is
 *   `'section'`; its **target section** is the section at
 *   `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`. A candidate is reported when `stub-link.mjs` finds a
 *   stub link in its target section.
 * - **Skips** (named, deliberate): a link whose line lies in a section — any
 *   section holding it, an ancestor included (`line` ≤ the link's line <
 *   `end`) — whose heading text is `Contents` or `Table of contents`, in any
 *   case; and a link whose block's text holds `forward`, `forwards`,
 *   `forwarded` or `forwarding` as a whole word (no letter `\p{L}`, digit
 *   `\p{N}` or `_` directly before or after it), in any case — the block says
 *   it forwards.
 * - **The chain** — the current link starts as the stub's link, and no
 *   section is reached yet. Step: when the current link resolves to a
 *   section not yet reached, that section is reached; when it is moreover a
 *   forwarding stub, the current link becomes that stub's link and the step
 *   repeats. The chain ends when the current link resolves to no section, to
 *   a section already reached, or to one that is no stub. So a chain of stubs
 *   is followed to its end, and a cycle of stubs ends at its first revisit.
 * - **The fix** — the last current link's `target` as written when its
 *   resolution is `'external'`; else `relative-link.mjs` from the linking
 *   document's path to its `resolution.path` with its `resolution.fragment`,
 *   so the fix is written from the linking document's folder.
 * - **Finding** — advisory, check `stub-target`, the linking document's path
 *   and the link's line; message `[<text>](<target>) lands on a forwarding
 *   stub (<path> § <heading text>) — fix: link <fix>`, the link as written and
 *   the stub's document and heading. Findings come in reading order:
 *   documents as given, then blocks, then links.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkStubTargets(_docs) {
	throw new Error('checkStubTargets: not implemented');
}
