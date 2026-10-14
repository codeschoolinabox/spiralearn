/**
 * The self-link check (scripts/README.md § Scope of each check): a link, in
 * citation position, to the section it sits in — text that moved to the
 * place it pointed at. Pure; the input is not changed.
 *
 * - **Candidates** — each link of a block that is not a heading block,
 *   resolving to `'section'` in its own document (`resolution.path` is the
 *   document's path), whose `resolution.sectionIndex` equals its block's
 *   `sectionIndex` — the innermost section holding it, so a child section
 *   citing its parent is not one.
 * - **Citation position** (the glossary's term) — read in the block's
 *   `codeBlanked`: the link directly follows a `(`; or the text before it
 *   ends with a citing word — `see`, `per`, `in`, `from`, `as`, `cf.` or
 *   `under`, in any case, with no letter (`\p{L}`), digit (`\p{N}`) or `_`
 *   directly before it — then whitespace; or `'s` or `’s` directly follows
 *   the link, with no letter, digit or `_` directly after it.
 * - **Skips** (named, deliberate): a link in a heading block, and a link
 *   outside citation position — a self-link written as a noun in its
 *   sentence ("the untyped consumer [§ 13](#13) exists to protect") among
 *   them; that no self-link outside citation position is reported is a
 *   stated limit.
 * - **Finding** — advisory, check `self-link`, the document's path and the
 *   link's line; message `[<text>](<target>) points at § <heading text>, the
 *   section it sits in — fix: if the text moved here, drop the pointer or aim
 *   it at the place it meant`. Findings come in reading order: documents as
 *   given, then blocks, then links.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkSelfLinks(_docs) {
	throw new Error('checkSelfLinks: not implemented');
}
