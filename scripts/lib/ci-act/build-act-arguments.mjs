/**
 * The Run phase's argument list (scripts/DOCS.md § CI dry run): act's
 * arguments from the run settings — the event, the job by name, the workflow,
 * the pinned image mapping for `ubuntu-latest`, the architecture, no image
 * pull, and the `.env`, `.secrets` and `.vars` inputs pointed at the given
 * empty file. The same list serves both modes; only the directory act runs in
 * differs.
 *
 * @typedef {import('./types.mjs').RunSettings} RunSettings
 */

/**
 * @param {RunSettings} _settings
 * @param {string} _emptyFile An absolute path to a file with no content.
 * @returns {string[]} act's arguments, in order.
 */
export default function buildActArguments(_settings, _emptyFile) {
	throw new Error('buildActArguments: not implemented');
}
