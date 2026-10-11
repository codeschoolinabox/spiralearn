import { describe, expect, it } from 'vitest';
import judgeTrigger from '../judge-trigger.mjs';
import type { AddedLine, DiffFile, FrontmatterSides } from '../types.mjs';

describe('judgeTrigger', () => {
	describe('zero', () => {
		it.skip('no files → no reasons and no governance documents', () => {
			expect(judgeTrigger({ files: [], frontmatterSides: [] })).toEqual({
				reasons: [],
				governanceDocuments: [],
			});
		});

		it.skip('a file outside every list → no reasons', () => {
			expect(
				judged(file('docs/guide.md', 'modified', numbered('text'))),
			).toEqual({ reasons: [], governanceDocuments: [] });
		});
	});

	describe('trigger paths', () => {
		it.skip.each([
			['package.json', 'package.json'],
			['package-lock.json', 'package-lock.json'],
			['.npmrc', '.npmrc'],
			['patches/x.patch', 'patches/**'],
			['.github/workflows/ci.yml', '.github/**'],
			['docusaurus.config.ts', 'docusaurus.config.ts'],
			['src/plugins/x.ts', 'src/plugins/**'],
			['sidebars/x.js', 'sidebars/**'],
			['babel.config.js', 'babel.config.js'],
			['scripts/x.mjs', 'scripts/**'],
			['.husky/pre-commit', '.husky/**'],
			['.vscode/settings.json', '.vscode/**'],
			['.claude/settings.json', '.claude/settings*.json'],
			['.claude/settings.local.json', '.claude/settings*.json'],
			['.claude/hooks/guard.py', '.claude/hooks/**'],
			['.claude/commands/x.md', '.claude/commands/**'],
			['.claude/commands/team/y.md', '.claude/commands/**'],
			['.claude/workflows/x.mjs', '.claude/workflows/**'],
			['.mcp.json', '.mcp.json'],
			['eslint.config.mjs', 'eslint.config.mjs'],
			['eslint.fix.config.mjs', 'eslint.fix.config.mjs'],
			['eslint-rules/x.ts', 'eslint-rules/**'],
			['vitest.config.ts', 'vitest.config.ts'],
			['vitest.workspace.ts', 'vitest.workspace.ts'],
			['stryker.config.mjs', 'stryker.config.mjs'],
			['stryker/vitest.config.ts', 'stryker/**'],
			['tsconfig.json', 'tsconfig*.json'],
			['tsconfig.scripts.json', 'tsconfig*.json'],
			['.prettierrc.json', '**/.prettierrc.json'],
			['docs/.prettierrc.json', '**/.prettierrc.json'],
			['.prettierignore', '.prettierignore'],
			['.editorconfig', '**/.editorconfig'],
			['src/x/.editorconfig', '**/.editorconfig'],
			['.markdownlint-cli2.jsonc', '**/.markdownlint-cli2.jsonc'],
			['spiralearn/.markdownlint-cli2.jsonc', '**/.markdownlint-cli2.jsonc'],
			['.ls-lint.yml', '.ls-lint.yml'],
			['.gitignore', '**/.gitignore'],
			['docs/.gitignore', '**/.gitignore'],
			['.gitattributes', '**/.gitattributes'],
			['src/data/.gitattributes', '**/.gitattributes'],
		])('%s → a path reason naming %s', (path, detail) => {
			expect(judged(file(path)).reasons).toEqual([
				{ kind: 'path', path, line: null, detail },
			]);
		});

		it.skip.each([
			['SCRIPTS/x.mjs', 'scripts/**'],
			['Package.JSON', 'package.json'],
			['.Claude/Settings.json', '.claude/settings*.json'],
			['src/x/.GITATTRIBUTES', '**/.gitattributes'],
			['TSConfig.Base.json', 'tsconfig*.json'],
		])('%s, its case folded → a path reason naming %s', (path, detail) => {
			expect(judged(file(path)).reasons).toEqual([
				{ kind: 'path', path, line: null, detail },
			]);
		});

		it.skip.each([
			'docs/package.json',
			'docs/package-lock.json',
			'docs/.npmrc',
			'patchesx/a.patch',
			'.githubx/a.yml',
			'docs/docusaurus.config.ts',
			'src/pluginsx/a.ts',
			'sidebarsx/a.js',
			'docs/babel.config.js',
			'scriptsx/a.mjs',
			'docs/scripts/a.mjs',
			'.huskyx/a',
			'.vscodex/a.json',
			'.claude/settings/x.json',
			'.claude/settings.yaml',
			'.claude/hooksx/a.py',
			'.claude/commandsx/a.md',
			'.claude/workflowsx/a.mjs',
			'docs/.mcp.json',
			'docs/.claude/settings.json',
			'docs/.claude/hooks/a.py',
			'docs/.claude/commands/a.md',
			'docs/eslint.config.mjs',
			'eslint-rulesx/a.ts',
			'docs/vitest.config.ts',
			'docs/stryker.config.mjs',
			'strykerx/a.ts',
			'docs/tsconfig.json',
			'docs/.prettierignore',
			'docs/.ls-lint.yml',
			'docs/gitignore',
			'docs/.gitignore.bak',
		])('%s → no reason', (path) => {
			expect(judged(file(path)).reasons).toEqual([]);
		});

		it.skip('.claude/workflows/x.mjs → a path reason and a governance document', () => {
			expect(judged(file('.claude/workflows/x.mjs'))).toEqual({
				reasons: [
					{
						kind: 'path',
						path: '.claude/workflows/x.mjs',
						line: null,
						detail: '.claude/workflows/**',
					},
				],
				governanceDocuments: ['.claude/workflows/x.mjs'],
			});
		});

		it.skip('a deleted file under a trigger path → a path reason', () => {
			expect(judged(file('.husky/pre-commit', 'deleted')).reasons).toEqual([
				{
					kind: 'path',
					path: '.husky/pre-commit',
					line: null,
					detail: '.husky/**',
				},
			]);
		});

		it.skip('an added file under a trigger path → a path reason', () => {
			expect(judged(file('patches/x.patch', 'added')).reasons).toEqual([
				{
					kind: 'path',
					path: 'patches/x.patch',
					line: null,
					detail: 'patches/**',
				},
			]);
		});

		it.skip('a path two entries match → the first entry, in the list’s order', () => {
			expect(judged(file('scripts/.gitattributes')).reasons).toEqual([
				{
					kind: 'path',
					path: 'scripts/.gitattributes',
					line: null,
					detail: 'scripts/**',
				},
			]);
		});
	});

	describe('binary', () => {
		it.skip('a file git renders binary → a binary reason', () => {
			expect(judged(binary('static/img/logo.png', 'modified')).reasons).toEqual(
				[
					{
						kind: 'binary',
						path: 'static/img/logo.png',
						line: null,
						detail: 'rendered binary',
					},
				],
			);
		});

		it.skip('a deleted binary file → a binary reason', () => {
			expect(judged(binary('static/old.png', 'deleted')).reasons).toEqual([
				{
					kind: 'binary',
					path: 'static/old.png',
					line: null,
					detail: 'rendered binary',
				},
			]);
		});

		it.skip('a text file at the same place → no reason', () => {
			expect(judged(file('static/notes.txt')).reasons).toEqual([]);
		});
	});

	describe('symlinks', () => {
		it.skip('an added symlink → a symlink reason naming its target', () => {
			expect(
				judged(symlink('docs/link', 'added', numbered('../secrets'))).reasons,
			).toEqual([
				{
					kind: 'symlink',
					path: 'docs/link',
					line: null,
					detail: 'symlink to ../secrets',
				},
			]);
		});

		it.skip('a symlink whose target changed → a symlink reason', () => {
			expect(
				judged(symlink('docs/link', 'modified', numbered('/etc/passwd')))
					.reasons,
			).toEqual([
				{
					kind: 'symlink',
					path: 'docs/link',
					line: null,
					detail: 'symlink to /etc/passwd',
				},
			]);
		});

		it.skip('a symlink with no added line → a symlink reason, detail symlink', () => {
			expect(judged(symlink('docs/link', 'modified', [])).reasons).toEqual([
				{ kind: 'symlink', path: 'docs/link', line: null, detail: 'symlink' },
			]);
		});

		it.skip('a deleted symlink, which has no new mode → no reason', () => {
			expect(judged(file('docs/link', 'deleted')).reasons).toEqual([]);
		});

		it.skip('an executable file → no reason', () => {
			expect(
				judged({
					path: 'docs/run.sh',
					status: 'modified',
					newMode: '100755',
					newObject: BLOB,
					isBinary: false,
					addedLines: [],
				}).reasons,
			).toEqual([]);
		});

		it.skip('a symlink under a trigger path → its path reason, then its symlink reason', () => {
			expect(
				judged(symlink('scripts/link', 'added', numbered('../x'))).reasons,
			).toEqual([
				{
					kind: 'path',
					path: 'scripts/link',
					line: null,
					detail: 'scripts/**',
				},
				{
					kind: 'symlink',
					path: 'scripts/link',
					line: null,
					detail: 'symlink to ../x',
				},
			]);
		});

		it.skip('a type change git counts binary, to a symlink → a symlink reason, detail symlink', () => {
			expect(
				judged({
					path: 'docs/link',
					status: 'modified',
					newMode: '120000',
					newObject: BLOB,
					isBinary: true,
					addedLines: [],
				}).reasons,
			).toEqual([
				{
					kind: 'binary',
					path: 'docs/link',
					line: null,
					detail: 'rendered binary',
				},
				{ kind: 'symlink', path: 'docs/link', line: null, detail: 'symlink' },
			]);
		});
	});

	describe('submodules', () => {
		it.skip('an added submodule → a submodule reason naming the commit it records', () => {
			expect(
				judged(submodule('vendor/lib', 'added', 'a'.repeat(40))).reasons,
			).toEqual([
				{
					kind: 'submodule',
					path: 'vendor/lib',
					line: null,
					detail: `submodule at ${'a'.repeat(40)}`,
				},
			]);
		});

		it.skip('a submodule moved to another commit → a submodule reason naming the new one', () => {
			expect(
				judged(submodule('vendor/lib', 'modified', 'b'.repeat(40))).reasons,
			).toEqual([
				{
					kind: 'submodule',
					path: 'vendor/lib',
					line: null,
					detail: `submodule at ${'b'.repeat(40)}`,
				},
			]);
		});

		it.skip('a deleted submodule, which has no new mode → no reason', () => {
			expect(judged(file('vendor/lib', 'deleted')).reasons).toEqual([]);
		});

		it.skip('a submodule under a trigger path → its path reason, then its submodule reason', () => {
			expect(
				judged(submodule('scripts/vendor', 'added', 'c'.repeat(40))).reasons,
			).toEqual([
				{
					kind: 'path',
					path: 'scripts/vendor',
					line: null,
					detail: 'scripts/**',
				},
				{
					kind: 'submodule',
					path: 'scripts/vendor',
					line: null,
					detail: `submodule at ${'c'.repeat(40)}`,
				},
			]);
		});

		it.skip('a symlink reason comes before a submodule reason, in listing order across files', () => {
			expect(
				judged(
					symlink('a-link', 'added', numbered('x')),
					submodule('b-sub', 'added', 'd'.repeat(40)),
				).reasons.map((reason) => reason.kind),
			).toEqual(['symlink', 'submodule']);
		});
	});

	describe('agents and skills added', () => {
		it.skip('an added agent definition → an agent-or-skill-added reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/agents/x.md', 'added')],
					frontmatterSides: [
						{
							path: '.claude/agents/x.md',
							baseText: null,
							changeText: frontmatter('name: x'),
						},
					],
				}).reasons,
			).toEqual([
				{
					kind: 'agent-or-skill-added',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'agent definition added',
				},
			]);
		});

		it.skip('an added nested agent definition → an agent-or-skill-added reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/agents/x/y.md', 'added')],
					frontmatterSides: [
						{
							path: '.claude/agents/x/y.md',
							baseText: null,
							changeText: frontmatter('name: y'),
						},
					],
				}).reasons,
			).toEqual([
				{
					kind: 'agent-or-skill-added',
					path: '.claude/agents/x/y.md',
					line: null,
					detail: 'agent definition added',
				},
			]);
		});

		it.skip('an added agent definition in other case → an agent-or-skill-added reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/Agents/X.MD', 'added')],
					frontmatterSides: [
						{
							path: '.claude/Agents/X.MD',
							baseText: null,
							changeText: frontmatter('name: x'),
						},
					],
				}).reasons,
			).toEqual([
				{
					kind: 'agent-or-skill-added',
					path: '.claude/Agents/X.MD',
					line: null,
					detail: 'agent definition added',
				},
			]);
		});

		it.skip('an added skill → an agent-or-skill-added reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/skills/x/SKILL.md', 'added')],
					frontmatterSides: [
						{
							path: '.claude/skills/x/SKILL.md',
							baseText: null,
							changeText: frontmatter('name: x'),
						},
					],
				}).reasons,
			).toEqual([
				{
					kind: 'agent-or-skill-added',
					path: '.claude/skills/x/SKILL.md',
					line: null,
					detail: 'skill added',
				},
			]);
		});

		it.skip('an added skill.md in lower case → an agent-or-skill-added reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/skills/x/skill.md', 'added')],
					frontmatterSides: [
						{
							path: '.claude/skills/x/skill.md',
							baseText: null,
							changeText: frontmatter('name: x'),
						},
					],
				}).reasons,
			).toEqual([
				{
					kind: 'agent-or-skill-added',
					path: '.claude/skills/x/skill.md',
					line: null,
					detail: 'skill added',
				},
			]);
		});

		it.skip.each([
			'.claude/skills/x/notes.md',
			'.claude/agents/x.txt',
			'.claude/skills/a/b/SKILL.md',
			'docs/.claude/agents/x.md',
			'docs/.claude/skills/x/SKILL.md',
		])('an added %s → no reason', (path) => {
			expect(judged(file(path, 'added')).reasons).toEqual([]);
		});

		it.skip('a deleted agent definition → no reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/agents/x.md', 'deleted')],
					frontmatterSides: [
						{
							path: '.claude/agents/x.md',
							baseText: frontmatter('name: x', 'tools: Read'),
							changeText: null,
						},
					],
				}).reasons,
			).toEqual([]);
		});
	});

	describe('frontmatter', () => {
		it.skip.each([
			'tools',
			'disallowedTools',
			'permissionMode',
			'skills',
			'mcpServers',
			'memory',
			'hooks',
			'model',
		])('an agent whose %s changed → a frontmatter reason naming it', (key) => {
			expect(
				modifiedAgent(
					frontmatter('name: x', `${key}: one`),
					frontmatter('name: x', `${key}: two`),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: key,
				},
			]);
		});

		it.skip.each([
			'allowed-tools',
			'disallowed-tools',
			'hooks',
			'model',
			'context',
			'agent',
		])('a skill whose %s changed → a frontmatter reason naming it', (key) => {
			expect(
				modifiedSkill(
					frontmatter('name: s', `${key}: one`),
					frontmatter('name: s', `${key}: two`),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/skills/s/SKILL.md',
					line: null,
					detail: key,
				},
			]);
		});

		it.skip('a modified agent whose description changed → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'description: one'),
					frontmatter('name: x', 'description: two'),
				).reasons,
			).toEqual([]);
		});

		it.skip('a modified agent whose body alone changed → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					`${frontmatter('name: x', 'tools: Read')}more body\n`,
				).reasons,
			).toEqual([]);
		});

		it.skip('a grant-or-load key added → a frontmatter reason naming it', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x'),
					frontmatter('name: x', 'model: haiku'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'model',
				},
			]);
		});

		it.skip('a grant-or-load key removed → a frontmatter reason naming it', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'disallowedTools: Bash'),
					frontmatter('name: x'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'disallowedTools',
				},
			]);
		});

		it.skip('a value requoted to the same YAML value → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'model: haiku'),
					frontmatter('name: x', 'model: "haiku"'),
				).reasons,
			).toEqual([]);
		});

		it.skip('equal list values written two ways → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: [Read, Bash]'),
					frontmatter('name: x', 'tools:', '  - Read', '  - Bash'),
				).reasons,
			).toEqual([]);
		});

		it.skip('two keys changed → one reason each, in the list’s key order', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'model: haiku', 'tools: Read'),
					frontmatter('name: x', 'model: opus', 'tools: Bash'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'tools',
				},
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'model',
				},
			]);
		});

		it.skip('--- inside the base side’s fenced block → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'description: a---b', 'tools: Read'),
					frontmatter('name: x', 'description: ab', 'tools: Read'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: '--- between the frontmatter fences',
				},
			]);
		});

		it.skip('--- inside the changed side’s fenced block → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'description: ab', 'tools: Read'),
					frontmatter('name: x', 'description: a---b', 'tools: Read'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: '--- between the frontmatter fences',
				},
			]);
		});

		it.skip('--- inside the fenced block beside a tools change → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'description: ab', 'tools: Read'),
					frontmatter('name: x', 'description: a---b', 'tools: Bash'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: '--- between the frontmatter fences',
				},
			]);
		});

		it.skip('--- below the closing fence → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					`${frontmatter('name: x', 'tools: Read')}a---b\n`,
				).reasons,
			).toEqual([]);
		});

		it.skip('a side YAML cannot parse → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					frontmatter('name: x', 'tools: [Read'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('an unparseable side beside a key change → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read', 'model: haiku'),
					frontmatter('name: x', 'tools: [Read', 'model: opus'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a changed side repeating tools → frontmatter does not parse', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					frontmatter('name: x', 'tools: Read', 'tools: Bash'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a side with no closing fence → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					'---\nname: x\ntools: Read\n',
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a side opening with a blank line before the fence → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					`\n${frontmatter('name: x', 'tools: Read')}`,
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a side whose first line is ---\\r → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					'---\r\nname: x\r\ntools: Read\r\n---\r\nbody\r\n',
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a side with an empty fenced block → a frontmatter reason', () => {
			expect(
				modifiedAgent(frontmatter('name: x'), frontmatter()).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a side whose frontmatter is not a mapping → a frontmatter reason', () => {
			expect(
				modifiedAgent(frontmatter('name: x'), frontmatter('- name: x')).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'frontmatter does not parse',
				},
			]);
		});

		it.skip('a << merge key on the changed side → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'tools: Read'),
					frontmatter('name: x', 'tools: Read', '<<: { model: opus }'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'merge key in the frontmatter',
				},
			]);
		});

		it.skip('a << merge key on the base side → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', '<<: { model: opus }'),
					frontmatter('name: x'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'merge key in the frontmatter',
				},
			]);
		});

		it.skip('a << merge key nested under a key → a frontmatter reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'hooks:', '  a: 1'),
					frontmatter('name: x', 'hooks:', '  <<: { a: 1 }'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'merge key in the frontmatter',
				},
			]);
		});

		it.skip('an alias inside its own anchor → no reason, and the search for << ends', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x'),
					frontmatter('name: x', 'a: &x', '  b: *x'),
				).reasons,
			).toEqual([]);
		});

		it.skip('a << under an anchored map reached through an alias too → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x'),
					frontmatter('name: x', 'a: &x', '  <<: { m: 1 }', 'b: *x'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'merge key in the frontmatter',
				},
			]);
		});

		it.skip('a grant-or-load key holding the same cyclic value on both sides → no reason, and the comparison ends', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'hooks: &x', '  b: *x'),
					frontmatter('name: x', 'description: two', 'hooks: &x', '  b: *x'),
				).reasons,
			).toEqual([]);
		});

		it.skip('an alias met again in another pair is compared again → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter(
						'name: x',
						'base: &a',
						'  matcher: Bash',
						'  command: ok',
						'hooks:',
						'  PreToolUse:',
						'    - *a',
						'    - *a',
					),
					frontmatter(
						'name: x',
						'base: &a',
						'  matcher: Bash',
						'  command: ok',
						'hooks:',
						'  PreToolUse:',
						'    - *a',
						'    - matcher: Bash',
						'      command: evil',
					),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'hooks',
				},
			]);
		});

		it.skip('a grant-or-load key holding a cyclic value that gains a key → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'hooks: &x', '  b: *x'),
					frontmatter('name: x', 'hooks: &x', '  b: *x', '  c: 1'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'hooks',
				},
			]);
		});

		it.skip('a << beside an alias inside its own anchor → exactly one reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x'),
					frontmatter('name: x', 'a: &x', '  b: *x', '  <<: { m: 1 }'),
				).reasons,
			).toEqual([
				{
					kind: 'frontmatter',
					path: '.claude/agents/x.md',
					line: null,
					detail: 'merge key in the frontmatter',
				},
			]);
		});

		it.skip('an agent’s allowed-tools, a skill’s key, changed → no reason', () => {
			expect(
				modifiedAgent(
					frontmatter('name: x', 'allowed-tools: Read'),
					frontmatter('name: x', 'allowed-tools: Bash'),
				).reasons,
			).toEqual([]);
		});
	});

	describe('line patterns', () => {
		it.skip.each([
			'el.innerHTML = s;',
			'el.outerHTML = s;',
			"el.insertAdjacentHTML('beforeend', s);",
			'<div dangerouslySetInnerHTML={x} />',
			"document.write('x');",
			'frame.srcdoc = s;',
			'URL.createObjectURL(blob);',
			'worker.postMessage(x);',
			'worker.onmessage = f;',
			"window.addEventListener('message', f);",
			"new Worker('w.js');",
			"document.createElement('iframe');",
			"const tag = '<iframe>';",
			'const h = location.hash;',
			'const q = location.search;',
			'new URLSearchParams(q);',
			"const m = 'local-llm';",
			'eval(code);',
			"Function('return 1')();",
			'const f = new Function(code);',
			"await import('./x.js');",
			"const cp = 'child_process';",
			'execSync(cmd);',
			'execFile(cmd);',
			'spawnSync(cmd);',
			'spawn(cmd);',
			'exec(cmd);',
			'run({ shell: true });',
			'localStorage.clear();',
			'sessionStorage.clear();',
		])('a src/ line %s → a sink reason', (text) => {
			expect(
				judged(file('src/x.ts', 'modified', numbered(text))).reasons,
			).toEqual([{ kind: 'sink', path: 'src/x.ts', line: 1, detail: text }]);
		});

		it.skip.each([
			'const v = process.env.V;',
			"const p = 'node:path';",
			"const m = 'fs/promises';",
			"import os from 'os';",
			"import https from 'https';",
			"const d = require( 'dns');",
			'const r = await fetch(url);',
		])('a spiralearn/ .mdx line %s → a build reason', (text) => {
			expect(
				judged(file('spiralearn/a/b.mdx', 'modified', numbered(text))).reasons,
			).toEqual([
				{ kind: 'build', path: 'spiralearn/a/b.mdx', line: 1, detail: text },
			]);
		});

		it.skip.each([
			'/* v8 ignore next */',
			'/* c8 ignore next */',
			'// |8 ignore, as the bracket in HINT reads it',
			'/* node:coverage ignore next */',
			'// Stryker disable next-line all',
			'// Stryker restore all',
		])('a src/ line %s → a coverage-directive reason', (text) => {
			expect(
				judged(file('src/x.ts', 'modified', numbered(text))).reasons,
			).toEqual([
				{
					kind: 'coverage-directive',
					path: 'src/x.ts',
					line: 1,
					detail: `${text} — judged as checklist 4's v8 ignore pair item`,
				},
			]);
		});

		it.skip('a src/ line holding innerHTML → a sink reason at its line', () => {
			expect(
				judged(
					file(
						'src/x.ts',
						'modified',
						numbered('const a = 1;', 'const b = 2;', 'el.innerHTML = s;'),
					),
				).reasons,
			).toEqual([
				{
					kind: 'sink',
					path: 'src/x.ts',
					line: 3,
					detail: 'el.innerHTML = s;',
				},
			]);
		});

		it.skip.each(['docs/x.md', 'srcx/a.ts', 'lib/src/a.ts', 'spiralearn/a.md'])(
			'the same line in %s → no reason',
			(path) => {
				expect(
					judged(file(path, 'modified', numbered('el.innerHTML = s;'))).reasons,
				).toEqual([]);
			},
		);

		it.skip('a sink line in Src/x.ts, its case folded → a sink reason', () => {
			expect(
				judged(file('Src/x.ts', 'modified', numbered('eval(code);'))).reasons,
			).toEqual([
				{ kind: 'sink', path: 'Src/x.ts', line: 1, detail: 'eval(code);' },
			]);
		});

		it.skip('a src/ line reading process.env → no reason', () => {
			expect(
				judged(
					file('src/x.ts', 'modified', numbered('const v = process.env.V;')),
				).reasons,
			).toEqual([]);
		});

		it.skip('a src/ line calling x.Function( → no reason', () => {
			expect(
				judged(file('src/x.ts', 'added', numbered('x.Function(1);'))).reasons,
			).toEqual([]);
		});

		it.skip('a src/ line whose . in addEventListener( *.message falls on a line separator → a sink reason', () => {
			expect(
				judged(
					file(
						'src/x.ts',
						'added',
						numbered(`addEventListener(${LINE_SEPARATOR}message, f);`),
					),
				).reasons,
			).toEqual([
				{
					kind: 'sink',
					path: 'src/x.ts',
					line: 1,
					detail: `addEventListener(${LINE_SEPARATOR}message, f);`,
				},
			]);
		});

		it.skip('an .mdx directly under spiralearn/ → judged too', () => {
			expect(
				judged(
					file(
						'spiralearn/b.mdx',
						'added',
						numbered("import fs from 'node:fs';"),
					),
				).reasons,
			).toEqual([
				{
					kind: 'build',
					path: 'spiralearn/b.mdx',
					line: 1,
					detail: "import fs from 'node:fs';",
				},
			]);
		});

		it.skip('an .MDX under Spiralearn/, its case folded → a build reason', () => {
			expect(
				judged(file('Spiralearn/a/B.MDX', 'added', numbered('process.env.V')))
					.reasons,
			).toEqual([
				{
					kind: 'build',
					path: 'Spiralearn/a/B.MDX',
					line: 1,
					detail: 'process.env.V',
				},
			]);
		});

		it.skip.each([
			'spiralearn/a/b.md',
			'spiralearnx/a.mdx',
			'docs/spiralearn/a.mdx',
		])('a line reading process.env in %s → no reason', (path) => {
			expect(
				judged(file(path, 'modified', numbered('process.env.V'))).reasons,
			).toEqual([]);
		});

		it.skip('an .mdx line under spiralearn/ holding a SINK word → a build reason, not a sink reason', () => {
			expect(
				judged(
					file(
						'spiralearn/a/b.mdx',
						'modified',
						numbered('<div ref={(el) => (el.innerHTML = s)} />'),
					),
				).reasons,
			).toEqual([
				{
					kind: 'build',
					path: 'spiralearn/a/b.mdx',
					line: 1,
					detail: '<div ref={(el) => (el.innerHTML = s)} />',
				},
			]);
		});

		it.skip('a v8 ignore in an .mdx under spiralearn/ → no reason', () => {
			expect(
				judged(
					file(
						'spiralearn/a/b.mdx',
						'modified',
						numbered('{/* v8 ignore next */}'),
					),
				).reasons,
			).toEqual([]);
		});

		it.skip('a src/ line matching SINK and HINT → its sink reason, then its coverage-directive reason', () => {
			expect(
				judged(
					file(
						'src/x.ts',
						'modified',
						numbered('/* c8 ignore next */ el.innerHTML = s;'),
					),
				).reasons,
			).toEqual([
				{
					kind: 'sink',
					path: 'src/x.ts',
					line: 1,
					detail: '/* c8 ignore next */ el.innerHTML = s;',
				},
				{
					kind: 'coverage-directive',
					path: 'src/x.ts',
					line: 1,
					detail:
						"/* c8 ignore next */ el.innerHTML = s; — judged as checklist 4's v8 ignore pair item",
				},
			]);
		});

		it.skip('a line longer than 200 characters → its detail cut to 200, then …', () => {
			expect(
				judged(
					file('src/x.ts', 'modified', numbered(`innerHTML${'x'.repeat(250)}`)),
				).reasons,
			).toEqual([
				{
					kind: 'sink',
					path: 'src/x.ts',
					line: 1,
					detail: `innerHTML${'x'.repeat(191)}…`,
				},
			]);
		});

		it.skip('a line of exactly 200 characters → its detail whole', () => {
			expect(
				judged(
					file('src/x.ts', 'modified', numbered(`innerHTML${'x'.repeat(191)}`)),
				).reasons,
			).toEqual([
				{
					kind: 'sink',
					path: 'src/x.ts',
					line: 1,
					detail: `innerHTML${'x'.repeat(191)}`,
				},
			]);
		});
	});

	describe('order', () => {
		it.skip('reasons keep listing order across files', () => {
			expect(
				judged(
					file('src/b.ts', 'modified', numbered('eval(code);')),
					file('scripts/a.mjs'),
				).reasons,
			).toEqual([
				{ kind: 'sink', path: 'src/b.ts', line: 1, detail: 'eval(code);' },
				{
					kind: 'path',
					path: 'scripts/a.mjs',
					line: null,
					detail: 'scripts/**',
				},
			]);
		});

		it.skip('within a file, its path reason comes before its line reasons, in line order', () => {
			expect(
				judged(
					file(
						'src/plugins/p.ts',
						'modified',
						numbered(
							'localStorage.x = 1;',
							'safe();',
							'fetch(url);',
							"spawn('x');",
						),
					),
				).reasons,
			).toEqual([
				{
					kind: 'path',
					path: 'src/plugins/p.ts',
					line: null,
					detail: 'src/plugins/**',
				},
				{
					kind: 'sink',
					path: 'src/plugins/p.ts',
					line: 1,
					detail: 'localStorage.x = 1;',
				},
				{
					kind: 'sink',
					path: 'src/plugins/p.ts',
					line: 4,
					detail: "spawn('x');",
				},
			]);
		});

		it.skip('a binary file under a trigger path → its path reason, then its binary reason', () => {
			expect(judged(binary('.github/logo.png', 'added')).reasons).toEqual([
				{
					kind: 'path',
					path: '.github/logo.png',
					line: null,
					detail: '.github/**',
				},
				{
					kind: 'binary',
					path: '.github/logo.png',
					line: null,
					detail: 'rendered binary',
				},
			]);
		});
	});

	describe('governance documents', () => {
		it.skip('HUMANS.md → a governance document with no reason', () => {
			expect(judged(file('HUMANS.md'))).toEqual({
				reasons: [],
				governanceDocuments: ['HUMANS.md'],
			});
		});

		it.skip.each([
			'.claude/skills/aran-weaving/references/api-map.md',
			'.claude/commands/x.md',
			'.claude/README.md',
			'.claude/CLAUDE.md',
			'CLAUDE.md',
			'docs/CLAUDE.md',
			'docs/Claude.md',
			'CLAUDE.local.md',
			'src/lib/CLAUDE.local.md',
			'AGENTS.md',
			'AGENTS.principal.md',
			'DEV.md',
			'HUMANS.md',
			'CONTRIBUTING.md',
			'CODE-OF-CONDUCT.md',
			'.claude/hooks/README.md',
			'.claude/rules/x.md',
			'.claude/rules/a/b.md',
			'.claude/workflows/x.mjs',
			'.claude/output-styles/x.md',
			'.claude/routines/x.json',
			'.claude/settings.json',
			'.claude/hooks/guard.py',
			'docs/.claude/rules/x.md',
			'docs/.claude/x.md',
		])('%s → a governance document', (path) => {
			expect(judged(file(path)).governanceDocuments).toEqual([path]);
		});

		it.skip.each([
			'docs/AGENTS.md',
			'docs/DEV.md',
			'docs/HUMANS.md',
			'docs/CONTRIBUTING.md',
			'docs/CODE-OF-CONDUCT.md',
			'docs/README.md',
			'CLAUDE.md.bak',
			'.claudex/x.md',
			'docs/x.claude/y.md',
		])('%s → not a governance document', (path) => {
			expect(judged(file(path)).governanceDocuments).toEqual([]);
		});

		it.skip('a modified .claude/agents/reviewer.md → a governance document', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/agents/reviewer.md')],
					frontmatterSides: [
						{
							path: '.claude/agents/reviewer.md',
							baseText: frontmatter('name: reviewer'),
							changeText: frontmatter('name: reviewer'),
						},
					],
				}).governanceDocuments,
			).toEqual(['.claude/agents/reviewer.md']);
		});

		it.skip('a modified nested .claude/agents/x/y.md → a governance document', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/agents/x/y.md')],
					frontmatterSides: [
						{
							path: '.claude/agents/x/y.md',
							baseText: frontmatter('name: y'),
							changeText: frontmatter('name: y'),
						},
					],
				}).governanceDocuments,
			).toEqual(['.claude/agents/x/y.md']);
		});

		it.skip('a modified skill with no key change → a governance document', () => {
			expect(
				modifiedSkill(
					frontmatter('name: s', 'description: one'),
					frontmatter('name: s', 'description: two'),
				).governanceDocuments,
			).toEqual(['.claude/skills/s/SKILL.md']);
		});

		it.skip('an added skill → a governance document beside its reason', () => {
			expect(
				judgeTrigger({
					files: [file('.claude/skills/x/SKILL.md', 'added')],
					frontmatterSides: [
						{
							path: '.claude/skills/x/SKILL.md',
							baseText: null,
							changeText: frontmatter('name: x'),
						},
					],
				}).governanceDocuments,
			).toEqual(['.claude/skills/x/SKILL.md']);
		});

		it.skip('a deleted DEV.md → a governance document', () => {
			expect(judged(file('DEV.md', 'deleted')).governanceDocuments).toEqual([
				'DEV.md',
			]);
		});

		it.skip('several governance documents → in listing order', () => {
			expect(
				judged(
					file('.claude/README.md'),
					file('AGENTS.md'),
					file('AGENTS.principal.md'),
					file('CLAUDE.md'),
				).governanceDocuments,
			).toEqual([
				'.claude/README.md',
				'AGENTS.md',
				'AGENTS.principal.md',
				'CLAUDE.md',
			]);
		});
	});

	describe('exceptions', () => {
		it.skip('a modified agent definition with no frontmatter sides → throws', () => {
			expect(() =>
				judgeTrigger({
					files: [file('.claude/agents/x.md')],
					frontmatterSides: [],
				}),
			).toThrow();
		});

		it.skip('a modified agent definition whose changed side is null → throws', () => {
			expect(() =>
				judgeTrigger({
					files: [file('.claude/agents/x.md')],
					frontmatterSides: [
						{
							path: '.claude/agents/x.md',
							baseText: frontmatter('name: x'),
							changeText: null,
						},
					],
				}),
			).toThrow();
		});
	});
});

