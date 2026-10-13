import { rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	createTempRepo,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

describe('security-trigger', () => {
	describe('nothing staged', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints trigger: not fired, alone', () => {
			expect(run.stdout).toBe('trigger: not fired\n');
		});

		it('exits 0', () => {
			expect(run.status).toBe(0);
		});
	});

	describe('a staged governance document, trigger path and sink line', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'CLAUDE.md', '# Claude\n');
			writeWorktreeFile(repo, 'scripts/x.mjs', 'export {};\n');
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = s;\n');
			runGit(repo, ['add', 'CLAUDE.md', 'scripts/x.mjs', 'src/x.ts']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints the reasons in order, then the governance document, then the count', () => {
			expect(run.stdout).toBe(
				[
					'fired: path scripts/x.mjs — scripts/**',
					'fired: sink src/x.ts:1 — el.innerHTML = s;',
					'governance document: CLAUDE.md — checklist 6, fresh, with its security item',
					'trigger: fired (2)',
					'',
				].join('\n'),
			);
		});

		it('a reason with no line prints no line number', () => {
			expect(run.stdout).not.toContain(':null');
		});

		it('exits 3, the trigger having fired', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('a staged governance document alone', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'HUMANS.md', '# Humans\n');
			runGit(repo, ['add', 'HUMANS.md']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints its governance document line', () => {
			expect(run.stdout).toContain(
				'governance document: HUMANS.md — checklist 6, fresh, with its security item\n',
			);
		});

		it('does not fire', () => {
			expect(run.stdout).toMatch(/trigger: not fired\n$/);
		});

		it('exits 0, a governance document firing no reason', () => {
			expect(run.status).toBe(0);
		});
	});

	describe('a staged symlink', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			symlinkSync('../base.txt', path.join(repo.worktree, 'link'));
			runGit(repo, ['add', 'link']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints its symlink reason with its target', () => {
			expect(run.stdout).toContain(
				'fired: symlink link — symlink to ../base.txt\n',
			);
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('a staged gitlink', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'a'.repeat(40)},vendor/lib`,
			]);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints its submodule reason with the commit it records', () => {
			expect(run.stdout).toContain(
				`fired: submodule vendor/lib — submodule at ${'a'.repeat(40)}\n`,
			);
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('a staged trigger path in other case', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'SCRIPTS/x.mjs', 'export {};\n');
			runGit(repo, ['add', 'SCRIPTS/x.mjs']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('fires, its case folded', () => {
			expect(run.stdout).toContain('fired: path SCRIPTS/x.mjs — scripts/**\n');
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('--sha <sha>', () => {
		let repo: TempRepo;
		let judged: RunResult;
		let unflagged: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = s;\n');
			runGit(repo, ['add', 'src/x.ts']);
			runGit(repo, ['commit', '--quiet', '-m', 'add: x']);
			const sha = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			judged = trigger(repo, ['--sha', sha]);
			unflagged = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('judges that commit', () => {
			expect(judged.stdout).toContain(
				'fired: sink src/x.ts:1 — el.innerHTML = s;\n',
			);
		});

		it('exits 3 when that commit fires', () => {
			expect(judged.status).toBe(3);
		});

		it('without it, the committed line is not judged', () => {
			expect(unflagged.stdout).toBe('trigger: not fired\n');
		});

		it('without it, exits 0', () => {
			expect(unflagged.status).toBe(0);
		});
	});

	describe('--sha <sha> -- <path>', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = s;\n');
			writeWorktreeFile(repo, 'src/y.ts', 'eval(code);\n');
			runGit(repo, ['add', 'src/x.ts', 'src/y.ts']);
			runGit(repo, ['commit', '--quiet', '-m', 'add: x and y']);
			const sha = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			run = trigger(repo, ['--sha', sha, '--', 'src/y.ts']);
		});
		afterAll(() => removeTempRepo(repo));

		it('leaves every other path of that commit out', () => {
			expect(run.stdout).not.toContain('src/x.ts');
		});

		it('counts only the named path’s reasons', () => {
			expect(run.stdout).toMatch(/trigger: fired \(1\)\n$/);
		});
	});

	describe('a bad --sha', () => {
		let repo: TempRepo;
		let unresolved: RunResult;
		let refName: RunResult;
		let noValue: RunResult;
		let twice: RunResult;
		let optionAsValue: RunResult;
		let withEscape: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			const sha = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			unresolved = trigger(repo, ['--sha', 'f'.repeat(40)]);
			refName = trigger(repo, ['--sha', 'HEAD']);
			noValue = trigger(repo, ['--sha']);
			twice = trigger(repo, ['--sha', sha, '--sha', sha]);
			optionAsValue = trigger(repo, ['--sha', '--sha']);
			withEscape = trigger(repo, ['--sha', '\u001b[2J']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a sha that does not resolve exits 1', () => {
			expect(unresolved.status).toBe(1);
		});

		it('the cause names the checker', () => {
			expect(unresolved.stderr).toContain('security-trigger');
		});

		it('the cause names the sha', () => {
			expect(unresolved.stderr).toContain('f'.repeat(40));
		});

		it('it never reports the trigger not fired', () => {
			expect(unresolved.stdout).not.toContain('trigger: not fired');
		});

		it('a ref name exits 1', () => {
			expect(refName.status).toBe(1);
		});

		it('--sha with no value exits 1', () => {
			expect(noValue.status).toBe(1);
		});

		it('--sha given twice exits 1', () => {
			expect(twice.status).toBe(1);
		});

		it('--sha followed by an option is refused as an argument, never read as a sha', () => {
			expect(optionAsValue.stderr).toContain(
				'refused the arguments --sha --sha',
			);
		});

		it('a --sha holding a control character → its cause printed escaped, never raw', () => {
			expect(withEscape.stderr).not.toContain('\u001b');
		});

		it('a --sha holding a control character → the escape shown as \\u{1b}', () => {
			expect(withEscape.stderr).toContain('\\u{1b}');
		});
	});

	describe('-- <path>', () => {
		let repo: TempRepo;
		let run: RunResult;
		let typo: RunResult;
		let unstaged: RunResult;
		let bare: RunResult;
		let realAndTypo: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = s;\n');
			writeWorktreeFile(repo, 'src/y.ts', 'eval(code);\n');
			runGit(repo, ['add', 'src/x.ts', 'src/y.ts']);
			writeWorktreeFile(repo, 'base.txt', 'edited, not staged\n');
			run = trigger(repo, ['--', 'src/y.ts']);
			typo = trigger(repo, ['--', 'src/yy.ts']);
			unstaged = trigger(repo, ['--', 'base.txt']);
			bare = trigger(repo, ['--']);
			realAndTypo = trigger(repo, ['--', 'src/y.ts', 'src/yy.ts']);
		});
		afterAll(() => removeTempRepo(repo));

		it('judges the named path', () => {
			expect(run.stdout).toContain('fired: sink src/y.ts:1 — eval(code);\n');
		});

		it('leaves every other path out', () => {
			expect(run.stdout).not.toContain('src/x.ts');
		});

		it('counts only the named path’s reasons', () => {
			expect(run.stdout).toMatch(/trigger: fired \(1\)\n$/);
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});

		it('a path that matches nothing staged exits 1', () => {
			expect(typo.status).toBe(1);
		});

		it('its cause names the path', () => {
			expect(typo.stderr).toContain('src/yy.ts');
		});

		it('a path edited but not staged exits 1', () => {
			expect(unstaged.status).toBe(1);
		});

		it('-- with no path after it exits 1', () => {
			expect(bare.status).toBe(1);
		});

		it('one real path beside a typo exits 1', () => {
			expect(realAndTypo.status).toBe(1);
		});

		it('one real path beside a typo never reports a judgement', () => {
			expect(realAndTypo.stdout).not.toContain('trigger:');
		});
	});

	describe('inside a git hook', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			const hookIndex = path.join(repo.root, 'hook-index');
			runGit(repo, ['read-tree', 'HEAD'], { GIT_INDEX_FILE: hookIndex });
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = s;\n');
			runGit(repo, ['add', 'src/x.ts'], { GIT_INDEX_FILE: hookIndex });
			run = trigger(repo, [], { GIT_INDEX_FILE: hookIndex });
		});
		afterAll(() => removeTempRepo(repo));

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});

		it('reads the index GIT_INDEX_FILE names', () => {
			expect(run.stdout).toContain(
				'fired: sink src/x.ts:1 — el.innerHTML = s;\n',
			);
		});
	});

	describe('a control character in an added line', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'src/x.ts', 'el.innerHTML = "\u001b[2J";\n');
			runGit(repo, ['add', 'src/x.ts']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('is never printed raw', () => {
			expect(run.stdout).not.toContain('\u001b');
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});

		it('is printed escaped, as \\u{1b}', () => {
			expect(run.stdout).toContain('\\u{1b}');
		});
	});

	describe('a control character in a changed path', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'scripts/\u001b[2Jx.mjs', 'export {};\n');
			runGit(repo, ['add', 'scripts']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('is never printed raw', () => {
			expect(run.stdout).not.toContain('\u001b');
		});

		it('is printed escaped, as \\u{1b}', () => {
			expect(run.stdout).toContain(
				'fired: path scripts/\\u{1b}[2Jx.mjs — scripts/**\n',
			);
		});
	});

	describe('a control character in a governance document path', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, '.claude/\u001b[2Jx.md', '# x\n');
			runGit(repo, ['add', '.claude']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('is never printed raw', () => {
			expect(run.stdout).not.toContain('\u001b');
		});

		it('is printed escaped, as \\u{1b}', () => {
			expect(run.stdout).toContain(
				'governance document: .claude/\\u{1b}[2Jx.md — checklist 6, fresh, with its security item\n',
			);
		});
	});

	describe('an added src/ line holding the text trigger: not fired', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(
				repo,
				'src/x.ts',
				"el.innerHTML = 'trigger: not fired';\n",
			);
			runGit(repo, ['add', 'src/x.ts']);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('still exits 3, the status coming from the result, not the text', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('a staged gitlink a working-tree .gitmodules sets to ignore = all', () => {
		let repo: TempRepo;
		let run: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(
				repo,
				'.gitmodules',
				'[submodule "lib"]\n\tpath = vendor/lib\n\turl = ./lib\n\tignore = all\n',
			);
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'a'.repeat(40)},vendor/lib`,
			]);
			run = trigger(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('still fires its submodule reason', () => {
			expect(run.stdout).toContain(
				`fired: submodule vendor/lib — submodule at ${'a'.repeat(40)}\n`,
			);
		});

		it('exits 3', () => {
			expect(run.status).toBe(3);
		});
	});

	describe('where it cannot finish', () => {
		let repo: TempRepo;
		let outside: TempRepo;
		let unknownArgument: RunResult;
		let outsideRepo: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			unknownArgument = trigger(repo, ['--nope']);
			outside = createTempRepo([]);
			rmSync(path.join(outside.worktree, '.git'), { recursive: true });
			outsideRepo = trigger(outside);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(outside);
		});

		it('an unknown argument exits 1', () => {
			expect(unknownArgument.status).toBe(1);
		});

		it('outside any repository it exits 1', () => {
			expect(outsideRepo.status).toBe(1);
		});

		it('outside any repository the cause names the checker', () => {
			expect(outsideRepo.stderr).toContain('security-trigger');
		});
	});
});

function repoWithBase(): TempRepo {
	const repo = createTempRepo([]);
	writeWorktreeFile(repo, 'base.txt', 'base\n');
	runGit(repo, ['add', 'base.txt']);
	runGit(repo, ['commit', '--quiet', '-m', 'add: base']);
	return repo;
}

function trigger(
	repo: TempRepo,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runEntry(repo, 'security-trigger.mjs', args, extraEnv);
}
