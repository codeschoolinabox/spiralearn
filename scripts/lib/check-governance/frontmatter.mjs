/**
 * The frontmatter check (scripts/README.md § Scope of each check): every
 * agent definition (every `.md` file under `.claude/agents/`, at any depth,
 * since a nested one loads) and every skill (`.claude/skills/<name>/SKILL.md`,
 * one folder deep) must hand the harness a frontmatter it reads the way YAML
 * does. Any other document is not judged. It reads the raw text — not the
 * fence-blanked lines — because a code fence inside a frontmatter is still
 * frontmatter to the harness.
 *
 * - **The fenced block** runs from a first line that is exactly `---` to the
 *   next line that is exactly `---`; the lines between are the block. The
 *   harness ends the frontmatter earlier, at the first `---` it meets anywhere,
 *   which is why a `---` inside the fenced block is a finding.
 * - A skill with no fenced block — no opening line, or one never closed — is
 *   one error. An agent definition with no fenced block is left to the roster
 *   (directly under `.claude/agents/`, malformed; below it, an error of its
 *   own).
 * - Each line of the block holding `---` anywhere — `description: a---b`
 *   included — is an error at that line: the harness drops every key after
 *   it, so a `tools:` or `model:` below would be lost, failing open. These are
 *   judged before the block is parsed, and whether or not it parses.
 * - The block is parsed with `parse(block, { logLevel: 'error' })` from the
 *   `yaml` package (2.8.3, pinned exact in devDependencies, the only import the
 *   implementation adds) — never `logLevel: 'silent'`, which swallows errors
 *   such as a duplicate key; at `'error'` it throws on every error and writes
 *   no warning. Any throw — a syntax error, a repeated key, an alias count past
 *   the package's default limit of 100 — is one error, "does not parse", its
 *   reason the first line of the thrown message; nothing more is judged in that
 *   document.
 * - A mapping at any depth of the parsed block holding the key `<<` is one
 *   error, however many places reach it: YAML readers disagree on whether it
 *   merges, so the harness may read keys the checker does not see. The walk
 *   keeps a set of the objects it has visited and skips one it has already
 *   visited, going on with the rest, because an alias makes the parsed value
 *   share an object between places, or contain itself (`a: &x` with `b: *x`
 *   under it) — so an alias inside its own anchor cannot loop, a `<<` beside
 *   the cyclic key is still found, and a `<<` reached through several aliases
 *   still gives the one error; a walk without the set would report a shared
 *   `<<` twice, or never end.
 * - A parsed block whose `name` is not a string is one error, and one whose
 *   `description` is not a string is another — a number, a list, `null` (the
 *   key with nothing after it) or no such key, or a block that is not a
 *   mapping at all. A folded value (the key, then indented lines) is a string.
 *
 * Every finding is an `error` with the check `frontmatter`, attributed to the
 * document; a `---` finding carries its line and every other one is
 * whole-document (`line: null`), its message naming the cause — `name` or
 * `description` named in its own. Documents keep their given order; within
 * one, the `---` findings come first in line order, then the parse, `<<`,
 * `name` and `description` findings, in that order.
 *
 * @typedef {import('./types.mjs').CorpusDocument} CorpusDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {CorpusDocument[]} _documents The corpus documents, raw.
 * @returns {Finding[]}
 */
export default function checkFrontmatter(_documents) {
	throw new Error('checkFrontmatter: not implemented');
}
