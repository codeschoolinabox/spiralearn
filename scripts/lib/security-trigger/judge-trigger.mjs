/**
 * The trigger's Judge phase (scripts/DOCS.md § Security trigger): what a
 * commit changes becomes the trigger result — every reason the change fires
 * the commit's security pass, and every governance document it touches.
 * Pure; it judges shape against the lists, never whether a line is harmful.
 * The lists — the trigger paths and how an entry matches, the agent and skill
 * grant-or-load keys, the governance documents, and the SINK, BUILD and HINT
 * patterns — are scripts/README.md § Security trigger › The lists, read from
 * there, not restated here.
 *
 * Every path comparison — a trigger path, a governance document, an agent
 * definition or skill, the `src/` and `spiralearn/` scopes and the `.mdx`
 * ending — folds ASCII case first: a case-insensitive file system checks out
 * `SCRIPTS/x.mjs` where `scripts/x.mjs` would be.
 *
 * Reasons, one `TriggerReason` each, `line` `null` unless a kind below gives
 * one:
 * - `path` — a changed file (added, modified or deleted) under a trigger path;
 *   one per file, its detail the first entry it matches, in the list's order,
 *   as a glob in the list's own case, never the file's own path (`scripts/**`,
 *   `.claude/commands/**` for any file under `.claude/commands/`,
 *   `.claude/workflows/**` for any file under `.claude/workflows/`,
 *   `.claude/settings*.json`, `package.json`, and `**\/<name>` for an entry
 *   matched at any depth).
 * - `binary` — a changed file git renders binary, whatever its status; detail
 *   `rendered binary`.
 * - `symlink` — a changed file whose `newMode` is `120000`; detail
 *   `symlink to <target>`, the target its first added line's text, cut as a
 *   line's detail is, or `symlink` when it has none (a type change git counts
 *   binary has none).
 * - `submodule` — a changed file whose `newMode` is `160000`; detail
 *   `submodule at <object name>`, the commit it records (`newObject`).
 * - `agent-or-skill-added` — an added agent definition (any `.md` under
 *   `.claude/agents/`, at any depth) or skill (`.claude/skills/<name>/SKILL.md`);
 *   detail `agent definition added` or `skill added`.
 * - `frontmatter` — a modified agent definition or skill, judged from its
 *   frontmatter sides. A side's fenced block runs from a first line that is
 *   exactly `---` to the next line that is exactly `---`, lines split on
 *   `\n`; the harness ends the frontmatter earlier, at the first `---`
 *   anywhere, so a `---` inside the fenced block hides every key after it.
 *   Checked in this order, the first that holds giving the file's one reason
 *   and no key being compared:
 *   1. either side's fenced block holds `---` anywhere on a line — detail
 *      `--- between the frontmatter fences`;
 *   2. either side has no fenced block, or its block makes
 *      `parse(block, { logLevel: 'error' })` (`yaml` 2.8.3; the package's alias
 *      limit) throw — a duplicate key included — or parses to anything but a
 *      mapping — detail `frontmatter does not parse`;
 *   3. either side's parsed frontmatter holds a `<<` key, at any depth —
 *      parsers disagree on whether it merges — detail
 *      `merge key in the frontmatter`. The walk never follows a node twice:
 *      it keeps a set of the nodes it has visited (or walks the document
 *      `parseDocument` builds with `visit`, which does not follow aliases)
 *      and skips a node it has already visited, going on with the rest, so
 *      an alias inside its own anchor (`a: &x` holding `b: *x`, which parses
 *      to a cyclic value) cannot loop, a `<<` beside the cyclic key is still
 *      found, and a `<<` reached through several aliases still gives the one
 *      reason.
 *   Otherwise one reason per grant-or-load key of its kind whose parsed
 *   values differ (compared structurally; a key present on one side only
 *   differs; a pair of nodes, one from each side, met again on the current
 *   comparison path counts as equal — so two values cyclic in the same shape
 *   are equal and the comparison ends — while a node reached again in
 *   another pair, as through a shared alias, is compared again), in the
 *   list's key order, detail the key. Any other key — `name`,
 *   `description` — never fires.
 * - `sink` — an added line of a file under `src/` that SINK matches; `line`
 *   its number, detail its text.
 * - `build` — an added line of an `.mdx` file under `spiralearn/`, at any
 *   depth, that SINK or BUILD matches; `line` its number, detail its text.
 * - `coverage-directive` — an added line of a file under `src/` that HINT
 *   matches; `line` its number, detail its text, then ` — judged as checklist
 *   4's v8 ignore pair item`.
 * A line's text in a detail is cut to its first 200 characters (code points),
 * then `…`, when it is longer. A pattern is matched as a regular expression
 * with the `s` flag against the added line's whole text — its `+` marker
 * already gone, so SINK's `^` matches at the text's start where grep's
 * matched after the marker, and `.` matches any character of the line, as
 * grep's does.
 *
 * Order: files in listing order; within a file, `path`, `binary`, `symlink`,
 * `submodule`, `agent-or-skill-added`, `frontmatter`, then its added lines in line order,
 * each line's `sink` before its `coverage-directive`.
 *
 * Governance documents: every changed path — added, modified or deleted —
 * that the lists name a governance document (every path inside a `.claude/`
 * folder among them — the root's or a nested one, `docs/.claude/rules/x.md` —
 * at any depth, a trigger path there included: `.claude/workflows/x.mjs` is a
 * `path` reason and a governance document both), in listing order, whether or
 * not a reason fires. A nested `.claude/` folder matches no trigger path and
 * no agent or skill reason: those match the root's alone.
 *
 * Imports `yaml` (pinned in package.json).
 *
 * @typedef {import('./types.mjs').Change} Change
 * @typedef {import('./types.mjs').TriggerResult} TriggerResult
 */

/**
 * @param {Change} _change
 * @returns {TriggerResult}
 * @throws {Error} When a modified agent definition or skill has no
 *   frontmatter sides in the change, or a side it must have is `null`.
 */
export default function judgeTrigger(_change) {
	throw new Error('judgeTrigger: not implemented');
}
