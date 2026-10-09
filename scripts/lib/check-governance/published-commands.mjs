/**
 * The published-commands check (scripts/README.md § Scope of each check):
 * reports each published command a changed line holds, with what running it
 * gave or why it was not run. It judges nothing — every finding is an
 * `advisory` with the check `published-commands`, at the command's path and
 * line — and runs nothing: the runs arrive as data.
 *
 * - `runs` given — one entry per command, in the same order, `null` exactly
 *   where the command was not run. A runnable command that ran:
 *   `published command \`<text>\` — exit <codes>; <lineCount> lines; first
 *   line: <first line>`, the exit codes joined by ` | `, a killed stage's code
 *   printed `killed`, an uncounted output printed `uncounted lines`, and no
 *   first line printed `(none)`. A command the grammar refused: `published
 *   command \`<text>\` — not run: <reason>`.
 * - `runs` null — the default run, which never executes a command: each
 *   command still gets its advisory, `… — listed, not run` for a runnable one
 *   and the not-run form for a refused one, and the first command's path and
 *   line carry one more: `published commands listed, not run: pass
 *   --run-published, with CI unset`.
 * - No commands: no findings.
 *
 * Findings keep the commands' order, the extra one last. A `runs` of another
 * length than `commands` throws.
 *
 * @typedef {import('./types.mjs').PublishedCommand} PublishedCommand
 * @typedef {import('./types.mjs').CommandRun} CommandRun
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {PublishedCommand[]} _commands
 * @param {(CommandRun | null)[] | null} _runs
 * @returns {Finding[]}
 */
export default function checkPublishedCommands(_commands, _runs) {
	throw new Error('checkPublishedCommands: not implemented');
}
