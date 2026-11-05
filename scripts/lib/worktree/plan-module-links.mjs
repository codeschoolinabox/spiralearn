/**
 * The make command's Link plan (scripts/DOCS.md § Agent worktrees): the shared
 * install's entry names into the folder of links to make. Pure: it reads its
 * argument and changes nothing.
 *
 * The README's rule (scripts/README.md § Agent worktrees, **folder of links**):
 * "one symbolic link per entry directly under the shared install, its
 * `.package-lock.json` included; `.bin` copied with its entries kept as links;
 * `.cache` and `.vite` left out, as per-worktree caches the tools make."
 * Exactly, each entry compared as a whole and case for case:
 *
 * - `.bin` goes to `copy`;
 * - `.cache` and `.vite` go to `skip`;
 * - every other entry goes to `link` — `.package-lock.json`, a scope folder
 *   such as `@types`, and a name that differs from those three only in case
 *   (`.BIN`) included.
 *
 * Each list keeps the entries' order, and each entry lands in exactly one list,
 * as many times as it is given: none is dropped, merged or sorted.
 *
 * An entry that is not one path segment — the empty string, `.`, `..`, or one
 * holding `/` or a NUL character — throws a `TypeError` whose message is
 * exactly `the entry <json> is not one path segment`, `<json>` the entry as
 * `JSON.stringify` writes it, before any plan is returned: a directory listing
 * never yields one, and a plan holding one could place a link outside the
 * folder of links.
 *
 * @typedef {import('./types.mjs').ModuleLinks} ModuleLinks
 */

/**
 * @param {readonly string[]} _entries The names directly under the shared
 *   install.
 * @returns {ModuleLinks}
 */
export default function planModuleLinks(_entries) {
	throw new Error('planModuleLinks: not implemented');
}
