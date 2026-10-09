/**
 * The runnable grammar's per-stage rules (scripts/README.md § Recognition
 * rules — published commands): whether one stage of a published command —
 * its words, quotes already removed, the command first — may be spawned, at
 * the first position of its pipeline or a later one. Pure. `parseCommand`
 * calls it for every stage it splits; `runPublishedCommand` calls it again on
 * every stage before spawning anything, so the runner spawns nothing the
 * grammar refuses. It admits read-only commands only, in exact spellings: no
 * option that names a program, a pager, a file to write, a file to read
 * outside the repository, a config, an external diff or a text filter.
 *
 * - **Commands** — at the `'first'` position: `git grep` or `git ls-files`,
 *   `git` directly followed by its subcommand, no global option between
 *   (`git -C .. grep`, `git -c … grep`, `git --no-pager grep` are refused).
 *   A plain `grep` there is refused — "a plain grep reads untracked and
 *   ignored files" — and so is every other command (`git log`, `git show`,
 *   `node`, `npx`, `npm`, `sort`). At a `'later'` position: `grep`, `wc`,
 *   `sort`, `uniq`, `head` or `tail`, each reading only its stdin; anything
 *   else, `git` included, is refused.
 * - **Options, read left to right** — from the word after the command (after
 *   the subcommand, for git), each word in turn:
 *   1. a word a value option is waiting for is that option's value, whatever
 *      it holds — `--` and a word opening with `-` included (`-e -- -Oecho`:
 *      `--` is `-e`'s value, so `-Oecho` is read as an option, and refused);
 *   2. otherwise a `--` ends the options: every word after it is an operand;
 *   3. otherwise a word opening with `-` is an exact spelling from its
 *      command's lists (no abbreviation, no `=value`), or a bundle of short
 *      letters (`-in`) every one a no-value letter but the last, which may be
 *      a value letter (`-ne x`) — and a value option, alone or closing a
 *      bundle, makes the next word its value, never an attached one (`-m5` is
 *      refused); a value option with no word after it is refused;
 *   4. any other word is an operand.
 * - **The lists**:
 *   - `git grep` — no-value: `-n` `--line-number` `-c` `--count` `-l`
 *     `--files-with-matches` `-L` `--files-without-match` `-i` `--ignore-case`
 *     `-I` `-w` `--word-regexp` `-v` `--invert-match` `-h` `-H` `-E`
 *     `--extended-regexp` `-F` `--fixed-strings` `-G` `--basic-regexp` `-P`
 *     `--perl-regexp` `-o` `--only-matching` `-q` `--quiet` `-z` `--null`
 *     `--cached` `--full-name` `--column` `--all-match` `--heading` `--break`;
 *     value: `-e` `-m` `--max-count` `-A` `--after-context` `-B`
 *     `--before-context` `-C` `--context` `--max-depth`. (`-O`,
 *     `--open-files-in-pager`, `-f`, `--no-index`, `--textconv` and
 *     `--ext-grep` are not listed.) Its operands — pattern, revision,
 *     pathspecs — are not judged: git refuses a pathspec outside the
 *     repository, though it reads through a tracked directory that the
 *     working tree has replaced by a symbolic link (a stated limit,
 *     scripts/README.md).
 *   - `git ls-files` — no-value: `-c` `--cached` `-d` `--deleted` `-o`
 *     `--others` `-i` `--ignored` `-s` `--stage` `-u` `--unmerged` `-k`
 *     `--killed` `-t` `-v` `-z` `--directory` `--no-empty-directory`
 *     `--exclude-standard` `--full-name` `--error-unmatch` `--eol`
 *     `--deduplicate`; value: `-x` `--exclude`. (`-m` and `--modified` are not
 *     listed: they read the working tree through a clean filter, which runs a
 *     program.) Its operands are pathspecs, not judged.
 *   - `grep` (later) — no-value: `-n` `--line-number` `-c` `--count` `-l`
 *     `--files-with-matches` `-L` `--files-without-match` `-i` `--ignore-case`
 *     `-w` `--word-regexp` `-x` `--line-regexp` `-v` `--invert-match` `-h`
 *     `--no-filename` `-H` `--with-filename` `-E` `--extended-regexp` `-F`
 *     `--fixed-strings` `-G` `--basic-regexp` `-o` `--only-matching` `-q`
 *     `--quiet` `-s` `--no-messages` `-I`; value: `-e` `--regexp` `-m`
 *     `--max-count` `-A` `--after-context` `-B` `--before-context`. (`-f`,
 *     `-r`, `-R` and `--recursive` are not listed.) Its only operand is its
 *     pattern: exactly one operand when no `-e` or `--regexp` was read as an
 *     option, none when one was.
 *   - `wc` — `-l` `-w` `-c`; `sort` — `-n` `-r` `-u`, value `-k` (its value
 *     digits) and `-t` (its value one character); `uniq` — `-c` `-d` `-u`;
 *     `head` and `tail` — value `-n` (its value digits), and `-<N>` (a dash
 *     and digits) as one word. None of them takes an operand.
 *
 * Returns `null` for an allowed stage, else the reason, naming the command,
 * word or operand that refused it.
 *
 * @typedef {import('./types.mjs').StagePosition} StagePosition
 */

/**
 * @param {string[]} _argv The stage's words, quotes removed, the command
 *   first.
 * @param {StagePosition} _position Where the stage sits in its pipeline.
 * @returns {string | null}
 */
export default function judgeStage(_argv, _position) {
	throw new Error('judgeStage: not implemented');
}
