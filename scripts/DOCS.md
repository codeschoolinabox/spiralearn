# Scripts — architecture

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Shared leaves

Bounded context: the two pure steps both the governance checker and the security
trigger need — the escape step every printed line passes through, and the
unified-diff reading that pairs one git diff's raw listing with its patch into
the changed files and their added lines. Not every step two contexts share is a
shared leaf. Ubiquitous language lives in
[README.md § Shared leaves](./README.md#shared-leaves); typedefs live in
`lib/shared/types.mjs` (the single typedef home for this folder — the changed
file and the added line; the security trigger's typedef home names them through
JSDoc imports, never redeclares them). It imports nothing from a context that
imports it. The governance checker and the security trigger import both its
steps, one way. The merge check, the push coverage check, the oracle's worktree
lines, the worktree commands, the provenance check and the prose lint import its
escape step, one way. Its one import is the staged-format checker's parse of
git's raw listing, one way, which imports nothing back.

### Constraints

- Every line passed through the escape step: every character of
  `[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]` prints as
  `\u{<hex>}`, its code point in lowercase hexadecimal with no padding
  (`\u{1b}`, `\u{202e}`) — so a file's text or name cannot move the terminal's
  cursor, reorder what it shows, hide text or end a line.
- The patch pairs with its listing one to one — a type change's two sections
  with its one record, and a stat-only record, which only the governance
  checker's reading of the working tree produces, with none when the next
  section names another path or none is left. A header path that disagrees with
  its record, an `index` line that names other object names than its record's, a
  section left over, any other record left without one, a hunk that ends before
  its counts or runs past them, or text outside any section fails closed: a
  patch it cannot pair never reads as a smaller change, and a file re-staged
  between the git calls never pairs one content with another's record.
- A hunk is read by its header's counts, never by a line's look: an added line
  whose text opens with `++` and a space is an added line.

## Governance checker

Bounded context: the governance corpus and its truthfulness. Ubiquitous language
and corpus definition live in [README.md](./README.md); typedefs live in
`lib/check-governance/types.mjs` (the single typedef home for this bounded
context — checks reference them via JSDoc imports, never redeclare them). The
unified-diff reading the changed lines come through, and the escape step, are
the shared leaves' ([§ Shared leaves](#shared-leaves)), imported one way.

### Phases

1. **Load** — the thin entry reads the working-tree corpus and the corpus at
   `HEAD` (the baseline for the headings comparison, quote-orphaned and the
   review packet). A corpus path that cannot be read, a corpus glob that matches
   nothing, or a failed `HEAD` read is an error (exit 1) — never a silent skip.
   It also reads the changed lines: git's plumbing diff of the working tree
   against `HEAD` over the corpus paths, or over the paths given after `--` — a
   raw listing and a zero-context patch of the same command — through the
   unified-diff reading in `lib/shared/`, plus every line of each untracked
   corpus document git lists. A failed diff read is an error (exit 1); a
   document whose file was rewritten unchanged has no changed line.
2. **Parse** — one shared implementation reduces each document to a parsed
   document: fenced code blocks are BLANKED IN PLACE (line numbering is
   preserved end-to-end — every reported line refers to the file as it exists on
   disk), inline code spans are matched within a single line only, then
   headings, links, backticked tokens, and the extracted terms are pulled out.
   This discipline is a constraint, not a preference: a naive multi-line
   backtick-pair scan swallows whole regions and reports zero findings on a
   corpus with a known defect — blind-but-green, the worst failure mode a
   checker can have.
3. **Resolve** — the entry collects every target the parsed documents reference
   (link targets, path-like claim tokens) and materializes the repo snapshot as
   PLAIN DATA: npm script names, `node_modules/.bin` tool names, the set of
   referenced paths that exist, and the headings of referenced markdown targets.
   A referenced `.js`/`.jsx` path exists when its `.ts`/`.tsx` sibling does —
   the repo's NodeNext import convention writes `.js` specifiers for `.ts`
   sources. It also makes the two listings, both pure, from the parsed documents
   and the changed lines: the bare citations, each with its cited file, and the
   published commands. And it outlines the parsed documents and the baseline's,
   both pure: their sections and blocks, each link resolved against its own
   corpus, each quoted span. Load and Resolve are the ONLY phases that touch the
   filesystem, git, `package.json`, or a process.
4. **Check** — each check (links, roster, claims, headings) maps parsed
   documents plus the snapshot to findings (the headings check consumes the
   baseline corpus instead of the snapshot — its second input is documents, not
   facts). The frontmatter check reads the documents raw; the bare-citations
   check reads the bare citations plus the cited files' headings; the
   not-yet-ruled check reads parsed HUMANS.md plus its changed lines; the
   published-commands check reads the listed commands, and runs none. The
   stale-pointer checks — quote-source, quote-orphaned, stub-target,
   canonical-claim, positional, self-link — read the outlined documents,
   quote-orphaned the baseline's beside them; only under `--packet`, the review
   packet's two listings read both and judge nothing. Checks are pure: same
   input, same findings; they never import fs/git/process — all ground truth
   arrives as the snapshot's data, the baseline corpus, the changed lines, the
   listings, or the outlined documents.
5. **Report** — findings merge and print grouped by document, in corpus order
   then line order, every path and message escaped; any error-severity finding
   sets exit 1, advisories never do.

### Data flow

```mermaid
flowchart TD
    A[corpus paths] -->|read working tree| B[documents]
    A -->|read at HEAD| H[baseline documents]
    A -->|diff working tree against HEAD, plus untracked documents whole| L[changed lines]
    B -->|shared parse: blank fences, extract| C[parsed documents]
    H -->|shared parse: keep heading terms| I[baseline terms]
    C -->|collect referenced targets| R[repo snapshot]
    R -->|ground truth consulted by checks| D
    C -->|links check| D[findings]
    C -->|roster check| D
    B -->|frontmatter check, raw text| D
    C -->|claims check| D
    C -->|term presence diff vs baseline| D
    I -->|term presence diff vs baseline| D
    C -->|find citations on changed lines| BC[bare citations, each with its cited file]
    L -->|find citations on changed lines| BC
    BC -->|bare-citations check| D
    C -->|headings of the cited files| D
    C -->|not-yet-ruled check: parsed HUMANS.md| D
    L -->|not-yet-ruled check: its changed lines| D
    C -->|list code-span commands on changed lines| PC[published commands]
    L -->|list code-span commands on changed lines| PC
    PC -->|published-commands check: the listing, none run| D
    C -->|outline: blocks, sections, links resolved, quoted spans| O[outlined documents]
    H -->|shared parse, then outline| BO[baseline outlined]
    O -->|quote-source, stub-target, canonical-claim, positional, self-link| D
    O -->|quote-orphaned: a source lost since the baseline| D
    BO -->|quote-orphaned: a source lost since the baseline| D
    O -->|only under --packet: moved-positional, claim-inbound| D
    BO -->|only under --packet: moved-positional, claim-inbound| D
    D -->|merge, group by document, escape| E[report]
    E -->|any error severity| F[exit 1]
    E -->|advisories only, or clean| G[exit 0]
```

The headings check IS a term presence diff — the same term-extraction core the
migration mode uses, aimed at `HEAD` as the source and the working corpus as the
destination set, FILTERED to heading-kind terms, reporting advisories.

### Migration loss-lister mode

`--migration` is a second entry mode over the same term-extraction core: the
source document is read at a git ref, destinations from the working tree, and
every extracted term present in the source and absent from every destination is
listed as a candidate loss. It judges nothing and exits 0 on every SUCCESSFUL
run — the list is input to a human-authored task inventory, not a verdict.
Operational failures (unresolvable ref, unreadable source or destination) fail
loudly, nonzero.

```mermaid
flowchart TD
    S[source document at git ref] -->|term extraction| T[source terms]
    W[destination documents, working tree] -->|term extraction| U[destination terms]
    T -->|presence diff| V[candidate losses]
    U -->|presence diff| V
    V --> X[list on stdout, exit 0]
```

### Constraints

- Checks are pure functions over parsed documents (raw documents, for the
  frontmatter check; outlined documents, for the stale-pointer checks) plus the
  snapshot, the changed lines or the listings — Load and Resolve (the entry) own
  all ground-truth access (fs, git, `package.json`, `node_modules/.bin`,
  processes); the snapshot, the changed lines, the listings and the outlined
  documents are plain data (no live resolvers — a link's resolution names a path
  and a section index, never an object), so fixtures are literals and checks
  judge without looking anything up.
- The changed lines come from git's plumbing, never its porcelain, because a
  porcelain diff's configuration — an external diff, a text filter, rename
  detection, colour, other path prefixes — can reshape a patch: the raw listing
  `git --literal-pathspecs diff-index --raw -z --no-renames HEAD -- <paths>` and
  the patch
  `git --literal-pathspecs diff-index -p -U0 --full-index --no-color --no-ext-diff --no-textconv --no-renames --src-prefix=a/ --dst-prefix=b/ --submodule=short HEAD -- <paths>`,
  each section matched to its listing record in order — by its `index` line's
  object names, which `--full-index` prints whole — plus
  `git --literal-pathspecs ls-files --others --exclude-standard -- <paths>` for
  the untracked corpus documents. Literal pathspecs, because a corpus path or a
  given path is a path, never a pattern: a name holding `*` or a leading `:`
  would otherwise widen the diff. A listing record with no patch section — a
  file rewritten unchanged, which the non-cached plumbing lists by its stat
  alone — has no changed line and is no failure.
- Every git call the entry makes runs as
  `git --no-replace-objects -c core.fsmonitor=false …`, so a repository's
  configured file-system monitor never runs, and no local replace ref swaps the
  commit, tree or blob a read at `HEAD` sees — without it, `cat-file`, `ls-tree`
  and the patch read a replacement while `rev-parse` still names the original
  commit, and a replaced blob's patch pairs its original `index` line with the
  replacement's lines, which the unified-diff reading's pairing cannot catch;
  `ls-files` and `check-ignore` read no object and are unchanged by it
  (measured, git 2.39.5). Its output is read whole (`maxBuffer: Infinity`), so a
  corpus-wide reflow's patch, or a large document at `HEAD`, never overflows the
  read into a false exit 1. `git check-ignore` refuses `--literal-pathspecs`
  (measured, git 2.39.5: "pathspec magic not supported by this command"), so
  each path goes to its stdin prefixed `./` and comes back with the prefix
  stripped: a missing-path candidate whose first character is a colon is then a
  path, where read bare it is pathspec magic and git's fatal error ends the
  whole run (measured on the entry at `HEAD`).
- The Resolve phase checks a candidate on disk only when it stays inside the
  repository — not absolute, and no `..` step climbing above the top level — and
  has no symbolic link among its leading folders; it asks `git check-ignore`
  about a missing one only when the candidate also matches the claims check's
  path charset (`PATH_CHARSET`, `lib/check-governance/path-charset.mjs`, which
  the claims check imports). A candidate outside those bounds is neither read
  nor asked, so it reads as missing and not ignored; for a token climbing above
  the top level, its document-resolved form, which stops at the top level,
  stands for it. Git exits 128 on a path outside the repository ("is outside
  repository") and on one beyond a symbolic link ("is beyond a symbolic link"),
  which ends the whole run (measured, git 2.39.5, on the entry at `HEAD`); and
  the existence check would otherwise read outside the repository. The charset
  bounds only what git is asked — a NUL in a name splits `check-ignore`'s `-z`
  record in two (measured, git 2.39.5), and only the claims check, which reads
  the charset's tokens alone, reads what git answers. The file system reads a
  name holding `+`, `%` or a leading `:` as written, so a link to an existing
  `a+b.md` is not dead, and one holding a NUL reads as missing (measured, node
  22.18.0 on macOS: `existsSync` false, the reads throwing). A name outside
  ASCII was measured on APFS only, which opens a file by either Unicode
  normalization — a stated restriction, not a silent one.
- The working-tree side of the patch passes through git's conversion, so a clean
  filter that a committed `.gitattributes` names runs; its program comes only
  from the git config of whoever runs the checker — a commit can name a filter,
  never define one — as on every `git status` (measured, git 2.39.5).
- The changed-line checks (bare-citations, not-yet-ruled, published-commands)
  are blind on a clean checkout: CI has no changed line, so they never run
  there. They guard the author's change before it is committed. Without
  `-- <path>`, the changed lines are every uncommitted change in the working
  tree — in a shared tree, a peer's too — so the published-commands check lists
  a peer's published commands as well as the author's.
- The claims recognition contract (which tokens are claims, how each class is
  classified, the named skip classes) lives in
  [README.md § Scope of each check](./README.md#scope-of-each-check) — the
  claims check implements it verbatim.
- One parse, one term-extraction implementation — shared by every check and by
  `--migration` — and one paragraph split, shared by the two listings and the
  outline; one place to fix false negatives.
- The stale-pointer checks judge the whole corpus, never the changed lines only:
  a pointer goes stale when the text it points at moves or changes, not when its
  own line does. So quote-source, an error, fails CI wherever a quote has lost
  its cited section, and a peer's move in a shared tree can raise one in an
  author's run. quote-orphaned reads a source lost between `HEAD` and the
  working tree, so on a clean checkout it reports nothing; `-- <path>` limits
  neither it nor the review packet, which read the whole working corpus against
  `HEAD`, a peer's change included.
- Where a quote's source, a stub's target or a home claim's place is looked for,
  only the corpus is searched, never `src/` or another document outside it:
  content trees hold, as they stand, phrases a governance quote has lost
  ("Written prospectively in Phase 0." in a `src/` `DOCS.md`), so a wider search
  would hide the loss.
- The arguments: `--migration` as the first argument selects the loss-lister;
  otherwise only `--packet`, once, and `-- <path>…` are read
  (`lib/check-governance/checker-args.mjs`), and any other argument before `--`
  fails closed — exit 1, its cause escaped — so a mistyped flag never runs the
  checker without it.
- Fence blanking preserves line numbering end-to-end; inline code spans never
  span lines.
- **Slug contract** (links check): lowercase; drop every character outside
  letters, digits, spaces, and hyphens (`™`, backticks, and dots included); each
  space becomes one hyphen with runs preserved; the nth repeat of a heading
  gains `-{n-1}`. Anchor fixtures: `Vibetoading and Frogramming — house terms` →
  `vibetoading-and-frogramming--house-terms`; `Always Works™ Reality Check` →
  `always-works-reality-check`; ``7. No `this` Keyword`` → `7-no-this-keyword`;
  a second `Data flow` heading → `data-flow-1`.
- Only inline `[text](target)` links are checked; reference-style,
  angle-bracket, and titled links are out of reach (none exist in the corpus
  today) — a stated restriction, not a silent one.
- The roster check fails closed: a corpus with no `.claude/agents/reviewer.md`
  is an error (exit 1), never a pass — without it the pin assertion would pass
  vacuously, and a review spawned on the `reviewer` would run on an agent
  nothing checks. It reads every `.md` file under `.claude/agents/`; a file in a
  folder below them is an error, whole-document — the harness loads it as an
  agent — and the roster reads its frontmatter no further. Every finding
  attributes to the agent file. A frontmatter is malformed — a whole-document
  error — unless it is a closed `---` block opening the file, with no blank
  line, no indented first line, no line-break character but the newline (a
  carriage return, U+0085, U+2028 and U+2029 each break a line for a YAML
  reader), no unindented key that repeats and no indented line under `name:`,
  whose every unindented line is a plain `key:` line (a key of letters, digits,
  `-` or `_`, then a colon and a space or the line's end), one of them `name:`:
  that closes the shapes YAML reads as a key and a line reader would miss (a
  quoted key, a space before the colon, an explicit `?` key, a merge key, a
  comment line, a key after another line-break character), the ones a reader
  resolves its own way (a repeated key), and a name the harness would join to
  the indented line under it. The malformed message names every one of those
  causes. A value is the text after a `key:` and its space, with trailing spaces
  and tabs trimmed — no other character, so a trailing no-break space stays —
  and is never unquoted. A `name` and its file stem must each match
  `^[a-z0-9][a-z0-9-]*$` and be equal — the harness looks a name up case-blind
  and strips its quotes, so only that shape gives one agent one name — else one
  error at the name line naming each cause; a reviewer `model:` that is anything
  but the one line `model: inherit`, with no indented line under it, is an error
  at the model line: an empty value, a value on the next line (`inherit`
  included), `inherit` with a line under it and a quoted `"inherit"` included.
  Model pins on other agents are not the check's business. Fenced lines arrive
  blanked, so a frontmatter holding a code fence reads as one with blank lines,
  and is malformed. DEV.md is not read.
- The frontmatter check reads the raw text, not the fence-blanked lines: a code
  fence inside a frontmatter is still frontmatter to the harness. It parses the
  fenced block with the `yaml` package, pinned exact (2.8.3) in devDependencies,
  as `parse(block, { logLevel: 'error' })` — never `logLevel: 'silent'`, which
  swallows errors such as a duplicate key; at `'error'` it throws on every error
  and writes no warning to stderr, where a warning would print the file's raw
  text unescaped. Any throw — a syntax error, a repeated key, an alias count
  past the package's default limit of 100 — is the one "does not parse" error,
  its reason the first line of the thrown message. It judges a `---` on a line
  before it parses, because the harness cuts there whatever YAML would read, and
  a `<<` merge key at any depth, because YAML readers disagree on whether it
  merges — reported once, the walk skipping an object it has already entered and
  going on with the rest, because an alias can make the parsed value share an
  object or contain itself.
- Bare citations are judged on changed lines only, so an untouched document
  never gates on prose written before the check; a citation whose file the
  sentence leaves undetermined, or that falls back on the citing file, is
  advisory, never an error — a false error on a real line blocks correct work,
  and the advisory still sends the author to look. The citing file named
  explicitly is a reference like any other, and its missing heading an error.
  Each heading is cut where a cited text would end before the two are compared,
  so a cited text running on into its sentence ("Phase 1 with its step 9") still
  meets the heading it opens with ("Phase 1: TDD Implementation").
- Every line the checker prints passes through the one escape step
  ([§ Shared leaves](#shared-leaves)), so a file's text or name cannot move the
  terminal's cursor, reorder what it shows, hide text or end a line. There are
  two print sites: the report, for every finding's path and message, and the
  entry's own lines — each `--migration` candidate loss and each fail-closed
  cause it prints before it exits.
- A published command's text is a document's text, a peer's included, and
  untrusted: the checker carries it only as data, escaped where it prints, and
  the governance-advisory hook relays its advisory into an agent's context, so
  the advisory never asks its reader to run it unconditionally — only by hand,
  and only a read-only command that is the evidence for a claim. Two stated
  limits: the advisory's backtick quoting can be closed early by a backtick in
  the text it quotes; and its "read-only" does not carry the sweep's full rule
  for a command that is not run — a fetch that writes nothing, or an option that
  starts another program, among what that rule excludes
  ([`adversarial-review` § Before a review spawns](../.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns)).
- Zero silent suppressions: every skip class (http links, root-relative
  Docusaurus routes, non-path link targets, content-tree advisory paths, claims
  in `.claude/skills/**` documents, placeholder/home-path/matching-glob tokens,
  bare citations inside a link, a code span or double quotes and one-capital
  cited texts, documents neither agent nor skill in frontmatter, one-word code
  spans in the published-command listing; in the stale-pointer checks, a link
  that leaves the corpus or names a dead fragment — the links check's — a quote
  inside the section it cites, a stub link inside a contents section or a block
  that says it forwards, a home claim whose link names a whole document rather
  than a section, or whose phrase names no heading or more than one, a link in a
  heading line or outside citation position in self-link; in the review packet,
  a sentence under eight words and a claim from inside the section it claims
  about) is named in the check that skips it.
- `RepoSnapshot.existingPaths` is deliberately a `Set`: the snapshot is
  single-process, never serialized across a boundary, and never frozen by helper
  — "plain data" means no live resolvers, not JSON-primitives-only.
- The slugger handles plain-text headings only — emphasis markers, inline links,
  and HTML inside heading text are out of reach (no corpus heading contains them
  today); a stated restriction, not a silent one.
- Only backtick fences are tracked, with CommonMark run-length nesting (a
  shorter fence inside a longer one is content); indented (4-space) code blocks
  and tilde fences are out of reach (none exist in the corpus today) — a stated
  restriction, not a silent one.
- A backslash-escaped backtick reads as a backtick wherever the checker reads
  code spans — the parse, the bare-citation finder and the published-command
  listing — so a span after one can be missed; a stated restriction, not a
  silent one.
- The stale-pointer checks' stated restrictions, not silent ones: only straight
  double quotes are read as quotes; a block blanks a line-start `>` where a
  paragraph keeps it; a link whose text wraps across lines is read by these
  checks and not by the links check, which reads single-line links; a quote is
  joined to a link only through connecting words, so one attributed in looser
  prose is not judged; a "below" or "above" is judged only after a link to a
  section of the same document or a named table row; a self-link written as a
  noun in its sentence is not reported; and the governance-advisory hook relays
  the edited document's findings, while a stale pointer is reported on the
  document that points.
- Glob handling covers `*`, `**`, and `?` only; brace-alternation tokens
  (`*.{ts,tsx}` forms) fall outside the path charset and are ignored by the
  claims check — a stated restriction, not a silent one (one such token exists
  in the corpus today, in DEV.md's module-boundary prose).
- Glob-token existence (`matchingGlobs`) is answered against `git ls-files` —
  tracked files only, unlike plain-path existence which is filesystem truth. A
  glob claim satisfied only by an untracked working-tree file reads as broken
  until staged — a stated restriction, not a silent one.
- Severity is two-valued: `error` gates, `advisory` never does.
- A finding's line is `null` only for whole-document findings (unreadable file,
  a malformed agent frontmatter, a file below `.claude/agents/`, a missing
  reviewer, a frontmatter that is absent, does not parse, holds a `<<` merge
  key, or whose `name` or `description` is not text).
- The corpus walk follows no symbolic link to a directory (a directory entry
  that is a link reads as no directory), so a corpus folder reached only through
  one is out of reach — a stated restriction, not a silent one.
- All phases are synchronous; each git call Load and Resolve make is waited for
  before the next.
- The checker reads no test results and no lint results — the workflow mandates
  red phases, so a gate on them would fire on correct work.
- No `tools:` assertions in the roster check — reviewer toolsets are harness
  territory, measured by the harness-probe agent, never asserted by a checker.
- `--migration` splits `<src>@<ref>` on the LAST `@`; a nonexistent destination
  path is a loud error, never an empty-diff pass.
- Code conventions: `scripts/` follows the `conventions` skill's functional
  conventions (named function declarations, no `this`, no mutable closures) and
  the validate-at-boundaries rule of
  [the `conventions` skill's self-review.md](../.claude/skills/conventions/self-review.md),
  with three stated exemptions — no deep-freeze helper (`@utils` is not
  reachable from `scripts/`; outputs stay internal), the shared pure modules
  (the parse, the slugger, the term-extraction core, the paragraph split, the
  outline and its leaves) are exported and tested directly rather than only
  through a consuming check (these are tooling scripts, not product modules, so
  the test-through-the-public-export rule is deliberately relaxed at module
  grain — a check's internal helpers still stay unexported and are tested
  through the check), and each folder's typedefs live in its one `types.mjs`
  rather than in a folder of one-type files
  ([`conventions` § 2. Type Location Convention](../.claude/skills/conventions/codebase-conventions.md#2-type-location-convention)):
  a JSDoc typedef in an `.mjs` file has no `export default` form.

### Out of scope

- Intent judgment — whether governance prose is wise stays with reviewers and
  humans; the checker only verifies that what prose names exists, and that its
  pointers still land on what they claim.
- Style and formatting — the linters own them.
- Measuring repo state (node version, tsc counts, lint counts) — that is the
  measured-facts oracle's job, a separate bounded context (next section).
- When and whether the checker runs (advisory hook, CI, npm invocation) — the
  callers' business, registered at their own gates.
- Fixing — the checker reports; it never edits.
- Running a published command, of any kind — listed, not run; the author runs by
  hand only each one that is the evidence for a claim and read-only.
- Whether a published command is the evidence for a claim, and whether a reading
  in HUMANS.md is the author's own — the author's and the reviewers' reading;
  the checker lists, it does not judge them.
- Which file a citation means when its sentence leaves it undetermined — the
  advisory sends the author to look.
- The stale pointers only a reader can judge — a pronoun or "the rest of the
  sentence" with no antecedent, a link the change dropped, whether a home is
  complete or the right one, a bare "→ DEV.md" — the author's and the
  reviewers'; the review packet points at some and judges none.

## Measured-facts oracle

Bounded context: the numbers governance keeps misquoting, measured live.
Typedefs live in `lib/repo-facts/types.mjs` (the oracle's own single typedef
home — `Measurement` lives here, not in the checker's). The oracle asserts
nothing: every value it prints was produced by a command it ran, at the
timestamp it prints beside that value.

### Phases

1. **Measure** — the thin entry runs each producing command (node and npm
   versions and their `package.json` engines ranges — printing both values and
   where the version falls is measurement, concluding "therefore do Y" would be
   judging and stays out; `tsc --noEmit` count + locations; markdownlint count;
   `HEAD`; foreign dirty files from `git status --porcelain`;
   `git rev-parse --show-toplevel`, `git symbolic-ref -q HEAD`,
   `git worktree list --porcelain -z` and
   `git branch --merged HEAD --format=%(refname)`, each with its exit status and
   stderr) and captures raw output with a timestamp. eslint is deliberately
   absent from the injected path (measured 16–19s). "Slow" is a fixed
   design-time classification — the slow set is exactly the markdownlint
   measurement — never a live runtime threshold: nothing measures a command's
   duration to decide. A slow measurement whose cached value is fresh — and no
   `--refresh` — is read from the cache instead of run: the cached measurement
   joins the set with its ORIGINAL timestamp intact.
2. **Condense** — pure functions reduce raw command output to measurement
   values: tsc output to a count plus locations (a location-less global
   diagnostic still counts), porcelain output to a foreign-dirt line list
   (renames and quoted paths verbatim), a version and its engines range to a
   placement (within, outside, or unparsed and printed as not compared — the
   README's `engines range` glossary entry), and the worktree listing and the
   merged branches to the README's worktree lines, a git exit other than 0 to a
   failure value (`lib/repo-facts/condense-worktrees.mjs`); then to the two
   printed values — `none` for an empty list, each line escaped, a failure
   naming each failing call with its exit and stderr's first line
   (`lib/repo-facts/render-worktree-lines.mjs`).
3. **Persist** — the thin entry writes a freshly-run slow measurement (no spawn
   failure) to the cache whole, under its key `markdownlint`, temp-then-rename.
   A spawn failure is emitted but never persisted; a run whose output holds no
   summary line is cached as that value.
4. **Emit** — the formatter opens with the load-bearing header, verbatim:
   `MEASURED AT <ts>, not asserted — overrides any memory or handoff claim about these numbers.`
   — `<ts>` is the EMISSION time; each measurement block below it carries its
   own label, value, producing command, and the measurement's own timestamp (for
   a cached value, the two differ — the per-measurement timestamp is the honest
   one). Condense owns the shape of a value; Persist owns its durability; Emit
   owns the report's assembly around the values.

### Data flow

```mermaid
flowchart TD
    A[producing commands] --> Z{slow measurement with a fresh cache, no refresh flag?}
    Z -->|yes, read through| K[cache]
    K -->|cached measurement, original timestamp| C[measurements]
    Z -->|no, run and capture with timestamp| B[raw outputs]
    B -->|condense| C
    C -->|write a freshly-run slow measurement, no spawn failure, whole, temp-then-rename| K
    C -->|format under the measured-at header| E[emission on stdout]
```

### Running

- `npm run repo:facts` (default) — measure everything, slow measurements through
  the cache, emit under the header.
- `--session-start` — the same measurement path, invoked by the SessionStart
  registration; identical emission.
- `--refresh` — re-measure eagerly, cache included, then emit.

### Constraints

- **A producing command that fails to run is still its measurement**: the value
  carries the failure evidence (exit status, stderr head) under the same label,
  command, and timestamp — never omitted, never a zero. "This tool cannot run
  here" is itself a measured fact, and precisely the fact this oracle exists to
  inject.
- Pure functions (report assembly, tsc parsing, porcelain condensing, worktree
  condensing and rendering, staleness, engine-range comparison) are exported and
  vitest-tested with injected strings rather than injected runners: pure
  functions over strings need no runner seam at all. No test shells out; the
  thin entry (`repo-facts.mjs`) owns every process/fs/git touch.
- The header line is contract, verbatim, on its own line — downstream skills and
  briefs quote it; changing it breaks them.
- A false zero is the worst failure: a tsc diagnostic without a file(line,col)
  location still increments the count.
- "Slow" is an implementation constant, fixed at design time (Measure, above)
  and never measured at run time; the cache lives at
  `.claude/cache/repo-facts.json`, the one slow measurement's record, written
  whole, temp-then-rename, gitignored; a torn or unparsable cache read counts as
  stale.
- The `format:check` glob includes `**/*.json` and the oracle writes its cache
  to `.claude/cache/repo-facts.json` — the root `.gitignore`'s `.claude/cache/`
  line, honored by prettier's default ignore path, is what keeps the cache out
  of that check. A stated coupling, not an accident.
- The oracle exits nonzero only on its own operational failure — never because a
  measured number is bad (that would be judging).
- All measurements run sequentially, synchronously, single-process — the
  injected path's budget is the sum, which is why eslint is out and the slow
  measurement (markdownlint) reads through the cache.
- **SessionStart reach into spawned subagents is unmeasured** (harness-probe
  covers AGENTS.md reach, not SessionStart) — treated as a hole and baked into
  the fanout skill: orchestrators paste this script's OUTPUT into briefs, never
  a retyped number.
- Windows path shapes are out of reach (no Windows dev/CI platform exists here)
  — a stated restriction, not a silent one.

### Out of scope

- Judging the numbers — the oracle measures; gates and humans judge.
- Governance-corpus truthfulness — the checker's context, above.
- When and whether the oracle runs (the SessionStart registration, briefs, CI) —
  the callers' business, registered at their own gates.
- Remediation — the oracle never fixes what it measures.

## Staged-format checker

Bounded context: whether a commit records only blobs prettier would leave as
they are, judged from the hook index by the checker's one check, the commit-blob
check. Ubiquitous language and boundary live in
[README.md § Staged-format checker](./README.md#staged-format-checker); typedefs
live in `lib/check-staged-format/types.mjs`, which also holds the types the
hook-index reading hands out and the severity its findings report in, since this
module owns that reading.

### Phases

1. **Gate** — the thin entry reads the bypass; when it is set, the checker
   prints one line and passes. From here on anything that stops the checker from
   finishing blocks the commit (fails closed), and prettier is loaded inside
   that boundary, so a missing install reads as the checker's own message rather
   than a module-loader trace.
2. **List** — the hook-index reading asks git, read-only, for the hook index's
   changed paths against the base tree, each with both sides' modes and object
   names; the pure layer parses git's NUL-delimited plumbing output into changed
   paths.
3. **Select** — pure: keep the commit paths whose hook-index mode is a regular
   file. Deleted paths, symlinks and submodules leave here.
4. **Screen** — the entry asks prettier, by path alone, whether each selected
   path is prettier-ignored and whether prettier infers a parser for it. The
   paths that remain are the checked paths; no blob has been read yet.
5. **Read** — the hook-index reading takes each checked path's commit blob from
   the object store by its object name, whole, never from the working tree.
6. **Judge** — the entry asks prettier for each commit blob's format outcome
   under the configuration resolved for its path.
7. **Report** — pure: format outcomes become findings — one `error` per
   unformatted or unparseable path, carrying its fix — and an exit status.

### Data flow

```mermaid
flowchart TD
    A[committing environment] -->|bypass set| P[pass, one line printed]
    A -->|bypass unset| B[hook index against base tree]
    B -->|list, read-only plumbing; a malformed record fails closed| C[changed paths]
    C -->|keep regular files the hook index holds, pure| D[selected commit paths]
    D -->|drop prettier-ignored paths and those prettier infers no parser for, async, path only| F[checked paths]
    F -->|read from the object store, whole| E[commit blobs of checked paths]
    E -->|judge under the configuration resolved per path, async| G[format outcomes]
    G -->|assemble, pure| H[findings]
    H -->|any error| X[blocked, findings printed, exit 1]
    H -->|none| Y[pass, exit 0]
```

Every phase after the Gate fails closed: one that cannot finish blocks the
commit with its cause (exit 1). The diagram draws the data path only.

### Constraints

- Writes nothing — no working-tree file, no index, no stash, no prettier cache —
  and never runs a command that refreshes the index.
- The hook index is the only index read. The working tree is read only for
  prettier's configuration and ignore files; that the commit's own configuration
  does not judge it is a stated restriction.
- Paths are chosen in the pure layer from the listing, never by a git pathspec
  glob: a pathspec environment variable can make a glob match nothing, and a
  checker that saw nothing would pass. A listing record not in git's raw form
  fails closed — a truncated listing never reads as a shorter one.
- A blob or a listing is read whole, whatever its size — never capped or
  truncated; the Screen keeps blobs prettier never judges from being read at
  all.
- The prettier load, the Screen and the Judge are async; the entry awaits every
  judgement inside the fail-closed boundary and sets the exit status only from a
  settled report. Every other phase is synchronous, single-process.
- A parse error in one blob is that path's `unparseable` outcome. A
  configuration that cannot be resolved, or a plugin that cannot load, means the
  checker cannot finish.
- Each blob is judged whole. `unparseable` is an `error`, never read as
  formatted.
- The hook-index reading (the List and Read phases) is owned here.
- The hook-index reading's two git-touching functions are the only non-entry
  code that starts a process; they are exercised by the integration tests in
  `scripts/tests/`, not by the pure-layer tests. No test imports an entry — an
  entry acts when it is loaded.
- Stated restrictions: an amend's base is the commit it replaces, so blobs that
  commit recorded and the amend leaves untouched are not judged again; Windows
  path shapes and git clean/smudge filters are out of reach. Node 20 APIs.

### Out of scope

- Fixing formatting — the committer runs prettier.
- Lint — the per-file checkpoints and `npm run validate` own it.
- Choosing which paths a commit records — the pathspec discipline does.
- The commit message — no hook checks it.
- Who may set the bypass or skip the git hooks — the Git Policy's and the repo
  guard's.
- When the checker runs — husky's registration of the pre-commit and
  pre-merge-commit hooks.

## Security trigger

Bounded context: what fires a commit's security pass, judged from what the
commit changes — staged, or already made — against the lists, and which
governance documents the commit touches. Ubiquitous language, the lists and the
boundary live in [README.md § Security trigger](./README.md#security-trigger);
typedefs live in `lib/security-trigger/types.mjs`, the single typedef home for
this bounded context, which the push coverage check imports one way; the changed
file and the added line it names from `lib/shared/types.mjs`. It uses the
staged-format checker's parse of git's raw listing, and the unified-diff reading
in `lib/shared/` and the escape step ([§ Shared leaves](#shared-leaves)), one
way.

### Phases

1. **Load** — the thin entry reads its arguments: the staged change by default,
   one commit with one `--sha`, only the given paths after `--`; any other
   argument is refused. The reading finds the repository's top level, then asks
   git, read-only and through plumbing only, with the file-system monitor off,
   for the change's raw listing, its patch and its numstat — the same diff run
   three times, against the base tree, or against the commit's one parent (the
   empty tree for a root commit) — and, by the object names the listing records,
   for the frontmatter sides from the object store, whole. A commit is taken
   only by its full object name, resolved to itself as a commit; a merge commit
   is refused, and so is a given path that matches no record. Fails closed from
   here on.
2. **Parse** — pure, through the unified-diff reading in `lib/shared/`
   ([§ Shared leaves](#shared-leaves)): the patch's sections pair with the
   listing's records in order, each section's header paths and `index` line
   checked against its record, and each hunk is read by its header's counts into
   added lines with their new-side line numbers. The result is the changed
   files, each with its new mode and new object. Binary, deleted, mode-only,
   empty and submodule files carry no added lines, and neither does a type
   change with a binary side. The trigger's reading then marks binary every file
   the numstat counts binary, and fails closed where the patch calls binary a
   file the numstat counts, or the numstat calls binary a file with added lines.
3. **Judge** — pure: the changed files and the frontmatter sides, held against
   the lists with ASCII case folded, become the trigger result — the reasons and
   the governance documents, each in listing order.
4. **Report** — the entry prints one line per reason, one per governance
   document and the verdict line, each through the escape step, and sets exit
   status 3 when the trigger fired, 0 when it did not — from the trigger result,
   never from the printed text.

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|refused| X[could not finish, cause printed escaped, exit 1]
    A -->|staged by default, or one commit; optional repo-relative paths| S[change source at the top level]
    S -->|a name that is not one commit, or a merge commit| X
    S -->|plumbing diff, read-only, monitor off, the same diff three times| R[raw listing, patch and numstat]
    R -->|a given path matching no record| X
    R -->|both sides of each changed agent definition and skill, by the listing's object names, from the object store, whole| F[frontmatter sides]
    R -->|pair sections with records, check index lines, read hunks by their counts, mark numstat binaries, pure| C[changed files with new modes, new objects and added lines]
    R -->|does not pair, or patch and numstat disagree| X
    C -->|judge against the lists, ASCII case folded, pure| T[trigger result: reasons and governance documents]
    F -->|parse as YAML, compare grant-or-load keys, pure| T
    T -->|escape every line| L[report lines]
    L -->|at least one reason| Y[trigger fired, exit 3]
    L -->|no reason| Z[trigger not fired, exit 0]
```

Every phase after the arguments are read fails closed: one that cannot finish
prints its cause and exits 1. The diagram draws the data path only.

### Constraints

- Writes nothing — no index, working-tree file, ref or stash — and never runs a
  command that refreshes the index.
- Reads git only: plumbing diffs and the object store, never the working tree
  and never a porcelain diff. The patch is asked for with explicit prefixes,
  whole object names, no external diff, no textconv and no color, so no diff
  configuration reshapes it. Every git call runs with `core.fsmonitor` off, so
  no configured monitor program runs; with replace refs ignored, so no local
  replace ref swaps a commit's content after its name is checked; and at the
  repository's top level, so paths are repo-relative wherever the trigger is run
  from. The three diff calls never ignore a submodule, so a `.gitmodules` entry
  with `ignore = all`, in the working tree or staged, or a
  `submodule.<name>.ignore` setting, cannot hide one from the trigger.
- Every git call is spawned by argument list, never through a shell, with empty
  stdin; its output is read whole, never capped or truncated.
- How the patch pairs with its listing, and how a hunk is read, are
  [§ Shared leaves](#shared-leaves)' constraints.
- Binary is read from the patch and from the numstat, which alone catches a
  mode-only change to a binary file. A type change with a binary side — either
  section says so, or the numstat does — is binary with no added lines from
  either section. Otherwise, where the patch calls binary a file the numstat
  counts, or the numstat calls binary a file with added lines, it fails closed.
- Paths come from the listing, verbatim. A given path list reaches git in its
  literal-pathspec mode, so a path never matches as a glob, and each given path
  must match a listed record, so a typo never reads as an empty change.
- A commit is named only by its full lowercase object name (40 or 64 hex
  characters), and only when git resolves it to itself as a commit; a merge
  commit — one with a second parent — is refused, since git's tree diff prints
  nothing for one, which would read as an empty change. Nothing runs a command
  that can start gpg.
- The empty tree is asked of git, never hardcoded: a SHA-256 repository names it
  differently.
- The judgement is pure and synchronous, and judges shape, never harm. Every
  path comparison folds ASCII case. Reasons and governance documents keep
  listing order; within a file the path, binary, symlink, submodule, added and
  frontmatter reasons come first, then the line reasons in line order. A line's
  text in a detail is cut to 200 characters.
- Frontmatter is read from the fenced block, parsed with the pinned `yaml` at
  `logLevel: 'error'` — never `'silent'`, which swallows errors such as a
  duplicate key — and compared as parsed values. A side that holds `---` inside
  its fenced block, does not parse, or holds a `<<` merge key fires one reason —
  it is never read as unchanged. The search for a `<<` key skips a node it has
  already visited and goes on with the rest, so an alias inside its own anchor,
  which parses to a cyclic value, cannot loop, and a `<<` beside it is still
  found. The grant-or-load comparison is `node:util`'s `isDeepStrictEqual`, by
  content: a YAML tag's Set, Map, Date or Buffer is compared by what it holds,
  two values cyclic in the same shape are equal, and a change behind a shared
  alias still fires.
- The line patterns are the lists' regular expressions, ported as they are:
  matched against the line's text without its marker, `.` matching any character
  of the line.
- Every printed line, the cause on stderr included, passes the escape step. It
  never reports the trigger not fired for a change it could not read whole.
  Three exit statuses: 0 not fired, 3 fired, 1 could not finish. The entry sets
  its exit status and never ends the process early, so nothing it has written is
  cut off.
- The reading's git calls take a working directory and an environment, so the
  in-process tests reach them; the entry passes neither, so it reads in the
  process's own — inside a git hook, the hook index git names.
- Depends one way on the staged-format checker's raw-listing parse and on the
  unified-diff reading in `lib/shared/` and the escape step
  ([§ Shared leaves](#shared-leaves)); no test imports the entry — an entry acts
  when it is loaded. Node 20 APIs.

### Out of scope

- Whether a matched line is harmful — the security pass's.
- A line the author reads as a reason though no pattern matches it — the
  author's, by the pass's own rule.
- Running the pass, or choosing its level — the `security` dial's and the
  reviewer's.
- Whether the pass and the review a governance document owes were recorded — the
  session plan's ledger, read by the reviews.
- Binding a commit to the index state its pass read, a fingerprint of the
  governance files, and checking that a worker's commit stays inside its brief's
  paths.
- An amend's whole change: under `git commit --amend` the base is the commit
  being replaced, so the staged change is only the amend's own delta; `--sha` on
  the amended commit reads it whole.
- HUMANS.md's commands, and `.gitmodules`.
- Binary as git decides it under the committer's own attributes — an uncommitted
  or local attributes file that sets `diff` shows a binary file as text to both
  the numstat and the patch.
- A merge commit: the trigger refuses its `--sha` reading; the coverage check
  before a push lists it for the human.

## CI dry run

Bounded context: whether `.github/workflows/ci.yml`'s `validate` job passes when
act runs it in a pinned runner image, on the HEAD clone (push mode) or on the
working tree as it stands (tree mode). Ubiquitous language and boundary live in
[README.md § CI dry run](./README.md#ci-dry-run); typedefs live in
`lib/ci-act/types.mjs`, and what the run pins in `lib/ci-act/run-settings.mjs`.

### Phases

Before any phase, the entry installs its SIGINT, SIGTERM and SIGHUP handlers, in
both modes, so an interrupt in any phase still ends the run as
[README.md § CI dry run › Exit](./README.md#exit-2) states. Then, with the
handlers installed, it reads the invocation from its arguments, pure: the mode,
and in push mode the given commit, if any. An invocation it cannot read prints
what failed and its fix and exits 3, no phase having run — after the same
interrupt re-check as any other exit-3 decision.

1. **Preflight** — the entry first reads `git rev-parse --local-env-vars` and
   builds the isolated git environment, which the branch probe and Stage both
   use. It then probes, as plain data: whether `act --version` runs, whether
   `docker info` answers, and (push mode) HEAD's branch. Pure: the probes become
   a preflight result; a failure prints what failed and its fix and exits 2.
2. **Stage** (push mode only) — the HEAD clone is made in a new directory under
   the OS temp directory: HEAD recorded — or, when the invocation names a given
   commit, that commit taken in its place — a depth-1 clone of the branch the
   preflight read from the local object store, its HEAD checked against that
   commit (the recorded HEAD, or the given commit), its `origin` set to the
   repository's (or removed). Every git call runs in the isolated git
   environment. A failure removes the partly made directory and names its kind:
   the clone could not be staged (exit 2), or it is not the given commit (exit
   3). The entry prints the failure's cause and fix and maps the kind to the
   exit code; a clone that is not the given commit names the given commit and
   the branch's tip, and its fix is to name the commit being pushed.
3. **Run** — the entry prints the banner, then runs act in the HEAD clone (push
   mode) or the repository root (tree mode) with the argument list built from
   the run settings, its output streamed to the terminal. act runs in its own
   process group, so the terminal's interrupt reaches it only through the entry.
   Pure: act's outcome becomes the exit code.
4. **Clean up** — the HEAD clone's directory (push mode) is removed however the
   run ends: on act's exit, on an error, and on an interrupt. act failing to
   start is a Run failure and exits 1. On the first interrupt, act (if running)
   is sent one SIGINT, whichever of SIGINT, SIGTERM or SIGHUP the entry
   received, and the entry waits for act to exit before the clone is removed;
   further interrupts are ignored. An interrupt takes precedence over every
   other outcome: the run exits 1, even where a Preflight or Stage failure that
   followed it would otherwise exit 2 or 3, and even where act exits 0. The rule
   is the entry's, not the verdict mapping's.

### Data flow

```mermaid
flowchart TD
    A0[command-line arguments] -->|read, pure| A{invocation}
    A -->|unreadable| X3[what failed and its fix, exit 3]
    A -->|mode| B[probes: act, docker, HEAD branch]
    A -.->|push mode: the given commit, if any| D
    B -->|judge, pure| C{preflight result}
    C -->|failed| X2[what failed and its fix, exit 2]
    C -->|push mode| D[HEAD clone in the OS temp dir]
    C -->|tree mode| E[repository root]
    D --> F[act, argument list from the run settings, pure]
    E --> F
    F -->|output streamed| G[act outcome]
    G -->|map, pure| H{exit code}
    H -->|0| Y[job passed]
    H -->|1| N[act nonzero or killed]
    S[interrupt, any phase] -->|act, if running, gets one SIGINT; overrides exit 2 and 3| I[interrupted, exit 1]
    S -.->|push mode, clone made| R
    D -->|could not stage: clone failed, or not the recorded HEAD; Stage removes its partial directory| X2
    D -->|not the given commit: Stage removes its partial directory| X3
    G -.->|push mode, always: on exit, error| R[HEAD clone removed]
```

### Constraints

- Fails loudly: a missing act, a silent Docker daemon, a detached HEAD in push
  mode, or a clone that cannot be made ends the run with exit 2 and the reason;
  an invocation it cannot read, or a clone that is not the given commit, with
  exit 3 and the reason. The two codes stay apart so a caller can tell "the dry
  run could not run here" from "the caller asked wrongly, or the branch moved".
  There is no fallback that runs the workflow without a container. An interrupt
  overrides this: a failure that follows an interrupt exits 1.
- The given commit is compared whole with the clone's HEAD, which git reads as a
  full object name, so `--head` takes a full object name, never an abbreviation.
  The branch decides what is cloned and the comparison whether it runs: a branch
  whose tip moved past the given commit fails the Stage. A name of the wrong
  length for the repository's object format is not refused when the invocation
  is read; it fails that comparison.
- Preflight and Stage are synchronous, and Stage removes its own partial
  directory. So an interrupt during them is acted on at the next check: after
  each phase, and before any exit-2 or exit-3 decision, the entry yields until
  the event loop has polled once, so a pending signal is delivered — two
  immediate turns; one is not enough, and a timer turn is not reliable, since an
  expired timer runs before the poll (measured 2026-09-29 on node 20 and 22) —
  and re-checks; an interrupt pending before Run means act is never started.
  During Run the handler acts at once, sending act its one SIGINT. The entry
  holds the interrupt state — the low-level exception of
  [`conventions` § 8. No Mutable Closures](../.claude/skills/conventions/codebase-conventions.md#8-no-mutable-closures),
  marked in its header.
- Never binds the working tree into the container, never runs a git command that
  writes this repository's index or refs, and never fetches from or pushes to
  `origin`. The tool's own git calls — the preflight's branch probe and every
  Stage call — run without the variables `git rev-parse --local-env-vars` lists
  as repository-local.
- The runner image is named by digest in `lib/ci-act/run-settings.mjs`, and act
  runs with `--pull=false`: it reuses the image Docker holds instead of
  re-pulling it on every run. A new digest is a deliberate edit there.
- act runs with `--rm`, so a failed job leaves no container or job volume
  behind; act removes them after a passing job on its own (measured 2026-09-29:
  without it, a failed run left its container running).
- The workflow's steps are the workflow's; the tool knows only the job's name,
  the event and the workflow's path.
- act's `.env`, `.secrets` and `.vars` inputs are pointed at an empty file, so
  nothing in the directory act runs in reaches the job that way.
- Stated restrictions: a flag in any `.actrc` other than the image mapping still
  reaches act; two runs at once on one machine are unsupported; the runner image
  is a copy of GitHub's, not GitHub's; amd64 is emulated on an arm64 host; an
  entry killed outright (SIGKILL) leaves act running in its own process group,
  and in push mode the HEAD clone in the OS temp directory; an act that never
  exits after its SIGINT holds the run open. Node 20 APIs.

### Out of scope

- Editing the workflow — the workflow is its own source of truth.
- The browser test project and `.github/workflows/deploy.yml` — the workflow
  does not run them.
- The `gauge-node-20` job — the dry run runs `validate` only; GitHub runs it.
- Deciding to push, and pushing — the human's.
- Installing act or Docker — the preflight names the fix; the human runs it.
- Which commit to give, and judging that it is the one being pushed — the
  caller's (the pre-push hook's); the dry run only refuses a clone that is not
  it, and what a caller does with exit 2 or 3 is the caller's too.

## Pre-push hook

Bounded context: whether a push may leave, judged from what git says it will
send and from a push check of HEAD's commit — the dry run's, or, when the dry
run cannot run, the fallback's on the working tree. Ubiquitous language and
boundary live in [README.md § Pre-push hook](./README.md#pre-push-hook);
typedefs live in `lib/pre-push/types.mjs`, and what the hook pins — the excluded
commands, the time limit and the run lock's name — in
`lib/pre-push/hook-settings.mjs`. The workflow and the job the fallback reads
are the dry run's own, from `lib/ci-act/run-settings.mjs`.

### Phases

Before any phase, the entry installs its SIGINT, SIGTERM and SIGHUP handlers and
starts the time limit, so an interrupt or the limit in any phase ends the hook
with exit 1. It catches every error it did not expect and exits 2.

1. **Read** — a terminal on stdin is refused at once, exit 2: git always hands
   the hook a pipe. Otherwise stdin is read whole, before anything is spawned.
   Pure: it becomes push lines; a malformed line fails closed, exit 2. No push
   lines is nothing to push: one line printed, exit 0, before git is asked
   anything.
2. **Inspect** — the entry reads `git rev-parse --local-env-vars` and builds the
   isolated git environment every later git call and child runs in, then reads
   HEAD's commit and each non-deletion local object peeled to a commit, as plain
   data: the HEAD facts. A peel that finds no commit — the object is not a
   commit, or not in this repository — is recorded as none, and the judgement
   refuses it; only a failure to read HEAD or the variable list fails closed,
   exit 2.
3. **Judge** — pure: the push lines and the HEAD facts become the push
   judgement. A refusal prints every refused line with what failed and its fix,
   exit 3.
4. **Admit** — the pushed repository (the one git runs the hook in) must be the
   one the hook's own scripts live in, compared by real path; otherwise exit 2.
   Then the run lock is created, exclusively: a lock whose hook or child group
   still runs stops the hook, naming both and the lock's path, exit 2; one whose
   hook and child group are both gone is taken over.
5. **Dry run** — the hook's banner, then the CI dry run in push mode, with
   HEAD's commit as its given commit, as a child in its own process group, whose
   id the lock records. Pure: its end becomes the dry-run outcome — passed, exit
   0; failed, exit 1; refused (its exit 3), its message and fix printed, exit 3;
   not run (its exit 2), the fallback.
6. **Fallback** — the working tree's workflow is read and, pure, the dry run's
   job's `run:` steps become the fallback steps, less the excluded commands; a
   step outside the allow-list or a denied key fails closed, exit 2. Then the
   loud banner, with the node the hook runs on and `package.json`'s `engines`,
   and each step in order, on the working tree, with `CI=true`, each as a child
   in its own process group, stopping after the first blocking step that fails.
   Pure: the step outcomes become the fallback outcome, exit 0 or 1, its summary
   printed.
7. **Clean up** — the run lock this hook took, and only that, is removed however
   the hook ends, after any running child has exited.

On the first interrupt, or when the time limit is reached, a running child's
process group is sent one SIGINT and the entry waits for the child to exit;
further interrupts are ignored, and the hook exits 1 whatever the child's own
status, and whatever a phase that followed would otherwise have exited — the
rule is the entry's, not an outcome's.

### Data flow

```mermaid
flowchart TD
    A[git: stdin] -->|a terminal| X2[could not run, exit 2]
    A -->|read whole, parse, pure; a malformed line fails closed| L[push lines]
    L -->|none| P0[nothing to push, exit 0]
    L -->|peel each local object; read HEAD's commit, isolated git env| H[HEAD facts]
    H -->|HEAD or the variable list unreadable| X2
    L --> J{push judgement, pure}
    H --> J
    J -->|a line does not push HEAD| X3[refused, exit 3]
    J -->|every line pushes HEAD| G{pushed repository is the scripts' own, and the run lock is free?}
    G -->|no| X2
    G -->|yes, lock taken| D[dry run on HEAD's commit, own process group]
    D -->|its end, pure| V{dry-run outcome}
    V -->|passed| Y[push goes on, exit 0]
    V -->|failed| N[blocked, exit 1]
    V -->|refused: HEAD moved, or asked wrongly| X3
    V -->|not run| W0[the working tree's workflow text]
    W0 -->|read the job's run steps less the excluded commands, pure| F[fallback steps]
    W0 -->|a step outside the allow-list, or a denied key| X2
    F -->|run in order on the working tree, CI=true, each in its own group; stop at the first blocking failure| O[step outcomes]
    O -->|judge, pure| W{fallback outcome}
    W -->|0| Y
    W -->|1| N
    I[interrupt or time limit, any phase] -->|a running child's group gets one SIGINT; wait for it| E1[exit 1]
    G -.->|lock taken| R[this hook's run lock removed, however it ends]
```

Any exit but 0 makes git abort the push without sending anything.

### Constraints

- Reads stdin whole before it spawns anything, so no child ever holds git's
  pipe, and judges by commit, never by ref name. A push line not proven to push
  HEAD is refused: a local object the HEAD facts do not name, or peel to no
  commit, is refused, never checked (fails closed). At most one push check per
  push, however many lines.
- Exit codes keep the dry run's split: 2 means the hook could not run, 3 that
  the push was refused. The dry run's own 2 sends the hook to the fallback; its
  3 is a refusal and nothing else runs. A death by signal is a failure, never a
  fallback.
- Every git call and every child runs without the variables
  `git rev-parse --local-env-vars` lists as repository-local, reusing the dry
  run's `lib/ci-act/isolate-git-environment.mjs`, and the fallback reads the dry
  run's workflow and job from `lib/ci-act/run-settings.mjs` (one way: nothing in
  `lib/ci-act/` reads from here).
- The repository is read from the directory git runs the hook in, not from the
  hook's own location; Admit ties the two before any push check, so the dry run
  — which finds its repository from its own location — always checks the
  repository being pushed.
- The fallback's steps are read from the working tree's workflow at each push,
  so there is one list; the dry run instead runs the workflow as committed at
  HEAD. The reader reads the dry run's job only: its steps through an
  allow-list, and the workflow and the job around them through a deny-list. The
  allow-list: plain one-line commands, run without a shell,
  `continue-on-error: true` as the only key under a run step, `with:` as the
  only key under a skipped `uses:` step, whose `uses:` line may end in a
  comment, and no `name:` on any step; any other step form fails closed rather
  than being misrun or skipped. The deny-list: no `env:` or `defaults:` on the
  workflow or the job, and no `if:`, `container:`, `services:` or `strategy:` on
  the job, the keys that would change what an allow-listed command does on the
  host (a design choice; `runs-on:` is read past because the fallback runs on
  the host whatever it names); every other workflow or job key (all but `jobs:`
  and `steps:`), `name:`, `on:`, `runs-on:` and `permissions:` among them, is
  read past with its keys unread. A line the reader reads past — a comment line
  wherever it stands, or any line inside a read-past key or a `with:` block — is
  read past whole, a trailing comment included; a trailing comment on a line the
  reader interprets (`jobs:`, the job, `steps:`, a `run:` line, or a key
  directly under a step) fails closed, a `uses:` line excepted (a line read past
  never changes what runs, and a line the reader interprets is read exactly, so
  no comment can pass for part of it). The excluded commands are data, compared
  whole. An empty or all-non-blocking step list blocks.
- A second push check never starts while one runs. The lock is one file per
  user, named with the user's id, in the OS temp directory, created exclusively,
  holding the hook's process id and its child's process-group id, and taken over
  only when neither still runs — so a killed hook's orphaned child still holds
  it, except in the moment between the child's start and its group being
  recorded.
- Every child runs detached, in its own process group, so the hook alone decides
  when a child is interrupted: one SIGINT per child, whatever reached the hook.
  The entry holds the interrupt, time-limit and lock state — the low-level
  exception of
  [`conventions` § 8. No Mutable Closures](../.claude/skills/conventions/codebase-conventions.md#8-no-mutable-closures),
  marked in its header — and, after each synchronous phase and before any exit
  decision, yields as the dry run's entry does (two immediate turns, measured
  there) and re-checks; each entry's WHY comment names the other, so the two
  copies are changed together.
- The hook's own banner names only what runs; the dry run names the commit it
  checks in its own banner.
- Stated restrictions: a child that ignores its SIGINT holds the push open, past
  the time limit; SIGKILL to the hook orphans the child's group, which keeps the
  lock until it ends; a reused process id can make a dead lock look held, and
  the stop message names the lock's path for the human to remove; two hooks that
  find the same stale lock at once can both take it over; an `npm run ci:act`
  outside the hook takes no lock; whether git itself outlives a terminal Ctrl-C
  while the hook cleans up is unmeasured; the fallback runs on the host's first
  `node`, not in the runner image. Node 20 APIs.

### Out of scope

- Deciding to push, pushing, and the push bypasses — the human's.
- What the dry run does inside itself, installing act or Docker, and the runner
  image's first pull — [§ CI dry run](#ci-dry-run).
- Which `node` runs the hook — the pusher's `PATH`, and husky's own start-up
  file (README § Pre-push hook › Running).
- Editing ci.yml — the workflow is its own source of truth.
- Keeping the SSH connection alive through the push check.
- Remembering an outcome between pushes: every push is checked afresh.
- When the hook runs — husky's registration of `.husky/pre-push`.

## Merge check

Bounded context: whether a branch is ready to be merged into its base — judged
from what git says of HEAD, the base and the worktree, and from the `validate`
job's blocking steps run on the worktree — never the merge itself. Ubiquitous
language and boundary live in
[README.md § Merge check](./README.md#merge-check); typedefs live in
`lib/check-merge/types.mjs`, the merge steps, data, in
`lib/check-merge/merge-steps.mjs`, and the tooling-path rule in
`lib/check-merge/find-tooling-path.mjs`; the scope and the patterns are the
provenance check's (`lib/check-provenance/is-in-scope.mjs`,
`lib/check-provenance/find-flags.mjs`, their typedefs in
`lib/check-provenance/types.mjs`), one way. The merge steps are typed as the
pre-push hook's fallback steps, and their outcomes are judged by the hook's
`lib/pre-push/judge-fallback.mjs`; the hook's excluded commands, which the merge
steps leave out, are its `lib/pre-push/hook-settings.mjs`. Every line printed
passes through the escape step, `lib/shared/escape-text.mjs`
([§ Shared leaves](#shared-leaves)), one way.

### Phases

The entry catches every error it did not expect and exits 2.

1. **Read** — pure: the arguments become the base's name, or the invocation
   refusal with its fix — anything but one argument that does not start with `-`
   — exit 3, before git is asked anything.
2. **Inspect** — the entry reads `git rev-parse --local-env-vars` and builds the
   isolated git environment every later git call and merge step runs in, then
   reads, at the worktree's top level: HEAD's branch as its full ref, or that it
   is detached; HEAD's commit; the base's tip, as the exact ref
   `refs/heads/<base>` and nothing else; whether the base is inside the branch
   and whether the branch is merged, by two ancestry questions; and the
   worktree's status, every untracked file listed, whose records become, pure,
   the paths the worktree holds uncommitted; and, where the base is inside the
   branch and the branch is not merged, the provenance check's flags in the
   files the branch changes against it, read from the worktree
   (`lib/check-provenance/`, one way). These are the merge facts. A git call
   that fails fails closed, exit 2.
3. **Judge** — pure: the merge facts become the merge judgement. Every refusal
   that applies is printed with its fix, exit 3.
4. **Run steps** — the banner; then the changed paths, read from git between the
   base's tip and HEAD's commit (a failed call fails closed, exit 2), split on
   NUL with the empty fields dropped — git ends each name with a NUL — become,
   pure, the first tooling path or none, and the line saying whether the tooling
   tests run is printed; then each merge step in order, on the worktree, with
   `CI=true` and, where there is no tooling path,
   `CHECK_MERGE_TOOLING_TESTS=skip` — removed from the environment otherwise —
   its output streaming through, stopping after the first that fails. Nothing
   runs through a shell.
5. **Judge steps** — pure, by the pre-push hook's fallback judgement: the step
   outcomes become the fallback outcome, its summary printed; `1` exits 1.
6. **Re-inspect** — the merge facts are read again, as in Inspect.
7. **Judge again** — pure: the new facts are judged against the expected tips —
   the branch, HEAD's commit and the base's tip read before the steps; a branch
   or a tip that moved, or a path left uncommitted, is refused, exit 3.
8. **Report** — the verdict, ready, with the expected tips and the merge command
   for the merging agent to run in the base's worktree, the merging branch named
   by its full ref, `refs/heads/<name>`, single-quoted for a POSIX shell,
   exit 0.

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|parse, pure| I{invocation result}
    I -->|not one base name| X3[refused, exit 3]
    I -->|base name; plumbing and status, isolated git env| F[merge facts: HEAD's branch and commit, the base's tip, inside and merged, uncommitted paths, and the flags in the files the branch changes: diff-tree, name-status, exact renames found; in scope; read from the worktree]
    F -->|a git call or a file read failed| X2[could not run, exit 2]
    F -->|judge, pure| J{merge judgement}
    J -->|refusals| X3
    J -->|ready| E[expected tips]
    E -->|git diff-tree between the base's tip and HEAD's commit| P[changed paths]
    P -->|a git call failed| X2
    P -->|find the first tooling path, pure| T{a tooling path?}
    T -->|none: CHECK_MERGE_TOOLING_TESTS=skip; one: the variable removed; the line printed| S[the steps' environment]
    S -->|run the merge steps in order on the worktree, CI=true; stop at the first failure| O[step outcomes]
    O -->|judge as the pre-push fallback's, pure| W{fallback outcome}
    W -->|1| X1[a merge step failed, exit 1]
    W -->|0: read the merge facts again| F2[merge facts, read again, no flags]
    F2 -->|a git call failed| X2
    F2 -->|judge against the expected tips, pure| K{merge judgement}
    E -.->|branch, HEAD's commit and the base's tip| K
    K -->|refusals: moved, or unclean| X3
    K -->|ready| Y[ready: the expected tips and the quoted merge command printed, exit 0]
```

Every line printed passes through the escape step. The diagram draws the data
path only.

### Constraints

- Read-only toward git: no merge, commit, stage, fetch, ref or index write, and
  `git status` runs without its optional lock. Every git call runs with
  `--no-replace-objects` and `-c core.fsmonitor=false`, at the worktree's top
  level, and, with every merge step, without the variables
  `git rev-parse --local-env-vars` lists, reusing the CI dry run's
  `lib/ci-act/isolate-git-environment.mjs` one way, as the pre-push hook does.
- The base is a local branch, looked up as the exact ref `refs/heads/<base>` and
  nowhere else — never through revision syntax (`~`, `^`, `:`, `@{`), a glob or
  a prefix match, which would judge another commit, or another branch, as the
  base — so a remote-tracking ref, a tag or an object name of the same spelling
  is never judged in its place. HEAD's branch is read as its full ref and
  compared as one, so a tag sharing its name never shortens it.
- The merge steps are data, run by argv without a shell, in their listed order;
  their list holds the `validate` job's run steps less the hook's excluded
  commands and the one step it lets fail, and a test reads that job and the
  excluded commands so the three change together.
- The merge steps' list never changes with the changed paths: the tooling tests
  are left out by one environment variable the unit project's configuration
  reads (`vitest.workspace.ts`), so every step's command, its summary line and
  ci.yml's pin stay as they are; the check sets the variable or removes it on
  every run, so an inherited value never decides. The changed paths are read by
  `git diff-tree -r -z --name-only --no-renames --ignore-submodules=none`, the
  porcelain's configuration (external diffs, textconv, rename detection, ignored
  submodules) never consulted.
- A branch name reaches only git's argv and the printed lines: escaped as every
  line is, and, in the merge command, single-quoted for a POSIX shell, since git
  accepts names that a shell would run.
- The step outcomes' judgement is the pre-push hook's (`lib/pre-push/` is read
  one way; nothing there reads from here): a step passes on exit status `0` with
  no signal, a step after a failure is not run, and no step at all blocks.
- The clean-tree refusal makes the steps' tree HEAD's tree plus ignored files;
  the inside refusal makes HEAD's tree the merge's. The re-inspection holds both
  across the minutes the steps take.
- Exit codes keep the pre-push hook's split: 1 a step failed, 2 the check could
  not run, 3 refused. Exit status is set, never forced, so output drains.
- Synchronous; no signal handlers, run lock or time limit — a stated limit. Its
  code, its merge steps' list and the scripts they run are the branch's own, and
  its packages are the worktree's `node_modules/`, never an install of the
  branch's lockfile — stated limits (README § Merge check › Boundary).

### Out of scope

- Merging — the merging agent's, behind the git policy's gate (this check's
  ready verdict and one fresh review of the merged state); pushing — the
  human's; removing the branch or its worktree afterwards — an agent worktree by
  the remove command of [§ Agent worktrees](#agent-worktrees), the branch under
  the git policy and the human's hooks.
- The base's worktree, where the merge runs, and anything a peer holds there.
- The `gauge-node-20` job, the browser test project, and deploy.
- Installing dependencies or making the worktree's `node_modules/` — the make
  command's ([§ Agent worktrees](#agent-worktrees)).
- Editing ci.yml — the workflow is its own source of truth.

## Agent worktrees

Bounded context: making an agent worktree under the shared tree's `.worktrees/`
and removing it once its branch has merged — never the merge, the push or the
branch's deletion. Ubiquitous language and boundary live in
[README.md § Agent worktrees](./README.md#agent-worktrees); typedefs live in
`lib/worktree/types.mjs`. Git calls run in the merge check's isolated
environment, from the CI dry run's `lib/ci-act/isolate-git-environment.mjs`, one
way; every line printed passes through the escape step,
`lib/shared/escape-text.mjs` ([§ Shared leaves](#shared-leaves)), one way; the
remove command's uncommitted paths are read through the merge check's
`lib/check-merge/parse-status-paths.mjs`, one way.

### Phases

Each entry catches every error it did not expect and exits 2.

1. **Read** — pure, shared: the arguments become a branch name, or the
   invocation or bad-name refusal, exit 3
   (`lib/worktree/parse-worktree-arguments.mjs`).
2. **Inspect** — the entry reads, at the shared tree's top level: whether
   `git check-ref-format --branch` prints the name back unchanged; HEAD's branch
   as its full ref and its tip. Make adds the rule ignoring
   `.worktrees/<branch>` and its source file, whether the branch and the path
   exist, the shared install's entry names, whether
   `.claude/settings.local.json` lists the governance exclude, `core.hooksPath`
   and the regular files in the folder a relative one names — the make facts.
   Remove adds the worktree registered at `.worktrees/<branch>`, read from
   `git worktree list --porcelain -z` — its branch and the reason git has it
   locked with, if any (`lib/worktree/read-registered-worktree.mjs`, pure);
   whether its folder exists, from the file system; its uncommitted paths, by
   `git status` run in it where it is registered and its folder exists; and
   whether the branch is merged into the base — the remove facts. A git call
   that fails fails closed, exit 2.
3. **Judge** — pure: the facts become every refusal that applies, exit 3, or
   ready with its notices (`lib/worktree/judge-make-facts.mjs`,
   `lib/worktree/judge-remove-facts.mjs`).
4. **Make** — `git worktree add` of the new branch from the tip read at Inspect,
   with no upstream, locked with the make lock's reason
   (`lib/worktree/make-lock-reason.mjs`, one way); then the link plan, pure
   (`lib/worktree/plan-module-links.mjs`), and the folder of links it gives;
   then the hook plan, pure (`lib/worktree/plan-hook-copy.mjs`, which the make
   judge also reads for its notice), and the hooks copy it gives. **Remove** —
   where the worktree holds the make lock (the judge refused any other),
   `git worktree unlock` of the path; then `git worktree remove` of the path,
   without `--force`. A failure part-way is exit 2.
5. **Report** — made, with the path, the branch, the base, its tip and any
   notice; or removed, with the path and the branch left; exit 0.

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|parse, pure| I{invocation result}
    I -->|not a branch name| X3[refused, exit 3]
    I -->|branch name; plumbing, status, listings, isolated git env| F[make facts or remove facts]
    F -->|a git call failed| X2[could not run, exit 2]
    F -->|judge, pure| J{judgement}
    J -->|refusals| X3
    J -->|make: ready; git worktree add from the tip, make lock| W[locked agent worktree, no links]
    W -->|the shared install's names, plan, pure| P[link plan: linked, copied, left out]
    P -->|links made| L[agent worktree with its folder of links]
    L -->|core.hooksPath and its folder's files, hook plan, pure| H{hook plan}
    H -->|copy: files copied with their modes| HC[agent worktree, hooks copied where owed]
    H -->|none: hooks already run; uncopied: no hooks, the judge's notice| HC
    J -->|remove: ready, make lock; git worktree unlock| U[unlocked agent worktree]
    J -->|remove: ready, unlocked; git worktree remove, no --force| G[registration and folder gone, branch left]
    U -->|git worktree remove, no --force| G
    J -.->|git worktree add failed| X2
    P -.->|a link failed| X2
    H -.->|a copy failed| X2
    J -.->|git refused the removal| X2
    J -.->|git refused the unlock: still locked| X2
    U -.->|git refused the removal: left unlocked| X2
    HC -->|report| Y[made: path, branch, base, tip, notices, exit 0]
    G -->|report| Z[removed: path, branch left, exit 0]
```

Every line printed passes through the escape step. The diagram draws the data
path only.

### Constraints

- The only writes are the new branch's ref, git's worktree record in the common
  git directory, and `.worktrees/<branch>/` — git's checkout, the folder of
  links and the hooks copy — with `.worktrees/` itself where git makes it;
  removal goes through git alone. No delete of the entries' own, no `--force`,
  no `git branch` subcommand, no install — each pinned by a test, because the
  global hooks judge the `npm run` line, never the git calls inside it.
- Every refusal is judged before the first write, so a refused command writes
  nothing.
- Links are never followed: git's removal deletes a link without following it, a
  linked `.bin` included [measured 2026-11-05, git 2.50.1], and a process test
  with decoy targets pins it at the installed version.
- The base is the shared tree's HEAD branch as a full ref and its tip as read,
  never a remote-tracking ref; a name is the README's branch name — a fixed
  character set, not one of git's own names (README), then git's own check.
- A branch name reaches only git's argv and standard input, and the printed
  lines: escaped as every line is, and the path single-quoted for a POSIX shell.
- Exit codes keep the house split: 2 could not run or stopped part-way, 3
  refused; set, never forced, so output drains.
- Synchronous; no signal handlers, no lock of its own around a run, no time
  limit — stated limits.
- The only lock either entry writes or lifts is the make lock, its reason one
  constant shared by make and the remove judge.

### Out of scope

- Merging, pushing and deleting the branch — the git policy's and the human's
  hooks'; which agent runs either command — the git policy's (each session its
  own worktree).
- The governance exclude itself — the human's line in
  `.claude/settings.local.json`; make only reports whether it is there.
- Installing the branch's dependencies, and any worktree outside `.worktrees/`.

## Push coverage check

Bounded context: which commits a push would carry that the human must see,
judged from the settings lines of the bodies in the push and, at
`security: off`, from the per-commit security trigger — never whether a change
is harmful. Ubiquitous language and boundary live in
[README.md § Push coverage check](./README.md#push-coverage-check); typedefs
live in `lib/pre-push/types.mjs`, beside the pre-push hook's, and the cleaned
message's in `lib/settings-line/types.mjs`. It reads a message through
`lib/settings-line/clean-message.mjs` and
`lib/settings-line/find-settings-line.mjs`, and a commit change through the
security trigger's `lib/security-trigger/read-change.mjs` and
`lib/security-trigger/judge-trigger.mjs`, one way; it builds its git environment
with the CI dry run's `lib/ci-act/isolate-git-environment.mjs`, and every line
printed passes through the escape step, `lib/shared/escape-text.mjs`
([§ Shared leaves](#shared-leaves)), both one way.

### Phases

1. **Arguments** — any argument is refused, exit 1.
2. **Inspect** — the entry reads `git rev-parse --local-env-vars` and builds the
   isolated git environment every later git call runs in, the trigger's
   included; then the branch, as its full ref (a detached HEAD fails closed);
   its upstream, as a full ref from the branch's configuration, or
   `refs/remotes/origin/main` where it has none; the base's commit and HEAD's
   commit, each read once to its object name (a configured upstream that names
   no commit fails closed, never falls back); and the range between the two
   object names. A git call that fails fails closed, exit 1.
3. **Read commits** — each commit of the range, from the object store, whole; a
   commit that cannot be read fails closed, exit 1. Pure: its parents and its
   raw message; the message cleaned; its settings lines counted and the first
   one read for its level — the commit facts.
4. **Trigger** — for each commit at `off` that is not a merge, the trigger's
   reading and judgement of its commit change, in process; a reading that throws
   is recorded with its cause, never as not fired.
5. **Judge** — pure: the commit facts become each commit's status and why —
   unlisted, listed or owed — and the counts.
6. **Report** — pure: the base, HEAD's commit and the counts, then the listed
   commits grouped by why and the owed ones, then the result line, every line
   opening with the check's own words and passing through the escape step; exit
   3 when any commit is listed or owed, 0 otherwise — from the statuses, never
   from the printed text.

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|any| X1[could not finish, cause printed escaped, exit 1]
    A -->|none: symbolic-ref, for-each-ref, rev-parse, isolated git env| B[branch, base's full ref, base's and HEAD's commits]
    B -->|detached, an upstream naming no commit, or a git call failed| X1
    B -->|rev-list over the two commits| R[the range's commits]
    R -->|cat-file each, whole| O[commit objects]
    O -->|a commit unreadable| X1
    O -->|parse, clean, count settings lines, pure| C[commit facts without the trigger]
    C -->|at off, not a merge: the trigger's reading and judgement, in process| T[trigger result, or its cause]
    C -->|judge, pure| J[each commit's status and why; counts]
    T -->|joined to its commit| J
    J -->|report, escape, pure| L[header, listed and owed commits, result line]
    L -->|any listed or owed| Y[exit 3]
    L -->|none| Z[exit 0]
```

The diagram draws the data path only.

### Constraints

- Writes nothing, and reads git only through plumbing; every git call runs by
  argument list, never through a shell, with `--no-replace-objects` and
  `-c core.fsmonitor=false`, without the variables
  `git rev-parse --local-env-vars` lists. A commit's message comes from
  `cat-file`, never `git log` or `git show`, so no configured signature check
  starts. The branch, the upstream and the base are read as full refs and turned
  into object names once, so a tag or local branch spelled like the base never
  stands in for it.
- A settings line is found by importing
  `lib/settings-line/find-settings-line.mjs`; the count of settings lines and
  the level are read by `lib/pre-push/read-commit-dials.mjs`.
- The trigger runs in process for each commit at `off` that is not a merge —
  which the trigger refuses — so the judgement stays one pure step; a root
  commit is read against the empty tree.
- The statuses follow the skill's rule with its readings: a merge commit, no
  settings line, more than one or no level is listed; at `off` the trigger
  decides; at `diff` or `trace` a commit is owed, since its security review is
  recorded outside the repository — or, for a commit made before `9487853f`, in
  its own body, read by hand.
- Untrusted text — subjects and reasons — reaches only the printed lines: each
  escaped, a subject cut to its first line and 200 characters, a fired commit's
  reasons cut to five, and every line opened with the check's own words.
- Exit codes keep the security trigger's split: 3 is a result for the human, 1
  that the check could not finish. Exit status is set, never forced, so output
  drains.

### Out of scope

- Running the security reviews a commit is owed, and deciding what the human
  does with a listed one.
- Pushing — the human's ([AGENTS.md § Git Policy](../AGENTS.md#git-policy));
  fetching, which refreshes a remote-tracking base — an agent's or the human's,
  as that policy allows, before the check runs; and choosing a base other than
  the rule's own — no one's, since the check takes no argument.
- A session's plan kept outside the repository — its SHA list and its ledger of
  security reviews.
- When it runs: an agent runs it by hand before a push; no git hook runs it.

## Context gauge

Bounded context: how large the main session's context is, read from its
transcript each time a prompt is submitted, and whether that is at or past the
bound — never whether or when the session hands off. Ubiquitous language,
boundary and stated limits live in
[README.md § Context gauge](./README.md#context-gauge); typedefs live in
`lib/context-gauge/types.mjs`, and what it pins in
`lib/context-gauge/gauge-settings.mjs`. It imports nothing from another context,
and nothing imports it.

### Phases

1. **Read** — the thin entry reads stdin whole;
   `lib/context-gauge/read-payload.mjs` (pure) turns it into the transcript
   path, or none. The entry then reads the transcript's tail — its last
   `tailBytes`, or all of it — and whether the tail starts at the file's first
   byte. No path, no file, or a read that fails is silence.
2. **Measure** — `lib/context-gauge/read-context-size.mjs` (pure): the tail's
   last qualifying line's context size, or none — where the tail holds no
   qualifying line, or a compact boundary follows the last one.
3. **Render** — `lib/context-gauge/render-notice.mjs` (pure): the handoff notice
   at or past the bound, none below it.
4. **Print** — the entry writes the notice and a newline to stdout, or nothing,
   and exits 0.

### Data flow

```mermaid
flowchart TD
    I[payload on stdin] -->|read-payload, pure| P[transcript path]
    I -->|not JSON, or no transcript_path| S[silence, exit 0]
    P -->|stat, read the last tailBytes| T[tail and whether it starts the file]
    P -->|no file, or the read fails| S
    T -->|read-context-size, pure| C[context size]
    T -->|no qualifying line, or a compact boundary after it| S
    C -->|render-notice with the bound, pure| N[handoff notice]
    C -->|below the bound| S
    N -->|stdout, exit 0| M[the model's context, from this turn on]
```

The diagram draws the data path only.

### Constraints

- Fails open: every path ends in exit 0, an error the entry did not expect
  included. It never exits 2, which blocks the prompt.
- Writes nothing and keeps no state between runs: one run reads one payload and
  one tail, so a notice repeats on every prompt at or past the bound.
- Reads at most `tailBytes` of the transcript, whatever its size; a tail that
  does not start the file may begin mid-line, and that first line is never read
  as a qualifying line.
- Untrusted text — the payload, the transcript — never reaches the output: the
  notice holds the context size, formatted by the renderer, and fixed text only.
- The three pure steps take strings, numbers and the `Tail` typedef and return a
  value or `null`, so every fail-open branch but the entry's I/O is tested
  without a process.

### Out of scope

- Registering the hook in `.claude/settings.json`
  ([README.md § Context gauge](./README.md#context-gauge), its Running) — a
  change to that file is the human's, or made on the human's leave — and its
  live fire.
- Blocking a prompt, compacting, or handing off: the notice only informs the
  agent, which hands off by
  [the `handoff` skill](../.claude/skills/handoff/SKILL.md).
- Windows under 1M, where the context compacts before the bound; a subagent's
  context, whose prompts fire no UserPromptSubmit (a reading, not measured
  directly).
- Snapshots before a compaction and their restore after it — neither is built: a
  SessionStart `compact` echo, registered in `.claude/settings.json`, re-points
  the agent at its plan's RESUMPTION POINT.

## Child-process coverage

Bounded context: the coverage of code that spawned `node` children run, added to
a coverage run of the unit project — never the in-process coverage, the reports'
format or which tests run. Ubiquitous language, boundary and stated limits live
in [README.md § Child-process coverage](./README.md#child-process-coverage);
typedefs live in `lib/child-coverage/types.mjs`, and the carrier's name in
`lib/child-coverage/child-coverage-carrier.mjs`. It imports
`@vitest/coverage-v8` and `@bcoe/v8-coverage` and nothing from another context,
and nothing in `scripts/` imports it.

### Phases

1. **Carry** — vitest's main process: the provider's `initialize` runs the stock
   one, then sets the carrier to `<coverageFilesDirectory>/child-v8`
   (`lib/child-coverage/create-child-coverage-provider.mjs`).
2. **Forward** — each test worker, as its coverage starts
   (`lib/child-coverage/child-coverage-module.mjs`): the carrier's folder copied
   into `NODE_V8_COVERAGE`, read off the environment by
   `lib/child-coverage/pick-child-coverage-environment.mjs` (pure).
3. **Dump** — node itself: each child exits and writes its dump; node makes the
   folder where it is missing.
4. **Read** — the report, after the tests:
   `lib/child-coverage/read-child-scripts.mjs` parses each `coverage-*.json` in
   the folder in turn and keeps its child scripts through
   `lib/child-coverage/select-child-scripts.mjs` (pure), so only the child
   scripts are held, never every dump at once.
5. **Convert** — the child scripts, copied unfrozen, merged by URL with
   `@bcoe/v8-coverage`'s `mergeProcessCovs`, as the stock report merges the
   workers' dumps: one script per URL, every child's counts added. Then the
   stock `convertCoverage`, given a project with no transforms, so it reads each
   file from disk: the raw conversion. It filters by the run's include and
   exclude again; the Read phase's own filter is the one that matters, keeping
   out `node:` URLs, which the stock filter cannot take, and holding less.
6. **Fill** — the stock report, unchanged; then each child-only file's entry —
   absent, or the all-zero one vitest writes for a file no test loaded —
   replaced by the child coverage map's.

### Data flow

```mermaid
flowchart TD
    I[initialize, main process] -->|carrier set before workers start| E[worker environment]
    E -->|startCoverage: pick-child-coverage-environment, pure| N[NODE_V8_COVERAGE in the worker's process.env]
    N -->|spawnSync, git hook shim| C[node child running an entry]
    C -->|exit| D[child dumps in .tmp/child-v8]
    D -->|read-child-scripts, one dump at a time; select-child-scripts with the run's include and exclude, pure| S[child scripts]
    D -.->|a dump that is not JSON, or holds no result list| X[the report fails, the dump named]
    S -->|mergeProcessCovs by URL, on a copy| U[one merged script per URL]
    U -->|stock convertCoverage, no transforms| M[child coverage map]
    W[worker in-process coverage] -->|stock report, unchanged| R[stock coverage map]
    R -->|entries a test ran| F[report map]
    M -->|child-only files: absent from R, or all zero there| F
    F -->|vitest reporters| L[lcov.info and text]
```

The diagram draws the data path only.

### Constraints

- Coverage runs only: without `--coverage` vitest never loads the module, so
  `npm test` and `npm run test:unit` run as before.
- The worker writes no dump of its own: the carrier is copied into
  `NODE_V8_COVERAGE` after the worker started, and node reads that variable at
  start-up only. A worker's own dump would hold vite's transformed offsets under
  the files' own URLs.
- In-process coverage wins: a file any test ran in-process keeps the numbers it
  had before; only child-only files change, from all zero to what the children
  ran.
- The provider is a factory over the stock `V8CoverageProvider` instance — no
  class of its own: it replaces `initialize` and `generateCoverage` on that
  instance with named functions, each calling the stock method through
  `V8CoverageProvider.prototype`. The stock `generateCoverage` calls its other
  methods on the instance, as before.
- `convertCoverage` is private in the package's types, though a plain method at
  run time: the provider reaches it by bracket access, typed by a local typedef
  of its shape — an untyped library boundary.
- A child dump is parsed and filtered one at a time, so memory holds the child
  scripts, not the dumps.
- Merged before converted: the stock `convertCoverage` converts each entry it is
  given on its own and merges the istanbul maps, which counts as run a branch
  that no child ran (measured 2026-11-16 on vitest 2.1.9, node 22.18.0: one file
  whose two children each called a different function — unmerged, none of its 7
  branches at zero; merged first, 6 branches, two at zero). The merge sorts and
  writes the scripts it is given, so it runs on a copy of the frozen child
  scripts.
- The provider names itself `custom`: after `initialize`, vitest rebuilds the
  run's `coverage.provider` from the provider's `name` and sends that to the
  test workers, which load the stock v8 module for `v8` and this context's
  module only for `custom` (read in vitest 2.1.9's
  `BaseCoverageProvider._initialize` and `Vitest.initCoverageProvider`; measured
  on a single-config run, where the stock name kept the workers from ever
  forwarding the carrier — the workspace's own per-project config had hidden it
  here).
- The module the workers load stays small, and loads the provider's factory
  lazily: every coverage run executes its top level, so lines there count as
  covered whether or not a test checks them.
- The pure steps take plain values and return frozen ones. The provider instance
  and the coverage map it returns are vitest's and istanbul's objects, mutated
  by their own code and left unfrozen.
- Coverage runs only, again: Stryker's vitest runner sets
  `coverage: { enabled: false }`, so a mutation run never loads the module.

### Out of scope

- Mutation testing of spawned entries: whether Stryker sees the code children
  run is not measured here.
- The browser project's coverage, watch mode, and Windows.
- A child run under `--permission`, which writes no dump
  ([README.md § Child-process coverage](./README.md#child-process-coverage), its
  stated limits).
- A child run outside the worker's environment — one spawned with an environment
  that drops `NODE_V8_COVERAGE` — whose coverage is lost.

## Provenance check

Bounded context: which lines of the files DEV.md's task-reference rule binds
still hold a reference a pattern can find — never whether a line that matches no
pattern is clean. Ubiquitous language and boundary live in
[README.md § Provenance check](./README.md#provenance-check); typedefs live in
`lib/check-provenance/types.mjs`. Git calls run in the merge check's isolated
environment, from `lib/ci-act/isolate-git-environment.mjs`, one way; every line
printed passes through the escape step, `lib/shared/escape-text.mjs`
([§ Shared leaves](#shared-leaves)), one way.

### Phases

The entry catches every error it did not expect and exits 2.

1. **List** — the entry reads `git ls-files`, at the worktree's top level.
2. **Select** — pure: the in-scope paths
   (`lib/check-provenance/is-in-scope.mjs`).
3. **Read** — each in-scope path's working-tree file, as UTF-8; a path with no
   regular file there is skipped.
4. **Find** — pure: each file's text into its flags
   (`lib/check-provenance/find-flags.mjs`).
5. **Report** — pure: the flags into the listing's lines
   (`lib/check-provenance/render-listing.mjs`); printed, exit 0.

The merge check runs Select, Read and Find over the paths its branch changes, at
its Inspect, and judges the flags as a refusal ([§ Merge check](#merge-check)).

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|any given| X3[refused, exit 3]
    A -->|none; git ls-files, isolated git env| L[tracked paths]
    L -->|a git call failed| X2[could not run, exit 2]
    L -->|select, pure| S[in-scope paths]
    S -->|read from the working tree, regular files only| T[each file's text]
    T -->|find, pure, line by line| F[flags]
    F -->|render, pure| R[listing: per file, then the total, exit 0]
    M[merge check: the branch's changed paths] -->|select, read, find| MF[flags in the files it changes]
    MF -->|judge| MR[provenance refusal, exit 3]
```

### Constraints

- Pure layer: the scope, the flags and the listing read their arguments only;
  the patterns are one frozen set in `lib/check-provenance/find-flags.mjs`, so
  the listing and the merge check can never disagree on what a flag is.
- Read-only: no write, no git call that writes.
- Exit codes keep the house split: 2 could not run, 3 refused; set, never
  forced.

### Out of scope

- The rule itself and what a reference is replaced with — DEV.md's.
- Plans, handoffs, governance documents and commit bodies, which the rule does
  not bind.
- Fixing a flagged line: the check names it; the agent who touches the file
  rewrites it.

## Prose lint

Bounded context: how long the sentences a change adds to Markdown files are —
never whether they read well. Ubiquitous language and boundary live in
[README.md § Prose lint](./README.md#prose-lint); typedefs live in
`lib/lint-prose/types.mjs`. Git calls run in the merge check's isolated
environment, from `lib/ci-act/isolate-git-environment.mjs`, one way; every line
printed passes through the escape step, `lib/shared/escape-text.mjs`
([§ Shared leaves](#shared-leaves)), one way.

### Phases

The entry catches every error it did not expect and exits 2.

1. **Read** — pure: the arguments become the base as given and the paths, or a
   refusal, exit 3 (`lib/lint-prose/parse-lint-arguments.mjs`).
2. **Admit** — the entry refuses a path naming no regular file, and a base git
   cannot resolve to a commit, exit 3; the base is resolved once to its full
   object name, which every later git call names. A git call that fails
   otherwise is exit 2.
3. **Read the base** — the entry lists the base commit's tree and reads every
   `.md` blob in it.
4. **Existing** — pure: each base blob's text into its sentences
   (`lib/lint-prose/extract-sentences.mjs`), gathered into one set of texts.
5. **Read the files** — each given path's working-tree file, as UTF-8.
6. **Added** — pure: each file's text into the sentences the set does not hold
   (`lib/lint-prose/find-added-sentences.mjs`).
7. **Judge** — pure: the added sentences into findings, by their word counts
   (`lib/lint-prose/judge-sentences.mjs`).
8. **Report** — pure: the findings into the lines printed
   (`lib/lint-prose/render-report.mjs`); exit 1 where a finding blocks, else 0.

### Data flow

```mermaid
flowchart TD
    A[arguments] -->|parse, pure| I{invocation}
    I -->|no path, a bad path or option| X3[refused, exit 3]
    I -->|base as given and paths; stat each path, resolve the base to a commit, isolated git env| B[the base's full object name and paths]
    B -->|a path naming no regular file, a base that is no commit| X3
    B -->|ls-tree and cat-file, isolated git env| T[base .md texts]
    T -->|a git call failed| X2[could not run, exit 2]
    T -->|extract, pure| E[existing sentence texts]
    B -->|read from the working tree| F[each file's text]
    F -->|find added, pure, against the existing texts| S[added sentences per file]
    E --> S
    S -->|judge, pure: over 30 warn, over 45 block| J[findings]
    J -->|render, pure| R[finding lines, then the total]
    R -->|a finding blocks| X1[exit 1]
    R -->|none blocks| X0[exit 0]
```

The diagram draws the data path only.

### Constraints

- Pure layer: the arguments, the sentences, the added sentences, the findings
  and the report read their arguments only. One extraction serves both the base
  and the files, so a sentence the change leaves alone matches itself, unless a
  new neighbour joins it (README § Prose lint, Stated limits).
- A sentence is matched on its text alone, never its file or line: a move, a
  rename or a prettier reflow adds no sentence.
- The thresholds, 30 and 45, and the opening's length, eight words, are frozen
  data in `lib/lint-prose/lint-settings.mjs`, which the Judge and the Report
  read, one way; the total line prints the thresholds from there.
- Only the extraction reads Markdown: each sentence carries its words, so the
  Judge counts them and the Report quotes the opening the Judge took, neither
  reading a code span again.
- Read-only: no write, no git call that writes.
- Exit codes: 0 pass or warn, 1 block, 2 could not run, 3 refused; set, never
  forced.

### Out of scope

- The prose rule itself, and every quality but length — a reviewer's.
- Running on its own: the static gate and the author's pre-review sweep run it
  on the author's files; no git hook, merge check or CI step does.
- `.mdx` files, tables, headings and frontmatter.
