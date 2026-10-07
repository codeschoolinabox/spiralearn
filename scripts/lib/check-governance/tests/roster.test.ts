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
		it.skip('reports a missing reviewer agent when the corpus holds no agent file', () => {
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
		it.skip('accepts a reviewer whose frontmatter names it and pins no model', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});

		it.skip('accepts a reviewer whose model is inherit', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\nmodel: inherit\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});
	});

	describe('many', () => {
		it.skip('accepts the real agent set, folded description and skills list included', () => {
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

		it.skip('accepts a model pin on an agent other than the reviewer, the reviewer listed last', () => {
			const docs = [
				agentDoc('tdd-worker', "name: tdd-worker\nmodel: sonnet\ntools: '*'"),
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it.skip('reports the reviewer missing when other agent files remain', () => {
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

		it.skip('reports the pin of a reviewer listed after another agent', () => {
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

		it.skip('reports every finding, one per offending file', () => {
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

		it.skip('reports a missing reviewer beside another file’s finding', () => {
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
		it.skip('reports a reviewer that pins a model, at its model line', () => {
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

		it.skip('reports a reviewer pin below a folded description, at the line it sits on', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\ndescription:\n  The merged reviewer —\n  runs its review.\nmodel: sonnet\ntools: Read, Bash',
			);
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({ line: 6 }),
			]);
		});

		it.skip('reports a reviewer whose model key is empty', () => {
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

		it.skip('reports a reviewer model written on the line after its key', () => {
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

		it.skip('reports inherit written on the line after the reviewer model key', () => {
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

		it.skip('reports a frontmatter key with no space after its colon as malformed', () => {
			const reviewer = agentDoc('reviewer', 'name:reviewer\ntools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it.skip('reports an indented line under a reviewer model of inherit as a pin', () => {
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

		it.skip('accepts keys of mixed case, digits, hyphens and underscores', () => {
			const reviewer = agentDoc(
				'reviewer',
				'name: reviewer\npermissionMode: plan\nallowed-tools: Read\ndisallowed_tools2: Write',
			);
			expect(checkRoster([reviewer])).toEqual([]);
		});

		it.skip('reports a quoted inherit as a reviewer pin', () => {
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

		it.skip('reports a frontmatter name differing from the file stem, at the agent file', () => {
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

		it.skip('reports a reviewer file whose name is not reviewer', () => {
			const reviewer = agentDoc('reviewer', 'name: ar-5\ntools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: 2,
					message: expect.stringContaining('ar-5'),
				}),
			]);
		});

		it.skip('ignores a file below the agents directory', () => {
			const docs = [
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
				parseDocument({
					path: '.claude/agents/notes/draft.md',
					content: '---\nname: other\nmodel: opus\n---\n',
				}),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it.skip('reports the reviewer missing when only a nested reviewer file exists', () => {
			const nested = parseDocument({
				path: '.claude/agents/old/reviewer.md',
				content: '---\nname: reviewer\n---\n',
			});
			expect(checkRoster([nested])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});

		it.skip('reports the reviewer missing when only a near-miss stem exists', () => {
			const nearMiss = agentDoc('reviewers', 'name: reviewers\ntools: Read');
			expect(checkRoster([nearMiss])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
				}),
			]);
		});
	});

	describe('interfaces', () => {
		it.skip('ignores DEV.md, dispatch table included', () => {
			const docs = [
				parseDocument({
					path: 'DEV.md',
					content:
						'### Sub-model dispatch\n\n| AR | What | Model |\n| --- | --- | --- |\n| AR-1 (Design) | Drift | `opus` |\n',
				}),
				agentDoc('reviewer', 'name: reviewer\ntools: Read, Bash'),
			];
			expect(checkRoster(docs)).toEqual([]);
		});

		it.skip('ignores a skill’s frontmatter', () => {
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
		it.skip('reports an agent file with no name key as a whole-document finding', () => {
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

		it.skip('reports an agent file whose frontmatter never closes as a whole-document finding', () => {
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

		it.skip('reports an agent file with no frontmatter as a whole-document finding', () => {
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

		it.skip('reports a malformed reviewer file without also reporting it missing', () => {
			const reviewer = agentDoc('reviewer', 'tools: Read, Bash');
			expect(checkRoster([reviewer])).toEqual([
				expect.objectContaining({
					path: '.claude/agents/reviewer.md',
					line: null,
					message: expect.stringContaining('malformed'),
				}),
			]);
		});

		it.skip('reports a quoted frontmatter key as malformed', () => {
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

		it.skip('reports a space before a frontmatter colon as malformed', () => {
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

		it.skip('reports a blank line inside a frontmatter as malformed', () => {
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

		it.skip('reports a repeated model key as malformed', () => {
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

		it.skip('reports a repeated name key as malformed', () => {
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

		it.skip('reports a merge key as malformed', () => {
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

		it.skip('reports a comment line inside a frontmatter as malformed', () => {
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

		it.skip('reports an explicit question-mark key as malformed', () => {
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
	});
});
