/**
 * The published-command runner (scripts/DOCS.md § Phases, step 4, Run): runs
 * one command's stages, as the runnable grammar returned them, as a pipeline
 * — each stage spawned by its argv, never through a shell. Impure: the only
 * function in this checker that starts a process. The entry calls it only
 * under `--run-published` with `CI` unset or empty.
 *
 * - **Command names only** — before anything is spawned, every stage's
 *   command must be one of the grammar's names: `git grep`, `git ls-files`,
 *   `grep`, `wc`, `sort`, `uniq`, `head` or `tail`; any other stage throws,
 *   naming it, and nothing runs. Options and operands are `parseCommand`'s
 *   alone — this runner would spawn `git grep -Oecho x` — so the entry passes
 *   it only the stages `parseCommand` returned, never a command's text.
 * - **Stdin** — stage 1 reads an empty stdin, never the caller's; each later
 *   stage reads the previous stage's stdout. Every stage runs, whatever the
 *   one before exited with. A later stage that exits before reading all its
 *   input (`head -n 1`) leaves an `EPIPE` on its stdin: a normal result, its
 *   exit code reported as any other.
 * - **Stderr** — read and discarded: never inherited, never printed, never in
 *   the result, and not counted against the output cap.
 * - **Git** — a stage `git <sub> …` runs as `git --no-pager -c
 *   core.fsmonitor=false -c log.showSignature=false <sub> …`, with an
 *   environment of only `PATH` (the caller's), `HOME=/nonexistent`,
 *   `GIT_CONFIG_NOSYSTEM=1`, `GIT_OPTIONAL_LOCKS=0` and `LC_ALL=C` — no
 *   inherited `GIT_*` variable (a caller's `GIT_DIR` included), no global or
 *   system config, and no fsmonitor hook from the repository's own config.
 * - **Every other stage** runs as `/usr/bin/env -i LC_ALL=C PATH=/usr/bin:/bin
 *   <cmd> …` (DEV.md § Sourced claims, rule 1).
 * - **Limits** — each stage is killed with SIGKILL after `timeoutMs`
 *   (10 000 ms unless given — a seam for tests); each stage's stdout, and only
 *   its stdout, is cut at 1 MiB (1 048 576 bytes; exactly that many is not
 *   cut). A stage killed, cut, or ended by a signal of its own ends the run
 *   there: its exit code is `null` and later stages do not run; `truncated`
 *   is true for a cut and false otherwise; `lineCount` is `null` in all
 *   three.
 * - **The result** — `exitCodes` holds one entry per stage that ran, in order,
 *   so grep's no-match exit 1 is reported, never thrown; `lineCount` counts
 *   the last stage's stdout lines (0 for no output; a final line without a
 *   newline counts); `firstLines` holds its first 5 lines, each cut to 200
 *   characters (string length), without their newlines (empty for no output).
 *   The last stage is the last one that ran.
 * - **Throws** only for a stage outside the commands above, or for a spawn
 *   that fails because its program cannot be found or started (`ENOENT` and
 *   its kind: `git` not on `PATH`, no `/usr/bin/env`), naming the program.
 *
 * @remarks No property tests: I/O glue.
 *
 * @typedef {import('./types.mjs').CommandRun} CommandRun
 */

/**
 * @param {string[][]} _stages A runnable command's stages, each an argv.
 * @param {object} [_options]
 * @param {string} [_options.cwd] The repository to run in; the process's
 *   working directory when absent.
 * @param {number} [_options.timeoutMs] Each stage's time limit, in
 *   milliseconds; 10 000 when absent.
 * @returns {CommandRun}
 */
export default function runPublishedCommand(_stages, _options = {}) {
	throw new Error('runPublishedCommand: not implemented');
}
