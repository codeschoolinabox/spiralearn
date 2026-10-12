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
 * @typedef {import('./types.mjs').DiffFile} DiffFile
 * @typedef {import('./types.mjs').FrontmatterSides} FrontmatterSides
 * @typedef {import('../check-staged-format/types.mjs').ChangedPath} ChangedPath
 */

import { spawnSync } from 'node:child_process';

import parseChangedPaths from '../check-staged-format/parse-changed-paths.mjs';
import parseUnifiedDiff from '../shared/parse-unified-diff.mjs';

/**
 * @typedef {object} GitPlace Where a git call runs, and under what
 *   environment.
 * @property {string | undefined} cwd
 * @property {NodeJS.ProcessEnv} env
 *
 * @typedef {object} DiffCommand The diff a change source runs three times.
 * @property {string[]} command The subcommand and the flags every run shares.
 * @property {string} target The base tree, or the commit, it diffs.
 *
 * @typedef {object} NumstatRecord
 * @property {string} path
 * @property {boolean} isBinary Its counts are `-` and `-`.
 */

/**
 * @param {ChangeSource} source
 * @param {{ paths?: string[], cwd?: string, env?: NodeJS.ProcessEnv }} [options]
 *   `paths` defaults to none (the whole change), each repo-relative; `cwd` to
 *   the process's working directory, anywhere inside the repository; `env` to
 *   `process.env`, so a git hook's `GIT_INDEX_FILE` reaches the staged mode.
 * @returns {Change}
 * @throws {Error} When git cannot read the change, a sha or a given path is
 *   refused, or the patch does not pair with its listing or its numstat.
 */
export default function readChange(
	source,
	{ paths = [], cwd, env = process.env } = {},
) {
	// 1. Find the top level: every later call runs there.
	const topLevel = runGit(['rev-parse', '--show-toplevel'], { cwd, env });
	const where = { cwd: topLevel.stdout.slice(0, -1), env };

	// 2. Ask git for the same diff three times.
	const diff =
		source.kind === 'staged'
			? diffStaged(where)
			: diffCommit(source.sha, where);
	const listing = runDiff(diff, LISTING_FLAGS, paths, where);
	const patch = runDiff(diff, PATCH_FLAGS, paths, where);
	const numstat = runDiff(diff, NUMSTAT_FLAGS, paths, where);

	// 3. Read the files from the listing and the patch; the numstat marks the
	// binaries the patch alone misses.
	const records = parseChangedPaths(listing);
	checkGivenPaths(paths, records);
	const files = markNumstatBinaries(
		parseUnifiedDiff({ listing, patch }),
		records,
		parseNumstat(numstat),
	);

	// 4. Read the frontmatter sides from the object store.
	const frontmatterSides = records
		.filter(isAgentOrSkill)
		.map((record) => readSides(record, where));

	return { files, frontmatterSides };
}

// WHY both: no configured file-system monitor runs, and no local replace ref
// swaps a commit's content after its name is checked.
const GIT_PREFIX = Object.freeze([
	'--no-replace-objects',
	'-c',
	'core.fsmonitor=false',
]);
const LISTING_FLAGS = Object.freeze([
	'--raw',
	'-z',
	'--no-renames',
	'--ignore-submodules=none',
]);
const PATCH_FLAGS = Object.freeze([
	'-p',
	'-U0',
	'--no-color',
	'--no-ext-diff',
	'--no-textconv',
	'--no-renames',
	'--full-index',
	'--src-prefix=a/',
	'--dst-prefix=b/',
	'--submodule=short',
	'--ignore-submodules=none',
]);
const NUMSTAT_FLAGS = Object.freeze([
	'--numstat',
	'-z',
	'--no-renames',
	'--no-ext-diff',
	'--no-textconv',
	'--ignore-submodules=none',
]);
const FULL_OBJECT_NAME = /^[0-9a-f]{40}$|^[0-9a-f]{64}$/;
const SKILL_PATH = /^\.claude\/skills\/[^/]+\/skill\.md$/;

/**
 * @param {GitPlace} where
 * @returns {DiffCommand}
 */
function diffStaged(where) {
	return { command: ['diff-index', '--cached'], target: findBaseTree(where) };
}

/**
 * HEAD, or the empty tree when HEAD does not resolve: `rev-parse -q --verify`
 * exits 1 for a branch with no commit yet, and anything else fails closed. The
 * empty tree is asked of git, since a SHA-256 repository names it differently;
 * `hash-object` without `-w` writes nothing.
 *
 * @param {GitPlace} where
 * @returns {string}
 */
