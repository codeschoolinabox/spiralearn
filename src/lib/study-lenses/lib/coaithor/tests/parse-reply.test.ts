import { describe, expect, it } from 'vitest';

import decompose from '../../local-llm/decompose.js';
import parseReply from '../parse-reply.js';

// Replies measured from Qwen3.5-0.8B, Qwen3.5-2B and Qwen2.5-Coder-1.5B under
// WebLLM 0.2.84, verbatim; local-llm's own decomposition separates them, as it
// does in a real call.
const QWEN35_08B_REPLY =
	'<think>\n\n</think>\n\nTitle: Sum of Five Numbers\n```python\nprint(sum([1, 2, 3, 4, 5]))\n```';
const QWEN35_2B_REPLY =
	'<think>\n\n</think>\n\nTitle: Sum of Five Numbers\n\n```python\nnumbers = [1, 2, 3, 4, 5]\ntotal = sum(numbers)\nprint(total)\n```';
const CODER_REPLY_WITHOUT_TITLE =
	'<think>\n\n</think>\n\n```python\nnumbers = [1, 2, 3, 4, 5]\nprint(sum(numbers))\n```';

// A reply that drafts code while reasoning: local-llm reads the first fence
// after the closed think block, so the draft is never the code.
const REASONED_DRAFT_REPLY =
	'<think>\nDraft:\n```python\nprint("draft")\n```\n</think>\n\nTitle: Final\n```python\nprint("final")\n```';

describe('parseReply', () => {
	describe('zero — an empty reply', () => {
		it('the source is empty', () => {
			expect(parseReply(decompose('')).source).toBe('');
		});

		it('there is no title', () => {
			expect(parseReply(decompose(''))).not.toHaveProperty('title');
		});
	});

	describe('one — a measured reply', () => {
		it('the title line gives the title', () => {
			expect(parseReply(decompose(QWEN35_08B_REPLY)).title).toBe(
				'Sum of Five Numbers',
			);
		});

		it("the source is the fenced block's content", () => {
			expect(parseReply(decompose(QWEN35_08B_REPLY)).source).toBe(
				'print(sum([1, 2, 3, 4, 5]))\n',
			);
		});
	});

	describe('many — other replies', () => {
		it('a blank line between title and block', () => {
			expect(parseReply(decompose(QWEN35_2B_REPLY)).title).toBe(
				'Sum of Five Numbers',
			);
		});

		it('another title', () => {
			expect(
				parseReply(decompose('Title: Countdown\n```scm\n(display 5)\n```'))
					.title,
			).toBe('Countdown');
		});

		it('a reply with no title line has no title', () => {
			expect(
				parseReply(decompose(CODER_REPLY_WITHOUT_TITLE)),
			).not.toHaveProperty('title');
		});
	});

	describe('boundaries — what counts as the title line', () => {
		it.each([
			['**Title:** Sum', 'Sum'],
			['# Title: Sum', 'Sum'],
			['TITLE: Sum', 'Sum'],
			['  title:   Sum  ', 'Sum'],
			['\tTitle: Sum', 'Sum'],
			['Title: **Sum**', 'Sum'],
		])('%j → %j', (line, title) => {
			expect(parseReply(decompose(`${line}\n\`\`\`py\nx\n\`\`\``)).title).toBe(
				title,
			);
		});

		it.each([
			['a heading with no colon', '# Title'],
			['an empty rest', 'Title:'],
			['a rest of only marks', 'Title: **'],
		])('%s → no title', (_case, line) => {
			expect(
				parseReply(decompose(`${line}\n\`\`\`py\nx\n\`\`\``)),
			).not.toHaveProperty('title');
		});

		it('a long run of inner spaces stays in the title', () => {
			const inner = `a${' '.repeat(100_000)}b`;
			expect(
				parseReply(decompose(`Title: ${inner}\n\`\`\`py\nx\n\`\`\``)).title,
			).toBe(inner);
		});

		it('a CRLF reply: the carriage return is not part of the title', () => {
			expect(
				parseReply(decompose('Title: Sum\r\n```py\r\nx\r\n```')).title,
			).toBe('Sum');
		});

		it('tabs around the title are trimmed', () => {
			expect(parseReply(decompose('Title:\tSum\t\n```py\nx\n```')).title).toBe(
				'Sum',
			);
		});

		it('an indented fence line ends the title search', () => {
			expect(
				parseReply(decompose('  ```py\nTitle: Inside\n```')),
			).not.toHaveProperty('title');
		});

		it('the first title line wins', () => {
			expect(
				parseReply(decompose('Title: First\nTitle: Second\n```py\nx\n```'))
					.title,
			).toBe('First');
		});

		it('a title line after the first fence is not read', () => {
			expect(
				parseReply(decompose('```py\nx\n```\nTitle: After')),
			).not.toHaveProperty('title');
		});

		it('a title line inside the block is not read', () => {
			expect(
				parseReply(decompose('```py\nTitle: Inside\n```')),
			).not.toHaveProperty('title');
		});

		it('a title line inside the think block is skipped', () => {
			expect(
				parseReply(
					decompose('<think>Title: Draft</think>\nTitle: Final\n```py\nx\n```'),
				).title,
			).toBe('Final');
		});

		it('a reply cut off while reasoning has no title', () => {
			expect(
				parseReply(decompose('<think>\nTitle: Draft\n```py\nx')),
			).not.toHaveProperty('title');
		});

		it("a fenced draft in the reasoning: the source is the answer's block", () => {
			expect(parseReply(decompose(REASONED_DRAFT_REPLY)).source).toBe(
				'print("final")\n',
			);
		});

		it("a fenced draft in the reasoning: the title is the answer's", () => {
			expect(parseReply(decompose(REASONED_DRAFT_REPLY)).title).toBe('Final');
		});

		it('a fence-miss: every line is read for the title', () => {
			expect(parseReply(decompose('Title: Sum\nprint(1)')).title).toBe('Sum');
		});

		it('a fence-miss: the source keeps the title line', () => {
			expect(parseReply(decompose('Title: Sum\nprint(1)')).source).toBe(
				'Title: Sum\nprint(1)',
			);
		});
	});

	describe('interfaces — what the result is', () => {
		it("the source is the reply's code, not re-read from raw", () => {
			expect(
				parseReply({ raw: '```py\nfrom raw\n```', code: 'from code' }).source,
			).toBe('from code');
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(parseReply(decompose(QWEN35_08B_REPLY)))).toBe(
				true,
			);
		});
	});
});
