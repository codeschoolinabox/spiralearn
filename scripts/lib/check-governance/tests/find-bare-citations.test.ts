import { describe, expect, it } from 'vitest';
import findBareCitations from '../find-bare-citations.mjs';
import parseDocument from '../parse.mjs';

function doc(path: string, lines: string[]) {
	return parseDocument({ path, content: `${lines.join('\n')}\n` });
}

function heading(path: string) {
	return parseDocument({ path, content: '# A heading\n' });
}

describe('findBareCitations', () => {
	describe('zero', () => {
		it('an empty corpus holds no citation', () => {
			expect(findBareCitations([], {})).toEqual([]);
		});

		it('a document with a citation and no changed line holds none', () => {
			expect(
				findBareCitations(
					[doc('DEV.md', ['See HUMANS.md § Verification.'])],
					{},
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a backticked path before § cites that path, the cited text wrapped onto the next line', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/agents/reviewer.md', [
							'1. `.claude/skills/adversarial-review/SKILL.md` § Adversarial Review Protocol —',
							'   skip-resistance rule, agent prompt structure, verdict definitions, resolution',
							'   rules.',
						]),
						heading('.claude/skills/adversarial-review/SKILL.md'),
					],
					{ '.claude/agents/reviewer.md': [1] },
				),
			).toEqual([
				{
					path: '.claude/agents/reviewer.md',
					line: 1,
					citedText: 'Adversarial Review Protocol — skip-resistance rule',
					citedPath: '.claude/skills/adversarial-review/SKILL.md',
					citedBy: 'reference',
				},
			]);
		});

		it('a bare README directly before § cites the README beside the citing file', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/hooks/DOCS.md', [
							'  The threat model is agent momentum, not malice (README § Threat model);',
						]),
						heading('.claude/hooks/README.md'),
						heading('README.md'),
					],
					{ '.claude/hooks/DOCS.md': [1] },
				),
			).toEqual([
				{
					path: '.claude/hooks/DOCS.md',
					line: 1,
					citedText: 'Threat model',
					citedPath: '.claude/hooks/README.md',
					citedBy: 'reference',
				},
			]);
		});
	});

	describe('many', () => {
		it('two citations in one paragraph, one wrapped, both after a plural possessive, are undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/fanout/SKILL.md', [
							"Run the orchestrated delegation fan-out per the AGENTS files' § Orchestrated",
							'delegation — this skill is the launch checklist, not a replacement for that',
							"section; § 6 adds the orchestrator's duties through the wave.",
						]),
						heading('AGENTS.md'),
					],
					{ '.claude/skills/fanout/SKILL.md': [1, 2, 3] },
				),
			).toEqual([
				{
					path: '.claude/skills/fanout/SKILL.md',
					line: 1,
					citedText:
						'Orchestrated delegation — this skill is the launch checklist',
					citedPath: null,
					citedBy: 'reference',
				},
				{
					path: '.claude/skills/fanout/SKILL.md',
					line: 3,
					citedText: "6 adds the orchestrator's duties through the wave",
					citedPath: null,
					citedBy: 'reference',
				},
			]);
		});

		it('three citations after its, each ending at the next §, the one in a link skipped', () => {
			expect(
				findBareCitations(
					[
						doc('DEV.md', [
							'When you dispatch a security review, read its § When it runs, § Built-in review',
							'commands and § Fixes and record yourself',
							"([the skill's § Security review](./.claude/skills/adversarial-review/SKILL.md#security-review)).",
						]),
						heading('.claude/skills/adversarial-review/SKILL.md'),
					],
					{ 'DEV.md': [1, 2, 3] },
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 1,
					citedText: 'When it runs',
					citedPath: null,
					citedBy: 'reference',
				},
				{
					path: 'DEV.md',
					line: 1,
					citedText: 'Built-in review commands and',
					citedPath: null,
					citedBy: 'reference',
				},
				{
					path: 'DEV.md',
					line: 2,
					citedText: 'Fixes and record yourself',
					citedPath: null,
					citedBy: 'reference',
				},
			]);
		});

		it('citations come in document order, then line order', () => {
			expect(
				findBareCitations(
					[doc('B.md', ['§ Two.', '', '§ Three.']), doc('A.md', ['§ One.'])],
					{ 'A.md': [1], 'B.md': [1, 3] },
				).map((citation) => citation.citedText),
			).toEqual(['Two', 'Three', 'One']);
		});

		it('two citations on one line come left to right', () => {
			expect(
				findBareCitations([doc('A.md', ['See § One; and § Two.'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['One', 'Two']);
		});
	});

	describe('boundaries — the cited file', () => {
		it('a plural possessive before § leaves the file undetermined, an AGENTS word before it notwithstanding', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/agents/tdd-worker.md', [
							'discover this agent via the AGENTS files’ § Orchestrated delegation.',
						]),
						heading('AGENTS.md'),
					],
					{ '.claude/agents/tdd-worker.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([null]);
		});

		it('a possessive with no file named before it leaves the file undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/agents/reviewer.md', [
							"2. The same skill's section for your review — for the security review that",
							'   is § Security review: its level, and the threat models.',
						]),
					],
					{ '.claude/agents/reviewer.md': [2] },
				),
			).toEqual([
				{
					path: '.claude/agents/reviewer.md',
					line: 2,
					citedText: 'Security review',
					citedPath: null,
					citedBy: 'reference',
				},
			]);
		});

		it('its between a file reference and § leaves the file undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Read HUMANS.md and its § Verification.']),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([null]);
		});

		it('a README word not directly before § is no reference, so a backticked path before it is cited', () => {
			expect(
				findBareCitations(
					[
						doc('DEV.md', [
							'- **End-state docs** (`README.md`, `DOCS.md`, `types.ts` per module directory; a',
							'  container directory carries the README alone — § Directory Documentation',
							'  Convention): describe the **intended end state** of the package/module. What',
						]),
						heading('README.md'),
					],
					{ 'DEV.md': [2] },
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 2,
					citedText: 'Directory Documentation Convention',
					citedPath: 'DOCS.md',
					citedBy: 'reference',
				},
			]);
		});

		it('the package README’s directly before § names some other README, so the file is undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('DEV.md', [
							"The package's regions are `contracts/`, `lenses/`, `languages/<id>/` (one per",
							'language — `js`, `scm`), `orchestrate/`, the generic shelf `lib/` (the layout',
							"the package README's § The shape of the package and the container READMEs state)",
							"and the package's shared-component shelf `components/`, a region before its",
							'first member.',
						]),
						heading('README.md'),
					],
					{ 'DEV.md': [3] },
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 3,
					citedText: 'The shape of the package and the container READMEs state',
					citedPath: null,
					citedBy: 'reference',
				},
			]);
		});

		it('README’s directly before § cites the README beside the citing file', () => {
			expect(
				findBareCitations(
					[
						doc('scripts/DOCS.md', ["Its words are README's § Glossary."]),
						heading('scripts/README.md'),
					],
					{ 'scripts/DOCS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['scripts/README.md']);
		});

		it('the README directly before § cites the README', () => {
			expect(
				findBareCitations(
					[
						doc('scripts/DOCS.md', ['The words are in the README § Glossary.']),
						heading('scripts/README.md'),
					],
					{ 'scripts/DOCS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['scripts/README.md']);
		});

		it('a skill named in a code span before a possessive cites that skill', () => {
			expect(
				findBareCitations(
					[
						doc('HUMANS.md', [
							"In the `phase-0` skill's § 0.2 is the twin ask; see the `phase-0` skill's § 0.3.",
						]),
						heading('.claude/skills/phase-0/SKILL.md'),
					],
					{ 'HUMANS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([
				'.claude/skills/phase-0/SKILL.md',
				'.claude/skills/phase-0/SKILL.md',
			]);
		});

		it('a skill named alone in a code span cites that skill', () => {
			expect(
				findBareCitations(
					[
						doc('DEV.md', ['The body follows `commit` § Messages and bodies.']),
						heading('.claude/skills/commit/SKILL.md'),
					],
					{ 'DEV.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['.claude/skills/commit/SKILL.md']);
		});

		it('a code span naming no skill in the corpus is not a file reference', () => {
			expect(
				findBareCitations([doc('DEV.md', ['The `foo` value is § Settings.'])], {
					'DEV.md': [1],
				}).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a sentence naming no file and no possessive falls back on the citing file, its cited text keeping a dot between digits', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/phase-0/SKILL.md', [
							'- the twin ask',
							'  ([§ 0.2](#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)): on',
							"  path A as § 0.2 puts it; on path B with the module's standing `twin-doc` value",
						]),
					],
					{ '.claude/skills/phase-0/SKILL.md': [1, 2, 3] },
				),
			).toEqual([
				{
					path: '.claude/skills/phase-0/SKILL.md',
					line: 3,
					citedText: '0.2 puts it',
					citedPath: '.claude/skills/phase-0/SKILL.md',
					citedBy: 'fallback',
				},
			]);
		});

		it('the citing file named explicitly is a reference, not the fallback', () => {
			expect(
				findBareCitations([doc('DEV.md', ['As DEV.md § Verification says.'])], {
					'DEV.md': [1],
				}),
			).toEqual([
				{
					path: 'DEV.md',
					line: 1,
					citedText: 'Verification says',
					citedPath: 'DEV.md',
					citedBy: 'reference',
				},
			]);
		});

		it('a bare path resolves from the root when it is not beside the citing file, the › kept in the cited text', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/phase-0/SKILL.md', [
							'Why that is right is argued in HUMANS.md § Governance rationale › phase-0.',
						]),
						heading('HUMANS.md'),
					],
					{ '.claude/skills/phase-0/SKILL.md': [1] },
				),
			).toEqual([
				{
					path: '.claude/skills/phase-0/SKILL.md',
					line: 1,
					citedText: 'Governance rationale › phase-0',
					citedPath: 'HUMANS.md',
					citedBy: 'reference',
				},
			]);
		});

		it('a path with a possessive s after it cites that path', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ["As DEV.md's § Verification says."]),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['DEV.md']);
		});

		it('a ../ path resolves from the citing file’s folder', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/phase-0/twins.md', [
							'See `../commit/SKILL.md` § The settings line.',
						]),
						heading('.claude/skills/commit/SKILL.md'),
					],
					{ '.claude/skills/phase-0/twins.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['.claude/skills/commit/SKILL.md']);
		});

		it('a cited path outside the corpus is cited as written', () => {
			expect(
				findBareCitations(
					[doc('DEV.md', ['The shelf is `src/lib/x/README.md` § Boundary.'])],
					{ 'DEV.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['src/lib/x/README.md']);
		});

		it('a cited path opening with ./ outside the corpus is resolved from the citing file', () => {
			expect(
				findBareCitations(
					[doc('scripts/README.md', ['See `./lib/x/README.md` § Boundary.'])],
					{ 'scripts/README.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['scripts/lib/x/README.md']);
		});

		it('the nearest of two file references is cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', [
							'Both DEV.md and HUMANS.md § Verification say so.',
						]),
						heading('DEV.md'),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['HUMANS.md']);
		});

		it('a file named in an earlier sentence ending in a full stop is not cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', [
							'Read DEV.md first. The rule is § Verification.',
						]),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a file named in an earlier sentence ending in a question mark is not cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Is it DEV.md? The rule is § Verification.']),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a file named in an earlier sentence ending in an exclamation mark is not cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Read DEV.md! The rule is § Verification.']),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a README inside a longer word is not a file reference', () => {
			expect(
				findBareCitations(
					[doc('DEV.md', ['The READMEs § Glossary.']), heading('README.md')],
					{ 'DEV.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a file named only inside a link is not read', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', [
							'See [DEV.md](./DEV.md) and the rule at § Verification.',
						]),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a file named only in a code span inside a link is not read', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', [
							'See [`DEV.md`](./DEV.md) and the rule at § Verification.',
						]),
						heading('DEV.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a file reference directly against the § is in its sentence', () => {
			expect(
				findBareCitations(
					[doc('CLAUDE.md', ['See DEV.md§ Verification.']), heading('DEV.md')],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['DEV.md']);
		});

		it('the nearer of a backticked path and a bare path after it is cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', [
							'Both `DEV.md` and HUMANS.md § Verification say so.',
						]),
						heading('DEV.md'),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['HUMANS.md']);
		});

		it('its after a file reference and a comma leaves the file undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Read HUMANS.md, its § Verification.']),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([null]);
		});

		it('a ./ path beside no corpus file resolves from the root', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/phase-0/SKILL.md', [
							'See `./HUMANS.md` § Verification.',
						]),
						heading('HUMANS.md'),
					],
					{ '.claude/skills/phase-0/SKILL.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['HUMANS.md']);
		});

		it('a cited path outside the corpus with a ../ inside it, not opening with one, is cited as written', () => {
			expect(
				findBareCitations(
					[
						doc('scripts/README.md', ['See `lib/../x/README.md` § Boundary.']),
						heading('scripts/README.md'),
					],
					{ 'scripts/README.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['lib/../x/README.md']);
		});

		it('a code span holding more than a *.md token is not a file reference', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Run `HUMANS.md --check` and § Verification.']),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a code span whose text only ends in a *.md token is not a file reference', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['Run `see HUMANS.md` and § Verification.']),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedBy),
			).toEqual(['fallback']);
		});

		it('a skill named in a code span before a longer word ending in s’ leaves the file undetermined', () => {
			expect(
				findBareCitations(
					[
						doc('HUMANS.md', [
							"See the `commit` and `one-shot` skills' § Reports.",
						]),
						heading('.claude/skills/commit/SKILL.md'),
						heading('.claude/skills/one-shot/SKILL.md'),
					],
					{ 'HUMANS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([null]);
		});

		it('a README word with a backticked path between it and § is no reference, so the path is cited', () => {
			expect(
				findBareCitations(
					[
						doc('CLAUDE.md', ['See README `HUMANS.md` § Verification.']),
						heading('README.md'),
						heading('HUMANS.md'),
					],
					{ 'CLAUDE.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['HUMANS.md']);
		});

		it('a README word two spaces before § still stands directly before it', () => {
			expect(
				findBareCitations(
					[
						doc('scripts/DOCS.md', ['Its words are README  § Glossary.']),
						heading('scripts/README.md'),
					],
					{ 'scripts/DOCS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['scripts/README.md']);
		});

		it('a README after the and two other words cites the README', () => {
			expect(
				findBareCitations(
					[
						doc('scripts/DOCS.md', ['Read the rules in README § Glossary.']),
						heading('scripts/README.md'),
					],
					{ 'scripts/DOCS.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual(['scripts/README.md']);
		});

		it('the and another word spaced more widely before README still name some other README', () => {
			expect(
				findBareCitations(
					[
						doc('DEV.md', ['Read the  package  README § Glossary.']),
						heading('README.md'),
					],
					{ 'DEV.md': [1] },
				).map((citation) => citation.citedPath),
			).toEqual([null]);
		});
	});

	describe('boundaries — the cited text', () => {
		it.each([
			['a closing bracket', ']'],
			['a comma', ','],
			['a semicolon', ';'],
			['a colon', ':'],
			['an opening parenthesis', '('],
			['a closing parenthesis', ')'],
			['a full stop', '.'],
		])('the cited text ends at %s', (_name, terminator) => {
			expect(
				findBareCitations(
					[doc('A.md', [`See § Phases${terminator} then more`])],
					{ 'A.md': [1] },
				).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('the cited text keeps every dot between digits', () => {
			expect(
				findBareCitations([doc('A.md', ['See § 1.2.3 rules.'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['1.2.3 rules']);
		});

		it('the cited text ends at the paragraph’s end', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['See § Phases and more', '', 'Next'])],
					{ 'A.md': [1] },
				).map((citation) => citation.citedText),
			).toEqual(['Phases and more']);
		});

		it('the cited text ends where a list item opens a new paragraph', () => {
			expect(
				findBareCitations([doc('A.md', ['- See § Phases', '- Next item'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('the cited text ends where a table row opens a new paragraph', () => {
			expect(
				findBareCitations([doc('A.md', ['See § Phases', '| a | b |'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('the cited text ends where a heading line stands alone', () => {
			expect(
				findBareCitations([doc('A.md', ['See § Phases', '## Next'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('a citation on a heading line ends with that line', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['## Notes on § Phases', 'More prose.'])],
					{ 'A.md': [1] },
				).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('an empty cited text is skipped', () => {
			expect(
				findBareCitations([doc('A.md', ['See § (nothing named).'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('a citation on an unchanged line is not a candidate', () => {
			expect(
				findBareCitations([doc('A.md', ['Fine.', 'See § Phases.'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('a citation whose cited text wraps onto a changed line, its § on an unchanged one, is not a candidate', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['See § Orchestrated', 'delegation.'])],
					{ 'A.md': [2] },
				),
			).toEqual([]);
		});

		it('a § with no space after it is not a citation', () => {
			expect(
				findBareCitations([doc('A.md', ['See §Phases.'])], { 'A.md': [1] }),
			).toEqual([]);
		});

		it('a § opening a wrapped line is on that line', () => {
			expect(
				findBareCitations([doc('A.md', ['See the rule at', '§ Phases.'])], {
					'A.md': [2],
				}).map((citation) => citation.line),
			).toEqual([2]);
		});

		it('a cited text ending in a capital letter is kept', () => {
			expect(
				findBareCitations([doc('A.md', ['See § Appendix B.'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['Appendix B']);
		});
	});

	describe('interfaces — named skips', () => {
		it('a citation inside a link’s text is skipped', () => {
			expect(
				findBareCitations(
					[
						doc('.claude/skills/phase-0/SKILL.md', [
							'[HUMANS.md § Governance rationale › phase-0](../../../HUMANS.md#phase-0).',
						]),
					],
					{ '.claude/skills/phase-0/SKILL.md': [1] },
				),
			).toEqual([]);
		});

		it('a citation inside a code span is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['The form `§ Phases` is a citation.'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a citation inside straight double quotes is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['every bare "§ Phases" citation on a changed line'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a citation inside curly double quotes is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['every bare “§ Phases” citation on a changed line'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a cited text of one capital letter is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['a citation such as § X, which names no heading'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a citation inside a double-backtick code span is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['The form ``§ Phases`` is a citation.'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a § after an inline triple-backtick span is found', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['Use ``` fences ``` and then § Foo bar `baz` here.'])],
					{ 'A.md': [1] },
				).map((citation) => citation.citedText),
			).toEqual(['Foo bar `baz` here']);
		});

		it('a citation inside a double-backtick span holding a single backtick is skipped', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['A span ``a`b § Phases`` holds a backtick.'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a citation inside a code span after an unclosed backtick run is skipped', () => {
			expect(
				findBareCitations([doc('A.md', ['A stray `` then `§ Phases` here.'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('a citation after an unclosed link target is found', () => {
			expect(
				findBareCitations(
					[doc('A.md', ['See (c) and [a](the rule at § Phases'])],
					{ 'A.md': [1] },
				).map((citation) => citation.citedText),
			).toEqual(['Phases']);
		});

		it('a citation in a fenced block is not a candidate', () => {
			expect(
				findBareCitations([doc('A.md', ['```text', 'See § Phases.', '```'])], {
					'A.md': [1, 2, 3],
				}),
			).toEqual([]);
		});

		it('a citation after a quoted pair on the same line is found', () => {
			expect(
				findBareCitations([doc('A.md', ['Say "this" as § Phases says.'])], {
					'A.md': [1],
				}).map((citation) => citation.citedText),
			).toEqual(['Phases says']);
		});
	});
});
