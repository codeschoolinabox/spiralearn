# Scripts

> The checks below are the contract the implementation is built to. A contract
> not yet implemented prints "not implemented":
> `git grep -l 'not implemented' -- 'scripts/*.mjs'` lists those files.

Repository tooling — standalone Node scripts that lint, verify, and measure this
repo. Nothing here ships with the Docusaurus site build.

## Inventory

| Script                      | What it does                                                                                                                                | npm entry                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `lint-all.mjs`              | Compound linter: eslint (code + `.mdx`), markdownlint-cli2, ls-lint                                                                         | `npm run lint`                                                                |
| `lint-fix-study-lenses.mjs` | The one sanctioned, scoped autofix (study-lenses tree only)                                                                                 | `npm run lint:fix:study-lenses`                                               |
| `check-governance.mjs`      | Governance checker: verifies the governance corpus keeps naming things that exist, and that its pointers still land on what they claim      | `npm run check:governance`                                                    |
| `repo-facts.mjs`            | Measured-facts oracle: prints the numbers governance keeps misquoting, live                                                                 | `npm run repo:facts`                                                          |
| `check-staged-format.mjs`   | Staged-format checker: the pre-commit and pre-merge-commit prettier check                                                                   | `npm run check:staged-format`                                                 |
| `check-commit-message.mjs`  | Commit-message checker: the commit-msg check of the settings line, pin removals, the word ceiling, ruling labels, review and pass lines     | `npm run check:commit-message`                                                |
| `security-trigger.mjs`      | Security trigger: names what fires a commit's security pass, and every governance document it touches, from the staged change or one commit | `npm run check:security-trigger`                                              |
| `ci-act.mjs`                | CI dry run: runs `.github/workflows/ci.yml` locally under act, on HEAD or on the working tree                                               | `npm run ci:act`, `npm run ci:act:tree`                                       |
| `pre-push.mjs`              | Pre-push hook: refuses a push of anything but HEAD, then runs the CI dry run, or ci.yml's blocking steps on the working tree                | `npm run hook:pre-push` (`.husky/pre-push`, not yet in the tree, will run it) |
| `check-merge.mjs`           | Merge check: refuses a branch whose merge would commit a tree its steps did not judge, then runs ci.yml's blocking steps on its worktree    | `npm run check:merge -- <base>`                                               |
| `pre-push-coverage.mjs`     | Push coverage check: lists each commit a push would carry that no security review covers and the human must see                             | `npm run check:push-coverage`                                                 |

**Standing rule:** new checks get their own npm script — never added to
`lint-all.mjs`, and never a blocking CI step while repo-wide lint debt burns
down.

## Shared leaves

