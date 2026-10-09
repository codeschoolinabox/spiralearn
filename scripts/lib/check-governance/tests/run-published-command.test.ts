import { chmodSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	it,
	vi,
} from 'vitest';
import {
	createTempRepo,
	removeTempRepo,
	runGit,
	writeWorktreeFile,
	type TempRepo,
} from '../../../tests/temp-repo.js';
import runPublishedCommand from '../run-published-command.mjs';

// WHY a throwaway repository: the runner spawns real git and real POSIX tools,
// so its argv, stdin, environment and limits are proved against them, never
// against this repository's own tree or config.
describe('runPublishedCommand', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, 'a.txt', 'x1\n');
		writeWorktreeFile(repo, 'b.txt', 'x2\n');
		writeWorktreeFile(
			repo,
			'lines.txt',
			['y'.padEnd(300, 'a'), 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', ''].join('\n'),
		);
		writeWorktreeFile(repo, 'mid.txt', 'xxxxxxxxxxxxxxx\n'.repeat(15_000));
		writeWorktreeFile(repo, 'exact.txt', 'xxxxxxxxxxxxxxx\n'.repeat(65_536));
		writeWorktreeFile(
			repo,
			'over.txt',
			`${'xxxxxxxxxxxxxxx\n'.repeat(65_535)}xxxxxxxxxxxxxxxx\n`,
		);
		runGit(repo, [
			'add',
			'a.txt',
			'b.txt',
			'lines.txt',
			'mid.txt',
			'exact.txt',
			'over.txt',
		]);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the fixture']);
	});
	afterEach(() => {
		vi.unstubAllEnvs();
	});
	afterAll(() => removeTempRepo(repo));

	describe('one stage', () => {
		it.skip('a git grep -c reports its exit code', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x1']], {
					cwd: repo.worktree,
				}).exitCodes,
			).toEqual([0]);
		});

		it.skip('a git grep -c reports its lines', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x[12]']], {
					cwd: repo.worktree,
				}).firstLines,
			).toEqual(['a.txt:1', 'b.txt:1']);
		});

		it.skip('a git grep -c counts its lines', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x[12]']], {
					cwd: repo.worktree,
				}).lineCount,
			).toBe(2);
		});

		it.skip('a git grep -c output is not truncated', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x1']], {
					cwd: repo.worktree,
				}).truncated,
			).toBe(false);
		});
	});

	describe('a pipeline', () => {
		it.skip('a two-stage pipeline feeds the first stage’s output to the second', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-h', 'x[12]'],
						['sort', '-r'],
					],
					{ cwd: repo.worktree },
				).firstLines,
			).toEqual(['x2', 'x1']);
		});

		it.skip('a two-stage pipeline reports one exit code per stage', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-h', 'x[12]'],
						['sort', '-r'],
					],
					{ cwd: repo.worktree },
				).exitCodes,
			).toEqual([0, 0]);
		});

		it.skip('a later stage runs after a no-match exit, reading an empty input', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-h', 'zzz'],
						['wc', '-l'],
					],
					{ cwd: repo.worktree },
				).exitCodes,
			).toEqual([1, 0]);
		});

		it.skip('a later stage that stops reading early leaves an EPIPE, a normal result', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-h', 'x', '--', 'mid.txt'],
						['head', '-n', '1'],
					],
					{ cwd: repo.worktree },
				).exitCodes,
			).toEqual([0, 0]);
		});

		it.skip('a final line without a newline counts', () => {
			expect(
				runPublishedCommand([['git', 'ls-files', '-z']], { cwd: repo.worktree })
					.lineCount,
			).toBe(1);
		});
	});

	describe('boundaries', () => {
		it.skip('git grep’s no-match exit 1 is reported as an exit code, not thrown', () => {
			expect(
				runPublishedCommand([['git', 'grep', 'zzz']], { cwd: repo.worktree })
					.exitCodes,
			).toEqual([1]);
		});

		it.skip('an empty output counts no line', () => {
			expect(
				runPublishedCommand([['git', 'grep', 'zzz']], { cwd: repo.worktree })
					.lineCount,
			).toBe(0);
		});

		it.skip('an empty output has no first line', () => {
			expect(
				runPublishedCommand([['git', 'grep', 'zzz']], { cwd: repo.worktree })
					.firstLines,
			).toEqual([]);
		});

		it.skip('the first lines are capped at five, each cut to 200 characters', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'y', '--', 'lines.txt']], {
					cwd: repo.worktree,
				}).firstLines,
			).toEqual(['y'.padEnd(200, 'a'), 'y2', 'y3', 'y4', 'y5']);
		});

		it.skip('the line count covers every line, past the first five', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'y', '--', 'lines.txt']], {
					cwd: repo.worktree,
				}).lineCount,
			).toBe(7);
		});

		it.skip('an output of exactly 1 MiB is not truncated', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'x', '--', 'exact.txt']], {
					cwd: repo.worktree,
				}).truncated,
			).toBe(false);
		});

		it.skip('an output of exactly 1 MiB is counted', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'x', '--', 'exact.txt']], {
					cwd: repo.worktree,
				}).lineCount,
			).toBe(65_536);
		});

		it.skip('an output one byte past 1 MiB is truncated', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'x', '--', 'over.txt']], {
					cwd: repo.worktree,
				}).truncated,
			).toBe(true);
		});

		it.skip('an output past 1 MiB is not counted', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'x', '--', 'over.txt']], {
					cwd: repo.worktree,
				}).lineCount,
			).toBeNull();
		});

		it.skip('a cut stage ends the run, its exit code null', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-h', 'x', '--', 'over.txt'],
						['wc', '-l'],
					],
					{ cwd: repo.worktree },
				).exitCodes,
			).toEqual([null]);
		});

		// WHY timing: no stage-1 command the grammar admits can block (the plain
		// grep a FIFO hung is refused), so these cases set `timeoutMs: 1` against a
		// `git grep` that spawning git alone outlasts.
		it.skip('a stage past its time limit is killed, its exit code null', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x']], {
					cwd: repo.worktree,
					timeoutMs: 1,
				}).exitCodes,
			).toEqual([null]);
		});

		it.skip('a stage past its time limit leaves the output uncounted', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x']], {
					cwd: repo.worktree,
					timeoutMs: 1,
				}).lineCount,
			).toBeNull();
		});

		it.skip('a stage past its time limit is not reported truncated', () => {
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x']], {
					cwd: repo.worktree,
					timeoutMs: 1,
				}).truncated,
			).toBe(false);
		});

		it.skip('a stage killed past its time limit ends the run, later stages not run', () => {
			expect(
				runPublishedCommand(
					[
						['git', 'grep', '-c', 'x'],
						['wc', '-l'],
					],
					{ cwd: repo.worktree, timeoutMs: 1 },
				).exitCodes,
			).toEqual([null]);
		});
	});

	describe('interfaces — stderr and the environment', () => {
		it.skip('stderr is discarded, so a path git complains about never reaches the result', () => {
			expect(
				JSON.stringify(
					runPublishedCommand(
						[
							[
								'git',
								'ls-files',
								'--error-unmatch',
								'--',
								`${String.fromCodePoint(0x202e)}x`,
							],
						],
						{ cwd: repo.worktree },
					),
				),
			).not.toContain(String.fromCodePoint(0x202e));
		});

		it.skip('a caller’s GIT_DIR does not reach git', () => {
			vi.stubEnv('GIT_DIR', '/nonexistent');
			expect(
				runPublishedCommand([['git', 'grep', '-c', 'x1']], {
					cwd: repo.worktree,
				}).exitCodes,
			).toEqual([0]);
		});

		it.skip('a caller’s HOME and its global config do not reach git', () => {
			const home = path.join(repo.root, 'caller-home');
			mkdirSync(home, { recursive: true });
			writeFileSync(
				path.join(home, '.gitconfig'),
				'[grep]\n    lineNumber = true\n',
			);
			vi.stubEnv('HOME', home);
			expect(
				runPublishedCommand([['git', 'grep', '-h', 'x1']], {
					cwd: repo.worktree,
				}).firstLines,
			).toEqual(['x1']);
		});
	});

	describe('exceptions', () => {
		it.skip('a stage outside the grammar’s commands throws', () => {
			expect(() =>
				runPublishedCommand([['sh', '-c', 'true']], { cwd: repo.worktree }),
			).toThrow();
		});

		it.skip('a git grep option the grammar refuses throws, though its command is allowed', () => {
			expect(() =>
				runPublishedCommand([['git', 'grep', '-Oecho', 'x']], {
					cwd: repo.worktree,
				}),
			).toThrow();
		});

		it.skip('a plain grep at the first stage throws', () => {
			expect(() =>
				runPublishedCommand([['grep', 'x', 'a.txt']], { cwd: repo.worktree }),
			).toThrow('a plain grep reads untracked and ignored files');
		});

		it.skip('a git subcommand outside the grammar throws', () => {
			expect(() =>
				runPublishedCommand([['git', 'config', '--list']], {
					cwd: repo.worktree,
				}),
			).toThrow();
		});

		it.skip('a later stage outside the grammar’s commands throws before anything runs', () => {
			expect(() =>
				runPublishedCommand([['git', 'grep', '-c', 'x1'], ['env']], {
					cwd: repo.worktree,
				}),
			).toThrow('env');
		});

		it.skip('a program that cannot be found throws, naming it', () => {
			vi.stubEnv('PATH', '/nonexistent');
			expect(() =>
				runPublishedCommand([['git', 'grep', '-c', 'x1']], {
					cwd: repo.worktree,
				}),
			).toThrow('git');
		});
	});
});