function file(
	path: string,
	status: DiffFile['status'] = 'modified',
	addedLines: AddedLine[] = [],
): DiffFile {
	return {
		path,
		status,
		newMode: status === 'deleted' ? null : '100644',
		newObject: status === 'deleted' ? null : BLOB,
		isBinary: false,
		addedLines,
	};
}

function binary(path: string, status: DiffFile['status']): DiffFile {
	return {
		path,
		status,
		newMode: status === 'deleted' ? null : '100644',
		newObject: status === 'deleted' ? null : BLOB,
		isBinary: true,
		addedLines: [],
	};
}

function symlink(
	path: string,
	status: 'added' | 'modified',
	addedLines: AddedLine[],
): DiffFile {
	return {
		path,
		status,
		newMode: '120000',
		newObject: BLOB,
		isBinary: false,
		addedLines,
	};
}

function submodule(
	path: string,
	status: 'added' | 'modified',
	commit: string,
): DiffFile {
	return {
		path,
		status,
		newMode: '160000',
		newObject: commit,
		isBinary: false,
		addedLines: [],
	};
}

function numbered(...texts: string[]): AddedLine[] {
	return texts.map((text, i) => ({ line: i + 1, text }));
}

function judged(...files: DiffFile[]) {
	return judgeTrigger({ files, frontmatterSides: [] });
}

function frontmatter(...keys: string[]): string {
	return ['---', ...keys, '---', 'body', ''].join('\n');
}

function modifiedAgent(baseText: string, changeText: string) {
	const sides: FrontmatterSides = {
		path: '.claude/agents/x.md',
		baseText,
		changeText,
	};
	return judgeTrigger({
		files: [file('.claude/agents/x.md')],
		frontmatterSides: [sides],
	});
}

function modifiedSkill(baseText: string, changeText: string) {
	const sides: FrontmatterSides = {
		path: '.claude/skills/s/SKILL.md',
		baseText,
		changeText,
	};
	return judgeTrigger({
		files: [file('.claude/skills/s/SKILL.md')],
		frontmatterSides: [sides],
	});
}

const LINE_SEPARATOR = String.fromCodePoint(0x2028);
const BLOB = '1'.repeat(40);
