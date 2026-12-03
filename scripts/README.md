# Scripts

> The checks below are the contract the implementation is built to. A contract
> not yet implemented prints "not implemented":
> `git grep -l 'not implemented' -- 'scripts/*.mjs'` lists those files.

Repository tooling — standalone Node scripts that lint, verify, and measure this
repo. Nothing here ships with the Docusaurus site build.

## Inventory

| Script                      | What it does                                                                                                                                                             | npm entry                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `lint-all.mjs`              | Compound linter: eslint (code + `.mdx`), markdownlint-cli2, ls-lint                                                                                                      | `npm run lint`                                                                |
| `lint-fix-study-lenses.mjs` | The one sanctioned, scoped autofix (study-lenses tree only)                                                                                                              | `npm run lint:fix:study-lenses -- <files>`                                    |
| `check-governance.mjs`      | Governance checker: verifies the governance corpus keeps naming things that exist, and that its pointers still land on what they claim                                   | `npm run check:governance`                                                    |
| `repo-facts.mjs`            | Measured-facts oracle: prints the numbers governance keeps misquoting, live                                                                                              | `npm run repo:facts`                                                          |
| `check-staged-format.mjs`   | Staged-format checker: the pre-commit and pre-merge-commit prettier check                                                                                                | `npm run check:staged-format`                                                 |
| `security-trigger.mjs`      | Security trigger: names what fires a commit's security pass, and every governance document it touches, from the staged change or one commit                              | `npm run check:security-trigger`                                              |
| `ci-act.mjs`                | CI dry run: runs `.github/workflows/ci.yml`'s `validate` job locally under act, on HEAD or on the working tree                                                           | `npm run ci:act`, `npm run ci:act:tree`                                       |
| `pre-push.mjs`              | Pre-push hook: refuses a push of anything but HEAD, then runs the CI dry run, or `validate`'s blocking steps on the working tree                                         | `npm run hook:pre-push` (`.husky/pre-push`, not yet in the tree, will run it) |
| `check-merge.mjs`           | Merge check: refuses a branch whose merge would commit a tree its steps did not judge, then runs `validate`'s blocking steps on its worktree                             | `npm run check:merge -- <base>`                                               |
| `make-worktree.mjs`         | Agent worktrees: makes `.worktrees/<branch>` from the shared tree's branch, with a folder of links for `node_modules/`                                                   | `npm run worktree:make -- <branch>`                                           |
| `remove-worktree.mjs`       | Agent worktrees: removes a clean, merged agent worktree, never `--force`; the branch stays                                                                               | `npm run worktree:remove -- <branch>`                                         |
| `pre-push-coverage.mjs`     | Push coverage check: lists each commit a push would carry that the human must see: unreadable settings lines, merges, trigger hits at `off`, every `diff` or `trace` one | `npm run check:push-coverage`                                                 |
| `check-provenance.mjs`      | Provenance check: lists the task references module docs and code still hold, by file and kind                                                                            | `npm run check:provenance`                                                    |
| `lint-prose.mjs`            | Prose lint: warns on each sentence a change adds over 30 words, and blocks on one over 45                                                                                | `npm run lint:prose -- <file.md>...`                                          |
| `context-gauge.mjs`         | Context gauge: a UserPromptSubmit hook's command that prints the handoff notice once the session's context size reaches its bound, 600,000 tokens                        | `npm run context:gauge` (by hand; the hook's registration runs `node`)        |

One more entry point has no npm script:
`lib/child-coverage/child-coverage-module.mjs`, the unit project's coverage
provider, which `vitest.config.ts` names
([§ Child-process coverage](#child-process-coverage)).

**Standing rule:** new checks get their own npm script — never added to
`lint-all.mjs`, and never a blocking CI step while `lint:js`'s `--max-warnings`
cap is above 0. A job that runs existing tests on another node, such as
`gauge-node-20`, is not a new check.

## Shared leaves

Two pure steps that more than one context runs, kept in `lib/shared/` so that
neither the governance checker nor the security trigger imports the other: the
escape step every line those contexts print passes through
(`lib/shared/escape-text.mjs`), and the unified-diff reading
(`lib/shared/parse-unified-diff.mjs`), which turns one git diff's raw listing
and patch into the changed files and their added lines. The governance checker
and the security trigger import both; the merge check, the push coverage check,
the oracle's worktree lines, the worktree commands, the provenance check and the
prose lint import the escape step; all one way. The unified-diff reading uses
the staged-format checker's parse of git's raw listing, which imports nothing
back. Sketch: [DOCS.md § Shared leaves](./DOCS.md#shared-leaves).

### Ubiquitous language

- **escape** — the one step that every line a context importing it (§ Shared
  leaves, above) prints of its own passes through; of the oracle's lines, only
  its worktree lines do. A merge step's output, which streams through the merge
  check, is not the merge check's own. Escaped, a character that moves a
  terminal's cursor, reorders what it shows, hides text or ends a line prints as
  `\u{<hex>}` instead: its code point in lowercase hexadecimal, no padding.
- **raw listing** and **patch** — the same plumbing diff, run once for each: the
  NUL-delimited listing of its changed paths, each with both sides' modes and
  object names; and its unified patch, without context lines, every object name
  in it whole. The patch's **sections** pair with the listing's **records**, in
  order, one each — except a **type change** (a regular file, a symlink or a
  submodule becoming another of the three), which git writes as two sections of
  its one path — and each section's `index` line, where the section has one (a
  mode-only section has none), must name its record's object names, on every
  side where neither writes all zeros, so a file re-staged between the runs
  fails closed rather than pairing one content's lines with another's record.
- **stat-only record** — in a diff against the working tree, which only the
  governance checker's reading runs, a record whose changed side is not yet
  hashed (its object name all zeros under a mode) because the file's stat
  changed; git may find its content unchanged and write no section for it. It
  has none when the next section names another path, or no section is left, and
  it is then a modified file with no lines.
- **changed file** — a changed path as the patch shows it: added, modified (a
  mode or type change included) or deleted; its **new mode** and **new object**,
  the changed side's mode and object name (none for a deleted file; a
  submodule's object is the commit it records); whether git renders it
  **binary** — its patch says `Binary files … differ`, or, as the security
  trigger's reading also asks, its numstat counts it binary, which alone catches
  a mode-only change to a binary file; and its added lines.
- **added line** — a line a change adds, with its line number on the new side. A
  binary, deleted, mode-only, empty or submodule file has none, and neither has
  a type change with a binary side: git counts the pair binary whole, so a
  symlink's target beside a binary side is not read.

### Tests

Both leaves are tested with injected strings in `lib/shared/tests/`, beside
property tests written with fast-check. Run with `npm run test:unit scripts/`;
`npm run typecheck:scripts` enforces the typedefs.

## Governance checker

The checker guards against governance rot: prose that names npm scripts, tools,
paths, anchors or headings that no longer exist, an agent roster that misnames
an agent or has lost its reviewer, and an agent or skill frontmatter the harness
would read otherwise than YAML does. It judges existence and consistency, never
intent or style. It also judges the pointers prose is left holding when the text
they point at moves or changes: a quote its cited section no longer says, a link
landing on a forwarding stub, a home claim whose place only forwards, a "below"
or "above" on the wrong side, a link to the section it sits in. On the lines a
change adds or edits it also lists, judging nothing, the commands the prose
publishes — running none of them — and HUMANS.md's "Not yet ruled" marks, for
the author's own check; with `--packet` it lists the review packet as well.

### Ubiquitous language

- **corpus** — every root `*.md`, plus `.claude/**/*.md` and `scripts/**/*.md`,
  MINUS a deny-list in which every entry carries its reason (currently:
  `research-framing.md` — curriculum research orientation, not governance), and
  MINUS the excluded trees, which the walk never enters, each with its reason
  (`lib/check-governance/excluded-tree.mjs`; currently: `.claude/worktrees/` —
  the desktop app's repo copies, work in progress). Fail-closed: a corpus path
  that cannot be read, or a corpus glob that matches nothing, is an error —
  never a silent skip. Content trees (`src/`, `spiralearn/`) are permanently
  out: they carry hundreds of dead references by design, and as a gate that
  noise is worthless. (Far-context homonym note: `src/**` uses "corpus" for
  JeJ/eval example sets — tolerated, scoped by directory.)
- **document** — one corpus file as `{path, content}`.
- **parsed document** — a document reduced to checkable regions: fence-blanked
  lines (indices match disk), headings, links, backticked tokens, extracted
  terms.
- **repo snapshot** — plain data the entry materializes for exactly the targets
  parsing found: npm script names, bin tool names, existing paths, headings of
  referenced targets, matching globs. The checks' only window onto the repo.
- **baseline** — the corpus as it reads at `HEAD`; the headings check diffs the
  working corpus against it, and quote-orphaned and the review packet read it
  beside the working corpus.
- **changed line** — a line the change adds or edits: an **added line** of the
  unified-diff reading ([§ Shared leaves](#shared-leaves)), read from git's own
  diff of the working tree against `HEAD` (not of the index), through its
  plumbing, over the corpus (or the paths given after `--`) — plus every line of
  an untracked corpus document. The bare-citations, not-yet-ruled and
  published-commands checks read only these; every other check reads the whole
  corpus.
- **check** — one verification over the corpus (links, roster, frontmatter,
  claims, headings, bare-citations, not-yet-ruled, published-commands,
  quote-source, quote-orphaned, stub-target, canonical-claim, positional,
  self-link — and, only under `--packet`, the review packet's moved-positional
  and claim-inbound), implemented as pure functions. "Check" deliberately avoids
  "module", which this repo's governance uses for source directories documented
  by their own README/DOCS/types — this checker's live here at `scripts/`; those
  are its checks.
- **fenced block** — the lines between a first line that is exactly `---` and
  the next line that is exactly `---`, opening an agent definition or a skill.
  **frontmatter** is what the harness reads of it: the harness ends the
  frontmatter earlier, at the first `---` it meets anywhere — so a `---` inside
  a line of the fenced block cuts the frontmatter there, which is why the
  frontmatter check reports it.
- **bare citation** — a `§ <cited text>` written in prose, outside a link, a
  code span and double quotes, that names a heading. Its **cited text** is the
  text after the `§` and its space up to its terminator; its **cited file** is
  the file its sentence names before it (a reference), the citing file when the
  sentence names none (the fallback), or undetermined
  ([§ Recognition rules — bare citations](#recognition-rules--bare-citations)).
- **paragraph** — the unit bare citations and published commands are read in: a
  run of non-blank fence-blanked lines, a heading line standing alone, and a
  list item or a table row opening a new one; read flattened across its line
  wraps (its exact rule: `lib/check-governance/split-paragraphs.mjs`).
- **outlined document** — a parsed document read for its pointers: its sections,
  its blocks, each link resolved against the corpus, and each quoted span (its
  exact rule: `lib/check-governance/outline-documents.mjs`).
- **section** — a heading and the lines under it, up to the next heading with as
  many `#` as its own or fewer; its **own text** stops at its first child
  heading. (Not a patch's **sections** of [§ Shared leaves](#shared-leaves),
  which pair with a raw listing's records.)
- **block** — a paragraph of a document's lines with each line-start `>` run
  blanked first, so a blockquote's lines read as prose; it holds its links, its
  quoted spans and the section it sits in. (Not the **fenced block** of an agent
  or a skill.)
- **quoted span** — the text between two straight double quotes in a block, of
  any length, outside code spans; a **quote** is a quoted span of four or more
  words.
- **forwarding stub** — a section with no child section whose body is one link
  and at most a few other words (`Moved to the [x skill](…).`); its exact rule:
  `lib/check-governance/stub-link.mjs`.
- **home claim** — a sentence naming one place as where something is stated, by
  a phrase such as "argued in", "stated once in" or "lives in" before a link, or
  "argued where the … is stated" naming a heading; the full list:
  `lib/check-governance/canonical-claim.mjs`.
- **connecting words** — the words that may join a quote to a link for
  quote-source to read the link as the quote's source, such as `'s`, "says",
  "in" or "per"; the full list: `lib/check-governance/quote-sources.mjs`.
- **citation position** — where a link stands as a citation rather than as a
  noun in its sentence: such as just after an opening parenthesis or after a
  citing word like "see" or "per"; the full rule:
  `lib/check-governance/self-link.mjs`.
- **review packet** — under `--packet` only: items no check judges and a re-read
  should confirm before review — a sentence the change moved that carries a
  position word, and a claim about a section the change rewrote; it judges
  nothing.
- **published command** — a code span of two or more words whose first word is a
  command word
  ([§ Recognition rules — published commands](#recognition-rules--published-commands)):
  a shape, not a claim. Whether it is the evidence for a claim, in
  [DEV.md § Sourced claims](../DEV.md#sourced-claims)'s sense, is the author's
  reading; listing every command-shaped span over-includes, and the checker runs
  none of them: each is listed, and the author runs by hand only each one that
  is the evidence for a claim and read-only — the pre-review sweep's rule
  ([`adversarial-review` § Before a review spawns](../.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns)).
- **escape** — the one step every line the checker prints passes through
  ([§ Shared leaves](#shared-leaves)).
- **finding** — one violation a check reports, or one item a check that judges
  nothing lists (a "Not yet ruled" mark, a published command, a review-packet
  item): path, line, reporting check, severity, message. (Distinct from a
  reviewer's findings.)
- **severity** — `error` (sets exit 1) or `advisory` (reported, never affects
  the exit code). A third vocabulary on purpose: reviews use
  BLOCKER/IMPORTANT/MINOR and linters use error/warning; `advisory` matches the
  governance-advisory hook channel. Content-tree paths are advisory: governance
  should not hardcode volatile content paths at all, so the checker nudges each
  one toward alias/concept/discovery form as it is touched — it never gates on a
  path class that changes by design. Claims found in `.claude/skills/**`
  documents are likewise advisory: peer campaigns own their skills, and this
  gate must never force edits to them.
- **claim** — a backticked reference in governance prose that names something
  executable or on disk: `npm run <script>`, `npx <tool>`, a path-like token, a
  `git <verb>` in an AGENTS file. Claims must name things that exist. (Narrower
  than a repo-state claim in
  [DEV.md § Sourced claims](../DEV.md#sourced-claims)'s sense — this is only the
  mechanically checkable subset. Not a **home claim**, nor what a sentence
  claims of a section in the review packet's claim-inbound: both read prose, not
  backticked tokens.)
- **extracted term** — what the shared term-extraction core pulls from a
  document: a heading, bold term, backticked token, or Mermaid node label, with
  its line.
- **candidate loss** — an extracted term present in a source document at a git
  ref and absent from every destination file (`--migration` output). Matching is
  exact text, no case folding — a recapitalized term shows up as a candidate
  loss for the task inventory to answer; a term repeated in the source is listed
  once, at its first location.

### Scope of each check

- **links** — inline `[text](target)` links only, in the forms `#<fragment>`,
  `<relative-path>`, and `<relative-path>#<fragment>`: the file must exist and
  the fragment must match a GitHub-exact slug. A dead link is an error
  regardless of target tree — a rendered dead link is a reader-facing break, not
  a style nudge (the corpus today contains none pointing into content trees). A
  backticked span is never a link: code spans are extracted before link parsing.
  Skips (named, deliberate): `http(s)` URLs, root-relative Docusaurus routes,
  and non-path targets (a scheme other than `http(s)`, or a space in the
  target). Prose that is not an inline link is the extractor's negative space,
  not a skip class.
- **roster** — every `.md` file under `.claude/agents/`, a file named only `.md`
  included (its empty stem fails the shape below). A file in a folder below it
  is an error: the harness loads it as an agent. Each agent definition directly
  under it has a frontmatter that is a closed `---` block opening the file, with
  no blank line, no indented first line, no line-break character but the newline
  (a carriage return, U+0085, U+2028 and U+2029 each break a line for a YAML
  reader), no unindented key that repeats and no indented line under `name:`,
  whose every unindented line is a plain `key:` line, one of them `name:`; its
  `name` and its file stem each match `^[a-z0-9][a-z0-9-]*$` and are equal — the
  harness looks a name up case-blind, strips its quotes and joins an indented
  line to it, so only that shape names one agent one way; a value is the text
  after a `key:` and its space, with trailing spaces and tabs trimmed, and is
  never unquoted; the registered `reviewer` (`.claude/agents/reviewer.md`) pins
  no model — its `model:` is absent or the one line `model: inherit`, with no
  indented line under it — so a review spawned with no `model` parameter runs at
  the spawning session's tier. A breach of any is an error, and so is a missing
  `.claude/agents/reviewer.md`: a roster with no reviewer must never pass.
  DEV.md is not read.
- **frontmatter** — every agent definition (any `.md` file under
  `.claude/agents/`, at any depth) and every skill
  (`.claude/skills/<name>/SKILL.md`), read raw: a skill with no fenced block, a
  `---` on any line inside the fenced block (the harness ends the frontmatter
  there and drops every key below, failing open — a `tools:` below would grant
  every tool), a block the `yaml` package cannot parse — read with
  `logLevel: 'error'`, never `'silent'`, so a repeated key and an alias count
  past the package's default limit of 100 throw, the error's first line its
  reason — a `<<` merge key at any depth (YAML readers disagree on whether it
  merges), or a `name` or `description` that is not text is an error. Other
  documents are not judged; an agent definition with no fenced block is the
  roster's.
- **claims** — see the glossary entry. **Recognition contract** (the claims
  analog of the slug contract): extraction tokenizes inside multi-word code
  spans; then each token is classified —
  1. `npm run <script>` → the FIRST word after `npm run` must exist in
     `package.json` (error); trailing arguments are not part of the script name.
  2. `npx <tool>` → the FIRST word after `npx` must exist in `node_modules/.bin`
     (error); trailing flags are not part of the tool name.
  3. **path-like** means: the token's characters stay within path charset
     (letters, digits, `@ . / - _`), AND it contains `/` AND (opens with a
     recognized prefix, OR its last segment carries a known file extension, OR
     it ends with `/`) — or it is a bare filename with a known extension. Tokens
     like `import/order` (eslint rule ids), `Object.freeze` (API references),
     and `vi.mock('./sibling')` (code snippets) are not path-like and are
     ignored. `@utils/<rest>` is the one recognized import alias: it resolves
     against the alias's real target and a broken one is an error.
     `./node_modules/<rest>` is a shell-invocation form and resolves from the
     repo root.
  4. a path-like token opening with an infrastructure prefix (`./` and `../`
     resolved from the document's directory, where a `..` step above the
     repository's top level stops at the top level; `.claude/`, `scripts/`,
     `.github/`, `eslint-rules/`) → must exist (error);
  5. a path-like token without a leading prefix, and any bare filename, resolves
     from its document's directory FIRST and from the repo root as the fallback;
     existing at either accepts. A missing one is an error when the doc-relative
     resolution lands in an infrastructure directory, advisory otherwise
     (existing content-tree paths pass silently — the advisory is a
     broken-reference nudge, not a permanent nag; the no-volatile-paths style
     rule lives in governance prose, not here). Stated reach limit: resolution
     never searches the repo — an elliptical bare `<filename>.ts` mention of a
     file living elsewhere reads as a standing advisory, an accepted trade-off.
     A bare extension with no basename (`.mdx` alone, naming a file TYPE) is not
     a filename and is ignored;
  6. a `git <verb>` in an AGENTS file (any root `AGENTS*.md`) → the VERB (first
     word after `git`) must appear among the verbs of that file's own
     Allowed/Forbidden lists (error); matching is verb-level, so
     `git rev-parse HEAD` is covered by a bare `git rev-parse` list entry. List
     entries themselves define the sets and are never flagged.
  7. a missing path whose target is GITIGNORED downgrades to advisory —
     machine-generated artifacts exist per-machine, never in the tree (a named
     class, not a silent skip);
  8. named skip classes: tokens containing `<angle>` or `[square]` placeholders;
     bare prefixes standing alone as syntax under discussion (`./`, `../`, git's
     `:/`, a lone infrastructure directory); bare glob patterns with no
     directory (pattern illustrations); `~/`-home paths (outside the repo);
     leading-`/` tokens (app slash-commands like `/clear` and root-relative
     shorthand — neither is a checkable repo path); bare convention nouns
     (`README.md`, `DOCS.md`, `types.ts`, `index.ts`, `tests/` — generic
     directory-anatomy references, not file claims); and glob tokens that match
     at least one file (a glob matching nothing follows the path rules above).
- **headings** — advisory only: headings present in a document at `HEAD` and
  missing from the entire working corpus.
- **bare-citations** — on changed lines, each bare citation names a heading of
  the file it cites
  ([§ Recognition rules — bare citations](#recognition-rules--bare-citations)).
  A cited corpus file — the citing file named explicitly included — with none
  naming it is an error; a cited file the sentence leaves undetermined, the
  citing file standing in as the fallback where the sentence names none, or a
  file outside the corpus is advisory, for the author to check by hand.
- **not-yet-ruled** — advisory only: each `Not yet ruled` mark (its three words
  in that case, a line wrap between them allowed, a blank line not) on a changed
  line of the root `HUMANS.md`, listed so the author checks by hand that the
  change added no reading under it — a reading of their own goes to the human as
  an ask ([DEV.md § Ruling provenance](../DEV.md#ruling-provenance)). It judges
  nothing.
- **published-commands** — advisory only: each published command on a changed
  line, listed; the author runs by hand only each one that is the evidence for a
  claim and read-only. The checker runs none.
- **quote-source** — a quote joined to a link by connecting words only
  (`[§ X](#x)'s "…"`, `as [§ X](#x) says: "…"`) must still stand in the section
  the link cites, its child sections included — in the whole document when the
  link has no fragment. One that does not is an error, its message naming where
  the words stand now, if anywhere. A quote inside the section it cites is
  skipped. Its exact rule: `lib/check-governance/quote-sources.mjs`.
- **quote-orphaned** — advisory: a quote, cited or not, whose words stood
  unquoted in the baseline and stand unquoted nowhere in the working corpus; one
  finding per quote, quote-source's first. Same file.
- **stub-target** — advisory: a link landing on a forwarding stub, its message
  naming the stub's own target — a chain of stubs followed — written from the
  linking document. A link in a "Contents" section, or in a block that says it
  forwards, is skipped. Its exact rule: `lib/check-governance/stub-target.mjs`.
- **canonical-claim** — advisory: a home claim whose place is a forwarding stub,
  or whose own text makes the same claim of another place; its message names
  that place. Its exact rule: `lib/check-governance/canonical-claim.mjs`.
- **positional** — advisory: a link to a section of the same document, or "the
  `x` row" (a table row whose first cell is `x`), followed closely by "below" or
  "above", where the section or the row sits on the other side, or no such row
  is left. A generic "the … below" is not judged. Its exact rule:
  `lib/check-governance/positional.mjs`.
- **self-link** — advisory: a link in citation position to the innermost section
  it sits in — text that moved to the place it pointed at. A link naming its own
  section as a noun in its sentence is not one. Its exact rule:
  `lib/check-governance/self-link.mjs`.
- **review packet** — advisory, only under `--packet`: **moved-positional**
  lists each sentence the change moved to another section that carries a
  position word — such as "above", "below" or "this section" — or a link into
  its own document, with how many of its old neighbours on that side came along;
  **claim-inbound** lists each sentence that claims something of a section whose
  own text the change rewrote, with that section's opening words. They judge
  nothing. Their exact rules: `lib/check-governance/moved-positional.mjs` and
  `lib/check-governance/claim-inbound.mjs`.

### Recognition rules — bare citations

- **Candidates** — a `§` followed by a space on a changed line; one inside a
  code span, inside a link (its text or its target), or inside double quotes
  (straight or curly) is skipped, and so is a cited text of one capital letter
  (`§ X`, an illustration) or none. A code fence's lines arrive blank and hold
  none.
- **The cited text** — the text after the `§` and its space, flattened across
  line wraps within its paragraph, ending at the first `]`, `,`, `;`, `:`, `(`,
  `)`, a `.` not between two digits (so `§ 0.2` keeps `0.2`), the next `§`, or
  the paragraph's end. A `›` does not end it: `§ Governance rationale › phase-0`
  keeps the sub-section, and matches by its first heading.
- **The sentence** — from the paragraph's start, or from just after the last
  `.`, `?` or `!` followed by whitespace, up to the `§`. Links in it are not
  read.
- **File references** in that sentence: a `*.md` token, bare or backticked, a
  `'s` after it allowed, resolved from the citing file's folder, then from the
  repository root; one of the words `README`, `DOCS`, `DEV`, `HUMANS`, `AGENTS`,
  `CLAUDE` standing alone directly before the `§` (a `'s` allowed), read as that
  name with `.md` and resolved the same way — anywhere else in the sentence it
  is no reference, and after "the" and another word ("the package README's") it
  names some other README, so the file is undetermined; a skill name in a code
  span (`` `x` ``, or "the `x` skill") where `.claude/skills/<x>/SKILL.md` is in
  the corpus.
- **The cited file** — read back from the `§`, the nearest file reference,
  unless a possessive (`…'s`, `…s'`, `its`) not part of a reference sits nearer,
  which leaves the file undetermined: "the two skills' § Reports" names two
  files, so neither. With neither in the sentence, the citing file itself, as
  the fallback.
- **Names** — each heading of the cited file is first cut where a cited text
  would end ("Phase 1: TDD Implementation" → "Phase 1", "0.2. The twin — …" →
  "0.2"); a heading cut to nothing names nothing. Then, backticks and emphasis
  stripped and whitespace collapsed in both, the heading names the cited text
  when either starts with the other at a word boundary; case counts.

### Recognition rules — published commands

- **Candidates** — on changed lines, a code span of two or more words whose
  first word is `git`, `grep`, `rg`, `npm`, `npx`, `node`, `wc`, `sort`, `head`,
  `tail`, `uniq`, `find`, `ls`, `sed`, `awk`, `cat` or `env`. A span may wrap
  across lines within its paragraph: it is read flattened, at the line of its
  opening backtick, and counts when any of its lines changed. A code fence's
  lines arrive blank and hold none.

### Running

- Full check: `npm run check:governance` — exit 1 on any error-severity finding;
  advisories print but never fail the run.
- `node scripts/check-governance.mjs [--packet] [-- <path>…]` — the paths after
  `--` limit the changed lines to them (an untracked corpus document counts only
  when given); every other check still reads the whole corpus, and
  quote-orphaned and the review packet the whole working corpus against `HEAD`.
  Without them the changed lines are every uncommitted change in the working
  tree — a peer's included, in a shared tree, so a peer's published commands are
  listed too. `--packet`, given once, adds the review packet's items to the
  report; it is local only — CI and the governance-advisory hook never pass it.
  Any other argument before `--` is refused: exit 1, its cause on stderr,
  escaped. Nothing runs either way: the governance-advisory hook runs the
  checker on every corpus edit, so no line of a document runs with nobody in the
  loop.
- On a clean checkout — CI's — there are no changed lines, so the
  bare-citations, not-yet-ruled and published-commands checks report nothing
  there: they guard the author's change before it is committed, never the
  committed corpus. The working corpus equals its baseline there too, so
  quote-orphaned reports nothing either. The other stale-pointer checks judge
  the whole corpus, so a quote-source error fails CI.
- Migration loss-lister:
  `node scripts/check-governance.mjs --migration <src>@<ref> <dest...>` — reads
  the source at the git ref (split on the LAST `@`), the destinations from the
  working tree (any paths, not corpus-restricted), and prints candidate losses.
  It judges nothing and exits 0 on every SUCCESSFUL run — the list is never a
  verdict; operational failures (unresolvable ref, unreadable source or
  destination) fail loudly, nonzero. The list is what a migration's task
  inventory and its list of what was dropped must answer.

**Honest reach of the loss-lister** — detectable: headings, bold terms,
backticked tokens, Mermaid node labels. **Undetectable:** plain
constraint/rationale sentences, unbackticked bullet items and table cells,
code-fence bodies, link targets, semantic weakening ("must" → "should" — text
present, force gone), and multiplicity loss — a term that appears more than once
in the source is detected only when ALL of its occurrences vanish. **An empty
loss-lister does not discharge the list of what was dropped.**

### Tests

Checker checks are tested in a `tests/` subdirectory beside the checks, run by
the vitest `unit` project: `npm run test:unit scripts/`. Checks take parsed, raw
or outlined documents plus an entry-built snapshot, the changed lines or the
listings — their tests never touch the filesystem. The entry's git-dependent
judgements — which missing paths git ignores, which lines changed (every line of
an untracked corpus document included), that published commands are listed, that
its own lines print escaped, that quote-orphaned reads a source lost since
`HEAD`, that `--packet` adds the packet and an unknown argument is refused, that
a replace ref changes nothing the baseline or the changed lines read, and that a
link to an existing file whose name holds a character outside the path charset
(`a+b.md`) is not dead — are pinned in
`scripts/tests/check-governance-tokens-and-lines.test.ts`,
`scripts/tests/check-governance-first-commit.test.ts` and
`scripts/tests/check-governance-stale-pointers.test.ts` in throwaway
repositories (`scripts/tests/temp-repo.ts`) with no global excludes, as a fresh
checkout or CI runner has; their environment drops any `CI` the test run
inherited. The typedefs are load-bearing, not decorative:
`npm run typecheck:scripts` (a `checkJs` pass over `scripts/**`) enforces them;
it runs standalone and is deliberately not part of `npm run validate` or
`lint-all.mjs`.

## Measured-facts oracle

The oracle prints repo numbers nobody should ever quote from memory: node and
npm versions vs their engines ranges, tsc error count and locations,
markdownlint count, `HEAD`, the foreign dirty files ("working tree not yours
until proven"), and the worktree lines. Sketch:
[DOCS.md § Measured-facts oracle](./DOCS.md#measured-facts-oracle).

- **measurement** — a value produced by a command the oracle just ran, carried
  with its label, the producing command verbatim, and an ISO timestamp. (Named
  `measurement`, not "fact" — `facts.*` is a live domain term in the
  embody/evaluators tree.)
- **engines range** — a `package.json` `engines` value a running node or npm
  version is placed against. The oracle reads `^X.Y.Z` (X at least 1), `>=X.Y.Z`
  and `||` unions of them, a whole range or none of it, and a version `X.Y.Z`
  with an optional leading `v`. It places the version **within** or **outside**
  the range; any other range or version form, a prerelease included, is
  **unparsed** and printed as "not compared" — never a verdict.
- **cache** — `.claude/cache/repo-facts.json`, the one slow measurement's
  record, under the key `markdownlint`, written whole, temp-then-rename,
  gitignored: only slow measurements read through it (a cached value is fresh
  within an implementation-constant window, day-scale today), and only
  `--refresh` re-measures them eagerly. A spawn failure is emitted but never
  persisted, so the cache keeps its last record; a run whose output holds no
  summary line is cached as that value. "Slow" is a fixed design-time
  classification (today: markdownlint), not a measured runtime threshold.
- **worktree lines** — two measurements from git: each worktree registered under
  this checkout's `.worktrees/` — the agent worktrees of
  [§ Agent worktrees](#agent-worktrees) — with its branch, one git marks
  prunable included (its folder gone) — git never marks a locked one, as a
  worktree holding the make lock is — from `git worktree list --porcelain -z`;
  and each local branch merged into HEAD's branch, HEAD's own branch and any
  branch a worktree has checked out left out, from
  `git branch --merged HEAD --format=%(refname)` (`git branch -d` also checks an
  upstream where one is set). Each prints `none` when empty; detached, the
  second prints that HEAD is on no branch. A git exit other than 0 is a failure
  value under the same label, never `none` — the false zero this oracle exists
  to prevent. Read NUL-terminated (`-z`): no path holds a NUL, so a worktree
  path holding a line break stays one path and forges no record. The exact
  rules: `lib/repo-facts/condense-worktrees.mjs`, and for what is printed,
  `lib/repo-facts/render-worktree-lines.mjs`.

Every emission opens with the load-bearing header, verbatim:
`MEASURED AT <ts>, not asserted — overrides any memory or handoff claim about these numbers.`
Known hole: whether SessionStart injection reaches a spawned subagent is a
harness behavior this repo does not currently measure (harness-probe covers
AGENTS.md reach, not SessionStart) — so orchestrators paste this script's OUTPUT
into worker briefs, never a retyped number (the fanout skill encodes this).
Tests live in `scripts/lib/repo-facts/tests/`; pure functions only — no test
shells out.

## Staged-format checker

The pre-commit checker. Git runs it before recording a commit, and it blocks a
commit that would record a file prettier would reformat: it asks prettier about
each blob the commit is about to record, names every one that is not already
formatted, and formats nothing — writing nothing and stashing nothing. Fixing is
the committer's own step. Sketch:
[DOCS.md § Staged-format checker](./DOCS.md#staged-format-checker).

### Ubiquitous language

The terms of the git hooks are defined here, once.

- **git hook** — a script git runs at a commit or push event, here through husky
  (`.husky/pre-commit` and `.husky/pre-merge-commit`; `.husky/pre-push` once
  [§ Pre-push hook](#pre-push-hook) is implemented — it is not in the tree yet).
  Distinct from a _tool hook_ (the harness's, under `.claude/hooks/`).
- **checker** and **check** — as in [§ Governance checker](#governance-checker):
  a checker is the whole tool; a check is one verification it runs. This checker
  runs one, the **commit-blob check**.
- **finding** and **severity** — as in § Governance checker: a finding is one
  thing a check reports, in the same shape (path, line, reporting check,
  severity, message) with each checker's own check names, declared in its own
  types home. Its severity is `error` (sets exit 1) or `advisory` (printed,
  never affects the exit code).
- **hook index** — the index git hands its commit hooks in `GIT_INDEX_FILE`.
  Under a pathspec commit (`git commit -- <paths>`, git's default `--only`) it
  is a temporary index holding HEAD plus the named paths, their content taken
  from the working tree, so a peer's staged entries are not in it. Under a plain
  `git commit`, `git commit --include`, or a merge, it is the repository's own
  index; under the first two, a peer's staged entries are in it. `git commit -a`
  also takes every tracked file's working-tree changes, a peer's unstaged edits
  included. Run outside any hook, the checker reads the repository's own index.
- **base tree** — what the hook index is compared against: HEAD's tree, or the
  empty tree on a branch with no commit yet.
- **changed path** — a path whose hook-index entry differs from the base tree:
  added, modified, deleted, or changed in type. A renamed file is two changed
  paths, the old deleted and the new added.
- **commit path** — a changed path the hook index still holds (not deleted).
- **hook-index reading** — the listing of changed paths and the reading of blobs
  from the object store: this checker's.
- **commit blob** — the content the hook index records for a commit path:
  exactly what the commit will record.
- **checked path** — a commit path that is a regular file (not a symlink, not a
  submodule), that prettier infers a parser for, and that is not
  prettier-ignored.
- **prettier-ignored** — ignored under prettier's own resolution of the root
  `.gitignore` and `.prettierignore`.
- **format outcome** — one per checked path: `formatted` (the answer
  `npx prettier --check` gives for that content at that path, under the
  configuration resolved for it, `.editorconfig` included), `unformatted`, or
  `unparseable` (prettier cannot parse the blob; never read as formatted).
- **peer** — another session staging into the same index
  ([DEV.md § Shared-worktree git mechanics](../DEV.md#shared-worktree-git-mechanics)).
- **the bypass** — `SKIP_GOVERNANCE_HOOKS=1` in the committing environment,
  exactly `1`: the staged-format checker passes and prints one line saying it
  was bypassed. It is the human's; an agent never sets it — blocked on something
  it cannot fix in its own files, it stops and reports. It does not touch the
  tool hooks under `.claude/hooks/`. Distinct from git's `--no-verify` and
  husky's `HUSKY=0`, which skip the git hooks without running them, and from the
  determined bypass of
  [the tool hooks' threat model](../.claude/hooks/README.md#threat-model).
- **fails closed** — anything that stops a checker from finishing (a git error,
  prettier failing to load, an unreadable blob) blocks the commit with a message
  naming what failed. The opposite of the tool hooks' _fail-open_, on purpose: a
  checker that passed because it could not run would pass the very commit it
  exists to stop.

### Boundary

- Reads the hook index, the object store, and prettier's configuration and
  ignore files in the working tree.
- Never writes the working tree, any index, a stash or a prettier cache, and
  never runs `git status` (which rewrites the index).
- Judges every merge commit as well as every commit: it runs as the
  pre-merge-commit hook too, so an automatic `git merge` and a conflicted merge
  finished with `git commit` are both judged. A fast-forward records no commit
  and runs no hook. Under a merge every path the other side changed is a commit
  path, so drift the other side brought — through a `git pull` that merges, too
  — blocks the merge.
- Judges each commit blob whole, not the lines that changed: a file carrying
  older drift — renamed, or touched by one line — blocks the first commit that
  records it.
- Cannot tell whose file a path is. Under a pathspec commit every checked path
  is one the committer named; under a plain commit a peer's staged entry, and
  under a merge the other side's file, can be the one that blocks.
- Configuration comes from the working tree, not the commit: a peer's
  uncommitted edit to prettier's configuration or ignore files judges everyone's
  commits.
- Judges more kinds than `npm run format:check`, whose glob in `package.json`
  names fewer: a css, html, jsonc or yml drift blocks here and goes uncounted
  there.
- Not covered: deleted paths; symlinks and submodules; paths prettier infers no
  parser for; prettier-ignored paths; lint; commits git makes without running
  pre-commit or pre-merge-commit (`git revert` runs neither; `git cherry-pick`,
  `git rebase` and `git am` are unmeasured); a commit whose git hooks were
  skipped.

### Exit

- `0` — every checked path is formatted, there are none, or the bypass is set.
- `1` — one `error` finding per unformatted path, with its fix
  (`npx prettier --write <path>`, then stage it — for the committer's own
  files), and per unparseable path, whose fix is its syntax, or a
  `.prettierignore` line where the file is malformed on purpose.
- `1` — the checker could not finish (fails closed).

### Running

`.husky/pre-commit` and `.husky/pre-merge-commit` each run
`node scripts/check-staged-format.mjs`. Under a pathspec commit git takes the
named paths from the working tree, so the pre-flight for one is
`npx prettier --check --ignore-unknown <paths that still exist>`; run standalone
(`npm run check:staged-format`), the checker judges the repository's own index
against HEAD — every staged entry, a peer's included — which is the pre-flight
for a plain commit. It needs node 20 or later: a git hook runs on whatever
`node` is first on the committer's `PATH`.

### Tests

The pure layer (the listing, the selection, the report) is tested with injected
strings in `lib/check-staged-format/tests/`, touching no filesystem and no
process. What a hook index holds is provable only in a real git, so
`scripts/tests/` holds integration tests that shell out to git in throwaway
repositories under the OS temp directory, isolated from every global and system
git configuration; they never touch this repository's index or working tree.
That departs on purpose from the governance checker's and the oracle's tests
above. Run with `npm run test:unit scripts/`; `npm run typecheck:scripts`
enforces the typedefs.

## Security trigger

The per-commit security pass's trigger
([the `adversarial-review` skill § A pass per commit and a coverage check before a push](../.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
It reads what one commit changes — the staged change, or a commit already made —
and names every reason that change fires the commit's security pass, and every
governance document it touches, each of which owes checklist 6, run fresh, with
its security item. It judges a change against [the lists](#the-lists), never
whether a line is harmful: a reason is a reason to run the pass, not a finding.
Sketch: [DOCS.md § Security trigger](./DOCS.md#security-trigger).

### Ubiquitous language

The terms of [§ Staged-format checker](#staged-format-checker) — git hook, hook
index, base tree, changed path, peer and fails closed — mean the same here, and
its parse of git's raw listing is the one the trigger uses. The terms of
[§ Shared leaves](#shared-leaves) — raw listing and patch, section and record,
type change, stat-only record, changed file, new mode and new object, binary and
added line — mean the same here too, and its unified-diff reading is the one the
trigger uses.

- **change** — what one commit changes, read from one of two **change sources**:
  the **staged change** — the index git names in `GIT_INDEX_FILE` (the hook
  index, inside a git hook), or the repository's own, against the base tree — or
  a **commit change**: one commit, named by its full object name, against its
  one parent, or against the empty tree for a root commit. A merge commit has no
  commit change; it is refused.
- **raw listing**, **patch** and **numstat** — the same plumbing diff over a
  change, run once for each: the raw listing and the patch of
  [§ Shared leaves](#shared-leaves), whose sections pair with its records as
  that section says; and each changed path's added and removed line counts, or
  `-` and `-` for a file git counts as binary.
- **trigger path** — a path one of [the lists](#the-lists)' path entries
  matches.
- **agent definition** — any `.md` file under `.claude/agents/`, at any depth (a
  nested file loads). **Skill** — a `.claude/skills/<name>/SKILL.md`. Both are
  recognized with ASCII case folded, as every path here is.
- **fenced block** — the text between a file's first line, exactly `---`, and
  the next line that is exactly `---`. The harness ends the **frontmatter**
  earlier, at the first `---` anywhere, so a `---` inside the fenced block hides
  every key after it from the harness. **Frontmatter sides** — both sides of a
  changed agent definition or skill, whole, read from the object store by the
  object names the raw listing records; a side the path lacks is none.
  **Grant-or-load key** — a frontmatter key in [the lists](#the-lists) that
  grants an agent or a skill tools or permissions, or loads something into it.
- **reason** — one thing that fires the security pass: its kind, its path, its
  line for a line reason, and its detail. The kinds are `path`, `binary`,
  `symlink`, `submodule`, `agent-or-skill-added`, `frontmatter`, `sink`, `build`
  and `coverage-directive`.
- **fires** — said of the trigger, when the change has at least one reason: the
  commit's security pass then runs at the `security` dial's level.
- **governance document** — any changed path inside a `.claude/` folder, the
  root's or a nested one (`<dir>/.claude/<any>`), at any depth: its skills,
  agent definitions and `.claude/commands/<any>`, its `README.md`, and every
  other path there, those that are also trigger paths included; any
  `<dir>/CLAUDE.md` or `<dir>/CLAUDE.local.md`, at any depth, the root's
  included; or a root `AGENTS*.md`, `DEV.md`, `HUMANS.md`, `CONTRIBUTING.md` or
  `CODE-OF-CONDUCT.md`. It is named whether or not a reason fires: it owes
  checklist 6, run fresh, with its security item — the human's rule — and a
  commit that touches one and fires no reason gets no pass of its own.
- **trigger result** — the reasons and the governance documents, each in listing
  order.

### The lists

A commit fires the pass where it:

- touches one of these paths: `package.json`, `package-lock.json`, `.npmrc`,
  `patches/**`, `.github/**`; the build-time code `docusaurus.config.ts`,
  `src/plugins/**`, `sidebars/**` and `babel.config.js`; `scripts/**`,
  `.husky/**`, `.vscode/**`, `.claude/settings*.json`, `.claude/hooks/**`,
  `.claude/commands/<any>`, `.claude/workflows/<any>` and `.mcp.json`; and the
  configs that decide what passes — `eslint.config.mjs`,
  `eslint.fix.config.mjs`, `eslint-rules/**`, `vitest.config.ts`,
  `vitest.workspace.ts`, `stryker.config.mjs`, `stryker/**`, `tsconfig*.json`,
  `.prettierrc.json`, `.prettierignore`, `.editorconfig`,
  `.markdownlint-cli2.jsonc`, `.ls-lint.yml`, `.gitignore` and any
  `.gitattributes`, which decides what a diff shows — a `path` reason;
- touches a path git renders as binary, whose lines no grep reads — a `binary`
  reason;
- adds or changes a symlink, whatever its target — a `symlink` reason;
- adds or changes a submodule, whatever commit it records — a `submodule`
  reason;
- adds, renames or copies an agent definition or a skill — an
  `agent-or-skill-added` reason — or changes a frontmatter key that grants or
  loads: in an agent definition `tools`, `disallowedTools`, `permissionMode`,
  `skills`, `mcpServers`, `memory`, `hooks` or `model`; in a skill
  `allowed-tools`, `disallowed-tools`, `hooks`, `model`, `context` or `agent` —
  a `frontmatter` reason;
- adds a line that carries an HTML, eval, message, iframe, process or storage
  sink, or a URL or model source — in `src/**` (a `sink` reason) or in the MDX
  under `spiralearn/**` (a `build` reason), where a read of the environment, the
  file system or the network counts too; or
- adds, in `src/**`, a coverage or mutation directive (a v8, c8 or
  `node:coverage` ignore, a Stryker disable) — a `coverage-directive` reason —
  which the pass judges as
  [checklist 4](../.claude/skills/adversarial-review/checklists.md#4-code)'s v8
  ignore pair item whatever threat model its path falls under — anything else it
  hides is a gate weakened.

How each is recognized — every path compared with ASCII case folded, since a
case-insensitive file system checks out `SCRIPTS/<name>.mjs` where
`scripts/<name>.mjs` would be:

**Paths.** Each entry, read as a glob, is matched against the changed file's
whole repo-relative path, whatever the file's status: an entry with no `*` names
exactly that path at the repository root; `*` stands for any run of characters
within one path segment; `<dir>/**` stands for every path under `<dir>/`, and so
does `<dir>/<any>` — the form an entry naming a folder that does not exist yet
takes, so the governance checker reads it as a placeholder; `<dir>/` in a
glossary entry stands for any folder, the root included; and `.gitignore`,
`.prettierrc.json`, `.editorconfig`, `.markdownlint-cli2.jsonc` and "any
`.gitattributes`" match at any depth, each as `**/<name>`. `package.json`,
`package-lock.json` and `tsconfig*.json` match at the root only. A file gets one
`path` reason, for the first entry it matches in the order above.

**Binary.** A changed file whose patch says `Binary files … differ`, or whose
numstat record is `-` and `-`, whatever its status. A type change is binary when
either of its two sections says so, or its numstat does, and then carries no
added lines from either section. Otherwise the two must agree: a `Binary files`
line on a file the numstat counts, or added lines on a file the numstat calls
binary, fails closed.

**Symlink.** A changed file whose new mode is `120000`, added, modified or made
from another kind.

**Submodule.** A changed file whose new mode is `160000`, added, modified or
made from another kind, whatever commit it records.

**Agents and skills.** Git's listing never pairs renames, so a renamed or copied
agent definition or skill is an added one. A modified one fires exactly one
`frontmatter` reason, and no key is compared, at the first of these that holds
for either side: its fenced block holds `---` anywhere on a line; it has no
fenced block, or its block makes the pinned `yaml`'s
`parse(block, { logLevel: 'error' })` throw — a duplicate key included — or
parses to anything but a mapping; or its parsed frontmatter holds a `<<` merge
key, at any depth, which parsers read differently. Otherwise it fires one
`frontmatter` reason per grant-or-load key of its kind whose value differs, a
key added or removed included, in the order above. Values are compared as
parsed, so requoting one changes nothing. A `name` change needs no key:
[§ Governance checker](#governance-checker)'s roster holds an agent definition's
name to its file's stem, so renaming an agent is an add.

**Lines.** The patterns, as `grep -aE` reads them:

```sh
SINK='innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|document\.write|srcdoc|createObjectURL|postMessage|onmessage|addEventListener\( *.message|new Worker\(|createElement\( *.iframe|<iframe|location\.(hash|search)|URLSearchParams|local-llm|eval\(|(^|[^a-zA-Z.])Function\(|import\(|child_process|execSync|execFile|spawnSync|spawn\(|exec\(|shell: *true|localStorage|sessionStorage'
BUILD='process\.env|node:|fs/promises|from .(fs|https?|net|os|dns).|require\( *.(node:)?(fs|https?|net|os|dns).|fetch\('
HINT='[cv|]8 ignore|node:coverage|Stryker (disable|restore)'
```

- `sink` — an added line of a file under `src/` that SINK matches;
- `build` — an added line of an `.mdx` file under `spiralearn/`, at any depth,
  that SINK or BUILD matches;
- `coverage-directive` — an added line of a file under `src/` that HINT matches.

Each pattern is matched as a regular expression with the `s` and `u` flags
against the added line's text, its `+` marker removed: SINK's `^` matches at the
text's start, where grep's matched after the marker, and `.` matches any
character of the line, as grep's does. A line both SINK and HINT match gives
both reasons. Lines are read by the patch's own hunk counts, so an added line
whose text opens with `++` and a space is judged too.

### Boundary

- Reads git only, read-only, through plumbing: one change's raw listing, patch
  and numstat, and the frontmatter sides from the object store, whole. It never
  reads the working tree and never runs a porcelain diff, so no diff
  configuration (`diff.external`, `diff.mnemonicPrefix`, `diff.noprefix`, color,
  a textconv driver) reshapes what it reads; it never refreshes the index.
- Every git call runs with the repository's file-system monitor off
  (`-c core.fsmonitor=false`), so no configured monitor program runs; with
  replace refs ignored (`--no-replace-objects`), so no local replace ref swaps a
  commit's content after its name is checked; and at the repository's top level,
  so given paths are repo-relative wherever it is run from. Its three diff calls
  carry `--ignore-submodules=none`, so a `.gitmodules` entry with `ignore = all`
  — in the working tree, staged or not — or a `submodule.<name>.ignore` setting
  never hides a submodule from it.
- Writes nothing: no index, working-tree file, ref or stash.
- The staged change is whatever the index holds: inside a git hook, the hook
  index; run by hand, the repository's own index — every staged entry, a peer's
  included — unless `-- <path>…` limits it.
- Judges added lines only, and shape only: a removed line, a line's context, and
  whether a matched line is harmful are not its judgement. A line the author
  reads as one of these fires the pass too: a trigger that prints nothing is not
  a clearance.
- A governance document fires no reason by being one: it is listed, and its
  checklist 6 review, run fresh on the `review` dial's model, carries the
  security item. A nested `.claude/` folder is one too, and only that: the
  trigger paths and the agent and skill reasons match the root's `.claude/`
  alone, so that review's security item is what reads it.
- Not covered: binding a commit to the index state its pass read; a fingerprint
  of the governance files; checking that a worker's commit stays inside its
  brief's paths; HUMANS.md's commands, and `.gitmodules` (a change to it fires
  nothing, though its `ignore` settings never hide a submodule); an amend's
  whole change — under `git commit --amend` the base is the commit being
  replaced, so the staged change is only the amend's own delta, while `--sha` on
  the amended commit reads it whole; binary as git decides it under the
  committer's attributes — an uncommitted `.gitattributes`,
  `.git/info/attributes` or a `core.attributesFile` that sets `diff` shows a
  binary file as text, the numstat and the patch agree, and `binary` does not
  fire (`--attr-source`, which would pin the attributes, needs git 2.40); a
  graft in `.git/info/grafts`, which is local to the repository and which
  `--no-replace-objects` does not turn off — a graft naming a commit as its own
  parent makes `--sha` read that commit as changing nothing (measured, git
  2.39.5).

### Output

On stdout, and the cause on stderr, every line passes through the escape step of
[§ Shared leaves](#shared-leaves), which prints each control, format, line- or
paragraph-separator and default-ignorable character as `\u{<hex>}`:

- `fired: <kind> <path>[:<line>] — <detail>` — one per reason, the colon and the
  line number only for a reason with a line;
- `governance document: <path> — checklist 6, fresh, with its security item` —
  one per governance document;
- then `trigger: fired (<n>)`, `<n>` the number of reasons, or
  `trigger: not fired`.

A reason's detail: `path` — the entry it matched, as a glob in the list's own
case, never the file's own path (any file under the `.claude/commands/<any>` or
`.claude/workflows/<any>` entry prints that entry with `**` in place of `<any>`,
and a nested `.gitignore` prints `**/.gitignore`); `binary` — `rendered binary`;
`symlink` — `symlink to <target>`, the target being its added line's text, or
`symlink` when it has none (a type change git counts binary); `submodule` —
`submodule at <object name>`, the commit it records; `agent-or-skill-added` —
`agent definition added` or `skill added`; `frontmatter` — the key whose value
differs, `--- between the frontmatter fences`, `frontmatter does not parse`, or
`merge key in the frontmatter`; `sink` and `build` — the line's text;
`coverage-directive` — the line's text and
`— judged as checklist 4's v8 ignore pair item`, joined by a space. A line's
text, a symlink's target included, is cut to its first 200 characters, then `…`,
when it is longer.

Reasons come in listing order; within a file, `path`, `binary`, `symlink`,
`submodule`, `agent-or-skill-added` and `frontmatter`, then its added lines in
line order, a line's `sink` before its `coverage-directive`. Governance
documents come in listing order.

### Exit

- `0` — the change was judged and the trigger did not fire.
- `3` — the change was judged and the trigger fired. The status comes from the
  trigger result, never from the printed text, so an added line holding
  `trigger: not fired` still exits `3`.
- `1` — it could not finish (fails closed): an argument other than one
  `--sha <sha>` and a `--` followed by at least one path; a sha that is not a
  commit's full lowercase object name (40 or 64 hex characters), or a merge
  commit's; a given path that matches no record of the change — a typo, or a
  path with nothing staged; a git call that failed, outside a repository
  included; or a patch that does not pair with its listing or its numstat. The
  cause goes to stderr as `security-trigger: <cause>`, escaped; it never reports
  `trigger: not fired` for a change it could not read whole.

### Running

`npm run check:security-trigger` (`node scripts/security-trigger.mjs`) judges
the staged change; `npm run check:security-trigger -- --sha <sha>` judges one
commit; `npm run check:security-trigger -- -- <path>…` limits either to those
repo-relative paths, each matched literally, never as a glob. Node 20 or later,
as above. npm reports a fired trigger's exit `3` as a failed command and a `&&`
chain stops there: a fired trigger is a result, so read the status (§ Exit), not
npm's verdict.

### Tests

The pure layer — the judgement — is tested with injected strings in
`lib/security-trigger/tests/`, beside property tests written with fast-check;
pairing the patch with its listing is tested in `lib/shared/tests/`
([§ Shared leaves](#shared-leaves)). The reading is tested in-process against
throwaway repositories made by `scripts/tests/temp-repo.ts`, its git calls given
the repository's working directory and isolated environment, so mutation testing
reaches it; `scripts/tests/security-trigger.test.ts` runs the entry as a child
process in such repositories, as
[§ Staged-format checker](#staged-format-checker) describes. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.

## CI dry run

Runs `.github/workflows/ci.yml`'s `validate` job on this machine the way GitHub
runs it, so an agent knows before it asks the human to push whether that job
will pass — not the `gauge-node-20` job, which no local check runs. It drives
[act](https://github.com/nektos/act), which runs that job in a container built
from a runner image, so it needs a running Docker daemon and `act` on `PATH`. It
has two modes: one checks what would be pushed, the other the current tree.
Sketch: [DOCS.md § CI dry run](./DOCS.md#ci-dry-run).

### Ubiquitous language

- **workflow** — `.github/workflows/ci.yml`. The dry run never edits it: what
  the steps are is the workflow's to say, not this tool's. Push mode runs the
  workflow as committed; tree mode runs it as it stands in the working tree.
- **job** — the workflow's `validate` job, the one job the dry run runs. Its
  name is this tool's one piece of knowledge about the workflow: act is told to
  run that job by name, so a job act would otherwise skip cannot pass as green.
- **runner image** — the container image act runs the job in, standing in for
  GitHub's `ubuntu-latest` machine. It is **pinned**: named by digest, not by a
  tag, and run as `linux/amd64`, GitHub's architecture, whatever the host's.
- **preflight** — the first phase: `act` is on `PATH`, the Docker daemon
  answers, and (push mode) HEAD is on a branch. Its **preflight result** either
  lets the run go on or names what failed and its fix; there is no fallback that
  runs the workflow without a container.
- **HEAD clone** — a depth-1 clone of HEAD's branch, made from this repository's
  local object store (never from `origin`), whose HEAD must equal the HEAD
  recorded before cloning, or the given commit when one is named. Its `origin`
  is set to this repository's `origin` URL, so the workflow sees the repository
  name it sees on GitHub (for a repository with no `origin`, the dry run removes
  the clone's own `origin`, which would name the local path, and the banner says
  so). It holds exactly what `git push` would send: no uncommitted, staged,
  untracked or peer work.
- **push mode** — `npm run ci:act`: the job runs on the HEAD clone. Off `main`
  the workflow would run on GitHub through `pull_request`, not `push`; naming
  the job makes it run either way.
- **given commit** — the commit push mode's `--head <sha>` names, as a full
  object name (40 or 64 lowercase hex digits, as `git rev-parse HEAD` prints
  it): `node scripts/ci-act.mjs --head <sha>`, or
  `npm run ci:act -- --head <sha>` (without the `--`, npm keeps the flag for
  itself). When one is named, the HEAD clone must be that commit or the run
  stops before act starts, with exit `3`, so a commit landing between the moment
  whatever runs the dry run reads HEAD and the clone is never checked in its
  place — so a git pre-push hook can run the dry run on the commit it pushes; a
  branch tip that moved past the given commit is refused, not fetched around.
  Push mode only.
- **invocation** — what the command line asks for: the mode, and in push mode
  the given commit, if any. One the dry run cannot read — `--head` without a
  full object name after it, a second `--head`, `--head` with `--tree`, or any
  argument other than `--tree`, `--head` and the name after `--head` (so
  `--head=<sha>` and a bare object name are refused too) — stops the run with
  exit `3` before the preflight, naming the argument and the accepted forms.
- **tree mode** — `npm run ci:act:tree`: the job runs on a copy of the working
  tree as it stands — tracked files with their uncommitted changes and untracked
  files, minus what act's ignore matcher excludes (the repository's `.gitignore`
  files; not `core.excludesFile`). In a shared worktree the tree carries peers'
  uncommitted work too, so a tree-mode result is not a verdict on the push.
- **interrupt** — SIGINT, SIGTERM or SIGHUP received by the dry run itself, in
  any phase. Distinct from act being **killed**, which is act's own death by any
  signal, from any source.
- **verdict** — the job's outcome: it passes when every blocking step passes. A
  step the workflow marks `continue-on-error` may fail inside a passing job.

### Boundary

- Never touches this repository's working tree, index, stash or refs. Its own
  git calls run without the variables git treats as repository-local (the list
  `git rev-parse --local-env-vars` prints: `GIT_DIR`, `GIT_INDEX_FILE`,
  `GIT_WORK_TREE`, `GIT_OBJECT_DIRECTORY`, `GIT_COMMON_DIR` and the rest), so no
  inherited value redirects them. The HEAD clone reads committed objects only;
  tree mode copies the tree into the container and never binds it, which would
  let the job's `npm ci` rewrite the real `node_modules`.
- Never fetches from or pushes to `origin`. Network traffic is act pulling the
  runner image and the workflow's actions from GitHub, and the job's own npm
  upgrade and `npm ci`.
- Configuration act would otherwise read on its own: the dry run passes the
  pinned image mapping on act's command line, where it wins over any `.actrc`,
  and points its `.env`, `.secrets` and `.vars` inputs at an empty file. Other
  flags in a `.actrc` — `~/.actrc`, one in the directory act runs in, or
  `$XDG_CONFIG_HOME/act/actrc` — still reach act.
- Writes outside the repository: the HEAD clone in the OS temp directory,
  removed when the run ends, including on an interrupt, though not when the dry
  run is killed outright (SIGKILL); act's caches under `~/.cache/act` and
  `~/.cache/actcache`; Docker's runner image (1.63 GB, measured 2026-09-29) and
  act's tool-cache volume, kept between runs and shared by every act run on the
  machine, so the npm the job installs stays in its node for the next run; the
  job's container and volumes are removed when the run ends, passing or failing.
- Not identical to GitHub: the runner image is a close copy of GitHub's, not
  GitHub's own; on an arm64 host amd64 is emulated, and a push-mode run took 403
  s (measured 2026-09-29).
- A push-mode verdict covers the HEAD it names — the given commit, when one is
  named; a commit landing between the dry run and the push is not covered, and,
  with no given commit, neither is one landing between the moment whatever runs
  the dry run reads HEAD and the clone. Which commit to give, and judging that
  it is the one being pushed, is that caller's; the dry run only refuses a clone
  that is not it. Two dry runs at once on one machine are unsupported; what they
  do is unmeasured.

### Exit

- `0` — the job passed.
- `1` — act exited nonzero, was killed or could not start, or the run was
  interrupted. Usually a blocking step failed; act also exits nonzero when it
  cannot pull the image or an action, or Docker fails mid-run — the log says
  which. An interrupt in any phase ends the run with `1`, whatever act's own
  status and whatever failed after it: act, if running, receives exactly one
  SIGINT, and in push mode the HEAD clone is removed.
- `2` — the preflight failed, or the HEAD clone could not be made or did not
  match the HEAD recorded before cloning, with no interrupt: the dry run could
  not run here. The message names what failed and its fix.
- `3` — the invocation could not be read, or the HEAD clone is not the given
  commit, with no interrupt: the caller's mistake, or a branch that moved after
  the caller read it, never a reason to run something else in its place. The
  message names what failed and its fix.

### Running

Start Docker, then `npm run ci:act` before asking the human to push, and
`npm run ci:act:tree` to try the working tree before committing. act's output is
streamed as it runs, after one banner line: in push mode, the HEAD sha checked;
in tree mode, that the tree is checked as it stands, peers' uncommitted work
included, and that the result is not a verdict on the push.

### Tests

The pure layer (the invocation from the arguments, act's argument list, the
preflight result from its probes, the exit code from act's outcome, the banner,
the git environment's isolation) is tested with injected values in
`lib/ci-act/tests/`. The HEAD clone is proven in the integration tests of
`scripts/tests/`, in throwaway repositories as
[§ Staged-format checker](#staged-format-checker) describes: the clone holds
HEAD's tree and none of a dirty edit, a staged file or an untracked file; it is
shallow, sits directly under the temp root, and its own `origin` remote carries
the repository's URL; an inherited `GIT_DIR` and `GIT_INDEX_FILE` pointing at
another repository do not redirect it; a repository with no `origin` gives a
clone with no remote; a branch other than the one HEAD is on is refused by the
HEAD check; a given commit that is not the branch's tip is refused, one that is
its tip is the clone's HEAD, and a given commit that is the tip of a branch HEAD
is not on is cloned though HEAD is elsewhere; a failed stage leaves nothing
under the temp root; and the source repository's status and index are unchanged.
Verified by reading only: the HEAD-mismatch refusal for a commit landing
mid-clone when no commit is given; with one given, the same refusal is tested by
giving a commit that is not the branch's tip. Verified by hand, since it needs
Docker: a `--head` naming a commit that is not the branch's tip exits `3`
through the entry, before act starts; the act run itself, the clone's removal
after a run, and the interrupt rule: a terminal interrupt and one sent to the
entry alone, during Preflight, Stage (push mode) and Run, each exit `1`, leave
no clone and no act container, and reach act once.

## Pre-push hook

The git hook that runs before a push. Git runs it after `git push` has talked to
the remote and before it sends anything, to stop a push CI would fail. It is a
contract with no implementation yet: `scripts/pre-push.mjs` prints "pre-push:
not implemented", `.husky/pre-push` is not in the tree
(`git ls-files -- .husky/pre-push` prints nothing), and its tests are skipped,
so no push is checked locally. Once implemented, it refuses a push of anything
other than HEAD, then runs [§ CI dry run](#ci-dry-run) on HEAD, or — when the
dry run cannot run — the `validate` job's blocking steps on the working tree.
The dry run sits here, at the push, rather than as a step of routine work, where
it would be wasteful and slow. Sketch:
[DOCS.md § Pre-push hook](./DOCS.md#pre-push-hook).

### Ubiquitous language

The terms of [§ Staged-format checker](#staged-format-checker) — git hook and
fails closed (here: exit `2`) — mean the same here, and so do § CI dry run's
HEAD clone and given commit. **Peer** is widened: another session working in the
same worktree, whether or not it stages.

- **push line** — one line of what git hands the hook on stdin: the local ref,
  the local object, the remote ref and the remote object, as `git help githooks`
  states. A deletion's local ref is `(delete)` and its local object all zeros; a
  local commit named by something git cannot expand (`HEAD~`, an object name)
  arrives as it was typed. The hook reads stdin whole before anything runs.
- **pushes HEAD** — said of a push line whose local object, peeled to a commit,
  is HEAD's commit. Judged by commit, never by name: `main`, `HEAD:main`,
  `<sha>:main`, HEAD pushed to another branch, and a tag at HEAD all push HEAD.
- **HEAD facts** — what the hook reads from the pushed repository for its
  judgement: HEAD's commit, and each push line's local object peeled to a
  commit, or to nothing when it names no commit or is not in the repository.
- **push judgement** — what at least one push line and the HEAD facts come to:
  refused, naming every refused line, or a push check of HEAD's commit.
- **refusal** — the hook stops the push without sending it: before any push
  check, for push lines that do not push HEAD, naming every one with what failed
  and its fix; or after the dry run's exit `3`, printing the dry run's own
  message and fix. One refusing line refuses the whole push. Its fix depends on
  the line's kind:
  - **not HEAD** — the line's commit is not HEAD's. The fix is to push HEAD, or
    the human's `--no-verify`; never to check the other commit out, which in a
    shared worktree would move HEAD under every peer.
  - **not a commit** — the line's object peels to no commit (a tag of a tree,
    say). The fix is the human's `--no-verify`.
  - **deletion** — the line deletes a remote ref and pushes no commit; its fix
    names `--no-verify`.
- **nothing to push** — no push lines. git 2.39 runs the hook even when every
  ref is up to date (a skipped test in `scripts/tests/pre-push.test.ts` pins it
  once un-skipped), and is believed to leave out of stdin the refs it has
  already rejected (unmeasured), so a push whose every ref git rejects would
  arrive empty too. The hook passes with one line printed and runs no check; git
  then reports any rejection itself.
- **push check** — what a push that pushes HEAD gets: once per push, however
  many lines it has and whatever the remote. It is the dry run, or the fallback.
- **the dry run** — § CI dry run in push mode, with HEAD's commit as its given
  commit. It probes act and Docker itself; the hook probes neither. Its exit `2`
  (it could not run here) sends the hook to the fallback; its exit `3` (the
  clone is not the given commit — HEAD moved after the hook read it — or its
  invocation was wrong) is a refusal, never a fallback. It keeps its own rule
  that nothing runs the workflow without a container; the fallback lives only
  here.
- **dry-run outcome** — what the dry run's end means to the hook: passed (exit
  `0`), not run (exit `2`), refused (exit `3`), or failed (exit `1`, any other
  status, or a death by signal — a signal never sends the hook to the fallback).
- **excluded commands** — the `run:` commands the fallback leaves out, each
  compared whole: `npm ci`, which would rewrite the shared `node_modules`, and
  `npm install -g npm@11.20.0`, which would reinstall npm on the pusher's
  machine at every push. The second must name ci.yml's npm upgrade step word for
  word — `validate` and `gauge-node-20` each run it — so those steps and this
  entry change together; `scripts/tests/check-merge-steps.test.ts` pins that
  every excluded command is one of `validate`'s steps, and
  `scripts/tests/pre-push-steps.test.ts`, skipped until the hook is built, will
  pin it for the fallback.
- **fallback** — the dry run's job's `run:` steps less the excluded commands,
  read from the working tree's ci.yml at each push and run on the working tree
  as it stands with `CI=true`, in ci.yml's order, stopping after the first
  blocking step that fails, as a GitHub job does. Every fallback step ci.yml
  does not mark `continue-on-error: true` blocks; a step it marks runs and never
  blocks. It runs whenever the dry run exits `2` — a silent Docker daemon, a
  missing act, a detached HEAD, or a HEAD clone that could not be made — and
  says so loudly. **It is not a verdict on the push:** it judges the tree, with
  every uncommitted and untracked file in it, peers' included.
- **fallback step** — one of the job's `run:` steps as the fallback runs it: a
  plain command, run without a shell, blocking unless ci.yml marks it
  `continue-on-error: true`. The hook reads the steps through an allow-list: a
  one-line `- run:` whose words use only letters, digits and
  `@ % + = : , . / _ -` (nothing a shell would interpret), with no key under it
  but `continue-on-error: true`; a `- uses:` step, which the fallback skips, may
  carry only a `with:` block, and its `uses:` line may end in a comment
  (`# v4.4.0` after a pinned commit); no step may carry a `name:`. Any other
  step form — a `run: |` block, a named step, a quote, `&&`, `$`, a step's `if:`
  — makes the hook fail closed rather than misrun or skip the step. It reads the
  workflow and the job around the steps through a deny-list: the job and the
  workflow carry no `env:` or `defaults:`, and the job no `if:`, `container:`,
  `services:` or `strategy:`; every other key (all but `jobs:` and `steps:`),
  `name:`, `on:`, `runs-on:` and `permissions:` among them, is read past with
  its keys unread. A line the reader reads past — a comment line wherever it
  stands, or any line inside a read-past key or a `with:` block — is read past
  whole, a trailing comment included; a trailing comment on a line the reader
  interprets (`jobs:`, the job, `steps:`, a `run:` line, or a key directly under
  a step) fails closed, a `uses:` line excepted (a line read past never changes
  what runs, and a line the reader interprets is read exactly, so no comment can
  pass for part of it).
- **fallback outcome** — what the fallback's steps come to: it passes only when
  at least one blocking step ran and every blocking step ran and passed.
- **interrupt** — SIGINT, SIGTERM or SIGHUP received by the hook itself, in any
  phase. The running child's process group is sent one SIGINT and waited for.
- **time limit** — 20 minutes over the whole hook, the dry run and the fallback
  together. Reaching it ends the push check as an interrupt does.
- **run lock** — a second push check never starts while one runs. The lock is
  one file per user, named with the user's id, in the OS temp directory,
  whatever the repository or worktree, since two dry runs at once are
  unsupported; it is created exclusively and holds the hook's process id and,
  once a child starts, the child's process-group id. A second hook finds it and
  stops, naming both ids and the lock's path; a lock is taken over only when
  neither the hook nor the child's group still runs. An `npm run ci:act` started
  outside the hook does not take the lock, so it can still overlap a push check.
- **push bypasses** — `git push --no-verify` skips the hook without running it,
  and it is the human's. `HUSKY=0` is a second, silent skip the human holds
  beside it: husky's own runner exits 0 before the hook runs. § Staged-format
  checker's bypass, `SKIP_GOVERNANCE_HOOKS=1`, does not reach this hook. Neither
  push bypass is an agent's: `--no-verify` is the human's, and setting `HUSKY`
  is forbidden to agents by [AGENTS.md § Git Policy](../AGENTS.md#git-policy),
  which also leaves pushing itself to the human.

### Boundary

- Reads stdin whole before it spawns anything, HEAD, each push line's local
  object peeled to a commit, and — when the fallback runs — the working tree's
  ci.yml and `package.json`'s `engines`. The two arguments git passes (the
  remote's name and URL — the URL twice for a push to a URL) are not used. A
  terminal on stdin is refused at once rather than waited on.
- Its git calls and its children run without the variables
  `git rev-parse --local-env-vars` lists as repository-local, as § CI dry run's
  do, so no value git exported for the push redirects them.
- The pushed repository is the one git runs the hook in, while the dry run finds
  its repository from where its own script lives. So before any push check the
  hook refuses to go on unless the two are the same repository: the push check
  then always judges the repository being pushed, and a test in a throwaway
  repository never reaches the dry run.
- Never writes this repository's index, stash, refs or configuration, never
  fetches, and never pushes: the push is git's.
- Writes the run lock, and removes the lock it took (never another hook's) when
  it ends; and what the push check writes: the dry run, what § CI dry run ›
  Boundary says; the fallback, what its steps write into the working tree —
  `build/` and `.docusaurus/` (gitignored; a peer's running `npm start` uses
  `.docusaurus/` too), caches under `node_modules/`, a test bundle under `src/`
  that the unit run rebuilds, and Python's bytecode cache
  `.claude/hooks/__pycache__/` (all gitignored).
- The fallback runs on the host, not in the runner image: each tool a step calls
  is the first on the pusher's `PATH` — `node`, and `python3` for
  `npm run test:hooks`. Its banner names that node's version beside
  `package.json`'s `engines`, and the steps run either way. It leaves ci.yml's
  npm upgrade out, so its npm steps run on the pusher's own npm, whatever its
  version. A passing fallback can hide a failure at HEAD behind an uncommitted
  file, and cannot see a lockfile change.
- The dry run runs `validate` as committed at HEAD; the fallback reads the
  working tree's copy, so a peer's uncommitted edit to it changes which steps
  run. A dry run that fails for its own infrastructure — the image or an action
  cannot be pulled, Docker fails mid-run — exits `1`, so the push is blocked,
  never sent to the fallback; and a first run that must pull the runner image
  (1.63 GB) can pass the time limit and block too.
- Neither push check covers GitHub's own runner, a `pull_request` run on the
  merge commit, the `gauge-node-20` job, `.github/workflows/deploy.yml`, or the
  browser test project.
- The connection stays open. git runs the hook after it has talked to the
  remote, so an SSH connection idles for the length of the push check — 403 s
  and 652 s on two dry runs measured 2026-09-29, more when the runner image must
  first be pulled. Whether GitHub drops it in that time is unmeasured and
  accepted: if it drops, the push fails after the hook passed, and a re-push
  runs the push check again.
- Its code is the working tree's: husky runs `.husky/pre-push` from the working
  tree, so a peer's uncommitted edit to it, to `scripts/pre-push.mjs` or to
  `lib/pre-push/` changes the push check for everyone, and a deleted
  `.husky/pre-push` skips it silently.
- Stated limits: a child that ignores its SIGINT holds the push open, past the
  time limit; SIGKILL to the hook leaves the child's process group running, and
  its run lock with it, until that group ends — except in the moment between the
  child's start and its group being recorded; two hooks that find the same stale
  lock at once can both take it over; whether git itself outlives a terminal
  Ctrl-C while the hook cleans up, and whether a remote with several push URLs
  runs the hook once per URL, are unmeasured. A push cancelled from outside the
  terminal can leave its push check running; the run lock turns the retry into a
  stop naming it.
- Not covered: a push made with a push bypass, from another clone, or from
  GitHub's web interface.

### Exit

- `0` — the push check passed, or there was nothing to push. git sends the push.
- `1` — the push check failed: the dry-run outcome was failed, or the fallback
  outcome was failed; or the time limit was reached, or the hook was
  interrupted, in any phase.
- `2` — the hook could not run: a terminal on stdin, a malformed push line, a
  failing git call, a pushed repository that is not the scripts' own, a ci.yml
  the hook cannot read (a step outside the allow-list, a denied key, or no such
  job), another push check holding the run lock, or any error the hook did not
  expect (it catches every one). It fails closed; the message names what failed
  and its fix.
- `3` — the push was refused: push lines that do not push HEAD, each printed
  with its fix, or the dry run's exit `3`, its message and fix printed.

Any exit other than `0` makes git abort the push without sending anything.

### Running

`.husky/pre-push` runs `node scripts/pre-push.mjs "$@"`: git passes the remote's
name and URL as arguments and the push lines on stdin. By hand, with push lines
in a file: `npm run hook:pre-push -- origin <url> < <file>`. It needs node 20 or
later — the first `node` on the pusher's `PATH`, so a git client that does not
load the pusher's shell setup can reach an older one, and the hook then fails
and blocks the push; husky runs
`${XDG_CONFIG_HOME:-$HOME/.config}/husky/init.sh` before every hook, which is
where such a client's `PATH` can be set. With the dry run it takes minutes (see
Boundary); the fallback's time is unmeasured.

### Tests

The pure layer (the push lines from stdin, the judgement, the dry-run outcome
from its exit, the fallback outcome from its steps, the banner, and the reading
of ci.yml's steps) is tested with injected values in `lib/pre-push/tests/`.
`scripts/tests/pre-push.test.ts` runs real git in throwaway repositories, as
[§ Staged-format checker](#staged-format-checker) describes, and pushes only to
local bare repositories under the OS temp directory, never to `origin`: a
recording hook captures what git hands a pre-push hook for each kind of push
line, the up-to-date push included; the hook's own entry refuses each kind it
must refuse — not HEAD, not a commit, a deletion — with exit `3`, leaving the
bare repository's refs as they were; and it passes a push with nothing to push,
fails closed on a malformed push line and outside a repository, and judges the
repository it runs in whatever `GIT_DIR` it inherits. A push that reaches a push
check never runs through the entry in a test.
`scripts/tests/pre-push-steps.test.ts` reads this repository's ci.yml as the
fallback does, so a step outside the allow-list fails the tests before it fails
a push. Verified by hand, since they need a terminal, Docker or minutes: the
terminal-on-stdin refusal, the same-repository guard, the run lock, the dry run
and the fallback through the entry, the time limit, and interrupts during each.

## Merge check

The check an agent runs on its own branch, in that branch's own worktree, right
before the branch is merged into its base with `git merge --no-ff`. It refuses a
branch whose merge would commit a tree other than the one its steps judge — one
that lacks some of its base's commits, or whose worktree holds anything
uncommitted — and then runs the `validate` job's blocking steps on the worktree.
Because the base is already inside the branch, the merge commit records the
branch's own tree, so what the steps judged is exactly what the merge commits.
It never merges. The merge is the merging agent's, behind the gate
[AGENTS.md § Git Policy](../AGENTS.md#git-policy) gives — this check's ready
verdict and one fresh review of the merged state — and pushing stays the
human's. Sketch: [DOCS.md § Merge check](./DOCS.md#merge-check).

### Ubiquitous language

The terms of [§ Pre-push hook](#pre-push-hook) — fails closed and fallback
outcome — mean the same here. The merge steps are typed as the hook's fallback
steps — a command and whether it blocks — but they are a fixed list, never read
from ci.yml at a run; the hook's judgement of fallback outcomes is the one this
check uses.

- **base** — the local branch the merging branch is to be merged into, named by
  the check's one argument and looked up as the exact ref `refs/heads/<base>`:
  revision syntax (`~`, `^`, `:`, `@{`), a glob or a prefix never resolves.
  Never a remote-tracking ref, a tag or a commit name.
- **merging branch** — the branch HEAD is on in the worktree the check runs in,
  read as its full ref, so a tag of the same name never stands in for it.
- **inside** — the base is inside the merging branch (the branch contains it, in
  git's words) when the base's tip is an ancestor of HEAD's commit, or is HEAD's
  commit: every commit of the base is already in the branch, so the merge takes
  the branch's tree unchanged.
- **merged** — HEAD's commit is the base's tip or one of its ancestors: the
  branch adds nothing the base lacks.
- **clean** — the worktree has no modified, staged or untracked path; an ignored
  path (`node_modules/`, `build/`, a cache) does not count.
- **merge facts** — what the check reads for its judgement: HEAD's branch and
  commit, the base's tip, whether the base is inside the branch and whether the
  branch is merged, each path the worktree holds uncommitted, and the flags in
  the files the branch changes ([§ Provenance check](#provenance-check)).
- **expected tips** — the merging branch, HEAD's commit and the base's tip as
  read before the merge steps, which the re-inspection's merge facts must still
  show.
- **merge judgement** — what the merge facts come to: every refusal that
  applies, or ready.
- **refusal** — the check stops before or after the steps, naming what is wrong
  and its fix. Its kinds:
  - **invocation** — not exactly one argument, or an argument that starts with
    `-`; refused as the arguments are read, before git is asked anything.
  - **detached** — HEAD is on no branch.
  - **head is base** — HEAD's branch is the base itself, refused as that alone.
  - **base not a branch** — no local branch has exactly the base's name.
  - **not inside** — the base has commits the branch lacks, and the branch has
    commits the base lacks. The fix is to bring the base into the branch with a
    merge of the base, through the hooks — a merge too, under the same policy —
    and run the check again.
  - **merged** — the branch adds nothing to the base: HEAD is on the base's tip
    or behind it.
  - **unclean** — each path the worktree holds uncommitted, named.
  - **provenance** — a file the branch changes still holds a task reference the
    provenance check finds, each named with its line
    ([§ Provenance check](#provenance-check)): DEV.md's rule binds a file on
    touch, so the branch that touches it clears it.
  - **moved** — after the steps, HEAD's branch, HEAD's commit or the base's tip
    is not the one the check read before them.
- **merge steps** — `npm run typecheck`, `npm run format:check`,
  `npm run test:unit`, `npm run lint`, `npm run check:governance`,
  `npm run test:hooks` and `npm run build`: the `validate` job's `run:` steps in
  ci.yml's order, less the pre-push hook's excluded commands — the npm upgrade
  and `npm ci`, which would reinstall npm on the machine and rewrite the shared
  install. ci.yml lets no step fail, so lint blocks the merge as it blocks CI:
  ESLint errors, more warnings than `lint:js`'s `--max-warnings` allows (the
  count the tree held when lint became blocking, lowered as warnings clear),
  markdownlint errors and misnamed files. Lint adds about a minute to the check
  [measured 2026-11-16, two runs of `npm run lint` in an agent worktree: 56 s
  and 74 s]. Each runs on the worktree with `CI=true`; the first that fails
  stops the rest. A test pins the list against `validate`'s steps and the
  excluded commands. Where the branch changes no tooling path,
  `npm run test:unit` runs without the tooling tests.
- **changed paths** — every path the merge brings into the base: the paths that
  differ between the base's tip and HEAD's commit, a rename read as a deletion
  and an addition, so both its old and its new path count, and a submodule's
  moved commit as its path, whatever the repository's configuration says to
  ignore. Since the base is inside the branch, these are exactly the branch's
  own changes. git ends each name with a NUL, so the last field of its output is
  empty; empty fields are no paths and are dropped.
- **tooling path** — a changed path whose first segment, compared without regard
  to case, is `scripts`, `.claude`, `eslint-rules`, `.github`, `.husky`,
  `vitest-stubs` or `patches`, or that has no `/` at all: a top-level file —
  `package.json`, the lockfile, every tool's configuration, `AGENTS.md`. These
  are the paths the tooling tests are built from or read: the scripts they test,
  the hooks and settings, the workflow two of them pin, the unit project's setup
  file and the patched packages. The exact rule:
  [find-tooling-path.mjs](./lib/check-merge/find-tooling-path.mjs)'s JSDoc.
- **tooling tests** — the unit project's test files under `scripts/`: most of
  the unit run's time, and none of them reads a path outside the tooling paths
  (measured 2026-11-13 by grepping those files for `__dirname`, `process.cwd()`,
  `readFileSync` and imports from `src/`: they read only `scripts/`, ci.yml, the
  top-level files and `.claude/settings.json`). The Python suites under
  `.claude/hooks/tests/` are the `test:hooks` step's, which always runs. Where
  the branch has no tooling path, the check prints that it skips them and runs
  every step with `CHECK_MERGE_TOOLING_TESTS=skip`, which `vitest.workspace.ts`
  reads to leave `scripts/**` out of the unit project; otherwise it prints the
  first tooling path and runs every step without that variable, an inherited one
  included. CI never sets it and always runs them. `vitest.workspace.ts` reads
  the variable in every unit run, not only the check's: a shell that exports it
  skips the tooling tests in its own `npm run test:unit` and in the pre-push
  hook's fallback too — a stated limit.
- **re-inspection** — after the steps, the check reads the merge facts again and
  judges them against the expected tips: the steps take minutes, and a step or a
  peer can move HEAD or the base, switch the branch, or leave a file behind, in
  that time.
- **ready** — no refusal before the steps or after them, and every merge step
  passed.
- **merge command** — what the ready verdict prints for the merging agent to run
  in the base's worktree: `git merge --no-ff` and the merging branch's full ref,
  `refs/heads/<name>`, so a tag of the same name never stands in for the branch
  (given the short name, git merges the tag), single-quoted for a POSIX shell,
  so a name that holds `$(…)`, `;` or a quote runs nothing. git's merge message
  then names the full ref, not the short name.

### Boundary

- Reads git, read-only, through plumbing — HEAD's branch and commit, the base's
  tip, the two ancestry questions, the changed paths by `git diff-tree` — and
  `git status` without its optional lock; and, for the flags, the in-scope files
  the branch changes, from the worktree, as UTF-8. Every git call runs with the
  file-system monitor off and replace refs ignored, and every git call and every
  merge step runs without the variables `git rev-parse --local-env-vars` lists
  as repository-local, as the pre-push hook's do.
- Never merges, commits, stages, fetches, or writes a ref or the index. What it
  writes is what the merge steps write: `build/` and `.docusaurus/`, the caches
  under the worktree's `node_modules/`, a test bundle under `src/` that the unit
  run rebuilds (gitignored), Python's bytecode cache
  `.claude/hooks/__pycache__/` (gitignored), and the unit tests' temporary
  repositories and the hook tests' temporary files under the OS temp directory.
- Judges the worktree it runs in and nothing else. The base's worktree, where
  the merge runs, is not read: a peer's staged or uncommitted files there are
  the merging agent's to see.
- Its code is the branch's: run from the branch's worktree, the check itself,
  its merge steps' list, the judgement it takes from the pre-push hook and the
  scripts `package.json` names are all the branch's own, so a branch that
  changes any of them changes its own check.
- Skipping the tooling tests trusts the tooling paths: a change outside them
  that breaks a tooling test through a coupling the list does not name passes
  the check and fails CI, which runs every test — a stated limit.
- The merge steps run on the worktree's tree plus its ignored files, with the
  packages its `node_modules/` holds — under a folder of links, the base
  worktree's install — never an install of the branch's `package-lock.json`: a
  branch that changes its dependencies is judged on the packages already
  installed, so a step can fail for a package missing there, or pass where CI's
  `npm ci` of the branch's lockfile would fail. A stale ignored file a step
  reads (a generated bundle, a cache) can likewise pass a step CI's fresh
  checkout would fail.
- Not covered: the time between the check's exit and the merge — a base that
  moves in between needs a new run, and the ready verdict prints the tips it
  judged so the merging agent can compare them; the browser test project;
  `.github/workflows/deploy.yml`; the `gauge-node-20` job, whose tests the check
  runs on the host's node, not on v20.11.0; GitHub's own run on a pull request's
  merge commit. It installs no signal handlers and has no time limit: a
  terminal's interrupt reaches the running step too, but a signal sent to the
  check alone ends the check and leaves that step running to its own end.

### Output

On stdout, and the cause on stderr, every line passes through the escape step of
[§ Shared leaves](#shared-leaves): a banner naming the merging branch and the
base with their commits; each refusal with its fix; whether the tooling tests
run, with the first tooling path, or are skipped; one line per merge step, from
the fallback outcome's summary; then the verdict — ready, with the expected tips
and the merge command, or not ready. The merge steps' own output streams through
unchanged.

### Exit

- `0` — ready.
- `1` — a merge step failed: it exited non-zero, was killed by a signal, or
  named a script `package.json` lacks.
- `2` — the check could not run: a git call failed, outside a repository
  included, or an error it did not expect (it catches every one). It fails
  closed; the cause names what failed.
- `3` — refused, as the arguments are read, before the steps or at the
  re-inspection, each refusal printed with its fix.

### Running

`npm run check:merge -- <base>` (`node scripts/check-merge.mjs <base>`), from
the merging branch's own worktree, with its `node_modules/` in place and
`python3` on `PATH`, which `npm run test:hooks` runs. The merge steps take about
two minutes on a fresh worktree of this repository, summing separate
measurements (typecheck 5 s, format:check 31 s, test:unit 43 s, check:governance
2 s, a cold build 37 s, measured 2026-10-17; test:hooks 7 s on a fresh clone,
measured 2026-11-03), so an agent whose shell caps a command's time runs it in
the background. npm passes the check's exit status through: read it (§ Exit).

### Tests

The pure layer — the arguments, the worktree's status, the judgement of the
merge facts and the tooling-path rule — is tested with injected values in a
`tests/` folder beside its functions in `lib/check-merge/`; the step outcomes'
judgement is the pre-push hook's, tested in `lib/pre-push/tests/`. Process test
files of their own, `scripts/tests/check-merge-*.test.ts` but the pin test below
— split so the unit run runs them in parallel, their builders shared from
`scripts/tests/check-merge-repo.ts` — run the entry as a child process in
throwaway repositories made by `scripts/tests/temp-repo.ts`, whose
`package.json` gives each merge step a script that only prints a marker, so no
real typecheck, test run or build starts; it merges only inside those
repositories. The pin test, `scripts/tests/check-merge-steps.test.ts`, reads
this repository's ci.yml's `validate` job and the pre-push hook's excluded
commands against the merge steps' list, so a step added to or removed from
`validate` fails the tests before a merge goes unchecked. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.

## Agent worktrees

Two commands an agent runs from the shared tree — the working checkout its
session was launched in — to make its own worktree and, once its branch has
merged, to remove it: `.worktrees/<branch>`, nested in the shared tree and
ignored by its `.gitignore`, on a new branch from the shared tree's own branch,
with a `node_modules/` folder of links into the shared tree's install. Neither
merges, pushes or deletes a branch: merging and pushing follow
[AGENTS.md § Git Policy](../AGENTS.md#git-policy), and a merged branch is
deleted with `git branch -d` by the session that owns it — its maker, or the
successor its handoff names — as that policy gives, where the hooks can see it.
Make creates a branch and remove deletes the agent worktree's ignored files;
each agent session makes and removes its own worktree under that policy. Sketch:
[DOCS.md § Agent worktrees](./DOCS.md#agent-worktrees).

### Ubiquitous language

- **shared tree** — the worktree a command runs in, at its top level: the
  human's working checkout, where sessions launch. Never itself under
  `.worktrees/`.
- **shared install** — the shared tree's `node_modules/`.
- **base** — the branch HEAD is on in the shared tree, read as its full ref, and
  its tip as read at Inspect. An agent worktree's branch starts from that tip,
  never from a remote-tracking ref.
- **branch name** — one or more of `A`–`Z`, `a`–`z`, `0`–`9`, `.`, `_`, `-`, not
  starting with `.` or `-`, that `git check-ref-format --branch` accepts and
  prints back unchanged. No `/`, `@`, quote or shell character can be one. Nor
  is `HEAD`, a name ending in `_HEAD`, or `AUTO_MERGE`, `BISECT_EXPECTED_REV`,
  `MERGE_AUTOSTASH`, `NOTES_MERGE_PARTIAL` or `NOTES_MERGE_REF`, in any mix of
  case: git's names for its own state, which a case-insensitive file system
  matches in lower case too. The exact rule:
  `lib/worktree/parse-worktree-arguments.mjs`.
- **agent worktree** — the worktree registered at exactly
  `<shared tree>/.worktrees/<branch>`, on the branch of that name.
- **folder of links** — the agent worktree's own `node_modules/`: one symbolic
  link per entry directly under the shared install, its `.package-lock.json`
  included; `.bin` copied with its entries kept as links; `.cache` and `.vite`
  left out, as per-worktree caches the tools make. The **link plan** is that
  split of the shared install's entry names: linked, copied, left out. The exact
  rule: `lib/worktree/plan-module-links.mjs`.
- **hooks copy** — the agent worktree's own copy of the folder a relative
  `core.hooksPath` names — husky's `.husky/_`, generated by the human's install
  and ignored by its own `.gitignore` — each regular file copied with its mode.
  Git reads a relative hooks path against the top level of the worktree a
  command runs in, so without the copy no git hook runs in an agent worktree
  [measured 2026-11-16, git 2.50.1]. A copy, not a link: a linked folder is an
  untracked path, which makes the worktree unclean and git's removal refuse
  [measured, the same day]. Where the hooks path is absolute or unset, the hooks
  already run and nothing is copied. The exact rule:
  `lib/worktree/plan-hook-copy.mjs`.
- **governance exclude** — the line `"claudeMdExcludes": ["**/.worktrees/**"]`
  in the shared tree's `.claude/settings.local.json`, the human's. With it, a
  session launched in the shared tree, and a subagent it spawns, foreground or
  background, load no second copy of `CLAUDE.md` and `AGENTS.md` when they read
  under `.worktrees/` [measured, each case once,
  [§ Stated limits](#stated-limits)]; without it, the first read there loads the
  agent worktree's copy as well.
- **make facts** and **remove facts** — what a command reads from git and the
  file system for its judgement (DOCS § Agent worktrees › Phases).
- **clean** — the agent worktree, by `git status` run in it, has no modified,
  staged or untracked path; an ignored path does not count.
- **judgement** — what the facts come to: every refusal that applies, or ready,
  with any **notice** — a line printed that refuses nothing.
- **refusal** — a command stops before it writes anything, naming what is wrong
  and its fix. Its kinds:
  - **invocation** — not exactly one argument.
  - **bad name** — the argument is not a branch name.
  - **nested** — the shared tree's top level is itself under `.worktrees/`.
  - **detached** — HEAD is on no branch in the shared tree.
  - **not ignored** — no rule of the shared tree's `.gitignore` ignores
    `.worktrees/<branch>`; a rule in `.git/info/exclude` does not count. Make
    only.
  - **branch exists**, **path exists** — make only.
  - **no install** — the shared tree has no `node_modules/`. Make only.
  - **not a worktree** — no worktree is registered at `.worktrees/<branch>`, or
    the one there is not on that branch. Remove only.
  - **locked** — git has the agent worktree locked with a reason other than the
    make lock's; the fix names `git worktree unlock`. Remove only.
  - **unclean** — each path the agent worktree holds uncommitted, named. Remove
    only; skipped where its folder is gone.
  - **not merged** — the branch adds commits the base lacks. Remove only.
- **made** — `git worktree add` of the new branch at `.worktrees/<branch>`, from
  the base's tip, with no upstream, locked with the make lock; then the folder
  of links, by the link plan; then the hooks copy, where one is owed.
- **make lock** — git's lock on an agent worktree whose reason is exactly
  `lib/worktree/make-lock-reason.mjs`'s text: git then refuses a single
  `git worktree remove --force` on it [measured 2026-11-13, git 2.50.1], so an
  agent abandoning its own worktree runs `git worktree unlock` first
  ([AGENTS.md § Git Policy](../AGENTS.md#git-policy)). Worktrees made before it
  carry none.
- **removed** — where the agent worktree holds the make lock,
  `git worktree unlock .worktrees/<branch>` first; then
  `git worktree remove .worktrees/<branch>`, never `--force`: git deletes the
  folder of links without following a link, and deletes the agent worktree's
  ignored files, unasked [measured 2026-11-05, git 2.50.1]. The branch stays.

### Boundary

- Reads git through plumbing and `git status` without its optional lock, every
  call with the file-system monitor off and replace refs ignored, without the
  variables `git rev-parse --local-env-vars` lists, as the merge check's do. A
  branch name reaches only git's argv and standard input, and the printed lines.
  Reads the shared install's listing, the shared tree's `core.hooksPath` and the
  listing of the folder a relative one names, and, for a notice only, the shared
  tree's `.claude/settings.local.json`.
- Writes only the new branch's ref, git's worktree record in the common git
  directory — the make lock in it included — and `.worktrees/<branch>/` — git's
  checkout, the folder of links and the hooks copy — with `.worktrees/` itself
  where git makes it; removes only through git, and lifts no lock but the make
  lock. Never `--force`, never a `git branch` subcommand, never a delete of its
  own, never an install: the global hooks see only `npm run`, so each of these
  is a test (§ Tests).
- Make prints a notice where the governance exclude is missing, and one where a
  relative hooks path names no folder to copy or holds an empty, `.` or `..`
  segment.

### Output

On stdout, and the cause on stderr, every line through the escape step of
[§ Shared leaves](#shared-leaves): each refusal with its fix; or, made, the
agent worktree's path, single-quoted for a POSIX shell, its branch, the base and
its tip, and any notice; or, removed, the path and the branch left in place.

### Exit

- `0` — made, or removed.
- `2` — the command could not run, or stopped part-way: a git call failed, a
  link or the hooks copy could not be made, or an error it did not expect (it
  catches every one). A worktree left half-made is removed with the remove
  command. A removal git refuses after the make lock was lifted leaves the
  worktree registered and unlocked.
- `3` — refused, before anything was written.

### Running

`npm run worktree:make -- <branch>` and `npm run worktree:remove -- <branch>`
(`node scripts/make-worktree.mjs`, `node scripts/remove-worktree.mjs`), from the
shared tree's top level. Work in the agent worktree goes through `git -C` and,
for npm and node, a subshell entered at the path make printed and left on a
failed `cd`, `(cd '<path>' || exit 1; …)`; the merge check runs there (§ Merge
check).

### Stated limits

- One governance copy holds only with the governance exclude in place, and only
  for sessions launched in the shared tree and their subagents [measured
  2026-11-05, headless, Claude Code 2.1.318 and 2.1.285 for the Read, 2.1.318
  for one foreground subagent; no terminal or VS Code view, no background
  subagent; and 2026-11-08 in the VS Code extension, Claude Code 2.1.314, for
  the session and four subagents, two of them background reviewers]. The exclude
  never goes in a committed settings file: every agent worktree carries the
  committed one, and a session launched in an agent worktree under it holds no
  copy at all [measured, the same day]. A session launched in an agent worktree
  also loads the shared tree's `CLAUDE.md` as an ancestor; its import of
  `AGENTS.md` did not load headless, and an interactive approval of it might —
  unmeasured.
- The session holds the shared tree's governance, never a later edit on the
  branch: its hooks and settings are the shared tree's, and its `CLAUDE.md` and
  `AGENTS.md` are those it launched with, as are its spawns'. One exception to
  "as it launched": a skill the merge lands in the shared tree was listed in the
  session at once, while it lived only under the agent worktree it was not
  [measured once, 2026-11-08, the VS Code extension; one reviewer spawn's
  `AGENTS.md`].
- A branch name beyond those refused above that matches, ignoring case, another
  file in the git directory — a hook's state file, say — is still accepted, and
  git's short-name lookup finds that file before the branch [measured
  2026-11-05, git 2.50.1, a case-insensitive volume: `head` and `fetch_head`,
  refused above, and `sg-reviewed-shas`, accepted]; the commands themselves look
  the branch up only by its full ref.
- The shared tree's committed `ask` rules are anchored at its root, so a root
  rule alone asks nothing for an edit of `.worktrees/<branch>/AGENTS.md`
  [measured 2026-11-05]; the rules' forms under `.worktrees/`, one per root rule
  but the four `.claude/` ones folded into one, ask for an agent worktree's
  `AGENTS*.md`, `CLAUDE.md`, `DEV.md` and every file under its `.claude/`
  [measured 2026-11-08 for edits of its `AGENTS.md`, a skill and
  `.claude/settings.json` and a skill's Write, each asking the human; the other
  paths are the same rule form, unmeasured]. Their `*` matches the one path
  segment `<branch>`, which holds no `/`. The governance-advisory's checker
  findings skip `.worktrees/` paths.
- Removing the shared tree itself — a linked worktree, with
  `git worktree remove` — deletes every agent worktree nested in it with its
  uncommitted work, since `.worktrees/` is ignored content [measured 2026-11-05,
  git 2.50.1]. Remove the agent worktrees first; the measured-facts oracle run
  in that shared tree lists them — run from another checkout, it does not.
- The hooks copy is the shared folder's files as make read them: a later install
  that rewrites them does not reach a worktree made before it. A worktree made
  without the hooks copy — by a make that lacked it, or by `git worktree add`
  itself — runs no git hook until the folder is copied in by hand (`mkdir`, then
  `cp -p` of each file, its `.gitignore` included) or an install runs there.
- A hooks folder the branch tracks as a link, or one under a linked parent, is
  followed: the copy is written where the link resolves — outside
  `.worktrees/<branch>/`, past [§ Boundary](#boundary), where the link points
  there — and a file already there stops make at it, exit 2.
- The hooks copy assumes husky's shape: a folder the branch does not track,
  ignored by a `.gitignore` among its own files. A hooks folder the branch
  tracks as a folder is checked out already, so make stops at its first file,
  exit 2; one with no such `.gitignore` — or a copy cut short before it — leaves
  the worktree unclean, and the remove command refuses it.
- A package added to the shared install after a worktree was made is missing
  from its folder of links until it is made again. A branch that changes
  `package.json` needs its own install, which these commands never run; what
  `npm install` does inside a folder of links — whether it writes through the
  links into the shared install — is unmeasured.
- No signal handlers, no lock of its own around a run, no time limit: a change
  between Inspect and git's removal ends at git's own refusal, exit 2 — after
  the make lock was lifted, the worktree stays unlocked. Between Inspect and the
  unlock, only the human's unlock and relock could slip through: git refuses to
  lock a locked worktree [measured 2026-11-13, git 2.50.1].
- The make lock is read by its reason alone: a lock the human sets with that
  exact text is lifted as make's. Git trims a reason's surrounding whitespace —
  spaces, tabs, a trailing line break — and keeps a line break inside it
  [measured 2026-11-13, git 2.50.1]; any other reason, none included, refuses.
- The make lock stops a single `--force` removal, not an agent that unlocks the
  wrong worktree first: nothing checks whose worktree an unlock names, and no
  hook judges `git worktree unlock`.
- With the make lock, a removal and its unlock work with the folder already
  gone, and git neither marks the worktree prunable nor prunes it with its
  folder gone (`git worktree prune`) [measured 2026-11-13, git 2.50.1]. A make
  whose `post-checkout` hook fails leaves the worktree registered and locked,
  exit 2; the remove command lifts the lock.
- Make's `worktree add` call runs the `post-checkout` hook git's configuration
  names in the new agent worktree, before its folder of links exists, as git
  does [measured 2026-11-06, git 2.50.1]: what the hook writes is the hook's,
  outside [§ Boundary](#boundary), and a hook that exits non-zero stops the make
  part-way, exit 2. The commands never turn the hooks off.
- The repository's lint, format, type, unit-test and governance checks do not
  reach `.worktrees/` [measured 2026-11-05]; `/usr/bin/grep -r` and `find` do,
  and Stryker's sandbox copy is read, unmeasured, to include it.

### Tests

The pure layer — the arguments, the two judgements, the link plan and the
listing's reader — is tested with injected values in a `tests/` folder beside
its functions in `lib/worktree/`. Process test files per entry in
`scripts/tests/` — `make-worktree-*.test.ts` and `remove-worktree-*.test.ts`,
split so the unit run runs them in parallel, each entry's builders shared from
its `*-repo.ts` beside them — run it as a child process in throwaway
repositories made by `scripts/tests/temp-repo.ts`: a folder of links, its `.bin`
a link too, whose targets are a decoy folder, outlives a removal with the decoy
intact; no git call the entries make carries `--force` or a `branch` subcommand;
no install runs; no file is deleted except by git's removal; under a relative
hooks path the hooks copy is made, leaves the worktree clean, runs the branch's
own pre-commit and pre-merge-commit scripts, and the remove command still
removes the worktree; a worktree make made holds the make lock; the remove
command unlocks before it removes, and only a make lock — another reason is
refused and its lock left in place; a removal git refuses after the unlock
leaves the worktree unlocked; every refusal leaves the repository's refs,
worktrees and files as they were. Run with `npm run test:unit scripts/`;
`npm run typecheck:scripts` enforces the typedefs.

## Push coverage check

The coverage check before a push
([the `adversarial-review` skill § A pass per commit and a coverage check before a push](../.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)),
as a command an agent runs before it tells the human a branch is ready to push.
It reads every commit the push would carry — each commit's settings line and,
for a commit at `security: off`, the per-commit security trigger
([§ Security trigger](#security-trigger)) — and lists each commit the human must
see: a merge, a commit whose settings line it cannot read for a level, at `off`
one the trigger fires on, and every commit at `diff` or `trace`, whose security
review is recorded outside the repository, in its session's plan (or, before
`9487853f`, in its own body). It never judges whether a change is harmful: a
listed commit is one to put to the human, not a finding. Its pure functions live
in `lib/pre-push/`, beside the pre-push hook's, and its message cleaning and
settings-line finder in `lib/settings-line/`. Sketch:
[DOCS.md § Push coverage check](./DOCS.md#push-coverage-check).

### Ubiquitous language

The terms of [§ Security trigger](#security-trigger) — commit change, reason,
trigger result and fires — mean the same here.

- **message** — a commit's message as the object store holds it, cleaned by
  `lib/settings-line/clean-message.mjs`: every line starting with `#` dropped,
  and a scissors line with everything below it. **Subject** — its first
  non-blank paragraph. **Body** — every line after the subject's paragraph.
- **settings line** — the body line that records the commit's dials
  ([the `commit` skill § The settings line](../.claude/skills/commit/SKILL.md#the-settings-line)),
  recognized as `lib/settings-line/find-settings-line.mjs`'s JSDoc states it: a
  line whose first non-blank text is `work:`, its paragraph's later lines joined
  to it, up to the first whole word `prospective` or `retrospective`, carrying a
  `work:` and then a `twin-doc:` value. Its shape is read, never its truth, so
  an example line in a body counts as one, and a squash merge's message, which
  quotes the squashed commits' lines, holds several. How the lines are counted,
  and the level read, is `lib/pre-push/read-commit-dials.mjs`'s JSDoc.
- **separator** — `·`, `,`, `;` or whitespace. **Dial key** — `ddd:`, `tests:`,
  `review:` or `security:`, matched whole after a separator, so `pre-review:`
  and `nosecurity:` are none.

- **isolated git environment** — the environment every git call runs in, the
  trigger's included: the caller's, less the variables
  `git rev-parse --local-env-vars` lists as repository-local.
- **branch** — the branch HEAD is on, read as its full ref; a detached HEAD has
  none, and the check cannot finish.
- **base** — what a push of the branch is judged against: the branch's upstream,
  read from its configuration as a full ref, or the full ref
  `refs/remotes/origin/main` where the branch has none — never a short name,
  which a tag or a local branch of the same spelling could stand in for. It must
  name a commit: a configured upstream that names none ends the check, never a
  fall back. It is not the merge check's base, a local branch named by hand.
- **range** — the commits from the base's commit to HEAD's commit, each read
  once to its object name: those a push of HEAD carries beyond the base, merge
  commits included.
- **level** — the settings line's `security:` value, `off`, `diff` or `trace`; a
  line with no `security:` key is at `off`, the default. A `ceremony:` key — the
  key a commit made before the dials carried, naming the reviews its session
  recorded — sets no level here: its line's level is read like any other line's.
  A value the check cannot read — another word, an empty one, or a second
  `security:` key — has no level. A body that holds more than one settings line
  has no level either.
- **commit facts** — what the check reads of one commit of the range: its full
  object name, its subject, its parents, what its settings line says, and the
  trigger's judgement where it was asked.
- **status** — what the check makes of each commit of the range, and why:
  - **unlisted** — at `off`, and the trigger does not fire;
  - **listed** — put to the human: a merge commit, whatever its body holds (two
    or more parents: the trigger refuses it); a commit with no settings line, or
    with no level; at `off`, a commit the trigger fires on, with its reasons, or
    cannot finish reading, with its cause;
  - **owed** — at `diff` or `trace`: a security review at its level runs over it
    before the push, unless its session's plan records one that did. A commit
    made before `9487853f`, whose own body may hold its security review line,
    keeps that line as its record, read by hand.

### Boundary

- Reads git only, read-only, through plumbing: the branch, its upstream, the
  range, and each commit's parents and message from the object store, whole —
  never through `git log` or `git show`, which can start a signature check; and,
  for each commit at `off` that is not a merge, the trigger's reading of its
  commit change, a root commit's against the empty tree
  ([§ Security trigger](#security-trigger) › Boundary). Every git call runs by
  argument list, never through a shell, in the isolated git environment, with
  the file-system monitor off and replace refs ignored.
- Writes nothing: no index, working-tree file, ref or stash. It never fetches,
  so a base it reads is as fresh as the last fetch.
- Reads a body's settings line only, never another line of the body. What lives
  outside the repository — a session's plan, with its ledger of security reviews
  and its SHA list — is never read: every commit at `diff` or `trace` is owed
  here, and a commit with no settings line is listed, whatever a plan says of
  it.
- A settings line is taken as written: the check never verifies its values, and
  never reads a ruling that changed a commit's level.
- Not covered: a graft in `.git/info/grafts`, which `--no-replace-objects` does
  not turn off.

### Output

On stdout, and the cause on stderr, every line opens with `push coverage:`, so a
listing pasted into a body can never read as a settings line, and passes through
the escape step of [§ Shared leaves](#shared-leaves): first the base's full ref
and commit, HEAD's commit, the range's size and how many commits have each
status; then the listed commits, grouped by why they are listed, and the owed
ones, each with its full object name and its subject — its first line, cut to
200 characters, then `…` — and a fired commit with its first five reasons and
how many more; then the result line, which gives the counts of listed and owed
commits.

### Exit

- `0` — no commit of the range is listed or owed.
- `3` — at least one commit is listed or owed. The status comes from the
  statuses, never from the printed text.
- `1` — it could not finish (fails closed): any argument given; a detached HEAD;
  no base, or a base that names no commit; or a git call of its own that failed,
  outside a repository included — a trigger that cannot finish on one commit
  lists that commit instead. The cause goes to stderr, escaped.

### Running

`npm run check:push-coverage` (`node scripts/pre-push-coverage.mjs`), from the
worktree of the branch to be pushed (after an agent's merge, the shared tree),
before telling the human the branch is ready to push; its result line and counts
go in that message, and the listing itself to the human. npm passes the check's
exit status through: a listing is a result, so read the status (§ Exit).

### Tests

The pure layer — reading a commit object, a body's settings lines and level, the
judgement and the report — is tested with injected strings in
`lib/pre-push/tests/`, and the message cleaning and the settings-line finder in
`lib/settings-line/tests/`. Process test files of their own,
`scripts/tests/pre-push-coverage-base.test.ts`,
`scripts/tests/pre-push-coverage-range.test.ts`,
`scripts/tests/pre-push-coverage-contract.test.ts` and
`scripts/tests/pre-push-coverage-pinned.test.ts` — split so the unit run runs
them in parallel, their builders shared from
`scripts/tests/pre-push-coverage-repo.ts` — run the entry as a child process in
throwaway repositories made by `scripts/tests/temp-repo.ts`. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.

## Context gauge

A context-size reading for
[the `handoff` skill § Handoff agency](../.claude/skills/handoff/SKILL.md#handoff-agency--the-agent-owns-the-call),
which sets no size bound, so the notice reports a size and asks nothing — as a
command the harness runs each time a prompt reaches the main session — the
human's, and a task notification's or an agent message's. It reads the session's
transcript and, once the session's context size is at or past the bound, prints
one line, the handoff notice, which the harness adds to the model's context from
that turn on; below the bound it prints nothing. It never blocks a prompt and
never decides the handoff: what the agent does past the bound, and when it hands
off, is that section's. It runs only where registered as a UserPromptSubmit
command hook in `.claude/settings.json` (§ Running, below); unregistered, it is
inert. Its pure functions live in `lib/context-gauge/`. Sketch:
[DOCS.md § Context gauge](./DOCS.md#context-gauge).

### Ubiquitous language

- **payload** — the JSON object the harness writes to the gauge's stdin when a
  prompt is submitted; the gauge reads only its `transcript_path`, a string.
- **transcript** — the session's file the payload names,
  `~/.claude/projects/<the project folder>/<session id>.jsonl`: one JSON object
  per line, written by the harness as the session runs. Its format is not
  documented; the gauge reads it as measured on transcripts the VS Code
  extension wrote (Claude Code 2.1.286 to 2.1.314).
- **tail** — the transcript's last 2 MiB, or all of it when it is shorter;
  `lib/context-gauge/gauge-settings.mjs` holds the size. When it does not start
  the file its first line may be cut, and is never read.
- **silence** — no output, exit 0, as in
  [the hooks README](../.claude/hooks/README.md): the gauge's answer below the
  bound and on every failure.
- **qualifying line** — a transcript line for one model reply in the main
  session: its `type` is `assistant`, its `message.model` is not `<synthetic>`
  (the harness's line for an API error or a session limit, its usage all zeros),
  it is not marked an API error or a sidechain, and its `message.usage` carries
  the three input counts.
- **compact boundary** — a `system` line whose `subtype` is `compact_boundary`:
  the harness compacted the context there, so a qualifying line before it
  measures the context before the compaction.
- **context size** — the sum of `input_tokens`, `cache_read_input_tokens` and
  `cache_creation_input_tokens` on the tail's last qualifying line, where no
  compact boundary follows it; none otherwise. A lower bound, one turn behind:
  it measures the last reply of the turn before, without the prompt now being
  submitted. The exact reading is `lib/context-gauge/read-context-size.mjs`'s
  JSDoc.
- **bound** — 600,000 tokens, in `lib/context-gauge/gauge-settings.mjs`; the
  `handoff` skill hands off at no size.
- **handoff notice** — the one line the gauge prints at or past the bound,
  holding the context size and the bound and pointing at the `handoff` skill §
  Handoff agency; its exact text is `lib/context-gauge/render-notice.mjs`'s
  JSDoc.

### Boundary

- Reads its stdin, whole, and the tail of the one file the payload names; never
  runs git, a child process or a network call.
- Writes nothing — no file, cache or state between runs: each prompt is judged
  from the transcript alone, so the notice repeats on every prompt at or past
  the bound.
- Prints only the context size and fixed text: no transcript text, path or
  prompt reaches its output.

### Output

The handoff notice and a newline on stdout at or past the bound; nothing below
it, and nothing on stderr. A UserPromptSubmit hook's stdout on exit 0 reaches
the model; stderr on exit 0 is dropped (measured 2026-11-04, Claude Code
2.1.285, headless; the notice reaching the model measured again in the VS Code
extension, Claude Code 2.1.314).

### Exit

`0`, always (fails open): a payload that is not JSON or names no transcript, a
transcript that does not exist — a fresh session's first prompt, measured — or
cannot be read, a tail with no qualifying line, a compact boundary after the
last one, and any error the gauge did not expect are all silence. Measured
2026-11-04 under `claude -p` (Claude Code 2.1.285): an exit 1 or 127 is recorded
as a non-blocking error and a time-out cancels the hook — the prompt goes on in
each case and the output reaches neither the model nor the prompt. An exit 2 —
documented as blocking, not run — would block the prompt, so the gauge never
exits 2.

### Running

Its registration, under `"hooks"` in `.claude/settings.json` beside
`repo-facts`'s SessionStart entry — a change to that file is the human's, or
made on the human's leave — is:

```json
"UserPromptSubmit": [
	{
		"hooks": [
			{
				"type": "command",
				"command": "node \"$CLAUDE_PROJECT_DIR\"/scripts/context-gauge.mjs",
				"timeout": 5
			}
		]
	}
]
```

`node` directly, never `npm run`, whose banner lines would reach the model on
every prompt; the time limit, in seconds, keeps a stalled read from holding the
prompt. A registration binds a session rooted at this repository, and one added
mid-session can bind without a restart
([the hooks README](../.claude/hooks/README.md)'s **registration**). The harness
runs the first `node` on its `PATH` — v20.11.0 on the machine measured, outside
`package.json`'s engines range — so every gauge file uses no API newer than Node
20.11, and CI runs the gauge's tests on v20.11.0 in a job of their own,
`gauge-node-20`. By hand, `npm run context:gauge` with a payload on stdin —
`printf '{"transcript_path":"%s"}' <file> | node scripts/context-gauge.mjs`.

### Stated limits

- One turn behind: the prompt being submitted, and what it attaches, are not
  counted.
- The bound is for the 1M window these sessions run on: on a smaller window the
  context compacts before 600,000 and the notice never prints. A session can
  also auto-compact early (measured at 202,153 and 423,069 in one session — on a
  1M window by reading, since the transcript names no window size; both
  boundaries are the corpus's only `precomputed: true` ones): below the bound it
  never sees the notice, and past it the notice stops at the compact boundary.
- Only the tail is read: a last qualifying line farther back than 2 MiB is not
  found, and the gauge stays silent (the longest gap measured on 2026-11-04 was
  about 1 MiB).
- A rewound conversation is not followed: the gauge reads the last qualifying
  line in file order, which after a rewind may belong to the abandoned branch
  (none seen in the corpus measured; not spiked).
- A tail of many short lines that are not JSON is slow to read: 2 MiB of empty
  lines took 4.4 to 9.0 s on v20.11.0 (measured 2026-11-04), near and at times
  past § Running's five-second limit, and a time-out is silence. The harness
  writes one JSON object per line, and 2 MiB of its lines read in about 3 ms.
- Every error the gauge did not expect is silence, a few of them measured: a
  stdin past about 512 MiB, past V8's longest string, and a stdout another
  writer has already filled.
- "No network call" rests on review: Node's permission model, which the process
  tests use against child processes and file writes, does not cover the network.
  CI's `gauge-node-20` job runs the gauge's tests on v20.11.0, so "no API newer
  than Node 20.11" rests on review only for a code path no test reaches, and for
  one reached only by tests that expect silence, since the entry turns any throw
  into silence.
- The transcript's format is the harness's, undocumented: a change to it
  silences the gauge without a sign, since every failure is silence.
- No prompt, no notice: a stretch of work with no human prompt, task
  notification or agent message runs unwarned. A subagent's prompt fires no
  UserPromptSubmit (a reading of an earlier probe, not measured directly).
- The non-zero exit and time-out behaviour above was measured headless only
  (`claude -p`, Claude Code 2.1.285). In the VS Code extension (Claude Code
  2.1.314) § Running's registration printed the notice past the bound, then
  400,000 (measured 2026-11-04, at 403,368).

### Tests

The pure layer — the payload, the context size and the notice — is tested with
injected strings in a `tests/` folder beside them, the spike's payloads and line
shapes verbatim among them, beside property tests written with fast-check. A
process test file of its own in `scripts/tests/` runs the entry as a child
process on transcripts written to a temporary folder. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.

## Child-process coverage

The unit project's coverage, extended to the code its tests run in spawned
`node` children: an entry such as `remove-worktree.mjs`, which its process tests
run only through `spawnSync(process.execPath, …)` or a git hook shim, and every
`scripts/lib/` file the entry imports. vitest's own v8 provider reads coverage
from inside each test worker only, so such an entry came out with every line
uncovered and one phantom branch (`LH:0 BRF:1 BRH:0`, measured 2026-11-13 on
`remove-worktree.mjs` and `make-worktree.mjs`). With this, the coverage gate of
[the `one-shot` skill § The cluster](../.claude/skills/one-shot/SKILL.md#the-cluster),
step 5, is met by the same step-4 command, unchanged. It is a custom coverage
provider that `vitest.config.ts` names; nothing runs it by hand. Its files live
in `lib/child-coverage/`. Sketch:
[DOCS.md § Child-process coverage](./DOCS.md#child-process-coverage).

### Ubiquitous language

- **coverage run** — a vitest run of the unit project with `--coverage`: code
  coverage, not the review coverage of commits that
  [§ Push coverage check](#push-coverage-check) reads. vitest loads the provider
  on coverage runs only — never on a run without `--coverage`, and never under
  Stryker, whose vitest runner turns coverage off
  (`coverage: { enabled: false }` in `@stryker-mutator/vitest-runner`'s test
  runner).
- **carrier** — the environment variable `CHILD_V8_COVERAGE_DIR`, which the
  provider sets in vitest's main process before the test workers start, naming
  the child-dump folder (`lib/child-coverage/child-coverage-carrier.mjs`).
- **child-dump folder** — the folder named child-v8 inside the provider's own
  temporary folder — `.tmp` in the reports directory, `.tmp-<i>-<n>` under
  `--shard` — which vitest deletes after the run.
- **child dump** — the JSON file node writes into the folder that
  `NODE_V8_COVERAGE` names when a process exits,
  `coverage-<pid>-<time>-<n>.json`: v8's precise coverage of every script the
  process ran.
- **forwarding** — in each test worker, as its coverage starts, the carrier's
  folder copied into `NODE_V8_COVERAGE`. The worker read its own environment at
  start-up, so it writes no dump itself; every child it spawns with the worker's
  environment does, through the test helpers' isolated environment and through
  git to a hook shim.
- **child script** — one script entry of a child dump that the report keeps: a
  `file:///` URL, outside `node_modules/`, a path the run's `--coverage.include`
  and `--coverage.exclude` admit. Each dump is read and filtered in turn, so the
  report holds the child scripts, never every dump at once.
- **raw conversion** — the child scripts merged by URL into one script per URL,
  every child's counts added, then each one's offsets mapped onto its file as it
  is on disk, with no wrapper and no source map: node ran the file itself, not
  vite's transform of it.
- **child-only file** — a file the child scripts cover that no test ran
  in-process: absent from vitest's own report, or there only as the all-zero
  entry vitest writes for a file no test loaded. A child-only file's entry is
  replaced by its child coverage; a file a test imports runs its top level, so
  its entry is never all zero, and it keeps its in-process numbers, unchanged.

### Boundary

- Reads only the child-dump folder and the files its child scripts name, as they
  are on disk; writes nothing of its own beyond the carrier and
  `NODE_V8_COVERAGE` in process environments; the reports are vitest's.
- Changes nothing in a run without `--coverage`, and nothing in a test helper,
  the workspace, or the step-4 command.
- Never changes the numbers of a file a test ran in-process.

### Output

The run's reports, as vitest writes them, with each child-only file's lines,
functions and branches counted from the child dumps. Measured 2026-11-16 with
the merge, node 22.18.0, by a coverage run of each entry's process tests,
`--coverage.include` the entry: `SF:scripts/remove-worktree.mjs` with `LH:387`
of 387, `BRH:55` of 56, as before the merge; `SF:scripts/check-provenance.mjs`
with `LH:238` of 238, `BRH:35` of 36, where unmerged it showed 38 of 38, a
branch no child ran counted as run
([DOCS.md § Child-process coverage](./DOCS.md#child-process-coverage),
Constraints).

### Exit

The run's own. A child dump that is not JSON — a dump cut short included — or
that holds no `result` list fails the report, naming the dump.

### Running

By `vitest.config.ts`'s `test.coverage`:
`{ provider: 'custom', customProviderModule: './scripts/lib/child-coverage/child-coverage-module.mjs' }`.
Any coverage run of the unit project uses it, the step-4 command of
[the `one-shot` skill § What runs today](../.claude/skills/one-shot/SKILL.md#what-runs-today)
among them.

### Stated limits

- The unit project only: a coverage run of the browser project would load this
  node-only provider in the browser, where vitest loaded the stock provider's
  browser module before (not measured). No command here runs one: only the
  `one-shot` skill's step 4 passes `--coverage`, with `--project unit`.
- A child run under node's permission model (`--permission`) writes no dump,
  even given `--allow-fs-write` on the folder (measured 2026-11-13, node
  24.21.0): its lines count as not run. `scripts/tests/context-gauge.test.ts`
  runs the gauge that way in one case, so what only that case reaches shows as
  uncovered.
- A child killed by a signal writes no dump: its lines count as not run, never
  as run.
- A file a test imports and a child also runs keeps its in-process numbers only;
  its child-run lines are not added. Merging the two counts the same file twice
  with two different maps (measured on `lib/worktree/judge-remove-facts.mjs`:
  124 lines and 15 branches became 129 and 16).
- Each node child writes a dump of every script it ran, node's own among them:
  the 45 children of `remove-worktree.mjs`'s process tests wrote 7.3 MB
  (measured 2026-11-13, when those tests were one file), and a child that loads
  more modules writes more. A whole-project coverage run keeps them on disk
  until vitest deletes its temporary folder; none was measured.
- It reaches into the provider file of `@vitest/coverage-v8`'s dist folder,
  which the package exports but does not document; the package's exact peer pin
  on vitest 2.1.9 holds the two together, and an upgrade of either is
  re-measured here. The merge uses `@bcoe/v8-coverage`, pinned in `package.json`
  to the version the stock provider uses, 0.2.3, and imported by its CommonJS
  file `node_modules/@bcoe/v8-coverage/dist/lib/index.js`: vite resolves the
  bare name to `node_modules/@bcoe/v8-coverage/dist/lib/index.mjs`, whose
  extensionless imports node cannot load (measured 2026-11-16, node 22.18.0); an
  upgrade of either is re-measured too, the import path with it.
- The merge joins scripts by their exact `url`: one file loaded under two URLs
  (a `?query` added) stays two scripts, as in vitest's own provider; how they
  are then converted and counted is not measured.
- The dumps are read in name order, but node's `readdirSync` already returns a
  folder's names sorted (measured 2026-11-14 on macOS with node 22.18.0 and
  24.21.0, where APFS itself lists them unsorted), so no test here tells
  `lib/child-coverage/read-child-scripts.mjs`'s own sort from none: Stryker's
  mutant that drops it survives, accepted as a limit (2026-11-14).
- Watch mode and Windows are not measured.

### Tests

The pure steps are tested with injected values in a `tests/` folder beside them,
beside property tests written with fast-check; the dump reading on a temporary
folder; the provider in-process, with a fake vitest context and dumps a child
`node` wrote. Run with `npm run test:unit scripts/lib/child-coverage/`.

## Provenance check

The check that finds the task references
[DEV.md § No task references in module docs or code](../DEV.md#no-task-references-in-module-docs-or-code)
forbids, where a pattern can: it lists them across the repository, and the merge
check refuses a branch that leaves one in a file it changes
([§ Merge check](#merge-check), the provenance refusal). DEV.md's rule binds on
touch, per file, so a file nobody touches keeps its references; the branch that
touches one clears it. Sketch:
[DOCS.md § Provenance check](./DOCS.md#provenance-check).

### Ubiquitous language

- **in scope** — a path DEV.md's rule binds that the check reads: the root
  `README.md`; and under `src/`, `scripts/`, `eslint-rules/` and
  `.claude/hooks/`, every code file and every module document — a README, a
  DOCS, a notional-machine, machine-twin or data-model document, or a Markdown
  file under a folder named ux — less every path with `deprecated` in a segment,
  and less this check's own module and tests, which quote the patterns. The
  exact rule: `lib/check-provenance/is-in-scope.mjs`.
- **flag** — one line of an in-scope file holding a task reference of a kind the
  check knows, with its path, line and the text matched:
  - **dated ruling** — the word ruling with a date beside it;
  - **measured tag** — a sourced-claim tag's opening, the `measured` kind with
    its colon, which module docs and code owe none of;
  - **stale status** — a phrase saying a thing is not there yet.

  The exact patterns: `lib/check-provenance/find-flags.mjs`. Each was sampled
  for precision before it was fixed; words with many honest uses were left out.

- **listing** — each file holding a flag, with its counts by kind, and the
  total.

### Boundary

- Reads `git ls-files`, through git's plumbing in the merge check's isolated
  environment, and the working tree's files; writes nothing.
- Judges lines alone, by pattern: a reference split across two lines, or phrased
  in words no pattern holds — a review's finding, a campaign's name, a ruling
  with no date — is not found. The rule binds those too; the check is a floor,
  never the rule.

### Output

On stdout, every line through the escape step of
[§ Shared leaves](#shared-leaves): one line per file holding a flag, then the
total; or, on exit 3, the refusal on stdout; or, on exit 2, the cause on stderr.

### Exit

- `0` — listed, whatever the count: the listing blocks nothing.
- `2` — the command could not run.
- `3` — refused: an argument was given.

### Running

`npm run check:provenance` (`node scripts/check-provenance.mjs`), from a
worktree's top level. The merge check runs the same patterns over the files its
branch changes.

### Stated limits

- A machine twin or a notional-machine document named other than machine-twin or
  notional-machine, or a module document outside the four roots, is out of
  scope.
- Code outside the four roots — the top level's configuration files, `stryker/`,
  `vitest-stubs/` — and `.html`, `.css` and `.mdx` files are out of scope,
  though DEV.md's rule binds all code.
- A test fixture that must quote a pattern builds it from parts, as
  `scripts/tests/check-merge-provenance.test.ts` does; the check exempts only
  its own module.
- A file the branch changes that git lists as deleted, or only moves with its
  content unchanged, or that the worktree holds as no regular file, is not read.

### Tests

The pure steps — the scope, the flags and the listing — are tested with injected
values in a `tests/` folder beside them in `lib/check-provenance/`, beside
property tests written with fast-check; the entry as a child process in a
throwaway repository, `scripts/tests/check-provenance.test.ts`; the merge
check's provenance refusal beside its other process tests. Run with
`npm run test:unit scripts/`.

## Prose lint

The lint that holds new prose to a sentence length. It reads the Markdown files
it is given and judges only the sentences they add. A sentence over 30 words
warns; one over 45 words blocks. A sentence the base already holds is never
judged, so an existing long sentence blocks only where the change edits it or a
new neighbour joins it (§ Stated limits). The rule it holds:
[DEV.md § Prose](../DEV.md#prose). Sketch:
[DOCS.md § Prose lint](./DOCS.md#prose-lint).

### Ubiquitous language

- **base** — the commit the change is measured against: `HEAD` unless
  `--base <rev>` names another.
- **passage** — one run of text a sentence cannot cross: a paragraph, a list
  item with its continuation lines, or a blockquote paragraph. A blank line ends
  a passage, and so does a line opening with a list marker, at any indent.
  Headings, table rows, code fences with their contents, HTML comments, `:::`
  lines and frontmatter are no passage, and hold no sentence.
- **sentence** — a run of a passage's text, read after its markers are dropped
  and its whitespace runs, line breaks included, are made one space. It ends at
  `.`, `?` or `!` followed by a space and a capital `A`–`Z`, a backtick, `(` or
  `[`, or one of `"`, `'`, `“`, `‘`. A closing bracket or quote between the mark
  and the space stays in the sentence. The passage's end also ends one. It does
  not end after `e.g.`, `i.e.`, `vs.` or `cf.`, after a `.` ending a run of
  digits and dots that directly follows `§` and a space (`§ 2.`, `§ 0.2.`), nor
  inside a code span. The markers dropped are emphasis markers outside code
  spans, list and blockquote markers, and a link's brackets and target, so
  `[text](target)` reads as `text`; code spans, backticks included, stay. A
  backtick with no closing run of the same length in its passage opens no code
  span. The exact rule: `lib/lint-prose/extract-sentences.mjs`'s JSDoc.
- **word** — a whitespace-separated token of a sentence holding a letter or a
  digit. A code span, with any characters joined to it without a space, is one
  word, whatever it holds; a dash alone is none. The extraction alone finds a
  sentence's words; the judging and the report read them as given.
- **existing sentence** — a sentence of any `.md` file in the base commit's
  tree, under any path. A sentence moved between files, or reflowed by prettier,
  is still an existing sentence.
- **added sentence** — a sentence of a given file whose text no existing
  sentence has. An edited sentence is an added one.
- **finding** — an added sentence over 30 words, with its file, the line where
  it starts, its word count and its level: **warn** above 30 words, **block**
  above 45.

### Boundary

- Reads the given files from the working tree, and every `.md` blob of the base
  commit through git's plumbing, in the merge check's isolated environment;
  writes nothing.
- Judges length only. Whether a sentence is clear, puts its claim first or uses
  the glossary's terms is a reviewer's call.

### Output

On stdout, every line through the escape step of
[§ Shared leaves](#shared-leaves), each opening `lint-prose:` and a space:

- one line per finding, in the order the files were given, then by line:
  `<path>:<line>: <warn|block>: <n> words: <the sentence's first eight words>…`;
- then one total line:
  `<b> block, <w> warn in <f> files (warn above 30 words, block above 45)`.

A refusal goes to stdout; the cause of exit 2 to stderr.

### Exit

- `0` — no finding blocks; warnings may be printed.
- `1` — at least one finding blocks.
- `2` — the command could not run.
- `3` — refused: no path given, a path that does not end in `.md` or names no
  regular file, an unknown option, `--base` with no rev after it, given twice or
  followed by a rev starting with `-`, or a base that is not a commit.

### Running

`npm run lint:prose -- [--base <rev>] [--] <file.md>...`
(`node scripts/lint-prose.mjs`), from a worktree's top level, each path relative
to it.

### Stated limits

- A sentence inside a table row, a heading or frontmatter (a skill's
  `description` included) is not judged; an `.mdx` path is refused (§ Exit),
  never judged.
- An abbreviation other than the four listed, followed by a space and a capital
  (`Dr. Smith`), ends a sentence there, so a count can run short.
- A sentence ending before anything but a capital `A`–`Z`, a backtick, `(`, `[`
  or an opening quote — a lowercase word, a digit, a `§`, another capital, a
  dash — is read as one sentence with the next, so a count can run long.
- A repository with no commit has no base: the lint refuses it (§ Exit, a base
  that is not a commit).
- A base git cannot read at all, such as a reflog entry past the log's end
  (`HEAD@{99}`), is exit 2, could not run, not a refusal.
- A new sentence that opens with anything a sentence end does not admit (above)
  joins the sentence before it. The joined run is an added sentence, so an
  untouched long sentence beside it is judged with it.
- A sentence copied word for word from any base `.md` file counts as existing,
  even where the copy is new.

### Tests

The pure steps — the arguments, the sentences, the added sentences, the judging
and the report — are tested with injected values, beside property tests written
with fast-check, in a `tests/` folder in `lib/lint-prose/`. The entry is tested
as a child process in a throwaway repository, in `scripts/tests/`. Run with
`npm run test:unit scripts/`.
