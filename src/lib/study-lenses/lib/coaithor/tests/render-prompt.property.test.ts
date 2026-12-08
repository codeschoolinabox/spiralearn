import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import renderPrompt from '../render-prompt.js';

describe('renderPrompt — properties', () => {
	it('every string section appears as its heading and its content', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						title: fc.stringMatching(/^[A-Za-z][A-Za-z ]{0,11}$/u),
						content: fc.string(),
					}),
					{ maxLength: 5 },
				),
				(context) => {
					const modelPrompt = renderPrompt({
						seed: { source: '', extension: 'scm', hl: 'en' },
						prompt: '',
						context,
					});
					expect(
						context.every((section) =>
							modelPrompt.includes(`## ${section.title}\n${section.content}`),
						),
					).toBe(true);
				},
			),
		);
	});

	it('a section given first appears first', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[A-Za-z]{1,8}$/u),
				fc.stringMatching(/^[A-Za-z]{1,8}$/u),
				fc.string(),
				(first, second, content) => {
					const modelPrompt = renderPrompt({
						seed: { source: '', extension: 'scm', hl: 'en' },
						prompt: '',
						context: [
							{ title: `A ${first}`, content },
							{ title: `B ${second}`, content },
						],
					});
					expect(modelPrompt.indexOf(`## A ${first}\n`)).toBeLessThan(
						modelPrompt.indexOf(`## B ${second}\n`),
					);
				},
			),
		);
	});

	it('any non-empty seed source appears verbatim', () => {
		fc.assert(
			fc.property(fc.string({ minLength: 1 }), (source) => {
				expect(
					renderPrompt({
						seed: { source, extension: 'scm', hl: 'en' },
						prompt: '',
						context: [],
					}),
				).toContain(source);
			}),
		);
	});

	it('the output instruction is always there', () => {
		fc.assert(
			fc.property(fc.string(), fc.string(), (source, callerPrompt) => {
				expect(
					renderPrompt({
						seed: { source, extension: 'scm', hl: 'en' },
						prompt: callerPrompt,
						context: [],
					}),
				).toContain('Title:');
			}),
		);
	});
});
