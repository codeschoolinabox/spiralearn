import { afterEach, describe, expect, it, vi } from 'vitest';
import checkFrontmatter from '../frontmatter.mjs';

describe('checkFrontmatter', () => {
	describe('zero', () => {
		it('an empty corpus raises no finding', () => {
			expect(checkFrontmatter([])).toEqual([]);
		});
	});

	describe('one', () => {
		it('accepts an agent whose name and description are text', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/reviewer.md',
						content:
							'---\nname: reviewer\ndescription: The adversarial reviewer.\ntools: Read, Bash\n---\n\n# reviewer\n',
					},
				]),
			).toEqual([]);
		});

		it('reports a skill with no frontmatter as a whole-document error', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/commit/SKILL.md', content: '# commit\n' },
				]),
			).toEqual([
				{
					path: '.claude/skills/commit/SKILL.md',
					line: null,
					check: 'frontmatter',
					severity: 'error',
					message: expect.stringContaining('frontmatter'),
				},
			]);
		});
	});

	describe('many', () => {
		it('accepts the skills’ real form, a folded description over indented lines', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/phase-0/SKILL.md',
						content:
							'---\nname: phase-0\ndescription:\n  How Phase 0 is done before any code in a module, contract or region being\n  established or reshaped — the README with its glossary, the twin ask and the\n  twin documents it may owe.\n---\n\n# phase-0\n',
					},
				]),
			).toEqual([]);
		});

		it('accepts an agent whose frontmatter lists its skills', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/tdd-worker.md',
						content:
							"---\nname: tdd-worker\ndescription:\n  Owns one function's one-shot cluster.\ntools: '*'\nskills:\n  - one-shot\n  - conventions\n---\n",
					},
				]),
			).toEqual([]);
		});

		it('reports each offending document, in corpus order', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/b/SKILL.md', content: '# b\n' },
					{
						path: '.claude/agents/ok.md',
						content: '---\nname: ok\ndescription: Fine.\n---\n',
					},
					{
						path: '.claude/agents/a.md',
						content: '---\nname: 3\ndescription: A.\n---\n',
					},
				]).map((found) => found.path),
			).toEqual(['.claude/skills/b/SKILL.md', '.claude/agents/a.md']);
		});
	});

	describe('boundaries', () => {
		it('reports a --- inside a description line, before tools:, at that line', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/zz-probe-dash.md',
						content:
							'---\nname: zz-probe-dash\ndescription: Probe fixture dash a---b\ntools: Read\nmodel: haiku\n---\n',
					},
				]),
			).toEqual([
				{
					path: '.claude/agents/zz-probe-dash.md',
					line: 3,
					check: 'frontmatter',
					severity: 'error',
					message: expect.stringContaining('---'),
				},
			]);
		});

		it('reports a --- on an indented line of a folded description, at that line', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content:
							'---\nname: x\ndescription:\n  a rule\n  --- then more\n---\n',
					},
				]),
			).toEqual([expect.objectContaining({ line: 5 })]);
		});

		it('accepts a --- in the body below the closing fence', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content:
							'---\nname: x\ndescription: X.\n---\n\n# x\n\n---\n\nMore.\n',
					},
				]),
			).toEqual([]);
		});

		it('reads the raw text, so a code fence inside the frontmatter is still frontmatter', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: |\n  ```\n  a---b\n  ```\n---\n',
					},
				]),
			).toEqual([expect.objectContaining({ line: 5 })]);
		});

		it('reports a skill whose frontmatter never closes as a whole-document error', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content: '---\nname: x\ndescription: X.\n\n# x\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					path: '.claude/skills/x/SKILL.md',
					line: null,
				}),
			]);
		});

		it('reports a skill whose frontmatter opens below the first line as having none', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content: '\n---\nname: x\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					path: '.claude/skills/x/SKILL.md',
					line: null,
				}),
			]);
		});

		it('judges an agent definition in a folder below the agents directory', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/a/b.md',
						content: '---\nname: b\ndescription: 7\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ path: '.claude/agents/a/b.md', line: null }),
			]);
		});

		it('leaves an agent definition with no frontmatter to the roster', () => {
			expect(
				checkFrontmatter([{ path: '.claude/agents/x.md', content: '# x\n' }]),
			).toEqual([]);
		});
	});

	describe('interfaces', () => {
		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('a tag YAML cannot resolve writes no warning, so no raw file text reaches stderr', () => {
			const emitWarning = vi.spyOn(process, 'emitWarning');
			checkFrontmatter([
				{
					path: '.claude/agents/x.md',
					content: '---\nname: !foo x\ndescription: X.\n---\n',
				},
			]);
			expect(emitWarning).not.toHaveBeenCalled();
		});

		it('a tag YAML cannot resolve is no finding when the name still parses to text', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname: !foo x\ndescription: X.\n---\n',
					},
				]),
			).toEqual([]);
		});

		it('does not judge a document beside a skill', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/phase-0/twins.md', content: '# Twins\n' },
				]),
			).toEqual([]);
		});

		it('does not judge a skill file nested deeper than one folder', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/a/b/SKILL.md', content: '# b\n' },
				]),
			).toEqual([]);
		});

		it('does not judge the .claude README', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/README.md', content: '# Claude\n' },
				]),
			).toEqual([]);
		});

		it('does not judge a root document holding a frontmatter that does not parse', () => {
			expect(
				checkFrontmatter([
					{ path: 'DEV.md', content: '---\nname: [unclosed\n---\n' },
				]),
			).toEqual([]);
		});

		it('does not judge a file under the agents directory that is not markdown', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/notes.txt',
						content: '---\nname: 3\ndescription: X.\n---\n',
					},
				]),
			).toEqual([]);
		});

		it('does not judge a skills path below another folder', () => {
			expect(
				checkFrontmatter([
					{ path: 'scripts/.claude/skills/x/SKILL.md', content: '# x\n' },
				]),
			).toEqual([]);
		});

		it('does not judge a file whose name only begins with SKILL.md', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/x/SKILL.mdx', content: '# x\n' },
				]),
			).toEqual([]);
		});
	});

	describe('exceptions', () => {
		it('reports a block the YAML reader cannot parse as a whole-document error', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname: [unclosed\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				{
					path: '.claude/agents/x.md',
					line: null,
					check: 'frontmatter',
					severity: 'error',
					message: expect.stringContaining('parse'),
				},
			]);
		});

		it('reports a repeated key, which the YAML reader refuses, as a block that does not parse', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content: '---\nname: x\nname: y\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					line: null,
					message: expect.stringContaining('parse'),
				}),
			]);
		});

		it('reports a name that parses to a number', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname: 3\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					line: null,
					message: expect.stringContaining('name'),
				}),
			]);
		});

		it('reports a description key with nothing after it, which parses to null', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content: '---\nname: x\ndescription:\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					line: null,
					message: expect.stringContaining('description'),
				}),
			]);
		});

		it('reports a missing description', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/agents/x.md', content: '---\nname: x\n---\n' },
				]),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('description'),
				}),
			]);
		});

		it('reports a name that parses to a list', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname:\n  - x\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('name') }),
			]);
		});

		it('reports both the name and the description of an empty frontmatter', () => {
			expect(
				checkFrontmatter([
					{ path: '.claude/skills/x/SKILL.md', content: '---\n---\n' },
				]),
			).toHaveLength(2);
		});

		it('reports a block that parses to text rather than keys, name and description both', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\njust some words\n---\n',
					},
				]),
			).toHaveLength(2);
		});

		it('reports the --- line and the name of a frontmatter cut by it', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\ndescription: a---b\nname: 3\n---\n',
					},
				]).map((found) => found.line),
			).toEqual([2, null]);
		});

		it('reports two --- lines in line order', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: a---b\ntools: Read---Bash\n---\n',
					},
				]).map((found) => found.line),
			).toEqual([3, 4]);
		});

		it('reports a --- line and, after it, the block’s parse error', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\ndescription: a---b\nname: [unclosed\n---\n',
					},
				]).map((found) => found.line),
			).toEqual([2, null]);
		});

		it('reports the name before the description when neither is text', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\ndescription: 7\nname: 3\n---\n',
					},
				]).map((found) => found.message.includes('description')),
			).toEqual([false, true]);
		});

		it('names the parser’s reason, the first line of its message', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content: '---\nname: x\nname: y\ndescription: X.\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('Map keys must be unique'),
				}),
			]);
		});

		it('reports a block whose aliases pass the default limit of 100 as one that does not parse', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: [
							'---',
							'name: x',
							'description: X.',
							'a: &a [x, x, x, x, x, x, x, x, x, x]',
							'b: &b [*a, *a, *a, *a, *a, *a, *a, *a, *a, *a]',
							'c: &c [*b, *b, *b, *b, *b, *b, *b, *b, *b, *b]',
							'd: &d [*c, *c, *c, *c, *c, *c, *c, *c, *c, *c]',
							'e: [*d, *d, *d, *d, *d, *d, *d, *d, *d, *d]',
							'---',
							'',
						].join('\n'),
					},
				]),
			).toEqual([
				{
					path: '.claude/agents/x.md',
					line: null,
					check: 'frontmatter',
					severity: 'error',
					message: expect.stringContaining('Excessive alias count'),
				},
			]);
		});

		it('reports a << merge key, which YAML readers merge or not, as a whole-document error', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname: x\ndescription: X.\n<<: {model: haiku}\n---\n',
					},
				]),
			).toEqual([
				{
					path: '.claude/agents/x.md',
					line: null,
					check: 'frontmatter',
					severity: 'error',
					message: expect.stringContaining('<<'),
				},
			]);
		});

		it('reports a quoted << key nested under another key', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/skills/x/SKILL.md',
						content:
							'---\nname: x\ndescription: X.\nhooks:\n  "<<": {model: haiku}\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});

		it('a map that contains itself through an alias raises no finding and ends', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content: '---\nname: x\ndescription: X.\na: &x\n  b: *x\n---\n',
					},
				]),
			).toEqual([]);
		});

		it('a << under an anchored map reached from two places is reported once', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: X.\nbase: &b\n  <<: {model: haiku}\nother: *b\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});

		it('a << beside an alias inside its own anchor is still found, and reported once', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: X.\na: &x\n  b: *x\n  <<: { m: 1 }\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});

		it('reports a << key inside an ordered map, which parses to a Map', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: X.\nhooks: !!omap\n  - "<<": {model: haiku}\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});

		it('reports a << key in a mapping that is a key of an ordered map', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: X.\nhooks: !!omap\n  - ? {"<<": 1}\n    : v\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});

		it('reports a << key in a mapping inside a set, which parses to a Set', () => {
			expect(
				checkFrontmatter([
					{
						path: '.claude/agents/x.md',
						content:
							'---\nname: x\ndescription: X.\nhooks: !!set\n  ? {"<<": 1}\n---\n',
					},
				]),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('<<') }),
			]);
		});
	});
});
