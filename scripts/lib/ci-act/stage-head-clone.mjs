/**
 * The Stage phase (scripts/DOCS.md § CI dry run): make the HEAD clone of the
 * branch the preflight read. Records HEAD — or takes the given commit in its
 * place, when the invocation names one — clones that branch at depth 1 from
 * the repository's local object store into a new directory under the given temp
 * root, checks the clone's HEAD equals that commit, and sets the clone's
 * `origin` to the repository's `origin` URL (or removes it when the repository
 * has none). Its git calls run in the isolated git environment, the
 * repository-local list read from `git rev-parse --local-env-vars`. Throws a
 * `StageFailure` when any step fails — `not-the-given-commit` when a given
 * commit is not the clone's HEAD, `could-not-stage` for every other failure —
 * naming what failed and its fix; the partly made directory is removed first.
 *
 * @typedef {import('./types.mjs').HeadClone} HeadClone
 * @typedef {import('./types.mjs').StageFailure} StageFailure
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import isolateGitEnvironment from './isolate-git-environment.mjs';

/**
 * @param {{ repositoryRoot: string, branch: string,
 *   givenCommit?: string | null, temporaryRoot: string,
 *   environment: Readonly<Record<string, string | undefined>> }} input
 *   `givenCommit` is a full object name; absent or `null`, HEAD is recorded
 *   instead. (Optional until Phase 1 wires the entry, which then makes it
 *   required, so a caller that forgets it fails the typecheck.)
 * @returns {HeadClone}
 */
export default function stageHeadClone({
	repositoryRoot,
	branch,
	temporaryRoot,
	environment,
}) {
	// 1. Isolate: git's own list of repository-local variables leaves the environment.
	const localVariables = runGit(repositoryRoot, environment, [
		'rev-parse',
		'--local-env-vars',
	])
		.split('\n')
		.filter((name) => name !== '');
	const isolated = isolateGitEnvironment(environment, localVariables);

	// 2. Record: HEAD, and the origin URL the clone will carry.
	const headSha = runGit(repositoryRoot, isolated, ['rev-parse', 'HEAD']);
	const originUrl = readOriginUrl(repositoryRoot, isolated);

	// 3. Clone, check and re-point; a failure removes the partial directory.
	const directory = mkdtempSync(path.join(temporaryRoot, 'ci-act-'));
	try {
		runGit(temporaryRoot, isolated, [
			'clone',
			'--no-local',
			'--depth',
			'1',
			'--branch',
			branch,
			'--quiet',
			pathToFileURL(repositoryRoot).href,
			directory,
		]);
		const cloneSha = runGit(directory, isolated, ['rev-parse', 'HEAD']);
		if (cloneSha !== headSha) {
			throw new Error(
				`the clone's HEAD ${cloneSha} is not the recorded HEAD ${headSha}`,
			);
		}
		const originArgs =
			originUrl === null
				? ['remote', 'remove', 'origin']
				: ['remote', 'set-url', 'origin', originUrl];
		runGit(directory, isolated, originArgs);
		return { directory, headSha, originUrl };
	} catch (error) {
		rmSync(directory, { recursive: true, force: true });
		throw error;
	}
}

/**
 * @param {string} repositoryRoot
 * @param {Readonly<Record<string, string | undefined>>} environment
 * @returns {string | null} `null` when the repository has no `origin`.
 */
function readOriginUrl(repositoryRoot, environment) {
	const result = spawnSync('git', ['remote', 'get-url', 'origin'], {
		cwd: repositoryRoot,
		env: environment,
		encoding: 'utf8',
	});
	return result.status === 0 ? result.stdout.trim() : null;
}

/**
 * @param {string} cwd
 * @param {Readonly<Record<string, string | undefined>>} environment
 * @param {string[]} args
 * @returns {string} Trimmed stdout; throws naming the command when git fails.
 */
function runGit(cwd, environment, args) {
	const result = spawnSync('git', args, {
		cwd,
		env: environment,
		encoding: 'utf8',
	});
	if (result.status !== 0) {
		const cause = result.error?.message ?? result.stderr.trim();
		throw new Error(`git ${args.join(' ')} failed: ${cause}`);
	}
	return result.stdout.trim();
}
