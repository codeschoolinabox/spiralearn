# Scripts

> Written Phase 0, before implementation: the checks below are the contract the
> implementation is built to; the vitest include and the `typecheck:scripts`
> gate land with the first check, and the npm entry lands with the checker's
> entry point.

Repository tooling — standalone Node scripts that lint, verify, and measure this
repo. Nothing here ships with the Docusaurus site build.

## Inventory

| Script                      | What it does                                                                                                                 | npm entry                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `lint-all.mjs`              | Compound linter: eslint (code + `.mdx`), markdownlint-cli2, ls-lint                                                          | `npm run lint`                                                  |
| `lint-fix-study-lenses.mjs` | The one sanctioned, scoped autofix (study-lenses tree only)                                                                  | `npm run lint:fix:study-lenses`                                 |
| `check-governance.mjs`      | Governance checker: verifies the governance corpus keeps naming things that exist                                            | `npm run check:governance`                                      |
| `repo-facts.mjs`            | Measured-facts oracle: prints the numbers governance keeps misquoting, live                                                  | `npm run repo:facts`                                            |
| `check-staged-format.mjs`   | Staged-format checker: the pre-commit and pre-merge-commit prettier check                                                    | `npm run check:staged-format`                                   |
| `check-commit-message.mjs`  | Commit-message checker: the commit-msg check of the settings line, pin removals, word ceiling                                | `npm run check:commit-message`                                  |
| `ci-act.mjs`                | CI dry run: runs `.github/workflows/ci.yml` locally under act, on HEAD or on the working tree                                | `npm run ci:act`, `npm run ci:act:tree`                         |
| `pre-push.mjs`              | Pre-push hook: refuses a push of anything but HEAD, then runs the CI dry run, or ci.yml's blocking steps on the working tree | `npm run hook:pre-push` (git runs it through `.husky/pre-push`) |

**Standing rule:** new checks get their own npm script — never added to
`lint-all.mjs`, and never a blocking CI step while repo-wide lint debt burns
down.

## Governance checker

The checker guards against governance rot: prose that names npm scripts, tools,
paths, anchors, or reviewers that no longer exist. It judges existence and
consistency, never intent or style.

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
  working corpus against it.
- **check** — one verification over the corpus (links, roster, claims,
  headings), implemented as pure functions. "Check" deliberately avoids
  "module", which this repo's governance uses for source directories documented
  by their own README/DOCS/types — this checker's live here at `scripts/`;
  links/roster/claims/headings are its checks.
- **finding** — one violation a check reports: path, line, reporting check,
  severity, message. (Distinct from the AR protocol's "findings", which are
  human-reviewer output.)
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
  than the campaign's "measured vs remembered claims" — this is only the
  mechanically checkable subset.)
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
- **roster** — `.claude/agents/ar-*.md` reviewer frontmatters against DEV.md's
  sub-model dispatch table: name/stem equality, bidirectional set equality,
  model parity, Trigger/Provide framing lines. Scoped to the reviewers on
  purpose: other agent files (for example the harness-probe) are covered by the
  claims and headings checks only.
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
     resolved from the document's directory, `.claude/`, `scripts/`, `.github/`,
     `eslint-rules/`) → must exist (error);
  5. a path-like token without a leading prefix, and any bare filename, resolves
     from its document's directory FIRST and from the repo root as the fallback;
     existing at either accepts. A missing one is an error when the doc-relative
     resolution lands in an infrastructure directory, advisory otherwise
     (existing content-tree paths pass silently — the advisory is a
     broken-reference nudge, not a permanent nag; the no-volatile-paths style
     rule lives in governance prose, not here). Stated reach limit: resolution
     never searches the repo — an elliptical bare `<filename>.ts` mention of a
     file living elsewhere reads as a standing advisory; accepted trade-off,
     flagged for the human audit. A bare extension with no basename (`.mdx`
     alone, naming a file TYPE) is not a filename and is ignored;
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

### Running

