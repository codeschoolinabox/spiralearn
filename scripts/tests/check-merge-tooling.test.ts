import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	commitFile,
	pathWithGit,
	ranStep,
	readMarker,
	readyRepo,
	repos,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo, runGit, type TempRepo } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

const SKIPPED_LINE =
	'check-merge: tooling tests: skipped — the branch changes nothing under scripts/, .claude/, eslint-rules/, .github/, .husky/, vitest-stubs/, patches/ or at the top level';

// WHY a marker per step: each step's script records the variable as it saw
// it, so a run is told from a skip by what the unit step and a later step
// were given, not by what the check printed.
function envMarkerScript(name: string): string {
	return `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/${name}-tooling',String(process.env.CHECK_MERGE_TOOLING_TESTS))"`;
}

function toolingRepo(feature?: string): TempRepo {
	return readyRepo({
		feature,
		extra: {
			'test:unit': envMarkerScript('test-unit'),
			build: envMarkerScript('build'),
		},
	});
}

function seen(repo: TempRepo, name: string): string {
	return readFileSync(
		path.join(repo.worktree, 'markers', `${name}-tooling`),
		'utf8',
	);
}

describe('the merge check against throwaway repositories', () => {
	describe('the tooling tests', () => {
		// WHY this one also pins the empty field: git ends every name with a NUL,
		// and an empty last field read as a top-level file would make every branch
		// run the tooling tests.
		it(
			'a branch changing only src/ → the skipped line',
			() => {
				const repo = toolingRepo('src/feature.md');
				expect(check(repo, ['main']).stdout).toContain(`${SKIPPED_LINE}\n`);
			},
			TIMEOUT,
		);

		it(
			'a branch changing only src/ → the unit step sees CHECK_MERGE_TOOLING_TESTS=skip',
			() => {
				const repo = toolingRepo('src/feature.md');
				check(repo, ['main']);
				expect(seen(repo, 'test-unit')).toBe('skip');
			},
			TIMEOUT,
		);

		it(
			'a branch changing only src/ → a later step sees it too',
			() => {
				const repo = toolingRepo('src/feature.md');
				check(repo, ['main']);
				expect(seen(repo, 'build')).toBe('skip');
			},
			TIMEOUT,
		);

		it(
			'a branch changing only src/ → a step still sees CI=true',
			() => {
				const repo = toolingRepo('src/feature.md');
				check(repo, ['main']);
				expect(readMarker(repo, 'typecheck')).toBe('true');
			},
			TIMEOUT,
		);

		it(
			'a branch changing only src/ → still ready, exit 0',
			() => {
				const repo = toolingRepo('src/feature.md');
				expect(check(repo, ['main']).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'a branch adding a file under scripts/ → the run line naming it',
			() => {
				const repo = toolingRepo('src/feature.md');
				commitFile(repo, 'scripts/x.mjs', 'x\n');
				expect(check(repo, ['main']).stdout).toContain(
					'check-merge: tooling tests: run — the branch changes scripts/x.mjs\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a branch adding a file under scripts/ → the unit step sees no variable',
			() => {
				const repo = toolingRepo('src/feature.md');
				commitFile(repo, 'scripts/x.mjs', 'x\n');
				check(repo, ['main']);
				expect(seen(repo, 'test-unit')).toBe('undefined');
			},
			TIMEOUT,
		);

		it(
			'an inherited CHECK_MERGE_TOOLING_TESTS=skip with a tooling change → the steps see no variable',
			() => {
				const repo = toolingRepo('src/feature.md');
				commitFile(repo, 'scripts/x.mjs', 'x\n');
				check(repo, ['main'], { CHECK_MERGE_TOOLING_TESTS: 'skip' });
				expect([seen(repo, 'test-unit'), seen(repo, 'build')]).toEqual([
					'undefined',
					'undefined',
				]);
			},
			TIMEOUT,
		);

		it(
			'an inherited CHECK_MERGE_TOOLING_TESTS of another value with no tooling change → skip',
			() => {
				const repo = toolingRepo('src/feature.md');
				check(repo, ['main'], { CHECK_MERGE_TOOLING_TESTS: 'run' });
				expect(seen(repo, 'test-unit')).toBe('skip');
			},
			TIMEOUT,
		);

		it(
			'the default branch, whose feature.md is a top-level file → the run line naming it',
			() => {
				const repo = toolingRepo();
				expect(check(repo, ['main']).stdout).toContain(
					'check-merge: tooling tests: run — the branch changes feature.md\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a branch deleting a top-level file → the run line naming it',
			() => {
				const repo = toolingRepo('src/feature.md');
				runGit(repo, ['rm', '--quiet', '.prettierrc.json']);
				runGit(repo, ['commit', '--quiet', '-m', 'drop the config']);
				expect(check(repo, ['main']).stdout).toContain(
					'check-merge: tooling tests: run — the branch changes .prettierrc.json\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a branch moving a top-level file under src/ → the run line naming its old path',
			() => {
				const repo = toolingRepo('src/feature.md');
				runGit(repo, ['mv', '.prettierrc.json', 'src/prettierrc.json']);
				runGit(repo, ['commit', '--quiet', '-m', 'move the config']);
				expect(check(repo, ['main']).stdout).toContain(
					'check-merge: tooling tests: run — the branch changes .prettierrc.json\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a tooling path holding ESC and a line feed → printed escaped, no forged line',
			() => {
				const repo = toolingRepo('src/feature.md');
				commitFile(repo, 't\u001b\ncheck-merge: ready.md', 'x\n');
				const stdout = check(repo, ['main']).stdout;
				expect([
					stdout.includes(
						'check-merge: tooling tests: run — the branch changes t\\u{1b}\\u{a}check-merge: ready.md\n',
					),
					stdout.split('\n').some((line) => line === 'check-merge: ready.md'),
				]).toEqual([true, false]);
			},
			TIMEOUT,
		);

		it(
			'the tooling line comes after the banner and before the first step line',
			() => {
				const repo = toolingRepo('src/feature.md');
				const stdout = check(repo, ['main']).stdout;
				const banner = stdout.indexOf('check-merge: refs/heads/feat at ');
				const tooling = stdout.indexOf(SKIPPED_LINE);
				const step = stdout.indexOf('check-merge: step ');
				expect([banner >= 0, banner < tooling, tooling < step]).toEqual([
					true,
					true,
					true,
				]);
			},
			TIMEOUT,
		);

		it(
			'the changed-paths call fails → exit 2, naming it, and no step ran',
			() => {
				const repo = toolingRepo('src/feature.md');
				const fake = pathWithGit(
					repo,
					`case " $* " in *" diff-tree "*" --name-only "*) printf 'boom\\n' >&2; exit 128;; esac\n`,
				);
				const result = check(repo, ['main'], {
					PATH: `${fake}:${process.env.PATH ?? ''}`,
				});
				expect([
					result.status,
					/^check-merge: could not run: git diff-tree -r -z --name-only --no-renames --ignore-submodules=none [0-9a-f]{40} [0-9a-f]{40} failed: boom$/m.test(
						result.stderr,
					),
					ranStep(repo, 'typecheck'),
				]).toEqual([2, true, false]);
			},
			TIMEOUT,
		);

		it(
			'a refusal before the steps → no tooling line',
			() => {
				const repo = toolingRepo('src/feature.md');
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expect(check(repo, ['main']).stdout).not.toContain(
					'check-merge: tooling tests:',
				);
			},
			TIMEOUT,
		);
	});
});
