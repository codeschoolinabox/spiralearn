import {
	chmodSync,
	existsSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	createTempRepo,
	isolatedEnvironment,
	removeTempRepo,
	runGit,
	writeWorktreeFile,
	type TempRepo,
} from '../../../tests/temp-repo.js';
import readChange from '../read-change.mjs';

describe('readChange', () => {
	describe('staged, in a repository with no commit', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a staged file is read as added, against the empty tree', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo))).toEqual({
				files: [
					{
						path: 'a.txt',
						status: 'added',
						newMode: '100644',
						newObject: '78981922613b2afb6025042ff6bd878ac1994e85',
						isBinary: false,
						addedLines: [{ line: 1, text: 'a' }],
					},
				],
				frontmatterSides: [],
			});
		});
	});

	describe('staged, after a commit', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'keep.txt', 'k1\nk2\n');
			writeWorktreeFile(repo, 'gone.txt', 'g\n');
			writeWorktreeFile(repo, 'edit.txt', 'e\n');
			runGit(repo, ['add', 'keep.txt', 'gone.txt', 'edit.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, 'new.txt', 'n\n');
			writeWorktreeFile(repo, 'keep.txt', 'k1\nK2\n');
			runGit(repo, ['add', 'new.txt', 'keep.txt']);
			runGit(repo, ['rm', '--quiet', 'gone.txt']);
			writeWorktreeFile(repo, 'edit.txt', 'edited\n');
		});
		afterAll(() => removeTempRepo(repo));

		it('a staged add is read as added', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'new.txt',
					status: 'added',
					newMode: '100644',
					newObject: '8ba3a16384aacc37d01564b28401755ce8053f51',
					isBinary: false,
					addedLines: [{ line: 1, text: 'n' }],
				},
			);
		});

		it('a staged modify is read as modified, with its added line', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'keep.txt',
					status: 'modified',
					newMode: '100644',
					newObject: 'fa460096b2e4053b160b22b0378b0b1e6fd63f45',
					isBinary: false,
					addedLines: [{ line: 2, text: 'K2' }],
				},
			);
		});

		it('a staged delete is read as deleted, with no new mode and no lines', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'gone.txt',
					status: 'deleted',
					newMode: null,
					newObject: null,
					isBinary: false,
					addedLines: [],
				},
			);
		});

		it('an unstaged edit is not read', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).files,
			).not.toContainEqual(expect.objectContaining({ path: 'edit.txt' }));
		});

		it('the files keep listing order', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).files.map(
					(file) => file.path,
				),
			).toEqual(['gone.txt', 'keep.txt', 'new.txt']);
		});

		it('paths limit it to those paths', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['new.txt'] },
				).files.map((file) => file.path),
			).toEqual(['new.txt']);
		});

		it('a path is matched literally, never as a glob, so a glob matches no record and throws', () => {
			expect(() =>
				readChange({ kind: 'staged' }, { ...inRepo(repo), paths: ['*.txt'] }),
			).toThrow();
		});

		it('a given path that matches no record throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['nope.txt'] },
				),
			).toThrow();
		});

		it('the refusal names the path', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['nope.txt'] },
				),
			).toThrow('nope.txt');
		});

		it('a given path holding an ESC that matches no record → the refusal names it raw', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['\u001b[2J'] },
				),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.stringContaining('\u001b[2J'),
				}),
			);
		});

		it('a given path holding an ESC that matches no record → the refusal holds no \\u001b escape', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['\u001b[2J'] },
				),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.not.stringContaining('\\u001b'),
				}),
			);
		});

		it('one real path beside one that matches no record → throws, naming the second', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['new.txt', 'nope.txt'] },
				),
			).toThrow('nope.txt');
		});

		it('a given path edited but not staged throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['edit.txt'] },
				),
			).toThrow();
		});

		it('outside any repository it throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ cwd: repo.hooks, env: isolatedEnvironment(repo) },
				),
			).toThrow();
		});

		it('the error names the git subcommand that failed', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ cwd: repo.hooks, env: isolatedEnvironment(repo) },
				),
			).toThrow('rev-parse');
		});

		it('a given path holding a NUL byte → throws, naming the subcommand', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['new.txt\0'] },
				),
			).toThrow('diff-index');
		});

		it('a git that cannot spawn → throws an Error', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: { ...isolatedEnvironment(repo), PATH: repo.hooks },
					},
				),
			).toThrow(Error);
		});

		it('a git that cannot spawn → throws, naming the subcommand', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: { ...isolatedEnvironment(repo), PATH: repo.hooks },
					},
				),
			).toThrow('rev-parse');
		});
	});

	describe('staged, from a subdirectory', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, 'd/x.txt', 'x\n');
			writeWorktreeFile(repo, 'e/y.txt', 'y\n');
			runGit(repo, ['add', 'd/x.txt', 'e/y.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a run from a subdirectory lists repo-relative paths', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{
						cwd: path.join(repo.worktree, 'd'),
						env: isolatedEnvironment(repo),
					},
				).files.map((file) => file.path),
			).toEqual(['d/x.txt', 'e/y.txt']);
		});

		it('a given path is read from the top level, wherever the run stands', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{
						cwd: path.join(repo.worktree, 'd'),
						env: isolatedEnvironment(repo),
						paths: ['e/y.txt'],
					},
				).files.map((file) => file.path),
			).toEqual(['e/y.txt']);
		});

		it('a given directory matches the records below it', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['d'] },
				).files.map((file) => file.path),
			).toEqual(['d/x.txt']);
		});
	});

	describe('staged, from the index the environment names', () => {
		let repo: TempRepo;
		let hookIndex: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			hookIndex = path.join(repo.root, 'hook-index');
			runGit(repo, ['read-tree', 'HEAD'], { GIT_INDEX_FILE: hookIndex });
			writeWorktreeFile(repo, 'b.txt', 'b\n');
			runGit(repo, ['add', 'b.txt'], { GIT_INDEX_FILE: hookIndex });
		});
		afterAll(() => removeTempRepo(repo));

		it('GIT_INDEX_FILE in env → that index is read', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: { ...isolatedEnvironment(repo), GIT_INDEX_FILE: hookIndex },
					},
				).files,
			).toEqual([
				{
					path: 'b.txt',
					status: 'added',
					newMode: '100644',
					newObject: '61780798228d17af2d34fce4cfbdf35556832472',
					isBinary: false,
					addedLines: [{ line: 1, text: 'b' }],
				},
			]);
		});

		it('no GIT_INDEX_FILE in env → the repository’s own index is read', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toEqual([]);
		});
	});

	describe('staged binaries, symlinks and large files', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'old.bin', 'a\0b');
			writeWorktreeFile(repo, 'swap.bin', 'a\0b');
			runGit(repo, ['add', 'old.bin', 'swap.bin']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['update-index', '--chmod=+x', 'old.bin']);
			rmSync(path.join(repo.worktree, 'swap.bin'));
			symlinkSync('target', path.join(repo.worktree, 'swap.bin'));
			runGit(repo, ['add', 'swap.bin']);
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'a'.repeat(40)},vendor/lib`,
			]);
			writeWorktreeFile(repo, 'new.bin', 'x\0y\0z');
			symlinkSync('target', path.join(repo.worktree, 'link'));
			writeWorktreeFile(
				repo,
				'large.txt',
				Array.from(
					{ length: 60000 },
					(_, i) => `line ${i} ${'.'.repeat(20)}`,
				).join('\n') + '\n',
			);
			runGit(repo, ['add', 'new.bin', 'link', 'large.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a committed binary replaced by a symlink → binary, no lines, never failing the agreement check', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'swap.bin',
					status: 'modified',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: true,
					addedLines: [],
				},
			);
		});

		it('a staged gitlink → mode 160000, the commit it records, no lines', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'vendor/lib',
					status: 'added',
					newMode: '160000',
					newObject: 'a'.repeat(40),
					isBinary: false,
					addedLines: [],
				},
			);
		});

		it('a mode-only change to a committed binary → binary, from the numstat', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'old.bin',
					status: 'modified',
					newMode: '100755',
					newObject: '20b5be91886d0b6f26dc98a225c0dac05fe2c86e',
					isBinary: true,
					addedLines: [],
				},
			);
		});

		it('a staged binary file → binary, no lines', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'new.bin',
					status: 'added',
					newMode: '100644',
					newObject: '6ebbd4f1c8eb8313a39119770223e261d41a1adc',
					isBinary: true,
					addedLines: [],
				},
			);
		});

		it('a staged symlink → mode 120000, its target its added line', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toContainEqual(
				{
					path: 'link',
					status: 'added',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: false,
					addedLines: [{ line: 1, text: 'target' }],
				},
			);
		});

		it('a staged file over 1 MiB → every added line read', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{ ...inRepo(repo), paths: ['large.txt'] },
				).files.map((file) => file.addedLines.length),
			).toEqual([60000]);
		});
	});

	describe('a staged type change from a text file to a symlink', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 't.txt', 't\n');
			runGit(repo, ['add', 't.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			rmSync(path.join(repo.worktree, 't.txt'));
			symlinkSync('target', path.join(repo.worktree, 't.txt'));
			runGit(repo, ['add', 't.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('not binary → its target its added line', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toEqual([
				{
					path: 't.txt',
					status: 'modified',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: false,
					addedLines: [{ line: 1, text: 'target' }],
				},
			]);
		});
	});

	describe('staged, the index re-staged between the patch and the numstat', () => {
		let repo: TempRepo;
		let textIndex: string;
		let binaryIndex: string;
		let widerIndex: string;
		let otherPathIndex: string;
		let linkIndex: string;
		let binaryLinkIndex: string;
		let modifiedTextIndex: string;
		let modifiedBinaryIndex: string;
		let escTextIndex: string;
		let escBinaryIndex: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 't.txt', 't\n');
			runGit(repo, ['add', 't.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			const text = writeObject(repo, 'text', 'p\n');
			const binary = writeObject(repo, 'binary', 'p\0');
			const target = writeObject(repo, 'target', 'target');
			const binaryTarget = writeObject(repo, 'binary-target', 'tar\0get');
			textIndex = stageInto(repo, 'text-index', [`100644,${text},p.dat`]);
			binaryIndex = stageInto(repo, 'binary-index', [`100644,${binary},p.dat`]);
			widerIndex = stageInto(repo, 'wider-index', [
				`100644,${text},p.dat`,
				`100644,${text},q.dat`,
			]);
			otherPathIndex = stageInto(repo, 'other-path-index', [
				`100644,${text},q.dat`,
			]);
			linkIndex = stageInto(repo, 'link-index', [`120000,${target},t.txt`]);
			binaryLinkIndex = stageInto(repo, 'binary-link-index', [
				`120000,${binaryTarget},t.txt`,
			]);
			modifiedTextIndex = stageInto(repo, 'modified-text-index', [
				`100644,${text},t.txt`,
			]);
			modifiedBinaryIndex = stageInto(repo, 'modified-binary-index', [
				`100644,${binary},t.txt`,
			]);
			escTextIndex = stageInto(repo, 'esc-text-index', [
				`100644,${text},p\u001b[2J.dat`,
			]);
			escBinaryIndex = stageInto(repo, 'esc-binary-index', [
				`100644,${binary},p\u001b[2J.dat`,
			]);
		});
		afterAll(() => removeTempRepo(repo));

		it('a numstat of other paths than the listing → throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							textIndex,
							textIndex,
							textIndex,
							textIndex,
							widerIndex,
						]),
					},
				),
			).toThrow('the numstat does not pair');
		});

		it('a numstat of as many records as the listing, one at another path → throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							textIndex,
							textIndex,
							textIndex,
							textIndex,
							otherPathIndex,
						]),
					},
				),
			).toThrow('the numstat does not pair');
		});

		it('a file the patch calls binary and the numstat counts → throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							binaryIndex,
							binaryIndex,
							binaryIndex,
							binaryIndex,
							textIndex,
						]),
					},
				),
			).toThrow('the numstat counts its lines');
		});

		it('a file the numstat calls binary and the patch adds lines to → throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							textIndex,
							textIndex,
							textIndex,
							textIndex,
							binaryIndex,
						]),
					},
				),
			).toThrow('the patch adds lines');
		});

		it('a file holding an ESC the patch calls binary and the numstat counts → the refusal names it raw', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							escBinaryIndex,
							escBinaryIndex,
							escBinaryIndex,
							escBinaryIndex,
							escTextIndex,
						]),
					},
				),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.stringContaining('p\u001b[2J.dat'),
				}),
			);
		});

		it('a file holding an ESC the numstat calls binary and the patch adds lines to → the refusal names it raw', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							escTextIndex,
							escTextIndex,
							escTextIndex,
							escTextIndex,
							escBinaryIndex,
						]),
					},
				),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.stringContaining('p\u001b[2J.dat'),
				}),
			);
		});

		it('a modified file, not a type change, the numstat calls binary and the patch adds lines to → throws', () => {
			expect(() =>
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							modifiedTextIndex,
							modifiedTextIndex,
							modifiedTextIndex,
							modifiedTextIndex,
							modifiedBinaryIndex,
						]),
					},
				),
			).toThrow('the patch adds lines');
		});

		it('a type change only the numstat calls binary → binary, no lines', () => {
			expect(
				readChange(
					{ kind: 'staged' },
					{
						cwd: repo.worktree,
						env: environmentReadingIndexes(repo, [
							linkIndex,
							linkIndex,
							linkIndex,
							linkIndex,
							binaryLinkIndex,
						]),
					},
				).files,
			).toEqual([
				{
					path: 't.txt',
					status: 'modified',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: true,
					addedLines: [],
				},
			]);
		});
	});

	describe('staged agent definitions and skills', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_BASE);
			writeWorktreeFile(repo, '.claude/agents/old.md', AGENT_OLD);
			runGit(repo, ['add', '.claude/agents/x.md', '.claude/agents/old.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_CHANGED);
			writeWorktreeFile(repo, '.claude/agents/team/y.md', AGENT_NESTED);
			writeWorktreeFile(repo, '.claude/skills/s/SKILL.md', SKILL);
			writeWorktreeFile(repo, '.claude/skills/s/notes.md', 'notes\n');
			writeWorktreeFile(repo, 'docs/x.md', 'docs\n');
			runGit(repo, [
				'add',
				'.claude/agents/x.md',
				'.claude/agents/team/y.md',
				'.claude/skills/s/SKILL.md',
				'.claude/skills/s/notes.md',
				'docs/x.md',
			]);
			runGit(repo, ['rm', '--quiet', '.claude/agents/old.md']);
			writeWorktreeFile(
				repo,
				'.claude/agents/x.md',
				'overwritten after staging\n',
			);
		});
		afterAll(() => removeTempRepo(repo));

		it('a modified agent definition gives both sides from the object store, not the working tree', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toContainEqual({
				path: '.claude/agents/x.md',
				baseText: AGENT_BASE,
				changeText: AGENT_CHANGED,
			});
		});

		it('an added skill gives a null base side', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toContainEqual({
				path: '.claude/skills/s/SKILL.md',
				baseText: null,
				changeText: SKILL,
			});
		});

		it('a deleted agent definition gives a null changed side', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toContainEqual({
				path: '.claude/agents/old.md',
				baseText: AGENT_OLD,
				changeText: null,
			});
		});

		it('only agent definitions, at any depth, and skills give sides, in listing order', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides.map(
					(sides) => sides.path,
				),
			).toEqual([
				'.claude/agents/old.md',
				'.claude/agents/team/y.md',
				'.claude/agents/x.md',
				'.claude/skills/s/SKILL.md',
			]);
		});
	});

	describe('staged paths at the edge of the agent definition and skill paths', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '.claude/agents/.md', AGENT_NESTED);
			writeWorktreeFile(repo, '.claude/skills/s/deep/SKILL.md', SKILL);
			writeWorktreeFile(repo, '.claude/agents/notes.txt', 'notes\n');
			writeWorktreeFile(repo, 'nested/.claude/skills/s/SKILL.md', SKILL);
			writeWorktreeFile(repo, '.claude/skills/s/SKILL.md.orig', SKILL);
			writeWorktreeFile(repo, '.claude/skills/longer/SKILL.md', SKILL);
			runGit(repo, [
				'add',
				'.claude/agents/.md',
				'.claude/skills/s/deep/SKILL.md',
				'.claude/agents/notes.txt',
				'nested/.claude/skills/s/SKILL.md',
				'.claude/skills/s/SKILL.md.orig',
				'.claude/skills/longer/SKILL.md',
			]);
		});
		afterAll(() => removeTempRepo(repo));

		it('an agent definition named only .md gives its sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toContainEqual({
				path: '.claude/agents/.md',
				baseText: null,
				changeText: AGENT_NESTED,
			});
		});

		it('a SKILL.md below a skill’s own folder gives no sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides.map(
					(sides) => sides.path,
				),
			).not.toContain('.claude/skills/s/deep/SKILL.md');
		});

		it('a file under .claude/agents/ that is not .md gives no sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides.map(
					(sides) => sides.path,
				),
			).not.toContain('.claude/agents/notes.txt');
		});

		it('a skill under a nested .claude/ folder gives no sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides.map(
					(sides) => sides.path,
				),
			).not.toContain('nested/.claude/skills/s/SKILL.md');
		});

		it('a SKILL.md with a further ending gives no sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides.map(
					(sides) => sides.path,
				),
			).not.toContain('.claude/skills/s/SKILL.md.orig');
		});

		it('a skill whose name is longer than one character gives its sides', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toContainEqual({
				path: '.claude/skills/longer/SKILL.md',
				baseText: null,
				changeText: SKILL,
			});
		});
	});

	describe('a staged agent definition whose blob a local replace ref swaps', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_NESTED);
			runGit(repo, ['add', '.claude/agents/x.md']);
			const original = runGit(repo, [
				'rev-parse',
				':.claude/agents/x.md',
			]).stdout.trim();
			const standIn = writeObject(repo, 'stand-in', AGENT_CHANGED);
			runGit(repo, ['replace', original, standIn]);
		});
		afterAll(() => removeTempRepo(repo));

		it('its changed side is the blob’s own content, never the replacement’s', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toEqual([
				{
					path: '.claude/agents/x.md',
					baseText: null,
					changeText: AGENT_NESTED,
				},
			]);
		});
	});

	describe('a staged agent definition git cannot read from the object store', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'a'.repeat(40)},.claude/agents/x.md`,
			]);
		});
		afterAll(() => removeTempRepo(repo));

		it('throws, naming cat-file and its stderr, trimmed', () => {
			expect(() => readChange({ kind: 'staged' }, inRepo(repo))).toThrow(
				/^readChange: git cat-file failed: \S.*\S$/s,
			);
		});
	});

	describe('a staged agent definition in other case', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '.claude/Agents/x.md', AGENT_NESTED);
			runGit(repo, ['add', '.claude/Agents/x.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('its frontmatter sides are read, its case folded', () => {
			expect(
				readChange({ kind: 'staged' }, inRepo(repo)).frontmatterSides,
			).toEqual([
				{
					path: '.claude/Agents/x.md',
					baseText: null,
					changeText: AGENT_NESTED,
				},
			]);
		});
	});

	describe('staged, under diff configuration that reshapes a porcelain diff', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			writeWorktreeFile(repo, '.gitattributes', '*.txt diff=upper\n');
			runGit(repo, ['add', 'a.txt', '.gitattributes']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['config', 'diff.mnemonicPrefix', 'true']);
			runGit(repo, ['config', 'diff.noprefix', 'true']);
			runGit(repo, ['config', 'diff.external', '/usr/bin/false']);
			runGit(repo, ['config', 'color.ui', 'always']);
			runGit(repo, ['config', 'diff.upper.textconv', 'tr a-z A-Z']);
			writeWorktreeFile(repo, 'a.txt', 'a\nb\n');
			runGit(repo, ['add', 'a.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('mnemonic and no prefixes, an external diff, color and a textconv driver → the same change', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo))).toEqual({
				files: [
					{
						path: 'a.txt',
						status: 'modified',
						newMode: '100644',
						newObject: '422c2b7ab3b3c668038da977e4e93a5fc623169c',
						isBinary: false,
						addedLines: [{ line: 2, text: 'b' }],
					},
				],
				frontmatterSides: [],
			});
		});
	});

	describe('staged, in a repository with a file-system monitor configured', () => {
		let repo: TempRepo;
		let marker: string;
		let controlMonitor: string;
		let controlMarker: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, 'a.txt', 'a\nb\n');
			runGit(repo, ['add', 'a.txt']);
			marker = path.join(repo.root, 'fsmonitor-ran');
			const monitor = path.join(repo.root, 'fsmonitor.sh');
			writeFileSync(monitor, `#!/bin/sh\ntouch "${marker}"\nexit 1\n`);
			chmodSync(monitor, 0o755);
			controlMarker = path.join(repo.root, 'control-fsmonitor-ran');
			controlMonitor = path.join(repo.root, 'control-fsmonitor.sh');
			writeFileSync(
				controlMonitor,
				`#!/bin/sh\ntouch "${controlMarker}"\nexit 1\n`,
			);
			chmodSync(controlMonitor, 0o755);
			runGit(repo, ['config', 'core.fsmonitor', monitor]);
		});
		afterAll(() => removeTempRepo(repo));

		it('the monitor program never runs', () => {
			readChange({ kind: 'staged' }, inRepo(repo));
			expect(existsSync(marker)).toBe(false);
		});

		it('control: a plain git diff-index --cached with a monitor configured does run it', () => {
			runGit(repo, [
				'-c',
				`core.fsmonitor=${controlMonitor}`,
				'diff-index',
				'--cached',
				'HEAD',
			]);
			expect(existsSync(controlMarker)).toBe(true);
		});
	});

	describe('a staged gitlink a working-tree .gitmodules sets to ignore = all', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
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
		});
		afterAll(() => removeTempRepo(repo));

		it('the gitlink is still listed', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toEqual([
				{
					path: 'vendor/lib',
					status: 'added',
					newMode: '160000',
					newObject: 'a'.repeat(40),
					isBinary: false,
					addedLines: [],
				},
			]);
		});
	});

	describe('a committed gitlink a committed .gitmodules sets to ignore = all', () => {
		let repo: TempRepo;
		let linkSha: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			writeWorktreeFile(
				repo,
				'.gitmodules',
				'[submodule "lib"]\n\tpath = vendor/lib\n\turl = ./lib\n\tignore = all\n',
			);
			runGit(repo, ['add', 'a.txt', '.gitmodules']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'a'.repeat(40)},vendor/lib`,
			]);
			runGit(repo, ['commit', '--quiet', '-m', 'link']);
			linkSha = headSha(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('the commit’s change still lists the gitlink', () => {
			expect(
				readChange({ kind: 'commit', sha: linkSha }, inRepo(repo)).files,
			).toEqual([
				{
					path: 'vendor/lib',
					status: 'added',
					newMode: '160000',
					newObject: 'a'.repeat(40),
					isBinary: false,
					addedLines: [],
				},
			]);
		});
	});

	describe('a commit a local replace ref swaps for another', () => {
		let repo: TempRepo;
		let replacedSha: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'root']);
			writeWorktreeFile(repo, 'a.txt', 'a\nb\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'replaced']);
			replacedSha = headSha(repo);
			writeWorktreeFile(repo, 'c.txt', 'c\n');
			runGit(repo, ['add', 'c.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'stand-in']);
			runGit(repo, ['replace', replacedSha, headSha(repo)]);
		});
		afterAll(() => removeTempRepo(repo));

		it('the commit’s own content is read, never the replacement’s', () => {
			expect(
				readChange({ kind: 'commit', sha: replacedSha }, inRepo(repo)).files,
			).toEqual([
				{
					path: 'a.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '422c2b7ab3b3c668038da977e4e93a5fc623169c',
					isBinary: false,
					addedLines: [{ line: 2, text: 'b' }],
				},
			]);
		});
	});

	describe('staged, a file named like a glob', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '*.txt', '*\n');
			writeWorktreeFile(repo, 'x.txt', 'x\n');
			runGit(repo, ['add', '--', ':(literal)*.txt', 'x.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('paths ["*.txt"] → only the file named *.txt, matched literally', () => {
			expect(
				readChange({ kind: 'staged' }, { ...inRepo(repo), paths: ['*.txt'] })
					.files,
			).toEqual([
				{
					path: '*.txt',
					status: 'added',
					newMode: '100644',
					newObject: '72e8ffc0db8aad71a934dd11e5968bd5109e54b4',
					isBinary: false,
					addedLines: [{ line: 1, text: '*' }],
				},
			]);
		});
	});

	describe('a SHA-256 repository with no commit', () => {
		let repo: TempRepo;

		beforeAll(() => {
			repo = createTempRepo([], 'sha256');
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a staged file is read against the empty tree git names for SHA-256', () => {
			expect(readChange({ kind: 'staged' }, inRepo(repo)).files).toEqual([
				{
					path: 'a.txt',
					status: 'added',
					newMode: '100644',
					newObject:
						'f8625e43f9e04f24291f77cdbe4c71b3c2a3b0003f60419b3ed06a058d766c8b',
					isBinary: false,
					addedLines: [{ line: 1, text: 'a' }],
				},
			]);
		});
	});

	describe('a SHA-256 repository with a commit', () => {
		let repo: TempRepo;
		let sha: string;

		beforeAll(() => {
			repo = createTempRepo([], 'sha256');
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'root']);
			sha = headSha(repo);
		});
		afterAll(() => removeTempRepo(repo));

		it('a commit is read by its 64-character sha', () => {
			expect(readChange({ kind: 'commit', sha }, inRepo(repo)).files).toEqual([
				{
					path: 'a.txt',
					status: 'added',
					newMode: '100644',
					newObject:
						'f8625e43f9e04f24291f77cdbe4c71b3c2a3b0003f60419b3ed06a058d766c8b',
					isBinary: false,
					addedLines: [{ line: 1, text: 'a' }],
				},
			]);
		});
	});

	describe('a commit', () => {
		let repo: TempRepo;
		let rootSha: string;
		let secondSha: string;
		let mergeSha: string;
		let blobName: string;
		let treeName: string;
		let tagName: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			runGit(repo, ['add', 'a.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'root']);
			rootSha = headSha(repo);
			writeWorktreeFile(repo, 'a.txt', 'a\nb\n');
			writeWorktreeFile(repo, 'c.txt', 'c\n');
			runGit(repo, ['add', 'a.txt', 'c.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'second']);
			secondSha = headSha(repo);
			runGit(repo, ['tag', '--annotate', '-m', 'v1', 'v1', secondSha]);
			tagName = runGit(repo, ['rev-parse', 'v1']).stdout.trim();
			treeName = runGit(repo, [
				'rev-parse',
				`${secondSha}^{tree}`,
			]).stdout.trim();
			runGit(repo, ['checkout', '--quiet', '-b', 'side']);
			writeWorktreeFile(repo, 's.txt', 's\n');
			runGit(repo, ['add', 's.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'side']);
			runGit(repo, ['checkout', '--quiet', 'main']);
			writeWorktreeFile(repo, 'm.txt', 'm\n');
			runGit(repo, ['add', 'm.txt']);
			runGit(repo, ['commit', '--quiet', '-m', 'main']);
			runGit(repo, ['merge', '--quiet', '--no-ff', '-m', 'merge', 'side']);
			mergeSha = headSha(repo);
			blobName = runGit(repo, ['rev-parse', 'HEAD:a.txt']).stdout.trim();
		});
		afterAll(() => removeTempRepo(repo));

		it('a commit is read against its parent', () => {
			expect(
				readChange({ kind: 'commit', sha: secondSha }, inRepo(repo)),
			).toEqual({
				files: [
					{
						path: 'a.txt',
						status: 'modified',
						newMode: '100644',
						newObject: '422c2b7ab3b3c668038da977e4e93a5fc623169c',
						isBinary: false,
						addedLines: [{ line: 2, text: 'b' }],
					},
					{
						path: 'c.txt',
						status: 'added',
						newMode: '100644',
						newObject: 'f2ad6c76f0115a6ba5b00456a849810e7ec0af20',
						isBinary: false,
						addedLines: [{ line: 1, text: 'c' }],
					},
				],
				frontmatterSides: [],
			});
		});

		it('a root commit is read against the empty tree', () => {
			expect(
				readChange({ kind: 'commit', sha: rootSha }, inRepo(repo)),
			).toEqual({
				files: [
					{
						path: 'a.txt',
						status: 'added',
						newMode: '100644',
						newObject: '78981922613b2afb6025042ff6bd878ac1994e85',
						isBinary: false,
						addedLines: [{ line: 1, text: 'a' }],
					},
				],
				frontmatterSides: [],
			});
		});

		it('paths limit a commit to those paths', () => {
			expect(
				readChange(
					{ kind: 'commit', sha: secondSha },
					{ ...inRepo(repo), paths: ['c.txt'] },
				).files.map((file) => file.path),
			).toEqual(['c.txt']);
		});

		it('a merge commit throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: mergeSha }, inRepo(repo)),
			).toThrow();
		});

		it('an abbreviated sha throws', () => {
			expect(() =>
				readChange(
					{ kind: 'commit', sha: secondSha.slice(0, 12) },
					inRepo(repo),
				),
			).toThrow();
		});

		it('an upper-case sha throws', () => {
			expect(() =>
				readChange(
					{ kind: 'commit', sha: secondSha.toUpperCase() },
					inRepo(repo),
				),
			).toThrow();
		});

		it('a ref name throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: 'HEAD' }, inRepo(repo)),
			).toThrow();
		});

		it('a sha that does not resolve throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: 'f'.repeat(40) }, inRepo(repo)),
			).toThrow();
		});

		it('the refusal names the sha', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: 'f'.repeat(40) }, inRepo(repo)),
			).toThrow('f'.repeat(40));
		});

		it('a sha holding an ESC → the refusal names it raw', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: '\u001b[2J' }, inRepo(repo)),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.stringContaining('\u001b[2J'),
				}),
			);
		});

		it('a sha holding an ESC → the refusal holds no \\u001b escape', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: '\u001b[2J' }, inRepo(repo)),
			).toThrow(
				expect.objectContaining({
					name: 'Error',
					message: expect.not.stringContaining('\\u001b'),
				}),
			);
		});

		it('a sha of a NUL byte then 64 hex characters → throws the refusal', () => {
			expect(() =>
				readChange(
					{ kind: 'commit', sha: `\0${'a'.repeat(64)}` },
					inRepo(repo),
				),
			).toThrow('is not the full object name');
		});

		it('a sha of 64 hex characters then a NUL byte → throws the refusal', () => {
			expect(() =>
				readChange(
					{ kind: 'commit', sha: `${'a'.repeat(64)}\0` },
					inRepo(repo),
				),
			).toThrow('is not the full object name');
		});

		it('the refusal is an Error', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: 'f'.repeat(40) }, inRepo(repo)),
			).toThrow(Error);
		});

		it('a blob’s object name throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: blobName }, inRepo(repo)),
			).toThrow();
		});

		it('a tree’s object name throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: treeName }, inRepo(repo)),
			).toThrow();
		});

		it('an annotated tag’s object name throws', () => {
			expect(() =>
				readChange({ kind: 'commit', sha: tagName }, inRepo(repo)),
			).toThrow();
		});
	});

	describe('a commit touching an agent definition changed again since', () => {
		let repo: TempRepo;
		let changingSha: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_BASE);
			runGit(repo, ['add', '.claude/agents/x.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_CHANGED);
			runGit(repo, ['add', '.claude/agents/x.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'change']);
			changingSha = headSha(repo);
			writeWorktreeFile(repo, '.claude/agents/x.md', AGENT_OLD);
			runGit(repo, ['add', '.claude/agents/x.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'later']);
			writeWorktreeFile(repo, '.claude/agents/x.md', 'working tree\n');
		});
		afterAll(() => removeTempRepo(repo));

		it('its sides are that commit’s parent and that commit', () => {
			expect(
				readChange({ kind: 'commit', sha: changingSha }, inRepo(repo))
					.frontmatterSides,
			).toEqual([
				{
					path: '.claude/agents/x.md',
					baseText: AGENT_BASE,
					changeText: AGENT_CHANGED,
				},
			]);
		});
	});
});

function inRepo(repo: TempRepo): { cwd: string; env: NodeJS.ProcessEnv } {
	return { cwd: repo.worktree, env: isolatedEnvironment(repo) };
}

function headSha(repo: TempRepo): string {
	return runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
}

function writeObject(repo: TempRepo, name: string, content: string): string {
	writeWorktreeFile(repo, name, content);
	return runGit(repo, ['hash-object', '-w', name]).stdout.trim();
}

function stageInto(repo: TempRepo, name: string, entries: string[]): string {
	const index = path.join(repo.root, name);
	runGit(repo, ['read-tree', 'HEAD'], { GIT_INDEX_FILE: index });
	runGit(
		repo,
		[
			'update-index',
			'--add',
			...entries.flatMap((entry) => ['--cacheinfo', entry]),
		],
		{ GIT_INDEX_FILE: index },
	);
	return index;
}

// WHY a getter: each git call reads the environment once, when it spawns, so
// the nth call reads the nth index — the last one repeating — as if a peer
// re-staged between two calls. A staged change after a commit makes five
// calls before any blob: the top level, HEAD, the listing, the patch, then the
// numstat.
function environmentReadingIndexes(
	repo: TempRepo,
	indexes: string[],
): NodeJS.ProcessEnv {
	const unread = [...indexes];
	return {
		...isolatedEnvironment(repo),
		get GIT_INDEX_FILE() {
			return unread.length > 1 ? unread.shift() : unread[0];
		},
	};
}

const AGENT_BASE = '---\nname: x\ntools: Read\n---\n\n# x\n';
const AGENT_CHANGED = '---\nname: x\ntools: Read, Bash\n---\n\n# x\n';
const AGENT_OLD = '---\nname: old\n---\n\n# old\n';
const AGENT_NESTED = '---\nname: y\n---\n\n# y\n';
const SKILL = '---\nname: s\ndescription: a skill\n---\n\n# s\n';
