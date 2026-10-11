/**
 * The trigger's Load phase (scripts/DOCS.md § Security trigger): what one
 * commit changes, asked of git, read-only and through plumbing only, so no
 * diff configuration (`diff.external`, `diff.mnemonicPrefix`,
 * `diff.noprefix`, color, a textconv driver) reshapes it. Impure; covered by
 * in-process integration tests against throwaway repositories, so mutation
 * testing reaches it.
 *
 * - Every git call is `git --no-replace-objects -c core.fsmonitor=false …`,
 *   so a repository's configured file-system monitor never runs, and no local
 *   replace ref swaps a commit's content after `rev-parse` has printed its
 *   original name. The first, `git rev-parse
 *   --show-toplevel`, runs in `cwd`; every later one runs at the top level it
 *   prints, so paths — the given ones and the listed ones — are repo-relative
 *   wherever the caller stands.
 * - Staged (`{ kind: 'staged' }`): the index `env.GIT_INDEX_FILE` names — the
 *   hook index, inside a git hook — or the repository's own, against the base
 *   tree: HEAD, or the empty tree when `git rev-parse -q --verify HEAD` exits 1
 *   (no commit yet; any other exit throws), the empty tree asked of git with
 *   `git hash-object -t tree --stdin`, never hardcoded, since a SHA-256
 *   repository names it differently. The same diff runs three times:
 *   listing, `git diff-index --cached --raw -z --no-renames
 *   --ignore-submodules=none <base>`; patch, `git diff-index --cached -p -U0
 *   --no-color --no-ext-diff --no-textconv --no-renames --full-index
 *   --src-prefix=a/ --dst-prefix=b/ --submodule=short
 *   --ignore-submodules=none <base>`; numstat, `git diff-index --cached
 *   --numstat -z --no-renames --no-ext-diff --no-textconv
 *   --ignore-submodules=none <base>`. `--ignore-submodules=none` on all three,
 *   in both modes, because a `.gitmodules` entry with `ignore = all` (in the
 *   working tree, staged or not), or `submodule.<name>.ignore`, otherwise hides
 *   a submodule from every one of them. The index is never refreshed. Under
 *   `git commit --amend` the base is the commit being replaced, so the staged
 *   change is only the amend's own delta.
 * - Commit (`{ kind: 'commit', sha }`): the sha is used only when it matches
 *   `^[0-9a-f]{40}$|^[0-9a-f]{64}$` and `git rev-parse --verify --quiet
 *   --end-of-options <sha>^{commit}` prints it back — so an abbreviated name,
 *   a ref name, upper case, a blob, a tree or an annotated tag's object throws,
 *   naming the sha. A commit with a second parent — `git rev-parse --verify
 *   --quiet <sha>^2` exits 0 — throws: git's tree diff prints nothing for a
 *   merge, which would read as an empty change. (Never `git show` or `git
 *   log`, which can run gpg under `log.showSignature`.) The same three calls
 *   run as `git diff-tree -r --no-commit-id --root` with the staged ones'
 *   flags, `<sha>` last — against its parent, or the empty tree for a root
 *   commit.
 * - `paths`, when non-empty, limits all three diff calls: they run as `git
 *   --literal-pathspecs …` and end `-- <paths>`, so a path matches itself,
 *   never a glob. Each given path must match a listed record — be its path,
 *   or a directory above it — or it throws, naming the path: a typo, or a
 *   path with nothing staged, never reads as a change with nothing in it.
 * - The listing and the patch become the files through `parseUnifiedDiff`
 *   (lib/shared/parse-unified-diff.mjs). The numstat's records pair with the
 *   listing's, one each, by path, in order (a pairing that fails throws); a
 *   record of `-` and `-` marks its file `isBinary` — a mode-only change to a
 *   binary file has no `Binary files` line in the patch, so the patch alone
 *   would miss it. A type change that either of its sections or the numstat
 *   marks binary is binary with no added lines from either of its sections —
 *   `parseUnifiedDiff` keeps none when either section says `Binary files`, and
 *   none are kept here when the numstat alone says so — so the agreement check
 *   below never throws on one, whatever the numstat counts. Otherwise a file
 *   the patch calls binary whose numstat record has counts, or one numstat
 *   calls binary that carries added lines, throws.
 * - A SHA-256 repository works the same: its object names are 64 characters,
 *   and its empty tree is the one git names for it.
 * - Frontmatter sides: one per changed agent definition (any `.md` under
 *   `.claude/agents/`, at any depth) or skill (`.claude/skills/<name>/SKILL.md`),
 *   each path compared with ASCII case folded, in listing order. Each side's
 *   blob is read whole from the object store by the object name the listing
 *   records for it (`parseChangedPaths`), never from the working tree, a side
 *   the path lacks `null`. A blob is read as `readBlob`
 *   (lib/check-staged-format/read-blob.mjs) reads one — `git cat-file blob
 *   <object>`, whole — but at the top level and under this call's `env`,
 *   since `readBlob` runs in the process's own working directory and
 *   environment.
 * - Every git call: spawned by argv, never through a shell; stdin empty; its
 *   output read whole, never capped (`maxBuffer: Infinity`); run with exactly
 *   `env`. One that cannot spawn, or exits other than as above, throws,
 *   naming the git subcommand and its stderr — the caller fails closed.
 *
 * @remarks No property tests: I/O glue.
 *
 * @typedef {import('./types.mjs').Change} Change
 * @typedef {import('./types.mjs').ChangeSource} ChangeSource
 */

/**
 * @param {ChangeSource} _source
 * @param {{ paths?: string[], cwd?: string, env?: NodeJS.ProcessEnv }} [_options]
 *   `paths` defaults to none (the whole change), each repo-relative; `cwd` to
 *   the process's working directory, anywhere inside the repository; `env` to
 *   `process.env`, so a git hook's `GIT_INDEX_FILE` reaches the staged mode.
 * @returns {Change}
 * @throws {Error} When git cannot read the change, a sha or a given path is
 *   refused, or the patch does not pair with its listing or its numstat.
 */
export default function readChange(
	_source,
	{ paths: _paths = [], cwd: _cwd, env: _env = process.env } = {},
) {
	throw new Error('readChange: not implemented');
}
