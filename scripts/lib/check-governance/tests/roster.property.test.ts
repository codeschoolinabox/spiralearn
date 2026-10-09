import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseDocument from '../parse.mjs';
import checkRoster from '../roster.mjs';

function agentDoc(stem: string, frontmatter: string) {
	return parseDocument({
		path: `.claude/agents/${stem}.md`,
		content: `---\n${frontmatter}\n---\n\n# ${stem}\n`,
	});
}

function otherStems() {
	return fc.uniqueArray(
		fc
			.oneof(
				fc.stringMatching(/^[a-z][a-z0-9-]{0,15}$/),
				fc.constantFrom(
					'reviewers',
					'reviewer-old',
					'ar-5',
					'tdd-worker',
					'harness-probe',
				),
			)
			.filter((stem) => stem !== 'reviewer'),
		{ maxLength: 6 },
	);
}

describe('checkRoster — properties', () => {
	it('agent files that each name their own stem, beside a reviewer pinning no model anywhere among them, raise no finding', () => {
		fc.assert(
			fc.property(
				otherStems().chain((stems) =>
					fc.tuple(fc.constant(stems), fc.nat({ max: stems.length })),
				),
				([stems, at]) => {
					const others = stems.map((stem) => agentDoc(stem, `name: ${stem}`));
					const docs = [
						...others.slice(0, at),
						agentDoc('reviewer', 'name: reviewer'),
						...others.slice(at),
					];
					expect(checkRoster(docs)).toEqual([]);
				},
			),
		);
	});

	it('renaming any subset of agents away from their stems raises one finding on each renamed file', () => {
		fc.assert(
			fc.property(
				otherStems()
					.filter((stems) => stems.length > 0)
					.chain((stems) =>
						fc.tuple(fc.constant(stems), fc.subarray(stems, { minLength: 1 })),
					),
				([stems, renamed]) => {
					const docs = [
						agentDoc('reviewer', 'name: reviewer'),
						...stems.map((stem) =>
							agentDoc(
								stem,
								`name: ${renamed.includes(stem) ? `${stem}-x` : stem}`,
							),
						),
					];
					expect(
						checkRoster(docs)
							.map((finding) => finding.path)
							.sort(),
					).toEqual(renamed.map((stem) => `.claude/agents/${stem}.md`).sort());
				},
			),
		);
	});

	it('a reviewer model that is anything but inherit raises exactly one finding, at the model line', () => {
		fc.assert(
			fc.property(
				fc
					.oneof(
						fc.stringMatching(/^[a-z0-9][a-z0-9.-]{0,15}$/),
						fc.constantFrom(
							'',
							'Inherit',
							'INHERIT',
							'inherits',
							'inherit-x',
							'opus',
							'sonnet',
						),
					)
					.filter((model) => model !== 'inherit'),
				fc.uniqueArray(
					fc
						.stringMatching(/^[A-Za-z0-9_-]{1,10}$/)
						.filter((key) => key !== 'name' && key !== 'model'),
					{ maxLength: 3 },
				),
				otherStems(),
				(model, keys, stems) => {
					const before = keys.map((key) => `${key}: value`);
					const frontmatter = [
						'name: reviewer',
						...before,
						`model: ${model}`,
					].join('\n');
					const docs = [
						agentDoc('reviewer', frontmatter),
						...stems.map((stem) => agentDoc(stem, `name: ${stem}`)),
					];
					expect(
						checkRoster(docs).map(({ path, line }) => ({ path, line })),
					).toEqual([
						{ path: '.claude/agents/reviewer.md', line: 3 + keys.length },
					]);
				},
			),
		);
	});

	it('a roster of well-named agents with no reviewer raises exactly the missing-reviewer finding', () => {
		fc.assert(
			fc.property(otherStems(), (stems) => {
				const docs = stems.map((stem) => agentDoc(stem, `name: ${stem}`));
				expect(
					checkRoster(docs).map(({ path, line }) => ({ path, line })),
				).toEqual([{ path: '.claude/agents/reviewer.md', line: null }]);
			}),
		);
	});

	it.skip('a name equal to its stem but holding a character off the shape raises exactly one finding, at the name line', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-z0-9][a-z0-9-]{0,8}$/),
				fc.constantFrom('A', 'Z', '_', '.', "'", '"', '+', 'é', '\u00a0'),
				fc.nat(),
				(stem, offShape, at) => {
					const cut = at % (stem.length + 1);
					const name = `${stem.slice(0, cut)}${offShape}${stem.slice(cut)}`;
					const docs = [
						agentDoc('reviewer', 'name: reviewer'),
						agentDoc(name, `name: ${name}`),
					];
					expect(
						checkRoster(docs).map(({ path, line }) => ({ path, line })),
					).toEqual([{ path: `.claude/agents/${name}.md`, line: 2 }]);
				},
			),
		);
	});

	it.skip('a file at any depth below the agents directory raises exactly one whole-document finding', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-z0-9][a-z0-9-]{0,8}$/), {
					minLength: 1,
					maxLength: 3,
				}),
				fc.stringMatching(/^[a-z0-9][a-z0-9-]{0,8}$/),
				(folders, stem) => {
					const path = `.claude/agents/${folders.join('/')}/${stem}.md`;
					const docs = [
						agentDoc('reviewer', 'name: reviewer'),
						parseDocument({ path, content: `---\nname: ${stem}\n---\n` }),
					];
					expect(
						checkRoster(docs).map((found) => ({
							path: found.path,
							line: found.line,
						})),
					).toEqual([{ path, line: null }]);
				},
			),
		);
	});
});
