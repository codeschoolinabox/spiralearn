/**
 * The one banner line printed before act's output (scripts/README.md § CI dry
 * run › Running): in push mode, the HEAD sha checked, and a note when the
 * clone has no `origin`; in tree mode, that the tree is checked as it stands,
 * peers' uncommitted work included, and that the result is not a verdict on
 * the push.
 *
 * @typedef {import('./types.mjs').BannerFacts} BannerFacts
 */

/**
 * @param {BannerFacts} _facts
 * @returns {string} One line, no trailing newline.
 */
export default function renderBanner(_facts) {
	throw new Error('renderBanner: not implemented');
}