function findBaseTree(where) {
	const head = runGit(['rev-parse', '-q', '--verify', 'HEAD'], where, [0, 1]);
	// The name HEAD resolved to, not HEAD itself, so all three diffs read one
	// base even if HEAD moves between them.
	if (head.status === 0) return head.stdout.trim();
	return runGit(['hash-object', '-t', 'tree', '--stdin'], where).stdout.trim();
}

/**
 * Only a full lowercase object name that git resolves to itself as a commit,
 * and only a commit with no second parent: git's tree diff prints nothing for
 * a merge, which would read as an empty change. With one commit, `--root`
 * diffs it against its parent, or against the empty tree for a root commit.
 *
 * @param {string} sha
 * @param {GitPlace} where
 * @returns {DiffCommand}
 */
function diffCommit(sha, where) {
	if (!FULL_OBJECT_NAME.test(sha)) throw refuseSha(sha);

	const resolved = runGit(
		['rev-parse', '--verify', '--quiet', '--end-of-options', `${sha}^{commit}`],
		where,
		[0, 1],
	);
	if (resolved.stdout !== `${sha}\n`) throw refuseSha(sha);

	const secondParent = runGit(
		['rev-parse', '--verify', '--quiet', `${sha}^2`],
		where,
		[0, 1],
	);
	if (secondParent.status === 0) throw refuseSha(sha);

	return {
		command: ['diff-tree', '-r', '--no-commit-id', '--root'],
		target: sha,
	};
}

/**
 * @param {string} sha
 * @returns {Error}
 */
function refuseSha(sha) {
	return new Error(
		`readChange: ${JSON.stringify(sha)} is not the full object name of a commit with at most one parent`,
	);
}

/**
 * Every run takes `--literal-pathspecs` and ends `-- <paths>`, so a given path
 * matches itself, never a glob; with no paths, it limits nothing.
 *
 * @param {DiffCommand} diff
 * @param {readonly string[]} flags
 * @param {string[]} paths
 * @param {GitPlace} where
 * @returns {string}
 */
function runDiff(diff, flags, paths, where) {
	const args = [
		'--literal-pathspecs',
		...diff.command,
		...flags,
		diff.target,
		'--',
		...paths,
	];
	return runGit(args, where).stdout;
}

/**
 * A typo, or a path with nothing staged, never reads as a change with nothing
 * in it.
 *
 * @param {string[]} paths
 * @param {ChangedPath[]} records
 */
function checkGivenPaths(paths, records) {
	const unmatched = paths.find(
		(given) => !records.some((record) => isAtOrBelow(record.path, given)),
	);
	if (unmatched !== undefined) {
		throw new Error(
			`readChange: the path ${JSON.stringify(unmatched)} matches no record of the change`,
		);
	}
}

/**
 * @param {string} recordPath
 * @param {string} given A path, or a directory above it.
 * @returns {boolean}
 */
function isAtOrBelow(recordPath, given) {
	return recordPath === given || recordPath.startsWith(`${given}/`);
}

/**
 * @param {string} raw The numstat as `-z` writes it: `<added>\t<removed>\t<path>`,
 *   each record ended by NUL.
 * @returns {NumstatRecord[]}
 */
function parseNumstat(raw) {
	// The text after the last NUL is never a record; a record cut short there
	// leaves the numstat a record short, which fails the pairing.
	return raw.split('\0').slice(0, -1).map(toNumstatRecord);
}

/**
 * @param {string} field One record: two counts and a path, tab-separated. The
 *   path is the rest of the field, so a tab inside it is kept.
 * @returns {NumstatRecord}
 */
function toNumstatRecord(field) {
	const firstTab = field.indexOf('\t');
	const secondTab = field.indexOf('\t', firstTab + 1);
	return {
		path: field.slice(secondTab + 1),
		isBinary: field.startsWith('-\t-\t'),
	};
}

/**
 * @param {DiffFile[]} files One per record, in listing order.
 * @param {ChangedPath[]} records
 * @param {NumstatRecord[]} numstat
 * @returns {DiffFile[]}
 */
function markNumstatBinaries(files, records, numstat) {
	const isPaired =
		numstat.length === records.length &&
		records.every((record, i) => record.path === numstat[i].path);
	if (!isPaired) {
		throw new Error('readChange: the numstat does not pair with the listing');
	}
	return files.map((file, i) => markBinary(file, records[i], numstat[i]));
}

