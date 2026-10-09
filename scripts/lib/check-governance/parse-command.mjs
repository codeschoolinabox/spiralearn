/**
 * The runnable grammar (scripts/README.md § Recognition rules — published
 * commands): reads a published command's text into the stages of a pipeline
 * the runner may spawn, argv by argv, or the reason it is not run. Pure. It
 * tokenizes the text, splits it into stages, applies the whole-command rules
 * below, and hands each stage to `judgeStage` (`./judge-stage.mjs`, the
 * per-stage rules: commands, options read left to right, operands) — the
 * first stage at `'first'`, every other at `'later'`.
 *
 * - **Control characters** — a text holding any `\p{Cc}` character anywhere,
 *   quoted or not (NUL, tab, newline, ESC included), is not run.
 * - **Words** — POSIX quoting: inside `'…'` every character is literal; inside
 *   `"…"` a `\` escapes `"` or `\` and is literal before anything else;
 *   outside quotes a `\` makes the next character literal, as if quoted;
 *   spaces outside quotes separate words, and quoted pieces join the word
 *   around them (`''` is an empty word). An unclosed quote, or a `\` ending the
 *   text, is not run. A stage's words reach `judgeStage` with their quotes
 *   removed: `'-O'`, `-'O'echo` and `"--open-files-in-pager=echo"` are judged
 *   as the options they spell.
 * - **Not run, anywhere** — any of `;`, `&`, `>`, `<`, `(`, `)`, `$`, a
 *   backtick, `*`, `?`, `[`, `{`, `}`, `~`, `#` outside quotes, or a `$` or a
 *   backtick inside double quotes, escaped or not. Inside single quotes all of
 *   them are literal: `git grep '$(x)'` searches for the text `$(x)`.
 * - **Stages** — split on each `|` outside quotes; an empty stage, or more than
 *   5 stages, is not run.
 * - **The leading words** — the exact words `env -i LC_ALL=C PATH=/usr/bin:/bin`
 *   opening the command are dropped (the runner gives every stage its own
 *   environment); any other leading `NAME=value` word is not run.
 * - **Each stage** — `judgeStage(stage, position)`; the first stage it refuses
 *   makes the command not run, with that refusal as its reason. A plain
 *   `grep` at the first stage is one such refusal ("a plain grep reads
 *   untracked and ignored files"): stage 1 is `git grep` or `git ls-files`.
 *
 * A stage is returned as its words, quotes removed, the command first — the
 * dropped leading words not among them. A not-run reason names the character,
 * word or stage that refused it.
 *
 * No stage reads a file outside the repository but in one case: stage 1 is
 * git, whose pathspecs stay inside it and which never reads through a tracked
 * symbolic link, but does read through a tracked directory that the working
 * tree has replaced by a symbolic link (both measured, git 2.39.5) — a stated
 * limit, scripts/README.md § Recognition rules — published commands; later
 * stages read only their stdin.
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
