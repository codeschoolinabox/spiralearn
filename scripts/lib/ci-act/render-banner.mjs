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
 * @param {BannerFacts} facts
 * @returns {string} One line, no trailing newline.
 */
export default function renderBanner(facts) {
	if (facts.mode === 'tree') {
		return "ci-act (tree mode): the working tree is checked as it stands, peers' uncommitted work included; this is not a verdict on the push";
	}
	const originNote = facts.hasOrigin ? '' : '; the clone has no origin';
	return `ci-act (push mode): checking HEAD ${facts.headSha} on a fresh clone, what a push would send${originNote}`;
}
