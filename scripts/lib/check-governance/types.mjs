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
 * @property {'links'|'roster'|'claims'|'headings'|'frontmatter'|'bare-citations'|'not-yet-ruled'|'published-commands'|'quote-source'|'quote-orphaned'|'stub-target'|'canonical-claim'|'positional'|'self-link'|'moved-positional'|'claim-inbound'} check
 *   Reporting check (`moved-positional` and `claim-inbound` are the review
 *   packet's, listed only under `--packet`).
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
 * @typedef {object} Paragraph One paragraph of a parsed document's
 *   fence-blanked lines (`split-paragraphs.mjs` gives the rule).
 * @property {string} text Its lines flattened across their wraps.
 * @property {{ line: number, offset: number }[]} starts Each of its lines, in
 *   order: the 1-based line number, and the offset in `text` where that
 *   line's text begins.
 *
 * @typedef {object} OutlinedDocument A parsed document read for its
 *   pointers (`outline-documents.mjs` gives the rule).
 * @property {string} path Repo-relative path of the corpus file.
 * @property {Section[]} sections One per heading, in order.
 * @property {Block[]} blocks One per paragraph of its lines with each
 *   line-start `>` run blanked, in order.
 *
 * @typedef {object} Section One heading and the lines under it.
 * @property {string} text The heading's text, as the parse lists it.
 * @property {number} level Its count of `#`.
 * @property {number} line 1-based line of the heading.
 * @property {number} end The line of the next heading with as many `#` as
 *   its own or fewer, or one past the last line: the section runs from
 *   `line` up to `end`, its child sections included.
 * @property {number} ownEnd The line of the next heading of any level, or
 *   one past the last line: the section's own text stops at its first child.
 * @property {string} slug Its GitHub slug (`slugger.mjs`), repeats counted.
 * @property {string} prose The texts of its blocks up to `end`, joined by
 *   one space, then normalized as `normalize-prose.mjs` gives it.
 * @property {string} ownProse The same, up to `ownEnd`.
 *
 * @typedef {object} Block One paragraph of an outlined document.
 * @property {'heading'|'row'|'item'|'para'} kind A heading line, a table
 *   row, a list item or any other paragraph.
 * @property {string} text The paragraph's text (`Paragraph.text`).
 * @property {{ line: number, offset: number }[]} starts As `Paragraph.starts`.
 * @property {string} codeBlanked `text` with each line's code spans blanked
 *   (`blank-code-spans.mjs`), the same length.
 * @property {string} prose `text`, normalized as `normalize-prose.mjs` gives
 *   it.
 * @property {string} unquotedProse `text` with every quoted span blanked,
 *   then normalized the same way.
 * @property {number | null} sectionIndex The innermost section holding its
 *   first line, as an index into `sections`; null above the first heading.
 * @property {BlockLink[]} links Its inline links, code spans excluded.
 * @property {QuotedSpan[]} quotedSpans Its straight double-quoted spans, of
 *   any length, code spans excluded (a quote is one of four or more words).
 *
 * @typedef {object} BlockLink An inline `[text](target)` link in a block.
 * @property {string} text The link text as written.
 * @property {string} target
 * @property {number} start Offset of its `[` in the block's `text`.
 * @property {number} end Offset just past its `)`.
 * @property {number} line 1-based line holding its `[`.
 * @property {LinkResolution} resolution
 *
 * @typedef {object} LinkResolution Where a link lands in the corpus.
 * @property {'external'|'out-of-corpus'|'dead-fragment'|'file'|'section'} status
 * @property {string | null} path The repo-relative path it resolves to;
 *   null when external.
 * @property {string | null} fragment The target's fragment, without its
 *   `#`; null when it has none or is external.
 * @property {number | null} sectionIndex Index into that document's
 *   `sections` when `status` is `'section'`; null otherwise.
 *
 * @typedef {object} QuotedSpan A straight double-quoted span in a block.
 * @property {string} text The text between its quote marks.
 * @property {number} start Offset of its opening `"` in the block's `text`.
 * @property {number} end Offset just past its closing `"`.
 * @property {number} line 1-based line holding its opening `"`.
 * @property {number} words Its word count (`count-words.mjs`).
 * @property {string[]} fragments Its pieces between ellipses, normalized,
 *   their edge punctuation dropped — what a source must hold, in order.
 *
 * @typedef {object} CheckerArgs The checker's arguments, `--migration`
 *   aside (`checker-args.mjs` gives the rule).
 * @property {boolean} packet Whether `--packet` was given.
 * @property {string[] | null} paths The paths after `--`; null when none.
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
 * @typedef {object} PublishedCommand A command a changed line publishes in a
 *   code span, the span read across line wraps.
 * @property {string} path
 * @property {number} line 1-based line holding the span's opening backtick.
 * @property {string} text The code span's text, each line break inside it,
 *   with the whitespace around it, read as one space.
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
