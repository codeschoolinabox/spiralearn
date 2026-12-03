/**
 * What the prose lint fixes (scripts/README.md § Prose lint): warn above 30
 * words, block above 45, and quote a finding's first eight words. A change is
 * a deliberate edit here.
 *
 * @typedef {import('./types.mjs').LintSettings} LintSettings
 */

/** @type {Readonly<LintSettings>} */
const LINT_SETTINGS = Object.freeze({
	warn: 30,
	block: 45,
	openingWords: 8,
});

export default LINT_SETTINGS;
