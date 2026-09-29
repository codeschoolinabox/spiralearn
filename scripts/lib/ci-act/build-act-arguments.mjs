/**
 * The Run phase's argument list (scripts/DOCS.md § CI dry run): act's
 * arguments from the run settings — the event, the job by name, the workflow,
 * the pinned image mapping for `ubuntu-latest`, the architecture, no image
 * pull, container removal after a failed run (act removes them after a
 * passing one on its own), and the `.env`, `.secrets` and `.vars` inputs pointed at the given
 * empty file. The same list serves both modes; only the directory act runs in
 * differs.
 *
 * @typedef {import('./types.mjs').RunSettings} RunSettings
 */

/**
 * @param {RunSettings} settings
 * @param {string} emptyFile An absolute path to a file with no content.
 * @returns {string[]} act's arguments, in order.
 */
export default function buildActArguments(
	{ workflow, job, event, runnerImage, architecture },
	emptyFile,
) {
	return [
		event,
		'-j',
		job,
		'-W',
		workflow,
		'-P',
		`ubuntu-latest=${runnerImage}`,
		'--container-architecture',
		architecture,
		'--pull=false',
		'--rm',
		'--env-file',
		emptyFile,
		'--secret-file',
		emptyFile,
		'--var-file',
		emptyFile,
	];
}
