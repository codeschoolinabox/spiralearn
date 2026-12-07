import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import decompose from '../decompose.js';

// Text with no fence, no think tag and no line break: a draft, an answer or a
// stretch of reasoning that cannot itself open or close a block.
const PLAIN = /^[a-z0-9 ();=+"]{0,30}$/u;

describe.skip('decompose — properties', () => {
	it('raw is always the reply, byte-exact', () => {
		fc.assert(
			fc.property(fc.string(), (reply) => {
				expect(decompose(reply).raw).toBe(reply);
			}),
		);
	});

	it('a draft fenced in closed reasoning is never the code', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(PLAIN),
				fc.stringMatching(PLAIN),
				(draft, answer) => {
					expect(
						decompose(
							`<think>\n\`\`\`\n${draft}\n\`\`\`\n</think>\n\`\`\`\n${answer}\n\`\`\``,
						).code,
					).toBe(`${answer}\n`);
				},
			),
		);
	});

	it("with no think block, code is the first block's content", () => {
		fc.assert(
			fc.property(
				fc.stringMatching(PLAIN),
				fc.stringMatching(PLAIN),
				(first, second) => {
					expect(
						decompose(`\`\`\`\n${first}\n\`\`\`\n\`\`\`\n${second}\n\`\`\``)
							.code,
					).toBe(`${first}\n`);
				},
			),
		);
	});
});