/**
 * A mode-only change to a binary file has no `Binary files` line in the
 * patch, so the numstat alone marks it. A type change with a binary side is
 * binary with no lines, whichever of its sections or the numstat says so;
 * every other file's patch and numstat must agree.
 *
 * @param {DiffFile} file
 * @param {ChangedPath} record
 * @param {NumstatRecord} counts
 * @returns {DiffFile}
 */
function markBinary(file, record, counts) {
	const isBinary = file.isBinary || counts.isBinary;
	if (isTypeChange(record)) {
		return { ...file, isBinary, addedLines: isBinary ? [] : file.addedLines };
	}
	if (file.isBinary && !counts.isBinary) {
		throw new Error(
			`readChange: the patch calls ${JSON.stringify(file.path)} binary, but the numstat counts its lines`,
		);
	}
	if (counts.isBinary && file.addedLines.length > 0) {
		throw new Error(
			`readChange: the numstat calls ${JSON.stringify(file.path)} binary, but the patch adds lines to it`,
		);
	}
	return { ...file, isBinary };
}

/**
 * The file-type bits are a six-digit mode's first two octal digits: `10` a
 * regular file, `12` a symlink, `16` a submodule.
 *
 * @param {ChangedPath} record
 * @returns {boolean}
 */
function isTypeChange(record) {
	if (record.base === null || record.index === null) return false;
	return record.base.mode.slice(0, 2) !== record.index.mode.slice(0, 2);
}

/**
 * The same paths the Judge phase recognizes, ASCII case folded: a
 * case-insensitive file system checks out `.claude/Agents/x.md` where
 * `.claude/agents/x.md` would be.
 *
 * @param {ChangedPath} record
 * @returns {boolean}
 */
function isAgentOrSkill(record) {
	const folded = record.path.replace(/[A-Z]/g, (letter) =>
		letter.toLowerCase(),
	);
	const isAgent =
		folded.startsWith('.claude/agents/') && folded.endsWith('.md');
	return isAgent || SKILL_PATH.test(folded);
}

/**
 * Both sides from the object store by the listing's object names, never from
 * the working tree.
 *
 * @param {ChangedPath} record
 * @param {GitPlace} where
 * @returns {FrontmatterSides}
 */
function readSides(record, where) {
	return {
		path: record.path,
		baseText: record.base === null ? null : readBlob(record.base, where),
		changeText: record.index === null ? null : readBlob(record.index, where),
	};
}

/**
 * As `readBlob` (lib/check-staged-format/read-blob.mjs) reads one, but at the
 * top level and under this call's `env`.
 *
 * @param {{ objectId: string }} side
 * @param {GitPlace} where
 * @returns {string}
 */
function readBlob(side, where) {
	return runGit(['cat-file', 'blob', side.objectId], where).stdout;
}

/**
 * @param {string[]} args Everything after the prefix every call carries.
 * @param {GitPlace} where
 * @param {number[]} [acceptedStatuses]
 * @returns {{ status: number | null, stdout: string }}
 */
function runGit(args, where, acceptedStatuses = [0]) {
	const subcommand = args.find((arg) => !arg.startsWith('-'));
	const result = spawnGit(args, where, subcommand);
	if (result.error) throw cannotRun(subcommand, result.error.message);
	if (!acceptedStatuses.some((status) => status === result.status)) {
		throw new Error(
			`readChange: git ${subcommand} failed: ${result.stderr.trim()}`,
		);
	}
	return { status: result.status, stdout: result.stdout };
}

/**
 * spawnSync throws, rather than returning an error, on an argument it refuses
 * (a NUL byte in a path), so that refusal is caught here and named too.
 *
 * @param {string[]} args
 * @param {GitPlace} where
 * @param {string | undefined} subcommand
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function spawnGit(args, where, subcommand) {
	try {
		// WHY maxBuffer Infinity: spawnSync caps output at 1 MiB by default, and
		// a capped diff or blob would read as a smaller one.
		return spawnSync('git', [...GIT_PREFIX, ...args], {
			cwd: where.cwd,
			env: where.env,
			input: '',
			encoding: 'utf8',
			maxBuffer: Infinity,
		});
	} catch (error) {
		throw cannotRun(subcommand, String(error));
	}
}

/**
 * @param {string | undefined} subcommand
 * @param {string} cause
 * @returns {Error}
 */
function cannotRun(subcommand, cause) {
	return new Error(`readChange: git ${subcommand} could not run: ${cause}`);
}
