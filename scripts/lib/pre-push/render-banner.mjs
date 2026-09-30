/**
 * The hook's banner before the push check (scripts/README.md § Pre-push hook):
 * for the dry run, one line saying the hook runs it (the dry run names the
 * commit in its own banner); for the fallback, a loud banner
 * (human ruling 2026-09-29, "Loud (Recommended)") saying it is not the dry run
 * and not a verdict on the push, that it runs on the working tree with peers'
 * uncommitted work, and naming the node it runs on beside `engines`. No
 * trailing newline.
 *
 * @typedef {import('./types.mjs').BannerFacts} BannerFacts
 */

/**
 * @param {BannerFacts} _facts
 * @returns {string}
 */
export default function renderBanner(_facts) {
	throw new Error('renderBanner: not implemented');
}
