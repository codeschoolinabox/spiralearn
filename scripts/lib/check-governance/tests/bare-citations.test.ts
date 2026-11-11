import { describe, expect, it } from 'vitest';
import checkBareCitations from '../bare-citations.mjs';
import parseDocument from '../parse.mjs';

function headings(path: string, texts: string[]) {
	return parseDocument({
		path,
		content: texts.map((text) => `## ${text}\n\nBody.\n`).join('\n'),
	});
}

describe('checkBareCitations', () => {
	describe('zero', () => {
		it('no citation raises no finding', () => {
			expect(
				checkBareCitations([], [headings('HUMANS.md', ['Verification'])]),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a citation naming a heading of the cited corpus file raises no finding', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Verification',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Governance rationale', 'Verification'])],
				),
			).toEqual([]);
		});

		it('a cited corpus file with no such heading is an error at the citation', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Nonexistent',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Verification'])],
				),
			).toEqual([
				{
					path: 'CLAUDE.md',
					line: 4,
					check: 'bare-citations',
					severity: 'error',
					message: expect.stringContaining('Nonexistent'),
				},
			]);
		});
	});

	describe('many', () => {
		it('each citation is judged on its own, findings in the citations’ order', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 9,
							citedText: 'Missing two',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
						{
							path: 'CLAUDE.md',
							line: 2,
							citedText: 'Verification',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
						{
							path: 'CLAUDE.md',
							line: 3,
							citedText: 'Missing one',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Verification'])],
				).map((found) => found.line),
			).toEqual([9, 3]);
		});
	});

	describe('boundaries — the heading cut where a cited text would end', () => {
		it('a heading cut at its colon names a cited text that runs on past it', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'HUMANS.md',
							line: 1487,
							citedText: 'Phase 1 with its step 9 and step 12',
							citedPath: 'DEV.md',
							citedBy: 'reference',
						},
					],
					[headings('DEV.md', ['Phase 1: TDD Implementation'])],
				),
			).toEqual([]);
		});

		it('a numbered heading cut at its full stop names a cited text opening with the number', () => {
			expect(
				checkBareCitations(
					[
						{
							path: '.claude/skills/commit/SKILL.md',
							line: 2,
							citedText: '0.2 puts it',
							citedPath: '.claude/skills/phase-0/SKILL.md',
							citedBy: 'reference',
						},
					],
					[
						headings('.claude/skills/phase-0/SKILL.md', [
							'0.2. The twin — and the twin ask that settles whether one is owed',
						]),
					],
				),
			).toEqual([]);
		});

		it('a heading of one number and a full stop names the bare number', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'DEV.md',
							line: 7,
							citedText: '4',
							citedPath: '.claude/skills/handoff/SKILL.md',
							citedBy: 'reference',
						},
					],
					[
						headings('.claude/skills/handoff/SKILL.md', [
							'4. Hand the swap to the human — an agent never hands itself off',
						]),
					],
				),
			).toEqual([]);
		});

		it('a heading cut to nothing names no cited text', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Draft notes',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['(draft) notes'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('a heading cut to nothing names no cited text, even one opening with punctuation', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: '--migration mode',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['(legacy) flags'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('a heading cut before a space and a parenthesis is trimmed, naming a cited text that runs on', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Sourced claims for plans',
							citedPath: 'DEV.md',
							citedBy: 'reference',
						},
					],
					[headings('DEV.md', ['Sourced claims (the tags)'])],
				),
			).toEqual([]);
		});

		it('a numbered heading cut at its full stop names a cited text running on past the number', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'DEV.md',
							line: 7,
							citedText: '4 hands it over',
							citedPath: '.claude/skills/handoff/SKILL.md',
							citedBy: 'reference',
						},
					],
					[
						headings('.claude/skills/handoff/SKILL.md', [
							'4. Hand the swap to the human',
						]),
					],
				),
			).toEqual([]);
		});

		it('a full stop with no digit before it cuts the heading even with a digit after it', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Node v and later',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Node v.22 support'])],
				),
			).toEqual([]);
		});
	});

	describe('boundaries — matching', () => {
		it('a cited text that starts with a heading at a word boundary is named by it, a › sub-section included', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Governance rationale › phase-0',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Governance rationale'])],
				),
			).toEqual([]);
		});

		it('a cited text running on into the sentence is named by the heading it opens with', () => {
			expect(
				checkBareCitations(
					[
						{
							path: '.claude/agents/reviewer.md',
							line: 27,
							citedText: 'Adversarial Review Protocol — skip-resistance rule',
							citedPath: '.claude/skills/adversarial-review/SKILL.md',
							citedBy: 'reference',
						},
					],
					[
						headings('.claude/skills/adversarial-review/SKILL.md', [
							'Adversarial Review Protocol',
						]),
					],
				),
			).toEqual([]);
		});

		it('a heading that starts with the cited text inside a word does not name it', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Phase',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Phases'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('a cited text that starts with a heading inside a number is not named by it', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Phase 1',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Phase 10'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('backticks in the heading are stripped before matching', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'The ddd dial',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['The `ddd` dial'])],
				),
			).toEqual([]);
		});

		it('backticks in the cited text are stripped before matching', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'The `ddd` dial',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['The ddd dial'])],
				),
			).toEqual([]);
		});

		it('emphasis in the heading is stripped before matching', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Bold rule',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['**Bold** rule'])],
				),
			).toEqual([]);
		});

		it('runs of whitespace match one space', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Orchestrated   delegation',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Orchestrated delegation'])],
				),
			).toEqual([]);
		});

		it('case counts', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'orchestrated delegation',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Orchestrated delegation'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('a cited corpus file with no heading at all is an error', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 1,
							citedText: 'Verification',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[parseDocument({ path: 'HUMANS.md', content: 'No headings.\n' })],
				).map((found) => found.severity),
			).toEqual(['error']);
		});
	});

	describe('interfaces — who chose the cited file', () => {
		it('the citing file named explicitly, naming none of its headings, is an error', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'DEV.md',
							line: 5,
							citedText: 'Nonexistent',
							citedPath: 'DEV.md',
							citedBy: 'reference',
						},
					],
					[headings('DEV.md', ['Verification'])],
				).map((found) => found.severity),
			).toEqual(['error']);
		});

		it('the citing file as the fallback, naming none of its headings, is an advisory', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: '6 adds the duties',
							citedPath: 'CLAUDE.md',
							citedBy: 'fallback',
						},
					],
					[headings('CLAUDE.md', ['1. Launch'])],
				),
			).toEqual([
				{
					path: 'CLAUDE.md',
					line: 4,
					check: 'bare-citations',
					severity: 'advisory',
					message: expect.stringContaining('6 adds the duties'),
				},
			]);
		});

		it('the citing file as the fallback, naming one of its headings, raises no finding', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: '0.2 puts it',
							citedPath: 'CLAUDE.md',
							citedBy: 'fallback',
						},
					],
					[headings('CLAUDE.md', ['0.2. The twin'])],
				),
			).toEqual([]);
		});

		it('an undetermined cited file is an advisory', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Orchestrated delegation',
							citedPath: null,
							citedBy: 'reference',
						},
					],
					[headings('AGENTS.md', ['Orchestrated delegation'])],
				),
			).toEqual([
				{
					path: 'CLAUDE.md',
					line: 4,
					check: 'bare-citations',
					severity: 'advisory',
					message: expect.stringContaining('Orchestrated delegation'),
				},
			]);
		});

		it('the advisory for an undetermined cited file names no cited file', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Orchestrated delegation',
							citedPath: null,
							citedBy: 'reference',
						},
					],
					[headings('AGENTS.md', ['Orchestrated delegation'])],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.not.stringContaining('null'),
				}),
			]);
		});

		it('a cited file outside the corpus is an advisory naming it', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Boundary',
							citedPath: 'src/lib/x/README.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Verification'])],
				),
			).toEqual([
				expect.objectContaining({
					severity: 'advisory',
					message: expect.stringContaining('src/lib/x/README.md'),
				}),
			]);
		});

		it('the error message names the cited file', () => {
			expect(
				checkBareCitations(
					[
						{
							path: 'CLAUDE.md',
							line: 4,
							citedText: 'Nonexistent',
							citedPath: 'HUMANS.md',
							citedBy: 'reference',
						},
					],
					[headings('HUMANS.md', ['Verification'])],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('HUMANS.md'),
				}),
			]);
		});
	});
});
