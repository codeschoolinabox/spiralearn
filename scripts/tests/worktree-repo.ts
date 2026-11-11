/**
 * Throwaway repositories for the agent-worktree commands' process tests
 * (scripts/README.md § Agent worktrees › Tests), built over
 * `scripts/tests/temp-repo.ts`: a shared tree with one commit on `main`,
 * agent worktrees with a folder of links into a decoy folder, a shared tree
 * with no commit, a shared install, the local settings file and git hooks for
 * the make command, recording `git` and `npm` shims first on `PATH`, and a
 * snapshot of everything the commands could change. Nothing here touches this
 * repository.
 */

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	existsSync,
	lstatSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	renameSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';

import {
	createTempRepo,
	isolatedEnvironment,
	runGit,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

/** One git, npm or npx call a shim recorded. */
export type RecordedCall = {
	command: 'git' | 'npm' | 'npx';
	argv: string[];
	/** For a call whose arguments hold `remove`: whether its last argument
	 * named an existing path, read before the real git ran. */
	lastArgumentExisted: boolean;
};

const UNIT_SEPARATOR = '\u001f';

/**
 * A shared tree on `main` with one commit holding `.gitignore`
 * (`/.worktrees/` and `node_modules/`) and `a.txt`. `folderName` renames the
 * shared tree's folder before anything is registered in it.
 */
export function createSharedTree(folderName = 'repo'): TempRepo {
	const created = createTempRepo([]);
	const repo =
		folderName === 'repo'
			? created
			: { ...created, worktree: path.join(created.root, folderName) };
	if (repo !== created) {
		renameSync(created.worktree, repo.worktree);
	}
	writeFileSync(
		path.join(repo.worktree, '.gitignore'),
		'/.worktrees/\nnode_modules/\n',
	);
	writeFileSync(path.join(repo.worktree, 'a.txt'), 'a\n');
	runGit(repo, ['add', '--', '.gitignore', 'a.txt']);
	runGit(repo, ['commit', '--quiet', '-m', 'init']);
	return repo;
}

/** The shared tree's top level as git prints it: its real path. */
export function topLevelOf(repo: TempRepo): string {
	return realpathSync(repo.worktree);
}

/**
 * `git worktree add .worktrees/<branch> -b <branch>` from `main`'s tip, then a
 * folder of links: `node_modules/pkg` and `node_modules/.bin` are links into
 * `<root>/decoy/`, which holds `pkg/index.js` and `bin/tool`.
 */
export function addAgentWorktree(repo: TempRepo, branch: string): string {
	runGit(repo, [
		'worktree',
		'add',
		'--quiet',
		`.worktrees/${branch}`,
		'-b',
		branch,
	]);
	const worktree = path.join(repo.worktree, '.worktrees', branch);
	const decoy = path.join(repo.root, 'decoy');
	if (!existsSync(decoy)) {
		mkdirSync(path.join(decoy, 'pkg'), { recursive: true });
		mkdirSync(path.join(decoy, 'bin'), { recursive: true });
		writeFileSync(path.join(decoy, 'pkg', 'index.js'), 'kept\n');
		writeFileSync(path.join(decoy, 'bin', 'tool'), '#!/bin/sh\n');
	}
	mkdirSync(path.join(worktree, 'node_modules'));
	symlinkSync(
		path.join(decoy, 'pkg'),
		path.join(worktree, 'node_modules', 'pkg'),
	);
	symlinkSync(
		path.join(decoy, 'bin'),
		path.join(worktree, 'node_modules', '.bin'),
	);
	return worktree;
}

/** Commits `relativePath` with `content` in the agent worktree at `worktree`. */
export function commitIn(
	repo: TempRepo,
	worktree: string,
	relativePath: string,
	content: string,
): void {
	writeFileSync(path.join(worktree, relativePath), content);
	runGit(repo, ['-C', worktree, 'add', '--', relativePath]);
	runGit(repo, ['-C', worktree, 'commit', '--quiet', '-m', relativePath]);
}

/** A shared tree on `main` with its `.gitignore` written and no commit yet. */
export function createUnbornSharedTree(): TempRepo {
	const repo = createTempRepo([]);
	writeFileSync(
		path.join(repo.worktree, '.gitignore'),
		'/.worktrees/\nnode_modules/\n',
	);
	return repo;
}

/**
 * The shared install, `<shared tree>/node_modules/`: `pkg/` (holding
 * `tool.js`), `@scope/name/` (holding `index.js`), a `.package-lock.json`
 * file, `.bin/` holding one relative link (`tool` → `../pkg/tool.js`), and the
 * caches `.cache/` and `.vite/`. Returns its path.
 */
export function addSharedInstall(repo: TempRepo): string {
	const modules = path.join(repo.worktree, 'node_modules');
	mkdirSync(path.join(modules, 'pkg'), { recursive: true });
	writeFileSync(path.join(modules, 'pkg', 'tool.js'), 'tool\n');
	mkdirSync(path.join(modules, '@scope', 'name'), { recursive: true });
	writeFileSync(path.join(modules, '@scope', 'name', 'index.js'), 'name\n');
	writeFileSync(path.join(modules, '.package-lock.json'), '{}\n');
	mkdirSync(path.join(modules, '.bin'));
	symlinkSync('../pkg/tool.js', path.join(modules, '.bin', 'tool'));
	mkdirSync(path.join(modules, '.cache'));
	mkdirSync(path.join(modules, '.vite'));
	return modules;
}

/** Writes `<shared tree>/.claude/settings.local.json` holding exactly `text`. */
export function writeLocalSettings(repo: TempRepo, text: string): void {
	mkdirSync(path.join(repo.worktree, '.claude'), { recursive: true });
	writeFileSync(
		path.join(repo.worktree, '.claude', 'settings.local.json'),
		text,
	);
}

/** Writes the executable hook `name` holding `body` into `core.hooksPath`. */
export function writeHook(repo: TempRepo, name: string, body: string): void {
	const hook = path.join(repo.hooks, name);
	writeFileSync(hook, `#!/bin/sh\n${body}\n`);
	chmodSync(hook, 0o755);
}

/**
 * Writes the `git`, `npm` and `npx` shims under `<root>/shims` — each records
 * its call, then `git` runs the real git and the other two exit 1 — and
 * returns a `PATH` with them first.
 */
export function shimPath(repo: TempRepo): string {
	const git = spawnSync('sh', ['-c', 'command -v git'], {
		encoding: 'utf8',
	}).stdout.trim();
	const bin = path.join(repo.root, 'shims');
	mkdirSync(bin, { recursive: true });
	const log = callLog(repo);
	for (const command of ['git', 'npm', 'npx']) {
		const record = [
			'#!/bin/sh',
			'existed=0',
			'last=',
			'for argument; do last="$argument"; done',
			'case " $* " in *" remove "*) [ -e "$last" ] && existed=1 ;; esac',
			`printf '%s\\037' "${command}" "$existed" "$@" >> "${log}"`,
			`printf '\\n' >> "${log}"`,
			command === 'git' ? `exec "${git}" "$@"` : 'exit 1',
			'',
		].join('\n');
		const shim = path.join(bin, command);
		writeFileSync(shim, record);
		chmodSync(shim, 0o755);
	}
	return `${bin}${path.delimiter}${process.env.PATH ?? ''}`;
}

/** Every call the shims recorded, in order. */
export function readCalls(repo: TempRepo): RecordedCall[] {
	const log = callLog(repo);
	if (!existsSync(log)) {
		return [];
	}
	return readFileSync(log, 'utf8')
		.split('\n')
		.filter((line) => line !== '')
		.map((line) => {
			const [command, existed, ...argv] = line
				.split(UNIT_SEPARATOR)
				.slice(0, -1);
			return {
				command: command as RecordedCall['command'],
				argv,
				lastArgumentExisted: existed === '1',
			};
		});
}

/** The subcommand of a git argv: its first argument after git's own options. */
export function subcommandOf(argv: readonly string[]): string | undefined {
	for (let index = 0; index < argv.length; index += 1) {
		if (argv[index] === '-c' || argv[index] === '-C') {
			index += 1;
		} else if (!argv[index].startsWith('-')) {
			return argv[index];
		}
	}
	return undefined;
}

/**
 * Runs an entry of `scripts/` as a child process from `cwd`, in the
 * repository's isolated environment plus `extraEnv`.
 */
export function runWorktreeEntry(
	repo: TempRepo,
	entry: string,
	args: string[],
	cwd: string,
	extraEnv: Record<string, string> = {},
): RunResult {
	const result = spawnSync(
		process.execPath,
		[path.resolve(__dirname, '..', entry), ...args],
		{
			cwd,
			env: { ...isolatedEnvironment(repo), ...extraEnv },
			encoding: 'utf8',
		},
	);
	return {
		status: result.status,
		stdout: result.stdout,
		stderr: result.stderr,
	};
}

/**
 * The refs, the worktree listing and every path under the temp root but the
 * shared tree's `.git/` and the shims, each by kind, mode, size, link target
 * and content hash — never times, which a read may change.
 */
export function snapshot(repo: TempRepo): string {
	const refs = runGit(repo, [
		'for-each-ref',
		'--format=%(refname) %(objectname)',
	]).stdout;
	const listing = runGit(repo, [
		'worktree',
		'list',
		'--porcelain',
		'-z',
	]).stdout;
	const skipped = new Set([
		path.join(repo.worktree, '.git'),
		path.join(repo.root, 'shims'),
		callLog(repo),
	]);
	return JSON.stringify({ refs, listing, paths: walk(repo.root, skipped) });
}

function walk(folder: string, skipped: ReadonlySet<string>): string[] {
	return readdirSync(folder)
		.sort()
		.map((name) => path.join(folder, name))
		.filter((entry) => !skipped.has(entry))
		.flatMap((entry) => {
			const stats = lstatSync(entry);
			if (stats.isSymbolicLink()) {
				return [`link ${entry} → ${readlinkSync(entry)}`];
			}
			if (stats.isDirectory()) {
				return [`dir ${entry} ${stats.mode}`, ...walk(entry, skipped)];
			}
			const hash = createHash('sha256')
				.update(readFileSync(entry))
				.digest('hex');
			return [`file ${entry} ${stats.mode} ${stats.size} ${hash}`];
		});
}

function callLog(repo: TempRepo): string {
	return path.join(repo.root, 'calls.log');
}