Two pure steps that more than one context runs, kept in `lib/shared/` so that
neither the governance checker nor the security trigger imports the other: the
escape step every line those contexts print passes through
(`lib/shared/escape-text.mjs`), and the unified-diff reading
(`lib/shared/parse-unified-diff.mjs`), which turns one git diff's raw listing
and patch into the changed files and their added lines. The governance checker
and the security trigger import both; the commit-message checker, the merge
check and the push coverage check import the escape step; all one way. The
unified-diff reading uses the staged-format checker's parse of git's raw
listing, which imports nothing back. Sketch:
[DOCS.md § Shared leaves](./DOCS.md#shared-leaves).

### Ubiquitous language

- **escape** — the one step every line of their own that the governance checker,
  the commit-message checker, the security trigger, the merge check and the push
  coverage check print passes through (a merge step's output, which streams
  through the merge check, is not its own): a character that moves a terminal's
  cursor, reorders what it shows, hides text or ends a line prints as
  `\u{<hex>}` instead — its code point in lowercase hexadecimal, no padding.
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
  `research-framing.md` — curriculum research orientation, not governance).
  Fail-closed: a corpus path that cannot be read, or a corpus glob that matches
  nothing, is an error — never a silent skip. Content trees (`src/`,
  `spiralearn/`) are permanently out: they carry hundreds of dead references by
  design, and as a gate that noise is worthless. (Far-context homonym note:
  `src/**` uses "corpus" for JeJ/eval example sets — tolerated, scoped by
  directory.)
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
  (Far-context homonym note: the commit-message checker's "paragraph" — a run of
  a message's lines that only a blank line ends — is that context's own, scoped
  by section.)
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
  item): path, line, reporting check, severity, message. (Distinct from the AR
  protocol's "findings", which are human-reviewer output.)
- **severity** — `error` (sets exit 1) or `advisory` (reported, never affects
  the exit code). A third vocabulary on purpose: AR reviews use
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
  line of the root `HUMANS.md`, listed so the author checks by hand that every
  reading of their own drafting sits after one. It judges nothing.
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
(`a+b.md`) is not dead — are pinned in `scripts/tests/check-governance.test.ts`
in throwaway repositories (`scripts/tests/temp-repo.ts`) with no global
excludes, as a fresh checkout or CI runner has; their environment drops any `CI`
the test run inherited. The typedefs are load-bearing, not decorative:
`npm run typecheck:scripts` (a `checkJs` pass over `scripts/**`) enforces them;
it runs standalone and is deliberately not part of `npm run validate` or
`lint-all.mjs`.

## Measured-facts oracle

The oracle prints repo numbers nobody should ever quote from memory: node and
npm versions vs their engines ranges, tsc error count and locations,
markdownlint count, prettier drift count, `HEAD`, and the foreign dirty files
("working tree not yours until proven"). Sketch:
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
- **cache** — `.claude/cache/repo-facts.json`, one record per successful slow
  measurement, keyed by producing tool (`markdownlint`, `prettier`), merged on
  write, temp-then-rename, gitignored: only slow measurements read through it (a
  cached value is fresh within an implementation-constant window, day-scale
  today), and only `--refresh` re-measures them eagerly. It holds successful
  measurements only — a failure value is emitted but never persisted, so the
  next run re-measures. "Slow" is a fixed design-time classification (today:
  markdownlint and prettier drift), not a measured runtime threshold.
- **prettier drift** — the count of files `npm run format:check` reports as
  needing formatting. The count is that command's scope, not "the repo's": the
  npm script's glob, minus prettier's default ignore path (the root `.gitignore`
  and `.prettierignore`) — prettier's ignore resolution is not git's. A slow
  measurement — it reads through the cache under the key `prettier`. "Drift",
  not "format": in this bounded context the formatter is the report assembler
  (`lib/repo-facts/format-facts.mjs`), a different thing. **Recognition
  contract** — a shape is recognized when its sentence appears within the
  concatenated stdout+stderr of prettier 3.8.1's `--check` output; the `[warn]`
  prefix, the per-file lines, and npm's script banner are ambient text, not
  shapes, and the shapes are this reader's contract, not an enumeration of
  prettier's output space:
  1. `All matched files use Prettier code style!` → 0
  2. `Code style issues found in the above file.` → 1
  3. `Code style issues found in <n> files.` → n
  4. anything else → a failure value, never 0 — the error-exit sentence
     included, even when it carries a count (a count of files that failed to
     parse, not a drift count).

Every emission opens with the load-bearing header, verbatim:
`MEASURED AT <ts>, not asserted — supersedes any memory or handoff claim about these numbers.`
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

The terms both git-hook checkers share are defined here, once;
[§ Commit-message checker](#commit-message-checker) uses them as they stand.

- **git hook** — a script git runs at a commit or push event, here through husky
  (`.husky/pre-commit`, `.husky/pre-merge-commit` and `.husky/commit-msg`;
  `.husky/pre-push` once [§ Pre-push hook](#pre-push-hook) is implemented — it
  is not in the tree yet). Distinct from a _tool hook_ (the harness's, under
  `.claude/hooks/`).
- **checker** and **check** — as in [§ Governance checker](#governance-checker):
  a checker is the whole tool; a check is one verification it runs. This checker
  runs one, the **commit-blob check**.
- **finding** and **severity** — as in § Governance checker: a finding is one
  thing a check reports, in the same shape (path, line, reporting check,
  severity, message) with each checker's own check names, declared in its own
  types home; a commit-message finding names the message file, with no line. Its
  severity is `error` (sets exit 1) or `advisory` (printed, never affects the
  exit code).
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
  from the object store: this checker's, and the one the commit-message checker
  uses as it stands.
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
  exactly `1`: both git-hook checkers pass at once and print one line saying
  they were bypassed. It is the human's; an agent never sets it — blocked on
  something it cannot fix in its own files, it stops and reports. It does not
  touch the tool hooks under `.claude/hooks/`. Distinct from git's `--no-verify`
  and husky's `HUSKY=0`, which skip the git hooks without running them, and from
  the determined bypass of
  [the tool hooks' threat model](../.claude/hooks/README.md#threat-model).
- **fails closed** — anything that stops a checker from finishing (a git error,
  prettier failing to load, an unreadable blob, an unreadable message file)
  blocks the commit with a message naming what failed. The opposite of the tool
  hooks' _fail-open_, on purpose: a checker that passed because it could not run
  would pass the very commit it exists to stop.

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

## Commit-message checker

The commit-msg checker. Git runs it on the message file before recording a
commit or a merge, and it runs six checks: the **settings-line check**, the
**pin check**, the **word-ceiling check**, the **ruling-label check** and the
two **body-line checks** — the **review-line check** and the **pass-line check**
— report `error` findings, which block the commit; where no ruling table is set,
the ruling-label check also reports one `advisory`, which never does. The terms
of [§ Staged-format checker](#staged-format-checker) mean the same here, and its
listing of changed paths and reading of blobs are the ones this checker uses;
the terms of [§ Security trigger](#security-trigger) mean the same here too, and
its reading and judgement of the staged change are the ones the body-line checks
use. Sketch:
[DOCS.md § Commit-message checker](./DOCS.md#commit-message-checker).

### Ubiquitous language

- **message file** — the file git passes the hook: the proposed message, which
  may carry git's `#` comment template and, under `git commit -v`, a scissors
  line with a diff below it.
- **message** — the message file less every line starting with `#`, and less the
  scissors line and everything below it. (Under `git commit -F` git itself keeps
  `#` lines in the recorded message; the checker drops them all the same, since
  it cannot see the cleanup mode.)
- **subject** — the message's first non-blank paragraph, as git takes it.
  **body** — every line after the subject's paragraph.
- **settings line** — the answers of
  [DEV.md § Who decides, and where the answers are recorded](../DEV.md#who-decides-and-where-the-answers-are-recorded),
  recognized by the contract below.
- **separator** — `·`, `,`, `;` or whitespace. **Dial key** — `ceremony:`,
  `ddd:`, `tests:`, `review:` or `security:` on the settings line, matched whole
  after a separator, so `pre-review:` and `nosecurity:` are none. `ceremony:` is
  the retired one. **Security level** — the value after the `security:` dial
  key, leading whitespace skipped, up to the next separator or whitespace:
  `off`, `diff` or `trace`; a line without the key reads `off`, the default, and
  a line carrying it more than once has none, whatever the values: one key per
  line.
- **body words** — the whitespace-separated tokens of the body and of every line
  of the subject's paragraph after its first, trailers included, so a missing
  blank line after the subject hides nothing. **Word ceiling** — 250.
- **pin marker** — a line containing `// PINNED(` in a file whose name ends
  `.test.ts` or `.test.tsx`: the marker of a pinned expectation
  ([DEV.md § Pinned expectations](../DEV.md#pinned-expectations)). "Pin" never
  means a model pin here.
- **pin count** — over every changed path whose name ends `.test.ts` or
  `.test.tsx`: the pin markers in its base-tree blob minus those in its
  hook-index blob, a side where the path does not exist counting zero; summed
  over the commit. Per file this is the removed marker lines minus the added
  ones; a deleted test file counts every marker it held.
- **pin-change line** — a body line whose first non-blank text is `pin-change:`
  followed by at least one non-blank character: the ruling that allows the
  removal — the human's sign-off, cited, as
  [DEV.md § Pinned expectations](../DEV.md#pinned-expectations) requires for
  inverting a pinned expectation. One line covers the commit.
- **ruling table** — the file `GOVERNANCE_RULINGS_TABLE` names: the campaign's
  table of the human's rulings. With the variable unset, or set empty, there is
  none.
- **ruling id** — `S`, digits, an optional lower-case letter, `-R` and digits:
  `S4b-R11`. A bare `R1` is no ruling id. **Ruling row** — a ruling table line
  `| <id> | <item> | <ruling> |…` whose first cell is a ruling id; a `\|` does
  not end a cell. **Ruling label** — each double-quoted run in a ruling row's
  third cell, `\|` read as `|`: the human's answer, verbatim. A row may hold
  several, or none; where two rows share an id, every row's labels are that
  id's.
- **ruling quote** — in the body, its lines joined with single spaces, exactly:
  a ruling id as a whole word; then, optionally, either a `,` alone, or
  whitespace (a wrapped line's indent included) followed by a parenthesised date
  `(YYYY-MM-DD)` and a `:`; then whitespace; then a run between two straight
  double quotes — `S4b-R46 "Rulings line checked, rest not (Recommended)"`,
  `S4b-R46, "…"`, `S4b-R36 (2026-10-07): "…"`. A **dated quote** is one carrying
  the date: a refused form, still recognized so that it is always refused, never
  passed as prose. Only that form is: a date between the id and the run with no
  colon straight after it, or after a comma, makes no ruling quote; a date after
  the run is no part of one, so `S9-R1 "x" (2026-10-08).` is the quote
  `S9-R1 "x"`.
- **trigger result** — the security trigger's judgement of the staged change:
  its reasons — the trigger **fires** when there is one — and every changed
  governance document.
- **review line** — a body line whose first non-blank text names a review —
  `checklist` and a number from 1 to 8 followed by a non-digit, or
  `re-verify of` and such a checklist — and on which, after the name, the first
  whole word `fresh` or `self` is `fresh` — its **run** — and comes before a
  colon, a space, a verdict (`PROCEED`, `CONSIDER` or `PAUSE`) and a percentage:
  `checklist 6, fresh: PROCEED 88%`. Its review is the checklist its first text
  names. Text between the run and the colon is not judged, so the checklists a
  review added stand there:
  `checklist 6, fresh (with checklists 3 and 4): PROCEED 90%`.
- **self line** — a body line that names a review as a review line does and on
  which, after the name, the first whole word `fresh` or `self` is `self` and
  comes before a colon, a space, a verdict and a percentage:
  `checklist 6, self: PROCEED 88%`,
  `re-verify of checklist 6, self: PROCEED 90%`. The word `self` is retired
  there, so a self line is never a review line. A word joined to `self` by a
  hyphen, such as `self-contained`, before the run, makes the line a self line
  too: a whole word ends at the hyphen.
- **re-verify line** — a review line whose first text is `re-verify of`:
  `re-verify of checklist 6, fresh: PROCEED 90%`, the line of a commit that only
  answers a review's findings, re-verified by the reviewer that raised them.
- **retired review name** — `implementation audit`, `test strategy`,
  `architectural sketch` or `design challenge`, the names of the reviews that
  checklists 4, 3, 2 and 1 now run. A **retired review line** is a body line
  that would be a review line or a self line if a retired review name stood in a
  checklist's place: `implementation audit, fresh: PROCEED 92%`,
  `implementation audit, self: PROCEED 92%`. It is never a review line, nor a
  self line.
- **pass line** — a body line whose first non-blank text is
  `security diff (staged)` or `security trace (staged)`, optionally followed by
  `, fresh`, then a colon, a space, a verdict and a percentage, and naming no
  SHA — no run of seven or more hexadecimal characters, either case, bounded by
  non-alphanumerics (`/\b[0-9a-f]{7,}\b/i`), so `(71761f8b)` and `71761f8b's`
  each name one: the line of the commit's own security pass. Its level is the
  one it names; `trace` covers `diff`.
- **exempt commit** — a merge or a revert, detected as below; the whole checker
  passes it.

### Boundary

- Reads the message file, git's merge and revert state, the base-tree and
  hook-index blobs of the changed test files, the ruling table where one is set,
  and the staged change, through the security trigger's reading.
- Never blocks (S4b-R334): it appends what it printed to the message file, once,
  and the commit goes through; the findings below say what it reports, not what
  it stops.
- Reads shape, not truth: whether the settings line's values are right, whether
  a review line's review ran and its verdict is the reviewer's, and whether a
  quoted ruling is the one the commit applies, are the committer's and the
  reviewers'; the rest of the body contract and the subject's style are the
  committer's alone, since no agent review judges a message's form.
- Prints every line it writes — each finding's path and message, and the cause
  when it could not finish — through the escape step of
  [§ Shared leaves](#shared-leaves), since a message can quote the body and a
  cause can quote a path: an invisible, control or bidirectional character
  prints as `\u{<hex>}`, in lower-case hex.
- Not covered: the Python suites' `# PINNED(` analog; pin markers outside test
  files; an assertion inverted under a marker that stays verbatim (reviewers
  hold all three); commits git makes without running the commit-msg hook
  (`git revert` runs none; `git cherry-pick`, `git rebase` and `git am` are
  unmeasured); a commit whose git hooks were skipped. A merge — its conflict
  resolution included — and a `git revert --no-commit` finished with
  `git commit`, extra staged paths included, skip the trigger and the body-line
  checks, since the exemption runs first; the backstop is the coverage check
  before a push, which lists a SHA with no settings line for the human.
- An amend is judged against the commit it replaces: a pin removal that commit
  already made counts zero, so its pin-change line can be dropped unseen. The
  trigger reads the staged change against the same base, so a trigger path or a
  governance document that commit already changed is not seen either.

### Recognition contract — the settings line

1. **Where** — the body only.
2. **Start** — a line whose first non-blank text is `work:`; leading whitespace
   is allowed. A mention mid-line, inside backticks, or after a `>` quote marker
   never starts one.
3. **Extent** — the start line and the lines after it in the same paragraph,
   joined with single spaces (a wrapped line is one line —
   [`phase-0` twins § The twin-doc value](../.claude/skills/phase-0/twins.md#the-twin-doc-value)'s
   flatten rule), up to and including the first whole word `prospective` or
   `retrospective`.
4. **Shape** — within the extent, in this order: `work:` followed by a value,
   `twin-doc:` followed by a value, then the word `prospective` or
   `retrospective`; a value holds at least one ASCII letter or digit, so a
   separator such as `·` alone is not a value, and a value wrapped in `<…>` —
   the separators `·`, `,`, `;` and whitespace trimmed from its ends — is not
   one either, so the fix's `twin-doc` placeholder copied unfilled fails. The
   `twin-doc` value ends at the first dial key, so an empty `twin-doc:` followed
   by a dial carries no value; a key that only ends in a dial's word, such as
   `pre-review:`, or one after a character that is no separator, as in
   `twin-doc: (review: pending)`, ends nothing. Each dial key between them is
   allowed, and so is its absence. Beyond that, separators, a value's content
   and parenthesised annotations are not judged.
5. Exactly one recognized settings line, carrying no `ceremony:` key, passes the
   check. A body with none gets an `error` finding that shows the form with
   every dial at its default and two values to fill in, the module's `twin-doc`
   value and the session's model alias, the `review` dial's default:
   `work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: <the session's alias> · security: off · prospective (the human's dials, an unset one at its default)`.
   A body with more than one gets an `error` too, since an earlier one could
   otherwise set the dials the other checks read; and so does a recognized line
   carrying the retired `ceremony:` key within its extent: "the retired ceremony
   key — write the dials".
6. Named non-matches: a line with no `twin-doc:`, or with no `prospective` or
   `retrospective`; a `work:` or `twin-doc:` followed only by separators
   (`work: · twin-doc: none · prospective`); an empty `twin-doc:` followed by a
   dial (`work: software · twin-doc: · ddd: on · prospective`); a value wrapped
   in `<…>`; a line cut off from its continuation by a blank line; a line in the
   subject. Named limits: an example line in the body — fenced or not — counts,
   since the check reads shape; and a squash merge's message quotes the squashed
   commits' messages, indented, so a settings line among them is recognized — so
   a squash of two or more commits is blocked; an empty `twin-doc:` followed by
   a key that is not a dial is recognized, since that key's text is read as its
   value; and the fix's `review:` placeholder copied unfilled passes, since a
   dial's value is not judged. So an example line beside the real one makes two,
   an `error`.
7. Which keys the line must carry is
   [the `commit` skill § The settings line](../.claude/skills/commit/SKILL.md#the-settings-line)'s
   rule, not this check's, which judges only the shape above, the number of
   lines and the retired key. The pass-line check reads the `security` value
   ([§ Body-line checks](#body-line-checks)).

### Pin check

- A pin count above zero is an `error` finding, unless the body carries a
  pin-change line.
- A pin moved within or across test files, or reworded, counts zero and passes.
  So does a removal matched by an unrelated marker added elsewhere in the same
  commit — a stated limit of counting.
- The count is taken over the hook index, so under a pathspec commit a peer's
  staged removal never counts against it.

### Word-ceiling check

- A body above the word ceiling is an `error` finding, its fix naming the
  ceiling. A body at it passes. Body words take in the subject's paragraph after
  its first line (above).

### Ruling-label check

- With no ruling table, one `advisory` finding says the labels were not checked
  and names `GOVERNANCE_RULINGS_TABLE`; nothing else is judged but a dated
  quote's form, which needs no table (below). A ruling table that cannot be
  read, or that holds no ruling row, blocks: the checker could not finish, its
  cause naming the table's path. The table is read only where the variable names
  a regular file of at most 1 MiB: it is opened read-only and non-blocking
  (`O_RDONLY | O_NONBLOCK`), so a FIFO cannot hang the open, and its kind and
  size are then taken from the opened file (`fstat`); a directory, a device, a
  FIFO or a larger file blocks the same way. The read takes at most the `fstat`
  size plus one byte, and fails closed if that extra byte arrives, so a file
  grown after the check never slips past the cap. A relative path resolves
  against the worktree root.
- Each dated quote is an `error`, with or without a ruling table and whether or
  not its run matches a label: one finding per dated quote, its fix the same
  quote written `<id> "<label>"` — with a table, naming the row's labels, each
  in double quotes, to quote one of exactly, saying the row has no label, or
  saying the table has no row for the id. It takes the place of that quote's id
  and label findings, so a dated quote never draws two. The check reports the
  no-table `advisory` first, then each ruling quote's finding, where it draws
  one, in body order.
- Each other ruling quote in the body is judged against its row: a ruling id the
  table has no row for is an `error`; a quoted run that, every run of whitespace
  read as one space and both ends trimmed, equals none of the row's labels read
  the same way is an `error` naming the labels. So a label wrapped across body
  lines, holding a double space the body collapsed, or quoted with spaces inside
  its quote marks, matches.
- Named non-matches: a quote in the item cell is not a label; a row with no
  label matches no quote, its `error` saying the row has no label; a label with
  the item's text folded in (`S4b-R11 "Wave bar: Confirm (Recommended)"`) is not
  the label; and a piece of the human's words quoted straight after an id
  (`S4b-R36, "use your best judgement …"`) is an `error` — the human's words go
  elsewhere in the body. Not judged: a ruling id with no quoted run after it —
  in a list or a range (`(S4b-R35)`, `S4b-R28–R31`), or in prose — and a bare
  `R<n>`; an id in parentheses (`Readings (S3-R18): "…"`); an id followed by a
  colon with no date (`S4b-R46: "…"`); a date between the id and the run with no
  colon straight after it or after a comma (`S4b-R36 (2026-10-07) "…"`,
  `S4b-R36, (2026-10-07): "…"`) — the dated quote's stated limit; a run in curly
  quotes.
- Stated limits: every double-quoted run of a row's third cell counts as its
  label, so text quoted from another row's item cell — S3-R17's
  ``(supersedes S3-R1's "AR-5 stays `ar-5`")`` — passes under that row's id; a
  label holding `"` reads as two labels, so a body quoting it whole matches
  neither; whether the quoted ruling is the one the commit applies is the
  reviewers'.

### Body-line checks

- They judge every body with a settings line, one carrying `ceremony:` too —
  that retired key is the settings-line check's `error` — and a body with no
  settings line already fails the settings-line check.
- **Review-line check** — a body with no review line is an `error`: every commit
  owes one, since a commit no review node covers gets `checklist 6`, run
  `fresh`. Where the trigger result lists a governance document, a body with no
  review line whose review is `checklist 6`, run `fresh`, is an `error` naming
  the documents and giving the line to add, `checklist 6, fresh: <verdict> <n>%`
  — or, on a commit that only answers a checklist 6 or 8 review's findings,
  `re-verify of checklist 6, fresh: <verdict> <n>%` or
  `re-verify of checklist 8, fresh: <verdict> <n>%`: a governance document's
  review, which a fresh reviewer runs on the `review` dial's model
  ([the `adversarial-review` skill § A pass per commit and a coverage check before a push](../.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
  A re-verify line whose review is `checklist 6` or `checklist 8` satisfies that
  rule too: the reviewer that raised the findings a fix-only commit answers
  re-verifies it, the human's lightening of the review such a commit owes
  ([the `adversarial-review` skill § Resolution Rules](../.claude/skills/adversarial-review/SKILL.md#resolution-rules)).
  A re-verify line of any other checklist is a review line that does not. Each
  retired review line — one prefixed `re-verify of` included — is an `error` of
  this check too, naming the checklist to write in its place —
  `design challenge` checklist 1, `architectural sketch` checklist 2,
  `test strategy` checklist 3 and `implementation audit` checklist 4 — with the
  line to add: `checklist <its checklist>, fresh: <verdict> <n>%`, run `fresh`
  whatever the retired line's word — where that word was `self`, only once the
  checklist has run on a fresh reviewer, as for a self line below — with
  `re-verify of` before it where the retired line had it. Each self line is an
  `error` of this check too: a review run `self` is retired, so the fix is to
  run that checklist on a fresh reviewer, spawned as
  [the `adversarial-review` skill § How to Run an Adversarial Review](../.claude/skills/adversarial-review/SKILL.md#how-to-run-an-adversarial-review)
  gives — that section says when a general-purpose subagent stands in and when
  the review goes to the human instead; where one stands in, the line written
  below names it after the run and before the colon — text that is not judged;
  named before the run, a `self` in it, a `self-` word included, would make the
  line a self line — and only then to write its line,
  `checklist <its checklist>, fresh: <verdict> <n>%`, with `re-verify of` before
  it where the self line had it. Since neither a retired line nor a self line is
  a review line, a body whose only review-shaped lines are such also gets the
  missing-review-line `error`. The check reports the missing-review-line
  `error`, then the governance-document `error`, then one `error` per retired or
  self line in body order.
- **Pass-line check** — a `security:` value other than `off`, `diff` or `trace`,
  an empty one included, is an `error`, and so is a second `security:` key on
  the line, whatever the two values; no pass line is then required. Where the
  trigger fired and the level is `diff` or `trace`, a body with no pass line at
  that level or above is an `error`. At `off`, or where the trigger did not
  fire, no pass line is owed. The `error` names each reason's kind and path,
  points to `npm run check:security-trigger` for why the trigger fired, and
  gives the line to add at that level: `security diff (staged): <verdict> <n>%`
  or `security trace (staged): <verdict> <n>%`.
- Named non-matches: `checklist 0 …` and `checklist 10 …`; prose that starts
  with a review's name (`checklist 2's …`) or with a retired review name
  (`implementation audit's focus areas …`), neither a review line nor a retired
  one; a `full review, <SHAs>: …` or `full review: …` line; a line starting
  `re-verify of` that names no checklist
  (`re-verify of the full review, fresh: …`) — the full review is `checklist 8`
  — and a security review's re-verify (`re-verify of security trace, fresh: …`),
  which has no form here; a verdict wrapped onto the next body line; a self line
  — `checklist 6, self (fresh unavailable): …` included, the first of the two
  words deciding — which draws its own `error` (above); a security line with no
  `(staged)` (`security trace: PROCEED 93%`), with text other than `, fresh`
  between `(staged)` and its colon, or naming a SHA, as a session's line or one
  a later commit carries does. A run of six hexadecimal characters names no SHA.
- Stated limits: the checks read that a line is present, never that its review
  ran or that its verdict holds; one review line passes however many reviews
  fired; a re-verify line is read, never whether its commit only answers a
  review's findings, nor whether the instance that re-verified it raised them;
  the text between the run and the colon — added checklists, a fallback the line
  names, or a model a body still names there — is not read; a pass line is not
  bound to the diff its pass read; any run of seven or more hexadecimal
  characters bounded by non-alphanumerics reads as a SHA.

### Exemptions

- **Merge** — git's merge state exists (`MERGE_HEAD`). An automatic `git merge`
  and a conflicted merge finished with `git commit` both run this hook with it
  present. A `--squash` merge's commit has none and is judged like any commit.
- **Revert** — git's revert state exists (`REVERT_HEAD`) and the body carries a
  line starting `This reverts commit` followed by the full name of the commit
  `REVERT_HEAD` points to — as git writes it when `git revert --no-commit` is
  finished with `git commit`. The state alone is not enough: while a revert is
  pending git lets another session's pathspec commit through, and that commit is
  judged like any, and it clears the revert state, so the revert finished after
  it is judged too. A revert written by hand is judged like any commit, whatever
  its message says.
- An exempt commit passes before the hook index, the ruling table or the staged
  change is read, so a ruling table that cannot be read never blocks one.

### Exit

- `0` — no `error` finding (an `advisory` one printed), an exempt commit, or the
  bypass.
- `0` always (S4b-R334): `error` findings, and the cause when it could not
  finish, are printed and appended to the message; nothing blocks.

### Running

`.husky/commit-msg` runs `node scripts/check-commit-message.mjs "$1"` — git
passes the message file as the hook's first argument. Node 20 or later, as
above. Stated restrictions: a `core.commentChar` other than `#`, and CRLF line
endings in the message file. `GOVERNANCE_RULINGS_TABLE`, set and not empty,
names the ruling table; empty, it reads as unset. Run by hand, the checker reads
the repository's index where the hook reads the hook index, so its pin check and
its trigger result match the hook's only once the commit's paths are staged and
nothing else is — a reason on a peer's staged file is theirs.

### Tests

The pure layer (cleaning, the exemption, recognition, the pin count, the checks,
the report) is tested with injected strings in
`lib/check-commit-message/tests/`; what the hook index, git's merge and revert
state and the ruling table hold, in the integration tests of `scripts/tests/`,
as [§ Staged-format checker](#staged-format-checker) describes, whose throwaway
repositories drop an inherited `CI` and `GOVERNANCE_RULINGS_TABLE`, so a case
sets the table only deliberately — an empty value passed explicitly where a case
reads it as unset. No case makes a FIFO the table: Node has no call that makes
one and the test helpers spawn no `mkfifo`, so the FIFO rule rests on the open's
flags. Test data never spells the pin marker in one piece — it is assembled from
parts, so no test file gains a pin of its own.

## Security trigger

The per-commit security pass's trigger
([the `adversarial-review` skill § A pass per commit and a coverage check before a push](../.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)).
It reads what one commit changes — the staged change, or a commit already made —
and names every reason that change fires the commit's security pass, and every
governance document it touches, each of which owes checklist 6, run fresh, with
its security item. It judges a change against [the lists](#the-lists), never
whether a line is harmful: a reason is a reason to run the pass, not a finding.
The commit-message checker runs the same reading and judgement inside the
commit-msg hook ([§ Commit-message checker](#commit-message-checker)). Sketch:
[DOCS.md § Security trigger](./DOCS.md#security-trigger).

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
  2.39.5); and merges and reverts in the commit-msg hook, which skip the trigger
  by the commit-message checker's exemption — the coverage check before a push
  is their backstop.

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

Runs `.github/workflows/ci.yml` on this machine the way GitHub runs it, so an
agent knows before it asks the human to push whether CI will pass. It drives
[act](https://github.com/nektos/act), which runs the workflow's job in a
container built from a runner image, so it needs a running Docker daemon and
`act` on `PATH`. It has two modes: one checks what would be pushed, the other
the current tree. Sketch: [DOCS.md § CI dry run](./DOCS.md#ci-dry-run).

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
dry run cannot run — ci.yml's blocking steps on the working tree. The dry run
sits here, at the push, rather than as a step of routine work, where it would be
wasteful and slow. Sketch: [DOCS.md § Pre-push hook](./DOCS.md#pre-push-hook).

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
  word, so ci.yml's step and this entry change together;
  `scripts/tests/pre-push-steps.test.ts` pins that every excluded command is one
  of ci.yml's steps.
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
  `.docusaurus/` too) and caches under `node_modules/`.
- The fallback runs on the host and on the first `node` on the pusher's `PATH`,
  not in the runner image. Its banner names that node's version beside
  `package.json`'s `engines`, and the steps run either way. It leaves ci.yml's
  npm upgrade out, so its npm steps run on the pusher's own npm, whatever its
  version. A passing fallback can hide a failure at HEAD behind an uncommitted
  file, and cannot see a lockfile change.
- The dry run checks ci.yml as committed at HEAD; the fallback reads the working
  tree's copy, so a peer's uncommitted edit to it changes which steps run. A dry
  run that fails for its own infrastructure — the image or an action cannot be
  pulled, Docker fails mid-run — exits `1`, so the push is blocked, never sent
  to the fallback; and a first run that must pull the runner image (1.63 GB) can
  pass the time limit and block too.
- Neither push check covers GitHub's own runner, a `pull_request` run on the
  merge commit, `.github/workflows/deploy.yml`, or the browser test project.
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
uncommitted — and then runs ci.yml's blocking steps on the worktree. Because the
base is already inside the branch, the merge commit records the branch's own
tree, so what the steps judged is exactly what the merge commits. It never
merges. Merging stays the human's unless the human instructs an agent to merge
([AGENTS.md § Git Policy](../AGENTS.md#git-policy)); the merge is then the
merging agent's, and pushing stays the human's. Sketch:
[DOCS.md § Merge check](./DOCS.md#merge-check).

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
- **merge facts** — what the check reads from git for its judgement: HEAD's
  branch and commit, the base's tip, whether the base is inside the branch and
  whether the branch is merged, and each path the worktree holds uncommitted.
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
  - **moved** — after the steps, HEAD's branch, HEAD's commit or the base's tip
    is not the one the check read before them.
- **merge steps** — `npm run typecheck`, `npm run format:check`,
  `npm run test:unit`, `npm run check:governance` and `npm run build`: ci.yml's
  `run:` steps in ci.yml's order, less the pre-push hook's excluded commands —
  the npm upgrade and `npm ci`, which would reinstall npm on the machine and
  rewrite the shared install — and less `npm run lint`, which ci.yml marks
  `continue-on-error: true` and so never blocks CI. Each runs on the worktree
  with `CI=true`; the first that fails stops the rest. A test pins the list
  against ci.yml and the excluded commands.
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

- Reads git only, read-only, through plumbing — HEAD's branch and commit, the
  base's tip, the two ancestry questions — and `git status` without its optional
  lock. Every git call runs with the file-system monitor off and replace refs
  ignored, and every git call and every merge step runs without the variables
  `git rev-parse --local-env-vars` lists as repository-local, as the pre-push
  hook's do.
- Never merges, commits, stages, fetches, or writes a ref or the index. What it
  writes is what the merge steps write: `build/` and `.docusaurus/`, the caches
  under the worktree's `node_modules/`, a test bundle under `src/` that the unit
  run rebuilds (gitignored), and the unit tests' temporary repositories under
  the OS temp directory.
- Judges the worktree it runs in and nothing else. The base's worktree, where
  the merge runs, is not read: a peer's staged or uncommitted files there are
  the merging agent's to see.
- Its code is the branch's: run from the branch's worktree, the check itself,
  its merge steps' list, the judgement it takes from the pre-push hook and the
  scripts `package.json` names are all the branch's own, so a branch that
  changes any of them changes its own check.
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
  judged so the merging agent can compare them; lint; the browser test project;
  `.github/workflows/deploy.yml`; GitHub's own run on a pull request's merge
  commit. It installs no signal handlers and has no time limit: a terminal's
  interrupt reaches the running step too, but a signal sent to the check alone
  ends the check and leaves that step running to its own end.

### Output

On stdout, and the cause on stderr, every line passes through the escape step of
[§ Shared leaves](#shared-leaves): a banner naming the merging branch and the
base with their commits; each refusal with its fix; one line per merge step,
from the fallback outcome's summary; then the verdict — ready, with the expected
tips and the merge command, or not ready. The merge steps' own output streams
through unchanged.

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
the merging branch's own worktree, with its `node_modules/` in place. The merge
steps took about two minutes on a fresh worktree of this repository (typecheck 5
s, format:check 31 s, test:unit 43 s, check:governance 2 s, a cold build 37 s,
measured 2026-10-17), so an agent whose shell caps a command's time runs it in
the background. npm passes the check's exit status through: read it (§ Exit).

### Tests

The pure layer — the arguments, the worktree's status and the judgement of the
merge facts — is tested with injected values in a `tests/` folder beside its
functions in `lib/check-merge/`; the step outcomes' judgement is the pre-push
hook's, tested in `lib/pre-push/tests/`. A process test file of its own in
`scripts/tests/` runs the entry as a child process in throwaway repositories
made by `scripts/tests/temp-repo.ts`, whose `package.json` gives each merge step
a script that only prints a marker, so no real typecheck, test run or build
starts; it merges only inside those repositories. A second test file there reads
this repository's ci.yml and the pre-push hook's excluded commands against the
merge steps' list, so a step added to or removed from ci.yml fails the tests
before a merge goes unchecked. Run with `npm run test:unit scripts/`;
`npm run typecheck:scripts` enforces the typedefs.

## Push coverage check

The coverage check before a push
([the `adversarial-review` skill § A pass per commit and a coverage check before a push](../.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push)),
as a command an agent runs before it tells the human a branch is ready to push.
It reads every commit the push would carry — each commit's settings line, the
security review lines of every body in the push, and, for a commit at
`security: off`, the per-commit security trigger
([§ Security trigger](#security-trigger)) — and lists each commit no security
review covers that the human must see, with each security review line that
covers nothing. It never judges whether a change is harmful: a listed commit is
one to put to the human, not a finding. Its pure functions live in
`lib/pre-push/`, beside the pre-push hook's. Sketch:
[DOCS.md § Push coverage check](./DOCS.md#push-coverage-check).

### Ubiquitous language

The terms of [§ Commit-message checker](#commit-message-checker) — message,
subject, settings line, dial key and pass line — and of
[§ Security trigger](#security-trigger) — commit change, reason, trigger result
and fires — mean the same here.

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
- **retired key** — a `ceremony:` key on a settings line: the commit was made
  before the dials, and its review is read from its session's record, not here.
- **level** — the settings line's `security:` value, `off`, `diff` or `trace`; a
  line with no `security:` key is at `off`, the default. A value the check
  cannot read — another word, an empty one, or a second `security:` key — has no
  level. A body that holds more than one settings line has no level either.
- **verdict** — a review's `PROCEED`, `CONSIDER` or `PAUSE`, a space and a
  percentage, as the commit-message checker reads it.
- **security review line** — a body line whose first non-blank text is
  `security diff` or `security trace`, with the lines after it up to a blank
  line or the next line that opens a settings line, a security review line, a
  `full review` line or any line opening with a review's name, whatever follows
  the name (the review names: `lib/pre-push/read-security-lines.mjs`); its
  **last verdict** is the last verdict in all of them:
  - a **pass line** covers the commit whose body holds it, at its level;
  - a **review line naming SHAs** — `security <level>,` and then the commits it
    covers, each named one by one — covers, from another commit's body in the
    range, each commit of the range one of its names starts, at its level. A
    name is a whole-word run of seven or more hexadecimal characters, case
    folded, that starts exactly one commit of the range.
  - A line covers a commit at its level or below: one at `trace` covers a commit
    at `diff` or `off`, one at `diff` never one at `trace`. A line that names a
    range of commits (`a..b`), a line in any other form, a line with no verdict
    and a line whose last verdict is PAUSE cover nothing.
- **line that covers nothing** — a security review line that covers no commit of
  the range — among them a session's line written before the rule, which names
  no SHAs: listed for the human with the commit whose body holds it.
- **commit facts** — what the check reads of one commit of the range: its full
  object name, its subject, its parents, what its settings line says, its body's
  security review lines, and the trigger's judgement where it was asked.
- **status** — what the check makes of each commit of the range, and why:
  - **covered** — a commit with a level, `off` included, that a security review
    line covers;
  - **unlisted** — at `off`, no line covers it, and the trigger does not fire;
  - **listed** — put to the human: a merge commit, whatever its body holds (two
    or more parents: the commit-msg hook never judged its message, and the
    trigger refuses it); a commit with no settings line, with a retired key, or
    with no level; at `off`, a commit no line covers that the trigger fires on,
    with its reasons, or cannot finish reading, with its cause;
  - **owed** — at `diff` or `trace`, and no line covers it: a security review at
    its level runs over it before the push.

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
- Reads commit bodies only. The skill's rule also checks a commit with a retired
  key, or none, that a session run under the dials names in the SHA list kept in
  its plan or handoff, outside the repository; such a commit is listed here
  anyway, for its retired key or its missing line.
- A body's lines are taken as written: the check never verifies that a named
  review ran, or that its verdict holds. It never reads a ruling that changed a
  commit's level: a line below the level a commit's body records does not cover
  it here, even where the human changed that level.
- Not covered: a graft in `.git/info/grafts`, which `--no-replace-objects` does
  not turn off; a commit's own pass bound to the index state it read
  ([§ Security trigger](#security-trigger) › Boundary).

### Output

On stdout, and the cause on stderr, every line opens with `push coverage:`, so a
listing pasted into a commit body can never read as a settings or security
review line, and passes through the escape step of
[§ Shared leaves](#shared-leaves): first the base's full ref and commit, HEAD's
commit, the range's size and how many commits have each status; then the listed
commits, grouped by why they are listed, and the owed ones, each with its full
object name and its subject — its first line, cut to 200 characters, then `…` —
and a fired commit with its first five reasons and how many more; then each line
that covers nothing, cut as a subject is, with the commit that holds it; then
the result line, which gives the counts of listed and owed commits.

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
branch's worktree, before telling the human the branch is ready to push; its
result line and counts go in that message and in the body of the next commit, as
the skill's rule says, and the listing itself to the human. npm passes the
check's exit status through: a listing is a result, so read the status (§ Exit).

### Tests

The pure layer — reading a commit object, a body's settings lines and level, its
security review lines, the judgement and the report — is tested with injected
strings in `lib/pre-push/tests/`, where a test also holds the settings-line
count, the retired key, the level and the pass-line reading equal to the
commit-message checker's, through its settings-line and body-line checks. A
process test file of its own in `scripts/tests/` runs the entry as a child
process in throwaway repositories made by `scripts/tests/temp-repo.ts`. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.
