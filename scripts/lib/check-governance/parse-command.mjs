/**
 * The runnable grammar (scripts/README.md § Recognition rules — published
 * commands): reads a published command's text into the stages of a pipeline
 * the runner may spawn, argv by argv, or the reason it is not run. Pure. The
 * grammar admits read-only commands only, in exact spellings: no option that
 * names a program, a pager, a file to write, a file to read outside the
 * repository, a config, an external diff or a text filter.
 *
 * - **Control characters** — a text holding any `\p{Cc}` character anywhere,
 *   quoted or not (NUL, tab, newline, ESC included), is not run.
 * - **Words** — POSIX quoting: inside `'…'` every character is literal; inside
 *   `"…"` a `\` escapes `"` or `\` and is literal before anything else;
 *   outside quotes a `\` makes the next character literal, as if quoted;
 *   spaces outside quotes separate words, and quoted pieces join the word
 *   around them (`''` is an empty word). An unclosed quote, or a `\` ending the
 *   text, is not run. Every rule below reads a word after its quotes are
 *   removed: `'-O'`, `-'O'echo` and `"--open-files-in-pager=echo"` are
 *   options.
 * - **Not run, anywhere** — any of `;`, `&`, `>`, `<`, `(`, `)`, `$`, a
 *   backtick, `*`, `?`, `[`, `{`, `}`, `~`, `#` outside quotes, or a `$` or a
 *   backtick inside double quotes, escaped or not. Inside single quotes all of
 *   them are literal: `git grep '$(x)'` searches for the text `$(x)`.
 * - **Stages** — split on each `|` outside quotes; an empty stage, or more than
 *   5 stages, is not run.
 * - **The leading words** — the exact words `env -i LC_ALL=C PATH=/usr/bin:/bin`
 *   opening the command are dropped (the runner gives every stage its own
 *   environment); any other leading `NAME=value` word is not run.
 * - **Options** — each word opening with `-`, up to a `--` word, is an exact
 *   spelling from its command's lists below (no abbreviation, no `=value`), or
 *   a bundle of short letters (`-in`) every one of them a no-value letter but
 *   the last, which may be a value letter (`-ne x`); a value option's value is
 *   the next word, whatever it holds, never attached (`-m5` is not run). A
 *   `--` word ends the options; every word after it is an operand.
 * - **Stage 1** is one of:
 *   - `git grep` — `git` directly followed by `grep`, no global option between
 *     (`git -C ..`, `git -c …`, `git --no-pager …` are not run). No-value:
 *     `-n` `--line-number` `-c` `--count` `-l` `--files-with-matches` `-L`
 *     `--files-without-match` `-i` `--ignore-case` `-I` `-w` `--word-regexp`
 *     `-v` `--invert-match` `-h` `-H` `-E` `--extended-regexp` `-F`
 *     `--fixed-strings` `-G` `--basic-regexp` `-P` `--perl-regexp` `-o`
 *     `--only-matching` `-q` `--quiet` `-z` `--null` `--cached` `--full-name`
 *     `--column` `--all-match` `--heading` `--break`; value: `-e` `-m`
 *     `--max-count` `-A` `--after-context` `-B` `--before-context` `-C`
 *     `--context` `--max-depth`. (`-O`, `--open-files-in-pager`, `-f`,
 *     `--no-index`, `--textconv` and `--ext-grep` are not listed.) Its
 *     operands (pattern, revision, pathspecs) are not judged: git refuses a
 *     pathspec outside the repository.
 *   - `git ls-files` — `git` directly followed by `ls-files`, no global option
 *     between. No-value: `-c` `--cached` `-d` `--deleted` `-o` `--others` `-i`
 *     `--ignored` `-s` `--stage` `-u` `--unmerged` `-k` `--killed` `-t` `-v`
 *     `-z` `--directory` `--no-empty-directory` `--exclude-standard`
 *     `--full-name` `--error-unmatch` `--eol` `--deduplicate`; value: `-x`
 *     `--exclude`. (`-m` and `--modified` are not listed: they read the
 *     working tree through a clean filter, which runs a program.) Its operands
 *     are pathspecs, not judged.
 *   - `grep` — no-value: `-n` `--line-number` `-c` `--count` `-l`
 *     `--files-with-matches` `-L` `--files-without-match` `-i` `--ignore-case`
 *     `-w` `--word-regexp` `-x` `--line-regexp` `-v` `--invert-match` `-h`
 *     `--no-filename` `-H` `--with-filename` `-E` `--extended-regexp` `-F`
 *     `--fixed-strings` `-G` `--basic-regexp` `-o` `--only-matching` `-q`
 *     `--quiet` `-s` `--no-messages` `-I`; value: `-e` `--regexp` `-m`
 *     `--max-count` `-A` `--after-context` `-B` `--before-context`. (`-f`,
 *     `-r`, `-R` and `--recursive` are not listed: a recursive grep reads
 *     untracked and ignored files and follows what git never would.) Its
 *     operands: when an `-e` or `--regexp` appears anywhere before `--` —
 *     alone or closing a bundle (`-ne x`) — every operand is a path;
 *     otherwise the first operand is the pattern, not judged, and every other
 *     operand is a path. A path must not open with `/`, hold `..` anywhere, or
 *     have a segment that is `.git` in any ASCII case.
 *   Any other stage 1 — `git` with any other first word (`git log`, `git
 *   show`), `node`, `npx`, `npm`, `sort` — is not run.
 * - **Later stages** read only their stdin: `wc` (`-l` `-w` `-c`), `sort`
 *   (`-n` `-r` `-u`; `-k <n>`, `n` digits; `-t <c>`, `c` one character),
 *   `uniq` (`-c` `-d` `-u`), `head` and `tail` (`-n <N>`, `N` digits; `-<N>`),
 *   each with no operand at all; and `grep`, with stage 1's grep lists, whose
 *   only operand is its pattern — exactly one operand when no `-e` or
 *   `--regexp` is given, none when one is. Any other command is not run.
 *
 * A stage is returned as its words, quotes removed, the command first — the
 * dropped leading words not among them. A not-run reason names the character,
 * word or stage that refused it.
 *
 * Stated limit: a path operand that is a symbolic link leading out of the
 * repository is not caught — the grammar reads text, not the tree.
 *
 * @typedef {import('./types.mjs').ParsedCommand} ParsedCommand
 */

/**
 * @param {string} _text A code span's text, as written.
 * @returns {ParsedCommand}
 */
export default function parseCommand(_text) {
	throw new Error('parseCommand: not implemented');
}
