import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import decompose from '../../local-llm/decompose.js';
import parseReply from '../parse-reply.js';

describe.skip('parseReply — properties', () => {
	it("the source is always the reply's code", () => {
		const replyShaped = fc
			.array(
				fc.oneof(
					fc.constantFrom(
						'Title: ',
						'# ',
						'**',
						'\n',
						'\r\n',
						'```py',
						'<think>',
						'</think>',
					),
					fc.string(),
				),
			)
			.map((parts) => parts.join(''));
		fc.assert(
			fc.property(replyShaped, fc.string(), (raw, code) => {
				expect(parseReply({ raw, code }).source).toBe(code);
			}),
		);
	});

	it('a title line before the block gives back its title', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[A-Za-z0-9](?:[A-Za-z0-9 ]{0,30}[A-Za-z0-9])?$/u),
				fc.stringMatching(/^[a-z0-9 ();=+]{0,40}$/u),
				(title, code) => {
					expect(
						parseReply(
							decompose(`Title: ${title}\n\n\`\`\`py\n${code}\n\`\`\``),
						).title,
					).toBe(title);
				},
			),
		);
	});

	it('a title never spans lines', () => {
		const replyShaped = fc
			.array(
				fc.oneof(
					fc.constantFrom(
						'Title: ',
						'# ',
						'**',
						'\n',
						'\r\n',
						'```py',
						'<think>',
						'</think>',
					),
					fc.string(),
				),
			)
			.map((parts) => parts.join(''));
		fc.assert(
			fc.property(replyShaped, (raw) => {
				expect(parseReply(decompose(raw)).title ?? '').not.toContain('\n');
			}),
		);
	});
});
