import { describe, expect, it } from 'vitest';
import parseDocument from '../parse.mjs';
import checkRoster from '../roster.mjs';

function agentDoc(stem: string, frontmatter: string) {
	return parseDocument({
		path: `.claude/agents/${stem}.md`,
		content: `---\n${frontmatter}\n---\n\n# ${stem}\n`,
	});
}

function byPath(findings: { path: string }[]) {
	return [...findings].sort((a, b) => a.path.localeCompare(b.path));
}

describe('checkRoster', () => {
	describe('zero', () => {
		it('reports a missing reviewer agent when the corpus holds no agent file', () => {
			expect(checkRoster([])).toEqual([
				{
					path: '.claude/agents/reviewer.md',
					line: null,
					check: 'roster',
					severity: 'error',
					message: expect.stringContaining('reviewer'),
				},
			]);
		});
	});

	describe('one', () => {
		it('accepts a reviewer whose frontmatter names it and pins no model', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});

		it('accepts a reviewer whose model is inherit', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});
	});

	describe('many', () => {
		it('accepts the real agent set, folded description and skills list included', () => {
			const docs = [
				agentDoc(
					'reviewer',
					'name: reviewer\ndescription:\n  The merged adversarial reviewer —\n  runs the review its prompt names.\ntools: Read, Bash',
				),
				agentDoc(
					'tdd-worker',
					"name: tdd-worker\ntools: '*'\nskills:\n  - one-shot\n  - conventions\n  - commit",
				),
				agentDoc('harness-probe', 'name: harness-probe\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('accepts a model pin on an agent other than the reviewer, the reviewer listed last', () => {
			const docs = [
				agentDoc('tdd-worker', "name: tdd-worker\nmodel: sonnet\ntools: '*'"),
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('reports the reviewer missing when other agent files remain', () => {
			const docs = [
				agentDoc('tdd-worker', "name: tdd-worker\ntools: '*'"),
				agentDoc('harness-probe', 'name: harness-probe\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports the pin of a reviewer listed after another agent', () => {
			const docs = [
				agentDoc('tdd-worker', "name: tdd-worker\ntools: '*'"),
				agentDoc('reviewer', 'name: reviewer\nmodel: haiku\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports every finding, one per offending file', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\nmodel: opus\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: builder\ntools: '*'"),
			];
			expect(byPath(checkRoster(docs))).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: 2,
				}),
			]);
		});

		it('reports a missing reviewer beside another file’s finding', () => {
			const docs = [agentDoc('tdd-worker', "name: builder\ntools: '*'")];
			expect(byPath(checkRoster(docs))).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: 2,
				}),
			]);
		});
	});

	describe('boundaries', () => {
		it('reports a reviewer that pins a model, at its model line', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				{
					path: '.claude/agents/reviewer.md',
					line: 3,
					check: 'roster',
					severity: 'error',
					message: expect.stringContaining('sonnet'),
				},
			]);
		});

		it('reports a reviewer pin below a folded description, at the line it sits on', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ndescription:\n  The merged reviewer —\n  runs its review.\nmodel: sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({ line: 6 }),
			]);
		});

		it('reports a reviewer whose model key is empty', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel:\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports a reviewer model written on the line after its key', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel:\n  sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports inherit written on the line after the reviewer model key', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel:\n  inherit\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports a frontmatter key with no space after its colon as malformed', () => {
			const reviewer = agentDoc('reviewer', 'name:reviewer\ntools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports an indented line under a reviewer model of inherit as a pin', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\n  opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('names the indented line under a reviewer model of inherit in its message', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\n  opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('"inherit opus"'),
				}),
			]);
		});

		it('names every indented line under an empty reviewer model key in its message', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel:\n  sonnet\n  opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('"sonnet opus"'),
				}),
			]);
		});

		it('accepts keys of mixed case, digits, hyphens and underscores', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\npermissionMode: plan\nallowed-tools: Read\ndisallowed_tools2: Write',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});

		it('reports a quoted inherit as a reviewer pin', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: "inherit"\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports a reviewer model of inherit written two spaces after its colon', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel:  inherit\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('reports a frontmatter name differing from the file stem, at the agent file', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: builder\ntools: '*'"),
			];
			expect(checkRoster(docs)).toEqual([
				{
					path: '.claude/agents/tdd-worker.md',
					line: 2,
					check: 'roster',
					severity: 'error',
					message: expect.stringContaining('builder'),
				},
			]);
		});

		it('reports a reviewer file whose name is not reviewer', () => {
			const reviewer = agentDoc('reviewer', 'name: critic\ntools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 2,
					message: expect.stringContaining('critic'),
				}),
			]);
		});

		it('reports a reviewer name that differs from its stem only in case', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: Reviewer\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 2,
				}),
			]);
		});

		it('reports both a reviewer’s wrong name and its pin', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: critic\nmodel: opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 2,
				}),
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('accepts a thematic break below the closing fence', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/harness-probe.md',
					content:
						'---\nname: harness-probe\ntools: Read\n---\n\n# harness-probe\n\n---\n\nMore text.\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('reports a file below the agents directory as a whole-document error, since it loads', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/notes/draft.md',
					content: '---\nname: other\nmodel: opus\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				{
					path: '.claude/agents/notes/draft.md',
					line: null,
					check: 'roster',
					severity: 'error',
					message: expect.stringContaining('.claude/agents/notes/draft.md'),
				},
			]);
		});

		it('reports the reviewer missing when only a nested reviewer file exists', () => {
			const nested = parseDocument({
				path: '.claude/agents/old/reviewer.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(checkRoster([nested])).toContainEqual(
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			);
		});

		it('reports a nested reviewer file and the reviewer still missing', () => {
			const nested = parseDocument({
				path: '.claude/agents/old/reviewer.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(byPath(checkRoster([nested]))).toEqual([
				expect.objectContaining({
					path: '.claude/agents/old/reviewer.md',
					line: null,
				}),
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a file two folders below the agents directory', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/a/b/c.md',
					content: '---\nname: c\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/a/b/c.md',
					line: null,
				}),
			]);
		});

		it('reports a nested file without judging its frontmatter', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/a/b.md',
					content: 'no frontmatter at all\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/a/b.md',
					line: null,
					message: expect.not.stringContaining('malformed'),
				}),
			]);
		});

		it('reports a nested file whose path ends in another agents directory', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/a/.claude/agents/b.md',
					content: '---\nname: b\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/a/.claude/agents/b.md',
					line: null,
				}),
			]);
		});

		it('reports the reviewer missing when only an agents folder below another directory holds one', () => {
			const elsewhere = parseDocument({
				path: 'scripts/fixtures/.claude/agents/reviewer.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(checkRoster([elsewhere])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports the reviewer missing when only a file in a folder named reviewer.md exists', () => {
			const inFolder = parseDocument({
				path: '.claude/agents/reviewer.md/notes.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(checkRoster([inFolder])).toContainEqual(
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			);
		});

		it('reports a file in a folder named reviewer.md and the reviewer still missing', () => {
			const inFolder = parseDocument({
				path: '.claude/agents/reviewer.md/notes.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(byPath(checkRoster([inFolder]))).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
				expect.objectContaining({
					path: '.claude/agents/reviewer.md/notes.md',
					line: null,
				}),
			]);
		});

		it('reports the reviewer missing when only a near-miss stem exists', () => {
			const nearMiss = agentDoc('reviewers', 'name: reviewers\ntools: Read');
			expect(checkRoster([nearMiss])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a name ending in a no-break space, which the value keeps, as off the shape', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('zz-probe-nbsp', 'name: zz-probe-nbsp\u00a0\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([
				{
					path: '.claude/agents/zz-probe-nbsp.md',
					line: 2,
					check: 'roster',
					severity: 'error',
					message: expect.stringContaining('zz-probe-nbsp'),
				},
			]);
		});

		it('accepts a name followed by trailing spaces and a tab, which the value drops', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer \t \ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('reports a quoted name in a quoted stem, equal but both off the shape', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc("'x'", "name: 'x'\ntools: Read"),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: ".claude/agents/'x'.md",
					line: 2,
				}),
			]);
		});

		it('reports an upper-case name in an upper-case stem, equal but both off the shape', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('ZZ-Upper', 'name: ZZ-Upper\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/ZZ-Upper.md',
					line: 2,
				}),
			]);
		});

		it('reports a file named only .md, whose empty stem is off the shape', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/.md',
					content: '---\nname: x\ntools: Read\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/.md',
					line: 2,
				}),
			]);
		});

		it('reports a name opening with a hyphen in a stem of the same text', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('-x', 'name: -x\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/-x.md',
					line: 2,
				}),
			]);
		});

		it('accepts a name of digits, letters and hyphens equal to its stem', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('0-critic-5', 'name: 0-critic-5\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('reports a name holding an underscore in a stem of the same text, equal but both off the shape', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('a_b', 'name: a_b\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/a_b.md',
					line: 2,
				}),
			]);
		});

		it('names the stem in the message of a name that differs from it', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: builder\ntools: '*'"),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('tdd-worker'),
				}),
			]);
		});

		describe('a well-shaped name differing from its well-shaped stem', () => {
			it.each(['builder', 'tdd-worker', 'the two differ'])(
				'names %s in its message',
				(fragment) => {
					const [found] = checkRoster([
						agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
						agentDoc('tdd-worker', "name: builder\ntools: '*'"),
					]);
					expect(found.message).toContain(fragment);
				},
			);

			it.each(['the name is off the shape', 'the stem is off the shape'])(
				'does not name %s in its message',
				(fragment) => {
					const [found] = checkRoster([
						agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
						agentDoc('tdd-worker', "name: builder\ntools: '*'"),
					]);
					expect(found.message).not.toContain(fragment);
				},
			);
		});

		describe('an upper-case name equal to its stem', () => {
			it.each([
				'ZZ-Upper',
				'the name is off the shape',
				'the stem is off the shape',
			])('names %s in its message', (fragment) => {
				const [found] = checkRoster([
					agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
					agentDoc('ZZ-Upper', 'name: ZZ-Upper\ntools: Read'),
				]);
				expect(found.message).toContain(fragment);
			});

			it('does not name the two differing in its message', () => {
				const [found] = checkRoster([
					agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
					agentDoc('ZZ-Upper', 'name: ZZ-Upper\ntools: Read'),
				]);
				expect(found.message).not.toContain('the two differ');
			});
		});

		it('reports a reviewer model of inherit followed by a no-break space, at its model line', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\u00a0\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 3,
				}),
			]);
		});

		it('accepts a reviewer model of inherit followed by a tab', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\t\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});
	});

	describe('interfaces', () => {
		it('ignores DEV.md, dispatch table included', () => {
			const docs = [
				parseDocument({
					path: 'DEV.md',
					content:
						'### Sub-model dispatch\n\n| Review | What | Model |\n| --- | --- | --- |\n| checklist 1 | Drift | `opus` |\n',
				}),
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('ignores a file under the agents directory that is not a .md file', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/notes.txt',
					content: 'no frontmatter at all\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it('ignores a skill’s frontmatter', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/skills/commit/SKILL.md',
					content: '---\nname: commit\nmodel: opus\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([]);
		});
	});

	describe('exceptions', () => {
		it('reports an agent file with no name key as a whole-document finding', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "tools: '*'"),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: null,
					severity: 'error',
				}),
			]);
		});

		it('reports an agent file holding only an opening fence as malformed', () => {
			const reviewer = parseDocument({
				path: '.claude/agents/reviewer.md',
				content: '---',
			});
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports an agent file whose frontmatter never closes as a whole-document finding', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/harness-probe.md',
					content: '---\nname: harness-probe\n\n# harness-probe\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/harness-probe.md',
					line: null,
				}),
			]);
		});

		it('reports an agent file with no frontmatter as a whole-document finding', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/harness-probe.md',
					content: '# harness-probe\n\n---\nname: harness-probe\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/harness-probe.md',
					line: null,
				}),
			]);
		});

		it('reports a frontmatter opened by four dashes as malformed', () => {
			const reviewer = parseDocument({
				path: '.claude/agents/reviewer.md',
				content: '----\nname: reviewer\ntools: Read, Bash\n---\n\n# reviewer\n',
			});
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a malformed reviewer file without also reporting it missing', () => {
			const reviewer = agentDoc('reviewer', 'tools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
					message: expect.stringContaining('malformed'),
				}),
			]);
		});

		it('reports a quoted frontmatter key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				"name: reviewer\n'model': sonnet\ntools: Read, Bash",
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a space before a frontmatter colon as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel : sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a blank line inside a frontmatter as malformed', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: tdd-worker\n\ntools: '*'"),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: null,
				}),
			]);
		});

		it('reports a whitespace-only line inside a frontmatter as malformed', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: tdd-worker\n  \ntools: '*'"),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: null,
				}),
			]);
		});

		it('reports a whitespace-only line under a key other than name as malformed', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('tdd-worker', "name: tdd-worker\ntools: '*'\n  "),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: null,
				}),
			]);
		});

		it('reports a repeated model key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\nmodel: opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a repeated key other than name or model as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ntools: Read\ntools: Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a dotted frontmatter key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\na.b: x\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a tab after a frontmatter colon as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name:\treviewer\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a frontmatter whose only name key is indented as malformed', () => {
			const reviewer = agentDoc('reviewer', 'description: x\n  name: reviewer');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports an indented line before the first key line as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'  model: opus\nname: reviewer\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it.each([
			['carriage return', '\r'],
			['next-line character', '\u0085'],
			['line separator', '\u2028'],
			['paragraph separator', '\u2029'],
		])(
			'reports a %s that hides a reviewer model key as malformed',
			(_name, lineBreak) => {
				const reviewer = agentDoc(
					'reviewer',
					`name: reviewer\ndescription: x${lineBreak}model: haiku\ntools: Read, Bash`,
				);
				expect(checkRoster([reviewer])).toEqual([
					expect.objectContaining({
						path: '.claude/agents/reviewer.md',
						line: null,
					}),
				]);
			},
		);

		it('reports a carriage return under a folded description that hides a reviewer model key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ndescription: >-\n  The merged reviewer.\rmodel: haiku\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a repeated name key as malformed', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc(
					'tdd-worker',
					"name: tdd-worker\nname: tdd-worker\ntools: '*'",
				),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/tdd-worker.md',
					line: null,
				}),
			]);
		});

		it('reports a merge key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\n<<: {model: sonnet}\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports a comment line inside a frontmatter as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\n# model: opus\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports an explicit question-mark key as malformed', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\n? model\n: sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it('reports an indented line under name, which the harness joins to the name, as malformed', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				agentDoc('x', 'name: x\n  extra\ntools: Read'),
			];
			expect(checkRoster(docs)).toEqual([
				expect.objectContaining({
					path: '.claude/agents/x.md',
					line: null,
					message: expect.stringContaining('malformed'),
				}),
			]);
		});

		it('reports an indented line under the reviewer name as malformed, not as a wrong name', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\n  extra\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		describe('the malformed message names every cause', () => {
			it.each([
				'malformed frontmatter in .claude/agents/reviewer.md',
				'a closed --- block opening the file',
				'no blank line',
				'no indented first line',
				'no line-break character but the newline',
				'a carriage return',
				'U+0085',
				'U+2028',
				'U+2029',
				'no repeated key',
				'no indented line under name:',
				'a plain key: line',
				'one of them name:',
			])('names %s', (cause) => {
				const [found] = checkRoster([
					agentDoc('reviewer', 'tools: Read, Bash'),
				]);
				expect(found.message).toContain(cause);
			});
		});
	});
});
