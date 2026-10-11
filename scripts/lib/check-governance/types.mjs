/**
 * Single typedef home for the governance checker's bounded context (see
 * scripts/DOCS.md). Checks reference these via
 * `@typedef {import('./types.mjs').Finding} Finding` — never redeclare.
 *
 * @typedef {object} CorpusDocument
 * @property {string} path Repo-relative path of a corpus file.
 * @property {string} content Full file text.
 *
 * @typedef {object} ParsedDocument
 * @property {string} path Repo-relative path of the corpus file.
 * @property {string[]} lines File lines with fenced-block lines BLANKED in
 *   place — indices match the file on disk exactly.
 * @property {{ text: string, line: number }[]} headings
 * @property {{ text: string, target: string, line: number }[]} links Inline
 *   `[text](target)` links only.
 * @property {{ text: string, line: number }[]} tokens Single-line inline-code
 *   spans.
 * @property {ExtractedTerm[]} terms The term-extraction core's output for
 *   this document.
 *
 * @typedef {object} RepoSnapshot Plain data (no live resolvers) — the
 *   Resolve phase materializes it for exactly the targets Parse found;
 *   checks never touch fs/git/package.json.
 * @property {string[]} npmScripts Script names from package.json.
 * @property {string[]} binTools Entries of node_modules/.bin.
 * @property {Set<string>} existingPaths Repo-relative referenced paths that
 *   exist on disk (globs count as existing when they match at least one
 *   file).
 * @property {Record<string, string[] | null>} headingsByPath Headings of
 *   each referenced markdown target (null = unreadable or not markdown).
 * @property {Set<string>} matchingGlobs Referenced glob tokens that match at
 *   least one file (a glob matching nothing follows the path rules).
 * @property {Set<string>} ignoredPaths Referenced paths that are missing AND
 *   gitignored — machine-generated artifacts that exist per-machine, never
 *   in the tree; a claim on one downgrades to advisory (named class).
 *
 * @typedef {'error'|'advisory'} Severity `error` sets exit 1; `advisory`
 *   never affects the exit code.
 *
 * @typedef {object} Finding
 * @property {string} path Corpus file the finding is in, or
 *   `.claude/agents/reviewer.md` when the roster reports it missing.
 * @property {number|null} line 1-based line number; null only for
 *   whole-document findings (unreadable file, a malformed agent frontmatter, a
 *   file below `.claude/agents/`, a missing reviewer, a frontmatter that is
 *   absent, does not parse, holds a `<<` merge key, or whose `name` or
 *   `description` is not text).
 * @property {'links'|'roster'|'claims'|'headings'|'frontmatter'|'bare-citations'|'not-yet-ruled'|'published-commands'} check
 *   Reporting check.
 * @property {Severity} severity
 * @property {string} message Human-readable description naming the offending
 *   token and what was expected — or, for an advisory that judges nothing,
 *   what it lists and the check the author owes. The report prints it, and
 *   the path, escaped.
 *
 * @typedef {Record<string, number[]>} ChangedLines The lines a change adds or
 *   edits — the shared unified-diff reading's added lines
 *   (`../shared/parse-unified-diff.mjs`), of the working-tree diff against
 *   `HEAD` — by repo-relative corpus path: each path's 1-based line
 *   numbers on the working-tree side, ascending. An untracked corpus document
 *   has every one of its lines; a path the change does not touch is absent.
 *
 * @typedef {object} BareCitation One `§ <cited text>` on a changed line,
 *   outside code spans, links and double quotes.
 * @property {string} path The citing corpus file.
 * @property {number} line 1-based line holding the `§`.
 * @property {string} citedText The text after the `§` and its space,
 *   flattened across wraps, up to its terminator — trimmed.
 * @property {string | null} citedPath The file the citation names: the file
 *   its sentence names before it, or the citing file itself when the sentence
 *   names none; `null` when a possessive leaves it undetermined.
 * @property {'reference' | 'fallback'} citedBy `'fallback'` when the sentence
 *   names no file and holds no possessive before the `§`, so the citing file
 *   stands in; `'reference'` otherwise — a file reference chose `citedPath`,
 *   the citing file's own name included, or a possessive left it `null`.
 *
 * @typedef {'first' | 'later'} StagePosition Where a stage sits in its
 *   pipeline: the first stage, or one reading the stage before it.
 *
 * @typedef {{ stages: string[][] } | { notRun: string }} ParsedCommand A
 *   published command read by the runnable grammar: its pipeline's stages,
 *   each an argv, or the reason it is not run.
 *
 * @typedef {object} PublishedCommand A command a changed line publishes in a
 *   code span, the span read across line wraps.
 * @property {string} path
 * @property {number} line 1-based line holding the span's opening backtick.
 * @property {string} text The code span's text, each line break inside it,
 *   with the whitespace around it, read as one space.
 * @property {ParsedCommand} parsed
 *
 * @typedef {object} CommandRun What running a published command's stages
 *   gave.
 * @property {(number | null)[]} exitCodes One per stage that ran, in order;
 *   `null` for a stage killed past its time, cut at its output cap, or ended
 *   by a signal.
 * @property {number | null} lineCount Lines the last stage printed; `null`
 *   when the output was cut or a stage was killed or ended by a signal.
 * @property {string[]} firstLines The first 5 lines the last stage printed,
 *   each cut to 200 characters.
 * @property {boolean} truncated A stage printed past 1 MiB and was cut there.
 *
 * @typedef {object} Claim
 * @property {string} path
 * @property {number} line
 * @property {'npm-script'|'npx-tool'|'path'|'git-verb'} kind
 * @property {string} token The backticked text as written. Claims are purely
 *   descriptive — the claims check derives severity from kind and prefix.
 *
 * @typedef {object} ExtractedTerm
 * @property {'heading'|'bold'|'token'|'mermaid-node'} kind
 * @property {string} term The extracted text.
 * @property {number} line 1-based line in the source document.
 * @property {string} sourcePath Document the term came from.
 */

export {};