// WHY two repositories: the hook writes one marker whoever starts it, so the
// control and the protected run each need a marker of their own.
describe('runPublishedCommand in a repository whose config sets an fsmonitor hook', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createRepoWithFsmonitorHook();
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('runs git grep without starting the hook', () => {
		runPublishedCommand([['git', 'grep', '-c', 'x1']], { cwd: repo.worktree });
		expect(existsSync(path.join(repo.root, 'marker'))).toBe(false);
	});
});

describe('a plain git grep in a repository whose config sets an fsmonitor hook', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createRepoWithFsmonitorHook();
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('starts the hook, which the runner’s run does not', () => {
		runGit(repo, ['grep', '-c', 'x1']);
		expect(existsSync(path.join(repo.root, 'marker'))).toBe(true);
	});
});

function createRepoWithFsmonitorHook(): TempRepo {
	const repo = createTempRepo([]);
	writeWorktreeFile(repo, 'a.txt', 'x1\n');
	runGit(repo, ['add', 'a.txt']);
	runGit(repo, ['commit', '--quiet', '-m', 'add: the fixture']);
	const hook = path.join(repo.root, 'fsmonitor.sh');
	writeFileSync(
		hook,
		`#!/bin/sh\ntouch "${path.join(repo.root, 'marker')}"\nexit 1\n`,
	);
	chmodSync(hook, 0o755);
	runGit(repo, ['config', 'core.fsmonitor', hook]);
	return repo;
}
