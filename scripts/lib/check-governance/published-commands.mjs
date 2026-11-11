/**
 * The published-commands check (scripts/README.md § Scope of each check):
 * reports each published command a changed line holds, for the author to run
 * by hand only where it is the evidence for a claim and read-only. It judges
 * nothing — every finding is an `advisory` with the check `published-commands`,
 * at the command's path and line — and runs nothing.
 *
 * - Each command: one finding, its message `published command \`<text>\` —
 *   listed, not run: run it by hand only if it is the evidence for a claim and
 *   read-only`, the text as the listing gives it (the report escapes it).
 * - No commands: no findings.
 *
 * Findings keep the commands' order.
 *
 * @typedef {import('./types.mjs').PublishedCommand} PublishedCommand
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {PublishedCommand[]} commands
 * @returns {Finding[]}
 */
export default function checkPublishedCommands(commands) {
	return commands.map(listCommand);
}

/**
 * @param {PublishedCommand} command
 * @returns {Finding}
 */
function listCommand(command) {
	return {
		path: command.path,
		line: command.line,
		check: 'published-commands',
		severity: 'advisory',
		message: `published command \`${command.text}\` — listed, not run: run it by hand only if it is the evidence for a claim and read-only`,
	};
}
