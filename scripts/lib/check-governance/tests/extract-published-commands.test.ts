import { describe, expect, it } from 'vitest';
import extractPublishedCommands from '../extract-published-commands.mjs';
import parseDocument from '../parse.mjs';

function doc(path: string, lines: string[]) {
	return parseDocument({ path, content: `${lines.join('\n')}\n` });
}

describe('extractPublishedCommands', () => {
	describe('zero', () => {
		it('an empty corpus publishes no command', () => {
			expect(extractPublishedCommands([], {})).toEqual([]);
		});

		it('a document with a command and no changed line publishes none', () => {
			expect(
				extractPublishedCommands(
					[doc('DEV.md', ['Count them with `git grep -c x`.'])],
					{},
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a command in a code span on a changed line is listed with its path, line and text', () => {
			expect(
				extractPublishedCommands(
					[doc('DEV.md', ['Intro.', 'Count them with `git grep -c x`.'])],
					{ 'DEV.md': [2] },
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 2,
					text: 'git grep -c x',
				},
			]);
		});

		it('a two-word git command is listed like any other', () => {
			expect(
				extractPublishedCommands([doc('DEV.md', ['Run `git status` first.'])], {
					'DEV.md': [1],
				}),
			).toEqual([
				{
					path: 'DEV.md',
					line: 1,
					text: 'git status',
				},
			]);
		});
	});

	describe('many', () => {
		it('commands come in document order, then in their code spans’ order', () => {
			expect(
				extractPublishedCommands(
					[
						doc('B.md', ['`npm run lint` and `wc -l`', '`sort -rn`']),
						doc('A.md', ['`git ls-files`']),
					],
					{ 'A.md': [1], 'B.md': [1, 2] },
				).map((command) => command.text),
			).toEqual(['npm run lint', 'wc -l', 'sort -rn', 'git ls-files']);
		});

		it.each([
			'git',
			'grep',
			'rg',
			'npm',
			'npx',
			'node',
			'wc',
			'sort',
			'head',
			'tail',
			'uniq',
			'find',
			'ls',
			'sed',
			'awk',
			'cat',
			'env',
		])('a span opening with %s and a second word is listed', (first) => {
			expect(
				extractPublishedCommands([doc('A.md', [`Run \`${first} x\`.`])], {
					'A.md': [1],
				}).map((command) => command.text),
			).toEqual([`${first} x`]);
		});
	});

	describe('boundaries', () => {
		it('a one-word span is not a candidate', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['Use `npm` here.'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('a span opening with another word is not a candidate', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['The `import/order` rule.'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('a span whose second word follows the first after a run of spaces is listed', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['Run `git   ls-files`.'])], {
					'A.md': [1],
				}).map((command) => command.text),
			).toEqual(['git   ls-files']);
		});

		it('a command on an unchanged line is not a candidate', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['Run `git grep -c x`.', 'A changed line.'])],
					{ 'A.md': [2] },
				),
			).toEqual([]);
		});

		it('a fenced block’s command is not a candidate, its lines blanked', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['```bash', 'git grep -c x', '```'])],
					{ 'A.md': [1, 2, 3] },
				),
			).toEqual([]);
		});

		it('a double-backtick span is read by its trimmed text', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['Run `` git grep -e `x` ``.'])],
					{
						'A.md': [1],
					},
				).map((command) => command.text),
			).toEqual(['git grep -e `x`']);
		});

		it('spans wrapped across lines are read flattened, each at its opening backtick’s line', () => {
			expect(
				extractPublishedCommands(
					[
						doc('.claude/skills/phase-0/twins.md', [
							'among them, yet the test still decides its central object below [measured',
							"2026-09-01: `git grep -ln 'Predictions worth making' -- '*notional-machine.md' |",
							"wc -l` → 7, against `git ls-files | grep -c 'notional-machine.md'` → 10; these",
							'counts move, so re-measure rather than quoting them].',
						]),
					],
					{ '.claude/skills/phase-0/twins.md': [1, 2, 3, 4] },
				).map(({ line, text }) => ({ line, text })),
			).toEqual([
				{
					line: 2,
					text: "git grep -ln 'Predictions worth making' -- '*notional-machine.md' | wc -l",
				},
				{ line: 3, text: "git ls-files | grep -c 'notional-machine.md'" },
			]);
		});

		it('a wrapped span counts when only its second line changed', () => {
			expect(
				extractPublishedCommands(
					[
						doc('.claude/README.md', [
							'  mid-session, without a restart [measured: `grep -n "LLM review disabled"',
							'  ~/.claude/security/log.txt` — the first SubagentStop after the change,',
						]),
					],
					{ '.claude/README.md': [2] },
				),
			).toEqual([
				{
					path: '.claude/README.md',
					line: 1,
					text: 'grep -n "LLM review disabled" ~/.claude/security/log.txt',
				},
			]);
		});

		it('a span does not run on past its paragraph', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['Run `git grep -c x', '', 'and more` here.'])],
					{ 'A.md': [1, 2, 3] },
				),
			).toEqual([]);
		});

		it('a command opening after the changed line of its paragraph is not a candidate', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['A changed line, then', 'run `git grep -c x`.'])],
					{ 'A.md': [1] },
				),
			).toEqual([]);
		});

		it('a single-backtick span keeps the whitespace inside its backticks in its text', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['Run `git status `.'])], {
					'A.md': [1],
				}).map((command) => command.text),
			).toEqual(['git status ']);
		});

		it('a two-word span opening with another word is not a candidate', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['The `import order` rule.'])], {
					'A.md': [1],
				}),
			).toEqual([]);
		});

		it('an unclosed backtick run is literal, and a later span is still listed', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['A `` stray then `git log -1` here.'])],
					{ 'A.md': [1] },
				).map((command) => command.text),
			).toEqual(['git log -1']);
		});

		it('a single-backtick span whose first word follows a space is listed', () => {
			expect(
				extractPublishedCommands([doc('A.md', ['Run ` git status`.'])], {
					'A.md': [1],
				}).map((command) => command.text),
			).toEqual([' git status']);
		});
	});

	describe('interfaces', () => {
		it('a command holding shell metacharacters is listed with its text as written, never dropped', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['Do not publish `git grep "$(id)" x | sh`.'])],
					{ 'A.md': [1] },
				).map((command) => command.text),
			).toEqual(['git grep "$(id)" x | sh']);
		});

		it('a document absent from the changed lines publishes nothing beside one that is present', () => {
			expect(
				extractPublishedCommands(
					[doc('A.md', ['`git grep -c x`']), doc('B.md', ['`git grep -c y`'])],
					{ 'B.md': [1] },
				).map((command) => command.path),
			).toEqual(['B.md']);
		});
	});
});