- Full check: `npm run check:governance` — exit 1 on any error-severity finding;
  advisories print but never fail the run.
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
the vitest `unit` project: `npm run test:unit scripts/`. Checks take parsed
documents plus an entry-built snapshot — tests never touch the filesystem. The
entry's one git-dependent judgement, which missing paths git ignores, is pinned
in `scripts/tests/check-governance.test.ts` in a throwaway repository with no
global excludes, as a fresh checkout or CI runner has (human ruling 2026-10-01,
"Fix the checker (Recommended)"). The typedefs are load-bearing, not decorative:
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
router reach, not SessionStart) — so orchestrators paste this script's OUTPUT
into worker briefs, never a retyped number (the fanout skill encodes this).
Tests live in `scripts/lib/repo-facts/tests/`; pure functions only — no test
shells out.

## Staged-format checker

The pre-commit checker. Git runs it before recording a commit, and it blocks a
commit that would record a file prettier would reformat: it asks prettier about
each blob the commit is about to record, names every one that is not already
formatted, and formats nothing — writing nothing and stashing nothing (human
ruling 2026-09-23, "Yes, in that order": a staged-blob prettier check, no
writes, no stash). Fixing is the committer's own step. Sketch:
[DOCS.md § Staged-format checker](./DOCS.md#staged-format-checker).

### Ubiquitous language

The terms both git-hook checkers share are defined here, once;
[§ Commit-message checker](#commit-message-checker) uses them as they stand.

- **git hook** — a script git runs at a commit or push event, here through husky
  (`.husky/pre-commit`, `.husky/pre-merge-commit`, `.husky/commit-msg`, and
  `.husky/pre-push`, [§ Pre-push hook](#pre-push-hook)). Distinct from a _tool
  hook_ (the harness's, under `.claude/hooks/`).
- **checker** and **check** — as in [§ Governance checker](#governance-checker):
  a checker is the whole tool; a check is one verification it runs. This checker
  runs one, the **commit-blob check** (human ruling 2026-09-24, "Checker +
  checks (Recommended)").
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
  prettier-ignored (human ruling 2026-09-24, "Everything prettier parses").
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
  they were bypassed. It is the human's (human ruling 2026-09-23, "Yes, in that
  order": `SKIP_GOVERNANCE_HOOKS=1` as the human's bypass); an agent never sets
  it — blocked on something it cannot fix in its own files, it stops and
  reports. It does not touch the tool hooks under `.claude/hooks/`. Distinct
  from git's `--no-verify` and husky's `HUSKY=0`, which skip the git hooks
  without running them, and from the determined bypass of
  [the tool hooks' threat model](../.claude/hooks/README.md#threat-model).
- **fails closed** — anything that stops a checker from finishing (a git error,
  prettier failing to load, an unreadable blob, an unreadable message file)
  blocks the commit with a message naming what failed. The opposite of the tool
  hooks' _fail-open_, on purpose: a checker that passed because it could not run
  would pass the very commit it exists to stop (human ruling 2026-09-24, "Block,
  with a clear message (Recommended)").

### Boundary

- Reads the hook index, the object store, and prettier's configuration and
  ignore files in the working tree.
- Never writes the working tree, any index, a stash or a prettier cache, and
  never runs `git status` (which rewrites the index).
- Judges every merge commit as well as every commit: it runs as the
  pre-merge-commit hook too (human ruling 2026-09-24, "Judge every merge"), so
  an automatic `git merge` and a conflicted merge finished with `git commit` are
  both judged. A fast-forward records no commit and runs no hook. Under a merge
  every path the other side changed is a commit path, so drift the other side
  brought — through a `git pull` that merges, too — blocks the merge.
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
git configuration; they never touch this repository's index or working tree
(human ruling 2026-09-24, "scripts/tests/ (Recommended)"). That departs on
purpose from the governance checker's and the oracle's tests above. Run with
`npm run test:unit scripts/`; `npm run typecheck:scripts` enforces the typedefs.

## Commit-message checker

The commit-msg checker. Git runs it on the message file before recording a
commit or a merge, and it runs three checks: the **settings-line check** and the
**pin check** report `error` findings, which block the commit; the
**word-ceiling check** reports an `advisory` one, which never does. The terms of
[§ Staged-format checker](#staged-format-checker) mean the same here, and its
listing of changed paths and reading of blobs are the ones this checker uses
(human ruling 2026-09-24, "Staged-format owns it (Recommended)"). Sketch:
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
- **body words** — the whitespace-separated tokens of the body, trailers
  included. **Word ceiling** — 250 (human ruling 2026-09-23: "Hook warns above
  250").
- **pin marker** — a line containing `// PINNED(` in a file whose name ends
  `.test.ts` or `.test.tsx`: the marker of a pinned expectation
  ([DEV.md § Pinned expectations](../DEV.md#pinned-expectations)). "Pin" never
  means a model pin here.
- **pin count** — over every changed path whose name ends `.test.ts` or
  `.test.tsx`: the pin markers in its base-tree blob minus those in its
  hook-index blob, a side where the path does not exist counting zero; summed
  over the commit. Per file this is the removed marker lines minus the added
  ones (human ruling 2026-09-24: "Count (approved text)"); a deleted test file
  counts every marker it held.
- **pin-change line** — a body line whose first non-blank text is `pin-change:`
  followed by at least one non-blank character: the ruling that allows the
  removal — the human's sign-off, cited, as
  [DEV.md § Pinned expectations](../DEV.md#pinned-expectations) requires for
  inverting a pinned expectation. One line covers the commit.
- **exempt commit** — a merge or a revert, detected as below; the whole checker
  passes it (human ruling 2026-09-24: "Exempt merge + revert").

### Boundary

- Reads the message file, git's merge and revert state, and the base-tree and
  hook-index blobs of the changed test files.
- Never rewrites the message file, though git allows a commit-msg hook to.
- Reads shape, not truth: whether the settings line's values are right is AR-5's
  settings-line check, and the rest of the body contract is the reviewers'.
- Not covered: the Python suites' `# PINNED(` analog; pin markers outside test
  files; an assertion inverted under a marker that stays verbatim (reviewers
  hold all three); commits git makes without running the commit-msg hook
  (`git revert` runs none; `git cherry-pick`, `git rebase` and `git am` are
  unmeasured); a commit whose git hooks were skipped.
- An amend is judged against the commit it replaces: a pin removal that commit
  already made counts zero, so its pin-change line can be dropped unseen.

### Recognition contract — the settings line

1. **Where** — the body only.
2. **Start** — a line whose first non-blank text is `work:`; leading whitespace
   is allowed. A mention mid-line, inside backticks, or after a `>` quote marker
   never starts one.
3. **Extent** — the start line and the lines after it in the same paragraph,
   joined with single spaces (a wrapped line is one line —
   [DEV.md § twin-doc](../DEV.md#twin-doc)'s flatten rule), up to and including
   the first whole word `prospective` or `retrospective`.
4. **Shape** — within the extent, in this order: `work:` followed by a value,
   `twin-doc:` followed by a value, then the word `prospective` or
   `retrospective`; a value holds at least one ASCII letter or digit, so a
   separator such as `·` alone is not a value. A `ceremony:` field between them
   is allowed, and so is its absence (human ruling 2026-09-24: "Ceremony key
   optional"). Beyond that, separators, a value's content and parenthesised
   annotations are not judged.
5. One recognized settings line passes the check. A body with none gets an
   `error` finding that shows the form with the human's level left open:
   `work: software · twin-doc: none · ceremony: <the human's level, or unset> · prospective`.
6. Named non-matches: a line with no `twin-doc:`, or with no `prospective` or
   `retrospective`; a `work:` or `twin-doc:` followed only by separators
   (`work: · twin-doc: none · prospective`); a line cut off from its
   continuation by a blank line; a line in the subject. Named limits: an example
   line in the body — fenced or not — counts, since the check reads shape; and a
   squash merge's message quotes the squashed commits' messages, indented, so a
   settings line among them is recognized.
7. The rule that the line carries `ceremony` — `unset` when nobody answered,
   never omitted ([DEV.md § ceremony](../DEV.md#ceremony)) — still binds, except
   on work the human runs as a trial of the drafted governance
   ([the `commit` skill § The settings line](../.claude/skills/commit/SKILL.md#the-settings-line);
   human ruling 2026-10-02: "cermony: can you start trialing the rules we're
   drafting?"); AR-5's settings-line check holds it, not this one.

### Pin check

- A pin count above zero is an `error` finding, unless the body carries a
  pin-change line.
- A pin moved within or across test files, or reworded, counts zero and passes.
  So does a removal matched by an unrelated marker added elsewhere in the same
  commit — a stated limit of counting.
- The count is taken over the hook index, so under a pathspec commit a peer's
  staged removal never counts against it.

### Exemptions

- **Merge** — git's merge state exists (`MERGE_HEAD`). An automatic `git merge`
  and a conflicted merge finished with `git commit` both run this hook with it
  present. A `--squash` merge's commit has none and is judged like any commit.
- **Revert** — git's revert state exists (`REVERT_HEAD`) and the body carries a
  line starting `This reverts commit` followed by the full name of the commit
  `REVERT_HEAD` points to — as git writes it when `git revert --no-commit` is
  finished with `git commit` (human ruling 2026-09-24: "REVERT_HEAD + its commit
  named"). The state alone is not enough: while a revert is pending git lets
  another session's pathspec commit through, and that commit is judged like any,
  and it clears the revert state, so the revert finished after it is judged too.
  A revert written by hand is judged like any commit, whatever its message says.

### Exit

- `0` — no `error` finding (an `advisory` one printed), an exempt commit, or the
  bypass.
- `1` — any `error` finding, each printed with its fix; or the checker could not
  finish (fails closed).

### Running

`.husky/commit-msg` runs `node scripts/check-commit-message.mjs "$1"` — git
passes the message file as the hook's first argument. Node 20 or later, as
above. Stated restrictions: a `core.commentChar` other than `#`, and CRLF line
endings in the message file.

### Tests

The pure layer (cleaning, the exemption, recognition, the pin count, the checks,
the report) is tested with injected strings in
`lib/check-commit-message/tests/`; what the hook index and git's merge and
revert state hold, in the integration tests of `scripts/tests/`, as
[§ Staged-format checker](#staged-format-checker) describes. Test data never
spells the pin marker in one piece — it is assembled from parts, so no test file
gains a pin of its own.

## CI dry run

Runs `.github/workflows/ci.yml` on this machine the way GitHub runs it, so an
agent knows before it asks the human to push whether CI will pass (human ruling
2026-09-28, "ok" to "a small `npm run ci:act` entry … pinned image … if Docker
isn't running, fail with a clear message rather than quietly falling back"). It
drives [act](https://github.com/nektos/act), which runs the workflow's job in a
container built from a runner image, so it needs a running Docker daemon and
`act` on `PATH`. It has two modes (human ruling 2026-09-29, "one that checks
what would be pushed, and one that cheks thecurrent tree"). Sketch:
[DOCS.md § CI dry run](./DOCS.md#ci-dry-run).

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
  place (human ruling 2026-09-29, "R3: ci-act gets --head (Recommended)", for a
  git pre-push hook that runs the dry run on the commit it pushes; a branch tip
  that moved past the given commit is refused, not fetched around: human ruling
  2026-09-29, "Refuse (as drafted)"). Push mode only.
- **invocation** — what the command line asks for: the mode, and in push mode
  the given commit, if any. One the dry run cannot read — `--head` without a
  full object name after it, a second `--head`, `--head` with `--tree`, or any
  argument other than `--tree`, `--head` and the name after `--head` (so
  `--head=<sha>` and a bare object name are refused too) — stops the run with
  exit `3` before the preflight, naming the argument and the accepted forms
  (human ruling 2026-09-29, "Refuse it (Recommended)").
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
  SIGINT, and in push mode the HEAD clone is removed (human ruling 2026-09-29,
  "Always exit 1").
- `2` — the preflight failed, or the HEAD clone could not be made or did not
  match the HEAD recorded before cloning, with no interrupt: the dry run could
  not run here. The message names what failed and its fix.
- `3` — the invocation could not be read, or the HEAD clone is not the given
  commit, with no interrupt: the caller's mistake, or a branch that moved after
  the caller read it, never a reason to run something else in its place (human
  ruling 2026-09-29, "Own code 3, hook refuses (Recommended)"). The message
  names what failed and its fix.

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
the remote and before it sends anything, to stop a push CI would fail. It
refuses a push of anything other than HEAD, then runs
[§ CI dry run](#ci-dry-run) on HEAD, or — when the dry run cannot run — ci.yml's
blocking steps on the working tree (human ruling 2026-09-29: "is it possible to
run ci:act as a pre-push hook? including it in general workflows is wasteful and
slowing"; "can the pre-push hook check for docker and run ci:act if it's
available, otherwise keep the full-suite npm script as blocking? --no-verify can
be my human perogative, manually added ot he push command"; picks "ci.yml's
blocking steps (Recommended)" and "Refuse with a message (Recommended)").
Sketch: [DOCS.md § Pre-push hook](./DOCS.md#pre-push-hook).

### Ubiquitous language

The terms of [§ Staged-format checker](#staged-format-checker) — git hook and
fails closed (here: exit `2`) — mean the same here, and so do § CI dry run's
HEAD clone and given commit. **Peer** is widened: another session working in the
same worktree, whether or not it stages.

- **push line** — one line of what git hands the hook on stdin: the local ref,
  the local object, the remote ref and the remote object, as `git help githooks`
  states. A deletion's local ref is `(delete)` and its local object all zeros; a
  local commit named by something git cannot expand (`HEAD~`, an object name)
  arrives as it was typed. The hook reads stdin whole before anything runs
  (human ruling 2026-09-29, "Confirm: read stdin").
- **pushes HEAD** — said of a push line whose local object, peeled to a commit,
  is HEAD's commit. Judged by commit, never by name: `main`, `HEAD:main`,
  `<sha>:main`, HEAD pushed to another branch, and a tag at HEAD all push HEAD
  (human ruling 2026-09-29, "By commit (Recommended)").
- **HEAD facts** — what the hook reads from the pushed repository for its
  judgement: HEAD's commit, and each push line's local object peeled to a
  commit, or to nothing when it names no commit or is not in the repository.
- **push judgement** — what at least one push line and the HEAD facts come to:
  refused, naming every refused line, or a push check of HEAD's commit.
- **refusal** — the hook stops the push without sending it: before any push
  check, for push lines that do not push HEAD, naming every one with what failed
  and its fix (the pick "Refuse with a message (Recommended)" above); or after
  the dry run's exit `3`, printing the dry run's own message and fix. One
  refusing line refuses the whole push (human ruling 2026-09-29, "Judge each;
  one check (Recommended)"). Its fix depends on the line's kind:
  - **not HEAD** — the line's commit is not HEAD's. The fix is to push HEAD, or
    the human's `--no-verify`; never to check the other commit out, which in a
    shared worktree would move HEAD under every peer.
  - **not a commit** — the line's object peels to no commit (a tag of a tree,
    say). The fix is the human's `--no-verify`.
  - **deletion** — the line deletes a remote ref and pushes no commit; its fix
    names `--no-verify` (human ruling 2026-09-29, "Refuse, fix names --no-verify
    (Recommended)").
- **nothing to push** — no push lines. git 2.39 runs the hook even when every
  ref is up to date (a test pins it once Phase 1 enables it), and is believed to
  leave out of stdin the refs it has already rejected (unmeasured), so a push
  whose every ref git rejects would arrive empty too. The hook passes with one
  line printed and runs no check (human ruling 2026-09-29, "Pass, one line
  printed (Recommended)"); git then reports any rejection itself.
- **push check** — what a push that pushes HEAD gets: once per push, however
  many lines it has and whatever the remote (human ruling 2026-09-29, "Every
  remote (Recommended)"). It is the dry run, or the fallback.
- **the dry run** — § CI dry run in push mode, with HEAD's commit as its given
  commit. It probes act and Docker itself; the hook probes neither (human ruling
  2026-09-29, "D: ci-act probes; 2 → fallback"). Its exit `2` (it could not run
  here) sends the hook to the fallback; its exit `3` (the clone is not the given
  commit — HEAD moved after the hook read it — or its invocation was wrong) is a
  refusal, never a fallback (human ruling 2026-09-29, "Own code 3, hook refuses
  (Recommended)"). It keeps its own rule that nothing runs the workflow without
  a container; the fallback lives only here.
- **dry-run outcome** — what the dry run's end means to the hook: passed (exit
  `0`), not run (exit `2`), refused (exit `3`), or failed (exit `1`, any other
  status, or a death by signal — a signal never sends the hook to the fallback).
- **excluded commands** — the `run:` commands the fallback leaves out, each
  compared whole: `npm ci`, which would rewrite the shared `node_modules`, and
  `npm install -g npm@11.20.0`, which would reinstall npm on the pusher's
  machine at every push (a design choice within the human's rulings 2026-10-01,
  "N-b: upgrade npm now" and "Floor 11.17, use 11.20.0 (Recommended)"). The
  second must name ci.yml's npm upgrade step word for word, so ci.yml's step and
  this entry change together; `scripts/tests/pre-push-steps.test.ts` pins that
  every excluded command is one of ci.yml's steps.
- **fallback** — the dry run's job's `run:` steps less the excluded commands,
  read from the working tree's ci.yml at each push (human ruling 2026-09-29,
  "Read ci.yml at run time") and run on the working tree as it stands with
  `CI=true` (human ruling 2026-09-29, "Working tree"; "Set CI=true
  (Recommended)"), in ci.yml's order, stopping after the first blocking step
  that fails, as a GitHub job does. Every fallback step ci.yml does not mark
  `continue-on-error: true` blocks; a step it marks runs and never blocks. It
  runs whenever the dry run exits `2` — a silent Docker daemon, a missing act, a
  detached HEAD, or a HEAD clone that could not be made — and says so loudly
  (human ruling 2026-09-29, "Loud (Recommended)"). **It is not a verdict on the
  push:** it judges the tree, with every uncommitted and untracked file in it,
  peers' included.
- **fallback step** — one of the job's `run:` steps as the fallback runs it: a
  plain command, run without a shell, blocking unless ci.yml marks it
  `continue-on-error: true`. The hook reads the steps through an allow-list: a
  one-line `- run:` whose words use only letters, digits and
  `@ % + = : , . / _ -` (nothing a shell would interpret), with no key under it
  but `continue-on-error: true`; a `- uses:` step, which the fallback skips, may
  carry only a `with:` block, and its `uses:` line may end in a comment
  (`# v4.4.0` after a pinned commit; human ruling 2026-10-01, "Yes, on uses:
  lines"); no step may carry a `name:`. Any other step form — a `run: |` block,
  a named step, a quote, `&&`, `$`, a step's `if:` — makes the hook fail closed
  rather than misrun or skip the step. It reads the workflow and the job around
  the steps through a deny-list: the job and the workflow carry no `env:` or
  `defaults:`, and the job no `if:`, `container:`, `services:` or `strategy:`;
  every other key (all but `jobs:` and `steps:`), `name:`, `on:`, `runs-on:` and
  `permissions:` among them, is read past with its keys unread (human rulings
  2026-10-01, "a. a1"; for `permissions:` and comment lines, "b. ok, ok, what?,
  ok"). A line the reader reads past — a comment line wherever it stands, or any
  line inside a read-past key or a `with:` block — is read past whole, a
  trailing comment included; a trailing comment on a line the reader interprets
  (`jobs:`, the job, `steps:`, a `run:` line, or a key directly under a step)
  fails closed, a `uses:` line excepted (design choices within these rulings: a
  line read past never changes what runs, and a line the reader interprets is
  read exactly, so no comment can pass for part of it).
- **fallback outcome** — what the fallback's steps come to: it passes only when
  at least one blocking step ran and every blocking step ran and passed.
- **interrupt** — SIGINT, SIGTERM or SIGHUP received by the hook itself, in any
  phase. The running child's process group is sent one SIGINT and waited for.
- **time limit** — 20 minutes over the whole hook, the dry run and the fallback
  together (human ruling 2026-09-29, "Wall-clock limit, blocks"; "20 min").
  Reaching it ends the push check as an interrupt does.
- **run lock** — a second push check never starts while one runs (human ruling
  2026-09-29, "Single-run lock (Recommended)"). The lock is one file per user,
  named with the user's id, in the OS temp directory, whatever the repository or
  worktree, since two dry runs at once are unsupported; it is created
  exclusively and holds the hook's process id and, once a child starts, the
  child's process-group id. A second hook finds it and stops, naming both ids
  and the lock's path; a lock is taken over only when neither the hook nor the
  child's group still runs. (The per-user scope and the takeover rule are design
  choices within the ruling.) An `npm run ci:act` started outside the hook does
  not take the lock, so it can still overlap a push check.
- **push bypasses** — `git push --no-verify` skips the hook without running it,
  and it is the human's (the ruling above: "--no-verify can be my human
  perogative"). `HUSKY=0` is a second, silent skip the human holds beside it:
  husky's own runner exits 0 before the hook runs (human ruling 2026-09-29,
  "Name it as a 2nd skip (Recommended)"). § Staged-format checker's bypass,
  `SKIP_GOVERNANCE_HOOKS=1`, does not reach this hook (human ruling 2026-09-29,
  "No, commit hooks only (Recommended)"). Neither push bypass is an agent's:
  `--no-verify` is the human's by the ruling above, and setting `HUSKY` is
  forbidden to agents by
  [AGENTS.principal.md § Git Policy](../AGENTS.principal.md#git-policy), which
  also leaves pushing itself to the human.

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
  `package.json`'s `engines`, and the steps run either way (human ruling
  2026-09-29, "Name both, run anyway"). It leaves ci.yml's npm upgrade out, so
  its npm steps run on the pusher's own npm, whatever its version. A passing
  fallback can hide a failure at HEAD behind an uncommitted file, and cannot see
  a lockfile change.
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
  accepted (human ruling 2026-09-29, "Accept, measure live"): if it drops, the
  push fails after the hook passed, and a re-push runs the push check again.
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
  with its fix, or the dry run's exit `3`, its message and fix printed (human
  ruling 2026-09-29, "Align: 2 couldn't run, 3 refused (Recommended)").

Any exit other than `0` makes git abort the push without sending anything.

### Running

`.husky/pre-push` runs `node scripts/pre-push.mjs "$@"`: git passes the remote's
name and URL as arguments and the push lines on stdin. By hand, with push lines
in a file: `npm run hook:pre-push -- origin <url> < <file>` (human ruling
2026-09-29, "`hook:pre-push`"). It needs node 20 or later — the first `node` on
the pusher's `PATH`, so a git client that does not load the pusher's shell setup
can reach an older one, and the hook then fails and blocks the push; husky runs
`${XDG_CONFIG_HOME:-$HOME/.config}/husky/init.sh` before every hook, which is
where such a client's `PATH` can be set. With the dry run it takes minutes (see
Boundary); the fallback's time is unmeasured.

### Tests

The pure layer (the push lines from stdin, the judgement, the dry-run outcome
from its exit, the fallback outcome from its steps, the banner, and the reading
of ci.yml's steps) is tested with injected values in `lib/pre-push/tests/`.
`scripts/tests/pre-push.test.ts` runs real git in throwaway repositories, as
[§ Staged-format checker](#staged-format-checker) describes, and pushes only to
local bare repositories under the OS temp directory, never to `origin` (human
ruling 2026-09-29, "Yes, local bare only"): a recording hook captures what git
hands a pre-push hook for each kind of push line, the up-to-date push included;
the hook's own entry refuses each kind it must refuse — not HEAD, not a commit,
a deletion — with exit `3`, leaving the bare repository's refs as they were; and
it passes a push with nothing to push, fails closed on a malformed push line and
outside a repository, and judges the repository it runs in whatever `GIT_DIR` it
inherits. A push that reaches a push check never runs through the entry in a
test. `scripts/tests/pre-push-steps.test.ts` reads this repository's ci.yml as
the fallback does, so a step outside the allow-list fails the tests before it
fails a push. Verified by hand, since they need a terminal, Docker or minutes:
the terminal-on-stdin refusal, the same-repository guard, the run lock, the dry
run and the fallback through the entry, the time limit, and interrupts during
each.
