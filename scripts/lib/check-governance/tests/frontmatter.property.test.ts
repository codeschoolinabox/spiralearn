import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkFrontmatter from '../frontmatter.mjs';

const YAML_WORDS = /^(null|true|false)$/i;

function plainName() {
	return fc
		.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
		.filter((name) => !YAML_WORDS.test(name))
		.filter((name) => !name.includes('---'));
}

function plainDescription() {
	return fc
		.stringMatching(/^[A-Za-z][A-Za-z,]{0,10}( [A-Za-z,]{1,10}){0,4}\.?$/)
		.filter((description) => !YAML_WORDS.test(description));
}

function agentText(lines: string[]) {
	return `---\n${lines.join('\n')}\n---\n\n# agent\n`;
}

describe('checkFrontmatter — properties', () => {
	it('an agent frontmatter of a plain name, a plain description and a tools line raises no finding', () => {
		fc.assert(
			fc.property(plainName(), plainDescription(), (name, description) => {
				expect(
					checkFrontmatter([
						{
							path: `.claude/agents/${name}.md`,
							content: agentText([
								`name: ${name}`,
								`description: ${description}`,
								'tools: Read, Bash',
							]),
						},
					]),
				).toEqual([]);
			}),
		);
	});

	it('a --- written anywhere inside any line of a frontmatter raises a finding at that line', () => {
		fc.assert(
			fc.property(
				plainName(),
				plainDescription(),
				fc.nat({ max: 3 }),
				fc.nat(),
				(name, description, row, at) => {
					const lines = [
						`name: ${name}`,
						`description: ${description}`,
						'tools: Read, Bash',
						'model: haiku',
					];
					const target = lines[row];
					const cut = at % (target.length + 1);
					const cutLines = lines.map((line, index) =>
						index === row
							? `${target.slice(0, cut)}---${target.slice(cut)}`
							: line,
					);
					expect(
						checkFrontmatter([
							{
								path: `.claude/agents/${name}.md`,
								content: agentText(cutLines),
							},
						]).map((found) => found.line),
					).toContain(row + 2);
				},
			),
		);
	});
});
